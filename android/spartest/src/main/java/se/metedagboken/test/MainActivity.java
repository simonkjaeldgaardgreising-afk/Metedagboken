package se.metedagboken.test;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/**
 * Testappen visar webbappens filer, som ligger i paketet, och svarar på meddelanden från js/spar.js:
 * {id, cmd, ...} in och {id, ...} ut. Samma meddelanden kan skickas med postMessage när den riktiga appen (TWA) byggs ut.
 */
public class MainActivity extends Activity {
    private static final String ORIGIN = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private static long reloaded = -100_000;
    private int nextReq = 10;
    private final Map<Integer, Runnable> permCb = new HashMap<>();

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#0B3954"));
        web = new WebView(this);
        root.addView(web);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(in);
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);

        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            // Dör webbsidan (till exempel för att minnet tar slut) laddas den om. Utan det här skulle hela appen dö, och spårningen med den.
            @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                long now = android.os.SystemClock.elapsedRealtime();
                if (now - reloaded < 20_000) finish(); else recreate();   // inte om och om igen
                reloaded = now;
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (WebViewAssetLoader.DEFAULT_DOMAIN.equals(r.getUrl().getHost())) return false;
                external(r.getUrl());
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                try { startActivityForResult(i, 1); } catch (ActivityNotFoundException e) { fileCb = null; return false; }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String o, GeolocationPermissions.Callback cb) {
                ask(() -> cb.invoke(o, o.startsWith(ORIGIN) && has(Manifest.permission.ACCESS_COARSE_LOCATION), false),
                        Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION);
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                if (!r.getOrigin().toString().startsWith(ORIGIN)) { r.deny(); return; }
                List<String> need = new ArrayList<>();
                for (String x : r.getResources()) {
                    if (x.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) need.add(Manifest.permission.CAMERA);
                    else if (x.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) need.add(Manifest.permission.RECORD_AUDIO);
                    else { r.deny(); return; }
                }
                String[] n = need.toArray(new String[0]);
                ask(() -> { for (String x : n) if (!has(x)) { r.deny(); return; } r.grant(r.getResources()); }, n);
            }
        });

        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "MdbSpar", Collections.singleton(ORIGIN), (v, m, origin, main, reply) -> {
                if (!main) return;
                try {
                    JSONObject q = new JSONObject(m.getData() == null ? "{}" : m.getData());
                    handle(q, a -> { try { reply.postMessage(a.put("id", q.opt("id")).toString()); } catch (JSONException ignored) { } });
                } catch (JSONException ignored) { }
            });
        }
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        web.loadUrl(ORIGIN + "/app/index.html");
    }

    private void handle(JSONObject q, Consumer<JSONObject> done) throws JSONException {
        String pass = q.optString("pass");
        JSONObject a = new JSONObject();
        switch (q.optString("cmd")) {
            case "status":
                resume();
                done.accept(status());
                return;
            case "start":
                if (!SparStore.okId(pass)) { done.accept(a.put("fel", "id")); return; }
                List<String> p = new ArrayList<>(List.of(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION));
                if (Build.VERSION.SDK_INT >= 33) p.add(Manifest.permission.POST_NOTIFICATIONS);
                ask(() -> {
                    try {
                        if (!has(Manifest.permission.ACCESS_FINE_LOCATION)) done.accept(a.put("fel", has(Manifest.permission.ACCESS_COARSE_LOCATION) ? "ungefarlig" : "nekad"));
                        else if (!locationOn()) done.accept(a.put("fel", "platsav"));
                        else {
                            SparStore.prefs(this).edit().putString("pass", pass).putString("namn", q.optString("namn")).remove("varfor").commit();
                            startTracking();
                            done.accept(status());
                        }
                    } catch (JSONException ignored) { }
                }, p.toArray(new String[0]));
                return;
            case "stop":
                if (SparService.running) startService(new Intent(this, SparService.class).setAction(SparService.STOP));
                else SparStore.prefs(this).edit().remove("pass").apply();
                // Tjänsten stoppas på samma tråd: svaret köas efter den, så att sista raden hinner skrivas
                waitStop(done, 40);
                return;
            case "read":
                done.accept(SparStore.okId(pass) ? a.put("rader", new org.json.JSONArray(SparStore.read(this, pass, q.optInt("fran")))) : a.put("fel", "id"));
                return;
            case "drop":
                if (SparStore.okId(pass)) SparStore.drop(this, pass);
                done.accept(a.put("ok", true));
                return;
            case "share":
                done.accept(a.put("ok", share(q.optString("namn"), q.optString("text"))));
                return;
            default:
                done.accept(a.put("fel", "okänt"));
        }
    }

    private void waitStop(Consumer<JSONObject> done, int left) {
        if (SparService.running && left > 0) { web.postDelayed(() -> waitStop(done, left - 1), 50); return; }
        try { done.accept(status()); } catch (JSONException ignored) { }
    }

    private JSONObject status() throws JSONException {
        String on = SparStore.prefs(this).getString("pass", null);
        return new JSONObject().put("pa", on != null).put("pass", on).put("batteri", SparStore.battery(this))
                .put("varfor", SparStore.prefs(this).getString("varfor", null));
    }

    /** Har telefonen stängt tjänsten under ett pass startas den igen när appen öppnas */
    private void resume() {
        if (!SparService.running && SparStore.prefs(this).getString("pass", null) != null && has(Manifest.permission.ACCESS_FINE_LOCATION)) startTracking();
    }

    private void startTracking() {
        Intent i = new Intent(this, SparService.class).setAction(SparService.START);
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
        } catch (RuntimeException ignored) { }   // appen hann hamna i bakgrunden
    }

    private boolean locationOn() {
        LocationManager lm = getSystemService(LocationManager.class);
        return Build.VERSION.SDK_INT >= 28 ? lm.isLocationEnabled() : lm.isProviderEnabled(LocationManager.GPS_PROVIDER);
    }

    private boolean share(String name, String text) {
        try {
            File d = new File(getCacheDir(), "dela");
            d.mkdirs();
            File f = new File(d, name.replaceAll("[^A-Za-z0-9._-]", "_"));
            try (FileOutputStream o = new FileOutputStream(f)) { o.write(text.getBytes(StandardCharsets.UTF_8)); }
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".filer", f);
            startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("application/json").putExtra(Intent.EXTRA_STREAM, u)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null));
            return true;
        } catch (IOException | RuntimeException e) { return false; }
    }

    private boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private void ask(Runnable then, String... perms) {
        boolean all = true;
        for (String p : perms) all &= has(p);
        if (all) { then.run(); return; }
        permCb.put(++nextReq, then);
        requestPermissions(perms, nextReq);
    }

    @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
        Runnable x = permCb.remove(code);
        if (x != null) x.run();
    }

    @Override protected void onActivityResult(int code, int res, Intent d) {
        if (code != 1 || fileCb == null) return;
        Uri[] out = null;
        if (res == RESULT_OK && d != null) {
            if (d.getClipData() != null) {
                out = new Uri[d.getClipData().getItemCount()];
                for (int i = 0; i < out.length; i++) out[i] = d.getClipData().getItemAt(i).getUri();
            } else if (d.getData() != null) out = new Uri[]{d.getData()};
        }
        fileCb.onReceiveValue(out);
        fileCb = null;
    }

    private void external(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
    }

    private void back() { if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
