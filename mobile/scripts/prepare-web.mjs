#!/usr/bin/env node
// 몽키 점프 웹 자산을 Capacitor 번들 폴더(mobile/www)로 복사한다.
// 저장소 루트의 웹 파일과 GitHub Pages 배포에는 아무것도 쓰지 않는다.
// 화이트리스트 방식이라 admin.html · README.md · supabase/ · downloads/ · mobile/ 등은 절대 들어가지 않는다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_DIR, '..');
const WWW_DIR = path.join(MOBILE_DIR, 'www');

// 앱에 번들할 최상위 파일 (화이트리스트)
const INCLUDE_FILES = [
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

// 통째로 복사할 폴더
const INCLUDE_DIRS = ['assets'];

// 번들에 절대 들어가면 안 되는 항목 (검증용)
const FORBIDDEN_TOP_LEVEL = [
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

function fail(msg) {
  console.error(`[prepare-web] ERROR: ${msg}`);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

fs.rmSync(WWW_DIR, { recursive: true, force: true });
fs.mkdirSync(WWW_DIR, { recursive: true });

for (const name of INCLUDE_FILES) {
  const src = path.join(REPO_ROOT, name);
  if (!fs.existsSync(src)) fail(`필수 웹 파일이 없습니다: ${name}`);
  const st = fs.statSync(src);
  if (!st.isFile() || st.size === 0) fail(`웹 파일이 비어 있습니다: ${name}`);
  fs.copyFileSync(src, path.join(WWW_DIR, name));
}

for (const dir of INCLUDE_DIRS) {
  const src = path.join(REPO_ROOT, dir);
  if (!fs.existsSync(src)) fail(`필수 웹 폴더가 없습니다: ${dir}`);
  fs.cpSync(src, path.join(WWW_DIR, dir), {
    recursive: true,
    filter: (s) => {
      const base = path.basename(s);
      return base !== '.DS_Store' && !base.startsWith('.');
    },
  });
}

// ---------- 검증 ----------
const files = walk(WWW_DIR);
let totalBytes = 0;
for (const f of files) totalBytes += fs.statSync(f).size;

const indexHtml = fs.readFileSync(path.join(WWW_DIR, 'index.html'), 'utf8');
const indexSize = fs.statSync(path.join(WWW_DIR, 'index.html')).size;

if (indexSize < 50_000) fail(`index.html 크기가 너무 작습니다 (${indexSize} bytes) — 복사가 잘못됐을 수 있습니다`);
for (const needle of ['viewport-fit=cover', 'engine.js', 'game.js', 'style.css', 'bridges.js']) {
  if (!indexHtml.includes(needle)) fail(`index.html에 '${needle}'가 없습니다 — 웹 자산이 어긋났습니다`);
}
for (const name of INCLUDE_FILES) {
  const st = fs.statSync(path.join(WWW_DIR, name));
  if (st.size === 0) fail(`복사된 파일이 비어 있습니다: ${name}`);
}
if (!fs.existsSync(path.join(WWW_DIR, 'assets', 'icon-512.png'))) fail('assets/icon-512.png가 복사되지 않았습니다');
if (!fs.existsSync(path.join(WWW_DIR, 'assets', 'bg_jungle.jpg'))) fail('assets/bg_jungle.jpg가 복사되지 않았습니다');

for (const forbidden of FORBIDDEN_TOP_LEVEL) {
  if (fs.existsSync(path.join(WWW_DIR, forbidden))) fail(`번들에 들어가면 안 되는 항목이 복사됐습니다: ${forbidden}`);
}

const assetCount = walk(path.join(WWW_DIR, 'assets')).length;
if (assetCount < 100) fail(`assets/ 파일 수가 비정상적으로 적습니다 (${assetCount})`);

console.log(
  `[prepare-web] OK — ${files.length} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MiB ` +
    `(index.html ${(indexSize / 1024).toFixed(1)} KiB, assets ${assetCount} files) -> ${path.relative(REPO_ROOT, WWW_DIR)}`
);
