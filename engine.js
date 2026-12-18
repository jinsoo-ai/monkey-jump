/* =========================================================================
 *  🐒 몽키 점프 — 게임 엔진 (원버튼 차지 점프 · 턴 교대 · 고무줄 물리 · AI)
 *  DOM 비의존 순수 로직. 브라우저와 헤드리스 테스트(QuickJS)에서 함께 쓴다.
 *
 *  2차 개편 핵심
 *   - 좌/우 이동 없음. 버튼을 꾹 눌러 차지(0~100%) → 떼면 오른쪽 포물선 점프.
 *   - 턴 교대: 착지한 원숭이만 차지 가능. 손을 떼 점프가 발사되는 순간
 *     상대에게 턴이 넘어간다. 공중/매달린 원숭이는 턴을 갖지 못한다.
 *   - 고무줄: 평소엔 부드러운 장력, 떨어져 매달리면(hanging) 강한 탄성으로
 *     위 원숭이의 점프에 끌려 올라와 발판에 착지하면 구출 성공.
 * ========================================================================= */
(function (global) {
  'use strict';

  var CFG = {
    GRAVITY: 2400,
    MAX_FALL: 1900,
    HALF_W: 14,
    HALF_H: 18,

    /* ── 차지 점프 ─────────────────────────────────────────── */
    CHARGE_TIME: 0.85,        // 0 → 100% 차지 시간(초)
    JUMP_VX_MIN: 130,         // 최소 차지 수평 발사 속도
    JUMP_VX_MAX: 400,         // 최대 차지 수평 발사 속도
    JUMP_VY_MIN: 520,         // 최소 차지 수직 발사 속도
    JUMP_VY_MAX: 1020,        // 최대 차지 수직 발사 속도

    /* ── 고무줄(평소) ──────────────────────────────────────── */
    ROPE_REST: 260,           // 줄 기본 길이(restLength)
    ROPE_MAX: 380,            // 하드 캡
    ROPE_K: 2.2,              // 선형 장력 계수
    ROPE_K2: 0.012,           // 2차(비선형) 장력 계수
    ROPE_DAMP: 2.2,

    /* ── 매달림 · 구출 ─────────────────────────────────────── */
    HANG_REST: 110,           // 매달렸을 때 고무줄이 조여드는 길이
    HANG_LEN: 300,            // 매달림 최대 줄 길이(펜듈럼)
    HANG_K: 40,               // 매달림 장력 (강한 고무줄)
    HANG_K2: 0.03,
    HANG_DAMP: 2.6,
    HANG_ANCHOR_FACTOR: 0.08, // 위 원숭이(앵커)가 받는 반동 비율
    HANG_SNAP: 250,           // 위 원숭이가 점프할 때 매달린 쪽이 받는 탄성 튕김
    HANG_COOLDOWN: 0.35,
    DEATH_Y: 700,             // 데드존

    /* ── 선/후발 보정 ──────────────────────────────────────── */
    LEAD_EPS: 10,
    BOOST_LEAD: 0.90,         // 앞선 원숭이 점프력 -10%
    BOOST_TRAIL: 1.10,        // 뒤처진 원숭이 점프력 +10%

    RESPAWN_INVULN: 0.7,
    STEP: 1 / 60
  };

  /* ---------------------------------------------------------------------
   *  레벨 데이터 (차지 점프 거리·고무줄 길이에 맞춰 재밸런싱)
   * ------------------------------------------------------------------- */
  function P(x, y, w, h, kind, move) {
    return { x: x, y: y, w: w, h: h, kind: kind || 'ground', move: move || null };
  }
  function B(x, y) { return { x: x, y: y }; }

  var LEVEL = {
    width: 7450,
    deathY: CFG.DEATH_Y,
    platforms: [
      // ── 구간 1 : 출발 & 적응 ─────────────────────────────
      P(0,    520, 600, 420, 'ground'),   // 0  출발
      P(720,  520, 420, 420, 'ground'),   // 1  (간격 120)
      P(1260, 480, 360, 460, 'ground'),   // 2  (간격 120, +40)  CP1
      // ── 구간 2 : 좁은 돌발판 & 바나나 고지대 ────────────
      P(1740, 480, 150, 26, 'stone'),     // 3  (120)
      P(2010, 480, 150, 26, 'stone'),     // 4  (120)
      P(2280, 450, 150, 26, 'stone'),     // 5  (120, +30)
      P(2550, 450, 320, 420, 'ground'),   // 6  (120)  CP2
      P(2640, 310, 170, 22, 'stone'),     // 7  보너스 고지대 (+140)
      // ── 구간 3 : 고무줄 협곡 ────────────────────────────
      P(2990, 470, 380, 420, 'ground'),   // 8  (120)  CP3
      P(3570, 470, 420, 440, 'ground'),   // 9  (200, -0)  CP4
      // ── 구간 4 : 움직이는 통나무 & 리프트 & 오르막 ──────
      P(4150, 470, 160, 26, 'log', { dx: 60, dy: 0, period: 4.0, phase: 0 }),   // 10 수평 통나무
      P(4470, 440, 360, 420, 'ground'),                                         // 11 (100~160, +30)
      P(4950, 320, 130, 24, 'lift', { dx: 0, dy: 130, period: 4.2, phase: 0 }), // 12 상하 리프트 (320↔450)
      P(5200, 320, 300, 420, 'ground'),                                         // 13 (120)
      P(5680, 290, 420, 420, 'ground'),                                         // 14 (180, +30)  CP5
      // ── 구간 5 : 결승 스퍼트 & 골인 ─────────────────────
      P(6270, 340, 380, 420, 'ground'),   // 15 (170, -50)
      P(6820, 340, 560, 420, 'ground')    // 16 (170)  결승 아치
    ],
    checkpoints: [
      { x: 0,    y: 520, name: '출발',         spawn: [B(150, 502),  B(230, 502)] },
      { x: 1300, y: 480, name: '체크포인트 1', spawn: [B(1310, 462), B(1380, 462)] },
      { x: 2570, y: 450, name: '체크포인트 2', spawn: [B(2580, 432), B(2650, 432)] },
      { x: 3010, y: 470, name: '체크포인트 3', spawn: [B(3030, 452), B(3100, 452)] },
      { x: 3610, y: 470, name: '체크포인트 4', spawn: [B(3630, 452), B(3700, 452)] },
      { x: 5710, y: 290, name: '체크포인트 5', spawn: [B(5720, 272), B(5790, 272)] }
    ],
    goal: { x: 7150, y: 340 },
    bananasRaw: [
      // 출발 & 1
      [300, 412], [345, 405], [676, 360], [860, 415], [900, 415],
      // 1 → 2 (오르막 아치)
      [1178, 395], [1215, 345], [1250, 395], [1345, 400], [1425, 400],
      // 좁은 돌다리 위 (2 → 3 → 4 → 5 → 6)
      [1685, 360], [1955, 360], [2225, 330], [2495, 330],
      // 광장 6 & 보너스 고지대 7
      [2595, 395], [2590, 320], [2675, 250], [2720, 250], [2765, 250],
      // 6 → 8
      [2900, 400], [2935, 360], [3080, 410], [3240, 410],
      // 협곡 8 → 9
      [3455, 320], [3505, 300], [3550, 360], [3660, 410], [3750, 410], [3930, 410],
      // 9 → 10 → 통나무
      [4070, 330], [4200, 400], [4270, 400],
      // 11 & 11 → 12
      [4620, 385], [4710, 385], [4865, 390], [4905, 345], [4938, 315],
      // 리프트 · 13 · 13 → 14
      [5030, 280], [5140, 255], [5280, 250], [5370, 250], [5460, 250],
      [5540, 250], [5590, 200],
      // 14
      [5800, 230], [5900, 230], [6000, 230],
      // 14 → 15 · 15 · 15 → 16
      [6190, 270], [6340, 280], [6430, 280], [6520, 280], [6610, 280], [6740, 240],
      // 16 · 골인 직전
      [6900, 280], [6990, 280], [7080, 280], [7200, 280]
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
      facing: 1,
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false,
      jumpSeq: 0, airTime: 0, lastFallVy: 0,
      boost: 1, boostState: 'even', boostMultApplied: 1,
      kinematic: false, respawnInvuln: 0,
      lastPower: 0, charging: false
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
      lastCheckpointTime: 0,
      lastDt: CFG.STEP,
      /* 차지 / 턴 상태 */
      charge: { holder: -1, power: 0 },           // 로컬 조작 원숭이의 차지
      remoteCharge: { charging: false, power: 0 },// 온라인 상대 차지 표시용
      lastJumper: 1,                              // 1 → P1부터 시작
      jumpCount: 0,
      turnOwner: 0,                               // -1 없음, 0/1
      aiEnabled: opts.ai !== false                // 테스트에서는 AI 끄기 가능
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
      m.respawnInvuln = CFG.RESPAWN_INVULN;
      m.airTime = 0; m.lastFallVy = 0; m.facing = 1;
      m.boost = 1; m.boostState = 'even';
      m.charging = false; m.lastPower = 0;
    }
    world.fellLatch = false;
    world.charge.holder = -1; world.charge.power = 0;
    world.remoteCharge.charging = false; world.remoteCharge.power = 0;
    world.lastJumper = 1; // P1(호스트/플레이어)부터 시작
    world.turnOwner = 0;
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
    world.jumpCount = 0;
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
    var epochChanged = false;
    if (snap.ep !== world.epoch) {
      epochChanged = true;
      world.epoch = snap.ep;
      world.checkpoint = snap.cp;
      world.jumpCount = typeof snap.jc === 'number' ? snap.jc : world.jumpCount;
      world.lastJumper = snap.tj != null ? snap.tj : 1;
      resetPositions(world, snap.cp);
      // resetPositions가 lastJumper를 1로 되돌리므로 스냅샷 값 재적용
      world.lastJumper = snap.tj != null ? snap.tj : 1;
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
    // 턴 동기화(점프 카운터 기준 — 오래된 스냅샷이 최신 턴을 덮지 않게)
    if (typeof snap.jc === 'number') {
      if (epochChanged || snap.jc > world.jumpCount) {
        world.jumpCount = snap.jc;
        if (snap.tj != null) world.lastJumper = snap.tj;
      } else if (snap.jc === world.jumpCount && snap.tj != null && snap.authoritative) {
        world.lastJumper = snap.tj;
      }
    }
  }

  /* ---------------------------------------------------------------------
   *  움직이는 발판
   * ------------------------------------------------------------------- */
  function moveOffset(p, t) {
    if (!p.move) return null;
    var mv = p.move;
    var ph = (t / mv.period) * Math.PI * 2 + (mv.phase || 0);
    var f = 0.5 - 0.5 * Math.cos(ph);
    return { x: p.baseX + (mv.dx || 0) * f, y: p.baseY + (mv.dy || 0) * f };
  }
  function platRectAt(p, t) {
    if (!p.move) return { id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, kind: p.kind, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY };
    var off = moveOffset(p, t);
    return { id: p.id, x: off.x, y: off.y, w: p.w, h: p.h, kind: p.kind, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY };
  }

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
   *  턴 규칙
   * ------------------------------------------------------------------- */
  function isEligible(m) { return !!m && m.onGround && !m.hanging; }

  function computeTurn(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var e0 = isEligible(a), e1 = isEligible(b);
    if (world.charge.holder >= 0) {
      var h = world.monkeys[world.charge.holder];
      if (isEligible(h)) return world.charge.holder;
    }
    if (e0 && e1) return world.lastJumper === 0 ? 1 : 0; // 시작(lastJumper=1) → P1(0)
    if (e0) return 0;
    if (e1) return 1;
    return -1;
  }

  /* ---------------------------------------------------------------------
   *  메인 스텝
   * ------------------------------------------------------------------- */
  function step(world, dt, inputs) {
    if (!dt) dt = CFG.STEP;
    world.lastDt = dt;
    var monkeys = world.monkeys;
    var i, m;

    world.time += dt;
    if (world.respawnCooldown > 0) world.respawnCooldown -= dt;

    updatePlatforms(world);
    world.turnOwner = computeTurn(world);

    // 연습 모드: AI 파트너 입력 생성
    if (world.mode === 'practice' && world.aiEnabled) {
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

    // 차지 입력 · 손 떼면 점프 발사
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      var inp = inputs[i] || {};
      if (m.respawnInvuln > 0) m.respawnInvuln -= dt;
      if (m.hangCooldown > 0) m.hangCooldown -= dt;
      var canStand = isEligible(m);

      if (world.charge.holder === i) {
        if (!canStand) {
          cancelCharge(world, i);
        } else if (inp.charge) {
          world.charge.power = Math.min(1, world.charge.power + dt / CFG.CHARGE_TIME);
        } else {
          var pw = world.charge.power;
          world.charge.holder = -1; world.charge.power = 0;
          m.charging = false;
          doChargeJump(world, i, pw, dt);
        }
      } else if (world.charge.holder < 0 && inp.charge) {
        if (canStand && world.turnOwner === i) {
          world.charge.holder = i;
          world.charge.power = Math.min(1, dt / CFG.CHARGE_TIME);
          m.charging = true;
          world.events.push({ type: 'chargeStart', idx: i });
          if (!world.started && i === world.playerIdx) {
            world.started = true; world.startAt = world.time;
            world.events.push({ type: 'start' });
          }
        }
      } else if (world.charge.holder !== i) {
        m.charging = false;
      }
    }

    // 중력
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      m.vy = Math.min(CFG.MAX_FALL, m.vy + CFG.GRAVITY * dt);
    }

    // 줄 장력(고무줄 스프링)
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

    world.turnOwner = computeTurn(world);
    return world;
  }

  function cancelCharge(world, i) {
    world.charge.holder = -1; world.charge.power = 0;
    if (world.monkeys[i]) world.monkeys[i].charging = false;
    world.events.push({ type: 'chargeCancel', idx: i });
  }

  /* ---------------------------------------------------------------------
   *  점프 · 부스트
   * ------------------------------------------------------------------- */
  function computeBoost(world, i) {
    var m = world.monkeys[i], o = world.monkeys[1 - i];
    var dx = m.x - o.x;
    if (dx > CFG.LEAD_EPS) return { mult: CFG.BOOST_LEAD, state: 'lead' };
    if (dx < -CFG.LEAD_EPS) return { mult: CFG.BOOST_TRAIL, state: 'trail' };
    return { mult: 1, state: 'even' };
  }

  function launchVelocity(power) {
    var p = Math.max(0, Math.min(1, power));
    return {
      vx: CFG.JUMP_VX_MIN + (CFG.JUMP_VX_MAX - CFG.JUMP_VX_MIN) * p,
      vy: CFG.JUMP_VY_MIN + (CFG.JUMP_VY_MAX - CFG.JUMP_VY_MIN) * p
    };
  }

  function doChargeJump(world, i, power, dt) {
    var m = world.monkeys[i];
    var o = world.monkeys[1 - i];
    var b = computeBoost(world, i);
    var lv = launchVelocity(power);
    var vx = lv.vx * b.mult;
    var vy = -lv.vy * b.mult;

    // 움직이는 발판에서 뛰면 발판 속도를 살짝 실어준다
    if (m.standingPlat >= 0 && dt > 0) {
      var sp = LEVEL.platforms[m.standingPlat];
      if (sp && sp.move) {
        vx += (sp.dx / dt) * 0.5;
        vy += (sp.dy / dt) * 0.5;
      }
    }

    m.vx = vx;
    m.vy = vy;
    m.onGround = false;
    m.standingPlat = -1;
    m.airTime = 0;
    m.jumpSeq++;
    m.boostMultApplied = b.mult;
    m.lastPower = power;
    m.charging = false;

    world.lastJumper = i;
    world.jumpCount += 1;

    // 매달린 파트너가 있으면 고무줄이 탄성으로 튕겨준다
    if (o.hanging && !o.kinematic) {
      if (o.vy > -CFG.HANG_SNAP) o.vy = -CFG.HANG_SNAP;
      o.vx += vx * 0.12;
    }

    world.events.push({
      type: 'jump', idx: i, power: power, mult: b.mult, state: b.state,
      vx: vx, vy: vy, jc: world.jumpCount
    });
  }

  /* ---------------------------------------------------------------------
   *  줄 물리 (고무줄)
   * ------------------------------------------------------------------- */
  function applyRopeSpring(world, dt) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.hypot(dx, dy) || 0.0001;
    var anyHang = a.hanging || b.hanging;
    var rest = anyHang ? CFG.HANG_REST : CFG.ROPE_REST;
    var stretch = d - rest;
    if (stretch <= 0) return;
    var ux = dx / d, uy = dy / d;
    var rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
    var k = anyHang ? CFG.HANG_K : CFG.ROPE_K;
    var k2 = anyHang ? CFG.HANG_K2 : CFG.ROPE_K2;
    var dampC = anyHang ? CFG.HANG_DAMP : CFG.ROPE_DAMP;
    var f = k * stretch + k2 * stretch * stretch + (rv > 0 ? dampC * rv : 0);
    if (f > 6000) f = 6000;

    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.kinematic) continue;
      var sgn = i === 0 ? 1 : -1;
      var ax = f * ux * sgn, ay = f * uy * sgn;
      if (anyHang && !m.hanging) { ax *= CFG.HANG_ANCHOR_FACTOR; ay *= CFG.HANG_ANCHOR_FACTOR; }
      if (m.onGround) { ax = 0; if (ay > 0) ay = 0; }
      m.vx += ax * dt;
      m.vy += ay * dt;
    }
  }

  function applyRopeCap(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var anyHang = a.hanging || b.hanging;
    var maxLen = anyHang ? CFG.HANG_LEN : CFG.ROPE_MAX;
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.hypot(dx, dy) || 0.0001;
    if (d <= maxLen) return;
    var ux = dx / d, uy = dy / d;
    var excess = d - maxLen;
    var wa = a.kinematic ? 0 : (a.hanging ? 1 : (a.onGround ? 0 : 1));
    var wb = b.kinematic ? 0 : (b.hanging ? 1 : (b.onGround ? 0 : 1));
    var sum = wa + wb;
    if (sum <= 0) return;
    wa /= sum; wb /= sum;

    a.x += ux * excess * wa; a.y += uy * excess * wa;
    b.x -= ux * excess * wb; b.y -= uy * excess * wb;

    // 분리 방향 상대 속도 제거(약한 반발)
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rv = rvx * ux + rvy * uy;
    if (rv > 0) {
      var j = rv * 1.2;
      a.vx += ux * j * wa; a.vy += uy * j * wa;
      b.vx -= ux * j * wb; b.vy -= uy * j * wb;
    }
  }

  function updateRopeMetrics(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    var dx = b.x - a.x, dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var rest = (a.hanging || b.hanging) ? CFG.HANG_REST : CFG.ROPE_REST;
    var stretchPx = Math.max(0, dist - rest);
    var ratio = stretchPx / rest;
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
   *  이동 · 충돌 (단일 바디 — 시뮬레이션에서도 재사용)
   * ------------------------------------------------------------------- */
  function moveBody(m, plats, dt) {
    var hw = m.halfW, hh = m.halfH;
    var wasOnGround = m.onGround;
    var preVy = m.vy;
    var k, p;

    // 가로 이동
    if (m.vx !== 0) {
      var nx = m.x + m.vx * dt;
      for (k = 0; k < plats.length; k++) {
        p = plats[k];
        if (nx + hw > p.x && nx - hw < p.x + p.w && m.y + hh > p.y + 1.5 && m.y - hh < p.y + p.h) {
          if (m.vx > 0) nx = p.x - hw; else nx = p.x + p.w + hw;
          m.vx = 0;
          break;
        }
      }
      m.x = nx;
    }

    // 세로 이동
    var oldFeet = m.y + hh;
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
        if (m.y - hh >= p.y + p.h - 2.5 && ny - hh <= p.y + p.h) {
          ny = p.y + p.h + hh; m.vy = 0; bonk = true;
        }
      }
    }
    m.y = ny;

    if (landedOn >= 0) {
      m.onGround = true;
      m.standingPlat = landedOn;
      m.airTime = 0;
      m.lastFallVy = 0;
      m.vx = 0; // 착지 후 미끄러지지 않음(이동 입력 없음)
      if (!wasOnGround && preVy > 380) {
        return { type: 'land', hard: preVy > 1250, vy: preVy };
      }
      return null;
    }
    m.onGround = false;
    m.standingPlat = -1;
    m.airTime += dt;
    m.lastFallVy = preVy;
    if (bonk) return { type: 'bonk' };
    return null;
  }

  function moveMonkey(world, m, dt) {
    var ev = moveBody(m, LEVEL.platforms, dt);
    if (ev) {
      if (ev.type === 'land') world.events.push({ type: 'land', idx: m.idx, hard: ev.hard, vy: ev.vy });
      else if (ev.type === 'bonk') world.events.push({ type: 'bonk', idx: m.idx });
    }
    // 낙하 중 데드존 아래로 너무 멀리 가면 좌표 제한(무한 낙하 방지)
    if (m.y > CFG.DEATH_Y + 220) { m.y = CFG.DEATH_Y + 220; if (m.vy > 0) m.vy = 0; }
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
        // 펜듈럼 최대 줄 길이 유지
        var dx = m.x - o.x, dy = m.y - o.y;
        var d = Math.hypot(dx, dy) || 1;
        if (d > CFG.HANG_LEN) {
          m.x = o.x + dx / d * CFG.HANG_LEN;
          m.y = o.y + dy / d * CFG.HANG_LEN;
          var nx = dx / d, ny = dy / d;
          var rad = m.vx * nx + m.vy * ny;
          if (rad > 0) { m.vx -= nx * rad; m.vy -= ny * rad; }
        }
        // 고무줄 댐핑
        var dampF = Math.max(0, 1 - CFG.HANG_DAMP * dt);
        m.vx *= dampF; m.vy *= dampF;
        if (m.y > dm + 220) { m.y = dm + 220; if (m.vy > 0) m.vy = 0; }

        // 발판과의 충돌: 위에서 끌려 올라오면 착지, 옆벽이면 밀어내기
        for (var k = 0; k < plats.length; k++) {
          var p = plats[k];
          if (m.x + m.halfW > p.x && m.x - m.halfW < p.x + p.w &&
              m.y + m.halfH > p.y && m.y - m.halfH < p.y + p.h) {
            if (m.y < p.y) {
              m.y = p.y - m.halfH; m.vy = 0; m.vx = 0; m.onGround = true; m.standingPlat = p.id;
            } else {
              if (m.x < p.x + p.w * 0.5) { m.x = p.x - m.halfW; if (m.vx > 0) m.vx = 0; }
              else { m.x = p.x + p.w + m.halfW; if (m.vx < 0) m.vx = 0; }
            }
          }
        }

        if (m.onGround) {
          m.hanging = false; m.hangTime = 0; m.hangCooldown = CFG.HANG_COOLDOWN;
        } else {
          m.standingPlat = -1;
          if (o.hanging || o.y > dm) ev.push({ type: 'bothFell', idx: i });
          continue;
        }
      }

      // 줄이 팽팽해지거나 데드존에 들어가면 매달림
      if (!m.hanging && m.hangCooldown <= 0) {
        var ddx = m.x - o.x, ddy = m.y - o.y;
        var dist = Math.hypot(ddx, ddy);
        var partnerSafe = !o.hanging && o.y < dm - 20 && o.y < m.y - 40;
        var below = m.y > o.y + 60;
        var catchNow = !m.onGround && below && partnerSafe && (m.y > dm || dist > CFG.HANG_LEN) && m.vy > -150;
        if (catchNow) {
          m.hanging = true;
          m.hangTime = 0;
          m.wasHanging = true;
          m.onGround = false;
          m.standingPlat = -1;
          if (dist > CFG.HANG_LEN) {
            var ux = ddx / dist, uy = ddy / dist;
            m.x = o.x + ux * CFG.HANG_LEN;
            m.y = o.y + uy * CFG.HANG_LEN;
            var rad2 = m.vx * ux + m.vy * uy;
            if (rad2 > 0) { m.vx -= ux * rad2; m.vy -= uy * rad2; }
          }
          ev.push({ type: 'hang', idx: i });
        } else if (m.y > dm && !partnerSafe && !o.hanging && o.y > dm - 20) {
          // 둘 다 데드존으로 추락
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
   *  점프 예측 시뮬레이션 (AI · 봇 플래너용)
   *  현재 상태에서 power로 점프하면 어디에 착지하는지 실제 물리와 같은 식으로 미리 계산.
   *  파트너가 착지(앵커) 또는 매달림 상태일 때 정확하도록 모델링.
   * ------------------------------------------------------------------- */
  function simulateJump(world, i, power, opts) {
    opts = opts || {};
    var maxT = opts.maxT || 2.4;
    var dt = CFG.STEP;
    var m0 = world.monkeys[i], o0 = world.monkeys[1 - i];
    if (!isEligible(m0)) return null;

    var b = computeBoost(world, i);
    var lv = launchVelocity(power);
    var sm = {
      idx: i, x: m0.x, y: m0.y, vx: lv.vx * b.mult, vy: -lv.vy * b.mult,
      halfW: m0.halfW, halfH: m0.halfH, onGround: false, standingPlat: -1,
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false,
      kinematic: false, jumpSeq: 0, respawnInvuln: 0
    };
    if (m0.standingPlat >= 0 && dt > 0) {
      var sp0 = LEVEL.platforms[m0.standingPlat];
      if (sp0 && sp0.move) { sm.vx += (sp0.dx / dt) * 0.5; sm.vy += (sp0.dy / dt) * 0.5; }
    }
    var so = {
      idx: 1 - i, x: o0.x, y: o0.y, vx: o0.vx, vy: o0.vy,
      halfW: o0.halfW, halfH: o0.halfH,
      onGround: !!o0.onGround, standingPlat: o0.standingPlat,
      hanging: !!o0.hanging, hangTime: o0.hangTime || 0, hangCooldown: 0, wasHanging: false,
      kinematic: false, jumpSeq: 0, respawnInvuln: 0
    };
    // 파트너가 공중이면 실제 궤도를 모르므로 현재 속도로 자유낙하시킨다.
    var sim = { time: world.time, lastJumper: i };
    var platsCache = [];
    var t = 0;
    var maxSteps = Math.ceil(maxT / dt);
    var hitPlatform = null;

    for (var s = 0; s < maxSteps; s++) {
      sim.time += dt; t += dt;
      // 발판 위치(움직이는 발판은 시간에 따라 예측)
      platsCache.length = 0;
      for (var k = 0; k < LEVEL.platforms.length; k++) platsCache.push(platRectAt(LEVEL.platforms[k], sim.time));

      // 중력
      sm.vy = Math.min(CFG.MAX_FALL, sm.vy + CFG.GRAVITY * dt);
      if (!so.onGround) so.vy = Math.min(CFG.MAX_FALL, so.vy + CFG.GRAVITY * dt);

      // 고무줄 스프링 (sim 전용 페어)
      ropePairStep(sm, so, dt);

      // 이동
      if (so.onGround) {
        // 착지한 파트너는 앵커. 움직이는 발판 위면 같이 움직여 준다.
        if (so.standingPlat >= 0) {
          var pp = platsCache[so.standingPlat];
          if (pp && pp.move) {
            var prev = platRectAt(LEVEL.platforms[so.standingPlat], sim.time - dt);
            so.x += pp.x - prev.x; so.y += pp.y - prev.y;
          }
        }
      } else {
        moveBody(so, platsCache, dt);
      }
      var ev = moveBody(sm, platsCache, dt);
      if (sm.onGround) {
        hitPlatform = sm.standingPlat;
        return { landPlat: hitPlatform, landX: sm.x, landY: sm.y, time: t, power: power, mult: b.mult };
      }

      // 매달림 / 구출 (시뮬레이션용 간이 처리)
      for (var q = 0; q < 2; q++) {
        var mm = q === 0 ? sm : so, oo = q === 0 ? so : sm;
        if (mm.hanging) {
          var dxh = mm.x - oo.x, dyh = mm.y - oo.y;
          var dh = Math.hypot(dxh, dyh) || 1;
          if (dh > CFG.HANG_LEN) {
            mm.x = oo.x + dxh / dh * CFG.HANG_LEN;
            mm.y = oo.y + dyh / dh * CFG.HANG_LEN;
            var nxh = dxh / dh, nyh = dyh / dh;
            var radh = mm.vx * nxh + mm.vy * nyh;
            if (radh > 0) { mm.vx -= nxh * radh; mm.vy -= nyh * radh; }
          }
          var dampS = Math.max(0, 1 - CFG.HANG_DAMP * dt);
          mm.vx *= dampS; mm.vy *= dampS;
          // 발판 착지(구출)
          for (var kk = 0; kk < platsCache.length; kk++) {
            var pk = platsCache[kk];
            if (mm.x + mm.halfW > pk.x && mm.x - mm.halfW < pk.x + pk.w &&
                mm.y + mm.halfH > pk.y && mm.y - mm.halfH < pk.y + pk.h) {
              if (mm.y < pk.y) {
                mm.y = pk.y - mm.halfH; mm.vy = 0; mm.vx = 0;
                mm.onGround = true; mm.standingPlat = pk.id; mm.hanging = false;
                if (mm === sm) return { landPlat: pk.id, landX: sm.x, landY: sm.y, time: t, power: power, mult: b.mult, rescued: so.wasHanging };
              } else {
                if (mm.x < pk.x + pk.w * 0.5) { mm.x = pk.x - mm.halfW; if (mm.vx > 0) mm.vx = 0; }
                else { mm.x = pk.x + pk.w + mm.halfW; if (mm.vx < 0) mm.vx = 0; }
              }
            }
          }
        }
        if (!mm.hanging) {
          var dd = Math.hypot(mm.x - oo.x, mm.y - oo.y);
          var safeO = !oo.hanging && oo.y < CFG.DEATH_Y - 20 && oo.y < mm.y - 40;
          if (!mm.onGround && mm.y > oo.y + 60 && safeO && (mm.y > CFG.DEATH_Y || dd > CFG.HANG_LEN) && mm.vy > -150) {
            mm.hanging = true; mm.wasHanging = true; mm.onGround = false; mm.standingPlat = -1; mm.hangTime = 0;
            if (mm === sm) return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, power: power, mult: b.mult, hung: true };
          }
        }
      }
      if (sm.y > CFG.DEATH_Y + 80) {
        return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, power: power, mult: b.mult, dead: true };
      }
    }
    return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, power: power, mult: b.mult, timeout: true };
  }

  function ropePairStep(a, b, dt) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var d = Math.hypot(dx, dy) || 0.0001;
    var anyHang = a.hanging || b.hanging;
    var rest = anyHang ? CFG.HANG_REST : CFG.ROPE_REST;
    var stretch = d - rest;
    if (stretch > 0) {
      var ux = dx / d, uy = dy / d;
      var rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      var k = anyHang ? CFG.HANG_K : CFG.ROPE_K;
      var k2 = anyHang ? CFG.HANG_K2 : CFG.ROPE_K2;
      var dampC = anyHang ? CFG.HANG_DAMP : CFG.ROPE_DAMP;
      var f = k * stretch + k2 * stretch * stretch + (rv > 0 ? dampC * rv : 0);
      if (f > 6000) f = 6000;
      for (var i = 0; i < 2; i++) {
        var m = i === 0 ? a : b;
        if (m.hanging === false && anyHang) {
          // 앵커 쪽
        }
        var sgn = i === 0 ? 1 : -1;
        var ax = f * ux * sgn, ay = f * uy * sgn;
        if (anyHang && !m.hanging) { ax *= CFG.HANG_ANCHOR_FACTOR; ay *= CFG.HANG_ANCHOR_FACTOR; }
        if (m.onGround) { if (ay > 0) ay = 0; ax = 0; }
        m.vx += ax * dt; m.vy += ay * dt;
      }
    }
    // 하드 캡
    var maxLen = anyHang ? CFG.HANG_LEN : CFG.ROPE_MAX;
    if (d > maxLen) {
      var ux2 = dx / d, uy2 = dy / d;
      var excess = d - maxLen;
      var wa = a.onGround ? 0 : 1, wb = b.onGround ? 0 : 1;
      var sum = wa + wb;
      if (sum > 0) {
        wa /= sum; wb /= sum;
        a.x += ux2 * excess * wa; a.y += uy2 * excess * wa;
        b.x -= ux2 * excess * wb; b.y -= uy2 * excess * wb;
        var rv2 = (b.vx - a.vx) * ux2 + (b.vy - a.vy) * uy2;
        if (rv2 > 0) {
          var j = rv2 * 1.2;
          a.vx += ux2 * j * wa; a.vy += uy2 * j * wa;
          b.vx -= ux2 * j * wb; b.vy -= uy2 * j * wb;
        }
      }
    }
  }

  /* ---------------------------------------------------------------------
   *  AI · 봇 플래너
   * ------------------------------------------------------------------- */
  function createAI() {
    return { charging: false, power: 0.5, lastPlanPower: -1 };
  }

  /**
   * 현재 상태에서 가장 멀리(그러나 안전하게) 착지하는 차지 파워를 찾는다.
   * 착지 가능한 파워가 없으면 null.
   */
  function planJump(world, i) {
    var m = world.monkeys[i];
    if (!isEligible(m)) return null;
    var cands = [];
    var p;
    // 후보 파워 스캔 (0.10 ~ 1.00, 0.05 간격)
    for (p = 0.10; p <= 1.0001; p += 0.05) {
      var pw = Math.min(1, Math.round(p * 100) / 100);
      var out = simulateJump(world, i, pw);
      if (!out || out.landPlat < 0) continue;
      var progress = out.landX - m.x;
      if (progress < 8) continue; // 제자리 점프는 제외
      var plat = LEVEL.platforms[out.landPlat];
      var pr = platRectAt(plat, world.time + out.time);
      cands.push({
        power: pw, x: out.landX, y: out.landY, plat: out.landPlat, time: out.time,
        roomR: (pr.x + pr.w) - out.landX, roomL: out.landX - pr.x
      });
    }
    if (!cands.length) return null;
    // 오른쪽 22px · 왼쪽 6px 이상 여유가 있는 착지 우선
    var safe = [];
    for (var c = 0; c < cands.length; c++) {
      if (cands[c].roomR >= 22 && cands[c].roomL >= 6) safe.push(cands[c]);
    }
    var pool = safe.length ? safe : cands;
    pool.sort(function (a, b) { return b.x - a.x; });
    var best = pool[0];
    // 파워를 한 단계(0.05) 낮춰도 같은 발판에 여유롭게 착지하면 살짝 낮춘다
    if (best.power > 0.2) {
      var lower = Math.round((best.power - 0.05) * 100) / 100;
      var lo = simulateJump(world, i, lower);
      if (lo && lo.landPlat === best.plat) {
        var lp = platRectAt(LEVEL.platforms[lo.landPlat], world.time + lo.time);
        if ((lp.x + lp.w) - lo.landX >= 16 && (lo.landX - lp.x) >= 4) {
          best = { power: lower, x: lo.landX, y: lo.landY, plat: lo.landPlat, time: lo.time };
        }
      }
    }
    return { power: best.power, x: best.x, y: best.y, plat: best.plat, time: best.time };
  }

  function stepAI(world, dt) {
    var input = { charge: false };
    var p = world.monkeys[0], ai = world.monkeys[1], a = world.ai;
    if (world.cleared || ai.kinematic) return input;

    // AI가 차지 중이면 목표 파워까지 홀드 후 손 떼기
    if (world.charge.holder === 1) {
      var stepPow = dt / CFG.CHARGE_TIME;
      if (a.power >= 0.98) {
        if (world.charge.power < 1) { input.charge = true; return input; }
      } else if (world.charge.power + stepPow * 0.6 < a.power) {
        input.charge = true; return input;
      }
      input.charge = false;
      a.charging = false;
      return input;
    }

    a.charging = false;
    if (!isEligible(ai)) return input;
    if (world.turnOwner !== 1) return input;
    // 플레이어가 공중이면 착지/매달림을 기다린 뒤 계획한다
    if (!(p.onGround || p.hanging)) return input;

    var plan = planJump(world, 1);
    if (!plan) return input;
    a.power = plan.power;
    a.charging = true;
    input.charge = true;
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
      t: world.time,
      tj: world.lastJumper,
      jc: world.jumpCount
    };
  }

  /* 호환용 유틸 (테스트/디버그) */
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
  function jumpReach(dy, mult) {
    var v0 = CFG.JUMP_VY_MAX * (mult || 1);
    var vx = CFG.JUMP_VX_MAX * (mult || 1);
    var g = CFG.GRAVITY;
    var disc = v0 * v0 - 2 * g * (dy || 0);
    if (disc < 0) return 0;
    var t = (v0 + Math.sqrt(disc)) / g;
    return vx * t;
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
    platRectAt: platRectAt,
    step: step,
    computeBoost: computeBoost,
    computeTurn: computeTurn,
    isEligible: isEligible,
    launchVelocity: launchVelocity,
    getStats: getStats,
    supportNear: supportNear,
    platformUnderFoot: platformUnderFoot,
    jumpReach: jumpReach,
    simulateJump: simulateJump,
    planJump: planJump
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
