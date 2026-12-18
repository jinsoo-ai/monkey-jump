/* =========================================================================
 *  🐒 몽키 점프 — 게임 엔진 (물리 · 레벨 · AI)
 *  DOM 비의존 순수 로직. 브라우저와 헤드리스 테스트(QuickJS)에서 함께 쓴다.
 * ========================================================================= */
(function (global) {
  'use strict';

  var CFG = {
    GRAVITY: 2400,
    MAX_SPEED: 330,
    ACCEL_GROUND: 3200,
    ACCEL_AIR: 2300,
    DECEL_GROUND: 3400,
    JUMP_V: 900,
    COYOTE: 0.08,
    JUMP_BUFFER: 0.12,
    HALF_W: 13,
    HALF_H: 16,
    ROPE_REST: 180,      // 줄 기본 길이(restLength)
    ROPE_MAX: 390,       // 줄 최대 신장(하드 캡)
    ROPE_K: 10,          // 장력 스프링 계수 (px 당 가속)
    ROPE_DAMP: 2.6,      // 장력 감쇠
    HANG_LEN: 380,       // 매달렸을 때 줄 길이
    HANG_JUMP_V: 1500,   // 매달린 상태 반동 점프(번지) 속도
    HANG_VX: 300,        // 반동 점프 시 파트너 쪽 수평 속도
    HANG_COOLDOWN: 0.5,
    SLING_MIN: 0.14,     // 슬링샷 발동 최소 장력 비율
    SLING_V: 300,        // 슬링샷 추가 수직 속도 (최대)
    SLING_H: 220,        // 슬링샷 추가 수평 속도 (최대)
    LEAD_EPS: 10,        // 앞/뒤 판정 여유(px)
    BOOST_LEAD: 0.90,    // 앞선 원숭이 점프력 -10%
    BOOST_TRAIL: 1.10,   // 뒤처진 원숭이 점프력 +10%
    DEATH_Y: 780,        // 데드존
    RESPAWN_INVULN: 0.7,
    STEP: 1 / 60,
    MAX_FALL: 1900
  };

  /* ---------------------------------------------------------------------
   *  레벨 데이터
   * ------------------------------------------------------------------- */
  function P(x, y, w, h, kind, move) {
    return { x: x, y: y, w: w, h: h, kind: kind || 'ground', move: move || null };
  }
  function B(x, y) { return { x: x, y: y }; }

  var LEVEL = {
    width: 7650,
    deathY: CFG.DEATH_Y,
    platforms: [
      // ── 구간 1 : 적응 구간 ─────────────────────────────
      P(0,    520, 660, 420, 'ground'),   // 0  출발
      P(800,  520, 420, 420, 'ground'),   // 1  (간격 140)
      P(1340, 470, 380, 460, 'ground'),   // 2  (간격 120, +50)  CP1
      // ── 구간 2 : 좁은 발판 & 바나나 ────────────────────
      P(1870, 470, 140, 26, 'stone'),     // 3  (150)
      P(2160, 470, 140, 26, 'stone'),     // 4  (150)
      P(2450, 440, 140, 26, 'stone'),     // 5  (150, +30)
      P(2740, 440, 280, 420, 'ground'),   // 6  (150)  CP2
      P(2790, 300, 150, 22, 'stone'),     // 7  보너스 고지대 (+140)
      // ── 구간 3 : 슬링샷 협곡 ──────────────────────────
      P(3270, 490, 390, 400, 'ground'),   // 8  (250, +50 아래)  CP3
      P(3888, 470, 480, 440, 'ground'),   // 9  (228, -20)  CP4
      // ── 구간 4 : 움직이는 통나무 & 오르막 ─────────────
      P(4468, 470, 150, 26, 'log', { dx: 50, dy: 0, period: 3.6, phase: 0 }),  // 10 수평 통나무
      P(4790, 440, 350, 440, 'ground'),                                       // 11 (142~172, -30)
      P(5290, 300, 116, 24, 'lift', { dx: 0, dy: 140, period: 4.2, phase: 0 }),// 12 상하 리프트 (300↔440)
      P(5550, 290, 280, 440, 'ground'),                                       // 13 (144, -10)
      P(5970, 260, 420, 440, 'ground'),                                       // 14 (140, -30)  CP5
      // ── 구간 5 : 결승 스퍼트 & 골인 ────────────────────
      P(6640, 310, 380, 440, 'ground'),   // 15 (250, +50 아래)
      P(7110, 310, 540, 440, 'ground')    // 16 (90)  결승 아치
    ],
    checkpoints: [
      { x: 0,    y: 520, name: '출발',          spawn: [B(150, 504), B(230, 504)] },
      { x: 1420, y: 470, name: '체크포인트 1',  spawn: [B(1370, 454), B(1440, 454)] },
      { x: 2800, y: 440, name: '체크포인트 2',  spawn: [B(2780, 424), B(2850, 424)] },
      { x: 3320, y: 490, name: '체크포인트 3',  spawn: [B(3300, 474), B(3370, 474)] },
      { x: 3940, y: 470, name: '체크포인트 4',  spawn: [B(3930, 454), B(4000, 454)] },
      { x: 6020, y: 260, name: '체크포인트 5',  spawn: [B(6000, 244), B(6070, 244)] }
    ],
    goal: { x: 7350, y: 310 },
    bananasRaw: [
      // 출발 → 1 (간격 아치)
      [700, 468], [733, 428], [766, 468],
      [940, 478], [1020, 478], [1100, 478],
      // 1 → 2 (오르막 아치)
      [1252, 420], [1281, 380], [1310, 420],
      // 좁은 돌다리 위
      [1755, 410], [1790, 372], [1825, 410],
      [2045, 410], [2080, 372], [2115, 410],
      [2335, 380], [2375, 342], [2415, 380],
      [2520, 398],
      // 광장 E
      [2950, 398],
      [2840, 258], [2888, 258],
      // 협곡 1 (E → G) 아치
      [3072, 330], [3126, 268], [3182, 262],
      [3380, 448], [3450, 448],
      // 협곡 2 (G → H) 슬링샷 구간
      [3720, 380], [3800, 300], [3880, 380],
      // H
      [4000, 428], [4090, 428], [4180, 428],
      // 통나무 구간
      [4415, 420], [4530, 425],
      // 발판 11
      [4890, 398], [5010, 398],
      // 리프트 앞
      [5190, 380], [5240, 360],
      // 리프트 → 13
      [5468, 250], [5504, 250],
      [5600, 248], [5710, 248],
      // 13 → 14 아치
      [5845, 210], [5880, 175], [5915, 210],
      // 14
      [6120, 218], [6210, 218], [6300, 218],
      // 14 → 15 아치
      [6450, 160], [6505, 100], [6555, 112],
      // 15
      [6685, 268], [6795, 268],
      // 골인 직전
      [7180, 268], [7260, 268]
    ]
  };

  LEVEL.platforms.forEach(function (p, i) {
    p.id = i;
    p.baseX = p.x;
    p.baseY = p.y;
    p.prevX = p.x;
    p.prevY = p.y;
    p.dx = 0;
    p.dy = 0;
  });
  LEVEL.bananas = LEVEL.bananasRaw.map(function (b, i) { return { id: i, x: b[0], y: b[1], taken: false }; });
  LEVEL.bananaTotal = LEVEL.bananas.length;

  /* ---------------------------------------------------------------------
   *  월드 생성 / 리셋
   * ------------------------------------------------------------------- */
  function createMonkey(i, name) {
    return {
      idx: i, name: name || ('P' + (i + 1)),
      x: 0, y: 0, vx: 0, vy: 0,
      halfW: CFG.HALF_W, halfH: CFG.HALF_H,
      onGround: false, standingPlat: -1,
      facing: 1, coyote: 0, jumpBuffer: 0,
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false,
      jumpSeq: 0, airTime: 0, lastFallVy: 0,
      boost: 1, boostState: 'even', boostMultApplied: 1,
      kinematic: false, respawnInvuln: 0,
      wasAir: true, throwTime: 0
    };
  }

  function createWorld(opts) {
    opts = opts || {};
    var mode = opts.mode || 'practice'; // 'practice' | 'host' | 'guest'
    var world = {
      mode: mode,
      localIndex: opts.localIndex == null ? 0 : opts.localIndex,
      playerIdx: opts.localIndex == null ? 0 : opts.localIndex,
      time: 0,
      startAt: 0,
      started: false,
      cleared: false,
      finishedTime: 0,
      checkpoint: 0,
      rescues: 0,
      falls: 0,
      epoch: 0,
      bananaSet: new Set(),
      bananas: LEVEL.bananas.map(function (b) { return { id: b.id, x: b.x, y: b.y, taken: false }; }),
      monkeys: [createMonkey(0, opts.name0), createMonkey(1, opts.name1)],
      events: [],
      ai: createAI(),
      rope: { dist: 0, stretchPx: 0, ratio: 0, pct: 0 },
      respawnCooldown: 0,
      fellLatch: false,
      lastCheckpointTime: 0
    };
    if (mode === 'host' || mode === 'guest') {
      world.monkeys[1 - world.localIndex].kinematic = true;
      world.playerIdx = world.localIndex;
    }
    updatePlatforms(world);
    resetPositions(world, 0);
    return world;
  }

  function resetPositions(world, cpIndex) {
    var cp = LEVEL.checkpoints[cpIndex] || LEVEL.checkpoints[0];
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      var sp = cp.spawn[i];
      m.x = sp.x; m.y = sp.y; m.vx = 0; m.vy = 0;
      m.onGround = false; m.standingPlat = -1;
      m.hanging = false; m.hangTime = 0; m.wasHanging = false; m.hangCooldown = 0;
      m.coyote = 0; m.jumpBuffer = 0; m.respawnInvuln = CFG.RESPAWN_INVULN;
      m.airTime = 0; m.lastFallVy = 0; m.facing = 1;
      m.boost = 1; m.boostState = 'even';
    }
    world.fellLatch = false;
  }

  function resetRun(world) {
    world.epoch += 1;
    world.started = false;
    world.startAt = 0;
    world.cleared = false;
    world.finishedTime = 0;
    world.checkpoint = 0;
    world.rescues = 0;
    world.falls = 0;
    world.bananaSet = new Set();
    for (var i = 0; i < world.bananas.length; i++) world.bananas[i].taken = false;
    world.ai = createAI();
    world.events.push({ type: 'reset' });
    resetPositions(world, 0);
  }

  function applyRespawn(world, countFall) {
    world.epoch += 1;
    if (countFall !== false) world.falls += 1;
    resetPositions(world, world.checkpoint);
    world.events.push({ type: 'respawn' });
  }

  /* 호스트 권위 스냅샷을 게스트 월드에 반영 */
  function applySnapshot(world, snap) {
    if (typeof snap.t === 'number') world.time = snap.t;
    if (typeof snap.sa === 'number') world.startAt = snap.sa;
    world.started = !!snap.st;
    if (snap.ep !== world.epoch) {
      world.epoch = snap.ep;
      world.checkpoint = snap.cp;
      resetPositions(world, snap.cp);
      world.events.push({ type: 'authRespawn' });
    }
    world.checkpoint = snap.cp;
    world.rescues = snap.r;
    world.falls = snap.f;
    if (snap.b) {
      var set = new Set(snap.b);
      world.bananaSet = set;
      for (var i = 0; i < world.bananas.length; i++) world.bananas[i].taken = set.has(world.bananas[i].id);
    }
    world.cleared = !!snap.c;
    if (snap.c) world.finishedTime = snap.ft;
  }

  /* ---------------------------------------------------------------------
   *  움직이는 발판
   * ------------------------------------------------------------------- */
  function updatePlatforms(world) {
    var t = world.time;
    var plats = LEVEL.platforms;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (!p.move) continue;
      var mv = p.move;
      var ph = (t / mv.period) * Math.PI * 2 + (mv.phase || 0);
      var f = 0.5 - 0.5 * Math.cos(ph);
      p.prevX = p.x; p.prevY = p.y;
      p.x = p.baseX + (mv.dx || 0) * f;
      p.y = p.baseY + (mv.dy || 0) * f;
      p.dx = p.x - p.prevX; p.dy = p.y - p.prevY;
    }
  }

  /* ---------------------------------------------------------------------
   *  메인 스텝
   * ------------------------------------------------------------------- */
  function step(world, dt, inputs) {
    if (!dt) dt = CFG.STEP;
    var monkeys = world.monkeys;
    var i, m;

    world.time += dt;
    if (world.respawnCooldown > 0) world.respawnCooldown -= dt;

    updatePlatforms(world);

    // 연습 모드: AI 파트너 입력 생성
    if (world.mode === 'practice') {
      if (!inputs) inputs = [{}, {}];
      inputs[1] = stepAI(world, dt);
    }
    if (!inputs) inputs = [{}, {}];

    // 움직이는 발판 위에 서 있으면 함께 이동
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      if (m.onGround && m.standingPlat >= 0) {
        var sp = LEVEL.platforms[m.standingPlat];
        if (sp && sp.move) { m.x += sp.dx; m.y += sp.dy; }
      }
    }

    // 입력 · 점프 · 중력
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      var inp = inputs[i] || {};
      if (m.respawnInvuln > 0) m.respawnInvuln -= dt;
      if (m.hangCooldown > 0) m.hangCooldown -= dt;

      // 타이머 시작 (로컬 플레이어가 처음 움직일 때)
      if (!world.started && i === world.playerIdx && (inp.left || inp.right || inp.jump)) {
        world.started = true;
        world.startAt = world.time;
        world.events.push({ type: 'start' });
      }

      if (m.hanging) {
        // 매달린 상태: 좌우로 살짝 흔들기 + 반동 점프
        var dirH = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
        if (dirH) m.vx += dirH * 260 * dt;
        if (inp.jump) { hangJump(world, i); }
        m.jumpBuffer = 0;
      } else {
        var dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
        if (dir !== 0) {
          m.facing = dir;
          var accel = m.onGround ? CFG.ACCEL_GROUND : CFG.ACCEL_AIR;
          var a = ((m.vx * dir < 0) ? accel * 1.5 : accel) * dt;
          if (dir > 0) {
            if (m.vx < CFG.MAX_SPEED) m.vx = Math.min(CFG.MAX_SPEED, m.vx + a);
            else m.vx = Math.max(CFG.MAX_SPEED, m.vx - 700 * dt); // 슬링샷 여분 속도는 서서히 감쇠
          } else {
            if (m.vx > -CFG.MAX_SPEED) m.vx = Math.max(-CFG.MAX_SPEED, m.vx - a);
            else m.vx = Math.min(-CFG.MAX_SPEED, m.vx + 700 * dt);
          }
        } else {
          if (m.onGround) {
            var dec = CFG.DECEL_GROUND * dt;
            if (m.vx > 0) m.vx = Math.max(0, m.vx - dec); else if (m.vx < 0) m.vx = Math.min(0, m.vx + dec);
          } else {
            m.vx *= (1 - 0.12 * dt);
          }
        }
        // 코요테 타임 · 점프 버퍼
        if (m.onGround) m.coyote = CFG.COYOTE; else if (m.coyote > 0) m.coyote -= dt;
        if (inp.jump) m.jumpBuffer = CFG.JUMP_BUFFER; else if (m.jumpBuffer > 0) m.jumpBuffer -= dt;
        if (m.jumpBuffer > 0 && (m.onGround || m.coyote > 0)) doJump(world, i);
      }

      // 중력
      m.vy = Math.min(CFG.MAX_FALL, m.vy + CFG.GRAVITY * dt);
    }

    // 줄 장력(스프링)
    applyRopeSpring(world, dt);

    // 이동 · 충돌
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (!m.kinematic) moveMonkey(world, m, dt);
    }

    // 줄 최대 길이 제한
    applyRopeCap(world);

    // 줄 · 부스트 상태 지표
    updateRopeMetrics(world);

    // 매달림 · 구출 · 추락
    handleHang(world, dt);

    // 바나나 · 체크포인트 · 골인
    checkProgress(world, dt);

    return world;
  }

  /* ---------------------------------------------------------------------
   *  점프 · 슬링샷
   * ------------------------------------------------------------------- */
  function computeBoost(world, i) {
    var m = world.monkeys[i], o = world.monkeys[1 - i];
    var dx = m.x - o.x;
    if (dx > CFG.LEAD_EPS) return { mult: CFG.BOOST_LEAD, state: 'lead' };
    if (dx < -CFG.LEAD_EPS) return { mult: CFG.BOOST_TRAIL, state: 'trail' };
    return { mult: 1, state: 'even' };
  }

  function doJump(world, i) {
    var m = world.monkeys[i], o = world.monkeys[1 - i];
    var b = computeBoost(world, i);
    var dist = Math.hypot(o.x - m.x, o.y - m.y);
    var stretch = Math.max(0, (dist - CFG.ROPE_REST) / CFG.ROPE_REST);
    var sling = 0;
    if (stretch >= CFG.SLING_MIN) sling = Math.min(1, stretch);

    var vy = -(CFG.JUMP_V * b.mult + CFG.SLING_V * sling);
    var vx = m.vx + (m.facing || 1) * CFG.SLING_H * sling;

    m.vy = vy;
    m.vx = vx;
    m.onGround = false;
    m.standingPlat = -1;
    m.coyote = 0;
    m.jumpBuffer = 0;
    m.airTime = 0;
    m.jumpSeq++;
    m.boostMultApplied = b.mult;

    world.events.push({
      type: 'jump', idx: i, mult: b.mult, state: b.state,
      sling: sling > 0, slingPower: sling, hang: false
    });
  }

  function hangJump(world, i) {
    var m = world.monkeys[i], o = world.monkeys[1 - i];
    var dir = (o.x - m.x) >= 0 ? 1 : -1;
    m.hanging = false;
    m.hangTime = 0;
    m.hangCooldown = CFG.HANG_COOLDOWN;
    m.vy = -CFG.HANG_JUMP_V;
    m.vx = dir * CFG.HANG_VX + o.vx * 0.3;
    m.facing = dir;
    m.jumpSeq++;
    world.events.push({ type: 'jump', idx: i, mult: 1, state: 'hang', sling: false, hang: true, rebound: true });
  }

  /* ---------------------------------------------------------------------
   *  줄 물리
   * ------------------------------------------------------------------- */
  function applyRopeSpring(world, dt) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.hypot(dx, dy) || 0.0001;
    var stretch = d - CFG.ROPE_REST;
    if (stretch <= 0) return;
    var ux = dx / d, uy = dy / d;
    var rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
    var f = CFG.ROPE_K * stretch + (rv > 0 ? CFG.ROPE_DAMP * rv : 0);
    if (f > 6500) f = 6500;
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.kinematic || m.hanging) continue;
      var sgn = i === 0 ? 1 : -1;
      var ax = f * ux * sgn, ay = f * uy * sgn;
      if (m.onGround) { ax *= 0.15; if (ay > 0) ay = 0; }
      m.vx += ax * dt;
      m.vy += ay * dt;
    }
  }

  function applyRopeCap(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.hypot(dx, dy) || 0.0001;
    if (d <= CFG.ROPE_MAX) return;
    var ux = dx / d, uy = dy / d;
    var excess = d - CFG.ROPE_MAX;
    var wa = a.kinematic ? 0 : (a.hanging ? 1 : (a.onGround ? 0.06 : 1));
    var wb = b.kinematic ? 0 : (b.hanging ? 1 : (b.onGround ? 0.06 : 1));
    var sum = wa + wb;
    if (sum <= 0) return;
    wa /= sum; wb /= sum;

    a.x += ux * excess * wa; a.y += uy * excess * wa;
    b.x -= ux * excess * wb; b.y -= uy * excess * wb;
    // 발이 발판을 뚫지 않도록 보정
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.kinematic || m.onGround) continue;
      var plats = LEVEL.platforms;
      for (var k = 0; k < plats.length; k++) {
        var p = plats[k];
        if (m.x + m.halfW > p.x && m.x - m.halfW < p.x + p.w &&
            m.y + m.halfH > p.y && m.y - m.halfH < p.y + p.h) {
          // 위에서 눌린 경우 윗면으로 올려놓기
          if (m.y < p.y + p.h * 0.5) m.y = p.y - m.halfH;
          break;
        }
      }
    }

    // 분리 방향 상대 속도 제거(약한 반발)
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rv = rvx * ux + rvy * uy;
    if (rv > 0) {
      var j = rv * 1.25;
      a.vx += ux * j * wa; a.vy += uy * j * wa;
      b.vx -= ux * j * wb; b.vy -= uy * j * wb;
    }
  }

  function updateRopeMetrics(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var stretchPx = Math.max(0, dist - CFG.ROPE_REST);
    var ratio = stretchPx / CFG.ROPE_REST;
    world.rope.dist = dist;
    world.rope.stretchPx = stretchPx;
    world.rope.ratio = ratio;
    world.rope.pct = Math.min(100, Math.round(ratio * 100));
    for (var i = 0; i < 2; i++) {
      var bb = computeBoost(world, i);
      var m = world.monkeys[i];
      m.boost = bb.mult;
      m.boostState = bb.state;
    }
  }

  /* ---------------------------------------------------------------------
   *  이동 · 충돌
   * ------------------------------------------------------------------- */
  function moveMonkey(world, m, dt) {
    var plats = LEVEL.platforms;
    var hw = m.halfW, hh = m.halfH;
    var wasOnGround = m.onGround;
    var k, p;

    // 가로 이동
    var nx = m.x + m.vx * dt;
    for (k = 0; k < plats.length; k++) {
      p = plats[k];
      if (nx + hw > p.x && nx - hw < p.x + p.w && m.y + hh > p.y + 1.5 && m.y - hh < p.y + p.h) {
        if (m.vx > 0) nx = p.x - hw; else if (m.vx < 0) nx = p.x + p.w + hw;
        m.vx = 0;
        break;
      }
    }
    m.x = nx;

    // 세로 이동
    var oldFeet = m.y + hh, oldHead = m.y - hh;
    var preVy = m.vy;
    var ny = m.y + m.vy * dt;
    var landedOn = -1;
    var bonk = false;
    for (k = 0; k < plats.length; k++) {
      p = plats[k];
      if (!(m.x + hw > p.x + 0.5 && m.x - hw < p.x + p.w - 0.5)) continue;
      if (m.vy >= 0) {
        if (oldFeet <= p.y + 2.5 && ny + hh >= p.y) {
          ny = p.y - hh; m.vy = 0; landedOn = p.id;
          break;
        }
      } else {
        if (oldHead >= p.y + p.h - 2.5 && ny - hh <= p.y + p.h) {
          ny = p.y + p.h + hh; m.vy = 0; bonk = true;
        }
      }
    }
    m.y = ny;

    if (landedOn >= 0) {
      m.onGround = true;
      m.standingPlat = landedOn;
      m.airTime = 0;
      if (!wasOnGround && preVy > 380) {
        world.events.push({ type: 'land', idx: m.idx, hard: preVy > 1250, vy: preVy });
      }
      m.lastFallVy = 0;
    } else {
      m.onGround = false;
      m.standingPlat = -1;
      m.airTime += dt;
      m.lastFallVy = preVy;
      if (bonk) world.events.push({ type: 'bonk', idx: m.idx });
    }

    // 낙하 중 데드존 아래로 너무 멀리 가면 좌표 제한(무한 낙하 방지)
    if (m.y > CFG.DEATH_Y + 140) { m.y = CFG.DEATH_Y + 140; if (m.vy > 0) m.vy = 0; }
  }

  /* ---------------------------------------------------------------------
   *  매달림 · 구출 · 추락
   * ------------------------------------------------------------------- */
  function handleHang(world, dt) {
    var dm = CFG.DEATH_Y;
    var ev = world.events;
    var plats = LEVEL.platforms;
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.kinematic) continue;
      var o = world.monkeys[1 - i];

      if (m.hanging) {
        m.hangTime += dt;
        // 파트너까지의 줄 길이 유지 (펜듈럼)
        var dx = m.x - o.x, dy = m.y - o.y;
        var d = Math.hypot(dx, dy) || 1;
        if (d > CFG.HANG_LEN) {
          m.x = o.x + dx / d * CFG.HANG_LEN;
          m.y = o.y + dy / d * CFG.HANG_LEN;
          var nx = dx / d, ny = dy / d;
          var rad = m.vx * nx + m.vy * ny;
          if (rad > 0) { m.vx -= nx * rad; m.vy -= ny * rad; }
        }
        if (m.y > dm + 92) { m.y = dm + 92; if (m.vy > 0) m.vy = 0; }
        m.vx *= 0.997; m.vy *= 0.997;

        // 발판과의 충돌: 윗면 위로 끌려 올라오면 착지, 옆벽이면 밀어내기
        for (var k = 0; k < plats.length; k++) {
          var p = plats[k];
          if (m.x + m.halfW > p.x && m.x - m.halfW < p.x + p.w &&
              m.y + m.halfH > p.y && m.y - m.halfH < p.y + p.h) {
            if (m.y < p.y) {
              m.y = p.y - m.halfH; m.vy = 0; m.onGround = true; m.standingPlat = p.id;
            } else {
              if (m.x < p.x + p.w * 0.5) m.x = p.x - m.halfW; else m.x = p.x + p.w + m.halfW;
            }
          }
        }

        if (m.onGround) {
          m.hanging = false; m.hangTime = 0;
        } else {
          m.standingPlat = -1; m.coyote = 0;
          if (o.y > dm && !o.hanging) ev.push({ type: 'bothFell', idx: i });
          continue;
        }
      }

      // 데드존 진입
      if (m.y > dm && m.hangCooldown <= 0) {
        var partnerSafe = !o.hanging && o.y < dm - 20;
        if (partnerSafe) {
          m.hanging = true;
          m.hangTime = 0;
          m.wasHanging = true;
          m.onGround = false;
          m.standingPlat = -1;
          ev.push({ type: 'hang', idx: i });
        } else {
          ev.push({ type: 'bothFell', idx: i });
        }
      }

      // 구출: 매달렸다가 발판에 착지
      if (m.wasHanging && m.onGround && !m.hanging) {
        m.wasHanging = false;
        world.rescues += 1;
        ev.push({ type: 'rescue', by: 1 - i, victim: i });
      }
    }
  }

  /* ---------------------------------------------------------------------
   *  바나나 · 체크포인트 · 골인
   * ------------------------------------------------------------------- */
  function checkProgress(world, dt) {
    var ev = world.events;
    var a = world.monkeys[0], b = world.monkeys[1];
    var i, m;

    // 바나나 (로컬 조작 원숭이만 줍는다 — 온라인에서는 각자 자기 것 보고)
    for (var k = 0; k < world.bananas.length; k++) {
      var bn = world.bananas[k];
      if (bn.taken) continue;
      for (i = 0; i < 2; i++) {
        m = world.monkeys[i];
        if (m.kinematic) continue;
        var dx = m.x - bn.x, dy = m.y - bn.y;
        if (dx * dx + dy * dy < 30 * 30) {
          bn.taken = true;
          world.bananaSet.add(bn.id);
          ev.push({ type: 'banana', id: bn.id, idx: i, x: bn.x, y: bn.y });
          break;
        }
      }
    }

    // 체크포인트: 둘 다 깃발을 지나면 활성화
    var next = LEVEL.checkpoints[world.checkpoint + 1];
    if (next && !world.cleared && !a.hanging && !b.hanging &&
        a.y < CFG.DEATH_Y && b.y < CFG.DEATH_Y &&
        a.x >= next.x && b.x >= next.x) {
      world.checkpoint += 1;
      ev.push({ type: 'checkpoint', index: world.checkpoint });
    }

    // 골인
    if (!world.cleared && !a.hanging && !b.hanging &&
        a.x >= LEVEL.goal.x && b.x >= LEVEL.goal.x) {
      world.cleared = true;
      world.finishedTime = world.started ? Math.max(0, world.time - world.startAt) : 0;
      ev.push({ type: 'clear' });
    }
  }

  /* ---------------------------------------------------------------------
   *  AI 파트너 (연습 모드)
   * ------------------------------------------------------------------- */
  function createAI() {
    return {
      mode: 'ahead', cycle: 0, brakeDir: 0, brakeTimer: 0,
      pendingJump: 0, lastPlayerJumpSeq: 0,
      stuck: 0, hangTimer: 0
    };
  }

  function supportNear(level, x, feetY) {
    var plats = level.platforms;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (x >= p.x - 2 && x <= p.x + p.w + 2 && p.y >= feetY - 22 && p.y <= feetY + 28) return p;
    }
    return null;
  }

  function platformUnderFoot(level, x, feetY) {
    var plats = level.platforms;
    var best = null, bestD = 1e9;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (x >= p.x - 2 && x <= p.x + p.w + 2) {
        var d = Math.abs(p.y - feetY);
        if (d <= 12 && d < bestD) { best = p; bestD = d; }
      }
    }
    return best;
  }

  /* 점프로 도달 가능한 수평 거리 (dy: 착지 높이 - 현재 높이, 양수면 위쪽) */
  function jumpReach(dy, mult) {
    var v0 = CFG.JUMP_V * (mult || 1);
    var g = CFG.GRAVITY;
    var disc = v0 * v0 + 2 * g * dy;
    if (disc < 0) return 0;
    var t = (v0 + Math.sqrt(disc)) / g;
    return CFG.MAX_SPEED * t;
  }

  /* 앞쪽 땅이 끝나는 지점을 찾고, 그 너머로 점프해 착지 가능한 발판까지의 거리 반환 */
  function findLanding(level, x, dir, feetY, mult) {
    var gapStart = -1;
    for (var d = 10; d <= 340; d += 6) {
      var px = x + dir * d;
      if (gapStart < 0) {
        if (!supportNear(level, px, feetY)) { gapStart = d; }
      } else {
        var plats = level.platforms;
        for (var i = 0; i < plats.length; i++) {
          var p = plats[i];
          if (px >= p.x - 1 && px <= p.x + p.w + 1) {
            var rise = p.y - feetY;
            var reach = jumpReach(rise, mult);
            if (rise > -240 && d + 10 <= reach) return { dist: d, plat: p, py: p.y, gap: d - gapStart, reach: reach };
            break;
          }
        }
        if (d - gapStart > 300) return null;
      }
    }
    return null;
  }

  function edgeDist(level, x, dir, feetY) {
    for (var d = 0; d <= 150; d += 2) {
      if (!supportNear(level, x + dir * d, feetY)) return d;
    }
    return 150;
  }

  function stepAI(world, dt) {
    var input = { left: false, right: false, jump: false };
    var p = world.monkeys[0], ai = world.monkeys[1], a = world.ai;
    if (world.cleared) return input;

    if (ai.hanging) {
      a.hangTimer += dt;
      // 파트너가 위쪽에 자리 잡고 있다면 잠시 뒤 반동 점프로 올라온다
      var partnerAbove = p.y < ai.y - 40;
      if (a.hangTimer > 0.45 && (partnerAbove || a.hangTimer > 1.2)) {
        input.jump = true;
        a.hangTimer = 0;
      }
      return input;
    }
    a.hangTimer = 0;

    // 따라가기(follow) ↔ 앞서가기(ahead) 주기적 전환
    a.cycle += dt;
    if (a.cycle > 7.5) { a.cycle = 0; a.mode = (a.mode === 'follow') ? 'ahead' : 'follow'; }
    var mode = a.mode;
    if (mode === 'ahead' && Math.abs(p.x - ai.x) > 340) mode = 'follow';
    if (p.hanging) mode = 'anchor';

    var feetY = ai.y + ai.halfH;
    var targetX;
    // 둘 다 발판 위인데 서로 다른 발판에 있으면 → 플레이어가 있는 쪽으로 이동
    if (mode !== 'anchor' && !p.hanging && p.onGround && ai.onGround &&
        ai.standingPlat >= 0 && p.standingPlat >= 0 && ai.standingPlat !== p.standingPlat) {
      mode = 'follow';
      targetX = p.x;
    } else if (mode === 'anchor') {
      var plat = ai.standingPlat >= 0 ? LEVEL.platforms[ai.standingPlat] : platformUnderFoot(LEVEL, ai.x, feetY);
      if (plat) targetX = Math.max(plat.x + 30, Math.min(plat.x + plat.w - 30, p.x));
      else targetX = ai.x;
    } else if (mode === 'follow') {
      targetX = p.x - 92;
    } else {
      targetX = p.x + 64;
    }

    var dir = 0;
    if (targetX - ai.x > 16) dir = 1; else if (targetX - ai.x < -16) dir = -1;

    if (ai.onGround) {
      a.brakeDir = 0; a.brakeTimer = 0;
      // 플레이어가 점프하면 살짝 늦게 함께 점프 (발판 끝에 있을 때만)
      if (p.jumpSeq !== a.lastPlayerJumpSeq) {
        a.lastPlayerJumpSeq = p.jumpSeq;
        a.pendingJump = 0.13;
      }
      if (a.pendingJump > 0) {
        a.pendingJump -= dt;
        if (a.pendingJump <= 0) {
          var side = (p.x >= ai.x) ? 1 : -1;
          var edP = edgeDist(LEVEL, ai.x, side, feetY);
          if (edP <= 40) {
            var ld0 = findLanding(LEVEL, ai.x, side, feetY, ai.boost);
            if (ld0 && edP <= Math.max(0, ld0.reach - ld0.gap - 10)) input.jump = true;
          }
        }
      }

      if (dir !== 0) {
        var ed = edgeDist(LEVEL, ai.x, dir, feetY);
        if (ed <= 50) {
          if (mode === 'anchor') {
            dir = 0;
          } else {
            var land = findLanding(LEVEL, ai.x, dir, feetY, ai.boost);
            var closeToPlayer = Math.abs(p.x - ai.x) < 150;
            var playerBeyond = (p.x - ai.x) * dir > 120;
            var easy = land && land.gap <= 150;
            var wantJump = land && (easy || closeToPlayer || !p.onGround || playerBeyond);
            if (wantJump) {
              var Rmax = land.reach - land.gap - 13;          // 이보다 가까워지면 점프
              var Rmin = land.reach - land.gap - land.plat.w + 13; // 너무 늦으면 오버슈트
              if (ed <= Rmax) {
                input.jump = true;
                if (ed < Rmin) { a.brakeDir = -dir; a.brakeTimer = 0.22; }
              }
            } else if (ed <= 16) {
              dir = 0; // 아직 도달 불가 / 파트너 기다림
            }
          }
        }
        if (dir !== 0 && ai.onGround && Math.abs(ai.vx) < 22) a.stuck += dt; else a.stuck = 0;
        if (a.stuck > 0.9) { input.jump = true; a.stuck = 0; }
      } else {
        a.stuck = 0;
      }
    } else {
      a.stuck = 0;
      if (a.brakeTimer > 0) {
        // 공중 브레이크(오버슈트 방지)
        a.brakeTimer -= dt;
        if (a.brakeDir > 0) input.right = true; else if (a.brakeDir < 0) input.left = true;
        return input;
      }
      // 공중: 목표 쪽으로 에어 컨트롤
      if (targetX - ai.x > 16) dir = 1; else if (targetX - ai.x < -16) dir = -1; else dir = 0;
    }

    if (dir > 0) input.right = true; else if (dir < 0) input.left = true;
    return input;
  }

  /* ---------------------------------------------------------------------
   *  유틸
   * ------------------------------------------------------------------- */
  function getStats(world) {
    return {
      time: world.cleared ? world.finishedTime : (world.started ? Math.max(0, world.time - world.startAt) : 0),
      bananas: world.bananaSet.size,
      totalBananas: LEVEL.bananaTotal,
      rescues: world.rescues,
      falls: world.falls,
      checkpoint: world.checkpoint,
      totalCheckpoints: LEVEL.checkpoints.length - 1,
      cleared: world.cleared
    };
  }

  function makeSnapshot(world) {
    return {
      ep: world.epoch,
      cp: world.checkpoint,
      b: Array.from(world.bananaSet),
      r: world.rescues,
      f: world.falls,
      c: world.cleared ? 1 : 0,
      ft: world.finishedTime,
      st: world.started ? 1 : 0,
      sa: world.startAt,
      t: world.time
    };
  }

  var MJ = {
    CFG: CFG,
    LEVEL: LEVEL,
    createWorld: createWorld,
    resetRun: resetRun,
    resetPositions: resetPositions,
    applyRespawn: applyRespawn,
    applySnapshot: applySnapshot,
    makeSnapshot: makeSnapshot,
    updatePlatforms: updatePlatforms,
    step: step,
    computeBoost: computeBoost,
    getStats: getStats,
    supportNear: supportNear,
    platformUnderFoot: platformUnderFoot,
    findLanding: findLanding,
    jumpReach: jumpReach
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
