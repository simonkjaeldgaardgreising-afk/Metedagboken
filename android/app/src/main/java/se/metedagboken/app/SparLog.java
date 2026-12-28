package se.metedagboken.app;

import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.Date;
import java.util.Locale;

/** De senaste stegen i kontakten med sidan, för felsökning (InfoActivity). Bara i minnet, och aldrig några positioner. */
final class SparLog {
    private static final ArrayDeque<String> L = new ArrayDeque<>();

    private SparLog() { }

    static synchronized void add(String s) {
        if (L.size() == 40) L.removeFirst();
        L.add(new SimpleDateFormat("HH:mm:ss", Locale.ROOT).format(new Date()) + " " + s);
    }

    static synchronized String all() { return String.join("\n", L); }
}
