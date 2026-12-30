package se.metedagboken.app;

import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;

import androidx.annotation.NonNull;
import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsService;
import androidx.browser.customtabs.CustomTabsServiceConnection;

import com.google.androidbrowserhelper.trusted.SessionStore;
import com.google.androidbrowserhelper.trusted.SharedPreferencesTokenStore;
import com.google.androidbrowserhelper.trusted.TwaLauncher;

/**
 * Startar metedagboken.se i helskärm. Det mesta sköts av androidbrowserhelper och inställningarna i manifestet, utom två saker
 * som GPS-spårningen behöver: Chrome ska vara uppvärmt (warmup), annars nekar det all kontakt med sidan, och den här
 * aktiviteten ska ligga kvar under Chrome, annars får appen inte öppna TrackActivity.
 */
public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    static final String CHROME = "com.android.chrome";
    private TwaLauncher launcher;
    private boolean held;

    private final CustomTabsServiceConnection warm = new CustomTabsServiceConnection() {
        @Override public void onCustomTabsServiceConnected(@NonNull ComponentName name, @NonNull CustomTabsClient client) {
            SparLog.add("warmup " + client.warmup(0));
        }
        @Override public void onServiceDisconnected(ComponentName name) { SparLog.add("webbläsarens tjänst stängd"); }
    };
    private boolean bound;

    /**
     * Alltid i Chrome när den finns. Biblioteket tar annars telefonens standardwebbläsare: i Samsung Internet får sidan ingen
     * kontakt med GPS-spårningen, färgerna görs om och dagboken blir en annan än den i Chrome.
     */
    @Override protected TwaLauncher createTwaLauncher() {
        launcher = chrome()
                ? new TwaLauncher(this, CHROME, SessionStore.makeSessionId(getTaskId()), new SharedPreferencesTokenStore(this))
                : super.createTwaLauncher();
        String browser = launcher.getProviderPackage();
        SparLog.add("öppnas i " + browser);
        // Ansluts före bibliotekets egen anslutning, så att warmup är gjord när sidan öppnas
        if (browser != null) bound = CustomTabsClient.bindCustomTabsService(this, browser, warm);
        return launcher;
    }

    /** Installerad, påslagen och kan visa sidan i helskärm */
    private boolean chrome() {
        Intent i = new Intent(CustomTabsService.ACTION_CUSTOM_TABS_CONNECTION)
                .addCategory(CustomTabsService.TRUSTED_WEB_ACTIVITY_CATEGORY).setPackage(CHROME);
        return getPackageManager().resolveService(i, PackageManager.GET_RESOLVED_FILTER) != null;
    }

    /** Biblioteket stänger aktiviteten så fort sidan öppnats. Den ligger kvar och stängs i stället i onRestart, när sidan stängts. */
    @Override public void finish() {
        if (launcher != null && !held) { held = true; return; }
        super.finish();
    }

    @Override protected void onDestroy() {
        if (bound) unbindService(warm);
        bound = false;
        super.onDestroy();
    }

    @Override protected CustomTabsCallback getCustomTabsCallback() { return new SparBridge(this, () -> launcher); }
}
