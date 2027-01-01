# 몽키 점프 Android 셸 (Capacitor 8)

웹 루트(`index.html`·`engine.js`·`game.js`·`style.css`·`bridges.js`·`assets/`)를 **앱 안에 정적 번들**로 넣어
Capacitor 8 네이티브 셸로 감싼다. GitHub Pages 웹 배포에는 전혀 영향이 없다.

- 패키지 ID: `com.jjai.monkeyjump` (기존 Play Console Alpha의 TWA와 동일한 영구 ID)
- `server.url` 을 쓰지 않는다 → 오프라인에서도 즉시 로딩, Play 정책상 원격 코드 로딩 없음
- **v83(2027-01-02)**: 셸·네이티브 변경 없음(`versionCode 6 (1.5.0)` 그대로). `ota-manifest.json` 재생성(`version v83` · `cacheBust 20270102v83` · `minNativeVersionCode 6` · 240 files · 15.10 MiB) — 기존 `6 (1.5.0)` 앱이 웹 OTA 로 v83 을 자동 수신한다. Play AAB 재업로드 불필요.
- **v82부터는 웹 수정 시 `node mobile/scripts/build-ota-manifest.mjs` 로 `ota-manifest.json` 을 다시 만들어 푸시하면 Play 심사 없이 앱에 자동 반영된다** (로컬 캐시형 웹 OTA · 아래 참고). `.aab` 재업로드는 결제·광고 SDK·아이콘·권한·네이티브 코드가 바뀔 때만 한다.

## 폴더

| 경로 | 설명 |
| --- | --- |
| `package.json` | `@capacitor/core@8.7.2` · `@capacitor/android@8.7.2` · `@capacitor/cli@8.7.2` · `sharp@0.35.6` |
| `capacitor.config.json` | `appId`·`appName`·`webDir: www`·`SystemBars { insetsHandling: native, hidden: true }` |
| `scripts/web-assets.mjs` | 번들·OTA 공통 화이트리스트(`INCLUDE_FILES` 10 · `INCLUDE_DIRS ['assets']` · 허용 확장자 · `OTA_MIN_NATIVE_VERSION_CODE = 6`) |
| `scripts/build-ota-manifest.mjs` | **v82** 저장소 루트 `../ota-manifest.json` 생성 — 240 files · sha256·size · `version` 은 `engine.js` `MJ.VERSION`, `cacheBust` 는 `index.html` `?v=` 토큰과 교차 검증 (`npm run ota-manifest`) |
| `scripts/prepare-web.mjs` | 저장소 루트에서 번들할 웹 자산만 화이트리스트로 `www/`에 복사(+ `ota-manifest.json`) + 검증 |
| `scripts/patch-android.mjs` | 생성된 `android/`에 풀스크린·버전·서명·아이콘·매니페스트 패치 + **Java 템플릿 복사 + `app-update:2.1.0` 의존성** (idempotent) |
| `android-templates/MainActivity.java` | 풀스크린(EdgeToEdge·컷아웃 ALWAYS·systemBars 숨김) · 백그라운드 오디오(`setWebAudioBackground`) · `MonkeyOtaBridge` 등록 · `load()` 에서 활성 OTA `ServerPath` 선지정 · 인앱 업데이트 확인 |
| `android-templates/OtaManager.java` | **v82 웹 OTA** — 고정 HTTPS 매니페스트 · 델타 다운로드 · SHA-256 전수 검증 · `ota/staging → ota/active` 원자 교체 · 부팅 헬스체크 자동 롤백 · `@JavascriptInterface` `MonkeyOtaBridge` |
| `android-templates/InAppUpdateHelper.java` | **v82 Google Play 공식 인앱 업데이트(Immediate)** — `ActivityResultLauncher<IntentSenderRequest>` · 취소 시 세션 무한 팝업 방지 |

`node_modules/`, `www/`, `android/` 는 `.gitignore` 로 제외하며 GitHub Actions(`.github/workflows/build-android-aab.yml`)가 매번 새로 만든다.

## 로컬에서 확인하는 순서 (Node 22 + JDK 21 + Android SDK 36)

```bash
npm --prefix mobile install
node mobile/scripts/build-ota-manifest.mjs   # ota-manifest.json (v82부터 필수 — prepare-web 보다 먼저)
node mobile/scripts/prepare-web.mjs
cd mobile && npx cap add android && cd ..
node mobile/scripts/patch-android.mjs
cd mobile && npx cap sync android && cd mobile/android
./gradlew bundleRelease assembleRelease
```

## GitHub Actions로 빌드

Actions → **Build Android AAB (Capacitor fullscreen)** → Run workflow (v82 기본 `version_code=6`, `version_name=1.5.0`).

### 서명 Secrets (모두 등록되면 signed, 하나라도 없으면 unsigned로 빌드)

| Secret 이름 | 값 |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | 업로드 키스토어(예: `upload-keystore.jks`)를 `base64 -w0` 로 인코딩한 문자열 |
| `ANDROID_KEYSTORE_PASSWORD` | 키스토어 비밀번호 |
| `ANDROID_KEY_ALIAS` | 키 별칭 |
| `ANDROID_KEY_PASSWORD` | 키 비밀번호 |

- 서명 키 파일은 절대 저장소에 커밋하지 않는다(`*.keystore` 무시).
- Actions는 `$RUNNER_TEMP/upload.keystore` 에만 임시로 쓰고 `always()` 스텝에서 지운다. 로그에 값이 찍히지 않도록 `set +x` 처리.
- 아티팩트: `monkey-jump-android-signed-v{versionCode}` 또는 `monkey-jump-android-unsigned-v{versionCode}` (`.aab` + `.apk`, 30일 보관).

## 풀스크린 구현 요약

- `MainActivity.java`: `EdgeToEdge.enable()` + `WindowCompat.setDecorFitsSystemWindows(false)` + `LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS`(API 30+; 28~29는 `SHORT_EDGES`) + `WindowInsetsControllerCompat.hide(systemBars())` + `BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE`, `onCreate`·`onResume`·`onWindowFocusChanged(true)`에서 재적용.
- `capacitor.config.json`: 내장 `SystemBars` 플러그인 `hidden: true`, `insetsHandling: "native"`.
- 웹 CSS 는 이미 `viewport-fit=cover` 와 `env(safe-area-inset-*)`(HUD·로비 도크·버튼 보호)를 쓰므로 수정하지 않았다. `#game` 캔버스는 `inset: 0` 으로 화면 전체(컷아웃 뒤 포함)를 채운다.
- `styles.xml`: v28 `shortEdges`, v30+ `always`, v31 스플래시 배경 `#235848` + `postSplashScreenTheme`.
- `AndroidManifest.xml`: `android:screenOrientation="portrait"`, 권한은 `INTERNET` 만.
- 아이콘: `assets/icon-512.png` 로 `mipmap-{m,h,xh,xxh,xxxh}dpi` 의 `ic_launcher`·`ic_launcher_round`·`ic_launcher_foreground` 생성, 적응형 배경 `#ffdca4`.

## v82 — 웹 OTA + Play 인앱 업데이트 구조

**웹 수정 → `node mobile/scripts/build-ota-manifest.mjs` → 커밋·푸시(`main`) → GitHub Pages 배포** 만 하면 Play 심사 없이 앱이 다음 실행에서 새 웹을 받는다.

1. **웹 OTA (로컬 캐시형 · `server.url` 미사용)**
   - `OtaManager` 가 백그라운드 스레드에서 고정 HTTPS 매니페스트 `https://jinsoo-ai.github.io/monkey-jump/ota-manifest.json` 을 확인한다(HTTPS 만 · 리다이렉트 HTTPS 강제 · 3s/5s 타임아웃 · 매니페스트 512KB · 파일 8MB · 1000개 상한).
   - 현재 활성 매니페스트(`filesDir/ota/active-manifest.json`) 또는 APK 번들 매니페스트(`assets/public/ota-manifest.json`)와 **sha256 이 다른 파일만** `?v=<cacheBust>` 로 내려받고, 같은 파일은 활성 OTA 디렉터리/번들 자산에서 복사한다.
   - `filesDir/ota/staging/` 에 전부 준비 → **모든 파일 크기·SHA-256 전수 검증** → `ota/active → ota/prev` · `ota/staging → ota/active` 원자 교체 → `baseVersionCode`·`ota_boot_attempts = 0` 기록. 실패하면 `staging/` 만 삭제하고 기존 상태 유지.
   - 교체 완료 시 `window.__MJ.onOtaUpdateReady(version)` 호출 → 웹은 **로비에서만** `sessionStorage` 가드로 1회 안내 후 `MonkeyOtaBridge.applyPendingUpdate()`(→ `Bridge.setServerBasePath(active)` 리로드). 게임 플레이 중이면 절대 리로드하지 않고 로비 복귀 시 적용.
   - **Play 스토어 업데이트 우선**: `baseVersionCode != 현재 APK versionCode`(새 `.aab` 설치)면 활성 OTA 즉시 폐기 · 원격 `minNativeVersionCode > versionCode` 스킵 · 같은 version 스킵.
   - **부팅 헬스체크**: OTA 부팅 전 `ota_boot_attempts++` → `MonkeyOtaBridge.markBootOk()` 시 0 → 2회 연속 실패 시 `ota/active` 삭제 후 APK 번들로 자동 롤백.
   - 허용 확장자는 WebView 가 해석하는 정적 웹 자원뿐(`html/js/css/json/webmanifest/png/jpg/jpeg/webp/svg/mp3/woff2/txt/ico`). `.dex/.jar/.so/.apk` 등 실행 파일은 경로·확장자 검증에서 거부(Play Device and Network Abuse 정책 준수).
   - `MainActivity.load()` 에서 `bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, activeDir))` 로 첫 로드부터 OTA 를 서빙한다(Capacitor 8.7.2 `Bridge` 생성자가 이미 `loadUrl` 을 호출하므로 이중 로드 방지).
2. **Google Play 인앱 업데이트 (Immediate · `InAppUpdateHelper`)**
   - `com.google.android.play:app-update:2.1.0` · `UPDATE_AVAILABLE && isUpdateTypeAllowed(IMMEDIATE)` 면 즉시 업데이트 플로우 · `DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS` 재개 · 사용자 취소 시 이번 세션 `dismissedThisSession=true` · 실패/오프라인/사이드로드는 조용히 무시.
3. **`MonkeyOtaBridge` (`@JavascriptInterface`)**: `markBootOk()` · `getOtaStatus()` JSON(`currentVersion`, `baseVersionCode`, `activeSource` `'bundled'|'ota'`, `pendingVersion` …) · `applyPendingUpdate()`.
4. **셸 버전**: v82 템플릿 = `versionCode 6` (`versionName 1.5.0`). 이 셸을 올린 뒤부터 웹 OTA 가 동작한다(그 이전 셸은 번들 고정).

## 제한 사항

- Supabase 랭킹 라이브러리는 `index.html` 이 CDN(`cdn.jsdelivr.net/npm/@supabase/supabase-js@2`)에서 불러온다. 오프라인에서는 랭킹만 빠지고 게임은 정상 동작한다.
- 웹 자산은 번들 시점의 스냅샷 + 이후 웹 OTA 스냅샷이다. OTA 로 바뀌지 않는 것(결제·광고 SDK·아이콘·권한·네이티브 코드·매니페스트 스키마/최소 셸 버전)은 Actions 로 새 `.aab` 를 빌드해 올려야 한다.
- `ota-manifest.json` 은 `build-ota-manifest.mjs` 로만 만든다(손으로 고치지 않는다). 매니페스트의 `version` 은 `engine.js` `MJ.VERSION`, `cacheBust` 는 `index.html` 의 `?v=` 토큰과 일치해야 한다.
