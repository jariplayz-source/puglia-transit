package it.puglia.transit;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.SecureRandom;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.json.JSONArray;
import org.json.JSONObject;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.BatteryManager;
import java.io.File;
import java.io.FileWriter;

/** Travel group: end-to-end encryption (AES-256-GCM) and the relay (ntfy.sh) that passes scrambled messages between phones. */
public class GroupCore {
    static final String RELAY = "https://ntfy.sh/";
    /** Your own relay on Cloudflare (no daily limit for a few people). ntfy.sh stays as the fallback, and as a second copy
     *  while someone in the group still runs an older version that only knows ntfy.sh ("dual"). */
    static final String RELAY2 = "https://outandback-relay.jariplayz.workers.dev/";
    static String post(String topic, byte[] body, JSONObject headers, int timeout, boolean dual) throws Exception {
        String r = null; Exception err = null;
        try { r = http(headers != null ? "PUT" : "POST", RELAY2 + topic, body, headers, timeout); if (sCtx != null) prefs(sCtx).edit().putLong("r2ok", System.currentTimeMillis()).apply(); }
        catch (Exception e) { err = e; if (sCtx != null) prefs(sCtx).edit().putLong("r2fail", System.currentTimeMillis()).apply(); }
        if (r == null || dual) {
            try { String r1 = http(headers != null ? "PUT" : "POST", RELAY + topic, body, headers, timeout); if (r == null) r = r1; }
            catch (Exception e) { if (r == null) throw e; }
        }
        return r;
    }
    /** Is our own relay working? Then ntfy.sh's daily budget doesn't hold us back. */
    static boolean relay2Ok(Context c) { SharedPreferences p = prefs(c); long ok = p.getLong("r2ok", 0); return ok > p.getLong("r2fail", 0) && System.currentTimeMillis() - ok < 6 * 3600000L; }
    /** Messages can arrive twice (once through each relay): remember the last few we handled. */
    static synchronized boolean seenBefore(SharedPreferences p, JSONObject env) {
        String k = env.optString("from") + ":" + env.optLong("ts") + ":" + env.optString("ty"), all = p.getString("seenK", "");
        if (("|" + all + "|").contains("|" + k + "|")) return true;
        String nx = all.isEmpty() ? k : all + "|" + k;
        String[] parts = nx.split("\\|"); if (parts.length > 300) { StringBuilder b = new StringBuilder(); for (int i = parts.length - 300; i < parts.length; i++) { if (b.length() > 0) b.append('|'); b.append(parts[i]); } nx = b.toString(); }
        p.edit().putString("seenK", nx).apply(); return false;
    }
    static final SecureRandom RND = new SecureRandom();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("group", 0); }

    static String newKey() { byte[] k = new byte[32]; RND.nextBytes(k); return Base64.encodeToString(k, Base64.NO_WRAP); }
    static String newTopic() { byte[] b = new byte[16]; RND.nextBytes(b); StringBuilder s = new StringBuilder("pt-"); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }

    static String encrypt(String keyB64, byte[] plain) throws Exception {
        byte[] iv = new byte[12]; RND.nextBytes(iv);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(Base64.decode(keyB64, Base64.NO_WRAP), "AES"), new GCMParameterSpec(128, iv));
        byte[] ct = c.doFinal(plain);
        byte[] out = new byte[iv.length + ct.length];
        System.arraycopy(iv, 0, out, 0, 12); System.arraycopy(ct, 0, out, 12, ct.length);
        return "PT1:" + Base64.encodeToString(out, Base64.NO_WRAP);
    }
    static byte[] decrypt(String keyB64, String s) throws Exception {
        if (s == null || !s.startsWith("PT1:")) throw new Exception("not ours");
        byte[] in = Base64.decode(s.substring(4), Base64.NO_WRAP);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.DECRYPT_MODE, new SecretKeySpec(Base64.decode(keyB64, Base64.NO_WRAP), "AES"), new GCMParameterSpec(128, in, 0, 12));
        return c.doFinal(in, 12, in.length - 12);
    }

    static String http(String method, String url, byte[] body, JSONObject headers, int timeout) throws Exception {
        OfflineLink.need();
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000); c.setReadTimeout(timeout);
        c.setRequestMethod(method);
        c.setRequestProperty("User-Agent", "OutAndBack/1.43 (+https://github.com/jariplayz-source/puglia-transit)");
        if (headers != null) { java.util.Iterator<String> it = headers.keys(); while (it.hasNext()) { String k = it.next(); c.setRequestProperty(k, headers.getString(k)); } }
        if (body != null) { c.setDoOutput(true); c.setFixedLengthStreamingMode(body.length); OutputStream os = c.getOutputStream(); os.write(body); os.close(); }
        int code = c.getResponseCode();
        boolean relayPost = !"GET".equals(method) && url.startsWith(RELAY) && sCtx != null;
        if (relayPost && code < 400) countSent(sCtx);
        if (relayPost && code == 429) {
            long wait = -1; try { wait = Long.parseLong(c.getHeaderField("Retry-After")) * 1000L; } catch (Exception e) { }
            long until = wait > 0 ? System.currentTimeMillis() + wait : nextUtcMidnight();
            prefs(sCtx).edit().putLong("limitedUntil", until).apply();
        }
        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
        if (in != null) { while ((n = in.read(b)) > 0) bo.write(b, 0, n); in.close(); }
        c.disconnect();
        if (code >= 400) throw new Exception("relay said " + code + (code == 429 ? " (too many messages, wait a minute)" : code == 413 ? " (file too big)" : ""));
        return bo.toString("UTF-8");
    }

    /* ---------- message budget: the free relay (ntfy.sh) accepts ~250 messages a day per internet connection ---------- */
    static final int DAY_LIMIT = 250;
    static Context sCtx;                                   // set once by the app/service so http() can count
    static void init(Context c) { if (sCtx == null) sCtx = c.getApplicationContext(); }
    static String utcDay() { java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("yyyyMMdd", java.util.Locale.US); f.setTimeZone(java.util.TimeZone.getTimeZone("UTC")); return f.format(new java.util.Date()); }
    static long nextUtcMidnight() { java.util.Calendar k = java.util.Calendar.getInstance(java.util.TimeZone.getTimeZone("UTC")); k.add(java.util.Calendar.DAY_OF_MONTH, 1);
        k.set(java.util.Calendar.HOUR_OF_DAY, 0); k.set(java.util.Calendar.MINUTE, 2); k.set(java.util.Calendar.SECOND, 0); return k.getTimeInMillis(); }
    static synchronized int sentToday(Context c) { SharedPreferences p = prefs(c); return utcDay().equals(p.getString("msgDay", "")) ? p.getInt("msgN", 0) : 0; }
    static synchronized void countSent(Context c) { SharedPreferences p = prefs(c); String d = utcDay(); int n = d.equals(p.getString("msgDay", "")) ? p.getInt("msgN", 0) : 0; p.edit().putString("msgDay", d).putInt("msgN", n + 1).apply(); }
    /** May we send now? Routine updates stop first, so SOS, check-ins and photos always have room left. */
    static boolean allow(Context c, int upTo) {
        init(c);
        if (relay2Ok(c)) return true;
        if (System.currentTimeMillis() < prefs(c).getLong("limitedUntil", 0)) return false;
        return sentToday(c) < upTo;
    }
    static String relayStatus(Context c) {
        init(c);
        try { JSONObject o = new JSONObject(); o.put("n", sentToday(c)); o.put("limit", DAY_LIMIT); o.put("limitedUntil", prefs(c).getLong("limitedUntil", 0)); o.put("reset", nextUtcMidnight()); o.put("r2", relay2Ok(c)); return o.toString(); } catch (Exception e) { return "{}"; }
    }

    /** Battery level 0-100 (and +1000 when charging), or -1. */
    static int battery(Context ctx) {
        try {
            Intent b = ctx.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
            int lvl = b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), sc = b.getIntExtra(BatteryManager.EXTRA_SCALE, 100), st = b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            if (lvl < 0) return -1;
            int pct = Math.round(lvl * 100f / sc);
            return pct + ((st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL) ? 1000 : 0);
        } catch (Exception e) { return -1; }
    }

    /** Fast sharing: every 30 s to one circle until the given time (at most 5 minutes ahead, renewed by the asker). */
    static void startFast(Context ctx, String topic, long until) { startFast(ctx, topic, until, false); }
    /** rt: someone is watching you on the map while you move: send every few seconds (over your own relay, to the circle's live channel). */
    static void startFast(Context ctx, String topic, long until, boolean rt) {
        long now = System.currentTimeMillis(); until = Math.min(until, now + 5 * 60000L); if (until <= now) return;
        SharedPreferences p = prefs(ctx); boolean was = p.getLong("fastUntil", 0) > now, wasRt = was && p.getBoolean("fastRt", false);
        p.edit().putLong("fastUntil", until).putString("fastTopic", topic).putBoolean("fastRt", rt || wasRt).apply();
        if (!was || (rt && !wasRt)) try { ctx.startService(new Intent(ctx, LocationShareService.class).putExtra("reprov", true)); } catch (Exception e) { }
    }

    /** Journey: adds a point to your own route (kept only on this phone). */
    static double tLat = 999, tLon = 999; static long tTs = 0;
    static void recordPoint(Context ctx, double lat, double lon, float acc, float spd) {
        // only reasonably precise fixes: phone-mast and Wi-Fi guesses make the zigzags across town
        if (acc > 50) return;
        long now = System.currentTimeMillis();
        if (tLat != 999) {
            double d = Math.hypot((lat - tLat) * 111320, (lon - tLon) * 111320 * Math.cos(Math.toRadians(lat)));
            double dt = Math.max(1, (now - tTs) / 1000.0);
            if (d < Math.max(25, acc) && now - tTs < 10 * 60000) return;   // standing still or GPS wobble
            if (d / dt > 70 && dt < 600) return;                           // a jump faster than 250 km/h: a bad fix
        }
        tLat = lat; tLon = lon; tTs = now;
        try { FileWriter w = new FileWriter(new File(ctx.getFilesDir(), "track.csv"), true);
              w.write(now + "," + (Math.round(lat * 1e5) / 1e5) + "," + (Math.round(lon * 1e5) / 1e5) + "," + Math.round(acc) + "," + Math.round(spd * 10) / 10.0 + "\n"); w.close(); } catch (Exception e) { }
    }

    /** All your groups: [{topic,key,me,name,gname,share}]. Older versions stored one group directly. */
    static JSONArray groups(SharedPreferences p) {
        try { String g = p.getString("groups", null); if (g != null) return new JSONArray(g); } catch (Exception e) { }
        JSONArray a = new JSONArray();
        try {
            String topic = p.getString("topic", null), key = p.getString("key", null);
            if (topic != null && key != null) {
                JSONObject o = new JSONObject();
                o.put("topic", topic); o.put("key", key); o.put("me", p.getString("me", "")); o.put("name", p.getString("name", ""));
                o.put("gname", p.getString("gname", "")); o.put("share", p.getBoolean("sharing", false));
                a.put(o);
            }
        } catch (Exception e) { }
        return a;
    }
    static boolean anySharing(SharedPreferences p) {
        if (!p.getBoolean("sharing", false)) return false;
        JSONArray g = groups(p);
        for (int i = 0; i < g.length(); i++) if (g.optJSONObject(i).optBoolean("share")) return true;
        return false;
    }

    /** Sends one encrypted location update to every group you share with (used by the background location service). */
    static void sendLocation(Context ctx, double lat, double lon, float acc) { sendLocation(ctx, lat, lon, acc, -1, null); }
    static void sendLocation(Context ctx, double lat, double lon, float acc, float spd) { sendLocation(ctx, lat, lon, acc, spd, null); }
    /** The circle's live channel: a topic derived from the circle's, for live positions only. */
    static String liveTopic(String topic) { return topic.length() < 12 ? topic + "-live" : "pt-" + topic.substring(11) + topic.substring(3, 11); }
    static void sendLocation(Context ctx, double lat, double lon, float acc, float spd, String onlyTopic) { sendLocation(ctx, lat, lon, acc, spd, onlyTopic, false); }
    static void sendLocation(Context ctx, double lat, double lon, float acc, float spd, String onlyTopic, boolean live) {
        SharedPreferences p = prefs(ctx);
        JSONArray gs = groups(p);
        if (!live && !allow(ctx, onlyTopic != null ? 235 : 170)) return;     // routine location: keep ~80 messages a day for everything else
        int bat = battery(ctx);
        for (int i = 0; i < gs.length(); i++) {
            JSONObject g = gs.optJSONObject(i);
            if (g == null || !g.optBoolean("share")) continue;
            if (onlyTopic != null && !onlyTopic.equals(g.optString("topic"))) continue;
            try {
                JSONObject m = new JSONObject();
                m.put("v", 1); m.put("ver", "1.43"); m.put("r2", 1); m.put("ty", "loc"); m.put("from", g.optString("me")); m.put("name", g.optString("name"));
                m.put("ts", System.currentTimeMillis()); m.put("lat", Math.round(lat * 1e5) / 1e5); m.put("lon", Math.round(lon * 1e5) / 1e5); m.put("acc", Math.round(acc));
                if (bat >= 0) { m.put("bat", bat % 1000); m.put("chg", bat >= 1000); }
                if (spd >= 0) m.put("spd", Math.round(spd * 10) / 10.0);
                if (live) post(liveTopic(g.getString("topic")), encrypt(g.getString("key"), m.toString().getBytes("UTF-8")).getBytes("UTF-8"), null, 8000, false);
                else post(g.getString("topic"), encrypt(g.getString("key"), m.toString().getBytes("UTF-8")).getBytes("UTF-8"), null, 20000, g.optBoolean("dual", true));
            } catch (Exception e) { }
        }
    }

    /** Things your circle can be told about you, checked on every location fix in the background:
     *  leaving/arriving home or a saved place, low battery, starting to drive. Each circle chooses what it gets ("push"). */
    static void myEvents(Context ctx, double lat, double lon, float acc, float spd) {
        SharedPreferences p = prefs(ctx);
        if (!anySharing(p)) return;
        long now = System.currentTimeMillis();
        SharedPreferences.Editor ed = p.edit();
        // --- where am I: home, one of my places, or nowhere (with hysteresis so GPS wobble doesn't flip it) ---
        if (acc <= 100) try {
            JSONArray pl = new JSONArray();
            String hm = p.getString("homeLL", "");
            if (hm.contains(",")) { String[] a = hm.split(","); JSONObject h = new JSONObject(); h.put("n", "home"); h.put("lat", Double.parseDouble(a[0])); h.put("lon", Double.parseDouble(a[1])); h.put("r", 150); h.put("home", true); pl.put(h); }
            JSONArray mine = new JSONArray(p.getString("places", "[]"));
            for (int i = 0; i < mine.length(); i++) { JSONObject q = mine.getJSONObject(i); if (!q.optBoolean("home")) pl.put(q); }
            String at = p.getString("myAt", null), cand = "";
            double best = 1e9;
            for (int i = 0; i < pl.length(); i++) {
                JSONObject q = pl.getJSONObject(i);
                double d = Math.hypot((lat - q.getDouble("lat")) * 111320, (lon - q.getDouble("lon")) * 111320 * Math.cos(Math.toRadians(lat)));
                double r = q.optDouble("r", 150);
                boolean inside = q.getString("n").equals(at) ? (d < r + 250 || acc > 50) : d < r && acc < 80;   // leave only well outside, on a sharp fix
                if (inside && d < best) { best = d; cand = q.getString("n"); }
            }
            if (at == null) ed.putString("myAt", cand);                                            // first fix: just remember
            else if (!cand.equals(at)) {
                String pend = p.getString("myAtPend", "");
                boolean same = pend.equals(cand);
                int n = same ? p.getInt("myAtN", 0) + 1 : 1;
                long since = same ? p.getLong("myAtPendT", now) : now;
                if (!same) ed.putLong("myAtPendT", now);
                // leaving a place only counts after 10 minutes away (a wrong fix indoors is gone by then); arriving after two fixes
                if (n >= 2 && (at.isEmpty() || now - since >= 10 * 60000L)) {                       // confirmed
                    ed.putString("myAt", cand).putString("myAtPend", "").putInt("myAtN", 0);
                    if (!at.isEmpty()) pushEvent(ctx, p, "home".equals(at) ? "home" : "places", "leave", at);
                    if (!cand.isEmpty()) pushEvent(ctx, p, "home".equals(cand) ? "home" : "places", "arrive", cand);
                } else ed.putString("myAtPend", cand).putInt("myAtN", n);
            } else ed.putString("myAtPend", "").putInt("myAtN", 0);
        } catch (Exception e) { }
        // --- battery low (once per discharge) ---
        int bat = battery(ctx);
        if (bat >= 0) {
            int lvl = bat % 1000; boolean chg = bat >= 1000;
            if (!chg && lvl <= 15 && !p.getBoolean("batSent", false)) { ed.putBoolean("batSent", true); pushEvent(ctx, p, "battery", "battery", String.valueOf(lvl)); }
            if (chg || lvl >= 30) ed.putBoolean("batSent", false);
        }
        // --- started driving: faster than ~30 km/h on two fixes, at most once per 30 min after being still ---
        if (spd >= 0) {
            int fast = spd > 8.5 ? p.getInt("fastN", 0) + 1 : 0;
            ed.putInt("fastN", fast);
            if (spd < 1.5) ed.putLong("stillAt", now);
            if (fast == 2 && now - p.getLong("driveSent", 0) > 30 * 60000 && now - p.getLong("stillAt", 0) < 20 * 60000) { ed.putLong("driveSent", now); pushEvent(ctx, p, "drive", "drive", ""); }
        }
        ed.apply();
    }

    static void pushEvent(Context ctx, SharedPreferences p, String kind, String ev, String place) {
        if (!allow(ctx, 225)) return;
        JSONArray gs = groups(p);
        for (int i = 0; i < gs.length(); i++) {
            JSONObject g = gs.optJSONObject(i);
            if (g == null || !g.optBoolean("share")) continue;
            JSONObject push = g.optJSONObject("push");
            if (push == null || !push.optBoolean(kind)) continue;
            try {
                JSONObject m = new JSONObject();
                m.put("v", 1); m.put("ver", "1.43"); m.put("r2", 1); m.put("ty", "event"); m.put("ev", ev); m.put("kind", kind); m.put("place", place);
                m.put("from", g.optString("me")); m.put("name", g.optString("name")); m.put("ts", System.currentTimeMillis());
                post(g.getString("topic"), encrypt(g.getString("key"), m.toString().getBytes("UTF-8")).getBytes("UTF-8"), null, 20000, g.optBoolean("dual", true));
            } catch (Exception e) { }
        }
    }

    static String[] eventText(JSONObject env, String name) {
        String ev = env.optString("ev"), pl = env.optString("place"), kind = env.optString("kind");
        if ("battery".equals(ev)) return new String[]{"🪫 " + name + "'s battery is low", pl + "% left. They may go offline soon."};
        if ("drive".equals(ev)) return new String[]{"🚗 " + name + " started driving", "Just now"};
        boolean home = "home".equals(kind);
        if ("leave".equals(ev)) return new String[]{(home ? "🏠 " : "🚶 ") + name + " left " + (home ? "home" : pl), "Just now"};
        if ("arrive".equals(ev)) return new String[]{(home ? "🏠 " : "📍 ") + name + (home ? " arrived home" : " arrived at " + pl), "Just now"};
        return null;
    }

    /** One notification per person for their comings and goings: the newest on top, what happened before it underneath.
     *  The same news from a second circle (or twice) is dropped, and it only buzzes again after 10 quiet minutes. */
    static void personNote(Context ctx, SharedPreferences p, String name, String title, long ts) {
        String who = name.trim().toLowerCase(java.util.Locale.ROOT), key = "pn:" + who;
        long now = System.currentTimeMillis();
        try {
            JSONArray old = new JSONArray(p.getString(key, "[]")), log = new JSONArray();
            for (int i = 0; i < old.length(); i++) {
                JSONObject e = old.optJSONObject(i); if (e == null || now - e.optLong("ts") > 45 * 60000L) continue;
                if (e.optString("t").equals(title) && Math.abs(ts - e.optLong("ts")) < 10 * 60000L) return;   // already told
                log.put(e);
            }
            JSONObject e = new JSONObject(); e.put("t", title); e.put("ts", ts); log.put(e);
            while (log.length() > 5) log.remove(0);
            long lastBuzz = p.getLong("pnBuzz:" + who, 0); boolean quiet = now - lastBuzz < 10 * 60000L;
            SharedPreferences.Editor ed = p.edit().putString(key, log.toString()); if (!quiet) ed.putLong("pnBuzz:" + who, now); ed.apply();
            java.text.SimpleDateFormat hm = new java.text.SimpleDateFormat("HH:mm", java.util.Locale.ROOT);
            StringBuilder sb = new StringBuilder();
            for (int i = log.length() - 2; i >= 0; i--) {
                JSONObject x = log.getJSONObject(i); String t = x.optString("t");
                int sp = t.indexOf(' '); if (sp > 0) t = t.substring(sp + 1);   // drop the emoji
                sb.append(sb.length() > 0 ? "\n" : "Before: ").append(hm.format(new java.util.Date(x.optLong("ts")))).append(" ").append(t);
            }
            AlarmReceiver.show(ctx, "who:" + who, title, sb.length() > 0 ? sb.toString() : "Just now", true, quiet);
        } catch (Exception x) { AlarmReceiver.show(ctx, "who:" + who, title, "Just now", true); }
    }

    /** "Sam arrived at B&B" / "Sam left B&B" for the places you saved (radius ~150 m). */
    static void placeAlert(Context ctx, SharedPreferences p, JSONObject env) {
        if (!p.getBoolean("placeAlerts", true)) return;
        try {
            JSONArray pl = new JSONArray(p.getString("places", "[]"));
            double lat = env.getDouble("lat"), lon = env.getDouble("lon"), acc = env.optDouble("acc", 40);
            if (acc > 100) return;                                   // a rough fix (indoors, cell towers) says nothing about where they are
            if (p.getLong("evAt:" + env.optString("from"), 0) > 0) return;   // their phone tells us itself when they leave or arrive: don't guess on top of that
            String key = "in:" + env.optString("from"), was = p.getString(key, null);
            String now = "";
            for (int i = 0; i < pl.length(); i++) {
                JSONObject q = pl.getJSONObject(i);
                double d = Math.hypot((lat - q.getDouble("lat")) * 111320, (lon - q.getDouble("lon")) * 111320 * Math.cos(Math.toRadians(lat)));
                double r = q.optDouble("r", 150);
                boolean inside = q.getString("n").equals(was) ? (d < r + 250 + acc / 2 || acc > 50) : d < r && acc < 80;   // leave only well outside: GPS wobble at home is not leaving
                if (inside) { now = q.getString("n"); break; }
            }
            boolean recentEvent = System.currentTimeMillis() - p.getLong("evAt:" + env.optString("from"), 0) < 15 * 60000;
            if (was == null) { p.edit().putString(key, now).apply(); return; }                  // first sighting
            if (was.equals(now)) { p.edit().remove("inP:" + env.optString("from")).apply(); return; }
            String pend = p.getString("inP:" + env.optString("from"), null);
            long tNow = env.optLong("ts", System.currentTimeMillis());
            if (!now.equals(pend)) { p.edit().putString("inP:" + env.optString("from"), now).putLong("inPT:" + env.optString("from"), tNow).apply(); return; }   // wait for a second fix that agrees
            if (!was.isEmpty() && tNow - p.getLong("inPT:" + env.optString("from"), tNow) < 10 * 60000L) return;          // left only after 10 minutes away
            p.edit().putString(key, now).remove("inP:" + env.optString("from")).apply();
            if (recentEvent) return;                                                              // they already told us themselves
            String name = env.optString("name", "Someone");
            personNote(ctx, p, name, !now.isEmpty() ? "📍 " + name + " arrived at " + now : "🚶 " + name + " left " + was, System.currentTimeMillis());
        } catch (Exception e) { }
    }

    /** Checks the relay for new group messages and shows a notification for each (works while the app is closed). */
    static synchronized void pollAndNotify(Context ctx) {   // one poll at a time: never the same message twice
        SharedPreferences p = prefs(ctx);
        if (!p.getBoolean("notify", true)) return;
        JSONArray gs = groups(p);
        for (int i = 0; i < gs.length(); i++) {
            JSONObject g = gs.optJSONObject(i);
            if (g != null) pollGroup(ctx, p, g, gs.length() > 1);
        }
    }

    static String[] nudgeText(String k) {
        switch (k) {
            case "omw": return new String[]{"🏃", "On my way"};
            case "late": return new String[]{"⏰", "Running late"};
            case "here": return new String[]{"📍", "I'm here"};
            case "wait": return new String[]{"✋", "Wait for me"};
            case "food": return new String[]{"🍕", "Food?"};
            case "coffee": return new String[]{"☕", "Coffee?"};
            case "drink": return new String[]{"🥂", "Drinks?"};
            case "love": return new String[]{"❤️", "Thinking of you"};
            case "lol": return new String[]{"😂", "Haha"};
            case "yes": return new String[]{"👍", "Sounds good"};
            case "night": return new String[]{"🌙", "Good night"};
            case "yay": return new String[]{"🎉", "Yay!"};
            case "morning": return new String[]{"☀️", "Good morning"};
            case "hi": return new String[]{"👋", "Hey!"};
            case "sleep": return new String[]{"😴", "Sleep well"};
            case "home": return new String[]{"🏠", "Home safe"};
            case "call": return new String[]{"📞", "Call me?"};
            case "miss": return new String[]{"🥺", "Miss you"};
            case "hug": return new String[]{"🤗", "Sending a hug"};
            case "kiss": return new String[]{"😘", "Kisses"};
            case "lovey": return new String[]{"💞", "Love you"};
            case "proud": return new String[]{"🥹", "Proud of you"};
            case "bff": return new String[]{"🫶", "Best friends"};
            case "cheers": return new String[]{"🍻", "Cheers!"};
            case "party": return new String[]{"🪩", "Party!"};
            case "five": return new String[]{"🙌", "High five"};
            case "luck": return new String[]{"🍀", "Good luck"};
            case "pic": return new String[]{"📸", "Send a pic!"};
            case "omg": return new String[]{"😱", "OMG"};
            default: return null;
        }
    }

    static void pollGroup(Context ctx, SharedPreferences p, JSONObject g, boolean many) {
        String topic = g.optString("topic", null), key = g.optString("key", null), me = g.optString("me", "");
        if (topic == null || key == null) return;
        String gl = many && g.optString("gname").length() > 0 ? " (" + g.optString("gname") + ")" : "";
        for (int src = 0; src < 2; src++) {   // our own relay first, then ntfy.sh (older phones in the group still use it)
        String base = src == 0 ? RELAY2 : RELAY, lk = (src == 0 ? "lastNoteR:" : "lastNote:") + topic;
        String since = src == 0 ? p.getString(lk, "6h") : p.getString(lk, p.getString("lastNote", "6h"));
        try {
            String txt = http("GET", base + topic + "/json?poll=1&since=" + since, null, null, 20000);
            String last = null;
            for (String line : txt.split("\n")) {
                line = line.trim(); if (line.isEmpty()) continue;
                JSONObject o = new JSONObject(line);
                if (!"message".equals(o.optString("event"))) continue;
                last = o.optString("id", last);
                try {
                    JSONObject env = new JSONObject(new String(decrypt(key, o.optString("message")), "UTF-8"));
                    if (me.equals(env.optString("from"))) continue;
                    if (seenBefore(p, env)) continue;
                    // someone removed from the circle (their old phone) stays out, even if that phone keeps sending
                    String goneK = "gone:" + topic + ":" + env.optString("from"), ty0 = env.optString("ty");
                    if ("bye".equals(ty0)) { p.edit().putBoolean(goneK, true).apply(); continue; }
                    if ("hello".equals(ty0)) p.edit().remove(goneK).apply();
                    else if (p.getBoolean(goneK, false)) continue;
                    String ty = env.optString("ty"), name = env.optString("name", "Your group") + gl, cap = env.optString("cap", "");
                    String title = null, text = null;
                    if ("loc".equals(ty)) { placeAlert(ctx, p, env); continue; }
                    if ("event".equals(ty)) {
                        if (System.currentTimeMillis() - env.optLong("ts", 0) > 3 * 3600000L) continue;   // too old to matter
                        String[] t = eventText(env, name); if (t == null) continue;
                        p.edit().putLong("evAt:" + env.optString("from"), System.currentTimeMillis()).apply();
                        personNote(ctx, p, env.optString("name", "Someone"), t[0], env.optLong("ts", System.currentTimeMillis())); continue;
                    }
                    if ("nudge".equals(ty)) {   // fun nudges: muted per group, nothing old, at most one per person per minute (the newest replaces the last one)
                        if (g.optBoolean("nudgeOff")) continue;
                        long age = System.currentTimeMillis() - env.optLong("ts", 0);
                        if (age > 20 * 60000L || age < -5 * 60000L) continue;
                        String from = env.optString("from"), k = env.optString("k");
                        String[] nu = nudgeText(k); if (nu == null) continue;
                        long lastAt = p.getLong("nuAt:" + from, 0);
                        if (System.currentTimeMillis() - lastAt < 60000L) continue;
                        p.edit().putLong("nuAt:" + from, System.currentTimeMillis()).apply();
                        AlarmReceiver.show(ctx, "nu:" + topic + ":" + from, nu[0] + " " + name, nu[1], true); continue;
                    }
                    if ("game".equals(ty)) {   // only an invite to play makes a notification (moves in a running game never do)
                        if (!"inv".equals(env.optString("k"))) continue;
                        boolean forMe = g.optString("me").equals(env.optString("to")); JSONArray toA = env.optJSONArray("to");
                        if (toA != null) for (int q = 0; q < toA.length(); q++) if (g.optString("me").equals(toA.optString(q))) forMe = true;
                        if (!forMe) continue;
                        if (System.currentTimeMillis() - env.optLong("ts", 0) > 15 * 60000L) continue;
                        String gk = env.optString("g"), gn = gameName(gk);
                        // the id carries the invite, so tapping the notification joins straight away
                        String nid = "ginv\t" + topic + "\t" + env.optString("from") + "\t" + env.optString("sid") + "\t" + gk + "\t" + env.optString("name", "Someone") + "\t" + env.optLong("ts", System.currentTimeMillis());
                        AlarmReceiver.show(ctx, nid, "🎮 " + name + " invites you to " + gn, "Tap to join now.", true); continue;
                    }
                    if ("locfast".equals(ty)) {   // someone driving near you asks for your position every 30 s for a few minutes
                        if (!g.optString("me").equals(env.optString("to"))) continue;
                        if (System.currentTimeMillis() - env.optLong("ts", 0) > 5 * 60000L) continue;
                        if (p.getBoolean("sharing", false) && g.optBoolean("share")) startFast(ctx, topic, env.optLong("until", 0), env.optInt("rt", 0) == 1);
                        continue;
                    }
                    if ("locreq".equals(ty)) {
                        if (System.currentTimeMillis() - env.optLong("ts", 0) > 30 * 60000) continue;   // old request
                        if (p.getBoolean("sharing", false) && g.optBoolean("share")) {
                            String[] ll = p.getString("lastLoc", "").split(",");
                            if (ll.length >= 3) try { sendLocation(ctx, Double.parseDouble(ll[0]), Double.parseDouble(ll[1]), Float.parseFloat(ll[2]), -1, topic); } catch (Exception ignored) {}
                            continue;
                        }
                        title = "📍 " + name + " asks where you are"; text = "Open the app and switch on “Share my live location” in Group.";
                    }
                    if ("sos".equals(ty)) { title = "🆘 " + name + " needs help"; text = cap.isEmpty() ? "Open the app to see where they are." : cap; }
                    else if ("checkin".equals(ty)) { title = "✅ " + name; text = cap.isEmpty() ? "Checked in: all OK" : cap; }
                    else if ("voice".equals(ty)) { title = "🎙 " + name + " sent a voice note"; text = "Open the app to hear it (it plays by itself)."; }
                    else if ("photo".equals(ty)) { title = "📷 " + name + " added a photo"; text = cap.isEmpty() ? "Open the album to see it." : cap; }
                    else if ("text".equals(ty)) { title = "💬 " + name; text = cap; }
                    else if ("hello".equals(ty)) { title = "👋 " + name + " joined your travel group"; text = "You can now see each other on the map when location sharing is on."; }
                    if (title != null) AlarmReceiver.show(ctx, "grp:" + o.optString("id"), title, text, true);
                } catch (Exception notOurs) { }
            }
            if (last != null) p.edit().putString(lk, last).apply();
        } catch (Exception e) { }
        }
    }
    static String gameName(String k) {
        switch (k == null ? "" : k) {
            case "tcg": return "Shards"; case "pesten": return "Pesten"; case "rpg": return "a Questbook adventure"; case "race": return "Horse race";
            case "kings": return "Kingsen"; case "hl": return "Higher or lower"; case "bus": return "The bus"; case "faker": return "Faker"; case "wolves": return "Werewolves";
            default: return "a game";
        }
    }
}
