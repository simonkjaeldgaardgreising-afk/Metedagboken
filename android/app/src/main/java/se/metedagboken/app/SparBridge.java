package se.metedagboken.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsService;
import androidx.browser.customtabs.CustomTabsSession;

import com.google.androidbrowserhelper.trusted.QualityEnforcer;
import com.google.androidbrowserhelper.trusted.TwaLauncher;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.lang.reflect.Field;
import java.util.function.Supplier;

/**
 * Bryggan mellan sidan (js/spar.js) och GPS-spårningen, med webbläsarens postMessage för Trusted Web Activity
 * (Chrome 115 eller nyare). Webbläsaren släpper bara fram meddelanden om .well-known/assetlinks.json ger appen
 * relationen use_as_origin, och bara till metedagboken.se.
 *
 * Webbläsaren måste vara uppvärmd först (LauncherActivity). Sidan skickar {id, cmd, ...} och får svar med samma id.
 */
final class SparBridge extends QualityEnforcer {
    private static final int ROWS = 1500, TRIES = 6;

    private final LauncherActivity act;
    private final Supplier<TwaLauncher> launcher;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Uri origin;
    private boolean heard;
    private int tries;

    SparBridge(LauncherActivity act, Supplier<TwaLauncher> launcher) {
        this.act = act;
        this.launcher = launcher;
        origin = Uri.parse("https://" + act.getString(R.string.host));
    }

    /** androidbrowserhelper har ingen metod för att hämta sessionen (se proguard-spar.pro, som behåller fältets namn) */
    private CustomTabsSession session() {
        try {
            Field f = TwaLauncher.class.getDeclaredField("mSession");
            f.setAccessible(true);
            return (CustomTabsSession) f.get(launcher.get());
        } catch (ReflectiveOperationException | RuntimeException e) { return null; }
    }

    @Override public void onNavigationEvent(int event, Bundle extras) {
        super.onNavigationEvent(event, extras);
        if (event != CustomTabsCallback.NAVIGATION_FINISHED) return;
        SparLog.add("sidan laddad");
        h.removeCallbacksAndMessages(null);
        heard = false;
        tries = 0;
        channel();
    }

    @Override public void onRelationshipValidationResult(int relation, Uri o, boolean ok, Bundle extras) {
        super.onRelationshipValidationResult(relation, o, ok, extras);
        SparLog.add("koppling till sidan " + (ok ? "godkänd" : "NEKAD") + " (" + relation + ")");
    }

    /** Webbläsaren kontrollerar kopplingen själv, öppnar kanalen och skickar den till sidan i ett tomt meddelande. Sidan svarar direkt. */
    private void channel() {
        if (heard || tries++ >= TRIES) return;
        CustomTabsSession s = session();
        SparLog.add("ber om kanal: " + (s == null ? "ingen session" : s.requestPostMessageChannel(origin, origin, new Bundle())));
        h.postDelayed(this::channel, 5000);
    }

    @Override public void onMessageChannelReady(Bundle extras) {
        super.onMessageChannelReady(extras);
        SparLog.add("kanalen öppen");
    }

    private void send(String text) {
        CustomTabsSession s = session();
        int r = s == null ? -99 : s.postMessage(text, null);
        if (r != CustomTabsService.RESULT_SUCCESS) SparLog.add("svar gick inte fram: " + r);
    }

    @Override public void onPostMessage(String message, Bundle extras) {
        super.onPostMessage(message, extras);
        if (!heard) SparLog.add("sidan svarar");
        heard = true;
        try {
            JSONObject q = new JSONObject(message);
            if (q.has("id")) handle(q);
        } catch (JSONException ignored) { }
    }

    private void reply(JSONObject q, JSONObject a) {
        try { send(a.put("id", q.opt("id")).toString()); } catch (JSONException ignored) { }
    }

    private void handle(JSONObject q) throws JSONException {
        String pass = q.optString("pass");
        JSONObject a = new JSONObject();
        switch (q.optString("cmd")) {
            case "status":
                // Har telefonen stängt tjänsten under ett pass startas den igen när appen används
                if (!SparService.running && SparStore.prefs(act).getString("pass", null) != null) track(null);
                reply(q, status());
                return;
            case "start":
                if (!SparStore.okId(pass)) { reply(q, a.put("fel", "id")); return; }
                TrackActivity.pass = pass;
                TrackActivity.name = q.optString("namn");
                track(fel -> {
                    try { reply(q, fel == null ? status() : new JSONObject().put("fel", fel)); } catch (JSONException ignored) { }
                });
                return;
            case "stop":
                if (SparService.running) act.startService(new Intent(act, SparService.class).setAction(SparService.STOP));
                else SparStore.prefs(act).edit().remove("pass").apply();
                waitStop(q, 40);
                return;
            case "read":
                if (!SparStore.okId(pass)) { reply(q, a.put("fel", "id")); return; }
                JSONArray rows = new JSONArray(SparStore.read(act, pass, q.optInt("fran"), ROWS));
                reply(q, a.put("rader", rows).put("mer", rows.length() == ROWS));
                return;
            case "drop":
                if (SparStore.okId(pass)) SparStore.drop(act, pass);
                reply(q, a.put("ok", true));
                return;
            default:
                reply(q, a.put("fel", "okänt"));
        }
    }

    /** Tillstånd och start av tjänsten kräver att appen själv är framme: en genomskinlig aktivitet ovanpå sidan */
    private void track(TrackActivity.Done done) {
        TrackActivity.done = done;
        TrackActivity.seen = false;
        try { act.startActivity(new Intent(act, TrackActivity.class)); } catch (RuntimeException e) {
            blocked(done);
            return;
        }
        // Android kan stoppa aktiviteten utan att säga till
        h.postDelayed(() -> { if (!TrackActivity.seen) blocked(done); }, 4000);
    }

    private void blocked(TrackActivity.Done done) {
        SparLog.add("Android stoppade starten av spårningen");
        TrackActivity.done = null;
        if (done != null) done.done("start");
    }

    /** Tjänsten stoppas på samma tråd: svaret köas efter den, så att sista raden hinner skrivas */
    private void waitStop(JSONObject q, int left) {
        if (SparService.running && left > 0) { h.postDelayed(() -> waitStop(q, left - 1), 50); return; }
        try { reply(q, status()); } catch (JSONException ignored) { }
    }

    private JSONObject status() throws JSONException {
        String on = SparStore.prefs(act).getString("pass", null);
        return new JSONObject().put("pa", on != null).put("pass", on).put("batteri", SparStore.battery(act))
                .put("varfor", SparStore.prefs(act).getString("varfor", null));
    }
}
