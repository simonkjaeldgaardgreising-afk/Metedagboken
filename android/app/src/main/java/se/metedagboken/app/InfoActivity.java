package se.metedagboken.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;

/** Visar vad som hänt i kontakten mellan sidan och appen. Öppnas av länken Visa felsökning i passet (js/spar.js). */
public class InfoActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        String log = SparLog.all();
        new AlertDialog.Builder(this).setTitle("Felsökning GPS")
                .setMessage("Appen " + version(getPackageName()) + " · Chrome " + version(LauncherActivity.CHROME)
                        + " · Android " + Build.VERSION.RELEASE + "\n\n" + (log.isEmpty() ? "Inget har hänt än." : log))
                .setPositiveButton("Stäng", null).setOnDismissListener(d -> finish()).show();
    }

    private String version(String pkg) {
        try {
            PackageInfo i = getPackageManager().getPackageInfo(pkg, 0);
            return i.versionName;
        } catch (PackageManager.NameNotFoundException e) { return "saknas"; }
    }
}
