package se.metedagboken.app;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.hardware.TriggerEvent;
import android.hardware.TriggerEventListener;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;

/**
 * Följer telefonens position under ett pass, även med låst skärm. Startas bara av användaren och visar en notis hela tiden.
 *
 * Rör man sig mäts positionen var tionde sekund. Har man varit kvar inom ungefär 25 meter i tio minuter vilar mätningen:
 * då tas en position var trettionde sekund, och telefonens rörelsesensor väcker den tidigare om den hinner. Med tre minuter
 * mellan positionerna (test 1–4) saknades ofta den första minuten när man gick vidare, och vägen blev ett rakt streck.
 */
public class SparService extends Service implements LocationListener {
    static final String START = "start", STOP = "stopp";
    static final String CHANNEL = "spar";
    private static final long MOVE_MS = 10_000, REST_MS = 30_000, STILL_MS = 600_000;
    private static final float STILL_M = 25;
    private static final int LOW_BATTERY = 15;

    static volatile boolean running;

    private LocationManager lm;
    private SensorManager sm;
    private Sensor motion;
    private PowerManager.WakeLock wake;
    private String pass;
    private boolean rest, provOff;
    private Location anchor, saved;
    private long anchorAt;

    private final TriggerEventListener onMotion = new TriggerEventListener() {
        @Override public void onTrigger(TriggerEvent e) { if (running && rest) move(); }
    };

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        sm = (SensorManager) getSystemService(SENSOR_SERVICE);
        motion = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_SIGNIFICANT_MOTION);
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "metedagboken:spar");
        wake.setReferenceCounted(false);
    }

    @Override public int onStartCommand(Intent i, int flags, int startId) {
        SharedPreferences p = SparStore.prefs(this);
        String id = p.getString("pass", null);
        if (id == null || i != null && STOP.equals(i.getAction())) { end("du"); return START_NOT_STICKY; }
        // Byte av pass: det gamla spåret avslutas innan det nya börjar
        if (running && !id.equals(pass)) { release(); SparStore.event(this, pass, "stopp", "du"); running = false; }
        boolean again = running;
        pass = id;
        try {
            Notification n = note();
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(1, n);
            if (!again) {
                running = true;
                SparStore.event(this, pass, "start", null);
                move();
            }
        } catch (RuntimeException e) {   // Android tillåter inte omstart i bakgrunden, eller så saknas tillståndet
            running = true;
            end("avbruten");
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }

    /** Tät mätning medan man rör sig */
    private void move() {
        rest = false;
        anchor = null;
        SparStore.event(this, pass, "ror", null);
        wake.acquire(10 * 60_000);
        listen(MOVE_MS);
    }

    /** Vila: man har varit kvar på samma ställe */
    private void rest() {
        rest = true;
        SparStore.event(this, pass, "vila", null);
        if (motion != null) sm.requestTriggerSensor(onMotion, motion);
        listen(REST_MS);
        if (wake.isHeld()) wake.release();
    }

    @SuppressLint("MissingPermission")
    private void listen(long ms) {
        lm.removeUpdates(this);
        if (Build.VERSION.SDK_INT >= 31 && lm.hasProvider(LocationManager.FUSED_PROVIDER)) {
            lm.requestLocationUpdates(LocationManager.FUSED_PROVIDER,
                    new android.location.LocationRequest.Builder(ms).setQuality(android.location.LocationRequest.QUALITY_HIGH_ACCURACY)
                            .setMinUpdateIntervalMillis(ms / 2).build(), getMainExecutor(), this);
            return;
        }
        lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, ms, 0, this, Looper.getMainLooper());
    }

    @Override public void onLocationChanged(Location l) {
        if (!running) return;
        long age = (SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos()) / 1_000_000;
        float acc = l.hasAccuracy() ? l.getAccuracy() : 999;
        if (age > 30_000 || acc > 100) return;   // gammal eller för osäker
        long now = System.currentTimeMillis() - Math.max(0, age);
        if (saved == null || rest || saved.distanceTo(l) >= 3 || now - saved.getTime() >= 60_000) {
            saved = new Location(l);
            saved.setTime(now);
            SparStore.point(this, pass, now, l.getLatitude(), l.getLongitude(), acc);
        }
        if (SparStore.battery(this) <= LOW_BATTERY && !SparStore.charging(this)) { end("batteri"); return; }
        if (anchor == null || anchor.distanceTo(l) > STILL_M + Math.min(acc, 25)) {
            anchor = new Location(l);
            anchorAt = now;
            if (rest) {
                if (motion != null) sm.cancelTriggerSensor(onMotion, motion);
                move();
                anchor = new Location(l);
            }
            return;
        }
        if (!rest) {
            if (now - anchorAt >= STILL_MS) rest(); else wake.acquire(10 * 60_000);
        }
    }

    @Override public void onProviderDisabled(String p) {
        if (running && !provOff) { provOff = true; SparStore.event(this, pass, "platsav", null); refreshNote(); }
    }

    @Override public void onProviderEnabled(String p) {
        if (running && provOff) { provOff = false; SparStore.event(this, pass, "platspa", null); refreshNote(); }
    }

    @SuppressWarnings("deprecation")
    @Override public void onStatusChanged(String p, int s, Bundle b) { }   // krävs på Android 10 och äldre

    private void release() {
        lm.removeUpdates(this);
        if (motion != null) sm.cancelTriggerSensor(onMotion, motion);
        if (wake.isHeld()) wake.release();
        anchor = saved = null;
        rest = provOff = false;
    }

    private void end(String why) {
        if (running) { release(); SparStore.event(this, pass, "stopp", why); }
        running = false;
        SparStore.prefs(this).edit().remove("pass").putString("varfor", why).apply();
        stopForeground(true);
        if (!"du".equals(why)) {
            channel(this);
            getSystemService(NotificationManager.class).notify(2, builder().setSmallIcon(R.drawable.ic_spar)
                    .setContentTitle("Spårningen är stoppad")
                    .setContentText("batteri".equals(why) ? "Batteriet är under " + LOW_BATTERY + " %. Det som hunnit mätas finns kvar."
                            : "Telefonen avbröt mätningen. Öppna passet för att starta igen.")
                    .setContentIntent(open()).setAutoCancel(true).build());
        }
        stopSelf();
    }

    @Override public void onDestroy() {
        if (running) { release(); SparStore.event(this, pass, "stopp", "avbruten"); running = false; }
    }

    private PendingIntent open() {
        // Samma intent som ikonen på hemskärmen: tar fram appen som den är i stället för att starta om sidan
        Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setClass(this, LauncherActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private void refreshNote() { getSystemService(NotificationManager.class).notify(1, note()); }

    static void channel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Spårning under pass", NotificationManager.IMPORTANCE_LOW);
        ch.setShowBadge(false);
        c.getSystemService(NotificationManager.class).createNotificationChannel(ch);
    }

    @SuppressWarnings("deprecation")
    private Notification.Builder builder() {
        return Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
    }

    private Notification note() {
        channel(this);
        PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, SparService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
        String name = SparStore.prefs(this).getString("namn", "");
        Notification.Builder b = builder();
        b.setSmallIcon(R.drawable.ic_spar).setOngoing(true).setShowWhen(true).setColor(0xFF0B3954)
                .setContentTitle(name.isEmpty() ? "Pass pågår" : "Pass pågår: " + name)
                .setContentText(provOff ? "Platsen är avstängd i telefonen, så inget mäts just nu." : "Följer dina rörelser tills passet avslutas.")
                .setContentIntent(open())
                .addAction(new Notification.Action.Builder(null, "Stoppa spårningen", stop).build());
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }
}
