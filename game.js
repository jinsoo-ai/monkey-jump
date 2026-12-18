/* =========================================================================
 *  🐒 몽키 점프 v3 — 게임 클라이언트
 *  도트(픽셀) 렌더링 · 누르면 즉시 홀드 점프 · 턴 교대 · "어이!" · 온라인 동기화
 * ========================================================================= */
(function () {
  'use strict';

  var CFG = MJ.CFG;
  var LEVEL = MJ.LEVEL;
  var SB_URL = 'https://rettmzrijjietdugtjmf.supabase.co';
  var SB_KEY = 'sb_publishable_n5ut68CDrErDFgV-VaWGEA_3JWt_81V';
  var FONT = "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', system-ui, sans-serif";

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function hash(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function fmtTime(sec, tenths) {
    sec = Math.max(0, sec || 0);
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    var base = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    if (tenths) base += '.' + Math.floor((sec % 1) * 10);
    return base;
  }
  function mixColor(c1, c2, t) {
    function hx(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    var a = hx(c1), b = hx(c2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')';
  }

  /* ======================================================================
   *  DOM 레퍼런스
   * ==================================================================== */
  var canvas = $('game');
  var ctx = canvas.getContext('2d');
  var elLobby = $('lobby'), elWaiting = $('waiting'), elResult = $('result'), elHud = $('hud'), elTouch = $('touch');
  var elToasts = $('toasts');
  var elNick = $('nickname'), elJoinCode = $('join-code'), elLobbyMsg = $('lobby-msg');
  var elRoomCode = $('room-code'), elInviteLink = $('invite-link'), elCopy = $('btn-copy');
  var elP1Name = $('hud-p1-name'), elP2Name = $('hud-p2-name');
  var elChipP1 = $('chip-p1'), elChipP2 = $('chip-p2');
  var elCp = $('hud-cp'), elTime = $('hud-time'), elBananas = $('hud-bananas'), elBananasTotal = $('hud-bananas-total'), elRescues = $('hud-rescues');
  var elRopePct = $('hud-rope-pct'), elRopeFill = $('hud-rope-fill');
  var elHudTurn = $('hud-turn');
  var elChargeBar = $('chargebar'), elCbTurn = $('cb-turn'), elCbPct = $('cb-pct'), elCbFill = $('cb-fill');
  var elBtnMute = $('btn-mute');
  var elBtnJump = $('btn-jump');

  /* ======================================================================
   *  사운드 (Web Audio API + "어이!" TTS 파일)
   * ==================================================================== */
  var Audio = {
    ctx: null,
    muted: false,
    master: null,
    lastEoiVia: '',
    eoiCount: 0,
    init: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.5;
          this.master.connect(this.ctx.destination);
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} }
    },
    tone: function (freq, dur, type, vol, slideTo, delay) {
      if (this.muted || !this.ctx) return;
      var t0 = this.ctx.currentTime + (delay || 0);
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) { try { o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur); } catch (e) {} }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.12), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.03);
    },
    click: function () { this.tone(620, 0.07, 'triangle', 0.08, 880); },
    jump: function (mult) {
      var m = mult || 1;
      this.tone(320 * m, 0.12, 'square', 0.06, 600 * m);
      this.tone(680 * m, 0.08, 'triangle', 0.04, 920 * m, 0.04);
    },
    jumpHang: function () { this.tone(300, 0.16, 'sawtooth', 0.06, 820); this.tone(900, 0.22, 'triangle', 0.06, 1500, 0.12); },
    snap: function () { this.tone(240, 0.14, 'sawtooth', 0.08, 960); this.tone(1200, 0.18, 'sine', 0.07, 520, 0.08); },
    banana: function () { this.tone(880, 0.09, 'sine', 0.1, 1180); this.tone(1320, 0.12, 'sine', 0.09, 1560, 0.07); },
    rescue: function () {
      var s = [523, 659, 784, 1047];
      for (var i = 0; i < s.length; i++) this.tone(s[i], 0.16, 'triangle', 0.1, s[i] * 1.02, i * 0.09);
    },
    checkpoint: function () { this.tone(659, 0.12, 'triangle', 0.09, 880); this.tone(880, 0.2, 'triangle', 0.1, 1100, 0.1); },
    clear: function () {
      var s = [523, 659, 784, 1047, 1319, 1568];
      for (var i = 0; i < s.length; i++) this.tone(s[i], 0.24, 'triangle', 0.11, s[i] * 1.01, i * 0.11);
      this.tone(262, 0.5, 'sine', 0.06, 300, 0.45);
    },
    respawn: function () { this.tone(520, 0.3, 'sawtooth', 0.06, 160); },
    hang: function () { this.tone(420, 0.16, 'sine', 0.08, 240); },
    land: function (hard) { this.tone(hard ? 95 : 130, 0.07, 'sine', hard ? 0.14 : 0.06, 60); },
    /* "어이!" — TTS 파일(eoi.mp3)을 우선 재생, 불가/로드 전/실패 시 Web Audio 2음절 폴백 */
    eoi: function () {
      this.eoiCount++;
      var self = this;
      function mark(v) {
        self.lastEoiVia = v;
        if (State && State.lastEoi) State.lastEoi.via = v;
      }
      if (this.muted) { mark('muted'); return; }
      if (eoiAudio && eoiAudioReady) {
        try {
          eoiAudio.pause();
          eoiAudio.currentTime = 0;
          eoiAudio.volume = 1;
          var pr = eoiAudio.play();
          if (pr && pr.then) {
            pr.then(function () { mark('tts'); }, function () { mark('tts-fallback'); self.eoiTone(); });
          } else {
            mark('tts');
          }
          return;
        } catch (e) { /* 폴백으로 */ }
      }
      mark('webaudio');
      this.eoiTone();
    },
    eoiTone: function () {
      // 익살맞은 "어-이!" 2음절 효과음 (Web Audio 폴백)
      if (this.muted || !this.ctx) return;
      this.tone(540, 0.13, 'sawtooth', 0.12, 360, 0);
      this.tone(420, 0.09, 'square', 0.06, 320, 0.03);
      this.tone(470, 0.20, 'sawtooth', 0.13, 900, 0.13);
      this.tone(720, 0.18, 'triangle', 0.08, 1080, 0.14);
    }
  };

  var eoiAudio = null, eoiAudioReady = false;
  function initEoiAudio() {
    try {
      eoiAudio = new window.Audio('eoi.mp3?v=20261218v5');
      eoiAudio.preload = 'auto';
      eoiAudio.addEventListener('canplaythrough', function () { eoiAudioReady = true; });
      eoiAudio.addEventListener('loadeddata', function () { eoiAudioReady = true; });
      eoiAudio.addEventListener('error', function () { eoiAudioReady = false; });
      try { eoiAudio.load(); } catch (e) {}
    } catch (e) { eoiAudio = null; }
  }

  /* ======================================================================
   *  상태
   * ==================================================================== */
  var view = { w: 960, h: 540, scale: 1, offX: 0, offY: 0, cssW: 0, cssH: 0, dpr: 1 };
  var cam = { x: 0, y: 160 };
  var lobbyCam = { x: 0, y: 120 };
  var world = null;
  var State = {
    screen: 'lobby',        // lobby | waiting | game | result
    mode: null,             // practice | online
    localIndex: 0,
    keyHold: false,
    pointerHold: false,
    btnHold: false,
    pressLatch: false,      // 아주 짧은 탭도 1스텝은 누른 것으로 잡아주는 래치
    pointerId: null,
    holdHeld: false,
    camShake: 0,
    lastTime: 0,
    acc: 0,
    resultShown: false,
    eoiBubbles: [],         // [{ idx, life, max }] — "어이!!" 말풍선
    trails: [[], []],       // 공중 이동 잔상·궤적 기록 [{ x, y, age, max, rot }]
    trailAcc: [0, 0],
    lastEoi: null,          // { idx, via, at } — 테스트/디버그용
    eoiCount: 0
  };
  var particles = [];
  var floatTexts = [];
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ======================================================================
   *  픽셀 스프라이트 (도트 원숭이 · 바나나)
   *  v3: 28×34 세로형 — 머리는 크고 몸통은 슬림하게 "얄상
   *  하고 귀엽게" 다듬은 실루엣
   * ==================================================================== */
  var SPR_W = 28, SPR_H = 34, SPR_SCALE = 1.8, SPR_CX = 14, SPR_FOOT = 32.8;

  var PIX_PALS = [
    { // P1 : 갈색 꼬마 원숭이
      body: [168, 95, 51], shade: [134, 69, 31], light: [244, 201, 147], ear: [229, 154, 107],
      ink: [38, 22, 14], banana: [255, 217, 59], bshine: [255, 244, 170], bd: [214, 160, 26],
      white: [255, 255, 255], pupil: [26, 18, 14], mouth: [122, 58, 30], cheek: [255, 143, 122]
    },
    { // P2 : 까만 꼬마 원숭이
      body: [59, 49, 56], shade: [41, 34, 40], light: [238, 192, 138], ear: [201, 143, 95],
      ink: [24, 18, 22], banana: [255, 217, 59], bshine: [255, 244, 170], bd: [214, 160, 26],
      white: [255, 255, 255], pupil: [20, 16, 18], mouth: [100, 50, 40], cheek: [255, 150, 130]
    }
  ];

  function buildMonkeySprite(pal, pose) {
    var W = SPR_W, H = SPR_H;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var img = g.createImageData(W, H);
    var D = img.data;

    function setPx(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4;
      D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255;
    }
    function clearPx(x, y) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      D[(y * W + x) * 4 + 3] = 0;
    }
    function ell(cx, cy, rx, ry, c, isClear) {
      if (rx <= 0 || ry <= 0) return;
      var x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
      var y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
      for (var y = y0; y <= y1; y++) {
        for (var x = x0; x <= x1; x++) {
          var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (nx * nx + ny * ny <= 1) { if (isClear) clearPx(x, y); else setPx(x, y, c); }
        }
      }
    }
    function rect(x0, y0, x1, y1, c) {
      for (var y = Math.round(y0); y <= Math.round(y1); y++)
        for (var x = Math.round(x0); x <= Math.round(x1); x++) setPx(x, y, c);
    }
    function thickLine(pts, width, c) {
      var hw = width / 2;
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var i = 0; i < pts.length; i++) {
        minX = Math.min(minX, pts[i][0]); maxX = Math.max(maxX, pts[i][0]);
        minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]);
      }
      for (var y = Math.floor(minY - hw - 1); y <= Math.ceil(maxY + hw + 1); y++) {
        for (var x = Math.floor(minX - hw - 1); x <= Math.ceil(maxX + hw + 1); x++) {
          var px = x + 0.5, py = y + 0.5, ok = false;
          for (var s = 0; s < pts.length - 1 && !ok; s++) {
            var ax = pts[s][0], ay = pts[s][1], bx = pts[s + 1][0], by = pts[s + 1][1];
            var vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
            var L2 = vx * vx + vy * vy || 1e-6;
            var t = clamp((wx * vx + wy * vy) / L2, 0, 1);
            var dx = px - (ax + vx * t), dy = py - (ay + vy * t);
            if (dx * dx + dy * dy <= hw * hw) ok = true;
          }
          if (ok) setPx(x, y, c);
        }
      }
    }

    var tail = [[10.6, 26.8], [7.6, 28.0], [5.2, 26.4], [4.3, 23.6], [5.4, 21.6], [7.2, 21.9], [7.7, 23.4]];
    function shapes(o, lw, fill) {
      thickLine(tail, lw, fill);
      ell(7.7, 11.0, 2.4 + o, 2.4 + o, fill);      // 왼쪽 귀
      ell(20.3, 11.0, 2.4 + o, 2.4 + o, fill);     // 오른쪽 귀
      if (pose === 'air') {
        ell(6.3, 16.8, 1.8 + o, 2.3 + o, fill);
        ell(21.7, 16.8, 1.8 + o, 2.3 + o, fill);
      } else if (pose === 'hang') {
        ell(4.6, 5.2, 1.8 + o, 2.3 + o, fill);
        ell(23.4, 5.2, 1.8 + o, 2.3 + o, fill);
      } else {
        ell(9.5, 22.8, 1.6 + o, 2.2 + o, fill);
        ell(18.5, 22.8, 1.6 + o, 2.2 + o, fill);
      }
      ell(14.0, 23.2, 3.8 + o, 5.4 + o, fill);     // 슬림한 몸통
      ell(11.8, 30.2, 2.2 + o, 1.8 + o, fill);     // 발
      ell(16.2, 30.2, 2.2 + o, 1.8 + o, fill);
      ell(14.0, 12.0, 6.1 + o, 6.0 + o, fill);     // 큼직한 머리
    }

    // 1) 굵은 검정(짙은 잉크) 아웃라인 실루엣
    shapes(1.1, 4.4, pal.ink);
    // 2) 몸 색상
    shapes(0, 2.2, pal.body);

    // 3) 디테일
    thickLine(tail, 2.2, pal.body);
    ell(7.6, 11.0, 1.5, 1.5, pal.ear);
    ell(20.4, 11.0, 1.5, 1.5, pal.ear);
    ell(14.0, 23.8, 2.4, 3.4, pal.light);        // 배
    ell(11.8, 30.5, 1.3, 0.8, pal.shade);
    ell(16.2, 30.5, 1.3, 0.8, pal.shade);
    ell(14.0, 13.4, 4.4, 3.9, pal.light);        // 얼굴 마스크
    // 큰 눈 (오른쪽을 바라보는 눈동자 + 반짝이)
    [11.8, 16.2].forEach(function (ex) {
      ell(ex, 12.0, 2.0, 2.1, pal.white);
      ell(ex + 0.5, 12.2, 1.1, 1.3, pal.pupil);
      rect(Math.floor(ex - 0.7), 11, Math.floor(ex - 0.3), 11, pal.white);
    });
    ell(10.1, 14.8, 1.15, 0.85, pal.cheek);       // 볼
    ell(17.9, 14.8, 1.15, 0.85, pal.cheek);
    thickLine([[13.2, 15.2], [14.0, 16.0], [14.8, 15.2]], 1, pal.mouth);
    // 머리 위 노란 바나나 (초승달)
    ell(14.0, 4.0, 5.0 + 1.0, 2.8 + 1.0, pal.ink);
    ell(14.0, 4.1, 5.0, 2.8, pal.banana);
    ell(15.6, 5.6, 4.3, 1.8, pal.body);           // 아랫-오른쪽 파내기(초승달 모양)
    ell(8.9, 4.9, 1.2, 0.9, pal.bd);              // 꼭지(어두운 끝)
    ell(18.9, 5.6, 1.0, 0.8, pal.bd);
    thickLine([[11.6, 2.2], [16.2, 2.2]], 1, pal.bshine);

    g.putImageData(img, 0, 0);
    return cv;
  }

  var SPRITES = [null, null];
  var BANANA_SPRITE = null;

  function buildBananaSprite() {
    var W = 22, H = 16;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    var img = g.createImageData(W, H), D = img.data;
    function setPx(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      var i = (y * W + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255;
    }
    function clearPx(x, y) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      D[(y * W + x) * 4 + 3] = 0;
    }
    function ell(cx, cy, rx, ry, c, isClear) {
      for (var y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (var x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          var nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
          if (nx * nx + ny * ny <= 1) { if (isClear) clearPx(x, y); else setPx(x, y, c); }
        }
      }
    }
    var ink = [46, 30, 8], yel = [255, 217, 59], hi = [255, 246, 176], dk = [214, 160, 26], dk2 = [150, 104, 18];
    // 잉크 실루엣
    ell(11, 8, 10.2, 7.2, ink);
    // 노란 몸통
    ell(11, 8.4, 8.4, 5.6, yel);
    // 위-오른쪽을 파내 초승달 모양으로
    ell(14.2, 5.2, 7.0, 4.6, ink, true);
    // 끝부분(꼭지) 어둡게
    ell(3.6, 6.2, 2.2, 2.2, dk);
    ell(17.4, 11.4, 1.9, 1.9, dk2);
    // 하이라이트
    ell(9.4, 9.2, 2.6, 1.0, hi);
    ell(13.4, 10.6, 2.0, 0.9, hi);
    g.putImageData(img, 0, 0);
    return cv;
  }

  function buildSprites() {
    for (var i = 0; i < 2; i++) {
      SPRITES[i] = {
        idle: buildMonkeySprite(PIX_PALS[i], 'idle'),
        air: buildMonkeySprite(PIX_PALS[i], 'air'),
        hang: buildMonkeySprite(PIX_PALS[i], 'hang')
      };
    }
    BANANA_SPRITE = buildBananaSprite();
  }

  /* ======================================================================
   *  캔버스 크기 / 좌표계
   * ==================================================================== */
  function fitCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cssW = window.innerWidth, cssH = window.innerHeight;
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    var aspect = cssW / Math.max(1, cssH);
    view.h = 540;
    view.w = clamp(540 * aspect, 560, 1200);
    view.scale = Math.min(cssW / view.w, cssH / view.h);
    view.offX = (cssW - view.w * view.scale) / 2;
    view.offY = (cssH - view.h * view.scale) / 2;
    view.cssW = cssW; view.cssH = cssH; view.dpr = dpr;
  }
  window.addEventListener('resize', fitCanvas);
  window.addEventListener('orientationchange', function () { setTimeout(function () { fitCanvas(); updateCamera(0, true); }, 120); });

  function setWorldTransform(cx, cy) {
    var k = view.scale * view.dpr;
    ctx.setTransform(k, 0, 0, k, view.offX * view.dpr - cx * k, view.offY * view.dpr - cy * k);
  }
  function setParallaxX(par, c) {
    var k = view.scale * view.dpr;
    ctx.setTransform(k, 0, 0, k, view.offX * view.dpr - c.x * par * k, view.offY * view.dpr - c.y * k);
  }

  /* ======================================================================
   *  토스트 · 파티클 · 플로팅 텍스트
   * ==================================================================== */
  function toast(text, cls, life) {
    var d = document.createElement('div');
    d.className = 'toast' + (cls ? ' ' + cls : '');
    d.textContent = text;
    var ms = life || 1800;
    d.style.setProperty('--life', (ms / 1000) + 's');
    elToasts.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, ms + 500);
  }
  function spawnParticle(x, y, vx, vy, life, color, size, gravity, shape) {
    particles.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, color: color, size: size, g: gravity == null ? 600 : gravity, shape: shape || 'circle', rot: Math.random() * 6.28 });
  }
  function spawnBurst(x, y, n, color) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, sp = 60 + Math.random() * 220;
      spawnParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 60, 0.45 + Math.random() * 0.4, color, 2.5 + Math.random() * 3, 500, 'star');
    }
  }
  function spawnRing(x, y, color) {
    for (var i = 0; i < 12; i++) {
      var a = (i / 12) * 6.283;
      spawnParticle(x, y, Math.cos(a) * 210, Math.sin(a) * 210, 0.33, color, 3.5, 0, 'square');
    }
  }
  function spawnDust(x, y, n, col) {
    for (var i = 0; i < n; i++) {
      spawnParticle(x + (Math.random() - 0.5) * 22, y, (Math.random() - 0.5) * 150, -20 - Math.random() * 80, 0.35 + Math.random() * 0.25, col || 'rgba(255,255,255,0.8)', 3, 140, 'square');
    }
  }
  function spawnJumpDust(m, e) {
    spawnDust(m.x, m.y + m.halfH, 5);
    if (e && e.mult > 1) spawnRing(m.x, m.y, 'rgba(255,225,90,0.85)');
  }
  function addFloatText(x, y, text, color) { floatTexts.push({ x: x, y: y, text: text, color: color || '#fff', life: 1.1, max: 1.1 }); }
  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= (1 - 1.2 * dt);
    }
    for (var j = floatTexts.length - 1; j >= 0; j--) {
      var f = floatTexts[j];
      f.life -= dt; f.y -= 42 * dt;
      if (f.life <= 0) floatTexts.splice(j, 1);
    }
  }
  function spawnConfetti() {
    if (!world) return;
    var cols = ['#ffd84d', '#ff8c42', '#2fd6d3', '#7ef0a6', '#ff9ad2', '#fff'];
    for (var i = 0; i < 80; i++) {
      var cx = cam.x + Math.random() * view.w;
      spawnParticle(cx, cam.y - 20 + Math.random() * 80, (Math.random() - 0.5) * 120, 60 + Math.random() * 180, 1.6 + Math.random() * 1.2, cols[i % cols.length], 3 + Math.random() * 4, 160, 'square');
    }
  }

  /* ======================================================================
   *  카메라
   * ==================================================================== */
  function updateCamera(dt, snap) {
    if (!world) return;
    var a = world.monkeys[0], b = world.monkeys[1];
    var fx = (a.x + b.x) / 2 + 30;
    var fy = (a.y + b.y) / 2;
    var hanging = a.hanging || b.hanging;
    var tx = clamp(fx - view.w / 2, 0, Math.max(0, LEVEL.width - view.w));
    var ty = clamp(fy - 290 + (hanging ? 110 : 0), -140, 380);
    if (snap) { cam.x = tx; cam.y = ty; return; }
    var k = 1 - Math.exp(-dt * 7);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  /* ======================================================================
   *  렌더링 — 픽셀 배경 (민트 하늘 · 햇살 · 계단식 산/숲 패럴랙스)
   * ==================================================================== */
  function rr(g, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function drawPixelMountain(g, cx, baseY, halfW, height, step, color, capColor) {
    step = step || 20;
    for (var dy = 0; dy < height; dy += step) {
      var w = halfW * (1 - dy / height);
      if (w <= 0) break;
      var x0 = Math.round((cx - w) / step) * step;
      var x1 = Math.round((cx + w) / step) * step;
      g.fillStyle = (capColor && dy < step * 1.6) ? capColor : color;
      g.fillRect(x0, baseY - dy - step, Math.max(step, x1 - x0), step);
    }
  }

  function drawPixelPine(g, x, baseY, h, w, col, colHi, step) {
    step = step || 10;
    // 계단식 삼각 잎
    var tiers = 3;
    for (var tI = 0; tI < tiers; tI++) {
      var by = baseY - h * 0.22 - (h * 0.72 / tiers) * tI;
      var th = (h * 0.72 / tiers) + 4;
      var tw = w * (1 - tI * 0.24);
      for (var dy = 0; dy < th; dy += step) {
        var ww = Math.max(step, tw * (dy + step) / th);
        var x0 = Math.round((x - ww / 2) / step) * step;
        g.fillStyle = col;
        g.fillRect(x0, by - dy - step, Math.round(ww / step) * step, step);
        if (dy === 0) {
          g.fillStyle = colHi;
          g.fillRect(x0 + step, by - dy - step, Math.max(step, Math.round(ww / step) * step - step * 2), Math.max(2, step * 0.35));
        }
      }
    }
    // 줄기
    g.fillStyle = col;
    g.fillRect(Math.round((x - w * 0.09) / step) * step, baseY - h * 0.26, Math.max(step, Math.round(w * 0.18 / step) * step), h * 0.26);
  }

  function drawCloudPx(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.fillRect(Math.round(x), Math.round(y), Math.round(96 * s), Math.round(18 * s));
    g.fillRect(Math.round(x + 14 * s), Math.round(y - 14 * s), Math.round(50 * s), Math.round(18 * s));
    g.fillRect(Math.round(x + 30 * s), Math.round(y - 24 * s), Math.round(28 * s), Math.round(14 * s));
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fillRect(Math.round(x + 20 * s), Math.round(y - 12 * s), Math.round(36 * s), Math.round(8 * s));
  }

  function drawBackdrop(c, t) {
    var g = ctx;
    setWorldTransform(c.x, c.y);
    // 민트빛 하늘
    var grd = g.createLinearGradient(0, c.y - 140, 0, c.y + view.h + 40);
    grd.addColorStop(0, '#a9e2e6');
    grd.addColorStop(0.42, '#c4efee');
    grd.addColorStop(0.75, '#dff8ea');
    grd.addColorStop(1, '#f0fbe0');
    g.fillStyle = grd;
    g.fillRect(c.x - 30, c.y - 30, view.w + 60, view.h + 60);

    // 햇살 광원 (오른쪽 위 고정 느낌)
    setParallaxX(0.03, c);
    var sx = c.x * 0.03 + view.w * 0.8, sy = c.y + 84;
    var glow = g.createRadialGradient(sx, sy, 8, sx, sy, 260);
    glow.addColorStop(0, 'rgba(255,252,214,0.95)');
    glow.addColorStop(0.22, 'rgba(255,244,178,0.55)');
    glow.addColorStop(0.6, 'rgba(255,244,178,0.18)');
    glow.addColorStop(1, 'rgba(255,244,178,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(sx, sy, 260, 0, 6.283); g.fill();
    // 픽셀 해
    g.fillStyle = '#fff8cf';
    g.fillRect(Math.round(sx - 30), Math.round(sy - 30), 60, 60);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(Math.round(sx - 38), Math.round(sy - 20), 76, 40);
    g.fillRect(Math.round(sx - 20), Math.round(sy - 38), 40, 76);
    g.fillStyle = '#fffbe4';
    g.fillRect(Math.round(sx - 26), Math.round(sy - 26), 52, 52);

    // 비스듬한 햇살 빔
    g.save();
    g.globalAlpha = 0.16;
    g.fillStyle = '#ffffff';
    for (var b = 0; b < 4; b++) {
      var bx = sx - 120 - b * 210;
      g.beginPath();
      g.moveTo(bx, sy - 10);
      g.lineTo(bx + 54, sy - 10);
      g.lineTo(bx - 170, sy + view.h + 40);
      g.lineTo(bx - 260, sy + view.h + 40);
      g.closePath(); g.fill();
    }
    g.restore();

    // 픽셀 구름
    setParallaxX(0.07, c);
    var cx0 = c.x * 0.07, cx1 = cx0 + view.w;
    var ci0 = Math.floor(cx0 / 460) - 1, ci1 = Math.ceil(cx1 / 460) + 1;
    for (var ci = ci0; ci <= ci1; ci++) {
      var clx = ci * 460 + hash(ci * 3.3 + 1.7) * 240;
      var cly = c.y + 26 + hash(ci * 1.9 + 5) * 130;
      drawCloudPx(g, clx, cly, 0.8 + hash(ci + 8) * 0.6);
    }

    // 먼 산 1 (연한 민트-틸) — 지평선 위로 우뚝 솟은 계단식 실루엣
    setParallaxX(0.12, c);
    var bottom = c.y + view.h + 40;
    var mx0 = c.x * 0.12, mx1 = mx0 + view.w;
    var step = 22;
    var i0 = Math.floor(mx0 / 340) - 1, i1 = Math.ceil(mx1 / 340) + 1;
    for (var i = i0; i <= i1; i++) {
      var px = i * 340 + hash(i * 2.7 + 0.4) * 130;
      var h = 290 + hash(i * 1.3 + 3.1) * 150;
      drawPixelMountain(g, px, bottom - 30, 220 + hash(i + 2) * 70, h, step, '#9ad7d3', '#b8e8e2');
    }
    // 먼 산 2 (조금 진한 틸)
    setParallaxX(0.22, c);
    var nx0 = c.x * 0.22, nx1 = nx0 + view.w;
    var j0 = Math.floor(nx0 / 260) - 1, j1 = Math.ceil(nx1 / 260) + 1;
    for (var j = j0; j <= j1; j++) {
      var jx = j * 260 + hash(j * 4.1 + 2.2) * 100;
      var jh = 190 + hash(j * 1.7 + 7.7) * 130;
      drawPixelMountain(g, jx, bottom - 16, 170 + hash(j + 5) * 50, jh, 18, '#74c4bf', '#93d6cf');
    }
    // 먼 숲 실루엣 (작은 계단 능선 + 픽셀 소나무)
    setParallaxX(0.34, c);
    var fx0 = c.x * 0.34, fx1 = fx0 + view.w;
    g.fillStyle = '#55ab8f';
    var ridgeStep = 14;
    for (var rx = Math.floor(fx0 / ridgeStep) * ridgeStep; rx < fx1 + 40; rx += ridgeStep) {
      var rh = 96 + Math.round(hash(rx * 0.031) * 4) * 14;
      g.fillRect(rx, bottom - 20 - rh, ridgeStep, rh + 26);
    }
    var t0 = Math.floor(fx0 / 190) - 1, t1 = Math.ceil(fx1 / 190) + 1;
    for (var tt = t0; tt <= t1; tt++) {
      var tx = tt * 190 + hash(tt * 5.1 + 1.2) * 80;
      var th = 180 + hash(tt * 2.3 + 4.4) * 100;
      drawPixelPine(g, tx, bottom - 10, th, th * 0.62, '#3f9476', '#57ad88', 10);
    }
    // 중간 숲 (진한 초록-틸)
    setParallaxX(0.56, c);
    var gx0 = c.x * 0.56, gx1 = gx0 + view.w;
    g.fillStyle = '#2f7f68';
    for (var gx = Math.floor(gx0 / ridgeStep) * ridgeStep; gx < gx1 + 40; gx += ridgeStep) {
      var gh = 50 + Math.round(hash(gx * 0.047 + 9) * 3) * 12;
      g.fillRect(gx, bottom - 14 - gh, ridgeStep, gh + 20);
    }
    var u0 = Math.floor(gx0 / 260) - 1, u1 = Math.ceil(gx1 / 260) + 1;
    for (var u = u0; u <= u1; u++) {
      var ux = u * 260 + hash(u * 3.7 + 6.1) * 100;
      var uh = 230 + hash(u * 1.9 + 2.8) * 110;
      drawPixelPine(g, ux, bottom - 4, uh, uh * 0.6, '#26705c', '#3a8a72', 12);
    }
  }

  /* ======================================================================
   *  렌더링 — 픽셀 지형 · 발판
   * ==================================================================== */
  var INK = '#1d2418';
  var GRASS_DARK = '#2f9b3f', GRASS = '#57d152', GRASS_HI = '#9bf06a', GRASS_TOP = '#c6ff8c';
  var DIRT = '#5d3423', DIRT_D = '#472619', DIRT_L = '#74452d', DIRT_HI = '#8a5638';

  function pxRect(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawGrassTop(g, p, t) {
    var step = 8;
    // 잔디 상단 블록 (픽셀 계단)
    pxRect(g, p.x - 4, p.y - 6, p.w + 8, 20, INK);
    pxRect(g, p.x - 2, p.y - 4, p.w + 4, 15, GRASS_DARK);
    pxRect(g, p.x - 2, p.y - 4, p.w + 4, 9, GRASS);
    pxRect(g, p.x - 2, p.y - 4, p.w + 4, 4, GRASS_HI);
    // 픽셀 풀잎 (작은 블록)
    for (var x = p.x; x < p.x + p.w - 8; x += 22) {
      var i = Math.floor(x / 22);
      var hh = 4 + Math.round(hash(i * 3.7 + p.id * 5.1) * 2) * 4;
      var bx = x + Math.round(hash(i + p.id) * 14);
      pxRect(g, bx, p.y - 4 - hh, 8, hh, GRASS_HI);
      pxRect(g, bx + 8, p.y - 4 - Math.min(hh, 4), 8, Math.min(hh, 4), GRASS);
    }
    // 드문드문 흙빛 잔디 경계
    for (var k = 0; k < p.w / 64; k++) {
      var dx = p.x + 10 + Math.round(hash(p.id * 3.3 + k * 7.7) * (p.w - 30));
      pxRect(g, dx, p.y + 9, 16, 4, GRASS_DARK);
      pxRect(g, dx + 16, p.y + 13, 8, 4, GRASS_DARK);
    }
  }

  function drawDirtBody(g, p, depth) {
    var x = Math.round(p.x), y = Math.round(p.y + 12), w = Math.round(p.w), h = Math.round(depth);
    pxRect(g, x - 4, y, w + 8, h, INK);                 // 외곽 잉크
    pxRect(g, x, y, w, h, DIRT);                        // 흙
    // 수평 줄무늬
    var stripe = 18;
    for (var sy = y + 8; sy < y + h - 4; sy += stripe) {
      var idx = Math.floor((sy - y) / stripe);
      pxRect(g, x, sy, w, 6, idx % 2 === 0 ? DIRT_L : DIRT_D);
      pxRect(g, x, sy, w, 2, idx % 2 === 0 ? DIRT_HI : DIRT_D);
    }
    // 픽셀 자갈/돌기
    for (var k = 0; k < Math.min(14, Math.floor(w / 70)); k++) {
      var rx = x + 16 + Math.round(hash(p.id * 11.3 + k * 3.1) * (w - 40));
      var ry = y + 26 + Math.round(hash(p.id * 5.7 + k * 9.2) * Math.max(10, Math.min(h - 40, 120)));
      pxRect(g, rx, ry, 12, 8, DIRT_D);
      pxRect(g, rx + 4, ry - 4, 8, 4, DIRT_L);
    }
    // 좌우 픽셀 모서리
    pxRect(g, x - 4, y + 2, 6, h - 2, INK);
    pxRect(g, x + w - 2, y + 2, 6, h - 2, INK);
  }

  function drawPlatform(p, t) {
    var g = ctx;
    if (p.kind === 'ground' || p.kind === 'stone') {
      var depth = p.kind === 'ground' ? Math.min(p.h, 340) : p.h;
      if (p.kind === 'ground') {
        drawDirtBody(g, p, depth);
        drawGrassTop(g, p, t);
        // 늘어진 픽셀 덩굴
        g.fillStyle = '#2f8f4a';
        for (var i = 0; i < p.w / 150; i++) {
          var vx = p.x + 70 + i * 150 + hash(p.id * 29 + i) * 60;
          var vl = 26 + hash(p.id * 3 + i) * 34 + Math.sin(t * 1.5 + i + p.id) * 3;
          var sw = Math.sin(t * 1.2 + i + p.id) * 5;
          for (var s = 0; s < vl; s += 8) {
            pxRect(g, vx + sw * (s / vl), p.y + 24 + s, 8, 8, s % 16 === 0 ? '#3aa85a' : '#2f8f4a');
          }
          pxRect(g, vx + sw - 4, p.y + 24 + vl, 16, 8, '#48b866');
        }
      } else {
        // 좁은 돌발판: 잔디 + 흙 블록
        pxRect(g, p.x - 5, p.y - 7, p.w + 10, p.h + 12, INK);
        pxRect(g, p.x - 2, p.y - 4, p.w + 4, p.h + 6, DIRT);
        pxRect(g, p.x - 2, p.y - 4, p.w + 4, 12, GRASS);
        pxRect(g, p.x - 2, p.y - 4, p.w + 4, 5, GRASS_HI);
        pxRect(g, p.x + 4, p.y + 10, p.w - 8, 5, DIRT_D);
        pxRect(g, p.x + 4, p.y + 18, p.w - 8, 4, DIRT_L);
        for (var x = p.x; x < p.x + p.w - 8; x += 26) {
          var hh = 4 + Math.round(hash(x * 0.13 + p.id) * 2) * 4;
          pxRect(g, x + 6, p.y - 4 - hh, 8, hh, GRASS_HI);
        }
      }
    } else if (p.kind === 'log') {
      // 픽셀 통나무
      pxRect(g, p.x - 5, p.y - 5, p.w + 10, p.h + 12, INK);
      pxRect(g, p.x, p.y, p.w, p.h, '#a8713c');
      pxRect(g, p.x, p.y, p.w, 6, '#c89660');
      pxRect(g, p.x, p.y + p.h - 8, p.w, 8, '#6f4420');
      for (var lx = p.x + 14; lx < p.x + p.w - 10; lx += 18) pxRect(g, lx, p.y + 8, 6, p.h - 14, '#8a5a2f');
      // 양 끝 원형 나이테
      pxRect(g, p.x - 4, p.y + 4, 14, p.h - 8, '#c89660');
      pxRect(g, p.x - 4, p.y + 8, 8, p.h - 16, '#8a5a2f');
      pxRect(g, p.x + p.w - 10, p.y + 4, 14, p.h - 8, '#c89660');
      pxRect(g, p.x + p.w - 4, p.y + 8, 8, p.h - 16, '#8a5a2f');
      // 이끼 잔디
      pxRect(g, p.x + 10, p.y - 4, 40, 8, GRASS);
      pxRect(g, p.x + 14, p.y - 8, 16, 6, GRASS_HI);
      pxRect(g, p.x + p.w - 54, p.y - 4, 30, 8, GRASS);
      // 이동 표시
      g.fillStyle = '#ffe14d'; g.font = '900 15px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 4;
      g.strokeText('↔', p.x + p.w / 2, p.y - 20); g.fillText('↔', p.x + p.w / 2, p.y - 20);
    } else if (p.kind === 'lift') {
      // 위로 이어진 픽셀 덩굴
      for (var vv = 0; vv < 90; vv += 10) {
        pxRect(g, p.x + 16, p.y - 10 - vv, 8, 10, '#2f8a4f');
        pxRect(g, p.x + p.w - 24, p.y - 10 - vv, 8, 10, '#2f8a4f');
      }
      pxRect(g, p.x - 5, p.y - 5, p.w + 10, p.h + 12, INK);
      pxRect(g, p.x, p.y, p.w, p.h, '#4fbe60');
      pxRect(g, p.x, p.y, p.w, 7, '#8ee67f');
      pxRect(g, p.x, p.y + p.h - 6, p.w, 6, '#2f8a48');
      pxRect(g, p.x + 8, p.y + 8, 12, 8, '#2f8a48');
      pxRect(g, p.x + p.w - 20, p.y + 8, 12, 8, '#2f8a48');
      g.fillStyle = '#eafff0'; g.font = '900 14px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
      g.strokeText('↕', p.x + p.w / 2, p.y + p.h / 2); g.fillText('↕', p.x + p.w / 2, p.y + p.h / 2);
    }
  }

  function drawStartSign(x, y) {
    var g = ctx;
    pxRect(g, x - 5, y - 60, 10, 60, INK);
    pxRect(g, x - 3, y - 58, 6, 56, '#b07a3c');
    pxRect(g, x - 44, y - 96, 88, 40, INK);
    pxRect(g, x - 40, y - 92, 80, 32, '#e8c078');
    pxRect(g, x - 40, y - 92, 80, 6, '#f6d898');
    g.fillStyle = '#4a2808'; g.font = '900 18px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('START', x, y - 74);
  }

  function drawFlag(cp, idx, active, t) {
    var g = ctx;
    var x = cp.x, y = cp.y;
    // 깃대
    pxRect(g, x - 3, y - 92, 6, 92, INK);
    pxRect(g, x - 1, y - 90, 3, 88, '#e6cf94');
    pxRect(g, x - 6, y - 98, 12, 10, active ? '#ffe14d' : '#cfe4d6');
    pxRect(g, x - 6, y - 98, 12, 4, active ? '#fff6b0' : '#eef7f1');
    // 펄럭이는 픽셀 깃발
    var wave = Math.round(Math.sin(t * 4 + idx) * 3);
    var col = active ? '#ffd84d' : 'rgba(255,255,255,0.55)';
    var colD = active ? '#d9a21a' : 'rgba(0,0,0,0.2)';
    for (var i = 0; i < 5; i++) {
      var ww = 36 - Math.abs(i - 2) * 4;
      var yy = y - 88 + i * 8 + Math.round(Math.sin(t * 4 + idx + i * 0.6) * 2) + (i > 2 ? wave : 0);
      pxRect(g, x + 2, yy, ww, 8, INK);
      pxRect(g, x + 4, yy + 2, ww - 4, 4, i % 2 === 0 ? col : colD);
      if (i === 1) { pxRect(g, x + 8, yy + 2, 12, 4, col); }
      if (i === 3) { pxRect(g, x + 8, yy + 2, 8, 4, col); }
    }
    g.font = '800 13px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.fillStyle = active ? '#fff3b0' : 'rgba(255,255,255,0.75)';
    g.strokeText(idx + '번 깃발', x + 10, y - 104);
    g.fillText(idx + '번 깃발', x + 10, y - 104);
  }

  function drawGoal(t) {
    var g = ctx;
    var gx = LEVEL.goal.x, gy = LEVEL.goal.y;
    // 픽셀 기둥
    pxRect(g, gx - 86, gy - 160, 22, 160, INK);
    pxRect(g, gx - 82, gy - 156, 14, 156, '#b07a3c');
    pxRect(g, gx - 82, gy - 156, 5, 156, '#d19a54');
    pxRect(g, gx + 64, gy - 160, 22, 160, INK);
    pxRect(g, gx + 68, gy - 156, 14, 156, '#b07a3c');
    pxRect(g, gx + 68, gy - 156, 5, 156, '#d19a54');
    // 윗 대들보
    pxRect(g, gx - 98, gy - 182, 196, 26, INK);
    pxRect(g, gx - 94, gy - 178, 188, 18, '#a8713c');
    pxRect(g, gx - 94, gy - 178, 188, 6, '#c89660');
    // 현판
    pxRect(g, gx - 64, gy - 168, 128, 48, INK);
    pxRect(g, gx - 60, gy - 164, 120, 40, '#ffd84d');
    pxRect(g, gx - 60, gy - 164, 120, 8, '#fff3b0');
    g.fillStyle = '#5a3a00'; g.font = '900 26px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('골인', gx, gy - 142);
    // 반짝이
    for (var i = 0; i < 6; i++) {
      var a = t * 1.5 + i * 1.047;
      var sx = gx + Math.cos(a) * 92, sy = gy - 112 + Math.sin(a * 2) * 40;
      var sz = 6 + Math.round(Math.sin(a * 3) * 3);
      pxRect(g, sx - sz / 2, sy - sz / 2, sz, sz, 'rgba(255,246,170,0.85)');
    }
  }

  function drawBanana(x, y, t, id) {
    var g = ctx;
    var bob = Math.sin(t * 3 + id * 0.9) * 3;
    g.save();
    g.translate(Math.round(x), Math.round(y + bob));
    g.rotate(Math.sin(t * 2 + id) * 0.16);
    g.imageSmoothingEnabled = false;
    g.drawImage(BANANA_SPRITE, -22, -16, 44, 32);
    g.restore();
    g.imageSmoothingEnabled = true;
    // 반짝임
    var tw = Math.sin(t * 4 + id * 1.7);
    if (tw > 0.45) pxRect(g, x + 10, y - 18 + bob, 4, 4, '#fff7c2');
  }

  /* ======================================================================
   *  렌더링 — 고무줄 밧줄
   * ==================================================================== */
  function ropeHand(m, other) {
    var d = other && other.x >= m.x ? 1 : -1;
    if (m.hanging) return { x: m.x + d * 16, y: m.y - 30 };
    return { x: m.x + d * 8.5, y: m.y + 0.5 };
  }

  function drawRope(t) {
    var g = ctx;
    var a = world.monkeys[0], b = world.monkeys[1];
    var pa = ropeHand(a, b), pb = ropeHand(b, a);
    var dx = pb.x - pa.x, dy = pb.y - pa.y;
    var d = Math.hypot(dx, dy) || 1;
    var anyHang = a.hanging || b.hanging;
    var rest = anyHang ? CFG.HANG_REST : CFG.ROPE_REST;
    var strained = d > rest;
    var ratio = strained ? Math.min(1.4, (d - rest) / rest) : 0;

    var mx, my;
    if (!strained) {
      var sag = (rest - d) * 0.30 + 14;
      mx = (pa.x + pb.x) / 2 + Math.sin(t * 2.2) * 2;
      my = (pa.y + pb.y) / 2 + sag;
    } else {
      var nx = -dy / d, ny = dx / d;
      var vib = ratio > 0.45 ? Math.sin(t * 75) * (ratio - 0.45) * 12 : 0;
      mx = (pa.x + pb.x) / 2 + nx * vib;
      my = (pa.y + pb.y) / 2 + ny * vib;
    }

    var cInk = '#3a2414', cMain = '#e2ad55', cDark = '#b07a34', cHi = '#ffd996';
    if (anyHang) { cMain = '#ffcf5a'; cDark = '#d08a2a'; }
    if (ratio > 0.5) {
      var kk = clamp((ratio - 0.5) / 0.5, 0, 1);
      cMain = mixColor(anyHang ? '#ffcf5a' : '#e2ad55', '#ff5a36', kk);
      cDark = mixColor('#b07a34', '#b3240f', kk);
      cInk = mixColor('#3a2414', '#5a180a', kk);
    }

    function bez(u) {
      var v = 1 - u;
      return {
        x: v * v * pa.x + 2 * v * u * mx + u * u * pb.x,
        y: v * v * pa.y + 2 * v * u * my + u * u * pb.y
      };
    }
    function bezT(u) {
      var v = 1 - u;
      return {
        x: 2 * v * (mx - pa.x) + 2 * u * (pb.x - mx),
        y: 2 * v * (my - pa.y) + 2 * u * (pb.y - my)
      };
    }

    function strokePath(col, lw) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
      g.beginPath(); g.moveTo(pa.x, pa.y); g.quadraticCurveTo(mx, my, pb.x, pb.y); g.stroke();
    }
    strokePath(cInk, 8);
    strokePath(cMain, 5);
    strokePath(cMain, 3.2);

    // 꼬인 밧줄 질감 (대각선 이음매)
    var N = Math.max(5, Math.round(d / 11));
    for (var i = 0; i < N; i++) {
      var u = (i + 0.5) / N;
      var P = bez(u), T = bezT(u);
      var tl = Math.hypot(T.x, T.y) || 1;
      var tx = T.x / tl, ty = T.y / tl;
      var nx2 = -ty, ny2 = tx;
      g.strokeStyle = (i % 2 === 0) ? cDark : cHi;
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(P.x - nx2 * 2.4 + tx * 1.6, P.y - ny2 * 2.4 + ty * 1.6);
      g.lineTo(P.x + nx2 * 2.4 - tx * 1.6, P.y + ny2 * 2.4 - ty * 1.6);
      g.stroke();
    }
    // 손잡이 매듭
    [pa, pb].forEach(function (p) {
      g.fillStyle = cInk; g.beginPath(); g.arc(p.x, p.y, 5, 0, 6.283); g.fill();
      g.fillStyle = cMain; g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.283); g.fill();
    });
  }

  /* ======================================================================
   *  렌더링 — 원숭이 · 배지 · 턴 인디케이터 · "어이!!" 말풍선
   * ==================================================================== */
  function drawMonkey(m, t) {
    var g = ctx;
    var pose = m.hanging ? 'hang' : (!m.onGround ? 'air' : 'idle');
    var spr = SPRITES[m.idx][pose];
    var s = SPR_SCALE;
    var x = m.x, y = m.y;

    if (m.onGround && !m.hanging) {
      g.fillStyle = 'rgba(20,40,25,0.25)';
      g.beginPath(); g.ellipse(m.x, m.y + m.halfH + 3, 17, 5, 0, 0, 6.283); g.fill();
    }
    if (m.respawnInvuln > 0 && Math.floor(t * 20) % 2 === 0) g.globalAlpha = 0.45;

    var rot = 0, bob = 0, sqx = 1, sqy = 1, jx = 0;
    if (m.propelling) {
      // 홀드 추진 중: 살짝 늘어난 자세 + 빠른 미세 진동 (추진 느낌)
      var hp = clamp((m.holdTime || 0) / CFG.HOLD_TIME, 0, 1);
      sqx = 0.95 + Math.sin(t * 46) * 0.025;
      sqy = 1.05 + 0.035 * hp;
      jx = Math.sin(t * 58) * 1.1;
      rot = -0.05;
    } else if (m.hanging) {
      rot = Math.sin(t * 3.4 + m.idx * 1.3) * 0.13;
      bob = Math.sin(t * 3.4 + m.idx * 1.3) * 2;
    } else if (!m.onGround) {
      rot = clamp(m.vy / 2600, -0.1, 0.13);
    } else if (m.onGround) {
      bob = Math.sin(t * 4.5 + m.idx * 2.1) * 1.1;
    }

    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(x + jx, y + bob);
    if (rot) g.rotate(rot);
    g.scale(sqx, sqy);
    // 스프라이트의 발(SPR_FOOT행)이 m.y+halfH(18)에 오도록 매핑
    g.drawImage(spr, -(SPR_CX * s), 18 - SPR_FOOT * s, SPR_W * s, SPR_H * s);
    g.restore();
    g.imageSmoothingEnabled = true;
    g.globalAlpha = 1;

    // 매달림 땀방울
    if (m.hanging) {
      pxRect(g, m.x - 22, m.y - 30 + Math.sin(t * 6 + m.idx) * 3, 5, 5, '#9be7ff');
      pxRect(g, m.x + 17, m.y - 36 + Math.cos(t * 5 + m.idx) * 3, 4, 4, '#9be7ff');
    }
  }

  function drawNameTag(m, t) {
    var g = ctx;
    var cx = Math.round(m.x), cy = Math.round(m.y - 54 + Math.sin(t * 4 + m.idx) * 2);
    // 이름표만 그린다 (선/후발 물리 보정 수치 배지는 표시하지 않는다)
    g.font = '800 11px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(15,25,18,0.75)';
    g.fillStyle = m.idx === 0 ? '#ffd0a0' : '#e3d8e8';
    var nm = m.idx === 0 ? 'P1' : 'P2';
    g.strokeText(nm, cx, cy); g.fillText(nm, cx, cy);
    if (m.hanging) {
      g.font = '800 13px ' + FONT;
      g.lineWidth = 4; g.strokeStyle = 'rgba(10,18,12,0.75)';
      g.fillStyle = '#ffd84d';
      g.strokeText('매달림! 파트너 점프로 구출', cx, cy - 20);
      g.fillText('매달림! 파트너 점프로 구출', cx, cy - 20);
    }
  }

  /* ======================================================================
   *  공중 이동 잔상 · 궤적
   * ==================================================================== */
  var TRAIL_LIFE = 0.36;       // 잔상 한 점이 사라지기까지(초)
  var TRAIL_INTERVAL = 0.03;   // 기록 간격(초) — 0.36초 / 0.03 ≈ 최대 12점

  function resetTrails() {
    if (!State.trails) { State.trails = [[], []]; State.trailAcc = [0, 0]; return; }
    State.trails[0].length = 0; State.trails[1].length = 0;
    State.trailAcc[0] = 0; State.trailAcc[1] = 0;
  }

  function updateTrails(dt) {
    if (!world) return;
    if (!State.trails) { State.trails = [[], []]; State.trailAcc = [0, 0]; }
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      var tr = State.trails[i];
      for (var k = tr.length - 1; k >= 0; k--) {
        tr[k].age += dt;
        if (tr[k].age >= TRAIL_LIFE) tr.splice(k, 1);
      }
      var air = !m.onGround && !m.hanging;
      if (!air) { State.trailAcc[i] = 0; continue; }
      State.trailAcc[i] += dt;
      if (State.trailAcc[i] >= TRAIL_INTERVAL) {
        State.trailAcc[i] = 0;
        tr.push({ x: m.x, y: m.y, age: 0, rot: clamp(m.vy / 2600, -0.1, 0.13), prop: !!m.propelling });
        if (tr.length > 14) tr.shift();
      }
    }
  }

  function drawMonkeyTrail(m, t) {
    if (!State.trails) return;
    var tr = State.trails[m.idx];
    if (!tr || !tr.length) return;
    var g = ctx;
    var spr = SPRITES[m.idx].air;
    var s = SPR_SCALE;
    // 1) 은은한 이동 궤적 — 오래된 점일수록 엷고 가늘게
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = m.idx === 0 ? '#ffe2ad' : '#dccbff';
    for (var k = 1; k < tr.length; k++) {
      var a0 = tr[k - 1], a1 = tr[k];
      var ratio = clamp(1 - (a0.age + a1.age) / 2 / TRAIL_LIFE, 0, 1);
      g.globalAlpha = 0.22 * ratio;
      g.lineWidth = 2 + 8 * ratio;
      g.beginPath(); g.moveTo(a0.x, a0.y); g.lineTo(a1.x, a1.y); g.stroke();
    }
    // 2) 반투명 잔상(afterimage) — 최근 위치일수록 진하게
    g.imageSmoothingEnabled = false;
    for (var i = 0; i < tr.length; i++) {
      var p = tr[i];
      var r2 = clamp(1 - p.age / TRAIL_LIFE, 0, 1);
      var alpha = 0.36 * r2 * r2;
      if (alpha < 0.02) continue;
      g.globalAlpha = alpha;
      g.save();
      g.translate(p.x, p.y);
      if (p.rot) g.rotate(p.rot);
      g.drawImage(spr, -(SPR_CX * s), 18 - SPR_FOOT * s, SPR_W * s, SPR_H * s);
      g.restore();
    }
    g.restore();
    g.imageSmoothingEnabled = true;
    g.globalAlpha = 1;
  }

  function drawTurnMarker(m, t) {
    if (!world || world.cleared) return;
    if (world.turnOwner !== m.idx) return;
    var g = ctx;
    var cx = Math.round(m.x), cy = Math.round(m.y - 104 + Math.sin(t * 5 + m.idx) * 3);
    // 주황색 역삼각형 ▼ (픽셀)
    g.fillStyle = '#2a1808';
    g.beginPath(); g.moveTo(cx - 12, cy - 11); g.lineTo(cx + 12, cy - 11); g.lineTo(cx, cy + 9); g.closePath(); g.fill();
    g.fillStyle = '#ff9d2e';
    g.beginPath(); g.moveTo(cx - 8, cy - 8); g.lineTo(cx + 8, cy - 8); g.lineTo(cx, cy + 5); g.closePath(); g.fill();
    g.fillStyle = '#ffd58a';
    g.fillRect(cx - 5, cy - 8, 10, 2);
    // 턴 표시 중이 누구인지 알기 쉽게 미니 라벨
    if (m.propelling) {
      g.font = '900 11px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(10,18,12,0.8)';
      g.fillStyle = '#ffe58a';
      g.strokeText('홀드 중!', cx, cy - 20); g.fillText('홀드 중!', cx, cy - 20);
    }
  }

  /* "어이!!" — 차례 아닐 때 성급하게 눌렀을 때 큼직하게 팝업되는 다이내믹 말풍선 */
  function drawEoiBubbles(t) {
    if (!State.eoiBubbles || !State.eoiBubbles.length || !world) return;
    var g = ctx;
    for (var i = 0; i < State.eoiBubbles.length; i++) {
      var b = State.eoiBubbles[i];
      var m = world.monkeys[b.idx];
      if (!m) continue;
      var age = b.max - b.life;
      // 팝!: 작게 시작 → 오버슈트로 확 커졌다가 정착
      var sc;
      if (age < 0.16) sc = 0.25 + (age / 0.16) * 0.95 * 1.16;
      else if (age < 0.26) sc = 1.16 - ((age - 0.16) / 0.10) * 0.16;
      else sc = 1;
      var alpha = b.life < 0.22 ? clamp(b.life / 0.22, 0, 1) : 1;
      var wob = Math.sin(t * 36 + i * 1.7) * 0.055 * Math.min(1, age / 0.15);
      var cx = m.x + Math.sin(t * 50) * 1.5;
      var cy = m.y - 122 - Math.min(16, age * 80) + Math.sin(t * 7 + i) * 2;
      g.save();
      g.globalAlpha = alpha;
      g.translate(cx, cy);
      g.rotate(wob);
      g.scale(sc, sc);
      // 1) 잉크 실루엣 (꼬리 + 몸통)
      g.fillStyle = '#1d2418';
      g.beginPath(); g.moveTo(-16, 15); g.lineTo(0, 48); g.lineTo(18, 15); g.closePath(); g.fill();
      rr(g, -68, -32, 136, 64, 26); g.fill();
      // 2) 속 흰색 (꼬리 + 몸통)
      g.fillStyle = '#fffdf2';
      g.beginPath(); g.moveTo(-8, 17); g.lineTo(0, 36); g.lineTo(10, 17); g.closePath(); g.fill();
      rr(g, -62, -26, 124, 52, 20); g.fill();
      // 3) 살짝 노란 강조 줄무늬
      g.fillStyle = 'rgba(255,216,77,0.35)';
      rr(g, -54, 14, 108, 6, 3); g.fill();
      // 4) "어이!!" 텍스트 (굵은 잉크 테두리 + 주황빛 빨강)
      g.font = '900 34px ' + FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 7; g.strokeStyle = '#1d2418'; g.lineJoin = 'round';
      g.strokeText('어이!!', 0, 0);
      g.fillStyle = '#ff5a2e';
      g.fillText('어이!!', 0, 0);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  function drawParticles() {
    var g = ctx;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = clamp(p.life / p.max, 0, 1);
      g.globalAlpha = a;
      g.fillStyle = p.color;
      if (p.shape === 'star') {
        g.beginPath();
        g.moveTo(p.x, p.y - p.size * 1.5); g.lineTo(p.x + p.size * 0.5, p.y - p.size * 0.4);
        g.lineTo(p.x + p.size * 1.5, p.y); g.lineTo(p.x + p.size * 0.5, p.y + p.size * 0.4);
        g.lineTo(p.x, p.y + p.size * 1.5); g.lineTo(p.x - p.size * 0.5, p.y + p.size * 0.4);
        g.lineTo(p.x - p.size * 1.5, p.y); g.lineTo(p.x - p.size * 0.5, p.y - p.size * 0.4);
        g.closePath(); g.fill();
      } else if (p.shape === 'square' || p.shape === 'rect') {
        g.fillRect(Math.round(p.x - p.size), Math.round(p.y - p.size), Math.round(p.size * 2), Math.round(p.size * 2));
      } else {
        g.beginPath(); g.arc(p.x, p.y, p.size, 0, 6.283); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
  function drawFloatTexts() {
    var g = ctx;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var i = 0; i < floatTexts.length; i++) {
      var f = floatTexts[i];
      g.globalAlpha = clamp(f.life / f.max * 1.4, 0, 1);
      g.font = '900 20px ' + FONT;
      g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.6)';
      g.strokeText(f.text, f.x, f.y); g.fillStyle = f.color; g.fillText(f.text, f.x, f.y);
    }
    g.globalAlpha = 1;
  }

  function drawScene(c, t, backdropOnly) {
    drawBackdrop(c, t);
    if (backdropOnly) return;

    // ── 월드 레이어 ──
    setWorldTransform(c.x, c.y);
    var p, k;
    for (k = 0; k < LEVEL.platforms.length; k++) {
      p = LEVEL.platforms[k];
      if (p.x + p.w < c.x - 140 || p.x > c.x + view.w + 140) continue;
      drawPlatform(p, t);
    }
    if (c.x < 420) drawStartSign(60, 520);
    for (k = 1; k < LEVEL.checkpoints.length; k++) {
      var cp = LEVEL.checkpoints[k];
      if (cp.x < c.x - 120 || cp.x > c.x + view.w + 120) continue;
      drawFlag(cp, k, world ? world.checkpoint >= k : false, t);
    }
    if (LEVEL.goal.x > c.x - 320 && LEVEL.goal.x < c.x + view.w + 320) drawGoal(t);
    if (world) {
      for (k = 0; k < world.bananas.length; k++) {
        var bn = world.bananas[k];
        if (bn.taken) continue;
        if (bn.x < c.x - 60 || bn.x > c.x + view.w + 60) continue;
        drawBanana(bn.x, bn.y, t, bn.id);
      }
      drawRope(t);
      for (k = 0; k < 2; k++) drawMonkeyTrail(world.monkeys[k], t);
      for (k = 0; k < 2; k++) drawMonkey(world.monkeys[k], t);
      drawParticles();
      for (k = 0; k < 2; k++) { drawNameTag(world.monkeys[k], t); drawTurnMarker(world.monkeys[k], t); }
      drawEoiBubbles(t);
      drawFloatTexts();
    }
  }

  /* ======================================================================
   *  HUD
   * ==================================================================== */
  function nameOf(i) {
    if (!world) return i === 0 ? 'P1' : 'P2';
    return world.monkeys[i].name || (i === 0 ? 'P1' : 'P2');
  }
  function updateHud() {
    if (!world) return;
    var s = MJ.getStats(world);
    elCp.textContent = s.checkpoint + '/' + s.totalCheckpoints;
    elTime.textContent = fmtTime(s.time);
    elBananas.textContent = s.bananas;
    elRescues.textContent = s.rescues;
    var pct = world.rope.pct;
    elRopePct.textContent = pct + '%';
    elRopeFill.style.width = Math.min(100, pct) + '%';
    elRopeFill.style.background = pct < 35 ? '#4ade80' : (pct < 70 ? '#facc15' : '#f87171');

    // 턴 표시
    var turn = world.turnOwner;
    var holder = -1;
    if (world.monkeys[0].propelling) holder = 0;
    else if (world.monkeys[1].propelling) holder = 1;
    if (elChipP1) elChipP1.classList.toggle('active', turn === 0);
    if (elChipP2) elChipP2.classList.toggle('active', turn === 1);

    var turnTxt;
    if (world.cleared) turnTxt = '🏁 골인!';
    else if (holder >= 0) turnTxt = '🚀 ' + nameOf(holder) + ' 홀드 추진 중…';
    else if (turn >= 0) {
      if (State.mode === 'online') turnTxt = (turn === State.localIndex) ? '🎯 내 차례!' : '⏳ ' + nameOf(turn) + ' 차례';
      else turnTxt = '🎯 ' + nameOf(turn) + ' 차례';
    } else turnTxt = '🪂 착지하는 쪽이 다음 턴!';
    if (elHudTurn && elHudTurn.textContent !== turnTxt) elHudTurn.textContent = turnTxt;

    // 하단 홀드 추진 게이지 바 (누르고 있는 동안 남은 추진 시간 표시)
    if (elChargeBar) {
      if (holder >= 0) {
        var hm = world.monkeys[holder];
        var remain = clamp(1 - (hm.holdTime || 0) / CFG.HOLD_TIME, 0, 1);
        var cp = Math.round(remain * 100);
        elCbPct.textContent = cp + '%';
        elCbFill.style.width = cp + '%';
        elCbFill.style.background = cp > 50 ? '#4ade80' : (cp > 20 ? '#facc15' : '#fb6a3d');
        var ct = '🚀 ' + nameOf(holder) + ' 추진 중 — 놓으면 낙하!';
        if (elCbTurn.textContent !== ct) elCbTurn.textContent = ct;
        elChargeBar.classList.add('charging');
      } else {
        elCbPct.textContent = '0%';
        elCbFill.style.width = '0%';
        elCbFill.style.background = '#4ade80';
        var idleTxt;
        if (world.cleared) idleTxt = '🏁 골인!';
        else if (State.mode === 'online') {
          if (turn === State.localIndex) idleTxt = '🎯 내 차례 — 누르면 바로 점프! 길게 누르면 더 멀리!';
          else if (turn >= 0) idleTxt = nameOf(turn) + ' 차례를 기다리는 중…';
          else idleTxt = '🪂 착지하는 쪽이 다음 턴!';
        } else {
          if (turn === State.localIndex) idleTxt = '🎯 내 차례 — 누르면 바로 점프! 길게 누르면 더 멀리!';
          else if (turn === 1) idleTxt = '🤖 AI 파트너 차례…';
          else idleTxt = '🪂 착지하는 쪽이 다음 턴!';
        }
        if (elCbTurn.textContent !== idleTxt) elCbTurn.textContent = idleTxt;
        elChargeBar.classList.remove('charging');
      }
    }
  }

  /* ======================================================================
   *  게임 흐름
   * ==================================================================== */
  function getNick(required) {
    var v = (elNick.value || '').trim().slice(0, 10);
    if (!v) {
      if (required) { lobbyMsg('닉네임을 먼저 입력해 주세요!'); try { elNick.focus(); } catch (e) {} return ''; }
      v = '플레이어';
    }
    try { localStorage.setItem('mj_nick', v); } catch (e) {}
    return v;
  }
  function lobbyMsg(t) { elLobbyMsg.textContent = t || ''; }

  function enterGame() {
    State.screen = 'game';
    State.resultShown = false;
    State.acc = 0;
    State.keyHold = false; State.pointerHold = false; State.btnHold = false; State.holdHeld = false; State.pressLatch = false;
    State.eoiBubbles.length = 0;
    resetTrails();
    particles.length = 0; floatTexts.length = 0;
    elLobby.classList.add('hidden');
    elWaiting.classList.add('hidden');
    elResult.classList.add('hidden');
    elHud.classList.remove('hidden');
    elChargeBar.classList.remove('hidden');
    if (isTouch) elTouch.classList.remove('hidden');
    elP1Name.textContent = world.monkeys[0].name;
    elP2Name.textContent = world.monkeys[1].name;
    elBananasTotal.textContent = LEVEL.bananaTotal;
    updateCamera(0, true);
    updateHud();
    State.lastTime = performance.now();
  }

  function startPractice() {
    Audio.init(); Audio.click();
    leaveNet(true);
    State.mode = 'practice'; State.localIndex = 0;
    var nick = getNick(false);
    world = MJ.createWorld({ mode: 'practice', localIndex: 0, name0: nick, name1: 'AI 파트너' });
    enterGame();
    toast('🤖 AI 파트너와 연습을 시작합니다!', 'gold', 2200);
    toast('누르면 바로 점프! 길게 누르면 더 멀리 (Space / 화면 누르기)', '', 3600);
  }

  function goHome() {
    leaveNet();
    world = null; State.mode = null; State.screen = 'lobby';
    State.keyHold = false; State.pointerHold = false; State.btnHold = false; State.holdHeld = false; State.pressLatch = false;
    State.eoiBubbles.length = 0;
    resetTrails();
    elHud.classList.add('hidden');
    elTouch.classList.add('hidden');
    elChargeBar.classList.add('hidden');
    elResult.classList.add('hidden');
    elWaiting.classList.add('hidden');
    elLobby.classList.remove('hidden');
    particles.length = 0; floatTexts.length = 0;
    lobbyMsg('');
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
  }

  function showResult() {
    if (!world || State.resultShown) return;
    State.resultShown = true;
    State.screen = 'result';
    var s = MJ.getStats(world);
    $('result-time').textContent = fmtTime(s.time, true);
    $('result-bananas').textContent = s.bananas + ' / ' + s.totalBananas;
    $('result-rescues').textContent = s.rescues + '회';
    $('result-falls').textContent = s.falls + '회';
    var ranks = [];
    if (s.bananas >= s.totalBananas) ranks.push('🍌 바나나 마스터');
    else if (s.bananas >= s.totalBananas * 0.65) ranks.push('🍌 바나나 수집가');
    if (s.falls === 0) ranks.push('🤝 완벽한 호흡');
    if (s.rescues >= 1) ranks.push('🦸 서로의 구원투수');
    if (s.time <= 70) ranks.push('⚡ 번개 같은 질주');
    ranks.push('🌴 정글 정복 완료');
    $('result-rank').innerHTML = ranks.map(function (r) { return '<span>' + r + '</span>'; }).join('');
    $('result-sub').textContent = s.rescues > 0 ? '고무줄 탄성으로 서로를 구해내며 끝까지 도착했어요!' : (s.falls === 0 ? '한 번도 떨어지지 않은 완벽한 호흡!' : '둘의 호흡이 빛났어요!');
    elResult.classList.remove('hidden');
    elChargeBar.classList.add('hidden');
    elTouch.classList.add('hidden');
    Audio.clear();
    spawnConfetti();
  }

  function doRetry() {
    if (!world) return;
    Audio.init(); Audio.click();
    if (State.mode === 'practice') {
      MJ.resetRun(world);
      elResult.classList.add('hidden');
      elChargeBar.classList.remove('hidden');
      if (isTouch) elTouch.classList.remove('hidden');
      State.screen = 'game'; State.resultShown = false;
      State.lastTime = performance.now();
      updateCamera(0, true);
      toast('🔁 다시 도전!', 'gold', 1400);
    } else if (net.role === 'host') {
      hostRestart();
    } else {
      sendClaim({ kind: 'restart' });
      toast('호스트가 다시 시작하기를 기다리는 중…', '', 1400);
    }
  }
  function hostRestart() {
    MJ.resetRun(world);
    elResult.classList.add('hidden');
    elChargeBar.classList.remove('hidden');
    if (isTouch) elTouch.classList.remove('hidden');
    State.screen = 'game'; State.resultShown = false;
    State.lastTime = performance.now();
    updateCamera(0, true);
    sendSnapshotNow();
    sendEvt({ type: 'reset' });
    toast('🔁 다시 도전!', 'gold', 1400);
  }

  /* ======================================================================
   *  이벤트 처리 (엔진 → 사운드/파티클/네트워크)
   * ==================================================================== */
  function handleEvents() {
    var evs = world.events;
    for (var i = 0; i < evs.length; i++) processEvent(evs[i]);
    evs.length = 0;
  }

  function tryPracticeRespawn() {
    if (world.respawnCooldown > 0) return;
    world.respawnCooldown = 0.6;
    MJ.applyRespawn(world, true);
    Audio.respawn(); State.camShake = 12;
    toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
  }
  function tryHostRespawn() {
    if (world.respawnCooldown > 0) return;
    world.respawnCooldown = 0.6;
    MJ.applyRespawn(world, true);
    sendSnapshotNow();
    sendEvt({ type: 'respawn' });
    Audio.respawn(); State.camShake = 12;
    toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
  }
  function requestGuestRespawn() {
    var now = performance.now();
    if (net.lastFellSent && now - net.lastFellSent < 600) return;
    net.lastFellSent = now;
    sendClaim({ kind: 'fell' });
  }

  /* "어이!!" 말풍선 + 실제 소리 (TTS 우선, Web Audio 폴백) */
  function showEoi(idx) {
    if (!world) return;
    State.eoiBubbles.push({ idx: idx, life: 1.3, max: 1.3 });
    if (State.eoiBubbles.length > 4) State.eoiBubbles.shift();
    State.eoiCount++;
    Audio.eoi();
    State.lastEoi = { idx: idx, via: Audio.lastEoiVia, at: performance.now() };
    State.camShake = Math.max(State.camShake, 5);
    var m = world.monkeys[idx];
    if (m) spawnBurst(m.x, m.y - 30, 6, '#ffd84d');
  }

  function processEvent(e) {
    var online = State.mode === 'online';
    var isHost = !online || net.role === 'host';
    var isLocal = !online || e.idx === State.localIndex;
    switch (e.type) {
      case 'jump':
        if (online && !isLocal) break; // 상대 점프는 evt로 처리
        Audio.jump(e.mult);
        spawnJumpDust(world.monkeys[e.idx], e);
        if (online && isLocal) sendEvt({ type: 'jump', idx: e.idx, mult: e.mult, jc: e.jc, vy: e.vy });
        break;
      case 'holdEnd':
        if (online && isLocal) sendEvt({ type: 'holdEnd', idx: e.idx, hold: e.hold });
        break;
      case 'eoi':
        showEoi(e.idx);
        if (online) sendEvt({ type: 'eoi', idx: e.idx });
        break;
      case 'land':
        if (e.vy > 480) { Audio.land(e.hard); spawnDust(world.monkeys[e.idx].x, world.monkeys[e.idx].y + world.monkeys[e.idx].halfH, e.hard ? 12 : 6); }
        break;
      case 'banana':
        Audio.banana();
        spawnBurst(e.x, e.y, 10, '#ffe14d');
        addFloatText(e.x, e.y - 18, '+1 🍌', '#ffe14d');
        if (online) {
          if (net.role === 'guest') sendClaim({ kind: 'banana', id: e.id, by: State.localIndex });
          else sendEvt({ type: 'banana', id: e.id, x: e.x, y: e.y, by: State.localIndex });
        }
        break;
      case 'hang':
        Audio.hang();
        if (isLocal) toast('🪢 ' + world.monkeys[e.idx].name + ' — 줄에 매달렸어요!', 'warn', 1500);
        if (online && isLocal) sendEvt({ type: 'hang', idx: e.idx });
        break;
      case 'rescue':
        Audio.rescue();
        var v = world.monkeys[e.victim];
        spawnBurst(v.x, v.y - 10, 24, '#ff9ad2');
        addFloatText(v.x, v.y - 64, '🎉 구출!', '#ffd84d');
        toast('🎉 ' + world.monkeys[e.by].name + ' 님이 ' + world.monkeys[e.victim].name + ' 님을 구출했어요!', 'pink', 1900);
        if (online) {
          if (net.role === 'guest') sendClaim({ kind: 'rescue', by: State.localIndex });
          else sendEvt({ type: 'rescue', by: e.by, victim: e.victim });
        }
        break;
      case 'checkpoint':
        if (isHost) {
          Audio.checkpoint();
          var cp = LEVEL.checkpoints[e.index];
          toast('🚩 ' + cp.name + ' 통과!', 'gold', 1700);
          spawnBurst(cp.x, cp.y - 60, 18, '#ffe14d');
          if (online) { sendEvt({ type: 'checkpoint', index: e.index }); sendSnapshotNow(); }
        }
        break;
      case 'bothFell':
        if (online) {
          if (net.role === 'host') tryHostRespawn();
          else requestGuestRespawn();
        } else tryPracticeRespawn();
        break;
      case 'clear':
        if (isHost) {
          if (online) { sendSnapshotNow(); sendEvt({ type: 'clear' }); }
          showResult();
        }
        break;
      case 'start':
        if (online && net.role === 'guest') sendClaim({ kind: 'start' });
        break;
      case 'authRespawn':
        Audio.respawn(); State.camShake = 10;
        resetTrails();
        toast('💫 체크포인트에서 다시 시작!', '', 1500);
        break;
      case 'respawn':
        Audio.respawn(); State.camShake = 10;
        resetTrails();
        toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
        break;
      case 'reset':
        resetTrails();
        break;
      case 'chargeCancel':
        break;
    }
  }

  /* ======================================================================
   *  온라인 (Supabase Realtime Broadcast + Presence)
   * ==================================================================== */
  var sbClient = null;
  function sb() {
    if (!window.supabase || !window.supabase.createClient) throw new Error('supabase-unavailable');
    if (!sbClient) {
      sbClient = window.supabase.createClient(SB_URL, SB_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
    }
    return sbClient;
  }
  function ensureSupabase() {
    try { sb(); return true; } catch (e) {
      lobbyMsg('온라인 연결 라이브러리를 불러오지 못했어요. 잠시 후 다시 시도하거나 🤖 연습 모드를 즐겨 주세요!');
      return false;
    }
  }

  var net = {
    role: null,       // 'host' | 'guest'
    code: null,
    myId: 'u' + Math.random().toString(36).slice(2, 10),
    nick: '',
    channel: null,
    peer: null,
    started: false,
    connected: false,
    findTimer: null,
    sendAcc: 0, snapAcc: 0,
    lastFellSent: 0,
    remote: null
  };

  function genCode() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return s;
  }
  function send(event, payload) {
    if (!net.channel) return;
    try { net.channel.send({ type: 'broadcast', event: event, payload: payload }); } catch (e) {}
  }
  function sendEvt(e) { send('evt', e); }
  function sendClaim(c) { send('claim', c); }
  function sendSnapshotNow() { if (world && net.role === 'host') send('world', MJ.makeSnapshot(world)); }
  function sendStart() {
    if (!world) return;
    send('start', { hostNick: world.monkeys[0].name, guestNick: world.monkeys[1].name, at: Date.now() });
  }
  function sendLocalState() {
    if (!world) return;
    var m = world.monkeys[State.localIndex];
    send('state', {
      i: State.localIndex, x: +m.x.toFixed(1), y: +m.y.toFixed(1),
      vx: Math.round(m.vx), vy: Math.round(m.vy), f: m.facing,
      g: m.onGround ? 1 : 0, h: m.hanging ? 1 : 0, sq: m.jumpSeq, n: net.nick,
      p: m.propelling ? 1 : 0, ht: Math.round((m.holdTime || 0) * 100)
    });
  }

  function leaveNet(silent) {
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    if (net.channel) {
      var ch = net.channel;
      net.channel = null;
      try { ch.untrack(); } catch (e) {}
      try { ch.unsubscribe(); } catch (e) {}
    }
    net.role = null; net.code = null; net.peer = null; net.started = false; net.connected = false; net.remote = null;
    net.sendAcc = 0; net.snapAcc = 0;
  }

  function bindChannel(ch) {
    ch.on('broadcast', { event: 'state' }, function (msg) { onRemoteState(msg.payload || {}); });
    ch.on('broadcast', { event: 'world' }, function (msg) { onWorldSnapshot(msg.payload || {}); });
    ch.on('broadcast', { event: 'evt' }, function (msg) { onRemoteEvent(msg.payload || {}); });
    ch.on('broadcast', { event: 'claim' }, function (msg) { onClaim(msg.payload || {}); });
    ch.on('broadcast', { event: 'start' }, function (msg) { onStart(msg.payload || {}); });
    ch.on('broadcast', { event: 'hello' }, function (msg) { onHello(msg.payload || {}); });
    ch.on('presence', { event: 'sync' }, function () { onPresence(); });
  }

  function createRoom() {
    var nick = getNick(true);
    if (!nick) return;
    if (!ensureSupabase()) return;
    Audio.init(); Audio.click();
    leaveNet();
    var code = genCode();
    net.role = 'host'; net.code = code; net.nick = nick; net.peer = null; net.started = false; net.remote = null;
    net.channel = sb().channel('mj-room-' + code, { config: { broadcast: { self: false, ack: false }, presence: { key: net.myId } } });
    bindChannel(net.channel);
    net.channel.subscribe(function (status) {
      if (status === 'SUBSCRIBED') {
        net.connected = true;
        try { net.channel.track({ id: net.myId, nick: net.nick, role: 'host', at: Date.now() }); } catch (e) {}
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        if (State.screen === 'waiting') {
          elWaiting.classList.add('hidden'); elLobby.classList.remove('hidden'); State.screen = 'lobby';
          lobbyMsg('방 연결에 실패했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
        }
      }
    });
    showWaiting(code);
  }

  function showWaiting(code) {
    elRoomCode.textContent = code;
    elInviteLink.value = location.origin + location.pathname + '?room=' + code;
    elLobby.classList.add('hidden');
    elWaiting.classList.remove('hidden');
    State.screen = 'waiting';
  }

  function joinRoom(codeRaw) {
    var nick = getNick(true);
    if (!nick) return;
    var code = ((codeRaw || '').trim() || elJoinCode.value || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) { lobbyMsg('방 코드 4자리를 입력해 주세요.'); return; }
    if (!ensureSupabase()) return;
    Audio.init(); Audio.click();
    leaveNet();
    net.role = 'guest'; net.code = code; net.nick = nick; net.peer = null; net.started = false; net.remote = null;
    net.channel = sb().channel('mj-room-' + code, { config: { broadcast: { self: false, ack: false }, presence: { key: net.myId } } });
    bindChannel(net.channel);
    lobbyMsg('방 ' + code + '에 연결하는 중…');
    net.channel.subscribe(function (status) {
      if (status === 'SUBSCRIBED') {
        net.connected = true;
        try { net.channel.track({ id: net.myId, nick: net.nick, role: 'guest', at: Date.now() }); } catch (e) {}
        send('hello', { id: net.myId, nick: net.nick });
        net.findTimer = setTimeout(function () {
          net.findTimer = null;
          if (net.role === 'guest' && !net.started && State.screen === 'lobby') {
            var hostFound = false;
            try {
              var st = net.channel.presenceState();
              for (var k in st) for (var j = 0; j < st[k].length; j++) if (st[k][j].id !== net.myId && st[k][j].role === 'host') hostFound = true;
            } catch (e) {}
            if (hostFound) lobbyMsg('방을 찾았어요! 곧 시작됩니다…');
            else lobbyMsg('방을 찾을 수 없어요. 코드를 확인하거나 친구가 방을 만들었는지 확인해 주세요.');
          }
        }, 2600);
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        lobbyMsg('방 연결에 실패했어요. 코드와 인터넷 연결을 확인해 주세요.');
      }
    });
  }

  function onPresence() {
    if (!net.channel) return;
    var others = [];
    try {
      var st = net.channel.presenceState();
      for (var k in st) {
        for (var j = 0; j < st[k].length; j++) {
          var p = st[k][j];
          if (p && p.id !== net.myId) others.push(p);
        }
      }
    } catch (e) {}
    if (others.length) {
      var prevId = net.peer && net.peer.id;
      net.peer = others[0];
      if (net.role === 'host') {
        if (!net.started) startOnlineMatch();
        else if (State.screen === 'game' && prevId !== net.peer.id) { sendStart(); sendSnapshotNow(); }
      } else if (net.role === 'guest') {
        if (!net.started) send('hello', { id: net.myId, nick: net.nick });
      }
    } else if (net.peer) {
      net.peer = null;
      if (State.screen === 'game' && State.mode === 'online') toast('⚡ 상대와 연결이 끊겼어요… 다시 들어오길 기다리는 중', 'warn', 3200);
    }
  }

  function startOnlineMatch() {
    if (net.role !== 'host' || net.started) return;
    net.started = true;
    var guestNick = (net.peer && net.peer.nick) || '친구';
    State.mode = 'online'; State.localIndex = 0;
    world = MJ.createWorld({ mode: 'host', localIndex: 0, name0: net.nick, name1: guestNick });
    net.remote = null;
    enterGame();
    sendStart();
    sendSnapshotNow();
    toast('🎮 ' + guestNick + ' 님이 입장했어요! 함께 출발!', 'gold', 2400);
    toast('누르면 바로 점프! 길게 누르면 더 멀리 — 번갈아 뛰어요', '', 3800);
  }

  function onHello(p) {
    if (net.role !== 'host') return;
    if (p && p.id && (!net.peer || net.peer.id !== p.id)) {
      net.peer = { id: p.id, nick: p.nick || (net.peer && net.peer.nick) || '친구', role: 'guest' };
    }
    if (!net.started) { startOnlineMatch(); return; }
    if (p && p.nick && world) {
      world.monkeys[1].name = p.nick;
      elP2Name.textContent = p.nick;
    }
    sendStart();
    sendSnapshotNow();
  }

  function onStart(p) {
    if (net.role !== 'guest') return;
    if (State.screen === 'game') return;
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    net.started = true;
    var hostNick = p.hostNick || (net.peer && net.peer.nick) || '호스트';
    var guestNick = net.nick || p.guestNick || '게스트';
    State.mode = 'online'; State.localIndex = 1;
    world = MJ.createWorld({ mode: 'guest', localIndex: 1, name0: hostNick, name1: guestNick });
    net.remote = null;
    lobbyMsg('');
    enterGame();
    toast('🎮 ' + hostNick + ' 님의 방에 입장! 함께 출발!', 'gold', 2400);
    toast('누르면 바로 점프! 길게 누르면 더 멀리 — 번갈아 뛰어요', '', 3800);
  }

  function onRemoteState(p) {
    if (!world || State.mode !== 'online') return;
    if (p.i === State.localIndex) return;
    if (!net.remote) net.remote = { x: p.x, y: p.y, tx: p.x, ty: p.y, has: false, facing: 1, onGround: 0, hanging: 0, jumpSeq: 0, propelling: false, holdTime: 0 };
    var r = net.remote;
    if (typeof p.x !== 'number' || typeof p.y !== 'number') return;
    if (!r.has || Math.abs(p.x - r.tx) > 420 || Math.abs(p.y - r.ty) > 420) { r.x = p.x; r.y = p.y; }
    r.tx = p.x; r.ty = p.y; r.has = true;
    r.facing = p.f || 1; r.onGround = p.g ? 1 : 0; r.hanging = p.h ? 1 : 0; r.jumpSeq = p.sq || 0;
    // 상대 홀드(추진) 상태 — 턴 판정·"어이!" 동기화
    r.propelling = !!p.p;
    r.holdTime = (p.ht || 0) / 100;
    var rm = world.monkeys[1 - State.localIndex];
    rm.propelling = r.propelling;
    rm.holdTime = r.holdTime;
    if (p.n && net.role === 'host' && p.n !== world.monkeys[1].name) { world.monkeys[1].name = p.n; elP2Name.textContent = p.n; }
    if (p.n && net.role === 'guest' && p.n !== world.monkeys[0].name) { world.monkeys[0].name = p.n; elP1Name.textContent = p.n; }
    r.lastSeen = performance.now();
  }

  function applyRemote(dt) {
    var r = net.remote;
    var rm = world.monkeys[1 - State.localIndex];
    if (!r || !r.has) return;
    var k = 1 - Math.exp(-dt * 20);
    var ox = r.x, oy = r.y;
    r.x += (r.tx - r.x) * k;
    r.y += (r.ty - r.y) * k;
    rm.x = r.x; rm.y = r.y;
    rm.vx = clamp((r.x - ox) / dt, -900, 900);
    rm.vy = clamp((r.y - oy) / dt, -900, 900);
    rm.facing = r.facing || 1;
    rm.onGround = !!r.onGround;
    rm.hanging = !!r.hanging;
    rm.jumpSeq = r.jumpSeq || 0;
    rm.propelling = !!r.propelling;
    rm.holdTime = r.holdTime || 0;
    rm.respawnInvuln = 0;
  }

  function onWorldSnapshot(snap) {
    if (!world || State.mode !== 'online' || net.role !== 'guest') return;
    var wasCleared = world.cleared;
    var prevEp = world.epoch;
    MJ.applySnapshot(world, snap);
    if (world.epoch !== prevEp) updateCamera(0, true);
    if (world.cleared && !wasCleared && State.screen === 'game') showResult();
    if (!world.cleared && State.screen === 'result') {
      elResult.classList.add('hidden');
      elChargeBar.classList.remove('hidden');
      if (isTouch) elTouch.classList.remove('hidden');
      State.screen = 'game'; State.resultShown = false;
      State.lastTime = performance.now();
      updateCamera(0, true);
    }
  }

  function onClaim(p) {
    if (net.role !== 'host' || !world) return;
    if (p.kind === 'banana') {
      var bn = world.bananas[p.id];
      if (bn && !bn.taken) {
        bn.taken = true; world.bananaSet.add(bn.id);
        sendEvt({ type: 'banana', id: bn.id, x: bn.x, y: bn.y, by: p.by });
      }
    } else if (p.kind === 'rescue') {
      world.rescues += 1;
      sendSnapshotNow();
    } else if (p.kind === 'fell' || p.kind === 'respawnReq') {
      tryHostRespawn();
    } else if (p.kind === 'start') {
      if (!world.started) { world.started = true; world.startAt = world.time; sendSnapshotNow(); }
    } else if (p.kind === 'restart') {
      if (State.screen === 'result' || world.cleared) hostRestart();
    }
  }

  function onRemoteEvent(e) {
    if (!world) return;
    var m = world.monkeys[e.idx != null ? e.idx : (1 - State.localIndex)];
    switch (e.type) {
      case 'jump':
        // 상대 점프 → 턴·점프 카운터·홀드 상태 동기화
        if (e.idx != null) { world.lastJumper = e.idx; if (world.monkeys[e.idx]) { world.monkeys[e.idx].propelling = true; world.monkeys[e.idx].holdTime = 0; } }
        if (e.jc != null) world.jumpCount = Math.max(world.jumpCount, e.jc);
        if (net.remote && e.idx != null && e.idx !== State.localIndex) net.remote.propelling = true;
        Audio.jump(e.mult || 1);
        spawnJumpDust(m, e);
        break;
      case 'holdEnd':
        if (e.idx != null && world.monkeys[e.idx]) { world.monkeys[e.idx].propelling = false; world.monkeys[e.idx].lastHold = e.hold || 0; }
        if (net.remote && e.idx != null && e.idx !== State.localIndex) net.remote.propelling = false;
        break;
      case 'eoi':
        if (e.idx != null) showEoi(e.idx);
        break;
      case 'hang': Audio.hang(); break;
      case 'banana':
        if (e.by === State.localIndex) break;
        Audio.banana();
        if (e.x != null) { spawnBurst(e.x, e.y, 10, '#ffe14d'); addFloatText(e.x, e.y - 18, '+1 🍌', '#ffe14d'); }
        break;
      case 'rescue':
        Audio.rescue();
        spawnBurst(m.x, m.y - 10, 24, '#ff9ad2');
        addFloatText(m.x, m.y - 64, '🎉 구출!', '#ffd84d');
        break;
      case 'checkpoint':
        Audio.checkpoint();
        var cp = LEVEL.checkpoints[e.index];
        if (cp) { toast('🚩 ' + cp.name + ' 통과!', 'gold', 1700); spawnBurst(cp.x, cp.y - 60, 18, '#ffe14d'); }
        break;
      case 'respawn':
        Audio.respawn(); State.camShake = 10;
        resetTrails();
        toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
        break;
      case 'reset':
        resetTrails();
        toast('🔁 다시 도전!', 'gold', 1400);
        break;
      case 'clear':
        break;
    }
  }

  /* ======================================================================
   *  입력 — 원버튼 차지 (Space/↑/W · 마우스 · 터치 꾹 누르기 → 손 떼면 점프)
   * ==================================================================== */
  function requestCheckpointReturn() {
    if (!world || State.screen !== 'game') return;
    if (State.mode === 'online') {
      if (net.role === 'host') tryHostRespawn();
      else sendClaim({ kind: 'respawnReq' });
    } else tryPracticeRespawn();
  }

  window.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' && State.screen !== 'game') {
      if (e.code === 'Enter') {
        if (State.screen === 'lobby') {
          var active = document.activeElement;
          if (active === elNick) { if (elJoinCode.value.trim()) joinRoom(); }
          else if (active === elJoinCode) joinRoom();
        }
      }
      return;
    }
    if (State.screen !== 'game') {
      if (e.code === 'Enter' && State.screen === 'result') { doRetry(); }
      return;
    }
    switch (e.code) {
      case 'Space': case 'ArrowUp': case 'KeyW':
        if (!State.keyHold) State.pressLatch = true;
        State.keyHold = true;
        e.preventDefault(); break;
      case 'KeyR': if (!e.repeat) requestCheckpointReturn(); break;
      case 'KeyM': if (!e.repeat) toggleMute(); break;
      case 'ArrowLeft': case 'ArrowRight': case 'KeyA': case 'KeyD':
        e.preventDefault(); break; // 방향 이동 제거됨
    }
  });
  window.addEventListener('keyup', function (e) {
    switch (e.code) {
      case 'Space': case 'ArrowUp': case 'KeyW':
        State.keyHold = false; break;
    }
  });
  window.addEventListener('blur', function () {
    State.keyHold = false; State.pointerHold = false; State.btnHold = false; State.pressLatch = false; State.pointerId = null;
  });

  // 캔버스(화면 아무 곳) 누르기 = 즉시 점프, 누르고 있으면 홀드 추진
  canvas.addEventListener('pointerdown', function (e) {
    if (State.screen !== 'game') return;
    if (e.button != null && e.button !== 0) return;
    State.pointerId = e.pointerId;
    if (!State.pointerHold) State.pressLatch = true;
    State.pointerHold = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  function releasePointer(e) {
    if (State.pointerId != null && e && e.pointerId != null && e.pointerId !== State.pointerId) return;
    State.pointerId = null;
    State.pointerHold = false;
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  window.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // 모바일 점프 버튼 (누르면 바로 점프·홀드 추진)
  (function bindJumpButton(btn) {
    if (!btn) return;
    var activeId = null;
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (State.screen !== 'game') return;
      if (activeId !== null) return;
      activeId = e.pointerId;
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      btn.classList.add('active');
      State.pressLatch = true;
      State.btnHold = true;
    });
    function release(e) {
      if (activeId === null || (e && e.pointerId != null && e.pointerId !== activeId)) return;
      activeId = null;
      btn.classList.remove('active');
      State.btnHold = false;
    }
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
  })($('btn-jump'));

  document.addEventListener('touchmove', function (e) {
    if (State.screen === 'game') e.preventDefault();
  }, { passive: false });

  function toggleMute() {
    Audio.init();
    Audio.muted = !Audio.muted;
    elBtnMute.textContent = Audio.muted ? '🔇' : '🔊';
    try { localStorage.setItem('mj_muted', Audio.muted ? '1' : '0'); } catch (e) {}
  }
  function updateMuteIcon() { elBtnMute.textContent = Audio.muted ? '🔇' : '🔊'; }

  /* ======================================================================
   *  버튼 바인딩
   * ==================================================================== */
  $('btn-practice').addEventListener('click', startPractice);
  $('btn-create').addEventListener('click', createRoom);
  $('btn-join').addEventListener('click', function () { joinRoom(); });
  elJoinCode.addEventListener('input', function () { elJoinCode.value = elJoinCode.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); });
  $('btn-cancel-wait').addEventListener('click', goHome);
  elCopy.addEventListener('click', function () {
    var txt = elInviteLink.value;
    function done() { elCopy.textContent = '복사됨!'; toast('🔗 초대 링크를 복사했어요!', 'gold', 1500); setTimeout(function () { elCopy.textContent = '복사'; }, 1600); }
    function fail() { try { elInviteLink.select(); document.execCommand('copy'); done(); } catch (e) { toast('링크를 길게 눌러 복사해 주세요', 'warn', 2000); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, fail);
    } else fail();
  });
  elInviteLink.addEventListener('focus', function () { try { elInviteLink.select(); } catch (e) {} });
  $('btn-mute').addEventListener('click', toggleMute);
  $('btn-leave').addEventListener('click', function () { Audio.click(); goHome(); });
  $('btn-retry').addEventListener('click', doRetry);
  $('btn-home').addEventListener('click', function () { Audio.click(); goHome(); });

  /* ======================================================================
   *  메인 루프
   * ==================================================================== */
  function gameTick(dt) {
    if (!world) return;
    if (State.mode === 'online') applyRemote(dt);
    State.holdHeld = State.keyHold || State.pointerHold || State.btnHold;
    var local = State.localIndex;
    var inputs = [{}, {}];
    // 누르는 순간(짧은 탭 포함)을 놓치지 않게 pressLatch를 1스텝만 합쳐서 전달
    inputs[local] = { hold: State.holdHeld || State.pressLatch };
    State.pressLatch = false;
    MJ.step(world, dt, inputs);
    handleEvents();
    updateTrails(dt);

    // 홀드 추진 중 불꽃 파티클 (안쪽 원숭이 모두)
    for (var mi = 0; mi < 2; mi++) {
      var mm = world.monkeys[mi];
      if (mm.propelling && Math.random() < 0.6) {
        spawnParticle(mm.x - 4 + (Math.random() - 0.5) * 14, mm.y + 12 + Math.random() * 6, -70 - Math.random() * 90, 70 + Math.random() * 90, 0.25, 'rgba(255,226,120,0.9)', 2.5, -140, 'square');
      }
    }
    // "어이!!" 말풍선 수명 감소
    for (var bi = State.eoiBubbles.length - 1; bi >= 0; bi--) {
      State.eoiBubbles[bi].life -= dt;
      if (State.eoiBubbles[bi].life <= 0) State.eoiBubbles.splice(bi, 1);
    }

    if (State.mode === 'online' && net.channel) {
      net.sendAcc += dt;
      if (net.sendAcc >= 0.05) { net.sendAcc = 0; sendLocalState(); }
      if (net.role === 'host') {
        net.snapAcc += dt;
        if (net.snapAcc >= 0.1) { net.snapAcc = 0; sendSnapshotNow(); }
      }
    }
    updateCamera(dt, false);
    State.camShake *= Math.exp(-dt * 7);
    updateParticles(dt);
  }

  function render(now) {
    var t = now / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#071a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!world) {
      lobbyCam.x = (t * 42) % Math.max(1, LEVEL.width - view.w);
      lobbyCam.y = 150;
      drawScene(lobbyCam, t, true);
      return;
    }
    var sh = State.camShake;
    var cx = cam.x + (sh > 0.15 ? (Math.random() - 0.5) * sh : 0);
    var cy = cam.y + (sh > 0.15 ? (Math.random() - 0.5) * sh : 0);
    drawScene({ x: cx, y: cy }, t, false);
  }

  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0, (now - State.lastTime) / 1000));
    State.lastTime = now;
    if (State.screen === 'game' && world) {
      State.acc += dt;
      var steps = 0;
      while (State.acc >= CFG.STEP && steps < 5) {
        gameTick(CFG.STEP);
        State.acc -= CFG.STEP;
        steps++;
        if (State.screen !== 'game') break;
      }
      if (steps >= 5) State.acc = 0;
      updateHud();
      if (State.screen === 'result') { updateParticles(dt); }
    } else if (State.screen === 'result' && world) {
      State.acc += dt;
      var s2 = 0;
      while (State.acc >= CFG.STEP && s2 < 3) { State.acc -= CFG.STEP; s2++; updateParticles(CFG.STEP); }
      updateCamera(dt, false);
    } else if (State.acc !== 0) State.acc = 0;
    render(now);
  }

  /* ======================================================================
   *  부팅
   * ==================================================================== */
  function boot() {
    fitCanvas();
    buildSprites();
    initEoiAudio();
    try {
      var savedNick = localStorage.getItem('mj_nick');
      if (savedNick) elNick.value = savedNick;
      if (localStorage.getItem('mj_muted') === '1') Audio.muted = true;
      updateMuteIcon();
    } catch (e) {}
    try {
      var q = new URLSearchParams(location.search);
      var room = (q.get('room') || '').trim().toUpperCase();
      if (/^[A-Z0-9]{4}$/.test(room)) {
        elJoinCode.value = room;
        lobbyMsg('초대 코드 ' + room + ' — 닉네임을 입력하고 [참가]를 누르세요!');
        elJoinCode.scrollIntoView({ block: 'center' });
      }
    } catch (e) {}
    if (!isTouch) elTouch.classList.add('hidden');
    window.addEventListener('pointerdown', function once() { Audio.init(); window.removeEventListener('pointerdown', once); }, { once: true });
    window.addEventListener('keydown', function once() { Audio.init(); window.removeEventListener('keydown', once); }, { once: true });
    State.lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  // 디버그/테스트 훅 (헤드리스 검증용)
  window.__MJ = {
    State: State,
    get world() { return world; },
    get net() { return net; },
    get cam() { return cam; },
    get view() { return view; },
    get audio() { return Audio; },
    get eoiAudio() { return eoiAudio; },
    get eoiAudioReady() { return eoiAudioReady; },
    startPractice: startPractice,
    goHome: goHome,
    showResult: showResult,
    showEoi: showEoi,
    createRoom: createRoom,
    joinRoom: joinRoom,
    sendClaim: sendClaim,
    MJ: MJ
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
