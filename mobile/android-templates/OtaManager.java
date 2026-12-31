package __PACKAGE__;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import java.io.BufferedOutputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * 몽키 점프 v82 (#38961) — Play 정책 준수 "로컬 캐시형 웹 OTA".
 *
 * <p>· server.url 을 쓰지 않는다(원격 웹을 띄우지 않음). WebView 가 로컬 filesDir 에서 직접 읽는
 *   정적 웹 자산(.html/.js/.css/.json/.webmanifest/.png/.jpg/.jpeg/.webp/.svg/.mp3/.woff2/.txt/.ico)만
 *   갱신한다. .dex/.jar/.so/.apk 등 실행 파일은 경로·확장자 검증에서 절대 거부한다(Play Device and Network Abuse).
 *
 * <p>· 흐름: 고정 HTTPS 매니페스트(https://jinsoo-ai.github.io/monkey-jump/ota-manifest.json)를
 *   백그라운드 스레드에서 확인 → 현재 활성 매니페스트(또는 APK 번들 매니페스트)와 sha256 이 다른 파일만
 *   ?v=cacheBust 로 내려받고 같은 파일은 활성 OTA 디렉터리/APK assets/public 에서 복사 →
 *   ota/staging 에 전부 준비 → 전 파일 크기·SHA-256 전수 검증 통과 시에만 ota/active 로 원자 교체.
 *
 * <p>· Play 스토어 네이티브 업데이트가 항상 우선: 저장된 baseVersionCode 가 현재 APK versionCode 와 다르면
 *   활성 OTA 를 즉시 폐기하고 새 APK 번들로 부팅한다. 원격 minNativeVersionCode > 현재 versionCode 면 스킵.
 *
 * <p>· 부팅 헬스체크·자동 롤백: OTA 로 부팅하기 전 ota_boot_attempts 를 +1 하고, JS 가 정상 부팅 후
 *   MonkeyOtaBridge.markBootOk() 를 부르면 0 으로 리셋한다. 2회 이상 markBootOk 가 오지 않으면
 *   활성 OTA 를 삭제해 APK 번들 자산으로 자동 롤백한다.
 */
public class OtaManager {

    private static final String TAG = "MJOTA";

    /** 고정 HTTPS 매니페스트 URL (리다이렉트도 HTTPS + 같은 호스트만 허용). */
    static final String MANIFEST_URL = "https://jinsoo-ai.github.io/monkey-jump/ota-manifest.json";
    static final String BASE_URL = "https://jinsoo-ai.github.io/monkey-jump/";
    static final String ALLOWED_HOST = "jinsoo-ai.github.io";

    static final int CONNECT_TIMEOUT_MS = 3000;
    static final int READ_TIMEOUT_MS = 5000;
    static final int MAX_REDIRECTS = 3;

    static final int MAX_MANIFEST_BYTES = 512 * 1024;           // 512 KB
    static final int MAX_FILE_BYTES = 8 * 1024 * 1024;          // 8 MB / 파일
    static final int MAX_FILES = 1000;                          // 파일 수 상한
    static final long MAX_TOTAL_BYTES = 128L * 1024 * 1024;     // 전체 상한 128 MB

    static final int BOOT_ATTEMPTS_ROLLBACK = 2;
    static final long MIN_CHECK_INTERVAL_MS = 5000L;

    /** Play 정책: WebView 내부에서 해석 가능한 정적 웹 자원만 OTA 로 갱신한다. */
    static final Set<String> ALLOWED_EXTENSIONS = new HashSet<>(Arrays.asList(
        "html", "js", "css", "json", "webmanifest",
        "png", "jpg", "jpeg", "webp", "svg",
        "mp3", "woff2", "txt", "ico"
    ));

    /** 절대 금지 실행 파일 확장자(방어적 이중 검사). */
    static final Set<String> FORBIDDEN_EXTENSIONS = new HashSet<>(Arrays.asList(
        "dex", "jar", "so", "apk", "aab", "class", "odex", "vdex", "smali"
    ));

    static final String PREFS_NAME = "mj_ota_prefs";
    static final String KEY_BASE_VERSION_CODE = "baseVersionCode";
    static final String KEY_BOOT_ATTEMPTS = "ota_boot_attempts";
    static final String KEY_ACTIVE_VERSION = "activeVersion";
    static final String KEY_PENDING_VERSION = "pendingVersion";

    private static final String ASSET_DIR = "public";             // Capacitor DEFAULT_WEB_ASSET_DIR
    private static final String BUNDLED_MANIFEST_ASSET = "public/ota-manifest.json";

    private final Context context;
    private final SharedPreferences prefs;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    final File otaDir;
    final File activeDir;
    final File stagingDir;
    final File prevDir;
    final File activeManifestFile;   // 마지막으로 적용된(active) 매니페스트 사본 — 델타 비교용

    private final AtomicBoolean checking = new AtomicBoolean(false);
    private volatile long lastCheckStartedAt = 0L;

    /** 현재 WebView 가 OTA 디렉터리를 서빙 중인지. */
    private volatile boolean servingOta = false;
    private volatile String servingVersion = "";
    private volatile WebView webView;
    private volatile Bridge bridge;

    // 번들 매니페스트 캐시(자산은 APK 서명으로 무결성 보장)
    private JSONObject bundledManifestCache;

    public OtaManager(Context context) {
        this.context = context.getApplicationContext();
        this.prefs = this.context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        this.otaDir = new File(this.context.getFilesDir(), "ota");
        this.activeDir = new File(otaDir, "active");
        this.stagingDir = new File(otaDir, "staging");
        this.prevDir = new File(otaDir, "prev");
        this.activeManifestFile = new File(otaDir, "active-manifest.json");
    }

    // ══════════════════════════════════════════════════════════════════════
    // 1) 부팅 시 활성 OTA 결정 (Play 네이티브 업데이트 우선 · 헬스체크 카운터 · 자동 롤백)
    // ══════════════════════════════════════════════════════════════════════

    /**
     * 앱 부팅 시(WebView 로드 전) 호출. 활성 OTA 디렉터리가 건강하고 현재 APK versionCode 와 호환되면
     * 그 디렉터리를 반환하고, 아니면 null(번들 APK 자산 사용)을 반환한다.
     *
     * <p>부팅 시도마다 ota_boot_attempts 를 +1 한다. 2회 이상 JS markBootOk() 가 오지 않으면
     * 활성 OTA 를 삭제하고 번들 자산으로 자동 롤백한다.
     */
    public File resolveActiveDirForBoot() {
        if (!isActiveHealthy()) {
            if (activeDir.exists()) {
                Log.w(TAG, "active OTA is incomplete — discarding and using bundled assets");
                discardActiveOta();
            }
            return null;
        }

        int curCode = getCurrentVersionCode();
        int baseCode = prefs.getInt(KEY_BASE_VERSION_CODE, -1);
        if (baseCode != curCode) {
            // Play 스토어 네이티브 업데이트가 우선 — APK 가 바뀌면 이전 APK 기준 OTA 는 폐기한다.
            Log.i(TAG, "baseVersionCode " + baseCode + " != current " + curCode + " — dropping OTA, using new APK bundle");
            discardActiveOta();
            return null;
        }

        int attempts = prefs.getInt(KEY_BOOT_ATTEMPTS, 0) + 1;
        if (attempts >= BOOT_ATTEMPTS_ROLLBACK) {
            Log.w(TAG, "OTA boot attempts reached " + attempts + " without markBootOk — rolling back to bundled assets");
            discardActiveOta();
            return null;
        }
        prefs.edit().putInt(KEY_BOOT_ATTEMPTS, attempts).apply();
        Log.i(TAG, "serving active OTA " + prefs.getString(KEY_ACTIVE_VERSION, "?") + " (boot attempt " + attempts + ")");
        return activeDir;
    }

    /** MainActivity.load() 가 ServerPath(BASE_PATH) 로 활성 OTA 를 지정한 직후 호출. */
    public void markServingActive() {
        servingOta = true;
        servingVersion = safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
    }

    /**
     * MainActivity.onCreate() 에서 super.onCreate() 뒤 안전망으로 호출.
     * Capacitor 8.7.2 BridgeActivity.onCreate() → load() → Bridge 생성자 loadWebView() 가 먼저
     * webView.loadUrl(appUrl) 를 호출하므로, onCreate 뒤에 setServerBasePath 를 부르면 이중 로드가 된다.
     * 그래서 MainActivity 는 load() 에서 bridgeBuilder.setServerPath(new ServerPath(BASE_PATH, activeDir)) 를
     * 먼저 지정한다. 이 메서드는 그 경로를 거치지 못했고 활성 OTA 가 건강할 때만 setServerBasePath 로 전환한다.
     */
    public void applyActiveIfHealthy(Bridge b) {
        attachBridge(b);
        if (b == null || servingOta) return;
        if (!isActiveHealthy()) return;
        if (prefs.getInt(KEY_BASE_VERSION_CODE, -1) != getCurrentVersionCode()) return;
        try {
            b.setServerBasePath(activeDir.getAbsolutePath());
            servingOta = true;
            servingVersion = safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
            Log.i(TAG, "fallback setServerBasePath -> " + activeDir.getAbsolutePath());
        } catch (Exception e) {
            Log.w(TAG, "setServerBasePath fallback failed", e);
        }
    }

    /** JS MonkeyOtaBridge.markBootOk() — 정상 부팅 확인. 부팅 실패 카운터를 0 으로 리셋한다. */
    public void markBootOk() {
        if (!servingOta) return;   // 번들 자산으로 부팅 중이면 OTA 카운터와 무관
        SharedPreferences.Editor ed = prefs.edit().putInt(KEY_BOOT_ATTEMPTS, 0);
        String pending = safe(prefs.getString(KEY_PENDING_VERSION, ""));
        if (!pending.isEmpty() && pending.equals(servingVersion)) ed.remove(KEY_PENDING_VERSION);
        ed.apply();
    }

    // ══════════════════════════════════════════════════════════════════════
    // 2) 백그라운드 업데이트 확인 (호출 즉시 반환 · UI/부팅 블로킹 0ms)
    // ══════════════════════════════════════════════════════════════════════

    public void attachBridge(Bridge b) {
        this.bridge = b;
        try { if (b != null && b.getWebView() != null) this.webView = b.getWebView(); } catch (Exception ignored) {}
    }

    public void attachWebView(WebView wv) {
        this.webView = wv;
    }

    public void checkForUpdateAsync() {
        long now = System.currentTimeMillis();
        if (now - lastCheckStartedAt < MIN_CHECK_INTERVAL_MS) return;   // onCreate 직후 onResume 중복 방지
        if (!checking.compareAndSet(false, true)) return;
        lastCheckStartedAt = now;
        Thread t = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    runUpdateCheck();
                } catch (Throwable e) {
                    Log.w(TAG, "OTA check failed (ignored)", e);
                } finally {
                    checking.set(false);
                }
            }
        }, "mj-ota-check");
        t.setDaemon(true);
        t.start();
    }

    private void runUpdateCheck() {
        Manifest remote;
        try {
            remote = fetchAndValidateManifest();
        } catch (Exception e) {
            Log.w(TAG, "manifest fetch/validate failed — keeping current state", e);
            return;
        }
        if (remote == null) return;

        int curCode = getCurrentVersionCode();
        if (remote.minNativeVersionCode > curCode) {
            Log.i(TAG, "remote manifest needs native " + remote.minNativeVersionCode + " > " + curCode + " — skip (Play update first)");
            return;
        }

        String currentVersion = effectiveCurrentVersion();
        if (remote.version.equals(currentVersion)) {
            Log.i(TAG, "already at " + remote.version + " — skip");
            return;
        }
        String pending = safe(prefs.getString(KEY_PENDING_VERSION, ""));
        if (remote.version.equals(pending) && isActiveHealthy() && remote.version.equals(safe(prefs.getString(KEY_ACTIVE_VERSION, "")))) {
            Log.i(TAG, "already downloaded " + remote.version + " (pending apply) — skip");
            return;
        }

        Log.i(TAG, "update available: " + currentVersion + " -> " + remote.version + " (" + remote.files.size() + " files)");

        // 델타 비교 기준: 활성 OTA 매니페스트(있으면) 또는 APK 번들 매니페스트
        Map<String, String> activeSha = readActiveManifestShaMap();
        Map<String, String> bundledSha = readBundledManifestShaMap();

        deleteRecursive(stagingDir);
        if (!stagingDir.mkdirs() && !stagingDir.isDirectory()) {
            Log.w(TAG, "cannot create staging dir");
            return;
        }

        try {
            int downloaded = 0;
            int reused = 0;
            for (Map.Entry<String, FileEntry> en : remote.files.entrySet()) {
                String rel = en.getKey();
                FileEntry fe = en.getValue();
                File dest = new File(stagingDir, rel);
                File parent = dest.getParentFile();
                if (parent != null && !parent.isDirectory() && !parent.mkdirs()) throw new IOException("mkdirs failed: " + parent);

                boolean ok = false;
                // 1) 활성 OTA 에서 동일 sha256 파일 복사 (다운로드 생략)
                String aSha = activeSha.get(rel);
                if (aSha != null && aSha.equals(fe.sha256)) {
                    File src = new File(activeDir, rel);
                    if (src.isFile() && copyAndVerify(src, dest, fe)) { ok = true; reused++; }
                }
                // 2) APK 번들 자산에서 동일 sha256 파일 복사 (다운로드 생략)
                if (!ok) {
                    String bSha = bundledSha.get(rel);
                    if (bSha != null && bSha.equals(fe.sha256)) {
                        if (copyAssetAndVerify(rel, dest, fe)) { ok = true; reused++; }
                    }
                }
                // 3) 달라진 파일만 HTTPS 로 내려받기 (?v=cacheBust)
                if (!ok) {
                    if (dest.exists()) dest.delete();
                    downloadAndVerify(rel, fe, remote.cacheBust, dest);
                    downloaded++;
                }
            }

            // 전수 검증 — 스테이징의 모든 파일 크기·SHA-256 이 매니페스트와 일치해야 교체한다.
            verifyStaging(remote);

            // 원자 교체: active -> prev, staging -> active
            if (!swapIntoActive()) throw new IOException("atomic swap failed");

            // 교체 성공 — 매니페스트 사본·버전·카운터 기록 (commit 으로 내구성 확보)
            writeActiveManifest(remote.rawJson);
            boolean committed = prefs.edit()
                .putInt(KEY_BASE_VERSION_CODE, curCode)
                .putString(KEY_ACTIVE_VERSION, remote.version)
                .putString(KEY_PENDING_VERSION, remote.version)
                .putInt(KEY_BOOT_ATTEMPTS, 0)
                .commit();
            if (!committed) Log.w(TAG, "prefs commit returned false");

            Log.i(TAG, "OTA " + remote.version + " staged & swapped (downloaded " + downloaded + ", reused " + reused + ")");
            notifyUpdateReady(remote.version);
        } catch (Throwable e) {
            Log.w(TAG, "OTA download/verify failed — staging discarded, existing state kept", e);
            deleteRecursive(stagingDir);   // 실패 시 깔끔히 삭제, 기존 active 무손상
        }
    }

    /** 교체 완료 → UI 스레드로 웹에 알린다: window.__MJ.onOtaUpdateReady(version). */
    private void notifyUpdateReady(final String version) {
        final WebView wv = this.webView;
        if (wv == null) return;
        final String js = "window.__MJ && window.__MJ.onOtaUpdateReady && window.__MJ.onOtaUpdateReady("
            + JSONObject.quote(version) + ");";
        Runnable r = new Runnable() {
            @Override
            public void run() {
                try { wv.evaluateJavascript(js, null); } catch (Exception e) { Log.w(TAG, "notify js failed", e); }
            }
        };
        if (Looper.myLooper() == Looper.getMainLooper()) r.run(); else mainHandler.post(r);
    }

    // ══════════════════════════════════════════════════════════════════════
    // 3) JS 브리지(MonkeyOtaBridge) 메서드 — @JavascriptInterface 는 백그라운드 스레드에서 불린다
    // ══════════════════════════════════════════════════════════════════════

    public Object createJsBridge() {
        return new JsBridge(this);
    }

    /** JS(window.MonkeyOtaBridge) → 네이티브. @JavascriptInterface 메서드는 WebView 브리지 스레드에서 불린다. */
    public static final class JsBridge {

        private final OtaManager mgr;

        JsBridge(OtaManager mgr) {
            this.mgr = mgr;
        }

        @JavascriptInterface
        public void markBootOk() {
            mgr.markBootOk();
        }

        @JavascriptInterface
        public String getOtaStatus() {
            return mgr.buildStatusJson();
        }

        /** 새 OTA 를 지금 적용: Capacitor Bridge.setServerBasePath(active) → 내부적으로 webView.loadUrl(appUrl) 리로드. */
        @JavascriptInterface
        public void applyPendingUpdate() {
            mgr.mainHandler.post(new Runnable() {
                @Override
                public void run() {
                    mgr.applyPendingUpdateOnUi();
                }
            });
        }
    }

    String buildStatusJson() {
        try {
            String pending = safe(prefs.getString(KEY_PENDING_VERSION, ""));
            JSONObject o = new JSONObject();
            o.put("currentVersion", servingOta ? servingVersion : bundledVersion());
            o.put("baseVersionCode", getCurrentVersionCode());
            o.put("activeSource", servingOta ? "ota" : "bundled");
            o.put("pendingVersion", pending.isEmpty() ? JSONObject.NULL : pending);
            o.put("activeVersion", safe(prefs.getString(KEY_ACTIVE_VERSION, "")));
            o.put("servingVersion", servingVersion);
            o.put("nativeVersionName", getVersionName());
            o.put("bootAttempts", prefs.getInt(KEY_BOOT_ATTEMPTS, 0));
            o.put("minNativeVersionCode", 6);
            return o.toString();
        } catch (Exception e) {
            return "{\"error\":\"status\"}";
        }
    }

    private void applyPendingUpdateOnUi() {
        Bridge b = this.bridge;
        if (b == null) return;
        if (!isActiveHealthy()) return;
        String pending = safe(prefs.getString(KEY_PENDING_VERSION, ""));
        String activeVer = safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
        if (!pending.isEmpty()) prefs.edit().remove(KEY_PENDING_VERSION).apply();
        servingOta = true;
        servingVersion = activeVer;
        prefs.edit().putInt(KEY_BOOT_ATTEMPTS, 0).apply();
        try {
            // Capacitor 8.7.2 Bridge.setServerBasePath(path): localServer.hostFiles(path) + webView.post(() -> webView.loadUrl(appUrl)).
            // 즉 이 호출 자체가 로컬 서버의 기준 경로를 OTA 디렉터리로 바꾸고 같은 https://localhost URL 을 다시 로드한다.
            b.setServerBasePath(activeDir.getAbsolutePath());
        } catch (Exception e) {
            Log.w(TAG, "applyPendingUpdate setServerBasePath failed", e);
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 4) 매니페스트 다운로드·검증
    // ══════════════════════════════════════════════════════════════════════

    static class FileEntry {
        final String sha256;
        final int size;
        FileEntry(String sha256, int size) { this.sha256 = sha256; this.size = size; }
    }

    static class Manifest {
        String version = "";
        String cacheBust = "";
        int minNativeVersionCode = 0;
        String rawJson = "";
        final Map<String, FileEntry> files = new LinkedHashMap<>();
    }

    private Manifest fetchAndValidateManifest() throws Exception {
        HttpURLConnection c = connectHttps(MANIFEST_URL);
        try {
            InputStream in = c.getInputStream();
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8 * 1024];
            int n;
            int total = 0;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_MANIFEST_BYTES) throw new IOException("manifest too large (> " + MAX_MANIFEST_BYTES + " bytes)");
                bos.write(buf, 0, n);
            }
            String body = new String(bos.toByteArray(), StandardCharsets.UTF_8);
            return parseAndValidateManifest(body);
        } finally {
            c.disconnect();
        }
    }

    /** 매니페스트 JSON 필드·경로·확장자·크기·상한 검증. 하나라도 어긋나면 예외. */
    static Manifest parseAndValidateManifest(String body) throws Exception {
        Manifest m = new Manifest();
        m.rawJson = body;
        JSONObject o = new JSONObject(body);
        if (o.optInt("schema", -1) != 1) throw new IOException("unsupported manifest schema");
        m.version = o.optString("version", "");
        if (!m.version.matches("^v[0-9A-Za-z._-]{1,32}$")) throw new IOException("bad manifest version");
        m.cacheBust = o.optString("cacheBust", "");
        if (!m.cacheBust.matches("^[0-9A-Za-z._-]{1,64}$")) throw new IOException("bad cacheBust");
        m.minNativeVersionCode = o.optInt("minNativeVersionCode", -1);
        if (m.minNativeVersionCode < 1) throw new IOException("bad minNativeVersionCode");

        JSONObject files = o.optJSONObject("files");
        if (files == null) throw new IOException("files missing");
        if (files.length() < 1 || files.length() > MAX_FILES) throw new IOException("file count out of range: " + files.length());

        long total = 0;
        Iterator<String> it = files.keys();
        while (it.hasNext()) {
            String rel = it.next();
            if (!isSafeRelativePath(rel)) throw new IOException("unsafe path: " + rel);
            JSONObject fo = files.optJSONObject(rel);
            if (fo == null) throw new IOException("bad file entry: " + rel);
            String sha = fo.optString("sha256", "");
            if (!sha.matches("^[0-9a-f]{64}$")) throw new IOException("bad sha256: " + rel);
            int size = fo.optInt("size", -1);
            if (size <= 0 || size > MAX_FILE_BYTES) throw new IOException("bad size: " + rel + " " + size);
            total += size;
            if (total > MAX_TOTAL_BYTES) throw new IOException("manifest total size too large");
            m.files.put(rel, new FileEntry(sha, size));
        }
        // 폴더 경로와 파일 경로 충돌(a 인데 a/b 도 있는 식)은 상식상 없지만 방어: 경로 재확인
        for (String rel : m.files.keySet()) {
            if (!isSafeRelativePath(rel)) throw new IOException("unsafe path: " + rel);
        }
        return m;
    }

    /** 상대 경로 검증: '..', '\\', 선행 '/', 스킴, 허용 확장자 외 파일을 거부한다. */
    static boolean isSafeRelativePath(String rel) {
        if (rel == null || rel.isEmpty() || rel.length() > 200) return false;
        if (rel.startsWith("/") || rel.endsWith("/") || rel.contains("\\") || rel.contains("..") || rel.contains("://")) return false;
        if (rel.indexOf('\0') >= 0) return false;
        if (!rel.matches("^[A-Za-z0-9][A-Za-z0-9._/-]*$")) return false;
        String[] segs = rel.split("/");
        for (String s : segs) {
            if (s.isEmpty() || s.startsWith(".")) return false;   // '..', '.', 숨김 파일 거부
        }
        String base = segs[segs.length - 1];
        int dot = base.lastIndexOf('.');
        if (dot <= 0 || dot == base.length() - 1) return false;
        String ext = base.substring(dot + 1).toLowerCase();
        if (FORBIDDEN_EXTENSIONS.contains(ext)) return false;
        return ALLOWED_EXTENSIONS.contains(ext);
    }

    // ══════════════════════════════════════════════════════════════════════
    // 5) HTTPS 연결(리다이렉트 HTTPS 강제 · 타임아웃 고정)
    // ══════════════════════════════════════════════════════════════════════

    private HttpURLConnection connectHttps(String urlStr) throws IOException {
        String cur = urlStr;
        for (int hop = 0; hop <= MAX_REDIRECTS; hop++) {
            URL u = new URL(cur);
            if (!"https".equalsIgnoreCase(u.getProtocol())) throw new IOException("HTTPS only — refused: " + cur);
            if (u.getHost() == null || !u.getHost().equalsIgnoreCase(ALLOWED_HOST)) throw new IOException("host not allowed: " + cur);
            HttpURLConnection c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(CONNECT_TIMEOUT_MS);
            c.setReadTimeout(READ_TIMEOUT_MS);
            c.setRequestMethod("GET");
            c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            int code = c.getResponseCode();
            if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                if (loc == null || loc.isEmpty()) throw new IOException("redirect without Location");
                URL next = new URL(u, loc);
                if (!"https".equalsIgnoreCase(next.getProtocol())) throw new IOException("HTTPS downgrade refused: " + next);
                if (next.getHost() == null || !next.getHost().equalsIgnoreCase(ALLOWED_HOST)) throw new IOException("redirect host not allowed: " + next);
                cur = next.toString();
                continue;
            }
            if (code != 200) {
                c.disconnect();
                throw new IOException("HTTP " + code + " for " + cur);
            }
            return c;
        }
        throw new IOException("too many redirects: " + urlStr);
    }

    // ══════════════════════════════════════════════════════════════════════
    // 6) 다운로드·복사·검증
    // ══════════════════════════════════════════════════════════════════════

    private void downloadAndVerify(String rel, FileEntry fe, String cacheBust, File dest) throws Exception {
        String url = BASE_URL + rel + "?v=" + cacheBust;
        HttpURLConnection c = connectHttps(url);
        try {
            InputStream in = c.getInputStream();
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            long total = 0;
            try (OutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
                byte[] buf = new byte[16 * 1024];
                int n;
                while ((n = in.read(buf)) != -1) {
                    total += n;
                    if (total > fe.size || total > MAX_FILE_BYTES) throw new IOException("downloaded file too large: " + rel);
                    md.update(buf, 0, n);
                    out.write(buf, 0, n);
                }
            } finally {
                try { in.close(); } catch (Exception ignored) {}
            }
            if (total != fe.size) throw new IOException("size mismatch: " + rel + " got " + total + " expected " + fe.size);
            String got = hex(md.digest());
            if (!got.equals(fe.sha256)) throw new IOException("sha256 mismatch: " + rel);
        } catch (Exception e) {
            try { dest.delete(); } catch (Exception ignored) {}
            throw e;
        } finally {
            c.disconnect();
        }
    }

    private boolean copyAndVerify(File src, File dest, FileEntry fe) {
        try {
            if (src.length() != fe.size) return false;
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            try (InputStream in = new FileInputStream(src); OutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
                byte[] buf = new byte[16 * 1024];
                int n;
                while ((n = in.read(buf)) != -1) { md.update(buf, 0, n); out.write(buf, 0, n); }
            }
            return hex(md.digest()).equals(fe.sha256) && dest.length() == fe.size;
        } catch (Exception e) {
            try { dest.delete(); } catch (Exception ignored) {}
            return false;
        }
    }

    private boolean copyAssetAndVerify(String rel, File dest, FileEntry fe) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            int total = 0;
            try (InputStream in = context.getAssets().open(ASSET_DIR + "/" + rel); OutputStream out = new BufferedOutputStream(new FileOutputStream(dest))) {
                byte[] buf = new byte[16 * 1024];
                int n;
                while ((n = in.read(buf)) != -1) { total += n; md.update(buf, 0, n); out.write(buf, 0, n); }
            }
            if (total != fe.size || !hex(md.digest()).equals(fe.sha256)) { try { dest.delete(); } catch (Exception ignored) {} return false; }
            return true;
        } catch (Exception e) {
            try { dest.delete(); } catch (Exception ignored) {}
            return false;
        }
    }

    /** 스테이징 전수 검증: 매니페스트의 모든 파일이 존재하고 크기·SHA-256 이 정확히 일치해야 한다. */
    private void verifyStaging(Manifest m) throws Exception {
        int count = 0;
        for (Map.Entry<String, FileEntry> en : m.files.entrySet()) {
            String rel = en.getKey();
            if (!isSafeRelativePath(rel)) throw new IOException("unsafe path at verify: " + rel);
            File f = new File(stagingDir, rel);
            if (!f.isFile()) throw new IOException("missing staged file: " + rel);
            FileEntry fe = en.getValue();
            if (f.length() != fe.size) throw new IOException("staged size mismatch: " + rel + " " + f.length() + " != " + fe.size);
            String got = sha256File(f);
            if (!got.equals(fe.sha256)) throw new IOException("staged sha256 mismatch: " + rel);
            count++;
        }
        if (count != m.files.size()) throw new IOException("staged file count mismatch");
        // 스테이징 안에 매니페스트 외의 파일이 남아 있지 않은지(방어)
        List<String> actual = new ArrayList<>();
        collectRelativeFiles(stagingDir, "", actual);
        if (actual.size() != m.files.size()) throw new IOException("unexpected files in staging: " + actual.size() + " vs " + m.files.size());
        for (String rel : actual) {
            if (!m.files.containsKey(rel)) throw new IOException("unexpected staged file: " + rel);
        }
    }

    private void collectRelativeFiles(File dir, String prefix, List<String> out) {
        File[] kids = dir.listFiles();
        if (kids == null) return;
        for (File k : kids) {
            String rel = prefix.isEmpty() ? k.getName() : prefix + "/" + k.getName();
            if (k.isDirectory()) collectRelativeFiles(k, rel, out);
            else out.add(rel);
        }
    }

    private boolean swapIntoActive() {
        deleteRecursive(prevDir);
        boolean hadActive = activeDir.isDirectory();
        if (hadActive) {
            if (!activeDir.renameTo(prevDir)) return false;
        }
        if (!stagingDir.renameTo(activeDir)) {
            // 되돌리기: 이전 활성 세대 복원
            if (hadActive) prevDir.renameTo(activeDir);
            return false;
        }
        deleteRecursive(prevDir);   // 성공 후 이전 세대 정리(공간 절약)
        return true;
    }

    private void writeActiveManifest(String rawJson) {
        File tmp = new File(otaDir, "active-manifest.json.tmp");
        try (OutputStream out = new BufferedOutputStream(new FileOutputStream(tmp))) {
            out.write(rawJson.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            Log.w(TAG, "write active manifest failed", e);
            try { tmp.delete(); } catch (Exception ignored) {}
            return;
        }
        try { activeManifestFile.delete(); } catch (Exception ignored) {}
        if (!tmp.renameTo(activeManifestFile)) Log.w(TAG, "rename active manifest failed");
    }

    // ══════════════════════════════════════════════════════════════════════
    // 7) 활성 매니페스트 · 번들 매니페스트 읽기 (델타 기준)
    // ══════════════════════════════════════════════════════════════════════

    private Map<String, String> readActiveManifestShaMap() {
        Map<String, String> map = new LinkedHashMap<>();
        if (!isActiveHealthy()) return map;
        String curVer = safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
        if (curVer.isEmpty()) return map;
        try {
            String body = readSmallFile(activeManifestFile, MAX_MANIFEST_BYTES);
            if (body == null) return map;
            JSONObject o = new JSONObject(body);
            if (!curVer.equals(o.optString("version", ""))) return map;
            JSONObject files = o.optJSONObject("files");
            if (files == null) return map;
            Iterator<String> it = files.keys();
            while (it.hasNext()) {
                String rel = it.next();
                JSONObject fo = files.optJSONObject(rel);
                if (fo != null) map.put(rel, fo.optString("sha256", ""));
            }
        } catch (Exception e) {
            Log.w(TAG, "read active manifest failed", e);
        }
        return map;
    }

    private Map<String, String> readBundledManifestShaMap() {
        Map<String, String> map = new LinkedHashMap<>();
        JSONObject o = readBundledManifest();
        if (o == null) return map;
        JSONObject files = o.optJSONObject("files");
        if (files == null) return map;
        Iterator<String> it = files.keys();
        while (it.hasNext()) {
            String rel = it.next();
            JSONObject fo = files.optJSONObject(rel);
            if (fo != null) map.put(rel, fo.optString("sha256", ""));
        }
        return map;
    }

    private JSONObject readBundledManifest() {
        if (bundledManifestCache != null) return bundledManifestCache;
        try (InputStream in = context.getAssets().open(BUNDLED_MANIFEST_ASSET)) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8 * 1024];
            int n, total = 0;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_MANIFEST_BYTES) return null;
                bos.write(buf, 0, n);
            }
            bundledManifestCache = new JSONObject(new String(bos.toByteArray(), StandardCharsets.UTF_8));
            return bundledManifestCache;
        } catch (Exception e) {
            return null;
        }
    }

    String bundledVersion() {
        JSONObject o = readBundledManifest();
        return o == null ? "" : o.optString("version", "");
    }

    /** 현재 서빙 중인 웹 콘텐츠 버전 — 활성 OTA(건강하고 base 일치)가 있으면 그 버전, 아니면 번들 버전. */
    private String effectiveCurrentVersion() {
        if (servingOta && isActiveHealthy()) return safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
        if (isActiveHealthy() && prefs.getInt(KEY_BASE_VERSION_CODE, -1) == getCurrentVersionCode()) {
            return safe(prefs.getString(KEY_ACTIVE_VERSION, ""));
        }
        return bundledVersion();
    }

    private boolean isActiveHealthy() {
        return activeDir.isDirectory()
            && new File(activeDir, "index.html").isFile()
            && !safe(prefs.getString(KEY_ACTIVE_VERSION, "")).isEmpty();
    }

    /** 활성 OTA 폐기 — 디렉터리·매니페스트 사본·관련 prefs 정리(번들 APK 자산으로 롤백). */
    private void discardActiveOta() {
        deleteRecursive(activeDir);
        deleteRecursive(prevDir);
        deleteRecursive(stagingDir);
        try { activeManifestFile.delete(); } catch (Exception ignored) {}
        prefs.edit()
            .remove(KEY_BASE_VERSION_CODE)
            .remove(KEY_ACTIVE_VERSION)
            .remove(KEY_PENDING_VERSION)
            .putInt(KEY_BOOT_ATTEMPTS, 0)
            .apply();
        servingOta = false;
        servingVersion = "";
    }

    // ══════════════════════════════════════════════════════════════════════
    // 8) 유틸
    // ══════════════════════════════════════════════════════════════════════

    private String getVersionName() {
        try {
            PackageInfo pi = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            return pi.versionName == null ? "" : pi.versionName;
        } catch (Exception e) {
            return "";
        }
    }

    @SuppressWarnings("deprecation")
    private int getCurrentVersionCode() {
        try {
            PackageInfo pi = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) return (int) pi.getLongVersionCode();
            return pi.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    private static String readSmallFile(File f, int max) {
        if (!f.isFile()) return null;
        try (InputStream in = new FileInputStream(f)) {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8 * 1024];
            int n, total = 0;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > max) return null;
                bos.write(buf, 0, n);
            }
            return new String(bos.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    static String sha256File(File f) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[16 * 1024];
            int n;
            while ((n = in.read(buf)) != -1) md.update(buf, 0, n);
        }
        return hex(md.digest());
    }

    static String hex(byte[] bytes) {
        char[] digits = "0123456789abcdef".toCharArray();
        char[] out = new char[bytes.length * 2];
        for (int i = 0; i < bytes.length; i++) {
            int v = bytes[i] & 0xFF;
            out[i * 2] = digits[v >>> 4];
            out[i * 2 + 1] = digits[v & 0x0F];
        }
        return new String(out);
    }

    static void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) for (File k : kids) deleteRecursive(k);
        }
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }

    private static String safe(String s) { return s == null ? "" : s; }
}
