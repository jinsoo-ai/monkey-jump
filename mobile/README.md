# 몽키 점프 Android 셸 (Capacitor 8)

웹 루트(`index.html`·`engine.js`·`game.js`·`style.css`·`bridges.js`·`assets/`)를 **앱 안에 정적 번들**로 넣어
Capacitor 8 네이티브 셸로 감싼다. GitHub Pages 웹 배포에는 전혀 영향이 없다.

- 패키지 ID: `com.jjai.monkeyjump` (기존 Play Console Alpha의 TWA와 동일한 영구 ID)
- `server.url` 을 쓰지 않는다 → 오프라인에서도 즉시 로딩, Play 정책상 원격 코드 로딩 없음
- 웹 파일을 고치면 **Actions를 다시 돌려야** 앱 번들에 반영된다 (웹은 GitHub Pages로 즉시 반영)

## 폴더

| 경로 | 설명 |
| --- | --- |
| `package.json` | `@capacitor/core@8.7.2` · `@capacitor/android@8.7.2` · `@capacitor/cli@8.7.2` · `sharp@0.35.6` |
| `capacitor.config.json` | `appId`·`appName`·`webDir: www`·`SystemBars { insetsHandling: native, hidden: true }` |
| `scripts/prepare-web.mjs` | 저장소 루트에서 번들할 웹 자산만 화이트리스트로 `www/`에 복사 + 검증 |
| `scripts/patch-android.mjs` | 생성된 `android/`에 풀스크린·버전·서명·아이콘·매니페스트 패치 (idempotent) |

`node_modules/`, `www/`, `android/` 는 `.gitignore` 로 제외하며 GitHub Actions(`.github/workflows/build-android-aab.yml`)가 매번 새로 만든다.

## 로컬에서 확인하는 순서 (Node 22 + JDK 21 + Android SDK 36)

```bash
npm --prefix mobile install
node mobile/scripts/prepare-web.mjs
cd mobile && npx cap add android && cd ..
node mobile/scripts/patch-android.mjs
cd mobile && npx cap sync android && cd mobile/android
./gradlew bundleRelease assembleRelease
```

## GitHub Actions로 빌드

Actions → **Build Android AAB (Capacitor fullscreen)** → Run workflow (기본 `version_code=2`, `version_name=1.1.0`).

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

## 제한 사항

- Supabase 랭킹 라이브러리는 `index.html` 이 CDN(`cdn.jsdelivr.net/npm/@supabase/supabase-js@2`)에서 불러온다. 오프라인에서는 랭킹만 빠지고 게임은 정상 동작한다.
- 웹 자산은 번들 시점의 스냅샷이다. 웹을 업데이트한 뒤에는 Actions를 다시 실행해 새 `.aab` 를 올려야 한다.
