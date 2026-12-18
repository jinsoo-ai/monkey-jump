/* =========================================================================
 *  🐒 몽키 점프 v13 — 게임 엔진 (홀드 점프 · 완만한 사선 상승/사선 낙하 · 턴 교대 · "어이!" · 고무줄 탄성 물리 · AI)
 *  DOM 비의존 순수 로직. 브라우저와 헤드리스 테스트(QuickJS)에서 함께 쓴다.
 *
 *  v13 핵심
 *   - 구출 후 턴 판정: 구출에 성공하면 lastJumper를 피구출자로 두어, 발이 땅에 닿아 있는
 *     구출한 원숭이가 다음 점프를 이어 가게 한다 (구출된 쪽은 착지 전까지 절대 턴을 갖지 않는다).
 *   - Stage 1~5 확장: 가을 낮 숲(1) · 황혼 노을 숲(2) · 안개 청록 숲(3, 고무줄 장력 추리) ·
 *     별빛 밤 숲(4, 우회·타이밍 퍼즐) · 황금 구름 정상(5, 종합 협동 퍼즐).
 *   - createWorld/resetRun이 1~5 어느 스테이지에서든 시작할 수 있게 일반화. 체크포인트 도달·부활은 그대로.
 *
 *  v9 핵심 (줄 장력·영향 보완 — 참고 영상 f_003·f_050·f_070·f_090 재분석)
 *   - 점프 각도는 v8의 완만한 아치를 유지(초기 상승 38.4°, 홀드 궤적 36°, 사선 하강 50~60°).
 *   - 고무줄이 팽팽해지는 구간을 더 이르고(ratio 0.24) 강하게(TAUT_K 4.8·TAUT_K2 0.032) 만들어
 *     줄이 실제로 서로를 끌어당기고 호를 그리며 스윙·반동한다.
 *   - 팽팽한 줄 상태에서 점프하면 줄 방향 탄성 킥(tautLaunchKick)이 붙어, 뒤처진 원숭이는
 *     줄에 이끌려 더 힘차게 튕겨 오르고 앞선 원숭이는 뒤로 당겨진다. simulateJump/ropePairStep이
 *     step()과 같은 함수를 써서 예측이 정확히 일치한다.
 *   - 줄이 팽팽해지는 순간 'twang' 이벤트(소리·연출용)가 발생한다.
 *
 *  v8 물리 요약 (참고 영상 f_007·f_015·f_019·f_023 궤적 재분석)
 *   - 좌/우 이동 없음. 누르는 '그 순간' 즉시 이륙(vx, vy 발사)!
 *   - 누르고 있는 동안(최대 HOLD_TIME)은 중력이 아주 약해(HOLD_GRAVITY=120) 대각선
 *     위로 일정하게 뻗어 나간다(가로 속도 등속, HOLD_ACCEL_X=0).
 *     v8: 상승각을 낮춰(초기 약 38.4°, 홀드 궤적 약 36.0°) v7(53.8°)처럼 하늘로 치솟지 않고
 *     앞으로 길게 뻗는다(JUMP_VX=460, JUMP_VY=365).
 *   - 손을 떼는 순간(또는 최대 홀드 도달)에도 궤적은 꼭짓점을 살리되 수직 추락은 아니다:
 *       vx *= RELEASE_VX_MULT(0.68) — 앞으로 가는 탄력을 2/3 이상 유지
 *       vy < 0(아직 상승 중)이면 vy = max(vy * 0.32, 40) — 상승 기세를 부드럽게 꺾는다
 *     이후 GRAVITY=2600의 중력으로 꼭짓점→착지까지 약 57°의 사선 아치로 미끄러지듯 내려온다
 *     (v7은 ×0.26·×0.15·GRAVITY 3600으로 81°에 가까운 수직 추락이었다).
 *   - simulateJump()/jumpReach()는 step()의 이 꺾임 로직을 그대로 복제해 AI가
 *     착지점을 정확히 예측한다.
 *   - 턴 교대: A가 누르고(추진 중) 있는 동안 B는 못 뛰고, A가 손을 뗐을 때부터
 *     착지해 있는 B가 점프 가능. 공중/매달린 원숭이는 턴을 갖지 못한다.
 *   - 차례가 아닌데 성급하게 누르면 "어이!!" 이벤트(eoi)가 터진다.
 *   - 고무줄: 평소엔 U자로 부드럽게 출렁이고, 일정 거리 이상 벌어지면(ratio >
 *     ROPE_TAUT_START) 점점 팽팽해지며 강성·반발이 커져 탄성 스냅이 살아난다.
 *     떨어져 매달리면(hanging) 강한 탄성으로 위 원숭이의 점프에 끌려 올라와
 *     발판에 착지하면 구출 성공.
 * ========================================================================= */
(function (global) {
  'use strict';

  var CFG = {
    GRAVITY: 2600,            // 손을 뗀 뒤(추진 종료 후) 일반 중력 — v8: 사선 낙하 아치가 살아나는 완만한 중력
    MAX_FALL: 1900,
    HALF_W: 14,
    HALF_H: 18,

    /* ── 홀드 점프 (v8: 완만한 대각선 상승 → 손 떼면 사선 아치로 자연 낙하) ── */
    JUMP_VX: 460,             // 누르는 동안 일정한 전진(가로) 속도 (등속) — v8: 380→460
    JUMP_VY: 365,             // 누르는 순간 상승 발사 속도 — v8: 520→365 (상승각 53.8°→38.4°, 홀드 궤적 약 36.0°)
    HOLD_TIME: 0.50,          // 최대 홀드(추진) 시간(초) — 이만큼 누르면 최대 비거리
    HOLD_GRAVITY: 120,        // 홀드 중 아주 약한 중력 — 거의 직선에 가까운 대각선 상승
    HOLD_ACCEL_X: 0,          // 홀드 중 전진 가속 없음 — 처음부터 끝까지 등속
    HOLD_VX_MAX: 460,         // 전진 속도 기준값(부스트 포함)
    HOLD_VX_HARD: 640,        // v9: 홀드 중 가로 속도 안전 상한 — 줄 탄성·킥이 더해지면 이 상한까지만 허용(기본 속도 460은 그대로 유지)
    HOLD_MAX_VY: 420,         // 홀드 중 하강 속도 상한(안전장치)
    RELEASE_VX_MULT: 0.68,    // v8: 손 떼는 순간 가로 속도 ×0.68 — 앞으로 가는 탄력을 살려 사선 하강
    RELEASE_VY_MULT: 0.32,    // v8: 아직 상승 중(vy<0)이면 상승 속도를 ×0.32로 부드럽게 꺾는다
    RELEASE_VY_MIN: 40,       // 손 떼는 즉시 최소 이만큼은 아래로(하강 시작)
    EOI_COOLDOWN: 0.28,       // "어이!" 연타 방지 쿨다운(초)

    /* ── 고무줄(평소) ──────────────────────────────────────── */
    ROPE_REST: 230,           // 줄 기본 길이(restLength) — 이보다 짧으면 U자로 처짐
    ROPE_MAX: 380,            // 하드 캡
    ROPE_K: 2.6,              // 선형 장력 계수 (기본)
    ROPE_K2: 0.014,           // 2차(비선형) 장력 계수 (기본)
    ROPE_DAMP: 2.2,
    ROPE_TAUT_START: 0.24,    // v9: 팽팽함(물리 강성 ↑) 시작 비율 — 더 이르게 조여든다 (v8 0.30)
    ROPE_TAUT_FULL: 0.58,     // v9: 최대 팽팽함(장력 강성 100%) 도달 비율 (≈ 하드 캡 380px, v8 0.65)
    ROPE_VIS_START: 0.08,     // 시각적 텐션(오렌지빛) 시작 비율 — 물리 강성보다 살짝 먼저 붉게 조여 보인다
    ROPE_TAUT_K: 4.8,         // v9: 팽팽할 때 추가 선형 강성 (v8 3.4 — 줄이 서로를 끌어당기는 힘 ↑)
    ROPE_TAUT_K2: 0.032,      // v9: 팽팽할 때 추가 2차 강성 (v8 0.022)
    ROPE_TAUT_DAMP: 4.0,      // 팽팽할 때 추가 감쇠
    ROPE_BOUNCE: 1.62,        // v9: 하드 캡 반발 계수 — 튕겨 돌아오는 탄성 ↑ (v8 1.45)
    TAUT_LAUNCH_BOOST: 120,   // v9: 팽팽한 줄 상태에서 점프할 때 줄 방향(상대 쪽)으로 받는 탄성 킥(px/s)
    TAUT_LAUNCH_MIN_RATIO: 0.24, // 이 비율 이상 늘어나 있으면 점프 순간 탄성 킥이 붙는다
    TAUT_ANCHOR_KICK: 0.30,   // 공중 파트너가 받는 반대 방향 반동 비율

    /* ── 매달림 · 구출 ─────────────────────────────────────── */
    HANG_REST: 110,           // 매달렸을 때 고무줄이 조여드는 길이
    HANG_LEN: 300,            // 매달림 최대 줄 길이(펜듈럼)
    HANG_K: 40,               // 매달림 장력 (강한 고무줄)
    HANG_K2: 0.03,
    HANG_DAMP: 2.6,
    HANG_ANCHOR_FACTOR: 0.08, // 위 원숭이(앵커)가 받는 반동 비율
    HANG_SNAP: 250,           // 위 원숭이가 점프할 때 매달린 쪽이 받는 탄성 튕김
    HANG_GRAVITY_MULT: 0.5,   // 매달린 원숭이에 작용하는 유효 중력 배율 — 고무줄이 무게를 받쳐줘 일반 중력(2600)에서도 구출 점프가 가능하도록
    HANG_COOLDOWN: 0.35,
    DEATH_Y: 700,             // 데드존

    /* ── 선/후발 보정 ──────────────────────────────────────── */
    LEAD_EPS: 10,
    BOOST_LEAD: 0.90,         // 앞선 원숭이 점프력 -10%
    BOOST_TRAIL: 1.10,        // 뒤처진 원숭이 점프력 +10%

    RESPAWN_INVULN: 0.7,
    STEP: 1 / 60,

    /* ── v11: 멀티 스테이지 ─────────────────────────────── */
    STAGE_CLEAR_TIME: 1.6      // Stage 클리어 연출(클리어 배너) 후 다음 Stage로 자동 전환까지(초)
  };

  /* ---------------------------------------------------------------------
   *  레벨 데이터 (차지 점프 거리·고무줄 길이에 맞춰 재밸런싱)
   * ------------------------------------------------------------------- */
  // v7: style — 'ground'(기본 흙+잔디) · 'pillar'(굵은 흙 기둥) · 'plank'(얇은 나무 판자) · 'blue'(파란 움직이는 발판)
  function P(x, y, w, h, kind, move, style) {
    return { x: x, y: y, w: w, h: h, kind: kind || 'ground', move: move || null, style: style || null };
  }
  function B(x, y) { return { x: x, y: y }; }

  /* v11: 독립된 스테이지 구조 (Stage 1 → Stage 2) — v13에서 Stage 1~5로 확장
   *   - Stage 1 : 가을 낮 숲 — 입문 코스(11개 발판 · 체크포인트 2개 · 골인)
   *   - Stage 2 : 황혼/노을 숲 — 완전히 새로운 지형(연속 나무판자 · 수평·수직 무빙 발판 조합 ·
   *               2인용 넓은 무빙 발판 · 고지대 보너스 바나나 루트 · 절벽 점프 구간) */
  var STAGES = [
    {
      id: 1,
      name: '가을 낮 숲',
      theme: 'autumn',
      width: 4100,
      deathY: CFG.DEATH_Y,
      platforms: [
        // ── 구간 1 : 출발 & 적응 ────────────────────────────
        P(0,    520, 560, 420, 'ground'),   // 0  출발
        P(680,  520, 360, 420, 'ground'),   // 1  (간격 120)
        P(1160, 480, 360, 460, 'ground'),   // 2  (간격 120, +40)  CP1
        // ── 구간 2 : 나무 판자 · 흙 기둥 다리 & 고지대 바나나 ──
        P(1640, 480, 150, 26, 'stone', null, 'plank'),   // 3  (120) 얇은 나무 판자
        P(1910, 480, 150, 26, 'stone', null, 'pillar'),  // 4  (120) 굵은 흙 기둥
        P(2180, 450, 150, 26, 'stone', null, 'plank'),   // 5  (120, +30) 얇은 나무 판자
        P(2450, 450, 340, 420, 'ground'),                // 6  (120)  CP2
        P(2680, 310, 170, 22, 'stone', null, 'plank'),   // 7  보너스 고지대 (+140) 나무 판자 — 광장 왼쪽에서 풀홀드로 올라탄다
        // ── 구간 3 : 고무줄 협곡 & 무빙 발판 & 골인 ──────────
        P(2890, 470, 320, 420, 'ground'),                // 8  (100, -20)
        P(3330, 470, 130, 26, 'log', { dx: 50, dy: 0, period: 4.0, phase: 0 }, 'blue'),   // 9 수평 무빙 발판
        P(3620, 440, 420, 420, 'ground')                 // 10 (110~160, +30)  결승 골인
      ],
      checkpoints: [
        { x: 0,    y: 520, name: '출발',         spawn: [B(150, 502),  B(230, 502)] },
        { x: 1200, y: 480, name: '체크포인트 1', spawn: [B(1210, 462), B(1280, 462)] },
        { x: 2480, y: 450, name: '체크포인트 2', spawn: [B(2490, 432), B(2560, 432)] }
      ],
      goal: { x: 3880, y: 440 },
      bananasRaw: [
        // 출발 & 1
        [300, 412], [345, 405], [626, 360], [820, 415], [860, 415],
        // 1 → 2 (오르막 아치)
        [1085, 395], [1120, 345], [1155, 395], [1270, 400], [1350, 400],
        // 좁은 판자 위 (2 → 3 → 4 → 5 → 6)
        [1585, 360], [1855, 360], [2125, 330], [2395, 330],
        // 광장 6 & 보너스 고지대 7
        [2495, 395], [2600, 300], [2700, 250], [2750, 250], [2800, 250],
        // 6 → 8
        [2840, 400], [2930, 410], [3100, 410],
        // 8 → 9 → 10
        [3260, 320], [3305, 300], [3350, 350], [3690, 380], [3770, 380],
        // 10 · 골인 직전
        [3860, 330], [3960, 330]
      ]
    },
    {
      id: 2,
      name: '황혼 노을 숲',
      theme: 'dusk',
      width: 5020,
      deathY: CFG.DEATH_Y,
      platforms: [
        // ── 구간 1 : 노을 입구 · 연속 나무판자 오르막 ─────────
        P(0,    520, 520, 420, 'ground'),   // 0  출발
        P(640,  500, 220, 440, 'ground'),   // 1  (120, +20)
        P(980,  500, 150, 26, 'stone', null, 'plank'),   // 2  (120) 나무 판자
        P(1250, 470, 150, 26, 'stone', null, 'plank'),   // 3  (120, +30) 나무 판자
        P(1520, 440, 150, 26, 'stone', null, 'plank'),   // 4  (120, +30) 나무 판자
        P(1790, 470, 300, 420, 'ground'),                // 5  (120, -30)  CP1
        P(2020, 330, 170, 22, 'stone', null, 'plank'),   // 6  고지대 보너스 바나나 루트 (+140) — 광장 왼쪽에서 풀홀드로 올라탄다
        // ── 구간 2 : 수평 무빙 + 수직 리프트 조합 ─────────────
        P(2230, 470, 130, 26, 'log', { dx: 45, dy: 0, period: 3.8, phase: 0 }, 'blue'),   // 7 수평 무빙 발판
        P(2540, 440, 180, 26, 'lift', { dx: 0, dy: 110, period: 4.2, phase: 0 }, 'blue'), // 8 수직 리프트 (440↔550)
        P(2860, 470, 300, 420, 'ground'),                // 9  (140)  CP2
        // ── 구간 3 : 리드미컬 절벽 점프 & 2인용 넓은 무빙 ─────
        P(3290, 470, 140, 26, 'log', { dx: 35, dy: 0, period: 3.4, phase: 0 }, 'blue'),   // 10 2인용 넓은 무빙 발판
        P(3560, 440, 170, 26, 'stone', null, 'plank'),   // 11 (95~130, +30) 나무 판자
        P(3840, 500, 300, 420, 'ground'),                // 12 (110, -60)  CP3
        // ── 구간 4 : 결승 스퍼트 & 골인 ─────────────────────
        P(4260, 480, 140, 26, 'log', { dx: 40, dy: 0, period: 3.6, phase: 0.8 }, 'blue'), // 13 수평 무빙 발판
        P(4560, 460, 420, 420, 'ground')                 // 14 (120~160, +20)  결승 골인
      ],
      checkpoints: [
        { x: 0,    y: 520, name: '출발',         spawn: [B(130, 502),  B(210, 502)] },
        { x: 1820, y: 470, name: '체크포인트 1', spawn: [B(1830, 452), B(1900, 452)] },
        { x: 2890, y: 470, name: '체크포인트 2', spawn: [B(2900, 452), B(2970, 452)] },
        { x: 3870, y: 500, name: '체크포인트 3', spawn: [B(3880, 482), B(3950, 482)] }
      ],
      goal: { x: 4870, y: 460 },
      bananasRaw: [
        // 출발 & 1
        [300, 412], [345, 405], [590, 360], [740, 400], [790, 400],
        // 1 → 2 → 3 → 4 (연속 나무판자 오르막)
        [925, 395], [960, 345], [995, 395], [1195, 360], [1280, 370],
        [1465, 330], [1550, 335], [1735, 350], [1830, 390],
        // 광장 5 & 보너스 고지대 6
        [1940, 395], [2040, 270], [2090, 270], [2140, 270],
        // 5 → 7 (수평 무빙)
        [2150, 370], [2250, 410], [2360, 350],
        // 7 → 8 (수직 리프트) → 9
        [2450, 350], [2630, 370], [2810, 400], [2950, 410], [3100, 410],
        // 9 → 10 (2인용 무빙) → 11 → 12
        [3230, 360], [3340, 385], [3480, 330], [3640, 360],
        [3790, 400], [3900, 430], [4020, 430],
        // 12 → 13 → 14 (골인)
        [4190, 400], [4310, 410], [4400, 410], [4510, 380], [4660, 390], [4760, 390], [4860, 390]
      ]
    },
    {
      /* v13: Stage 3 · 안개 청록 숲 — 고무줄 장력 추리
       *   구간 A: 간격 340 절벽(직접 점프 불가) → 위쪽 작은 판자(5번)로 먼저 건넌 뒤,
       *           먼저 간 파트너를 앵커로 고무줄 장력을 걸어 건너거나(탄성 킥·끌어당김) 판자를 따라 건넌다.
       *   구간 B: 간격 330 절벽(판자 없음) → 앞 원숭이가 매달리고, 뒤 원숭이가 건너가 줄로 끌어올려 구출하며 둘 다 건넌다. */
      id: 3,
      name: '안개 청록 숲',
      theme: 'mist',
      width: 5300,
      deathY: CFG.DEATH_Y,
      platforms: [
        // ── 구간 1 : 안개 입구 · 적응 ─────────────────────────
        P(0,    520, 520, 420, 'ground'),   // 0 출발
        P(640,  500, 220, 440, 'ground'),   // 1 (120, +20)
        P(980,  480, 150, 26, 'stone', null, 'plank'),   // 2 (120, +20) 나무 판자
        P(1250, 470, 150, 26, 'stone', null, 'plank'),   // 3 (120, +10) 나무 판자
        P(1520, 460, 260, 420, 'ground'),   // 4 (120, +10) 체크포인트 1 · 절벽 앞 (끝 1780)
        // ── 구간 2 : 장력 절벽 A (간격 340) ───────────────────
        P(1900, 360, 140, 26, 'stone', null, 'plank'),   // 5 위쪽 우회 판자 (+100) 1900..2040
        P(2120, 460, 300, 420, 'ground'),   // 6 (간격 340! 직접 점프 불가) 2120..2420 · 체크포인트 2
        // ── 구간 3 : 장력 절벽 B (간격 330 · 매달림→구출) ────
        P(2750, 460, 300, 420, 'ground'),   // 7 (간격 330!) 2750..3050
        P(3170, 440, 200, 26, 'stone', null, 'plank'),   // 8 (120, +20) 3170..3370
        P(3510, 440, 140, 26, 'log', { dx: 50, dy: 0, period: 4.0, phase: 0 }, 'blue'),   // 9 수평 무빙 발판
        P(3820, 420, 320, 420, 'ground'),   // 10 (120~170, +20) 3820..4140 · 체크포인트 3
        P(4260, 400, 150, 26, 'stone', null, 'plank'),   // 11 (120, +20) 4260..4410
        P(4530, 380, 420, 420, 'ground')    // 12 (120, +20) 4530..4950 골인
      ],
      checkpoints: [
        { x: 0,    y: 520, name: '출발',         spawn: [B(130, 502),  B(210, 502)] },
        { x: 1560, y: 460, name: '체크포인트 1', spawn: [B(1580, 442), B(1650, 442)] },
        { x: 2320, y: 460, name: '체크포인트 2', spawn: [B(2260, 442), B(2330, 442)] },
        { x: 3860, y: 420, name: '체크포인트 3', spawn: [B(3880, 402), B(3950, 402)] }
      ],
      goal: { x: 4910, y: 380 },
      bananasRaw: [
        // 출발 & 1
        [280, 412], [330, 405], [590, 360], [760, 400], [820, 400],
        // 1 → 2 → 3 → 4
        [920, 400], [1000, 380], [1190, 360], [1270, 350], [1460, 350], [1540, 360],
        // 절벽 A · 위쪽 판자 루트 & 절벽 아치
        [1720, 330], [1830, 300], [1930, 270], [2030, 300], [2200, 400], [2260, 400],
        // 절벽 B (매달림→구출 아치)
        [2503, 374], [2606, 302], [2650, 400], [2840, 400], [2920, 350], [3030, 400],
        // 7 → 8 → 9 → 10
        [3110, 380], [3250, 340], [3430, 320], [3560, 330], [3740, 340], [3880, 370],
        // 10 → 11 → 12 (골인)
        [4060, 370], [4200, 340], [4320, 320], [4470, 330], [4600, 330], [4770, 330], [4880, 330]
      ]
    },
    {
      /* v13: Stage 4 · 별빛 밤 숲 — 우회·타이밍 퍼즐
       *   구간 A: 간격 360 절벽(직접 점프 불가) → 수직 리프트(5번)를 먼저 밟아 높은 각도를 만든 뒤 건넌다.
       *   구간 B: 수평 무빙(7번)과 위상이 엇갈리는 수직 리프트(8번) 타이밍 구간. */
      id: 4,
      name: '별빛 밤 숲',
      theme: 'night',
      width: 4600,
      deathY: CFG.DEATH_Y,
      platforms: [
        // ── 구간 1 : 별빛 입구 ──────────────────────────────
        P(0,    520, 500, 420, 'ground'),   // 0 출발
        P(620,  500, 200, 440, 'ground'),   // 1 (120, +20) 620..820
        P(940,  480, 160, 26, 'stone', null, 'plank'),   // 2 (120, +20) 940..1100
        P(1220, 460, 300, 420, 'ground'),   // 3 (120, +20) 1220..1520 · 체크포인트 1
        // ── 구간 2 : 우회 절벽 (간격 360 · 수직 리프트) ──────
        P(1640, 460, 120, 26, 'lift', { dx: 0, dy: -130, period: 4.2, phase: 0 }, 'blue'),  // 4 수직 리프트 460↔330
        P(1880, 460, 320, 420, 'ground'),   // 5 (간격 360! 직접 점프 불가) 1880..2200 · 체크포인트 2
        // ── 구간 3 : 엇갈리는 무빙 발판 타이밍 ───────────────
        P(2250, 440, 120, 26, 'log', { dx: 60, dy: 0, period: 3.6, phase: 0 }, 'blue'),   // 6 수평 무빙 2250..2430
        P(2500, 460, 120, 26, 'lift', { dx: 0, dy: -110, period: 3.6, phase: Math.PI }, 'blue'), // 7 수직 리프트 (엇갈리는 위상) 460↔350
        P(2680, 420, 320, 420, 'ground'),   // 8 2680..3000
        P(3120, 400, 150, 26, 'stone', null, 'plank'),   // 9 (120, +20) 3120..3270
        P(3390, 380, 300, 420, 'ground'),   // 10 (120, +20) 3390..3690 · 체크포인트 3
        // ── 구간 4 : 별빛 스퍼트 & 골인 ─────────────────────
        P(3750, 370, 130, 26, 'log', { dx: 45, dy: 0, period: 3.8, phase: 0.7 }, 'blue'),  // 11 수평 무빙 3750..3925
        P(3990, 360, 420, 420, 'ground')    // 12 (120~170, +10) 3990..4410 골인
      ],
      checkpoints: [
        { x: 0,    y: 520, name: '출발',         spawn: [B(130, 502),  B(210, 502)] },
        { x: 1250, y: 460, name: '체크포인트 1', spawn: [B(1270, 442), B(1340, 442)] },
        { x: 1930, y: 460, name: '체크포인트 2', spawn: [B(1950, 442), B(2020, 442)] },
        { x: 3430, y: 380, name: '체크포인트 3', spawn: [B(3450, 362), B(3520, 362)] }
      ],
      goal: { x: 4350, y: 360 },
      bananasRaw: [
        // 출발 & 1
        [260, 412], [310, 405], [570, 360], [730, 400], [790, 400],
        // 1 → 2 → 3
        [880, 400], [960, 360], [1160, 350], [1260, 360], [1350, 330], [1430, 330],
        // 우회 절벽 · 리프트 아치
        [1590, 374], [1703, 299], [1788, 405], [1871, 344], [1954, 307], [2050, 400],
        // 5 → 6 → 7 → 8 (무빙 타이밍)
        [2150, 360], [2290, 390], [2400, 330], [2500, 390], [2570, 320],
        // 8 → 9 → 10
        [2660, 380], [2760, 400], [2920, 380], [3060, 360], [3180, 340], [3320, 340],
        // 10 → 11 → 12 (골인)
        [3450, 360], [3600, 340], [3720, 330], [3810, 350], [3950, 340], [4060, 330], [4240, 320], [4350, 320]
      ]
    },
    {
      /* v13: Stage 5 · 황금 구름 정상 — 종합 협동 퍼즐
       *   좁은 기둥 · 수직/수평 무빙 발판 · 위쪽 우회 판자 · 장력 절벽(360) · 매달림→구출 절벽(330)을
       *   한 흐름에 모은 종합 코스. 먼저 간 파트너가 앞 발판에서 버텨야(앵커) 다른 한 명이 건널 수 있다. */
      id: 5,
      name: '황금 구름 정상',
      theme: 'golden',
      width: 5600,
      deathY: CFG.DEATH_Y,
      platforms: [
        // ── 구간 1 : 좁은 기둥 오르막 ────────────────────────
        P(0,    520, 480, 420, 'ground'),   // 0 출발
        P(600,  500, 90,  420, 'ground'),   // 1 좁은 기둥 (120, +20) 600..690
        P(810,  460, 90,  420, 'ground'),   // 2 좁은 기둥 (120, +40) 810..900
        P(1000, 420, 120, 26, 'stone', null, 'plank'),   // 3 (100, +40) 1000..1120
        P(1220, 400, 300, 420, 'ground'),   // 4 (100, +20) 1220..1520 · 체크포인트 1
        // ── 구간 2 : 수직 리프트 + 수평 무빙 + 좁은 기둥 ─────
        P(1580, 420, 120, 26, 'lift', { dx: 0, dy: -120, period: 4.0, phase: 0 }, 'blue'),   // 5 수직 리프트 420↔300
        P(1790, 400, 120, 26, 'log', { dx: 80, dy: 0, period: 4.4, phase: 1.2 }, 'blue'),    // 6 수평 무빙 1790..1990
        P(2110, 420, 110, 420, 'ground'),   // 7 좁은 기둥 2110..2220
        // ── 구간 3 : 장력 절벽 (간격 360 · 위쪽 판자/앵커) ───
        P(2420, 320, 130, 26, 'stone', null, 'plank'),   // 8 위쪽 우회 판자 (+100) 2420..2550
        P(2580, 420, 320, 420, 'ground'),   // 9 (간격 360!) 2580..2900 · 체크포인트 2
        // ── 구간 4 : 매달림→구출 절벽 (간격 330) ────────────
        P(3230, 420, 300, 420, 'ground'),   // 10 (간격 330!) 3230..3530 · 체크포인트 3
        // ── 구간 5 : 협동 종합 · 좁은 기둥 · 무빙 ────────────
        P(3650, 400, 100, 420, 'ground'),   // 11 좁은 기둥 (120, +20) 3650..3750
        P(3830, 390, 120, 26, 'log', { dx: 80, dy: 0, period: 3.8, phase: 0 }, 'blue'),      // 12 수평 무빙 3830..4030
        P(4150, 420, 120, 26, 'lift', { dx: 0, dy: -130, period: 4.6, phase: 2.0 }, 'blue'), // 13 수직 리프트 420↔290
        P(4410, 380, 140, 26, 'stone', null, 'plank'),   // 14 4410..4550
        P(4560, 360, 110, 420, 'ground'),   // 15 좁은 기둥 4560..4670
        // ── 구간 6 : 정상 오르막 & 골인 ─────────────────────
        P(4880, 280, 140, 26, 'stone', null, 'plank'),   // 16 정상 우회 판자 4880..5020
        P(5130, 340, 380, 420, 'ground')    // 17 정상 광장 5130..5510 · 체크포인트 4 · 골인
      ],
      checkpoints: [
        { x: 0,    y: 520, name: '출발',         spawn: [B(130, 502),  B(210, 502)] },
        { x: 1250, y: 400, name: '체크포인트 1', spawn: [B(1270, 382), B(1340, 382)] },
        { x: 2610, y: 420, name: '체크포인트 2', spawn: [B(2630, 402), B(2700, 402)] },
        { x: 3270, y: 420, name: '체크포인트 3', spawn: [B(3290, 402), B(3360, 402)] },
        { x: 5170, y: 340, name: '체크포인트 4', spawn: [B(5190, 322), B(5260, 322)] }
      ],
      goal: { x: 5430, y: 340 },
      bananasRaw: [
        // 출발 & 좁은 기둥 1·2 & 판자 3
        [260, 412], [310, 405], [560, 360], [640, 400], [780, 400], [860, 380],
        [960, 340], [1040, 320], [1140, 320], [1260, 360], [1400, 350], [1540, 360],
        // 리프트 5 & 무빙 6 → 좁은 기둥 7
        [1620, 310], [1740, 330], [1830, 300], [1980, 340], [2140, 380], [2280, 330],
        // 위쪽 판자 8 & 절벽(360) 아치 → 9
        [2400, 270], [2460, 250], [2670, 300], [2710, 380], [2870, 380], [3010, 350],
        // 절벽(330) 아치
        [3089, 259], [3230, 380], [3410, 380], [3510, 360], [3610, 350], [3690, 360],
        // 무빙 12·리프트 13 → 판자 14 → 기둥 15
        [3810, 330], [3930, 320], [4090, 330], [4170, 360], [4310, 330], [4477, 265],
        [4530, 330], [4590, 320], [4710, 310], [4810, 250],
        // 정상 판자 16 → 17 (골인)
        [4910, 230], [5010, 260], [5090, 300], [5210, 290], [5330, 290], [5410, 290]
      ]
    }
  ];

  function initStageDef(st) {
    st.platforms.forEach(function (p, i) {
      p.id = i;
      p.baseX = p.x;
      p.baseY = p.y;
      p.prevX = p.x;
      p.prevY = p.y;
      p.dx = 0;
      p.dy = 0;
    });
    st.bananas = st.bananasRaw.map(function (b, i) { return { id: i, x: b[0], y: b[1], taken: false }; });
    st.bananaTotal = st.bananas.length;
  }
  STAGES.forEach(initStageDef);
  var LEVEL = STAGES[0];   // 호환용 별칭 (Stage 1)
  function stageTotalBananas(fromStage) {
    var n = 0;
    for (var s = (fromStage || 1); s <= STAGES.length; s++) n += STAGES[s - 1].bananaTotal;
    return n;
  }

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
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false, rescuedAt: 0,
      jumpSeq: 0, airTime: 0, lastFallVy: 0,
      boost: 1, boostState: 'even', boostMultApplied: 1,
      kinematic: false, respawnInvuln: 0,
      /* 홀드 점프 상태 */
      propelling: false, holdTime: 0, lastHold: 0, prevHold: false, eoiCooldown: 0
    };
  }

  function createWorld(opts) {
    opts = opts || {};
    var mode = opts.mode || 'practice'; // 'solo'(1인 플레이) | 'practice'(구 연습 모드) | 'host' | 'guest'
    var isSolo = mode === 'solo';
    // v13: 1~5 어느 스테이지에서든 시작 가능 (기본 1)
    var startStage = (typeof opts.stage === 'number' && opts.stage >= 1 && opts.stage <= STAGES.length) ? Math.floor(opts.stage) : 1;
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
      /* v11: 멀티 스테이지 상태 */
      stage: startStage,
      startStage: startStage,
      level: STAGES[startStage - 1],
      stageCleared: false,
      stageClearTimer: 0,
      bananaSet: new Set(),
      bananas: [],
      monkeys: [createMonkey(0, opts.name0), createMonkey(1, opts.name1)],
      events: [],
      ai: createAI(),
      rope: { dist: 0, stretchPx: 0, ratio: 0, pct: 0, taut: false, tautT: 0, tension: 0, hanging: false },
      respawnCooldown: 0,
      fellLatch: false,
      lastCheckpointTime: 0,
      lastDt: CFG.STEP,
      /* 홀드 / 턴 상태 */
      lastJumper: 1,                              // 1 → P1부터 시작
      jumpCount: 0,
      turnOwner: 0,                               // -1 없음, 0/1
      aiEnabled: opts.ai !== false && !isSolo,    // 1인 플레이(solo)에서는 AI 봇을 절대 돌리지 않는다
      isSolo: isSolo
    };
    if (mode === 'host' || mode === 'guest') {
      world.monkeys[1 - world.localIndex].kinematic = true;
      world.playerIdx = world.localIndex;
    }
    initStageState(world, startStage);
    updatePlatforms(world);
    resetPositions(world, 0);
    return world;
  }

  /* 현재 스테이지의 발판·바나나·체크포인트 상태를 월드에 실어 준다 */
  function initStageState(world, stageNum) {
    world.stage = stageNum;
    world.level = STAGES[stageNum - 1];
    var lv = world.level;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      p.x = p.baseX; p.y = p.baseY; p.prevX = p.x; p.prevY = p.y; p.dx = 0; p.dy = 0;
    }
    world.bananas = lv.bananasRaw.map(function (b, i) {
      return { id: i, x: b[0], y: b[1], taken: world.bananaSet.has(stageNum + ':' + i) };
    });
    world.checkpoint = 0;
    world.stageCleared = false;
    world.stageClearTimer = 0;
  }

  function enterStage(world, stageNum) {
    world.epoch += 1;
    initStageState(world, stageNum);
    resetPositions(world, 0);
    world.events.push({ type: 'stageStart', stage: stageNum });
  }

  function resetPositions(world, cpIndex) {
    var cps = world.level.checkpoints;
    var cp = cps[cpIndex] || cps[0];
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      var sp = cp.spawn[i];
      m.x = sp.x; m.y = sp.y; m.vx = 0; m.vy = 0;
      m.onGround = false; m.standingPlat = -1;
      m.hanging = false; m.hangTime = 0; m.wasHanging = false; m.hangCooldown = 0;
      m.respawnInvuln = CFG.RESPAWN_INVULN;
      m.airTime = 0; m.lastFallVy = 0; m.facing = 1;
      m.boost = 1; m.boostState = 'even';
      m.propelling = false; m.holdTime = 0; m.lastHold = 0; m.prevHold = false; m.eoiCooldown = 0;
      m.boostMultApplied = 1;
    }
    world.fellLatch = false;
    world.lastJumper = 1; // P1(호스트/플레이어)부터 시작
    world.turnOwner = 0;
    if (world.rope) { world.rope.taut = false; world.rope.tautT = 0; world.rope.tension = 0; world.rope.hanging = false; }
  }

  function resetRun(world, opts) {
    opts = opts || {};
    // v13: 1~5 어느 스테이지에서든 재도전 가능 (기본 1)
    var stage = (typeof opts.stage === 'number' && opts.stage >= 1 && opts.stage <= STAGES.length) ? Math.floor(opts.stage) : 1;
    world.epoch += 1;
    world.started = false;
    world.startAt = 0;
    world.cleared = false;
    world.finishedTime = 0;
    world.checkpoint = 0;
    world.rescues = 0;
    world.falls = 0;
    world.jumpCount = 0;
    world.startStage = stage;
    world.bananaSet = new Set();
    world.ai = createAI();
    initStageState(world, stage);
    world.events.push({ type: 'reset', stage: stage });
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
    var stageChanged = false;
    if (snap.sg && snap.sg !== world.stage && STAGES[snap.sg - 1]) {
      initStageState(world, snap.sg);
      stageChanged = true;
      world.events.push({ type: 'stageSync', stage: snap.sg });
    }
    if (typeof snap.ss === 'number') world.startStage = snap.ss;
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
      world.events.push(stageChanged ? { type: 'stageStart', stage: world.stage } : { type: 'authRespawn' });
    } else if (stageChanged) {
      world.checkpoint = snap.cp || 0;
      resetPositions(world, world.checkpoint);
    }
    world.checkpoint = snap.cp;
    world.rescues = snap.r;
    world.falls = snap.f;
    if (snap.b) {
      var set = new Set(snap.b);
      world.bananaSet = set;
      for (var i = 0; i < world.bananas.length; i++) world.bananas[i].taken = set.has(world.stage + ':' + world.bananas[i].id);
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
    var plats = world.level.platforms;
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
  function isEligible(m) { return !!m && m.onGround && !m.hanging && !m.propelling; }

  function computeTurn(world) {
    var a = world.monkeys[0], b = world.monkeys[1];
    // 누군가 홀드(추진) 중이면 그 원숭이가 턴을 쥐고 있다 — 손을 뗄 때까지 상대는 못 뛴다
    if (a.propelling) return 0;
    if (b.propelling) return 1;
    var e0 = isEligible(a), e1 = isEligible(b);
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

    // v11: Stage 클리어 연출 중에는 잠시 정지 — 배너가 끝나면 자동으로 다음 Stage로 전환
    if (world.stageClearTimer > 0) {
      world.stageClearTimer -= dt;
      if (world.stageClearTimer <= 0) {
        world.stageClearTimer = 0;
        enterStage(world, world.stage + 1);
      }
      return world;
    }

    world.time += dt;
    if (world.respawnCooldown > 0) world.respawnCooldown -= dt;

    updatePlatforms(world);
    world.turnOwner = computeTurn(world);

    // 구 연습 모드(AI 파트너): 'solo' 1인 플레이에서는 AI를 돌리지 않는다
    if (world.mode === 'practice' && world.aiEnabled && !world.isSolo) {
      if (!inputs) inputs = [{}, {}];
      inputs[1] = stepAI(world, dt);
    }
    if (!inputs) inputs = [{}, {}];

    // 움직이는 발판 위에 서 있으면 함께 이동
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      if (m.onGround && m.standingPlat >= 0) {
        var sp = world.level.platforms[m.standingPlat];
        if (sp && sp.move) { m.x += sp.dx; m.y += sp.dy; }
      }
    }

    // ── 1) 입력 상태 파악 + 홀드(추진) 종료 판정 ───────────────────
    //    손을 떼거나 최대 홀드 시간에 도달하면 그 스텝부터 추진이 즉시 끝나고
    //    일반 중력으로 포물선 낙하한다.
    var wantHold = [false, false];
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      var inp0 = inputs[i] || {};
      wantHold[i] = !!inp0.hold;
      if (m.respawnInvuln > 0) m.respawnInvuln -= dt;
      if (m.hangCooldown > 0) m.hangCooldown -= dt;
      if (m.eoiCooldown > 0) m.eoiCooldown -= dt;
      if (m.propelling) {
        if (!wantHold[i] || m.holdTime >= CFG.HOLD_TIME - 1e-9) {
          m.propelling = false;
          m.lastHold = m.holdTime;
          kinkOnRelease(m);                                     // v8: 꼭짓점을 살리며 사선 하강으로 부드럽게 전환
          world.events.push({ type: 'holdEnd', idx: i, hold: m.holdTime, x: m.x, y: m.y });
        }
      }
    }

    // ── 2) 새로 누른 순간(press edge): 즉시 이륙! 턴이 아니면 "어이!" ──
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      var w = wantHold[i], was = m.prevHold;
      m.prevHold = w;
      if (m.propelling) continue; // 이미 추진 중이면 유지/종료만
      if (w && !was) {
        if (isEligible(m) && computeTurn(world) === i) {
          startJump(world, i, dt);
          if (!world.started && i === world.playerIdx) {
            world.started = true; world.startAt = world.time;
            world.events.push({ type: 'start' });
          }
        } else if (m.eoiCooldown <= 0) {
          // 차례가 아닌데 성급하게 눌렀다 → 말풍선 "어이!!" + 실제 소리
          m.eoiCooldown = CFG.EOI_COOLDOWN;
          world.events.push({ type: 'eoi', idx: i, turn: computeTurn(world) });
        }
      }
    }
    world.turnOwner = computeTurn(world);

    // 중력 (홀드 중에는 약화된 중력, 가로 속도는 등속 유지)
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      if (m.propelling) {
        m.holdTime += dt;
        m.vy = Math.min(CFG.HOLD_MAX_VY, m.vy + CFG.HOLD_GRAVITY * dt);
        var bm = m.boostMultApplied || 1;
        // v9: 기본 속도는 그대로(등속, HOLD_ACCEL_X=0)지만 팽팽한 줄의 탄성 킥·스프링 가속은 덮어쓰지 않도록
        //     안전 상한을 HOLD_VX_HARD로 넉넉히 잡는다 (기존 HOLD_VX_MAX 클램프가 줄 효과를 지우고 있었다)
        m.vx = Math.min(CFG.HOLD_VX_HARD * bm, m.vx + CFG.HOLD_ACCEL_X * bm * dt);
      } else {
        var gm = m.hanging ? CFG.GRAVITY * CFG.HANG_GRAVITY_MULT : CFG.GRAVITY;
        m.vy = Math.min(CFG.MAX_FALL, m.vy + gm * dt);
      }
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

  /* 누르는 순간의 초기 발사 속도(부스트 반영 전) */
  function launchVelocity() {
    return { vx: CFG.JUMP_VX, vy: CFG.JUMP_VY };
  }

  /* v8: 손을 떼는 순간(propelling true→false) 꼭짓점 꺾임 —
   *  - 가로 속도를 ×0.68로 남겨 앞으로 가는 탄력 유지(사선 하강)
   *  - 아직 상승 중(vy<0)이면 상승 속도를 ×0.32로 부드럽게 꺾고(최소 40px/s 하강 보장)
   *  step()과 simulateJump()/jumpReach()가 같은 함수·같은 순서로 적용한다. */
  function kinkOnRelease(m) {
    m.vx *= CFG.RELEASE_VX_MULT;
    if (m.vy < 0) m.vy = Math.max(m.vy * CFG.RELEASE_VY_MULT, CFG.RELEASE_VY_MIN);
  }

  /* v9: 팽팽한 줄 탄성 킥 — startJump와 simulateJump가 같은 함수를 써서 예측·실제가 일치한다.
   * 줄이 TAUT_LAUNCH_MIN_RATIO 이상 늘어나 있으면 점프하는 원숭이에게 줄 방향(상대 쪽)으로
   * 탄성 가속 J를 준다. 뒤처진 원숭이가 앞선 파트너 쪽으로 점프하면 앞으로(+x) 탄력을 받아
   * 더 멀리·힘차게 튕기고, 앞선 원숭이가 멀리 도망치듯 점프하면 줄이 뒤로(-x) 잡아당긴다. */
  function tautLaunchKick(m, o) {
    if (!o || o.kinematic || o.hanging) return;
    var dx = o.x - m.x, dy = o.y - m.y;
    var d = Math.hypot(dx, dy) || 1;
    var ratio = d > CFG.ROPE_REST ? (d - CFG.ROPE_REST) / CFG.ROPE_REST : 0;
    if (ratio <= CFG.TAUT_LAUNCH_MIN_RATIO) return;
    var t = (ratio - CFG.TAUT_LAUNCH_MIN_RATIO) / (CFG.ROPE_TAUT_FULL - CFG.TAUT_LAUNCH_MIN_RATIO);
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    var ux = dx / d, uy = dy / d;
    var J = CFG.TAUT_LAUNCH_BOOST * t;
    m.vx += ux * J;
    m.vy += uy * J;
    if (!o.onGround) {
      o.vx -= ux * J * CFG.TAUT_ANCHOR_KICK;
      o.vy -= uy * J * CFG.TAUT_ANCHOR_KICK;
    }
  }

  function startJump(world, i, dt) {
    var m = world.monkeys[i];
    var o = world.monkeys[1 - i];
    var b = computeBoost(world, i);
    var lv = launchVelocity();
    var vx = lv.vx * b.mult;
    var vy = -lv.vy * b.mult;

    // 움직이는 발판에서 뛰면 발판 속도를 살짝 실어준다
    if (m.standingPlat >= 0 && dt > 0) {
      var sp = world.level.platforms[m.standingPlat];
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
    m.propelling = true;
    m.holdTime = 0;
    m.lastHold = 0;

    // v9: 줄이 이미 팽팽하면 그 탄성으로 줄 방향 킥이 붙는다 (뒤처진 쪽은 앞으로·위로 튕겨 오르고, 앞선 쪽은 당겨진다)
    tautLaunchKick(m, o);

    world.lastJumper = i;
    world.jumpCount += 1;

    // 매달린 파트너가 있으면 고무줄이 탄성으로 튕겨준다
    // v7: 단, 파트너가 앵커보다 위(발판 위에 떠 내려앉을 상황)라면 튕겨 올리지 않고 그대로 떨어뜨려 착지시킨다
    if (o.hanging && !o.kinematic && o.y > m.y - 10) {
      if (o.vy > -CFG.HANG_SNAP) o.vy = -CFG.HANG_SNAP;
      o.vx += vx * 0.12;
    }

    world.events.push({
      type: 'jump', idx: i, mult: b.mult, state: b.state,
      vx: vx, vy: vy, jc: world.jumpCount
    });
  }

  /* ---------------------------------------------------------------------
   *  줄 물리 (고무줄)
   * ------------------------------------------------------------------- */
  /* v7: 매달림(anyHang)이 아니면 stretch/rest 비율에 따라 팽팽함(텐션) 강성이 점진적으로
   * 커진다(ROPE_TAUT_START → ROPE_TAUT_FULL). applyRopeSpring과 ropePairStep이
   * 같은 함수를 써서 시뮬레이션 예측이 실제와 정확히 같도록 한다. */
  function ropeSpringForce(stretch, rest, anyHang, rv) {
    if (stretch <= 0) return 0;
    var k, k2, dampC;
    if (anyHang) {
      k = CFG.HANG_K; k2 = CFG.HANG_K2; dampC = CFG.HANG_DAMP;
    } else {
      var ratio = stretch / rest;
      var t = (ratio - CFG.ROPE_TAUT_START) / (CFG.ROPE_TAUT_FULL - CFG.ROPE_TAUT_START);
      t = t < 0 ? 0 : (t > 1 ? 1 : t);
      var tt = t * t;
      k = CFG.ROPE_K + CFG.ROPE_TAUT_K * tt;
      k2 = CFG.ROPE_K2 + CFG.ROPE_TAUT_K2 * tt;
      dampC = CFG.ROPE_DAMP + CFG.ROPE_TAUT_DAMP * tt;
    }
    var f = k * stretch + k2 * stretch * stretch + (rv > 0 ? dampC * rv : 0);
    if (f > 6000) f = 6000;
    return f;
  }
  function ropeTautT(ratio) {
    var t = (ratio - CFG.ROPE_TAUT_START) / (CFG.ROPE_TAUT_FULL - CFG.ROPE_TAUT_START);
    return t < 0 ? 0 : (t > 1 ? 1 : t);
  }
  function ropeTensionVis(ratio) {
    var t = (ratio - CFG.ROPE_VIS_START) / (CFG.ROPE_TAUT_FULL - CFG.ROPE_VIS_START);
    return t < 0 ? 0 : (t > 1 ? 1 : t);
  }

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
    var f = ropeSpringForce(stretch, rest, anyHang, rv);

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
    // v6: 매달린 파트너를 끌어올릴 때는 점프한 쪽(앵커)이 덜 끌려가도록 무게를 낮춘다 (구출이 막히지 않게)
    var wa = a.kinematic ? 0 : (a.hanging ? 1 : (a.onGround ? 0 : (anyHang ? 0.25 : 1)));
    var wb = b.kinematic ? 0 : (b.hanging ? 1 : (b.onGround ? 0 : (anyHang ? 0.25 : 1)));
    var sum = wa + wb;
    if (sum <= 0) return;
    wa /= sum; wb /= sum;

    a.x += ux * excess * wa; a.y += uy * excess * wa;
    b.x -= ux * excess * wb; b.y -= uy * excess * wb;

    // 분리 방향 상대 속도 제거(탄성 반발 — v7: ROPE_BOUNCE=1.45로 튕겨 돌아오는 느낌 ↑)
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rv = rvx * ux + rvy * uy;
    if (rv > 0) {
      var j = rv * CFG.ROPE_BOUNCE;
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
    var wasTaut = !!world.rope.taut;
    world.rope.dist = dist;
    world.rope.stretchPx = stretchPx;
    world.rope.ratio = ratio;
    world.rope.pct = Math.min(100, Math.round(ratio * 100));
    world.rope.tautT = ropeTautT(ratio);
    world.rope.tension = ropeTensionVis(ratio);   // v7: 시각 텐션 0..1 (붉은/오렌지빛·진동·글로우)
    world.rope.taut = (ratio > CFG.ROPE_TAUT_START);
    world.rope.hanging = !!(a.hanging || b.hanging);
    // v9: 줄이 느슨하다가 팽팽해지는 순간 'twang' 이벤트 (탄성음·연출용 — 물리에는 영향 없음)
    if (world.rope.taut && !wasTaut && !world.rope.hanging) {
      world.events.push({ type: 'twang', tension: world.rope.tautT, pct: world.rope.pct, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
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
      if (m.propelling) { m.propelling = false; m.lastHold = m.holdTime; }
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
    var ev = moveBody(m, world.level.platforms, dt);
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
    var dm = world.level.deathY || CFG.DEATH_Y;
    var ev = world.events;
    var plats = world.level.platforms;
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
        // (moveBody와 같은 0.5px 안쪽 여유를 써서 모서리에 걸친 채 '착지→다음 스텝에 추락'하지 않게 한다)
        for (var k = 0; k < plats.length; k++) {
          var p = plats[k];
          if (m.x + m.halfW > p.x + 0.5 && m.x - m.halfW < p.x + p.w - 0.5 &&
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
          if (m.propelling) { m.propelling = false; m.lastHold = m.holdTime; kinkOnRelease(m); world.events.push({ type: 'holdEnd', idx: i, hold: m.holdTime, x: m.x, y: m.y }); }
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
        // v13 구출 후 턴 판정: 턴은 '발이 땅에 닿아 있는' 원숭이의 것 —
        //  구출된 원숭이의 착지 때문에 턴이 구출된 쪽으로 넘어가지 않도록 lastJumper를 피구출자(i)로 둔다.
        //  → 둘 다 착지(grounded)했을 때 computeTurn이 lastJumper의 상대편, 즉 구출한 원숭이에게 턴을 준다.
        //  (구출된 원숭이는 공중/매달림 동안 isEligible=false라 절대 턴을 갖지 못하고,
        //   발을 붙인 구출한 원숭이가 다음 점프를 이어 갈 수 있다. 정상 교대는 그 다음 점프부터.)
        world.lastJumper = i;
        m.rescuedAt = world.time;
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
    var lv = world.level;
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
          world.bananaSet.add(world.stage + ':' + bn.id);
          ev.push({ type: 'banana', id: bn.id, idx: i, x: bn.x, y: bn.y });
          break;
        }
      }
    }

    if (world.stageCleared || world.cleared) return;

    // 체크포인트: 둘 다 깃발을 지나면 활성화
    var next = lv.checkpoints[world.checkpoint + 1];
    if (next && !a.hanging && !b.hanging &&
        a.y < CFG.DEATH_Y && b.y < CFG.DEATH_Y &&
        a.x >= next.x && b.x >= next.x) {
      world.checkpoint += 1;
      ev.push({ type: 'checkpoint', index: world.checkpoint });
    }

    // 골인
    if (!a.hanging && !b.hanging &&
        a.x >= lv.goal.x && b.x >= lv.goal.x) {
      if (world.stage < STAGES.length) {
        // Stage 1 클리어 → 짧은 연출 후 다음 Stage로 자동 전환
        // (온라인 게스트는 호스트 스냅샷의 stage로 동기화하므로 스스로 전환하지 않는다)
        if (world.mode !== 'guest') {
          world.stageCleared = true;
          world.stageClearTimer = CFG.STAGE_CLEAR_TIME;
          ev.push({ type: 'stageClear', stage: world.stage });
        }
      } else {
        // 최종 Stage 클리어 → 최종 완주
        world.cleared = true;
        world.finishedTime = world.started ? Math.max(0, world.time - world.startAt) : 0;
        ev.push({ type: 'clear' });
      }
    }
  }

  /* ---------------------------------------------------------------------
   *  점프 예측 시뮬레이션 (AI · 봇 플래너용)
   *  현재 상태에서 holdTime만큼 홀드(누르기)하고 손을 떼면 어디에 착지하는지
   *  실제 물리와 같은 식으로 미리 계산.
   *  파트너가 착지(앵커) 또는 매달림 상태일 때 정확하도록 모델링.
   * ------------------------------------------------------------------- */
  function simulateJump(world, i, holdTime, opts) {
    opts = opts || {};
    var maxT = opts.maxT || 2.4;
    var dt = CFG.STEP;
    var m0 = world.monkeys[i], o0 = world.monkeys[1 - i];
    if (!isEligible(m0)) return null;

    var b = computeBoost(world, i);
    var lv = launchVelocity();
    // v7: 실제 입력은 최소 1스텝(누른 순간 이륙한 스텝)은 추진한다 — holdTime 0(탭)도 1스텝.
    var holdSteps = Math.max(1, Math.min(Math.round(CFG.HOLD_TIME / dt), Math.round((holdTime || 0) / dt)));
    var sm = {
      idx: i, x: m0.x, y: m0.y, vx: lv.vx * b.mult, vy: -lv.vy * b.mult,
      halfW: m0.halfW, halfH: m0.halfH, onGround: false, standingPlat: -1,
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false,
      kinematic: false, jumpSeq: 0, respawnInvuln: 0,
      propelling: true, holdTime: 0, holdSteps: holdSteps, boostMultApplied: b.mult, lastHold: 0
    };
    if (m0.standingPlat >= 0 && dt > 0) {
      var sp0 = world.level.platforms[m0.standingPlat];
      if (sp0 && sp0.move) {
        // 실제 step()은 이번 스텝에 발판이 움직인 만큼 원숭이를 먼저 태운 뒤 점프한다.
        // (태우지 않으면 올라가는 발판에서 첫 가로 이동이 발판 옆면과 충돌한 것처럼 처리돼 왼쪽으로 튕겨 나간다)
        sm.x += sp0.dx; sm.y += sp0.dy;
        sm.vx += (sp0.dx / dt) * 0.5; sm.vy += (sp0.dy / dt) * 0.5;
      }
    }
    var so = {
      idx: 1 - i, x: o0.x, y: o0.y, vx: o0.vx, vy: o0.vy,
      halfW: o0.halfW, halfH: o0.halfH,
      onGround: !!o0.onGround, standingPlat: o0.standingPlat,
      hanging: !!o0.hanging, hangTime: o0.hangTime || 0, hangCooldown: 0, wasHanging: false,
      kinematic: false, jumpSeq: 0, respawnInvuln: 0
    };
    // v9: startJump의 팽팽한 줄 탄성 킥을 시뮬레이션에도 동일하게 반영
    tautLaunchKick(sm, so);
    // v7: startJump의 매달린 파트너 스냅을 시뮬레이션에도 동일하게 반영 (파트너가 아래 있을 때만)
    if (so.hanging && so.y > sm.y - 10) {
      if (so.vy > -CFG.HANG_SNAP) so.vy = -CFG.HANG_SNAP;
      so.vx += sm.vx * 0.12;
    }
    // 파트너가 공중이면 실제 궤도를 모르므로 현재 속도로 자유낙하시킨다.
    var sim = { time: world.time, lastJumper: i };
    var platsCache = [];
    var t = 0;
    var maxSteps = Math.ceil(maxT / dt);
    var hitPlatform = null;
    var partnerRescued = false;   // 매달려 있던 파트너가 이 점프 중 발판에 착지했는지
    var smLanded = false, smLandRes = null, smLandT = 0;
    var rescueWait = opts.rescueWait == null ? 0.8 : opts.rescueWait;   // 점프한 쪽이 먼저 착지한 뒤에도 매달린 파트너의 구출 착지를 지켜보는 시간

    var lvSim = world.level;
    for (var s = 0; s < maxSteps; s++) {
      sim.time += dt; t += dt;
      // 발판 위치(움직이는 발판은 시간에 따라 예측)
      platsCache.length = 0;
      for (var k = 0; k < lvSim.platforms.length; k++) platsCache.push(platRectAt(lvSim.platforms[k], sim.time));

      // 홀드 중에는 아주 약한 중력(가로 속도는 등속), 손을 떼는 스텝에서 step()과 똑같이
      // kinkOnRelease(vx ×0.68 유지 + 상승 속도를 부드럽게 꺾어 사선 하강)를 적용한 뒤 일반 중력.
      if (!sm.onGround) {
        if (sm.propelling && s < holdSteps) {
          sm.holdTime += dt;
          sm.vy = Math.min(CFG.HOLD_MAX_VY, sm.vy + CFG.HOLD_GRAVITY * dt);
          sm.vx = Math.min(CFG.HOLD_VX_HARD * b.mult, sm.vx + CFG.HOLD_ACCEL_X * b.mult * dt);
        } else {
          if (sm.propelling) {
            sm.propelling = false;
            sm.lastHold = sm.holdTime;
            kinkOnRelease(sm);
          }
          sm.vy = Math.min(CFG.MAX_FALL, sm.vy + CFG.GRAVITY * dt);
        }
      }
      if (!so.onGround) so.vy = Math.min(CFG.MAX_FALL, so.vy + (so.hanging ? CFG.GRAVITY * CFG.HANG_GRAVITY_MULT : CFG.GRAVITY) * dt);
      else so.vy = CFG.GRAVITY * dt;   // 실제 step(): 착지 파트너도 중력 루프에서 vy=GRAVITY*dt를 거친 뒤 moveBody에서 0으로 착지한다(스프링 감쇠항 일치)

      // 고무줄 스프링 (sim 전용 페어)
      ropePairStep(sm, so, dt);
      if (so.onGround) so.vy = 0;

      // 이동
      if (so.onGround) {
        // 착지한 파트너는 앵커. 움직이는 발판 위면 같이 움직여 준다.
        if (so.standingPlat >= 0) {
          var pp = platsCache[so.standingPlat];
          if (pp && pp.move) {
            var prev = platRectAt(lvSim.platforms[so.standingPlat], sim.time - dt);
            so.x += pp.x - prev.x; so.y += pp.y - prev.y;
          }
        }
      } else {
        moveBody(so, platsCache, dt);
      }
      if (!sm.onGround) {
        var ev = moveBody(sm, platsCache, dt);
        if (opts.trace) opts.trace.push({ x: sm.x, y: sm.y, t: t });
        if (sm.onGround) {
          hitPlatform = sm.standingPlat;
          smLandT = t;
          smLandRes = { landPlat: hitPlatform, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, rescued: false };
          if (!so.hanging) { smLandRes.rescued = partnerRescued; return smLandRes; }
          smLanded = true;   // 매달린 파트너가 뒤따라 착지(구출)하는지 잠시 더 지켜본다
        }
      } else if (t - smLandT > rescueWait) {
        smLandRes.rescued = partnerRescued;
        return smLandRes;
      }

      // 매달림 / 구출 (시뮬레이션용 간이 처리)
      for (var q = 0; q < 2; q++) {
        var mm = q === 0 ? sm : so, oo = q === 0 ? so : sm;
        if (mm.hanging && mm.onGround) {
          // moveBody가 이미 발판에 착지시킨 경우 (실제 step의 handleHang과 같은 정리)
          mm.hanging = false; mm.wasHanging = true;
          if (mm === sm) return { landPlat: mm.standingPlat, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, rescued: partnerRescued };
          partnerRescued = true;
          if (smLanded && smLandRes) { smLandRes.rescued = true; return smLandRes; }
        }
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
            if (mm.x + mm.halfW > pk.x + 0.5 && mm.x - mm.halfW < pk.x + pk.w - 0.5 &&
                mm.y + mm.halfH > pk.y && mm.y - mm.halfH < pk.y + pk.h) {
              if (mm.y < pk.y) {
                mm.y = pk.y - mm.halfH; mm.vy = 0; mm.vx = 0;
                mm.onGround = true; mm.standingPlat = pk.id; mm.hanging = false;
                if (mm === sm) return { landPlat: pk.id, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, rescued: partnerRescued };
                partnerRescued = true;   // 매달려 있던 파트너가 발판에 착지 → 구출 성공
                if (smLanded && smLandRes) { smLandRes.rescued = true; return smLandRes; }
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
            if (mm === sm) return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, hung: true, rescued: partnerRescued };
          }
        }
      }
      if (sm.y > CFG.DEATH_Y + 80) {
        return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, dead: true, rescued: partnerRescued };
      }
    }
    if (smLanded && smLandRes) { smLandRes.rescued = partnerRescued; return smLandRes; }
    return { landPlat: -1, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, timeout: true, rescued: partnerRescued };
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
      var f = ropeSpringForce(stretch, rest, anyHang, rv);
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
      var wa = a.onGround ? 0 : (anyHang ? 0.25 : 1), wb = b.onGround ? 0 : (anyHang ? 0.25 : 1);
      if (a.hanging) wa = 1; if (b.hanging) wb = 1;
      var sum = wa + wb;
      if (sum > 0) {
        wa /= sum; wb /= sum;
        a.x += ux2 * excess * wa; a.y += uy2 * excess * wa;
        b.x -= ux2 * excess * wb; b.y -= uy2 * excess * wb;
        var rv2 = (b.vx - a.vx) * ux2 + (b.vy - a.vy) * uy2;
        if (rv2 > 0) {
          var j = rv2 * CFG.ROPE_BOUNCE;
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
    return { targetHold: 0.25, holding: false, stuckT: 0 };
  }

  /**
   * 현재 상태에서 가장 좋은 홀드 시간을 찾는다.
   * 후보가 없다고 AI가 자기 턴에 영원히 멈춰 있는 일이 없도록 폴백 후보를 항상 마련한다.
   *   1) 파트너가 매달려 있으면 그 점프로 파트너를 구출(rescued)하는 착지 최우선
   *   2) 전진 착지(progress >= 8) — 오른쪽 22px · 왼쪽 6px 이상 여유가 있는 착지 우선, 그중 가장 멀리
   *   3) 전진 후보가 없으면 같은 발판(또는 조금 뒤)이라도 발판에 안전하게 착지하는 폴백 (제자리·소폭·재정렬 점프)
   *   4) 착지 후보조차 없으면 가장 멀리 날아가는 홀드로 폴백 점프 (멈추지 않고 흐름을 잇는다)
   */
  function planJump(world, i) {
    var m = world.monkeys[i];
    if (!isEligible(m)) return null;
    var o = world.monkeys[1 - i];
    var partnerHanging = !!o.hanging;
    var cands = [], outs = [];
    var h;
    // 후보 홀드 시간 스캔 (0.00 ~ HOLD_TIME, 0.02초 간격 + 2/3·0.65 게이지 경계값)
    var holdList = [];
    for (h = 0; h <= CFG.HOLD_TIME + 1e-6; h += 0.02) {
      holdList.push(Math.min(CFG.HOLD_TIME, Math.round(h * 100) / 100));
    }
    var _tg = Math.round(CFG.HOLD_TIME * (2 / 3) * 1000) / 1000;   // ≈ 0.333s
    var _lg = Math.round(CFG.HOLD_TIME * 0.65 * 1000) / 1000;      // ≈ 0.325s
    if (holdList.indexOf(_tg) < 0) holdList.push(_tg);
    if (holdList.indexOf(_lg) < 0) holdList.push(_lg);
    for (var hi = 0; hi < holdList.length; hi++) {
      var ht = holdList[hi];
      var out = simulateJump(world, i, ht);
      if (!out) continue;
      outs.push({ hold: ht, out: out });
      if (out.landPlat < 0) continue;
      var plat = world.level.platforms[out.landPlat];
      var pr = platRectAt(plat, world.time + out.time);
      cands.push({
        hold: ht, x: out.landX, y: out.landY, plat: out.landPlat, time: out.time,
        roomR: (pr.x + pr.w) - out.landX, roomL: out.landX - pr.x,
        progress: out.landX - m.x, rescued: !!out.rescued
      });
    }

    // 오른쪽 22px · 왼쪽 6px 이상 여유가 있는 착지 우선 → 그중 가장 멀리(오른쪽) 착지
    function pick(list) {
      if (!list || !list.length) return null;
      var safe = [], c;
      for (c = 0; c < list.length; c++) {
        if (list[c].roomR >= 22 && list[c].roomL >= 6) safe.push(list[c]);
      }
      var pool = safe.length ? safe : list.slice();
      pool.sort(function (a, b) { return b.x - a.x; });
      return pool[0];
    }
    // 홀드를 한 단계(0.02초) 줄여도 같은 발판에 여유롭게 착지하면 살짝 줄인다
    function refine(best) {
      if (best.hold > 0.04) {
        var lower = Math.round((best.hold - 0.02) * 100) / 100;
        var lo = simulateJump(world, i, lower);
        if (lo && lo.landPlat === best.plat) {
          var lp = platRectAt(world.level.platforms[lo.landPlat], world.time + lo.time);
          if ((lp.x + lp.w) - lo.landX >= 16 && (lo.landX - lp.x) >= 4) {
            best = { hold: lower, x: lo.landX, y: lo.landY, plat: lo.landPlat, time: lo.time, rescued: !!lo.rescued };
          }
        }
      }
      return best;
    }
    function toPlan(best, extra) {
      var res = { hold: best.hold, x: best.x, y: best.y, plat: best.plat, time: best.time, rescued: !!best.rescued };
      if (extra) for (var k in extra) res[k] = extra[k];
      return res;
    }

    // 1) 매달린 파트너 구출 최우선
    //    v6: 장력을 팽팽하게 거는 '긴 홀드 점프'를 우선한다.
    //      - 구출 성공 + 안전 착지(양쪽 여유) + 홀드 >= 2/3 게이지에 가장 높은 가산점
    //      - 그보다 약간 짧아도 0.65 게이지 이상인 긴 점프를 다음 순위로
    //      - 구출 성공 후보가 여럿이면 2/3 게이지 근처~그 이상 중 더 멀리·더 길게
    if (partnerHanging) {
      var resc = [];
      for (var r = 0; r < cands.length; r++) if (cands[r].rescued) resc.push(cands[r]);
      if (resc.length) {
        var longMin = CFG.HOLD_TIME * 0.65;        // ≈ 0.325s
        var twoThird = CFG.HOLD_TIME * (2 / 3);    // ≈ 0.333s
        function rescueScore(c) {
          var safe = (c.roomR >= 22 && c.roomL >= 6);
          var sc = safe ? 100 : 0;
          if (c.hold >= twoThird - 1e-6) sc += 60;        // 2/3 게이지 이상 장력
          else if (c.hold >= longMin - 1e-6) sc += 35;    // 0.65 게이지 이상 긴 점프
          else sc += 20 * (c.hold / longMin);             // 짧은 점프는 낮은 가중치
          sc += c.hold * 24;                              // 같은 등급이면 더 긴 홀드
          sc += (c.x - m.x) * 0.02;                       // 더 앞쪽 착지
          return sc;
        }
        resc.sort(function (a, b) { return rescueScore(b) - rescueScore(a); });
        var rb = resc[0];
        // 2/3 게이지 이상으로 고른 구출 점프는 여유가 있어도 홀드를 2/3 아래로 줄이지 않는다
        if (rb.hold >= twoThird - 1e-6) {
          return toPlan(rb, { rescue: true, tension: true });
        }
        return toPlan(refine(rb), { rescue: true });
      }
    }

    // 2) 전진 착지 후보 (오른쪽으로 8px 이상)
    var fwd = [];
    for (var f = 0; f < cands.length; f++) if (cands[f].progress >= 8) fwd.push(cands[f]);
    var best = pick(fwd);
    if (best) return toPlan(refine(best), null);

    // 3) 폴백 1: 발판에 안전하게 착지하는 후보 중 가장 앞쪽 — 제자리·소폭·뒤쪽 재정렬이라도 반드시 뛴다
    best = pick(cands);
    if (best) return toPlan(best, { fallback: true });

    // 4) 폴백 2: 착지 후보조차 없으면 가장 멀리 날아가는 홀드로 점프(매달리더라도 멈추지 않는다)
    if (outs.length) {
      var far = null;
      for (var q = 0; q < outs.length; q++) {
        if (!far || outs[q].out.landX > far.out.landX) far = outs[q];
      }
      return {
        hold: far.hold, x: far.out.landX, y: far.out.landY, plat: far.out.landPlat, time: far.out.time,
        rescued: !!far.out.rescued, fallback: true, desperate: true
      };
    }
    return null;
  }

  function stepAI(world, dt) {
    var input = { hold: false };
    var p = world.monkeys[0], ai = world.monkeys[1], a = world.ai;
    if (world.cleared || ai.kinematic) return input;

    // AI가 홀드(추진) 중이면 목표 홀드 시간까지 누르고 있다가 손을 뗀다
    // v7: 실제 추진 스텝 수가 simulateJump의 holdSteps(= round(target/dt))와 정확히 같도록 +dt/2 여유
    if (ai.propelling) {
      a.holding = ai.holdTime + dt <= a.targetHold + dt * 0.5 + 1e-9;
      input.hold = a.holding;
      return input;
    }

    a.holding = false;
    if (!isEligible(ai)) { a.stuckT = 0; return input; }
    if (world.turnOwner !== 1) { a.stuckT = 0; return input; }
    // 플레이어가 공중이면 착지/매달림을 기다린 뒤 계획한다
    if (!(p.onGround || p.hanging)) { a.stuckT = 0; return input; }

    var plan = planJump(world, 1);
    if (!plan) {
      // 안전장치: 플랜이 비어도 일정 시간이 지나면 기본 홀드로 반드시 점프(영원히 멈춤 방지)
      a.stuckT = (a.stuckT || 0) + dt;
      if (a.stuckT < 0.35) return input;
      plan = { hold: 0.25, fallback: true };
    }
    a.stuckT = 0;
    a.targetHold = plan.hold == null ? 0.25 : plan.hold;
    a.lastPlan = plan;
    a.holding = true;
    input.hold = true;
    return input;
  }

  /* ---------------------------------------------------------------------
   *  유틸
   * ------------------------------------------------------------------- */
  function getStats(world) {
    var lv = world.level || STAGES[0];
    return {
      time: world.cleared ? world.finishedTime : (world.started ? Math.max(0, world.time - world.startAt) : 0),
      bananas: world.bananaSet.size,
      totalBananas: stageTotalBananas(world.startStage || 1),
      rescues: world.rescues,
      falls: world.falls,
      checkpoint: world.checkpoint,
      totalCheckpoints: lv.checkpoints.length - 1,
      stage: world.stage || 1,
      totalStages: STAGES.length,
      stageName: lv.name,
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
      jc: world.jumpCount,
      sg: world.stage,                // v11: 현재 스테이지
      ss: world.startStage || 1,      // v11: 이번 판의 시작 스테이지
      authoritative: true             // v13: 호스트 권위 스냅샷(같은 jumpCount에서도 lastJumper(구출 후 턴 포함)를 반영)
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
    // 최대 홀드(만충 추진) 기준 수평 도달 거리 (테스트/디버그용)
    // v8: step()/simulateJump()과 똑같이 손을 떼는 스텝(s === steps)에서 kinkOnRelease를 적용
    var m = mult || 1;
    var vx = CFG.JUMP_VX * m, vy = -CFG.JUMP_VY * m;
    var dt = CFG.STEP;
    var steps = Math.max(1, Math.round(CFG.HOLD_TIME / dt));
    var x = 0, y = 0, released = false;
    for (var s = 0; s < 600; s++) {
      if (s < steps) {
        vy = Math.min(CFG.HOLD_MAX_VY, vy + CFG.HOLD_GRAVITY * dt);
        vx = Math.min(CFG.HOLD_VX_MAX * m, vx + CFG.HOLD_ACCEL_X * m * dt);
      } else {
        if (!released) { released = true; vx *= CFG.RELEASE_VX_MULT; if (vy < 0) vy = Math.max(vy * CFG.RELEASE_VY_MULT, CFG.RELEASE_VY_MIN); }
        vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      }
      x += vx * dt; y += vy * dt;
      if (s >= steps && y >= -(dy || 0)) return x;
    }
    return 0;
  }

  var MJ = {
    CFG: CFG,
    LEVEL: LEVEL,
    STAGES: STAGES,
    stageCount: STAGES.length,
    stageTotalBananas: stageTotalBananas,
    createWorld: createWorld,
    resetRun: resetRun,
    resetPositions: resetPositions,
    applyRespawn: applyRespawn,
    applySnapshot: applySnapshot,
    makeSnapshot: makeSnapshot,
    updatePlatforms: updatePlatforms,
    platRectAt: platRectAt,
    enterStage: enterStage,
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
    planJump: planJump,
    kinkOnRelease: kinkOnRelease,
    tautLaunchKick: tautLaunchKick,
    ropeSpringForce: ropeSpringForce
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
