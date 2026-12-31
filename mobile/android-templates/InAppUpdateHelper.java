package __PACKAGE__;

import android.app.Activity;
import android.util.Log;
import androidx.activity.ComponentActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

/**
 * 몽키 점프 v82 (#38961) — Google Play 공식 인앱 업데이트(Immediate).
 *
 * <p>· 의존성 com.google.android.play:app-update:2.1.0 (patch-android.mjs 가 build.gradle 에 주입).
 * <p>· onCreate() 전에 ActivityResultLauncher 를 등록하고, onCreate()/onResume() 에서 확인한다.
 * <p>· UPDATE_AVAILABLE && isUpdateTypeAllowed(IMMEDIATE) && 이번 세션에 취소하지 않았으면 즉시 업데이트 플로우 시작.
 * <p>· DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS(중단된 즉시 업데이트)면 자동 재개.
 * <p>· 사용자가 취소(RESULT_CANCELED)하면 dismissedThisSession = true — 같은 세션에서 무한 팝업 루프 방지.
 * <p>· 오프라인·사이드로드·에뮬레이터·Play 스토어 없음 등은 조용히 무시해 앱 실행을 방해하지 않는다.
 */
public class InAppUpdateHelper {

    private static final String TAG = "MJUPDATE";
    private static final long MIN_CHECK_INTERVAL_MS = 3000L;

    private final ComponentActivity activity;
    private AppUpdateManager appUpdateManager;
    private ActivityResultLauncher<IntentSenderRequest> launcher;

    private boolean dismissedThisSession = false;
    private boolean flowInProgress = false;
    private long lastCheckAt = 0L;

    public InAppUpdateHelper(ComponentActivity activity) {
        this.activity = activity;
        try {
            this.appUpdateManager = AppUpdateManagerFactory.create(activity.getApplicationContext());
        } catch (Throwable t) {
            this.appUpdateManager = null;   // Play 서비스 없는 기기 등 — 조용히 비활성화
        }
        registerLauncher();
    }

    /** STARTED 전에 ActivityResultLauncher<IntentSenderRequest> 를 등록한다. */
    private void registerLauncher() {
        try {
            launcher = activity.registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                result -> {
                    flowInProgress = false;
                    int code = result == null ? Activity.RESULT_CANCELED : result.getResultCode();
                    if (code == Activity.RESULT_OK) {
                        // 즉시 업데이트 진행 중 — Play 가 앱을 재시작/교체한다.
                        Log.i(TAG, "in-app update flow RESULT_OK");
                    } else if (code == Activity.RESULT_CANCELED) {
                        // 사용자가 취소 — 이번 세션에서는 다시 요구하지 않는다(무한 팝업 방지).
                        dismissedThisSession = true;
                        Log.i(TAG, "in-app update canceled by user — dismissed for this session");
                    } else {
                        // RESULT_IN_APP_UPDATE_FAILED(1) 등 — 조용히 무시, 다음 onResume 에서 재확인 가능.
                        Log.w(TAG, "in-app update result code " + code);
                    }
                }
            );
        } catch (Throwable t) {
            launcher = null;
        }
    }

    /** onCreate()·onResume() 에서 호출. 실패·오프라인·사이드로드·에뮬레이터에서는 조용히 아무것도 하지 않는다. */
    public void checkAndStartUpdate() {
        if (appUpdateManager == null || launcher == null) return;
        if (dismissedThisSession) return;
        long now = System.currentTimeMillis();
        if (now - lastCheckAt < MIN_CHECK_INTERVAL_MS) return;
        lastCheckAt = now;
        try {
            appUpdateManager.getAppUpdateInfo()
                .addOnSuccessListener(this::onUpdateInfo)
                .addOnFailureListener(e -> {
                    // 오프라인 · 사이드로드 · 에뮬레이터 · Play 스토어 없음 — 앱 실행 방해 금지
                    Log.d(TAG, "update info unavailable: " + e.getMessage());
                });
        } catch (Throwable t) {
            Log.d(TAG, "getAppUpdateInfo failed: " + t.getMessage());
        }
    }

    private void onUpdateInfo(AppUpdateInfo info) {
        try {
            if (info == null || dismissedThisSession) return;
            if (!info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) return;
            int availability = info.updateAvailability();
            if (availability == UpdateAvailability.UPDATE_AVAILABLE
                || availability == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                // DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS = 중단된 즉시 업데이트 자동 재개
                startImmediateUpdate(info);
            }
        } catch (Throwable t) {
            Log.d(TAG, "onUpdateInfo failed: " + t.getMessage());
        }
    }

    private void startImmediateUpdate(AppUpdateInfo info) {
        if (flowInProgress || dismissedThisSession) return;
        flowInProgress = true;
        try {
            boolean started = appUpdateManager.startUpdateFlowForResult(
                info,
                launcher,
                AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build()
            );
            if (!started) flowInProgress = false;
        } catch (Throwable t) {
            flowInProgress = false;
            Log.d(TAG, "startUpdateFlowForResult failed: " + t.getMessage());
        }
    }
}
