package se.metedagboken.app;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.RemoteException;

import androidx.annotation.Nullable;
import androidx.browser.trusted.TrustedWebActivityCallbackRemote;

import com.google.androidbrowserhelper.locationdelegation.LocationDelegationExtraCommandHandler;

/**
 * Ger sidan telefonens position (Min position, Hitta tillbaka). Appen har behörighet för plats på grund av GPS-spårningen, och då
 * frågar Chrome appen i stället för telefonen. Utan den här tjänsten får sidan inget svar alls (så var det i 1.1–1.3).
 */
public class DelegationService extends com.google.androidbrowserhelper.trusted.DelegationService {
    private static final String CHECK = "checkAndroidLocationPermission";

    public DelegationService() { registerExtraCommandHandler(new Position()); }

    private static final class Position extends LocationDelegationExtraCommandHandler {
        @Override public Bundle handleExtraCommand(Context c, String cmd, Bundle args, @Nullable TrustedWebActivityCallbackRemote cb) {
            // Redan tillåtet: svara direkt i stället för att öppna bibliotekets frågeruta
            if (CHECK.equals(cmd) && cb != null
                    && c.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                Bundle ok = new Bundle(), done = new Bundle();
                ok.putBoolean("locationPermissionResult", true);
                try { cb.runExtraCallback(CHECK, ok); } catch (RemoteException ignored) { }
                done.putBoolean("success", true);
                return done;
            }
            Bundle r = super.handleExtraCommand(c, cmd, args, cb);
            if (r.getBoolean("success")) SparLog.add("position: " + cmd);
            return r;
        }
    }
}
