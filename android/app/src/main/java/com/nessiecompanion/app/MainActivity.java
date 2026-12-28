package com.nessiecompanion.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.text.InputType;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    static final int DEFAULT_BRIDGE_PORT = 8787;
    static final int OLLAMA_PORT = 11434;
    static final String[] MODES = {"auto", "ollama", "gemini", "grok"};
    static final int REQ_SPEECH = 41, REQ_AUDIO = 42, REQ_FILES = 43;
    static final long MAX_FILE_BYTES = 2L * 1024 * 1024 * 1024; // 2 GB per file (streamed upload)

    static final int CYAN = 0xFF00C8FF, GREEN = 0xFF3DDC84, AMBER = 0xFFFFB020, RED = 0xFFFF5A5F, MUTED = 0xFF8A97AD, TEXT = 0xFFE6EDF7;

    static class Computer {
        String id;
        String label;
        String host;
        String fallbackHost;
        int port;
        String token;
        String ollamaModel;

        Computer(String id, String label, String host, String fallbackHost, int port, String token, String ollamaModel) {
            this.id = id;
            this.label = label;
            this.host = host;
            this.fallbackHost = fallbackHost;
            this.port = port > 0 ? port : DEFAULT_BRIDGE_PORT;
            this.token = token == null ? "" : token;
            this.ollamaModel = ollamaModel == null ? "" : ollamaModel;
        }

        JSONObject toJson() {
            JSONObject o = new JSONObject();
            try {
                o.put("id", id);
                o.put("label", label);
                o.put("host", host);
                o.put("fallbackHost", fallbackHost);
                o.put("port", port);
                o.put("token", token);
                o.put("ollamaModel", ollamaModel);
            } catch (Exception ignored) {}
            return o;
        }

        static Computer fromJson(JSONObject o) {
            return new Computer(
                o.optString("id", UUID.randomUUID().toString()),
                o.optString("label", "My Computer"),
                o.optString("host", ""),
                o.optString("fallbackHost", ""),
                o.optInt("port", DEFAULT_BRIDGE_PORT),
                o.optString("token", ""),
                o.optString("ollamaModel", "")
            );
        }
    }

    static class PendingFile {
        Uri uri;
        String name;
        String mime;
        long size;
        PendingFile(Uri u, String n, String m, long s) { uri = u; name = n; mime = m; size = s; }
    }

    static class UploadRejected extends Exception {
        UploadRejected(String m) { super(m); }
    }

    SharedPreferences prefs;
    final Handler ui = new Handler(Looper.getMainLooper());
    final ExecutorService net = Executors.newSingleThreadExecutor();
    final ExecutorService probe = Executors.newSingleThreadExecutor();
    final ExecutorService chatExec = Executors.newCachedThreadPool();

    TextView status;
    EditText input;
    LinearLayout messages, hostBar, chips;
    HorizontalScrollView chipsScroll;
    ScrollView scroll;
    ImageButton ttsBtn, sendBtn;
    final TextView[] pills = new TextView[4];

    final List<Computer> computers = new ArrayList<>();
    volatile String activeComputerId = null;
    volatile int probeGen = 0;
    volatile String activeModel = "";

    enum Link { UNCONFIGURED, UNKNOWN, PRIMARY, FALLBACK, OLLAMA_PRIMARY, OLLAMA_FALLBACK, OFFLINE }
    volatile Link link = Link.UNCONFIGURED;
    volatile String activeBase = null;
    volatile String ollamaBase = null;
    volatile String mode = "auto";
    volatile boolean busy = false;
    volatile int reqSeq = 0;
    volatile boolean cancelRequested = false;
    volatile HttpURLConnection activeConn = null;
    volatile boolean bridgeSettingsKnown = false;
    volatile long lastHistoryRev = -1;

    final List<String[]> history = new ArrayList<>();
    final List<PendingFile> pendingFiles = new ArrayList<>();
    View thinkingRow = null;
    TextView thinkingLabel = null;
    TextToSpeech tts = null;
    boolean ttsReady = false;

    WebView avatarWeb;
    View avatarPanel, avatarShow;
    TextView avatarToggle, avatarStateLabel;
    volatile String avatarState = "idle";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
        prefs = getSharedPreferences("nessie_companion", MODE_PRIVATE);

        status = findViewById(R.id.status);
        input = findViewById(R.id.input);
        messages = findViewById(R.id.messages);
        hostBar = findViewById(R.id.host_bar);
        chips = findViewById(R.id.chips);
        chipsScroll = findViewById(R.id.chips_scroll);
        scroll = findViewById(R.id.scroll);
        ttsBtn = findViewById(R.id.tts);
        sendBtn = findViewById(R.id.send);

        pills[0] = findViewById(R.id.pill_auto);
        pills[1] = findViewById(R.id.pill_ollama);
        pills[2] = findViewById(R.id.pill_gemini);
        pills[3] = findViewById(R.id.pill_grok);
        mode = prefs.getString("mode", "auto");
        for (int i = 0; i < 4; i++) {
            final String m = MODES[i];
            pills[i].setOnClickListener(v -> setMode(m, true));
        }
        updatePills();

        loadComputers();
        renderHostBar();

        findViewById(R.id.settings).setOnClickListener(v -> showSettings());
        status.setOnClickListener(v -> {
            if (activeComputer() == null) showComputerEditor(null, true);
            else probeNow();
        });
        findViewById(R.id.attach).setOnClickListener(v -> pickFiles());
        findViewById(R.id.mic).setOnClickListener(v -> startVoice());
        sendBtn.setOnClickListener(v -> { if (busy) cancelActive(); else sendMessage(); });
        ttsBtn.setOnClickListener(v -> {
            boolean on = !prefs.getBoolean("tts", false);
            prefs.edit().putBoolean("tts", on).apply();
            if (!on && tts != null) tts.stop();
            updateTtsBtn();
        });
        updateTtsBtn();

        input.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_SEND || (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER && event.getAction() == KeyEvent.ACTION_DOWN)) {
                if (!busy) sendMessage();
                return true;
            }
            return false;
        });

        tts = new TextToSpeech(this, st -> {
            if (st == TextToSpeech.SUCCESS) {
                ttsReady = true;
                tts.setLanguage(Locale.US);
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { setAvatarState("talking"); }
                    @Override public void onDone(String id) { setAvatarState(busy ? "thinking" : "idle"); }
                    @Override public void onError(String id) { setAvatarState(busy ? "thinking" : "idle"); }
                });
            }
        });

        setupAvatar();

        if (computers.isEmpty()) {
            setStatus(Link.UNCONFIGURED, null);
            addBot("Hi! I'm Nessie, your personal AI companion. Tap \"+ Add PC\" or enter your computer's IP / Tailscale address below to link your phone to your Linux computer.", null);
            ui.postDelayed(() -> showComputerEditor(null, true), 350);
        } else {
            addBot("Connecting to " + activeComputer().label + "…", null);
            setStatus(Link.UNKNOWN, null);
            probeNow();
        }
    }

    @Override protected void onResume() {
        super.onResume();
        if (activeComputer() != null) probeNow();
        ui.removeCallbacks(periodic);
        ui.postDelayed(periodic, 20000);
        ui.removeCallbacks(historyPoll);
        ui.postDelayed(historyPoll, 1500);
        avatarPaused(false);
    }

    @Override protected void onPause() {
        super.onPause();
        ui.removeCallbacks(periodic);
        ui.removeCallbacks(historyPoll);
        avatarPaused(true);
    }

    @Override protected void onDestroy() {
        if (tts != null) tts.shutdown();
        if (avatarWeb != null) avatarWeb.destroy();
        super.onDestroy();
    }

    final Runnable historyPoll = new Runnable() {
        public void run() { syncHistory(false); ui.postDelayed(this, 4000); }
    };
    final Runnable periodic = new Runnable() {
        public void run() { if (activeComputer() != null) probeNow(); ui.postDelayed(this, 20000); }
    };

    // ---------- Computer profile management ----------
    void loadComputers() {
        computers.clear();
        String raw = prefs.getString("computers", "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                Computer c = Computer.fromJson(arr.getJSONObject(i));
                if (!c.host.trim().isEmpty()) computers.add(c);
            }
        } catch (Exception ignored) {}
        activeComputerId = prefs.getString("activeComputerId", null);
        if (activeComputer() == null && !computers.isEmpty()) {
            activeComputerId = computers.get(0).id;
        }
    }

    void saveComputers() {
        JSONArray arr = new JSONArray();
        for (Computer c : computers) arr.put(c.toJson());
        prefs.edit()
            .putString("computers", arr.toString())
            .putString("activeComputerId", activeComputerId == null ? "" : activeComputerId)
            .apply();
    }

    Computer activeComputer() {
        if (activeComputerId != null) {
            for (Computer c : computers) if (c.id.equals(activeComputerId)) return c;
        }
        return computers.isEmpty() ? null : computers.get(0);
    }

    void renderHostBar() {
        hostBar.removeAllViews();
        Computer act = activeComputer();
        for (Computer c : computers) {
            boolean sel = act != null && c.id.equals(act.id);
            TextView tv = makeHostPill(c.label, sel);
            tv.setOnClickListener(v -> selectComputer(c.id));
            tv.setOnLongClickListener(v -> { showComputerEditor(c, false); return true; });
            hostBar.addView(tv);
        }
        TextView addBtn = makeHostPill("+ Add PC", false);
        addBtn.setTextColor(CYAN);
        addBtn.setOnClickListener(v -> showComputerEditor(null, false));
        hostBar.addView(addBtn);
    }

    TextView makeHostPill(String text, boolean sel) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextSize(13);
        tv.setGravity(Gravity.CENTER);
        tv.setBackgroundResource(R.drawable.bg_pill);
        tv.setSelected(sel);
        tv.setTextColor(sel ? 0xFF041018 : TEXT);
        tv.setTypeface(null, sel ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
        tv.setPadding(dp(12), dp(5), dp(12), dp(5));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(30));
        lp.setMarginEnd(dp(6));
        tv.setLayoutParams(lp);
        tv.setClickable(true);
        return tv;
    }

    void selectComputer(String id) {
        if (id == null || id.equals(activeComputerId)) return;
        if (busy) cancelActive();
        activeComputerId = id;
        saveComputers();
        renderHostBar();
        reconnectActive(true);
    }

    void reconnectActive(boolean resetChat) {
        probeGen++;
        bridgeSettingsKnown = false;
        activeBase = null;
        ollamaBase = null;
        Computer c = activeComputer();
        if (c == null) {
            setStatus(Link.UNCONFIGURED, null);
            return;
        }
        activeModel = c.ollamaModel;
        if (resetChat) {
            messages.removeAllViews();
            history.clear();
            thinkingRow = null;
            lastHistoryRev = -1;
            addBot("Switched to " + c.label + " — connecting…", null);
        }
        setStatus(Link.UNKNOWN, null);
        probeNow();
    }

    // ---------- Connection probing ----------
    String currentToken() {
        Computer c = activeComputer();
        return c == null ? "" : c.token.trim();
    }

    static String buildUrl(String host, int port) {
        if (host == null) return "";
        host = host.trim();
        if (host.isEmpty()) return "";
        if (host.startsWith("http://") || host.startsWith("https://")) return host.replaceAll("/+$", "");
        if (host.matches(".*:\\d+$")) return "http://" + host;
        return "http://" + host + ":" + port;
    }

    void probeNow() {
        final Computer c = activeComputer();
        if (c == null) { setStatus(Link.UNCONFIGURED, null); return; }
        final int gen = probeGen;
        probe.execute(() -> {
            String primary = buildUrl(c.host, c.port);
            String fallback = buildUrl(c.fallbackHost, c.port);
            if (!primary.isEmpty()) {
                JSONObject h = health(primary, 2000);
                if (gen != probeGen) return;
                if (h != null) { connected(Link.PRIMARY, primary, h); return; }
            }
            if (!fallback.isEmpty()) {
                JSONObject h = health(fallback, 3200);
                if (gen != probeGen) return;
                if (h != null) { connected(Link.FALLBACK, fallback, h); return; }
            }
            activeBase = null;
            String op = buildUrl(c.host, OLLAMA_PORT);
            String of = buildUrl(c.fallbackHost, OLLAMA_PORT);
            if (!op.isEmpty() && ollamaOk(op, 1500)) {
                if (gen == probeGen) { ollamaBase = op; setStatus(Link.OLLAMA_PRIMARY, null); }
                return;
            }
            if (!of.isEmpty() && ollamaOk(of, 2500)) {
                if (gen == probeGen) { ollamaBase = of; setStatus(Link.OLLAMA_FALLBACK, null); }
                return;
            }
            if (gen == probeGen) { ollamaBase = null; setStatus(Link.OFFLINE, null); }
        });
    }

    JSONObject health(String base, int timeout) {
        try {
            Resp r = http(base + "/api/health", "GET", null, timeout, timeout);
            if (r.code == 401) {
                ui.post(() -> Toast.makeText(this, "Bridge rejected auth token. Check Settings.", Toast.LENGTH_LONG).show());
                return null;
            }
            if (r.code != 200) return null;
            JSONObject j = new JSONObject(r.body);
            return j.optBoolean("ok") ? j : null;
        } catch (Exception e) { return null; }
    }

    boolean ollamaOk(String base, int timeout) {
        try { return http(base + "/api/tags", "GET", null, timeout, timeout, false).code == 200; }
        catch (Exception e) { return false; }
    }

    void connected(Link l, String base, JSONObject h) {
        activeBase = base;
        ollamaBase = null;
        String m = h.optString("model", "");
        if (!m.isEmpty()) activeModel = m;
        JSONObject s = h.optJSONObject("settings");
        if (s != null && !bridgeSettingsKnown) {
            bridgeSettingsKnown = true;
        }
        setStatus(l, null);
        syncHistory(true);
    }

    void setStatus(Link l, String extra) {
        link = l;
        ui.post(() -> {
            String txt;
            int col;
            switch (l) {
                case PRIMARY: txt = "● Connected"; col = GREEN; break;
                case FALLBACK: txt = "● Tailscale"; col = CYAN; break;
                case OLLAMA_PRIMARY: txt = "● Ollama"; col = AMBER; break;
                case OLLAMA_FALLBACK: txt = "● Ollama (Alt)"; col = AMBER; break;
                case OFFLINE: txt = "● Offline"; col = RED; break;
                case UNCONFIGURED: txt = "● Link PC"; col = AMBER; break;
                default: txt = "● Checking…"; col = MUTED; break;
            }
            if (extra != null && !extra.isEmpty()) txt += " · " + extra;
            status.setText(txt);
            status.setTextColor(col);
        });
    }

    // ---------- Provider pills & TTS ----------
    void updateTtsBtn() {
        boolean on = prefs.getBoolean("tts", false);
        ttsBtn.setColorFilter(on ? CYAN : MUTED);
    }

    void setMode(String m, boolean push) {
        mode = m;
        prefs.edit().putString("mode", m).apply();
        updatePills();
        if (push && activeBase != null) {
            final String base = activeBase;
            net.execute(() -> {
                try {
                    JSONObject o = new JSONObject();
                    o.put("provider", m);
                    http(base + "/api/settings", "POST", o.toString(), 4000, 6000);
                } catch (Exception ignored) {}
            });
        }
    }

    void updatePills() {
        for (int i = 0; i < 4; i++) {
            boolean sel = MODES[i].equals(mode);
            pills[i].setSelected(sel);
            pills[i].setTextColor(sel ? 0xFF041018 : TEXT);
            pills[i].setTypeface(null, sel ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
        }
    }

    // ---------- HTTP ----------
    static class Resp { int code; String body; }

    Resp http(String u, String method, String body, int connTo, int readTo) throws Exception {
        return http(u, method, body, connTo, readTo, true);
    }

    Resp http(String u, String method, String body, int connTo, int readTo, boolean auth) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        if (u.endsWith("/api/chat")) activeConn = c;
        try {
            c.setConnectTimeout(connTo);
            c.setReadTimeout(readTo);
            c.setRequestMethod(method);
            c.setRequestProperty("Accept", "application/json");
            String tok = currentToken();
            if (auth && !tok.isEmpty()) c.setRequestProperty("Authorization", "Bearer " + tok);
            if (body != null) {
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                byte[] b = body.getBytes(StandardCharsets.UTF_8);
                c.setFixedLengthStreamingMode(b.length);
                try (OutputStream os = c.getOutputStream()) { os.write(b); }
            }
            Resp r = new Resp();
            r.code = c.getResponseCode();
            InputStream is = r.code >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            if (is != null) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
                is.close();
            }
            r.body = bo.toString("UTF-8");
            return r;
        } finally {
            if (activeConn == c) activeConn = null;
            c.disconnect();
        }
    }

    // ---------- 3D VRM Avatar ----------
    void setupAvatar() {
        avatarPanel = findViewById(R.id.avatar_panel);
        avatarShow = findViewById(R.id.avatar_show);
        avatarToggle = findViewById(R.id.avatar_toggle);
        avatarStateLabel = findViewById(R.id.avatar_state);
        avatarWeb = findViewById(R.id.avatar_web);

        int h = (int) (getResources().getDisplayMetrics().heightPixels * 0.34);
        avatarPanel.getLayoutParams().height = Math.max(dp(190), h);
        avatarPanel.requestLayout();

        WebSettings ws = avatarWeb.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setAllowFileAccess(false);
        avatarWeb.setBackgroundColor(0x00000000);
        avatarWeb.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        avatarWeb.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage m) {
                android.util.Log.i("NessieAvatar", m.messageLevel() + ": " + m.message());
                return true;
            }
        });
        avatarWeb.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                view.evaluateJavascript("window.setAvatarModel && window.setAvatarModel('default')", null);
                view.evaluateJavascript("window.setAvatarState && window.setAvatarState('" + avatarState + "')", null);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!"appassets.androidplatform.net".equals(u.getHost())) return null;
                String p = u.getPath() == null ? "" : u.getPath();
                if (!p.startsWith("/assets/")) return null;
                String asset = p.substring("/assets/".length());
                if (asset.contains("..")) return null;
                try {
                    InputStream is = getAssets().open(asset);
                    boolean text = asset.endsWith(".html") || asset.endsWith(".js");
                    String mime = asset.endsWith(".html") ? "text/html" : asset.endsWith(".js") ? "application/javascript" : "application/octet-stream";
                    Map<String, String> hdr = new HashMap<>();
                    hdr.put("Access-Control-Allow-Origin", "*");
                    hdr.put("Cache-Control", "no-cache");
                    return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", hdr, is);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        avatarWeb.loadUrl("https://appassets.androidplatform.net/assets/avatar/index.html");

        avatarToggle.setOnClickListener(v -> setAvatarVisible(false));
        avatarShow.setOnClickListener(v -> setAvatarVisible(true));
        setAvatarVisible(prefs.getBoolean("avatarVisible", true));
    }

    void setAvatarVisible(boolean vis) {
        prefs.edit().putBoolean("avatarVisible", vis).apply();
        avatarPanel.setVisibility(vis ? View.VISIBLE : View.GONE);
        avatarShow.setVisibility(vis ? View.GONE : View.VISIBLE);
        avatarPaused(!vis);
    }

    void avatarPaused(boolean paused) {
        if (avatarWeb == null) return;
        ui.post(() -> {
            if (paused) avatarWeb.onPause(); else avatarWeb.onResume();
        });
    }

    void setAvatarState(String st) {
        avatarState = st;
        ui.post(() -> {
            if (avatarStateLabel != null) avatarStateLabel.setText(st);
            if (avatarWeb != null) avatarWeb.evaluateJavascript("window.setAvatarState && window.setAvatarState('" + st + "')", null);
        });
    }

    // ---------- Shared Chat History ----------
    void syncHistory(boolean force) {
        final String base = activeBase;
        if (base == null || busy) return;
        net.execute(() -> {
            try {
                Resp r = http(base + "/api/history", "GET", null, 3000, 6000);
                if (r.code != 200) return;
                JSONObject j = new JSONObject(r.body);
                if (!j.optBoolean("ok")) return;
                long rev = j.optLong("rev", 0);
                if (!force && rev == lastHistoryRev) return;
                lastHistoryRev = rev;
                JSONArray arr = j.optJSONArray("messages");
                List<String[]> items = new ArrayList<>();
                if (arr != null) {
                    for (int i = 0; i < arr.length(); i++) {
                        JSONObject m = arr.getJSONObject(i);
                        items.add(new String[]{ m.optString("role", "assistant"), m.optString("content", ""), m.optString("meta", "") });
                    }
                }
                ui.post(() -> {
                    if (busy) return;
                    messages.removeAllViews();
                    history.clear();
                    thinkingRow = null;
                    if (items.isEmpty()) {
                        Computer c = activeComputer();
                        String cname = c != null ? c.label : "your computer";
                        addBot("Connected to " + cname + ". Ask me anything — your phone and computer share this conversation.", null);
                    } else {
                        for (String[] it : items) {
                            history.add(new String[]{ it[0], it[1] });
                            if ("user".equals(it[0])) addUser(it[1]);
                            else addBot(it[1], it[2].isEmpty() ? null : it[2]);
                        }
                    }
                });
            } catch (Exception ignored) {}
        });
    }

    // ---------- Attachments ----------
    void pickFiles() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, REQ_FILES); }
        catch (Exception e) { Toast.makeText(this, "No file picker available.", Toast.LENGTH_SHORT).show(); }
    }

    void addUri(Uri u) {
        if (u == null) return;
        String name = "file";
        long size = -1;
        try (Cursor c = getContentResolver().query(u, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int ni = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                int si = c.getColumnIndex(OpenableColumns.SIZE);
                if (ni >= 0) name = c.getString(ni);
                if (si >= 0 && !c.isNull(si)) size = c.getLong(si);
            }
        } catch (Exception ignored) {}
        if (size > MAX_FILE_BYTES) {
            Toast.makeText(this, name + " exceeds 2 GB limit.", Toast.LENGTH_LONG).show();
            return;
        }
        String mime = getContentResolver().getType(u);
        if (mime == null) mime = "application/octet-stream";
        pendingFiles.add(new PendingFile(u, name, mime, size));
        renderChips();
    }

    void renderChips() {
        chips.removeAllViews();
        chipsScroll.setVisibility(pendingFiles.isEmpty() ? View.GONE : View.VISIBLE);
        for (int i = 0; i < pendingFiles.size(); i++) {
            final int idx = i;
            PendingFile f = pendingFiles.get(i);
            TextView tv = new TextView(this);
            tv.setText("📎 " + f.name + " ✕");
            tv.setTextSize(12);
            tv.setTextColor(TEXT);
            tv.setBackgroundResource(R.drawable.bg_pill);
            tv.setPadding(dp(10), dp(4), dp(10), dp(4));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            lp.setMarginEnd(dp(6));
            tv.setLayoutParams(lp);
            tv.setOnClickListener(v -> { pendingFiles.remove(idx); renderChips(); });
            chips.addView(tv);
        }
    }

    JSONObject uploadFile(String base, PendingFile f, int idx, int total, int connTo) throws Exception {
        String u = base + "/api/upload?name=" + URLEncoder.encode(f.name, "UTF-8") + "&mime=" + URLEncoder.encode(f.mime, "UTF-8");
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        try {
            c.setConnectTimeout(connTo);
            c.setReadTimeout(300000);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            String tok = currentToken();
            if (!tok.isEmpty()) c.setRequestProperty("Authorization", "Bearer " + tok);
            c.setRequestProperty("Content-Type", "application/octet-stream");
            c.setChunkedStreamingMode(65536);
            try (InputStream in = getContentResolver().openInputStream(f.uri);
                 OutputStream out = c.getOutputStream()) {
                if (in == null) throw new Exception("Cannot read " + f.name);
                byte[] buf = new byte[65536];
                long sent = 0;
                int n;
                while ((n = in.read(buf)) > 0) {
                    if (cancelRequested) throw new Exception("Canceled");
                    out.write(buf, 0, n);
                    sent += n;
                    if (f.size > 0) {
                        int pct = (int) Math.min(100, (sent * 100) / f.size);
                        setProgress("Uploading " + idx + "/" + total + " (" + pct + "%)…");
                    }
                }
            }
            int code = c.getResponseCode();
            InputStream is = code >= 400 ? c.getErrorStream() : c.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            if (is != null) { byte[] buf = new byte[8192]; int n; while ((n = is.read(buf)) > 0) bo.write(buf, 0, n); is.close(); }
            String body = bo.toString("UTF-8");
            if (code == 401) throw new UploadRejected("Bridge rejected auth token. Check Settings.");
            if (code != 200) throw new UploadRejected("Upload error (HTTP " + code + ")");
            return new JSONObject(body);
        } finally {
            c.disconnect();
        }
    }

    // ---------- Chat send & cancel ----------
    void setBusyUi(boolean b) {
        busy = b;
        ui.post(() -> {
            sendBtn.setImageResource(b ? android.R.drawable.ic_menu_close_clear_cancel : android.R.drawable.ic_menu_send);
            sendBtn.setContentDescription(b ? "Stop" : "Send");
            setAvatarState(b ? "thinking" : "idle");
        });
    }

    void setProgress(String msg) {
        ui.post(() -> { if (thinkingLabel != null) thinkingLabel.setText(msg); });
    }

    void cancelActive() {
        cancelRequested = true;
        reqSeq++;
        HttpURLConnection c = activeConn;
        if (c != null) { try { c.disconnect(); } catch (Exception ignored) {} }
        setBusyUi(false);
        removeThinking();
        addBot("(Canceled)", null);
    }

    void sendMessage() {
        final Computer comp = activeComputer();
        if (comp == null) {
            Toast.makeText(this, "Link your computer first.", Toast.LENGTH_SHORT).show();
            showComputerEditor(null, true);
            return;
        }
        if (busy) {
            Toast.makeText(this, "Nessie is still answering. Tap ✕ to stop.", Toast.LENGTH_SHORT).show();
            return;
        }
        String text = input.getText().toString().trim();
        if (text.isEmpty() && pendingFiles.isEmpty()) return;

        final List<PendingFile> sending = new ArrayList<>(pendingFiles);
        pendingFiles.clear();
        renderChips();
        input.setText("");

        InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
        if (imm != null) imm.hideSoftInputFromWindow(input.getWindowToken(), 0);

        String displayText = text;
        if (!sending.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            if (!text.isEmpty()) sb.append(text).append("\n");
            for (PendingFile f : sending) sb.append("📎 ").append(f.name).append("  ");
            displayText = sb.toString().trim();
        }
        addUser(displayText);
        history.add(new String[]{"user", text.isEmpty() ? "(Attached files)" : text});
        showThinking();

        final int mySeq = ++reqSeq;
        cancelRequested = false;
        setBusyUi(true);
        final String reqMode = mode;
        final String fDisplay = displayText;

        chatExec.execute(() -> {
            String reply = null, who = null, err = null;
            try {
                JSONObject payload = new JSONObject();
                JSONArray arr = new JSONArray();
                int start = Math.max(0, history.size() - 20);
                while (start < history.size() && !history.get(start)[0].equals("user")) start++;
                for (int i = start; i < history.size(); i++) {
                    JSONObject m = new JSONObject();
                    m.put("role", history.get(i)[0]);
                    m.put("content", history.get(i)[1]);
                    arr.put(m);
                }
                payload.put("messages", arr);
                payload.put("provider", reqMode);
                payload.put("cloudFallback", false);
                payload.put("autoEscalate", prefs.getBoolean("autoEscalate", true));
                payload.put("ollamaThink", prefs.getBoolean("ollamaThink", false));
                payload.put("displayText", fDisplay);

                ArrayList<String> bases = new ArrayList<>();
                if (activeBase != null) bases.add(activeBase);
                String primary = buildUrl(comp.host, comp.port);
                String fallback = buildUrl(comp.fallbackHost, comp.port);
                if (!primary.isEmpty() && !bases.contains(primary)) bases.add(primary);
                if (!fallback.isEmpty() && !bases.contains(fallback)) bases.add(fallback);

                if (!sending.isEmpty()) {
                    String upBase = null;
                    JSONArray ups = null;
                    String upErr = null;
                    for (String base : bases) {
                        try {
                            ups = new JSONArray();
                            for (int k = 0; k < sending.size(); k++) {
                                ups.put(uploadFile(base, sending.get(k), k + 1, sending.size(), base.equals(primary) ? 4000 : 6000));
                            }
                            upBase = base;
                            break;
                        } catch (java.net.ConnectException | java.net.UnknownHostException | java.net.NoRouteToHostException e) {
                            ups = null;
                        } catch (java.net.SocketTimeoutException e) {
                            ups = null;
                            upErr = "Upload timed out. Check connection to " + comp.label + ".";
                        } catch (UploadRejected e) {
                            upErr = e.getMessage();
                            break;
                        } catch (Exception e) {
                            upErr = "Upload failed: " + e.getMessage();
                            break;
                        }
                    }
                    if (upBase == null) {
                        throw new Exception(upErr != null ? upErr : "Can't reach " + comp.label + " to upload files. Check Wi-Fi / Tailscale and nessie-phone-bridge.service.");
                    }
                    payload.put("uploadedFiles", ups);
                    bases.clear();
                    bases.add(upBase);
                    setProgress("…");
                }

                boolean unauthorized = false;
                for (String base : bases) {
                    try {
                        Resp r = http(base + "/api/chat", "POST", payload.toString(), base.equals(primary) ? 2500 : 4000, 420000);
                        if (r.code == 401) { unauthorized = true; continue; }
                        JSONObject j = new JSONObject(r.body);
                        if (r.code == 200 && j.optBoolean("ok")) {
                            reply = j.optString("text", j.optString("reply", ""));
                            who = cap(j.optString("provider", "ollama"));
                            if (j.optBoolean("fallback")) who += " · fallback";
                            activeBase = base;
                            setStatus(base.equals(primary) ? Link.PRIMARY : Link.FALLBACK, null);
                            break;
                        }
                        err = j.optString("error", "HTTP " + r.code);
                        break;
                    } catch (java.net.ConnectException | java.net.SocketTimeoutException | java.net.UnknownHostException | java.net.NoRouteToHostException e) {
                        // try next candidate
                    } catch (Exception e) {
                        err = e.getMessage();
                    }
                }
                if (reply == null && err == null && unauthorized) err = "Bridge rejected the auth token. Check Settings.";
                if (reply == null && err == null && !activeModel.isEmpty()) {
                    // Direct Ollama fallback if bridge is offline
                    String[] obs = { buildUrl(comp.host, OLLAMA_PORT), buildUrl(comp.fallbackHost, OLLAMA_PORT) };
                    for (int idx = 0; idx < obs.length; idx++) {
                        String ob = obs[idx];
                        if (ob.isEmpty()) continue;
                        try {
                            JSONObject p = new JSONObject();
                            p.put("model", activeModel);
                            p.put("stream", false);
                            p.put("think", false);
                            JSONArray ms = new JSONArray();
                            ms.put(new JSONObject().put("role", "system").put("content", "You are Nessie, a sharp, direct personal AI companion. Reply briefly unless asked for detail."));
                            for (int i = 0; i < arr.length(); i++) ms.put(arr.get(i));
                            p.put("messages", ms);
                            Resp r = http(ob + "/api/chat", "POST", p.toString(), 2500, 300000, false);
                            if (r.code == 200) {
                                reply = new JSONObject(r.body).getJSONObject("message").optString("content", "").replaceAll("(?s)<think>.*?</think>", "").trim();
                                who = "Ollama direct";
                                setStatus(idx == 0 ? Link.OLLAMA_PRIMARY : Link.OLLAMA_FALLBACK, null);
                                break;
                            }
                        } catch (Exception ignored) {}
                    }
                }
                if (reply == null && err == null) {
                    err = "Can't reach " + comp.label + ". Check Wi-Fi / Tailscale and nessie-phone-bridge.service.";
                    setStatus(Link.OFFLINE, null);
                }
            } catch (OutOfMemoryError e) {
                err = "Attachments are too large for this device. Try smaller files.";
            } catch (Exception e) {
                err = "Couldn't send: " + e.getMessage();
            }

            final String fReply = reply, fWho = who, fErr = err;
            ui.post(() -> {
                if (mySeq != reqSeq) return;
                setBusyUi(false);
                removeThinking();
                if (fReply != null) {
                    history.add(new String[]{"assistant", fReply});
                    addBot(fReply, fWho);
                    if (prefs.getBoolean("tts", false) && ttsReady) {
                        tts.speak(fReply, TextToSpeech.QUEUE_FLUSH, null, "nessie-" + System.currentTimeMillis());
                    }
                } else {
                    addBot("⚠ " + fErr, null);
                }
            });
        });
    }

    // ---------- Message UI ----------
    void addUser(String text) {
        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextColor(TEXT);
        tv.setTextSize(15);
        tv.setBackgroundResource(R.drawable.bg_bubble_user);
        tv.setPadding(dp(12), dp(8), dp(12), dp(8));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.gravity = Gravity.END;
        lp.topMargin = dp(6);
        lp.leftMargin = dp(48);
        tv.setLayoutParams(lp);
        messages.addView(tv);
        scrollBottom();
    }

    void addBot(String text, String meta) {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setBackgroundResource(R.drawable.bg_bubble_bot);
        wrap.setPadding(dp(12), dp(8), dp(12), dp(8));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.gravity = Gravity.START;
        lp.topMargin = dp(6);
        lp.rightMargin = dp(40);
        wrap.setLayoutParams(lp);

        TextView tv = new TextView(this);
        tv.setText(text);
        tv.setTextColor(TEXT);
        tv.setTextSize(15);
        tv.setTextIsSelectable(true);
        wrap.addView(tv);

        if (meta != null && !meta.isEmpty()) {
            TextView mv = new TextView(this);
            mv.setText(meta);
            mv.setTextColor(MUTED);
            mv.setTextSize(11);
            mv.setPadding(0, dp(3), 0, 0);
            wrap.addView(mv);
        }
        messages.addView(wrap);
        scrollBottom();
    }

    void showThinking() {
        removeThinking();
        TextView tv = new TextView(this);
        tv.setText("…");
        tv.setTextColor(MUTED);
        tv.setTextSize(15);
        tv.setBackgroundResource(R.drawable.bg_bubble_bot);
        tv.setPadding(dp(14), dp(8), dp(14), dp(8));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.gravity = Gravity.START;
        lp.topMargin = dp(6);
        tv.setLayoutParams(lp);
        thinkingRow = tv;
        thinkingLabel = tv;
        messages.addView(tv);
        scrollBottom();
    }

    void removeThinking() {
        if (thinkingRow != null) {
            messages.removeView(thinkingRow);
            thinkingRow = null;
            thinkingLabel = null;
        }
    }

    void scrollBottom() {
        scroll.post(() -> scroll.fullScroll(View.FOCUS_DOWN));
    }

    // ---------- Voice Input ----------
    void startVoice() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO);
            return;
        }
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Talk to Nessie");
        try { startActivityForResult(i, REQ_SPEECH); }
        catch (ActivityNotFoundException e) { Toast.makeText(this, "Speech recognition not available.", Toast.LENGTH_SHORT).show(); }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        if (req == REQ_AUDIO && res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) startVoice();
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (res != RESULT_OK || data == null) return;
        if (req == REQ_SPEECH) {
            ArrayList<String> list = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (list != null && !list.isEmpty()) {
                input.setText(list.get(0));
                if (prefs.getBoolean("autoSendVoice", true)) sendMessage();
            }
        } else if (req == REQ_FILES) {
            if (data.getClipData() != null) {
                for (int i = 0; i < data.getClipData().getItemCount(); i++) addUri(data.getClipData().getItemAt(i).getUri());
            } else if (data.getData() != null) {
                addUri(data.getData());
            }
        }
    }

    // ---------- Computer Editor & Settings Dialogs ----------
    EditText field(LinearLayout parent, String label, String value, String hint, boolean secret) {
        TextView tv = new TextView(this);
        tv.setText(label);
        tv.setTextColor(MUTED);
        tv.setTextSize(12);
        tv.setPadding(0, dp(8), 0, dp(2));
        parent.addView(tv);
        EditText et = new EditText(this);
        et.setText(value);
        et.setHint(hint);
        et.setHintTextColor(MUTED);
        et.setTextColor(TEXT);
        et.setTextSize(14);
        et.setSingleLine(true);
        if (secret) et.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        parent.addView(et);
        return et;
    }

    CheckBox check(LinearLayout parent, String label, boolean on) {
        CheckBox c = new CheckBox(this);
        c.setText(label);
        c.setTextColor(TEXT);
        c.setChecked(on);
        parent.addView(c);
        return c;
    }

    void showComputerEditor(final Computer existing, boolean isFirstRun) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = dp(20);
        box.setPadding(pad, dp(8), pad, dp(8));

        EditText etLabel = field(box, "Computer Name", existing != null ? existing.label : "", "e.g. My Linux PC", false);
        EditText etHost = field(box, "LAN or Tailscale Host / IP", existing != null ? existing.host : "", "e.g. 192.168.1.50 or my-pc.ts.net", false);
        EditText etFallback = field(box, "Optional Tailscale / Fallback Host", existing != null ? existing.fallbackHost : "", "Optional second address for away from home", false);
        EditText etPort = field(box, "Bridge Port", String.valueOf(existing != null ? existing.port : DEFAULT_BRIDGE_PORT), "8787", false);
        etPort.setInputType(InputType.TYPE_CLASS_NUMBER);
        EditText etToken = field(box, "Auth Token (from install.sh, optional)", existing != null ? existing.token : "", "Paste phone-bridge.token if enabled", true);

        TextView tip = new TextView(this);
        tip.setTextColor(MUTED);
        tip.setTextSize(12);
        tip.setPadding(0, dp(8), 0, 0);
        tip.setText("Run desktop/install.sh on your Linux PC to start the Nessie phone bridge and print your IP & token.");
        box.addView(tip);

        ScrollView sv = new ScrollView(this);
        sv.addView(box);

        AlertDialog.Builder b = new AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert)
            .setTitle(existing != null ? "Edit Computer" : (isFirstRun ? "Link Your Computer" : "Add Computer"))
            .setView(sv)
            .setPositiveButton("Save", (d, w) -> {
                String lbl = etLabel.getText().toString().trim();
                String hst = etHost.getText().toString().trim();
                String fb = etFallback.getText().toString().trim();
                String tok = etToken.getText().toString().trim();
                int port = DEFAULT_BRIDGE_PORT;
                try { port = Integer.parseInt(etPort.getText().toString().trim()); } catch (Exception ignored) {}
                if (port <= 0 || port > 65535) port = DEFAULT_BRIDGE_PORT;
                if (hst.isEmpty()) {
                    Toast.makeText(this, "Host / IP is required.", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (lbl.isEmpty()) lbl = hst;
                if (existing != null) {
                    existing.label = lbl;
                    existing.host = hst;
                    existing.fallbackHost = fb;
                    existing.port = port;
                    existing.token = tok;
                    activeComputerId = existing.id;
                } else {
                    Computer nc = new Computer(UUID.randomUUID().toString(), lbl, hst, fb, port, tok, "");
                    computers.add(nc);
                    activeComputerId = nc.id;
                }
                saveComputers();
                renderHostBar();
                reconnectActive(true);
            })
            .setNegativeButton("Cancel", null);

        if (existing != null) {
            b.setNeutralButton("Delete", (d, w) -> {
                computers.remove(existing);
                activeComputerId = computers.isEmpty() ? null : computers.get(0).id;
                saveComputers();
                renderHostBar();
                reconnectActive(true);
            });
        }
        b.show();
    }

    void showSettings() {
        Computer c = activeComputer();
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = dp(20);
        box.setPadding(pad, dp(8), pad, dp(8));

        CheckBox th = check(box, "Ollama thinking mode (slower)", prefs.getBoolean("ollamaThink", false));
        CheckBox ae = check(box, "Auto-escalate large tasks to cloud", prefs.getBoolean("autoEscalate", true));
        CheckBox tt = check(box, "Read replies aloud (TTS)", prefs.getBoolean("tts", false));
        CheckBox av = check(box, "Send automatically after voice input", prefs.getBoolean("autoSendVoice", true));

        TextView info = new TextView(this);
        info.setTextColor(MUTED);
        info.setTextSize(12);
        info.setPadding(0, dp(10), 0, 0);
        String pcText = c != null ? (c.label + " (" + c.host + ":" + c.port + ")") : "None linked";
        info.setText("Active PC: " + pcText
            + (activeModel.isEmpty() ? "" : "\nLocal model: " + activeModel)
            + "\nTip: Long-press any PC pill at the top to edit or delete it.");
        box.addView(info);

        ScrollView sv = new ScrollView(this);
        sv.addView(box);

        AlertDialog.Builder b = new AlertDialog.Builder(this, android.R.style.Theme_Material_Dialog_Alert)
            .setTitle("Nessie Settings")
            .setView(sv)
            .setPositiveButton("Save", (d, w) -> {
                prefs.edit()
                    .putBoolean("ollamaThink", th.isChecked())
                    .putBoolean("autoEscalate", ae.isChecked())
                    .putBoolean("tts", tt.isChecked())
                    .putBoolean("autoSendVoice", av.isChecked())
                    .apply();
                updateTtsBtn();
            })
            .setNegativeButton("Close", null);

        if (c != null) {
            b.setNeutralButton("Edit PC", (d, w) -> showComputerEditor(c, false));
        } else {
            b.setNeutralButton("Link PC", (d, w) -> showComputerEditor(null, false));
        }
        b.show();
    }

    static String cap(String s) {
        if (s == null || s.isEmpty()) return "";
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
