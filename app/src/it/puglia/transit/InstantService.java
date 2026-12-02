package it.puglia.transit;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Instant circle messages. Keeps one quiet, idle connection open to a "doorbell" topic on ntfy.sh.
 *  The doorbell carries no content at all: when a friend sends a nudge, a message or an SOS, their phone rings
 *  the bell ("1") and this phone fetches the real (encrypted) message from the relay at once.
 *  Without internet it waits and tries again with growing pauses, and catches up as soon as it's back. */
public class InstantService extends Service {
    static final String CH = "instant", BELL = "https://ntfy.sh/";
    static final int ID = 4711;
    static volatile boolean running;
    static volatile Runnable onRing;               // set by the open app: poll in the app instead of a notification
    private Thread th;
    private volatile HttpURLConnection conn;

    /** The doorbell topic for a circle: derived from the circle's own topic, so only members know it. */
    static String bell(String topic) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] h = md.digest(("bell:" + topic).getBytes("UTF-8"));
            StringBuilder s = new StringBuilder("pt-");
            for (int i = 0; i < 16; i++) s.append(String.format("%02x", h[i] & 255));
            return s.toString();
        } catch (Exception e) { return null; }
    }

    /** Ring a circle's doorbell (called after sending a nudge, message or SOS). */
    static void ring(final String topic) {
        new Thread(new Runnable() { public void run() {
            try { String b = bell(topic); if (b != null) GroupCore.http("POST", BELL + b, "1".getBytes("UTF-8"), null, 15000); } catch (Exception e) { }
        } }).start();
    }

    static boolean wanted(Context c) {
        android.content.SharedPreferences p = GroupCore.prefs(c);
        return p.getBoolean("notify", true) && GroupCore.groups(p).length() > 0;
    }

    static void sync(Context c) {
        Intent i = new Intent(c, InstantService.class);
        try {
            if (!wanted(c)) { if (running) c.stopService(i); return; }
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception e) { }
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            if (nm.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "Instant circle messages (quiet)", NotificationManager.IMPORTANCE_MIN);
                ch.setShowBadge(false); nm.createNotificationChannel(ch);
            }
            b = new Notification.Builder(this, CH);
        } else b = new Notification.Builder(this);
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Intent open = new Intent(this, MainActivity.class); open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        b.setSmallIcon(android.R.drawable.stat_notify_chat).setContentTitle("Connected to your circle")
         .setContentText("Nudges and messages arrive instantly").setPriority(Notification.PRIORITY_MIN).setShowWhen(false)
         .setContentIntent(PendingIntent.getActivity(this, 7, open, fl));
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(ID, b.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
            else startForeground(ID, b.build());
        } catch (Exception e) { try { stopSelf(); } catch (Exception x) { } return START_NOT_STICKY; }
        if (!wanted(this)) { try { stopForeground(true); } catch (Exception e) { } stopSelf(); return START_NOT_STICKY; }
        running = true;
        // settings may have changed (a circle joined or left): reconnect with the new list
        HttpURLConnection c = conn; if (c != null) try { c.disconnect(); } catch (Exception e) { }
        if (th == null || !th.isAlive()) { th = new Thread(loop); th.start(); }
        return START_STICKY;
    }

    @Override public void onDestroy() {
        running = false;
        HttpURLConnection c = conn; if (c != null) try { c.disconnect(); } catch (Exception e) { }
        if (th != null) th.interrupt();
        super.onDestroy();
    }

    private void fetchNow() {
        Runnable r = onRing;
        if (r != null) { try { r.run(); } catch (Exception e) { } return; }   // the app is open: it shows the nudge itself
        try { GroupCore.pollAndNotify(this); } catch (Exception e) { }
    }

    private final Runnable loop = new Runnable() { public void run() {
        long pause = 5000;
        while (running) {
            StringBuilder topics = new StringBuilder();
            JSONArray gs = GroupCore.groups(GroupCore.prefs(InstantService.this));
            for (int i = 0; i < gs.length(); i++) {
                JSONObject g = gs.optJSONObject(i); String b = g == null ? null : bell(g.optString("topic"));
                if (b != null) topics.append(topics.length() > 0 ? "," : "").append(b);
            }
            if (topics.length() == 0) { stopSelf(); return; }
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(BELL + topics + "/json").openConnection();
                c.setConnectTimeout(20000); c.setReadTimeout(5 * 60000);   // ntfy sends a keepalive line well within this
                c.setRequestProperty("User-Agent", "OutAndBack (+https://github.com/jariplayz-source/puglia-transit)");
                conn = c;
                BufferedReader in = new BufferedReader(new InputStreamReader(c.getInputStream(), "UTF-8"));
                fetchNow();          // (re)connected: catch up on anything that came while we were offline
                pause = 5000;
                String line;
                while (running && (line = in.readLine()) != null) {
                    if (line.contains("\"event\":\"message\"")) fetchNow();
                }
                try { in.close(); } catch (Exception e) { }
            } catch (Exception e) { }
            conn = null;
            if (!running) break;
            try { Thread.sleep(pause); } catch (InterruptedException e) { if (!running) break; }
            pause = Math.min(pause * 2, 120000);   // no internet: back off to every 2 minutes, which costs almost nothing
        }
    } };
}
