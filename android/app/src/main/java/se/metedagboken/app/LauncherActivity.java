package se.metedagboken.app;

import android.content.Intent;
import android.content.pm.PackageManager;

import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.customtabs.CustomTabsService;

import com.google.androidbrowserhelper.trusted.SessionStore;
import com.google.androidbrowserhelper.trusted.SharedPreferencesTokenStore;
import com.google.androidbrowserhelper.trusted.TwaLauncher;

/** Startar metedagboken.se i helskärm. Det mesta sköts av androidbrowserhelper och inställningarna i manifestet. */
public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    private static final String CHROME = "com.android.chrome";
    private TwaLauncher launcher;

    /**
     * Alltid i Chrome när den finns. Biblioteket tar annars telefonens standardwebbläsare: i Samsung Internet får sidan ingen
     * kontakt med GPS-spårningen, färgerna görs om och dagboken blir en annan än den i Chrome.
     */
    @Override protected TwaLauncher createTwaLauncher() {
        launcher = chrome()
                ? new TwaLauncher(this, CHROME, SessionStore.makeSessionId(getTaskId()), new SharedPreferencesTokenStore(this))
                : super.createTwaLauncher();
        return launcher;
    }

    /** Installerad, påslagen och kan visa sidan i helskärm */
    private boolean chrome() {
        Intent i = new Intent(CustomTabsService.ACTION_CUSTOM_TABS_CONNECTION)
                .addCategory(CustomTabsService.TRUSTED_WEB_ACTIVITY_CATEGORY).setPackage(CHROME);
        return getPackageManager().resolveService(i, PackageManager.GET_RESOLVED_FILTER) != null;
    }

    @Override protected CustomTabsCallback getCustomTabsCallback() { return new SparBridge(this, () -> launcher); }
}
