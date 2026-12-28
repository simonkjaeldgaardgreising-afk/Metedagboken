package se.metedagboken.app;

import androidx.browser.customtabs.CustomTabsCallback;

import com.google.androidbrowserhelper.trusted.TwaLauncher;

/** Startar metedagboken.se i helskärm. Det mesta sköts av androidbrowserhelper och inställningarna i manifestet. */
public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    private TwaLauncher launcher;

    @Override protected TwaLauncher createTwaLauncher() { return launcher = super.createTwaLauncher(); }

    @Override protected CustomTabsCallback getCustomTabsCallback() { return new SparBridge(this, () -> launcher); }
}
