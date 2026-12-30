package se.metedagboken.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;

import java.util.ArrayList;
import java.util.List;

/** Genomskinlig: frågar om tillstånd, startar spårningen och stänger sig. Android kräver att appen är framme för båda. */
public class TrackActivity extends Activity {
    /** Får null när spårningen startat, annars felet (se SPAR_FEL i js/spar.js) */
    interface Done { void done(String fel); }

    static Done done;
    static boolean seen;   // aktiviteten öppnades (annars stoppades den av Android)
    static String pass, name;   // pass är null när en avbruten spårning ska startas igen

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        seen = true;
        if (b != null) return;   // vriden skärm medan Android frågar: svaret kommer ändå
        if (pass == null && !has(Manifest.permission.ACCESS_FINE_LOCATION)) { end("nekad"); return; }
        List<String> need = new ArrayList<>();
        if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) {
            need.add(Manifest.permission.ACCESS_FINE_LOCATION);
            need.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        }
        if (Build.VERSION.SDK_INT >= 33 && pass != null && !has(Manifest.permission.POST_NOTIFICATIONS)) need.add(Manifest.permission.POST_NOTIFICATIONS);
        if (need.isEmpty()) begin(); else requestPermissions(need.toArray(new String[0]), 1);
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) { begin(); }

    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private void begin() {
        if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) { end(has(Manifest.permission.ACCESS_COARSE_LOCATION) ? "ungefarlig" : "nekad"); return; }
        LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        if (pass != null && !(Build.VERSION.SDK_INT >= 28 ? lm.isLocationEnabled() : lm.isProviderEnabled(LocationManager.GPS_PROVIDER))) { end("platsav"); return; }
        if (pass != null) SparStore.prefs(this).edit().putString("pass", pass).putString("namn", name).remove("varfor").commit();
        Intent i = new Intent(this, SparService.class).setAction(SparService.START);
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
            end(null);
        } catch (RuntimeException e) { end("start"); }
    }

    private void end(String fel) {
        Done d = done;
        done = null;
        pass = name = null;
        if (d != null) d.done(fel);
        finish();
    }
}
