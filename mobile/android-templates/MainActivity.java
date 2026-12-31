package __PACKAGE__;

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.ServerPath;
import java.io.File;

/**
 * 몽키 점프 Android 셸 — 진짜 풀스크린(엣지-투-엣지 + 컷아웃) + 웹 OTA + Play 인앱 업데이트.
 * 상태바·내비게이션 바를 숨기고, 카메라 펀치홀(display cutout) 뒤까지 웹뷰 게임 화면을 그린다.
 * 포커스가 돌아올 때마다 다시 적용해 앱 전환·다이얼로그 뒤에도 바가 고정되지 않게 한다.
 *
 * <p>v82 (#38961):
 *  · 로컬 캐시형 웹 OTA — OtaManager 가 filesDir/ota/active 의 정적 웹 자산만 서빙(server.url 미사용).
 *    MainActivity.load() 에서 활성 OTA 를 Bridge.Builder.setServerPath(BASE_PATH) 로 먼저 지정한다.
 *    ※ Capacitor 8.7.2 BridgeActivity.onCreate() → load() → Bridge 생성자 loadWebView() 가 생성자 안에서
 *      이미 webView.loadUrl(appUrl) 을 호출하므로(onCreate 의 super.onCreate 반환 시점엔 로드가 이미 시작됨),
 *      onCreate 뒤에 setServerBasePath 만 부르면 번들 로드 → OTA 로드 이중 로드가 된다.
 *      따라서 load() 에서 ServerPath 를 선지정하고, onCreate 의 applyActiveIfHealthy 는 load() 를 못 거친 경우의
 *      안전망으로만 남긴다. (Bridge.setServerBasePath 는 hostFiles(path) 후 webView.loadUrl(appUrl) 로 리로드한다.)
 *  · Google Play 공식 인앱 업데이트(Immediate) — InAppUpdateHelper.
 */
public class MainActivity extends BridgeActivity {

    private OtaManager otaManager;
    private InAppUpdateHelper inAppUpdateHelper;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // v82: ActivityResultLauncher 는 STARTED 전에 등록해야 한다(Play 즉시 업데이트).
        otaManager = new OtaManager(getApplicationContext());
        inAppUpdateHelper = new InAppUpdateHelper(this);

        super.onCreate(savedInstanceState);

        EdgeToEdge.enable(this);
        applyImmersiveFullscreen();

        Bridge bridge = getBridge();
        if (bridge != null && bridge.getWebView() != null) {
            WebView wv = bridge.getWebView();
            // 보안 메모: 이 WebView 는 capacitor.config.json 의 server.url 미사용 · allowMixedContent=false 로
            // Capacitor 로컬 서버(기본 https://localhost)의 번들/OTA 자산만 로드하며 외부 URL 로 이동하지 않는다.
            // 따라서 MonkeyOtaBridge 는 신뢰된 로컬 자산에만 노출된다.
            wv.addJavascriptInterface(otaManager.createJsBridge(), "MonkeyOtaBridge");
            otaManager.attachBridge(bridge);
            // 활성 OTA 가 건강하면(= load() 에서 ServerPath 를 지정하지 못한 경우) setServerBasePath 로 전환한다.
            otaManager.applyActiveIfHealthy(bridge);
        }

        // 백그라운드 스레드에서만 확인 — UI/부팅 블로킹 0ms.
        otaManager.checkForUpdateAsync();
        if (inAppUpdateHelper != null) inAppUpdateHelper.checkAndStartUpdate();
    }

    /**
     * BridgeActivity.onCreate() → this.load() 에서 호출된다(Bridge 생성 전).
     * 여기서 활성 OTA 디렉터리를 정해 Bridge.Builder 에 ServerPath 로 넘기면 첫 로드부터 OTA 를 서빙한다.
     */
    @Override
    protected void load() {
        if (otaManager == null) otaManager = new OtaManager(getApplicationContext());

        // JS 브리지는 페이지 로드 전에 등록 — 첫 스크립트부터 MonkeyOtaBridge 사용 가능.
        // (BridgeActivity.onCreate 가 이미 setContentView(capacitor_bridge_layout_main) 를 마친 뒤 load() 가 불린다.)
        try {
            WebView wv = findViewById(com.getcapacitor.android.R.id.webview);
            if (wv != null) {
                wv.addJavascriptInterface(otaManager.createJsBridge(), "MonkeyOtaBridge");
                otaManager.attachWebView(wv);
            }
        } catch (Throwable ignored) {
        }

        File active = otaManager.resolveActiveDirForBoot();
        if (active != null) {
            bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, active.getAbsolutePath()));
            otaManager.markServingActive();
        }
        super.load();
    }

    @Override
    public void onResume() {
        super.onResume();
        applyImmersiveFullscreen();
        setWebAudioBackground(false);
        if (inAppUpdateHelper != null) inAppUpdateHelper.checkAndStartUpdate();
    }

    @Override
    public void onPause() {
        super.onPause();
        setWebAudioBackground(true);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyImmersiveFullscreen();
        }
    }

    /** v81: 앱이 백그라운드(최소화·다른 앱)로 가면 웹뷰 BGM·효과음을 멈추고, 돌아오면 이어서 재생한다. */
    private void setWebAudioBackground(final boolean isBg) {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (getBridge() == null || getBridge().getWebView() == null) return;
                getBridge().getWebView().evaluateJavascript(
                    "window.__MJ && window.__MJ.setAppBackground && window.__MJ.setAppBackground(" + isBg + ");", null);
            }
        });
    }

    private void applyImmersiveFullscreen() {
        WindowManager.LayoutParams attrs = getWindow().getAttributes();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            attrs.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            attrs.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        getWindow().setAttributes(attrs);

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            controller.hide(WindowInsetsCompat.Type.systemBars());
        }
    }
}
