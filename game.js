/* =========================================================================
 *  🐒 몽키 점프 — 게임 클라이언트 (렌더링 · UI · 사운드 · 입력 · 온라인)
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

  /* ======================================================================
   *  DOM 레퍼런스
   * ==================================================================== */
  var canvas = $('game');
  var ctx = canvas.getContext('2d');
  var elLobby = $('lobby'), elWaiting = $('waiting'), elResult = $('result'), elHud = $('hud'), elTouch = $('touch');
  var elToasts = $('toasts');
  var elNick = $('nickname'), elJoinCode = $('join-code'), elLobbyMsg = $('lobby-msg');
  var elRoomCode = $('room-code'), elInviteLink = $('invite-link'), elCopy = $('btn-copy');
  var elP1Name = $('hud-p1-name'), elP2Name = $('hud-p2-name'), elP1Boost = $('hud-p1-boost'), elP2Boost = $('hud-p2-boost');
  var elCp = $('hud-cp'), elTime = $('hud-time'), elBananas = $('hud-bananas'), elBananasTotal = $('hud-bananas-total'), elRescues = $('hud-rescues');
  var elRopePct = $('hud-rope-pct'), elRopeFill = $('hud-rope-fill');
  var elBtnMute = $('btn-mute');

  /* ======================================================================
   *  사운드 (Web Audio API)
   * ==================================================================== */
  var Audio = {
    ctx: null,
    muted: false,
    master: null,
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
      this.tone(340 * m, 0.13, 'square', 0.06, 620 * m);
      this.tone(680 * m, 0.08, 'triangle', 0.04, 900 * m, 0.04);
    },
    jumpHang: function () {
      this.tone(300, 0.16, 'sawtooth', 0.06, 820);
      this.tone(900, 0.22, 'triangle', 0.06, 1500, 0.12);
    },
    sling: function () {
      this.tone(220, 0.14, 'sawtooth', 0.08, 980);
      this.tone(980, 0.26, 'sine', 0.09, 320, 0.1);
      this.tone(1500, 0.12, 'triangle', 0.05, 600, 0.12);
    },
    banana: function () {
      this.tone(880, 0.09, 'sine', 0.1, 1180);
      this.tone(1320, 0.12, 'sine', 0.09, 1560, 0.07);
    },
    rescue: function () {
      var s = [523, 659, 784, 1047];
      for (var i = 0; i < s.length; i++) this.tone(s[i], 0.16, 'triangle', 0.1, s[i] * 1.02, i * 0.09);
    },
    checkpoint: function () {
      this.tone(659, 0.12, 'triangle', 0.09, 880);
      this.tone(880, 0.2, 'triangle', 0.1, 1100, 0.1);
    },
    clear: function () {
      var s = [523, 659, 784, 1047, 1319, 1568];
      for (var i = 0; i < s.length; i++) this.tone(s[i], 0.24, 'triangle', 0.11, s[i] * 1.01, i * 0.11);
      this.tone(262, 0.5, 'sine', 0.06, 300, 0.45);
    },
    respawn: function () { this.tone(520, 0.3, 'sawtooth', 0.06, 160); },
    hang: function () { this.tone(420, 0.16, 'sine', 0.08, 240); },
    land: function (hard) { this.tone(hard ? 95 : 130, 0.07, 'sine', hard ? 0.14 : 0.06, 60); }
  };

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
    jumpQueued: false,
    keys: { left: false, right: false },
    touch: { left: false, right: false },
    camShake: 0,
    lastTime: 0,
    acc: 0,
    resultShown: false
  };
  var particles = [];
  var floatTexts = [];
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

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
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * 6.283;
      spawnParticle(x, y, Math.cos(a) * 230, Math.sin(a) * 230, 0.35, color, 4, 0, 'circle');
    }
  }
  function spawnDust(x, y, n) {
    for (var i = 0; i < n; i++) {
      spawnParticle(x + (Math.random() - 0.5) * 18, y, (Math.random() - 0.5) * 140, -20 - Math.random() * 70, 0.35 + Math.random() * 0.25, 'rgba(255,255,255,0.75)', 2.5 + Math.random() * 3, 120, 'circle');
    }
  }
  function spawnJumpDust(m, e) {
    spawnDust(m.x, m.y + m.halfH, e && e.sling ? 12 : 5);
    if (e && e.sling) spawnRing(m.x, m.y, 'rgba(255,225,77,0.9)');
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
      spawnParticle(cx, cam.y - 20 + Math.random() * 80, (Math.random() - 0.5) * 120, 60 + Math.random() * 180, 1.6 + Math.random() * 1.2, cols[i % cols.length], 3 + Math.random() * 4, 160, 'rect');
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
    var ty = clamp(fy - 300 + (hanging ? 150 : 0), -140, 380);
    if (snap) { cam.x = tx; cam.y = ty; return; }
    var k = 1 - Math.exp(-dt * 7);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  /* ======================================================================
   *  렌더링 — 배경과 월드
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

  function drawScene(c, t, backdropOnly) {
    setWorldTransform(c.x, c.y);
    // 하늘
    var g = ctx;
    var grd = g.createLinearGradient(0, c.y - 100, 0, c.y + view.h);
    grd.addColorStop(0, '#3fa9e8');
    grd.addColorStop(0.42, '#8fd9ef');
    grd.addColorStop(0.78, '#d3f3d8');
    grd.addColorStop(1, '#f0fbcb');
    g.fillStyle = grd;
    g.fillRect(c.x - 20, c.y - 20, view.w + 40, view.h + 40);

    // 해 (화면 고정 느낌)
    setParallaxX(0.03, c);
    var sx = c.x * 0.03 + view.w * 0.78, sy = c.y + 90;
    var glow = g.createRadialGradient(sx, sy, 10, sx, sy, 200);
    glow.addColorStop(0, 'rgba(255,249,196,0.95)');
    glow.addColorStop(0.25, 'rgba(255,236,150,0.5)');
    glow.addColorStop(1, 'rgba(255,236,150,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(sx, sy, 200, 0, 6.283); g.fill();
    g.fillStyle = '#fff6c4'; g.beginPath(); g.arc(sx, sy, 44, 0, 6.283); g.fill();

    // 구름
    setParallaxX(0.12, c);
    var x0 = c.x * 0.12, x1 = x0 + view.w;
    var i0 = Math.floor(x0 / 380) - 1, i1 = Math.ceil(x1 / 380) + 1, i;
    g.fillStyle = 'rgba(255,255,255,0.82)';
    for (i = i0; i <= i1; i++) {
      var cx = i * 380 + hash(i * 3.7) * 220;
      var cy = 34 + hash(i * 1.3 + 9) * 150;
      var sc = 0.7 + hash(i + 4) * 0.7;
      g.beginPath();
      g.ellipse(cx, cy, 46 * sc, 17 * sc, 0, 0, 6.283);
      g.ellipse(cx - 30 * sc, cy + 6 * sc, 30 * sc, 12 * sc, 0, 0, 6.283);
      g.ellipse(cx + 34 * sc, cy + 5 * sc, 34 * sc, 13 * sc, 0, 0, 6.283);
      g.fill();
    }

    // 먼 산
    setParallaxX(0.2, c);
    var bottom = c.y + view.h + 30;
    var hx0 = c.x * 0.2, hx1 = hx0 + view.w;
    var hi0 = Math.floor(hx0 / 300) - 1, hi1 = Math.ceil(hx1 / 300) + 1;
    g.fillStyle = '#8ac99a';
    g.beginPath();
    g.moveTo(hx0 - 300, bottom);
    for (i = hi0; i <= hi1; i++) {
      var px = i * 300, ph = 150 + hash(i * 2.1) * 150;
      g.lineTo(px, bottom - 70);
      g.quadraticCurveTo(px + 150, bottom - 80 - ph * 1.14, px + 300, bottom - 70);
    }
    g.lineTo(hx0 + view.w + 300, bottom);
    g.closePath(); g.fill();
    g.fillStyle = '#a6dcb0';
    g.beginPath();
    g.moveTo(hx0 - 300, bottom);
    for (i = hi0; i <= hi1; i++) {
      var px2 = i * 300 + 150, ph2 = 100 + hash(i * 5.3 + 2) * 110;
      g.lineTo(px2, bottom - 50);
      g.quadraticCurveTo(px2 + 120, bottom - 60 - ph2 * 1.1, px2 + 240, bottom - 50);
    }
    g.lineTo(hx0 + view.w + 300, bottom);
    g.closePath(); g.fill();

    // 먼 정글 숲
    drawTreeLayer(c, 0.34, 170, 250, { trunk: '#4c8a62', canopy: '#4f9c6c', high: '#66b681' }, 3.3, bottom);
    // 중간 정글
    drawTreeLayer(c, 0.58, 280, 330, { trunk: '#2f6b4a', canopy: '#2f7a53', high: '#409768' }, 7.9, bottom);

    if (backdropOnly) return;

    // ── 월드 레이어 ──
    setWorldTransform(c.x, c.y);
    var p, k;
    for (k = 0; k < LEVEL.platforms.length; k++) {
      p = LEVEL.platforms[k];
      if (p.x + p.w < c.x - 120 || p.x > c.x + view.w + 120) continue;
      drawPlatform(p, t);
    }
    // 출발 표지판
    if (c.x < 400) drawStartSign(60, 520, t);
    // 체크포인트 깃발
    for (k = 1; k < LEVEL.checkpoints.length; k++) {
      var cp = LEVEL.checkpoints[k];
      if (cp.x < c.x - 120 || cp.x > c.x + view.w + 120) continue;
      drawFlag(cp, k, world ? world.checkpoint >= k : false, t);
    }
    // 골인 아치
    if (LEVEL.goal.x > c.x - 300 && LEVEL.goal.x < c.x + view.w + 300) drawGoal(t);
    // 바나나
    for (k = 0; k < world.bananas.length; k++) {
      var bn = world.bananas[k];
      if (bn.taken) continue;
      if (bn.x < c.x - 60 || bn.x > c.x + view.w + 60) continue;
      drawBanana(bn.x, bn.y, t, bn.id);
    }
    // 줄
    drawRope(t);
    // 원숭이
    for (k = 0; k < 2; k++) drawMonkey(world.monkeys[k], t);
    // 파티클
    drawParticles();
    // 부스트 칩
    for (k = 0; k < 2; k++) drawBoostChip(world.monkeys[k], t);
    // 플로팅 텍스트
    drawFloatTexts();
  }

  function drawTreeLayer(c, par, spacing, baseH, colors, seed, bottom) {
    setParallaxX(par, c);
    var g = ctx;
    var x0 = c.x * par, x1 = x0 + view.w;
    var i0 = Math.floor(x0 / spacing) - 1, i1 = Math.ceil(x1 / spacing) + 1;
    for (var i = i0; i <= i1; i++) {
      var x = i * spacing + hash(i * 3.1 + seed) * spacing * 0.5;
      var h = baseH * (0.72 + hash(i * 1.7 + seed) * 0.5);
      var w = h * 0.36;
      g.fillStyle = colors.trunk;
      g.beginPath();
      g.moveTo(x - w * 0.2, bottom); g.lineTo(x - w * 0.1, bottom - h * 0.66);
      g.lineTo(x + w * 0.1, bottom - h * 0.66); g.lineTo(x + w * 0.2, bottom);
      g.closePath(); g.fill();
      g.fillStyle = colors.canopy;
      g.beginPath();
      g.arc(x, bottom - h * 0.80, w * 0.72, 0, 6.283);
      g.arc(x - w * 0.55, bottom - h * 0.66, w * 0.52, 0, 6.283);
      g.arc(x + w * 0.58, bottom - h * 0.67, w * 0.55, 0, 6.283);
      g.fill();
      g.fillStyle = colors.high;
      g.beginPath();
      g.arc(x - w * 0.16, bottom - h * 0.88, w * 0.42, 0, 6.283);
      g.arc(x + w * 0.28, bottom - h * 0.79, w * 0.30, 0, 6.283);
      g.fill();
    }
  }

  function drawPlatform(p, t) {
    var g = ctx, i, bx, bh;
    if (p.kind === 'ground') {
      var depth = Math.min(p.h, 320);
      var grd = g.createLinearGradient(0, p.y, 0, p.y + depth);
      grd.addColorStop(0, '#8a5a35'); grd.addColorStop(1, '#4a2c16');
      g.fillStyle = grd;
      rr(g, p.x, p.y + 8, p.w, p.h - 8, 16); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.14)';
      for (i = 0; i < p.w / 44; i++) {
        var dx = p.x + 18 + i * 44 + hash(p.id * 17 + i) * 22;
        var dy = p.y + 40 + hash(p.id * 31 + i) * Math.min(depth - 60, 180);
        g.beginPath(); g.arc(dx, dy, 2.5 + hash(i + p.id) * 3.5, 0, 6.283); g.fill();
      }
      g.fillStyle = '#2e9950';
      rr(g, p.x - 3, p.y - 2, p.w + 6, 22, 11); g.fill();
      g.fillStyle = '#59d06c';
      rr(g, p.x - 3, p.y - 5, p.w + 6, 13, 6.5); g.fill();
      g.fillStyle = '#86ea8c';
      for (i = 0; i < p.w / 26; i++) {
        bx = p.x + 8 + i * 26 + hash(p.id * 13 + i) * 12;
        bh = 6 + hash(p.id * 7 + i) * 8;
        g.beginPath(); g.moveTo(bx, p.y - 3); g.quadraticCurveTo(bx + 3, p.y - 3 - bh, bx + 7, p.y - 3); g.closePath(); g.fill();
      }
      // 늘어진 덩굴
      g.strokeStyle = '#2f8f4a'; g.lineWidth = 3; g.lineCap = 'round';
      for (i = 0; i < p.w / 140; i++) {
        var vx = p.x + 60 + i * 140 + hash(p.id * 29 + i) * 70;
        var vl = 22 + hash(p.id * 3 + i) * 34 + Math.sin(t * 1.5 + i + p.id) * 2;
        var sw = Math.sin(t * 1.2 + i + p.id) * 4;
        g.beginPath(); g.moveTo(vx, p.y + 20); g.quadraticCurveTo(vx + 6, p.y + 20 + vl * 0.6, vx + sw, p.y + 20 + vl); g.stroke();
        g.fillStyle = '#41b15e'; g.beginPath(); g.ellipse(vx + sw, p.y + 20 + vl, 5.5, 3, 0.4, 0, 6.283); g.fill();
      }
    } else if (p.kind === 'stone') {
      g.fillStyle = '#5c6a60';
      rr(g, p.x - 2, p.y + 4, p.w + 4, p.h - 4, 11); g.fill();
      g.fillStyle = '#7f8e82';
      rr(g, p.x, p.y, p.w, p.h - 4, 9); g.fill();
      g.fillStyle = '#3f9f58';
      rr(g, p.x - 2, p.y - 3, p.w + 4, 10, 5); g.fill();
      g.fillStyle = '#6fd67c';
      rr(g, p.x + 2, p.y - 4, p.w - 4, 5, 2.5); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.15)';
      for (i = 0; i < p.w / 30; i++) {
        g.beginPath(); g.arc(p.x + 12 + i * 30 + hash(i + p.id) * 10, p.y + 12 + hash(i * 3 + p.id) * 8, 2 + hash(i) * 2, 0, 6.283); g.fill();
      }
    } else if (p.kind === 'log') {
      var lg = g.createLinearGradient(0, p.y, 0, p.y + p.h);
      lg.addColorStop(0, '#a8713c'); lg.addColorStop(0.5, '#7d4d24'); lg.addColorStop(1, '#5b3517');
      g.fillStyle = lg;
      rr(g, p.x, p.y, p.w, p.h, 13); g.fill();
      g.strokeStyle = '#4a2a10'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = '#c89660';
      g.beginPath(); g.ellipse(p.x + 14, p.y + p.h / 2, 6, p.h / 2 - 1, 0, 0, 6.283); g.fill();
      g.beginPath(); g.ellipse(p.x + p.w - 14, p.y + p.h / 2, 6, p.h / 2 - 1, 0, 0, 6.283); g.fill();
      g.strokeStyle = '#8a5a2f'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(p.x + 14, p.y + p.h / 2, 2.5, p.h / 4, 0, 0, 6.283); g.stroke();
      g.beginPath(); g.ellipse(p.x + p.w - 14, p.y + p.h / 2, 2.5, p.h / 4, 0, 0, 6.283); g.stroke();
      g.fillStyle = '#4fae5a';
      g.beginPath(); g.ellipse(p.x + p.w * 0.42, p.y + 3, 16, 5, 0, 0, 6.283); g.fill();
      g.beginPath(); g.ellipse(p.x + p.w * 0.7, p.y + 4, 11, 4, 0, 0, 6.283); g.fill();
      g.fillStyle = '#ffd84d';
      g.font = 'bold 11px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('↔', p.x + p.w / 2, p.y - 12);
    } else if (p.kind === 'lift') {
      // 위로 이어진 덩굴
      g.strokeStyle = '#3a8a4f'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(p.x + 14, p.y); g.lineTo(p.x + 14, p.y - 90); g.stroke();
      g.beginPath(); g.moveTo(p.x + p.w - 14, p.y); g.lineTo(p.x + p.w - 14, p.y - 90); g.stroke();
      var lg2 = g.createLinearGradient(0, p.y, 0, p.y + p.h);
      lg2.addColorStop(0, '#6bd47a'); lg2.addColorStop(1, '#2d8a48');
      g.fillStyle = lg2;
      rr(g, p.x, p.y, p.w, p.h, 10); g.fill();
      g.strokeStyle = '#1f6a35'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = '#fff';
      g.font = 'bold 13px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#eafff0';
      g.fillText('↕', p.x + p.w / 2, p.y + p.h / 2 + 1);
    }
  }

  function drawStartSign(x, y, t) {
    var g = ctx;
    g.fillStyle = '#8a5a2f';
    rr(g, x - 4, y - 56, 8, 56, 3); g.fill();
    g.fillStyle = '#d9b072';
    rr(g, x - 36, y - 84, 72, 32, 8); g.fill();
    g.strokeStyle = '#8a5a2f'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = '#5a3410'; g.font = '900 16px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('START', x, y - 67);
  }

  function drawFlag(cp, idx, active, t) {
    var g = ctx;
    var x = cp.x, y = cp.y;
    g.strokeStyle = '#cdb579'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 86); g.stroke();
    g.fillStyle = active ? '#ffd84d' : '#cfe4d6';
    g.beginPath(); g.arc(x, y - 88, 5.5, 0, 6.283); g.fill();
    var wave = Math.sin(t * 4 + idx) * 4;
    g.beginPath();
    g.moveTo(x, y - 84);
    g.quadraticCurveTo(x + 22, y - 84 + wave, x + 46, y - 72 + wave);
    g.quadraticCurveTo(x + 24, y - 62 + wave * 0.5, x, y - 54);
    g.closePath();
    g.fillStyle = active ? '#ffd84d' : 'rgba(255,255,255,0.5)';
    g.fill();
    g.strokeStyle = active ? '#b8860b' : 'rgba(0,0,0,0.18)'; g.lineWidth = 2; g.stroke();
    g.font = 'bold 13px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.fillStyle = active ? '#fff3b0' : 'rgba(255,255,255,0.72)';
    g.strokeText(idx + '번 깃발', x + 8, y - 98);
    g.fillText(idx + '번 깃발', x + 8, y - 98);
  }

  function drawGoal(t) {
    var g = ctx;
    var gx = LEVEL.goal.x, gy = LEVEL.goal.y;
    g.fillStyle = '#8a5a2f';
    rr(g, gx - 78, gy - 150, 16, 150, 5); g.fill();
    rr(g, gx + 62, gy - 150, 16, 150, 5); g.fill();
    g.fillStyle = '#a8713c';
    rr(g, gx - 90, gy - 168, 180, 22, 11); g.fill();
    g.fillStyle = '#ffd84d';
    rr(g, gx - 56, gy - 152, 112, 42, 12); g.fill();
    g.strokeStyle = '#b07d0a'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#5a3a00'; g.font = '900 24px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('골인', gx, gy - 130);
    // 반짝이
    for (var i = 0; i < 6; i++) {
      var a = t * 1.5 + i * 1.047;
      var sx = gx + Math.cos(a) * 86, sy = gy - 105 + Math.sin(a * 2) * 40;
      g.fillStyle = 'rgba(255, 240, 150,' + (0.45 + 0.35 * Math.sin(a * 3)) + ')';
      g.beginPath(); g.arc(sx, sy, 4, 0, 6.283); g.fill();
    }
  }

  function drawBanana(x, y, t, id) {
    var g = ctx;
    var bob = Math.sin(t * 3 + id * 0.9) * 4;
    g.save();
    g.translate(x, y + bob);
    g.rotate(Math.sin(t * 2 + id) * 0.25);
    g.shadowColor = 'rgba(255, 225, 77, 0.6)'; g.shadowBlur = 12;
    g.fillStyle = '#ffe14d';
    g.beginPath();
    g.moveTo(-13, 3);
    g.quadraticCurveTo(-13, -15, 9, -13);
    g.quadraticCurveTo(16, -12, 16, -6);
    g.quadraticCurveTo(3, -8, -3, 4);
    g.closePath();
    g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = '#c79a12'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#7a5210'; g.beginPath(); g.arc(15, -9, 2.3, 0, 6.283); g.fill();
    g.restore();
  }

  function ropeHand(m, other) {
    var d = other && other.x >= m.x ? 1 : -1;
    return { x: m.x + d * 12, y: m.y - 3 };
  }

  function drawRope(t) {
    var g = ctx;
    var a = world.monkeys[0], b = world.monkeys[1];
    var pa = ropeHand(a, b), pb = ropeHand(b, a);
    var dx = pb.x - pa.x, dy = pb.y - pa.y;
    var d = Math.hypot(dx, dy) || 1;
    var REST = CFG.ROPE_REST;
    if (d <= REST) {
      // 여유 → 아래로 처지는 포물선
      var sag = (REST - d) * 0.35 + 12;
      var mx = (pa.x + pb.x) / 2 + Math.sin(t * 2) * 2, my = (pa.y + pb.y) / 2 + sag;
      g.lineCap = 'round';
      g.strokeStyle = '#1f6f43'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(pa.x, pa.y); g.quadraticCurveTo(mx, my, pb.x, pb.y); g.stroke();
      g.strokeStyle = '#3fae66'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(pa.x, pa.y); g.quadraticCurveTo(mx, my, pb.x, pb.y); g.stroke();
      // 잎사귀
      g.fillStyle = '#57c874';
      for (var i = 1; i <= 3; i++) {
        var u = i / 4;
        var lx = (1 - u) * (1 - u) * pa.x + 2 * (1 - u) * u * mx + u * u * pb.x;
        var ly = (1 - u) * (1 - u) * pa.y + 2 * (1 - u) * u * my + u * u * pb.y;
        g.beginPath(); g.ellipse(lx, ly + 3 + (i % 2) * 3, 5, 2.6, (i % 2 ? 0.6 : -0.5), 0, 6.283); g.fill();
      }
    } else {
      // 팽팽 → 직선 + 색 변화(초록→노랑→빨강)
      var ratio = (d - REST) / REST;                 // 0 ~ 1.17
      var k = clamp(ratio / 1.0, 0, 1);
      var c0 = k < 0.35 ? [60, 175, 95] : (k < 0.7 ? [245, 200, 50] : [240, 90, 45]);
      var c1 = k < 0.35 ? [240, 205, 60] : (k < 0.7 ? [255, 140, 40] : [225, 40, 40]);
      var tt = k < 0.35 ? k / 0.35 : (k < 0.7 ? (k - 0.35) / 0.35 : (k - 0.7) / 0.3);
      var col = 'rgb(' + Math.round(lerp(c0[0], c1[0], tt)) + ',' + Math.round(lerp(c0[1], c1[1], tt)) + ',' + Math.round(lerp(c0[2], c1[2], tt)) + ')';
      var vib = k > 0.55 ? Math.sin(t * 70) * (k - 0.55) * 14 : 0;
      var nx = -dy / d, ny = dx / d;
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 8 + k * 3;
      g.beginPath(); g.moveTo(pa.x, pa.y);
      g.quadraticCurveTo((pa.x + pb.x) / 2 + nx * vib, (pa.y + pb.y) / 2 + ny * vib, pb.x, pb.y);
      g.stroke();
      g.strokeStyle = col; g.lineWidth = 5.5 + k * 3;
      g.beginPath(); g.moveTo(pa.x, pa.y);
      g.quadraticCurveTo((pa.x + pb.x) / 2 + nx * vib, (pa.y + pb.y) / 2 + ny * vib, pb.x, pb.y);
      g.stroke();
      if (k > 0.7) {
        g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(pa.x, pa.y);
        g.quadraticCurveTo((pa.x + pb.x) / 2 + nx * (vib + 2), (pa.y + pb.y) / 2 + ny * (vib + 2), pb.x, pb.y);
        g.stroke();
      }
    }
  }

  var COLORS = [
    { body: '#ff8c42', dark: '#c85a16', light: '#ffe3c6', belly: '#ffd2a6' },
    { body: '#2fd6d3', dark: '#128f8d', light: '#d9fffb', belly: '#b6f5f0' }
  ];

  function drawMonkey(m, t) {
    var g = ctx;
    var col = COLORS[m.idx];
    var dir = m.facing >= 0 ? 1 : -1;
    var speed = Math.abs(m.vx);
    var runBob = m.onGround ? Math.abs(Math.sin(t * 14 + m.idx * 2)) * (speed > 40 ? 2.2 : 0.6) : 0;
    var x = m.x, y = m.y - runBob;
    var air = !m.onGround && !m.hanging;
    var hang = m.hanging;

    if (m.onGround) {
      g.fillStyle = 'rgba(0,0,0,0.2)';
      g.beginPath(); g.ellipse(m.x, m.y + m.halfH + 2, 17, 5, 0, 0, 6.283); g.fill();
    }
    if (m.respawnInvuln > 0 && Math.floor(t * 20) % 2 === 0) g.globalAlpha = 0.45;

    g.save();
    if (hang) { g.translate(x, y); g.rotate(dir * 0.1 + Math.sin(t * 5) * 0.06); g.translate(-x, -y); }

    // 꼬리
    g.strokeStyle = col.dark; g.lineWidth = 4.5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - dir * 10, y + 8);
    g.quadraticCurveTo(x - dir * 30, y + 8 + Math.sin(t * 6 + m.idx) * 4, x - dir * 24, y - 12);
    g.stroke();

    // 다리
    g.fillStyle = col.dark;
    var legSwing = air ? 3 : Math.sin(t * 14 + m.idx) * (speed > 40 ? 5 : 0);
    g.beginPath(); g.ellipse(x - 6 + legSwing * 0.4, y + 17, 6, 5, 0, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(x + 7 - legSwing * 0.4, y + 17, 6, 5, 0, 0, 6.283); g.fill();

    // 몸통
    g.fillStyle = col.body;
    g.beginPath(); g.ellipse(x, y + 4, 13.5, 14.5, 0, 0, 6.283); g.fill();
    g.fillStyle = col.belly;
    g.beginPath(); g.ellipse(x + dir * 2, y + 6, 8, 9.5, 0, 0, 6.283); g.fill();

    // 팔 (줄 잡는 손은 파트너 쪽)
    var other = world.monkeys[1 - m.idx];
    var toOther = other ? (other.x >= m.x ? 1 : -1) : dir;
    g.strokeStyle = col.body; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x + dir * 4, y - 2);
    if (hang) g.lineTo(x + toOther * 9, y - 17); else g.lineTo(x + toOther * 13, y + 1);
    g.stroke();
    g.beginPath(); g.moveTo(x - dir * 4, y - 2); g.lineTo(x - dir * 13, y + (air ? -6 : 4)); g.stroke();

    // 머리
    g.fillStyle = col.body;
    g.beginPath(); g.arc(x + dir * 1, y - 13, 12.5, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + dir * 1 - 12, y - 17, 5.5, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + dir * 1 + 12, y - 17, 5.5, 0, 6.283); g.fill();
    g.fillStyle = col.light;
    g.beginPath(); g.arc(x + dir * 1 - 12, y - 17, 3, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + dir * 1 + 12, y - 17, 3, 0, 6.283); g.fill();
    // 얼굴
    g.fillStyle = col.light;
    g.beginPath(); g.ellipse(x + dir * 3, y - 10, 9.5, 8, 0, 0, 6.283); g.fill();
    // 눈
    if (hang) {
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(x + dir * 0, y - 12, 4, 0, 6.283); g.fill();
      g.beginPath(); g.arc(x + dir * 7, y - 12, 4, 0, 6.283); g.fill();
      g.fillStyle = '#1b1b1b';
      g.beginPath(); g.arc(x + dir * 0, y - 12, 1.8, 0, 6.283); g.fill();
      g.beginPath(); g.arc(x + dir * 7, y - 12, 1.8, 0, 6.283); g.fill();
    } else {
      g.fillStyle = '#1b1b1b';
      g.beginPath(); g.arc(x + dir * 0, y - 12, 2.2, 0, 6.283); g.fill();
      g.beginPath(); g.arc(x + dir * 7, y - 12, 2.2, 0, 6.283); g.fill();
    }
    // 입
    g.strokeStyle = '#6b3a12'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath();
    if (air || hang) g.arc(x + dir * 3, y - 7, 3.2, 0, Math.PI, false);
    else g.arc(x + dir * 3, y - 7, 3, 0.15 * Math.PI, 0.85 * Math.PI, false);
    g.stroke();
    if (hang) {
      g.fillStyle = '#9be7ff';
      g.beginPath(); g.arc(x - dir * 13, y - 26 + Math.sin(t * 6) * 3, 2.6, 0, 6.283); g.fill();
    }
    g.restore();
    g.globalAlpha = 1;
  }

  function drawBoostChip(m, t) {
    var g = ctx;
    var label, fill, ink;
    if (m.boostState === 'trail') { label = '+10%'; fill = '#b9f7c9'; ink = '#0a5a2b'; }
    else if (m.boostState === 'lead') { label = '-10%'; fill = '#ffc9bd'; ink = '#8a1a0a'; }
    else { label = '100%'; fill = 'rgba(255,255,255,0.9)'; ink = '#345046'; }
    var cx = m.x, cy = m.y - 50 + Math.sin(t * 4 + m.idx) * 2.5;
    var w = 56, h = 23;
    g.font = '800 14px ' + FONT;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = fill;
    rr(g, cx - w / 2, cy - h / 2, w, h, 11.5); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(cx - 5, cy + h / 2 - 1); g.lineTo(cx, cy + h / 2 + 6); g.lineTo(cx + 5, cy + h / 2 - 1); g.closePath(); g.fill();
    g.fillStyle = ink;
    g.fillText(label, cx, cy + 1);
    // 이름표
    g.font = '700 11px ' + FONT;
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.fillStyle = COLORS[m.idx].body;
    var nm = m.idx === 0 ? 'P1' : 'P2';
    g.strokeText(nm, cx, cy - 20); g.fillText(nm, cx, cy - 20);
    if (m.hanging) {
      g.font = '800 13px ' + FONT;
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,0.65)';
      g.fillStyle = '#ffd84d';
      g.strokeText('매달림! 점프로 탈출', cx, cy - 36);
      g.fillText('매달림! 점프로 탈출', cx, cy - 36);
    }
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
      } else if (p.shape === 'rect') {
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot + (p.max - p.life) * 6);
        g.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); g.restore();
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

  /* ======================================================================
   *  HUD
   * ==================================================================== */
  function setBoostChip(el, m) {
    var txt, cls;
    if (m.boostState === 'trail') { txt = '+10%'; cls = 'plus'; }
    else if (m.boostState === 'lead') { txt = '-10%'; cls = 'minus'; }
    else { txt = '100%'; cls = 'even'; }
    if (el.textContent !== txt) el.textContent = txt;
    var want = 'boost ' + cls;
    if (el.className !== want) el.className = want;
  }
  function updateHud() {
    if (!world) return;
    var s = MJ.getStats(world);
    elCp.textContent = s.checkpoint + '/' + s.totalCheckpoints;
    elTime.textContent = fmtTime(s.time);
    elBananas.textContent = s.bananas;
    elRescues.textContent = s.rescues;
    setBoostChip(elP1Boost, world.monkeys[0]);
    setBoostChip(elP2Boost, world.monkeys[1]);
    var pct = world.rope.pct;
    elRopePct.textContent = pct + '%';
    elRopeFill.style.width = pct + '%';
    elRopeFill.style.background = pct < 35 ? '#4ade80' : (pct < 70 ? '#facc15' : '#f87171');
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
    State.acc = 0; State.jumpQueued = false;
    particles.length = 0; floatTexts.length = 0;
    elLobby.classList.add('hidden');
    elWaiting.classList.add('hidden');
    elResult.classList.add('hidden');
    elHud.classList.remove('hidden');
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
    toast('← → 이동 · Space 점프 · R 체크포인트 복귀', '', 3400);
  }

  function goHome() {
    leaveNet();
    world = null; State.mode = null; State.screen = 'lobby';
    elHud.classList.add('hidden');
    elTouch.classList.add('hidden');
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
    if (s.time <= 50) ranks.push('⚡ 번개 같은 질주');
    ranks.push('🌴 정글 정복 완료');
    $('result-rank').innerHTML = ranks.map(function (r) { return '<span>' + r + '</span>'; }).join('');
    $('result-sub').textContent = s.rescues > 0 ? '서로를 구해내며 끝까지 도착했어요!' : (s.falls === 0 ? '한 번도 떨어지지 않은 완벽한 호흡!' : '둘의 호흡이 빛났어요!');
    elResult.classList.remove('hidden');
    Audio.clear();
    spawnConfetti();
  }

  function doRetry() {
    if (!world) return;
    Audio.init(); Audio.click();
    if (State.mode === 'practice') {
      MJ.resetRun(world);
      elResult.classList.add('hidden');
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

  function processEvent(e) {
    var online = State.mode === 'online';
    var isHost = !online || net.role === 'host';
    var isLocal = !online || e.idx === State.localIndex;
    switch (e.type) {
      case 'jump':
        if (online && !isLocal) break; // 상대 점프는 evt로 처리
        if (e.hang || e.rebound) { Audio.jumpHang(); if (isLocal) toast('🪢 탄성 반동 점프!', 'gold', 900); }
        else if (e.sling) { Audio.sling(); if (isLocal) toast('🎯 슬링샷!', 'gold', 850); }
        else Audio.jump(e.mult);
        spawnJumpDust(world.monkeys[e.idx], e);
        if (online && isLocal) sendEvt({ type: 'jump', idx: e.idx, rebound: !!e.rebound, sling: !!e.sling, mult: e.mult });
        break;
      case 'land':
        if (e.vy > 480) { Audio.land(e.hard); spawnDust(world.monkeys[e.idx].x, world.monkeys[e.idx].y + 16, e.hard ? 12 : 6); }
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
        if (isLocal) toast('🪢 ' + world.monkeys[e.idx].name + '이(가) 줄에 매달렸어요!', 'warn', 1500);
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
        toast('💫 체크포인트에서 다시 시작!', '', 1500);
        break;
      case 'respawn':
        Audio.respawn(); State.camShake = 10;
        toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
        break;
      case 'reset':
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
      g: m.onGround ? 1 : 0, h: m.hanging ? 1 : 0, sq: m.jumpSeq, n: net.nick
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
    toast('← → 이동 · Space 점프 · R 체크포인트 복귀', '', 3400);
  }

  function onHello(p) {
    if (net.role !== 'host') return;
    if (p && p.id && (!net.peer || net.peer.id !== p.id)) {
      net.peer = { id: p.id, nick: p.nick || (net.peer && net.peer.nick) || '친구', role: 'guest' };
    }
    if (!net.started) { startOnlineMatch(); return; }
    if (p && p.nick && world) {
      // 게스트 닉네임 갱신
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
    toast('← → 이동 · Space 점프 · R 체크포인트 복귀', '', 3400);
  }

  function onRemoteState(p) {
    if (!world || State.mode !== 'online') return;
    if (p.i === State.localIndex) return;
    if (!net.remote) net.remote = { x: p.x, y: p.y, tx: p.x, ty: p.y, has: false, facing: 1, onGround: 0, hanging: 0, jumpSeq: 0 };
    var r = net.remote;
    if (typeof p.x !== 'number' || typeof p.y !== 'number') return;
    if (!r.has || Math.abs(p.x - r.tx) > 420 || Math.abs(p.y - r.ty) > 420) { r.x = p.x; r.y = p.y; }
    r.tx = p.x; r.ty = p.y; r.has = true;
    r.facing = p.f || 1; r.onGround = p.g ? 1 : 0; r.hanging = p.h ? 1 : 0; r.jumpSeq = p.sq || 0;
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
        if (e.rebound || e.hang) Audio.jumpHang();
        else if (e.sling) { Audio.sling(); spawnRing(m.x, m.y, 'rgba(255,225,77,0.9)'); }
        else Audio.jump(e.mult || 1);
        spawnJumpDust(m, e);
        break;
      case 'hang': Audio.hang(); break;
      case 'banana':
        if (e.by === State.localIndex) break; // 내가 주운 바나나의 메아리는 무시
        Audio.banana();
        if (e.x != null) { spawnBurst(e.x, e.y, 10, '#ffe14d'); addFloatText(e.x, e.y - 18, '+1 🍌', '#ffe14d'); }
        break;
      case 'rescue':
        if (e.by === State.localIndex && State.mode === 'online') { /* 내 구출은 이미 로컬 처리됨 */ }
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
        toast('💫 둘 다 떨어졌어요! 체크포인트에서 다시 시작', 'warn', 1900);
        break;
      case 'reset':
        toast('🔁 다시 도전!', 'gold', 1400);
        break;
      case 'clear':
        break;
    }
  }

  /* ======================================================================
   *  입력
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
      case 'ArrowLeft': case 'KeyA': State.keys.left = true; e.preventDefault(); break;
      case 'ArrowRight': case 'KeyD': State.keys.right = true; e.preventDefault(); break;
      case 'Space': case 'ArrowUp': case 'KeyW':
        if (!e.repeat) State.jumpQueued = true;
        e.preventDefault(); break;
      case 'KeyR': if (!e.repeat) requestCheckpointReturn(); break;
      case 'KeyM': if (!e.repeat) toggleMute(); break;
    }
  });
  window.addEventListener('keyup', function (e) {
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': State.keys.left = false; break;
      case 'ArrowRight': case 'KeyD': State.keys.right = false; break;
    }
  });
  window.addEventListener('blur', function () { State.keys.left = false; State.keys.right = false; State.touch.left = false; State.touch.right = false; });

  function bindHoldButton(btn, onDown, onUp) {
    var activeId = null;
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (activeId !== null) return;
      activeId = e.pointerId;
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      btn.classList.add('active');
      onDown();
    });
    function release(e) {
      if (activeId === null || (e && e.pointerId !== activeId)) return;
      activeId = null;
      btn.classList.remove('active');
      if (onUp) onUp();
    }
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', function (e) { if (activeId === e.pointerId) release(e); });
    btn.addEventListener('lostpointercapture', release);
    // 구형 터치 이벤트 폴백
    btn.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
  }
  function bindTap(btn, fn) {
    btn.addEventListener('pointerdown', function (e) { e.preventDefault(); fn(e); });
    btn.addEventListener('keydown', function (e) { if (e.code === 'Enter' || e.code === ' ') { e.preventDefault(); fn(e); } });
  }

  bindHoldButton($('btn-left'), function () { State.touch.left = true; }, function () { State.touch.left = false; });
  bindHoldButton($('btn-right'), function () { State.touch.right = true; }, function () { State.touch.right = false; });
  bindHoldButton($('btn-jump'), function () { State.jumpQueued = true; }, null);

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
    var local = State.localIndex;
    var inputs = [{}, {}];
    var lx = State.keys.left || State.touch.left;
    var rx = State.keys.right || State.touch.right;
    inputs[local] = { left: lx, right: rx, jump: State.jumpQueued };
    State.jumpQueued = false;
    MJ.step(world, dt, inputs);
    handleEvents();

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
      // 결과 화면에서도 뒤 배경은 살아있게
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
    try {
      var savedNick = localStorage.getItem('mj_nick');
      if (savedNick) elNick.value = savedNick;
      if (localStorage.getItem('mj_muted') === '1') Audio.muted = true;
      updateMuteIcon();
    } catch (e) {}
    // 초대 링크 ?room=XXXX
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
    startPractice: startPractice,
    goHome: goHome,
    showResult: showResult,
    createRoom: createRoom,
    joinRoom: joinRoom,
    sendClaim: sendClaim,
    MJ: MJ
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
