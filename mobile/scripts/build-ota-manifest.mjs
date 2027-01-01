#!/usr/bin/env node
// 몽키 점프 웹 OTA 매니페스트 생성기 — 저장소 루트의 ota-manifest.json 을 만든다.
//
//   · prepare-web.mjs 와 같은 화이트리스트(INCLUDE_FILES + assets/**, ota-manifest.json 자신 제외)만 스캔한다.
//   · 각 파일의 sha256·size 를 기록해 Android OtaManager 가 델타 다운로드·전수 검증을 할 수 있게 한다.
//   · Play 정책(Device and Network Abuse): WebView 내부에서 해석 가능한 정적 웹 자원만 허용 —
//     .dex/.jar/.so/.apk 등 실행 파일이 하나라도 있으면 실패한다.
//
// 사용: node mobile/scripts/build-ota-manifest.mjs   (mobile/package.json: npm run ota-manifest)

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  INCLUDE_FILES,
  INCLUDE_DIRS,
  OTA_MANIFEST,
  FORBIDDEN_TOP_LEVEL,
  OTA_ALLOWED_EXTENSIONS,
  OTA_FORBIDDEN_EXTENSIONS,
  OTA_MIN_NATIVE_VERSION_CODE,
} from './web-assets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_DIR, '..');

function fail(msg) {
  console.error(`[build-ota-manifest] ERROR: ${msg}`);
  process.exit(1);
}

function sha256File(p) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(p));
  return h.digest('hex');
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.') || entry.name === '.DS_Store') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

// ---------- 1) 버전(v83) — engine.js 의 MJ.VERSION ----------
const engineSrc = fs.readFileSync(path.join(REPO_ROOT, 'engine.js'), 'utf8');
const verMatches = [...engineSrc.matchAll(/VERSION:\s*'([^']+)'/g)].map((m) => m[1]);
if (verMatches.length !== 1) fail(`engine.js 에서 MJ.VERSION 을 정확히 하나 찾지 못했습니다: ${JSON.stringify(verMatches)}`);
const version = verMatches[0];
if (!/^v\d+$/.test(version)) fail(`MJ.VERSION 형식이 이상합니다: '${version}'`);

// ---------- 2) cacheBust — index.html 의 ?v= 토큰과 일치해야 한다 ----------
const indexHtml = fs.readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8');
const tokens = [...new Set([...indexHtml.matchAll(/\?v=([0-9A-Za-z._-]+)/g)].map((m) => m[1]))];
if (tokens.length !== 1) fail(`index.html 의 캐시 버스터 ?v= 토큰이 하나여야 합니다: ${JSON.stringify(tokens)}`);
const cacheBust = tokens[0];
const CACHE_BUST_DATE = '20270102';   // v83: 캐시 날짜 토큰(YYYYMMDD) + engine.js MJ.VERSION
if (cacheBust !== `${CACHE_BUST_DATE}${version}`) fail(`캐시 버스터 '${cacheBust}' 이 '${CACHE_BUST_DATE}${version}' 와 다릅니다`);

// ---------- 3) 화이트리스트 스캔 ----------
const relFiles = [];
for (const name of INCLUDE_FILES) {
  const src = path.join(REPO_ROOT, name);
  if (!fs.existsSync(src)) fail(`필수 웹 파일이 없습니다: ${name}`);
  const st = fs.statSync(src);
  if (!st.isFile() || st.size === 0) fail(`웹 파일이 비어 있습니다: ${name}`);
  relFiles.push(name);
}
for (const dir of INCLUDE_DIRS) {
  const src = path.join(REPO_ROOT, dir);
  if (!fs.existsSync(src)) fail(`필수 웹 폴더가 없습니다: ${dir}`);
  for (const full of walk(src)) {
    const rel = path.relative(REPO_ROOT, full).split(path.sep).join('/');
    if (rel === OTA_MANIFEST) continue; // 매니페스트 자신은 제외
    relFiles.push(rel);
  }
}

// ---------- 4) 확장자·경로 검증 ----------
const allowed = new Set(OTA_ALLOWED_EXTENSIONS);
const forbiddenExt = new Set(OTA_FORBIDDEN_EXTENSIONS);
const files = {};
let totalBytes = 0;
const seen = new Set();

for (const rel of relFiles) {
  if (seen.has(rel)) fail(`중복 경로: ${rel}`);
  seen.add(rel);
  if (rel === OTA_MANIFEST) fail('ota-manifest.json 자신은 files 목록에 넣지 않습니다');
  if (rel.startsWith('/') || rel.includes('\\') || rel.includes('..') || rel.includes('://')) fail(`허용되지 않는 경로: ${rel}`);
  if (!/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(rel)) fail(`경로에 쓸 수 없는 문자가 있습니다: ${rel}`);
  const base = rel.split('/').pop();
  if (FORBIDDEN_TOP_LEVEL.includes(rel) || FORBIDDEN_TOP_LEVEL.includes(base)) fail(`번들에 들어가면 안 되는 파일: ${rel}`);
  const ext = base.includes('.') ? base.split('.').pop().toLowerCase() : '';
  if (forbiddenExt.has(ext)) fail(`실행 파일은 OTA 로 보낼 수 없습니다: ${rel}`);
  if (!allowed.has(ext)) fail(`허용 확장자(${OTA_ALLOWED_EXTENSIONS.join(', ')})가 아닙니다: ${rel}`);

  const full = path.join(REPO_ROOT, rel);
  const st = fs.statSync(full);
  if (st.size <= 0) fail(`빈 파일은 매니페스트에 넣지 않습니다: ${rel}`);
  if (st.size > 8 * 1024 * 1024) fail(`파일이 8MB 상한을 넘습니다: ${rel} (${st.size} bytes)`);
  files[rel] = { sha256: sha256File(full), size: st.size };
  totalBytes += st.size;
}

if (Object.keys(files).length > 1000) fail(`파일 수가 1000개 상한을 넘습니다: ${Object.keys(files).length}`);

// 키 정렬(결정론적 출력)
const sortedFiles = {};
for (const k of Object.keys(files).sort()) sortedFiles[k] = files[k];

const manifest = {
  schema: 1,
  version,
  cacheBust,
  minNativeVersionCode: OTA_MIN_NATIVE_VERSION_CODE,
  generatedAt: new Date().toISOString(),
  files: sortedFiles,
};

const outPath = path.join(REPO_ROOT, OTA_MANIFEST);
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

// ---------- 5) 사후 검증 ----------
const back = JSON.parse(fs.readFileSync(outPath, 'utf8'));
if (back.schema !== 1 || back.version !== version || back.cacheBust !== cacheBust) fail('매니페스트 왕복 검증 실패');
if (back.minNativeVersionCode !== OTA_MIN_NATIVE_VERSION_CODE) fail('minNativeVersionCode 왕복 검증 실패');
const keys = Object.keys(back.files);
if (keys.length !== relFiles.length) fail(`파일 수 불일치: ${keys.length} vs ${relFiles.length}`);
let badExt = 0;
for (const k of keys) {
  const ext = k.split('.').pop().toLowerCase();
  if (!allowed.has(ext) || forbiddenExt.has(ext)) badExt++;
}
if (badExt !== 0) fail(`허용되지 않는 확장자 ${badExt}건`);
if (keys.some((k) => k === OTA_MANIFEST || k === 'admin.html' || k === 'README.md' || k.startsWith('mobile/') || k.startsWith('supabase/'))) {
  fail('금지 파일이 매니페스트에 들어갔습니다');
}

console.log(
  `[build-ota-manifest] OK — ${version} (cacheBust ${cacheBust}, minNative ${OTA_MIN_NATIVE_VERSION_CODE}) · ` +
    `${keys.length} files · ${(totalBytes / 1024 / 1024).toFixed(2)} MiB -> ${path.relative(REPO_ROOT, outPath)}`
);
