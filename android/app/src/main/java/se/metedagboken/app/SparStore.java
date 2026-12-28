package se.metedagboken.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.BatteryManager;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * Spåret på telefonen: en textfil per pass, en rad per mätning, som skrivs direkt så att inget går förlorat om appen stängs.
 * Mätpunkt: [tid i ms, lat, lon, osäkerhet i meter]. Händelse: {"e":"start|vila|ror|stopp|platsav|platspa","t":tid,"b":batteri i %}.
 */
final class SparStore {
    private static final Object LOCK = new Object();

    private SparStore() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("spar", Context.MODE_PRIVATE); }

    static boolean okId(String id) { return id != null && id.matches("[A-Za-z0-9_-]{1,80}"); }

    private static File file(Context c, String pass) {
        File d = new File(c.getFilesDir(), "spar");
        d.mkdirs();
        return new File(d, pass + ".jsonl");
    }

    private static void add(Context c, String pass, String line) {
        synchronized (LOCK) {
            try (Writer w = new OutputStreamWriter(new FileOutputStream(file(c, pass), true), StandardCharsets.UTF_8)) {
                w.write(line + "\n");
            } catch (IOException ignored) { }
        }
    }

    static void point(Context c, String pass, long t, double lat, double lon, float acc) {
        add(c, pass, String.format(Locale.ROOT, "[%d,%.6f,%.6f,%d]", t, lat, lon, Math.round(acc)));
    }

    /** why: varför spårningen stoppades ("du", "batteri", "avbruten"), annars null */
    static void event(Context c, String pass, String e, String why) {
        add(c, pass, String.format(Locale.ROOT, "{\"e\":\"%s\",\"t\":%d,\"b\":%d%s}", e, System.currentTimeMillis(), battery(c),
                why == null ? "" : ",\"v\":\"" + why + "\""));
    }

    /** Högst max rader från och med from, som en JSON-lista. Meddelanden till webbläsaren får inte bli för stora. */
    static String read(Context c, String pass, int from, int max) {
        StringBuilder s = new StringBuilder("[");
        synchronized (LOCK) {
            File f = file(c, pass);
            if (f.exists()) {
                try (BufferedReader r = new BufferedReader(new InputStreamReader(new FileInputStream(f), StandardCharsets.UTF_8))) {
                    String line;
                    for (int i = 0; (line = r.readLine()) != null && i < from + max; i++) {
                        if (i < from) continue;
                        // En halv rad (telefonen dog mitt i skrivningen) får inte förstöra resten
                        boolean whole = line.startsWith("[") && line.endsWith("]") || line.startsWith("{") && line.endsWith("}");
                        if (s.length() > 1) s.append(',');
                        s.append(whole ? line : "null");
                    }
                } catch (IOException ignored) { }
            }
        }
        return s.append(']').toString();
    }

    static void drop(Context c, String pass) {
        synchronized (LOCK) { file(c, pass).delete(); }
    }

    static int battery(Context c) {
        BatteryManager b = (BatteryManager) c.getSystemService(Context.BATTERY_SERVICE);
        return b == null ? -1 : b.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
    }

    static boolean charging(Context c) {
        BatteryManager b = (BatteryManager) c.getSystemService(Context.BATTERY_SERVICE);
        return b != null && b.isCharging();
    }
}
