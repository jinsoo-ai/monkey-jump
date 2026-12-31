// 몽키 점프 웹 번들/OTA 공통 화이트리스트.
// prepare-web.mjs(APK 번들) 와 build-ota-manifest.mjs(웹 OTA 매니페스트) 가 같은 목록을 쓰도록 한 곳에 모은다.

// 앱에 번들·OTA 로 전달할 최상위 파일 (화이트리스트)
export const INCLUDE_FILES = [
  'index.html',
  'engine.js',
  'game.js',
  'style.css',
  'bridges.js',
  'manifest.webmanifest',
  'privacy.html',
  'account-delete.html',
  'eoi.mp3',
  'eoi_f.mp3',
];

// 통째로 복사/스캔할 폴더
export const INCLUDE_DIRS = ['assets'];

// OTA 매니페스트 파일 이름(저장소 루트 = projects/monkey-jump/ota-manifest.json)
export const OTA_MANIFEST = 'ota-manifest.json';

// 번들에 절대 들어가면 안 되는 항목 (검증용)
export const FORBIDDEN_TOP_LEVEL = [
  'admin.html',
  'README.md',
  'supabase',
  'supabase_leaderboard.sql',
  '.git',
  '.github',
  'mobile',
  'downloads',
  'docs',
  'og-image.png',
];

// Play 정책(Device and Network Abuse) 준수 — WebView 안에서 해석 가능한 정적 웹 자원만 OTA 로 갱신한다.
// 실행 파일(.dex/.jar/.so/.apk/.aab/.class)은 절대 허용하지 않는다.
export const OTA_ALLOWED_EXTENSIONS = [
  'html', 'js', 'css', 'json', 'webmanifest',
  'png', 'jpg', 'jpeg', 'webp', 'svg',
  'mp3', 'woff2', 'txt', 'ico',
];

export const OTA_FORBIDDEN_EXTENSIONS = ['dex', 'jar', 'so', 'apk', 'aab', 'class', 'odex', 'vdex', 'smali'];

// 이 매니페스트를 이해하는 최소 Android 셸 versionCode — v82 셸 = 6 (1.5.0)
export const OTA_MIN_NATIVE_VERSION_CODE = 6;
