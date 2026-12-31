#!/usr/bin/env node
// `npx cap add android` 직후 생성된 mobile/android 프로젝트를 몽키 점프 전용으로 결정론적으로 패치한다.
//  1) app/build.gradle  — applicationId/versionCode/versionName, (환경변수가 모두 있을 때만) release 서명,
//                         Play 인앱 업데이트 의존성 com.google.android.play:app-update:2.1.0 (idempotent 마커)
//  2) Java 템플릿(mobile/android-templates/*.java) — __PACKAGE__ 치환 후 app/src/main/java/com/jjai/monkeyjump/ 로 복사
//       · MainActivity.java — 진짜 엣지-투-엣지/컷아웃 풀스크린 + OtaManager + InAppUpdateHelper 연결
//       · OtaManager.java — Play 정책 준수 로컬 캐시형 웹 OTA(고정 HTTPS 매니페스트 · SHA-256 전수 검증 · 원자 교체 · 자동 롤백)
//       · InAppUpdateHelper.java — Google Play 공식 인앱 업데이트(Immediate)
//  3) res/values*/styles.xml — 컷아웃 모드(shortEdges v28 / always v30+), 초기 배경색, 스플래시 테마
//  4) AndroidManifest.xml — 세로 고정(portrait), INTERNET 권한만 유지
//  5) 앱 아이콘(mipmap 5밀도) + 스플래시 PNG — assets/icon-512.png 로 생성
// 여러 번 실행해도 같은 결과가 나온다(idempotent).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_DIR, '..');
const ANDROID_DIR = path.join(MOBILE_DIR, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const MAIN_DIR = path.join(APP_DIR, 'src', 'main');
const RES_DIR = path.join(MAIN_DIR, 'res');
const JAVA_DIR = path.join(MAIN_DIR, 'java');
const ICON_SRC = path.join(REPO_ROOT, 'assets', 'icon-512.png');
const TEMPLATES_DIR = path.join(MOBILE_DIR, 'android-templates');
const JAVA_TEMPLATE_FILES = ['MainActivity.java', 'OtaManager.java', 'InAppUpdateHelper.java'];
const PLAY_APP_UPDATE_DEP = 'com.google.android.play:app-update:2.1.0';

const APP_ID = 'com.jjai.monkeyjump';
const APP_NAME = '몽키 점프';
// v82 (#38961): 웹 OTA 를 이해하는 셸 = versionCode 6 (1.5.0). 이전에 올린 1 (1.0.0) → 3 (1.2.0) 다음 번호.
const VERSION_CODE = (process.env.APP_VERSION_CODE || '6').trim();
const VERSION_NAME = (process.env.APP_VERSION_NAME || '1.5.0').trim();
const BG_COLOR = '#235848';
const ICON_BG_COLOR = '#ffdca4';

function fail(msg) {
  console.error(`[patch-android] ERROR: ${msg}`);
  process.exit(1);
}

function readText(p) {
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}

function writeText(p, content) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
}

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, predicate, out);
    else if (predicate(full, entry.name)) out.push(full);
  }
  return out;
}

if (!fs.existsSync(APP_DIR)) fail(`Android 프로젝트가 없습니다: ${APP_DIR} — 먼저 'npx cap add android'를 실행하세요`);
if (!/^\d+$/.test(VERSION_CODE)) fail(`APP_VERSION_CODE는 정수여야 합니다: '${VERSION_CODE}'`);
if (!/^[0-9A-Za-z._-]+$/.test(VERSION_NAME)) fail(`APP_VERSION_NAME에 쓸 수 없는 문자가 있습니다: '${VERSION_NAME}'`);
if (!fs.existsSync(ICON_SRC)) fail(`아이콘 원본이 없습니다: ${ICON_SRC}`);

// ---------------------------------------------------------------------------
// 1) app/build.gradle
// ---------------------------------------------------------------------------
function patchAppGradle() {
  const p = path.join(APP_DIR, 'build.gradle');
  if (!fs.existsSync(p)) fail(`build.gradle이 없습니다: ${p}`);
  let g = readText(p);

  g = g.replace(/applicationId\s+"[^"]*"/, `applicationId "${APP_ID}"`);
  g = g.replace(/namespace\s*=\s*"[^"]*"/, `namespace = "${APP_ID}"`);
  g = g.replace(/versionCode\s+\d+/, `versionCode ${VERSION_CODE}`);
  g = g.replace(/versionName\s+"[^"]*"/, `versionName "${VERSION_NAME}"`);

  // 이전에 넣은 블록 제거 (재실행 대비)
  g = g.replace(/\n?[ \t]*\/\/ >>> mj-signing-config[\s\S]*?\/\/ <<< mj-signing-config\n?/g, '\n');
  g = g.replace(/\n?[ \t]*\/\/ >>> mj-signing-use[\s\S]*?\/\/ <<< mj-signing-use\n?/g, '\n');

  const signingConfigsBlock = [
    '    // >>> mj-signing-config',
    '    signingConfigs {',
    '        release {',
    '            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")',
    '            def ksStorePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")',
    '            def ksAlias = System.getenv("ANDROID_KEY_ALIAS")',
    '            def ksKeyPassword = System.getenv("ANDROID_KEY_PASSWORD")',
    '            if (ksPath && ksStorePassword && ksAlias && ksKeyPassword) {',
    '                storeFile file(ksPath)',
    '                storePassword ksStorePassword',
    '                keyAlias ksAlias',
    '                keyPassword ksKeyPassword',
    '            }',
    '        }',
    '    }',
    '    // <<< mj-signing-config',
    '',
  ].join('\n');

  const buildTypesIdx = g.indexOf('buildTypes {');
  if (buildTypesIdx < 0) fail('build.gradle에서 buildTypes 블록을 찾지 못했습니다');
  const buildTypesLineStart = g.lastIndexOf('\n', buildTypesIdx) + 1;
  g = g.slice(0, buildTypesLineStart) + signingConfigsBlock + '\n' + g.slice(buildTypesLineStart);

  const signingUseBlock = [
    '            // >>> mj-signing-use',
    '            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")',
    '            def ksStorePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")',
    '            def ksAlias = System.getenv("ANDROID_KEY_ALIAS")',
    '            def ksKeyPassword = System.getenv("ANDROID_KEY_PASSWORD")',
    '            if (ksPath && ksStorePassword && ksAlias && ksKeyPassword) {',
    '                signingConfig signingConfigs.release',
    '            }',
    '            // <<< mj-signing-use',
    '',
  ].join('\n');

  const bt = g.indexOf('buildTypes {');
  const releaseIdx = g.indexOf('release {', bt);
  if (bt < 0 || releaseIdx < 0) fail('build.gradle에서 buildTypes.release 블록을 찾지 못했습니다');
  const releaseLineEnd = g.indexOf('\n', releaseIdx) + 1;
  g = g.slice(0, releaseLineEnd) + signingUseBlock + g.slice(releaseLineEnd);

  // v82 (#38961): Google Play 공식 인앱 업데이트 의존성 — dependencies { } 안에 idempotent 마커로 주입
  g = g.replace(/\n?[ \t]*\/\/ >>> mj-inapp-update[\s\S]*?\/\/ <<< mj-inapp-update\n?/g, '\n');
  const depsIdx = g.indexOf('dependencies {');
  if (depsIdx < 0) fail('build.gradle에서 dependencies 블록을 찾지 못했습니다');
  const depsLineEnd = g.indexOf('\n', depsIdx) + 1;
  if (depsLineEnd <= 0) fail('build.gradle의 dependencies 블록 줄바꿈을 찾지 못했습니다');
  const inAppUpdateBlock = [
    '    // >>> mj-inapp-update',
    '    // v82 (#38961): Google Play 공식 인앱 업데이트(Immediate) — InAppUpdateHelper.java 가 사용',
    `    implementation "${PLAY_APP_UPDATE_DEP}"`,
    '    // <<< mj-inapp-update',
    '',
  ].join('\n');
  g = g.slice(0, depsLineEnd) + inAppUpdateBlock + g.slice(depsLineEnd);

  writeText(p, g);

  // 검증
  const check = readText(p);
  for (const needle of [
    `applicationId "${APP_ID}"`,
    `namespace = "${APP_ID}"`,
    `versionCode ${VERSION_CODE}`,
    `versionName "${VERSION_NAME}"`,
    'signingConfigs {',
    'signingConfig signingConfigs.release',
    '// >>> mj-inapp-update',
    `implementation "${PLAY_APP_UPDATE_DEP}"`,
    '// <<< mj-inapp-update',
  ]) {
    if (!check.includes(needle)) fail(`build.gradle 패치 검증 실패 — '${needle}' 없음`);
  }
  const depMarkerCount = (check.match(/\/\/ >>> mj-inapp-update/g) || []).length;
  if (depMarkerCount !== 1) fail(`build.gradle 인앱 업데이트 마커가 ${depMarkerCount}개입니다 (1개여야 함)`);
  console.log(`[patch-android] build.gradle OK (applicationId ${APP_ID}, versionCode ${VERSION_CODE}, versionName ${VERSION_NAME}, + ${PLAY_APP_UPDATE_DEP})`);
}

// ---------------------------------------------------------------------------
// 2) Java 템플릿(mobile/android-templates/*.java) — __PACKAGE__ 치환 후 복사
//    · MainActivity.java  (풀스크린 + OtaManager + InAppUpdateHelper 연결)
//    · OtaManager.java     (Play 정책 준수 웹 OTA)
//    · InAppUpdateHelper.java (Play 공식 인앱 업데이트)
// ---------------------------------------------------------------------------
function patchJavaSources() {
  const found = walkFiles(JAVA_DIR, (full, name) => name === 'MainActivity.java');
  if (found.length === 0) fail('MainActivity.java를 찾지 못했습니다 — npx cap add android 로 생성된 프로젝트인지 확인하세요');
  if (found.length > 1) fail(`MainActivity.java가 여러 개입니다: ${found.join(', ')}`);
  const generatedMain = found[0];
  const current = readText(generatedMain);
  const m = current.match(/package\s+([A-Za-z0-9_.]+)\s*;/);
  if (!m) fail('MainActivity.java에서 package 선언을 찾지 못했습니다');
  const pkg = m[1];
  if (pkg !== APP_ID) fail(`MainActivity.java 패키지가 appId와 다릅니다: ${pkg} (기대: ${APP_ID})`);

  if (!fs.existsSync(TEMPLATES_DIR)) fail(`Java 템플릿 폴더가 없습니다: ${TEMPLATES_DIR}`);
  const targetDir = path.dirname(generatedMain);
  const expectedDir = path.join(JAVA_DIR, ...APP_ID.split('.'));
  if (path.resolve(targetDir) !== path.resolve(expectedDir)) {
    fail(`Java 출력 경로가 예상과 다릅니다: ${targetDir} (기대: ${expectedDir})`);
  }

  for (const name of JAVA_TEMPLATE_FILES) {
    const src = path.join(TEMPLATES_DIR, name);
    if (!fs.existsSync(src)) fail(`Java 템플릿이 없습니다: ${name}`);
    let text = readText(src);
    if (!text.includes('__PACKAGE__')) fail(`템플릿에 __PACKAGE__ 자리표시자가 없습니다: ${name}`);
    text = text.replace(/__PACKAGE__/g, pkg);
    if (text.includes('__PACKAGE__')) fail(`__PACKAGE__ 치환이 남았습니다: ${name}`);
    writeText(path.join(targetDir, name), text);
  }

  // 필수 보존 토큰 검증(풀스크린 · 백그라운드 오디오 · OTA · 인앱 업데이트)
  const mainOut = readText(path.join(targetDir, 'MainActivity.java'));
  for (const needle of [
    'EdgeToEdge.enable(this);',
    'LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS',
    'LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES',
    'systemBars()',
    'onWindowFocusChanged',
    'public void onPause()',
    'public void onResume()',
    'setWebAudioBackground(true);',
    'setWebAudioBackground(false);',
    'addJavascriptInterface(otaManager.createJsBridge(), "MonkeyOtaBridge");',
    'otaManager.checkForUpdateAsync();',
    'inAppUpdateHelper.checkAndStartUpdate();',
    'protected void load()',
    'bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, active.getAbsolutePath()));',
  ]) {
    if (!mainOut.includes(needle)) fail(`MainActivity.java 패치 검증 실패 — '${needle}' 없음`);
  }
  const otaOut = readText(path.join(targetDir, 'OtaManager.java'));
  for (const needle of [
    'https://jinsoo-ai.github.io/monkey-jump/ota-manifest.json',
    'CONNECT_TIMEOUT_MS = 3000',
    'READ_TIMEOUT_MS = 5000',
    'MAX_MANIFEST_BYTES = 512 * 1024',
    'MAX_FILE_BYTES = 8 * 1024 * 1024',
    'MAX_FILES = 1000',
    'HTTPS downgrade refused',
    'BOOT_ATTEMPTS_ROLLBACK = 2',
    '@JavascriptInterface',
    'class JsBridge',
  ]) {
    if (!otaOut.includes(needle)) fail(`OtaManager.java 패치 검증 실패 — '${needle}' 없음`);
  }
  const updOut = readText(path.join(targetDir, 'InAppUpdateHelper.java'));
  for (const needle of ['AppUpdateType.IMMEDIATE', 'ActivityResultContracts.StartIntentSenderForResult()', 'dismissedThisSession', 'DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS']) {
    if (!updOut.includes(needle)) fail(`InAppUpdateHelper.java 패치 검증 실패 — '${needle}' 없음`);
  }

  console.log(`[patch-android] Java templates OK (${JAVA_TEMPLATE_FILES.join(', ')} -> ${path.relative(MOBILE_DIR, targetDir)})`);
}

// ---------------------------------------------------------------------------
// 3) styles.xml (v28 / v30 / v31) + 배경색
// ---------------------------------------------------------------------------
const BASE_STYLES = `<?xml version="1.0" encoding="utf-8"?>
<resources>

    <!-- Base application theme. -->
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <!-- Customize your theme here. -->
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
    </style>

    <!-- 몽키 점프: 풀스크린(엣지-투-엣지) — 상태바·내비바 뒤까지 웹뷰 게임 화면이 그려진다. -->
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:windowBackground">@color/mjBackground</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="android:windowBackground">@color/mjBackground</item>
    </style>
</resources>
`;

function cutoutStyles(cutoutMode, extraItems = '') {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>

    <!-- 몽키 점프: 풀스크린(엣지-투-엣지) + 디스플레이 컷아웃(${cutoutMode}) -->
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:windowBackground">@color/mjBackground</item>
        <item name="android:windowLayoutInDisplayCutoutMode">${cutoutMode}</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="android:windowBackground">@color/mjBackground</item>
        <item name="android:windowLayoutInDisplayCutoutMode">${cutoutMode}</item>${extraItems}
    </style>
</resources>
`;
}

function patchStyles() {
  const valuesDir = path.join(RES_DIR, 'values');
  writeText(path.join(valuesDir, 'styles.xml'), BASE_STYLES);
  writeText(path.join(valuesDir, 'mj_colors.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- 앱 배경(정글 톤) — 웹뷰 로딩 전 화면과 데코 뷰 배경 -->
    <color name="mjBackground">${BG_COLOR}</color>
</resources>
`);

  writeText(path.join(RES_DIR, 'values-v28', 'styles.xml'), cutoutStyles('shortEdges'));

  writeText(path.join(RES_DIR, 'values-v30', 'styles.xml'), cutoutStyles('always'));

  // Android 12+ 시스템 스플래시: 배경색을 정글 톤으로 맞추고, 스플래시가 끝나면 NoActionBar 테마로 전환
  const v31Extra = `
        <item name="windowSplashScreenBackground">@color/mjBackground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`;
  writeText(path.join(RES_DIR, 'values-v31', 'styles.xml'), cutoutStyles('always', v31Extra));

  console.log('[patch-android] styles.xml OK (base + v28 shortEdges + v30 always + v31 splash)');
}

// ---------------------------------------------------------------------------
// 4) AndroidManifest.xml — portrait, INTERNET만
// ---------------------------------------------------------------------------
function patchManifest() {
  const p = path.join(MAIN_DIR, 'AndroidManifest.xml');
  if (!fs.existsSync(p)) fail(`AndroidManifest.xml이 없습니다: ${p}`);
  let xml = readText(p);

  if (!xml.includes('android.permission.INTERNET')) fail('AndroidManifest.xml에 INTERNET 권한이 없습니다');

  // activity 태그에 android:screenOrientation="portrait" 추가
  const activityStart = xml.indexOf('<activity');
  if (activityStart < 0) fail('AndroidManifest.xml에서 <activity>를 찾지 못했습니다');
  const activityEnd = xml.indexOf('>', activityStart);
  if (activityEnd < 0) fail('AndroidManifest.xml <activity> 태그가 닫히지 않았습니다');
  let activityTag = xml.slice(activityStart, activityEnd);
  activityTag = activityTag.replace(/\s*android:screenOrientation="[^"]*"/, '');
  activityTag += '\n            android:screenOrientation="portrait"';
  xml = xml.slice(0, activityStart) + activityTag + xml.slice(activityEnd);

  if (!xml.includes('android:exported="true"')) fail('AndroidManifest.xml activity에 android:exported="true"가 없습니다');

  writeText(p, xml);

  // 권한 검증: INTERNET 외의 uses-permission이 있으면 실패
  const perms = [...xml.matchAll(/<uses-permission\s+android:name="([^"]+)"/g)].map((m) => m[1]);
  const extra = perms.filter((x) => x !== 'android.permission.INTERNET');
  if (extra.length > 0) fail(`불필요한 권한이 선언돼 있습니다: ${extra.join(', ')}`);
  if (!xml.includes('android:screenOrientation="portrait"')) fail('screenOrientation 패치 검증 실패');

  console.log(`[patch-android] AndroidManifest.xml OK (portrait, permissions: ${perms.join(', ') || 'none'})`);
}

// ---------------------------------------------------------------------------
// 5) strings.xml — 앱 이름 강제 확인
// ---------------------------------------------------------------------------
function patchStrings() {
  const p = path.join(RES_DIR, 'values', 'strings.xml');
  if (!fs.existsSync(p)) fail(`strings.xml이 없습니다: ${p}`);
  let xml = readText(p);
  xml = xml.replace(/(<string name="app_name">)[^<]*(<\/string>)/, `$1${APP_NAME}$2`);
  xml = xml.replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, `$1${APP_NAME}$2`);
  xml = xml.replace(/com\.getcapacitor\.myapp/g, APP_ID);
  writeText(p, xml);
  if (!xml.includes(`<string name="app_name">${APP_NAME}</string>`)) fail('strings.xml app_name 패치 검증 실패');
  console.log(`[patch-android] strings.xml OK (app_name=${APP_NAME})`);
}

// ---------------------------------------------------------------------------
// 6) 아이콘 + 스플래시
// ---------------------------------------------------------------------------
const DENSITIES = [
  ['mipmap-mdpi', 1],
  ['mipmap-hdpi', 1.5],
  ['mipmap-xhdpi', 2],
  ['mipmap-xxhdpi', 3],
  ['mipmap-xxxhdpi', 4],
];

async function patchIcons() {
  // 적응형 아이콘 배경색 (크림 톤 — 테마 컬러 #ffdca4)
  writeText(
    path.join(RES_DIR, 'values', 'ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${ICON_BG_COLOR}</color>
</resources>
`
  );

  for (const [dirName, scale] of DENSITIES) {
    const dir = path.join(RES_DIR, dirName);
    fs.mkdirSync(dir, { recursive: true });

    // 레거시 런처 아이콘 48dp
    const legacy = Math.round(48 * scale);
    await sharp(ICON_SRC).resize(legacy, legacy, { fit: 'cover' }).png({ compressionLevel: 9 }).toFile(path.join(dir, 'ic_launcher.png'));
    await sharp(ICON_SRC).resize(legacy, legacy, { fit: 'cover' }).png({ compressionLevel: 9 }).toFile(path.join(dir, 'ic_launcher_round.png'));

    // 적응형 아이콘 전경 108dp — 삽화를 66%로 줄여 가운데 배치(안드로이드 적응형 66dp 안전 영역 안에 별·바나나·발까지 잘리지 않게)
    const fgSize = Math.round(108 * scale);
    const inner = Math.round(fgSize * 0.66);
    const innerPng = await sharp(ICON_SRC).resize(inner, inner, { fit: 'cover' }).png().toBuffer();
    await sharp({
      create: { width: fgSize, height: fgSize, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: innerPng, gravity: 'center' }])
      .png({ compressionLevel: 9 })
      .toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  // mipmap-anydpi-v26 적응형 아이콘 XML (템플릿과 동일 참조 — 명시적으로 다시 씀)
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  const anydpi = path.join(RES_DIR, 'mipmap-anydpi-v26');
  fs.mkdirSync(anydpi, { recursive: true });
  writeText(path.join(anydpi, 'ic_launcher.xml'), adaptiveXml);
  writeText(path.join(anydpi, 'ic_launcher_round.xml'), adaptiveXml);

  // 스플래시 PNG(구형 Android 11 이하) — 템플릿의 Capacitor 로고 이미지를 정글 톤 단색으로 교체
  const splashes = walkFiles(RES_DIR, (full, name) => name === 'splash.png' && path.basename(path.dirname(full)).startsWith('drawable'));
  for (const file of splashes) {
    const meta = await sharp(file).metadata();
    const w = meta.width || 1080;
    const h = meta.height || 1920;
    await sharp({ create: { width: w, height: h, channels: 4, background: BG_COLOR } })
      .png({ compressionLevel: 9 })
      .toFile(file);
  }

  console.log(`[patch-android] icons OK (5 densities × legacy/round/foreground) · splash recolored ×${splashes.length}`);
}

// ---------------------------------------------------------------------------
async function main() {
  patchAppGradle();
  patchJavaSources();
  patchStyles();
  patchManifest();
  patchStrings();
  await patchIcons();

  // 최종 검증
  const gradle = readText(path.join(APP_DIR, 'build.gradle'));
  if (!gradle.includes(`versionCode ${VERSION_CODE}`)) fail('최종 검증: versionCode 불일치');
  if (!gradle.includes(`implementation "${PLAY_APP_UPDATE_DEP}"`)) fail('최종 검증: 인앱 업데이트 의존성 누락');
  const javaOutDir = path.join(JAVA_DIR, ...APP_ID.split('.'));
  for (const name of JAVA_TEMPLATE_FILES) {
    if (!fs.existsSync(path.join(javaOutDir, name))) fail(`최종 검증: ${name} 누락`);
  }
  console.log(`[patch-android] DONE — ${APP_ID} v${VERSION_NAME} (${VERSION_CODE}) / fullscreen portrait / web OTA + Play in-app update / signing=${hasAllSigningEnv() ? 'enabled' : 'disabled (unsigned)'}`);
}

function hasAllSigningEnv() {
  return Boolean(
    process.env.ANDROID_KEYSTORE_PATH &&
      process.env.ANDROID_KEYSTORE_PASSWORD &&
      process.env.ANDROID_KEY_ALIAS &&
      process.env.ANDROID_KEY_PASSWORD
  );
}

main().catch((err) => {
  console.error('[patch-android] ERROR:', err);
  process.exit(1);
});
