/* =========================================================================
 *  🐒 몽키 점프 v16 — 게임 엔진 (25,200px 대장정 · 사라지는 발판 · 점프 버섯 · 윗길/아랫길 분기 · 홀드 점프 · 고무줄 탄성 물리 · 하트 3개 생명력)
 *  DOM 비의존 순수 로직. 브라우저와 헤드리스 테스트(QuickJS)에서 함께 쓴다.
 *
 *  v16 핵심 — "더 심플하고 재미있고 더 길게"
 *   - 25,200px 대장정 Stage 1: 기존 9,000px(32발판·바나나 115)에서 2.8배 확장(발판 90개 · 바나나 260~320개 · 숨겨진 체크포인트 26개).
 *     5개 테마 구간(autumn→dusk→mist→night→golden)을 각 20%씩 유지한 채 내용을 2.8배로 늘렸다.
 *   - 사라지는 발판 (kind/type 'crumble'): 착지하면 부들부들 흔들리며 0.95초 카운트다운(착지할 때마다 새로 시작)
 *     → 아래로 부서져 사라짐(충돌 해제) → 2.8초 뒤 반투명에서 0.45초에 걸쳐 서서히 재생. 상태는 world.time 기반 결정론 타이머라
 *     makeSnapshot의 cr 필드로 게스트와 그대로 동기화된다.
 *   - 점프 버섯 (kind/type 'mushroom'): 밟는 순간 높고 멀리 튕겨 오른다(vy -880 · 최소 전진 440) — 단독 버섯 발판 또는
 *     발판 위 버섯(윗길 진입용). 'mushroom' 이벤트로 소리·찌그러짐 애니메이션을 낸다.
 *   - 윗길(하이리스크 바나나 루트) vs 아랫길(안정 루트) 분기 4곳(분기 1·2·3·5): 윗길은 사라지는 발판·좁은 판자·점프 버섯으로
 *     이어지고 바나나가 촘촘하다. 두 길은 병합 발판에서 다시 만난다.
 *   - 하트 3개 밸런스(10분=600초 기준): 바나나 없이 619초 생존(HP_BASE_DRAIN 0.0020 · ACCEL 0.0046),
 *     바나나 회복 = 현재 drainRate×10초(0.03~0.14 클램프).
 *
 *  v15 핵심 — 생명력(하트 3개) 시스템
 *   - world.hp = 3.0 (MAX_HP = 3.0, 하트 1칸 = 1.0).
 *   - 게임이 진행 중일 때(시작 후 · 클리어/게임오버 전) 매 프레임 dt만큼 생명력이 줄고,
 *     시간이 지날수록 감소 속도가 가속한다: drainRate(t) = BASE_DRAIN * (1 + 0.0045 * t).
 *     (v16: BASE_DRAIN 0.0020/초 · ACCEL 0.0046 → 무바나나 619초 생존, 5분 2.38배, 10분 3.76배)
 *   - 바나나를 먹으면 현재 drainRate에 비례해 회복: heal = clamp(drainRate * 10, 0.03, 0.14) (최대 3.0 캡).
 *   - 두 원숭이가 모두 추락해 부활(applyRespawn)할 때 하트 1개(1.0)를 소모하며,
 *     남은 하트가 1개 미만(hp < 1.0)이면 부활 불가 → world.gameOver = true.
 *   - 시간 경과로 hp <= 0이 되어도 즉시 게임 오버(world.hp = 0, world.gameOver = true).
 *   - makeSnapshot()에 hp·go(gameOver)·dr(drainRate)를 실어 호스트 권위로 게스트에 동기화.
 *
 *  v14 핵심
 *   - Stage 1~5를 비슷한 반복 구간 없이 하나의 심리스한 Stage 1('빛깔 정글 대장정')로 통합.
 *     구간 1 가을 낮 숲(autumn) → 2 황혼 노을 숲(dusk) → 3 안개 청록 숲(mist) →
 *     4 별빛 밤 숲(night) → 5 황금 구름 정상(golden), 각 구간은 X축 20%씩(0·20·40·60·80·100%).
 *   - 고저차·긴장감 리뉴얼: 계단식 판자 오르막(540→300) → 최고 고지대(205) → 우회/장력 절벽(간격 340) →
 *     3단 계단 낙하(205→310→415→500) → 좁은 기둥·수평 무빙·리프트 돌파 → 매달림→구출 절벽(간격 330) →
 *     밤 협곡 낙하(530) → 리프트 등반 → 장거리 무빙 발판 다리 → 최고봉 판자(200) → 정상 광장 골인.
 *   - 숨겨진 체크포인트 11개(출발 포함)를 구간 전환부·어려운 구간 직전마다 배치(화면에는 표시하지 않음).
 *   - STAGES는 단일 Stage 1 배열로 두어 추후 Stage 2를 덧붙일 수 있는 구조를 유지한다.
 *   - v13의 구출 후 턴 판정(발이 붙은 구출자에게 턴) · 고무줄 탄성 · 턴 교대 규칙은 그대로 유지.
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
    STAGE_CLEAR_TIME: 1.6,     // Stage 클리어 연출(클리어 배너) 후 다음 Stage로 자동 전환까지(초)

    /* ── v15: 생명력(하트 3개) — v16: 25,200px(약 10분) 대장정에 맞춰 재튜닝 ── */
    MAX_HP: 3.0,               // 최대·초기 생명력 (하트 1칸 = 1.0)
    HP_BASE_DRAIN: 0.0020,     // 시작 시 초당 감소량(/초) — v16: 무바나나 생존 619초(10분 부근)
    HP_DRAIN_ACCEL: 0.0046,    // 시간 가속 계수: drainRate(t) = BASE * (1 + 0.0046 * t) — 5분 2.38배, 10분 3.76배
    HP_HEAL_RATE_SEC: 10,      // 바나나 회복량 = 현재 drainRate × 10초 분량 (v16: 14→10 — 3배 길어진 맵의 바나나 290개에 맞춤)
    HP_HEAL_MIN: 0.03,         // 초반 최소 회복량
    HP_HEAL_MAX: 0.14,         // 최대 회복량 캡
    HP_REVIVE_COST: 1.0,       // 부활 1회에 소모하는 하트

    /* ── v16: 사라지는 발판( crumbe ) · 점프 버섯( mushroom ) ────── */
    CRUMBLE_DELAY: 0.95,       // 착지 후 부들부들 흔들리다 아래로 부서지기까지(초) — 착지할 때마다 새로 시작
    CRUMBLE_REVIVE: 2.8,       // 사라진 뒤 다시 반투명으로 재생되기까지(초)
    CRUMBLE_REVIVE_FADE: 0.45, // 반투명 → 원래 모습으로 서서히 재생되는 시간(초)
    MUSHROOM_VY: 1030,         // 점프 버섯이 튕겨 올리는 상승 속도(px/s) — 상승 약 195px(홀드 점프 최대 184.4를 넘는 높이)
    MUSHROOM_VX: 440           // 점프 버섯에 밟힌 순간 보장되는 전진 속도(px/s) — 높고 멀리
  };

  /* ---------------------------------------------------------------------
   *  레벨 데이터 (차지 점프 거리·고무줄 길이에 맞춰 재밸런싱)
   * ------------------------------------------------------------------- */
  /* v16: 발판 도우미 — P() 일반 발판 · C() 사라지는 발판(crumble) · M() 점프 버섯(mushroom) · B() 좌표 */
  function P(x, y, w, h, kind, move, style) {
    var o = { x: x, y: y, w: w, h: h, kind: kind || 'ground', move: move || null, style: style || null };
    if (o.kind === 'crumble') o.type = 'crumble';
    else if (o.kind === 'mushroom') o.type = 'mushroom';
    return o;
  }
  function C(x, y, w) { return { x: x, y: y, w: w || 115, h: 26, kind: 'crumble', type: 'crumble', move: null, style: 'crumble' }; }
  function M(x, y, w) { return { x: x, y: y, w: w || 110, h: 24, kind: 'mushroom', type: 'mushroom', move: null, style: 'mushroom' }; }
  function B(x, y) { return { x: x, y: y }; }

  /* v16: 약 25,200px 대장정 Stage 1 — 9,000px(v14/v15)을 약 2.8배로 확장(발판 90개·바나나 297개·숨겨진 체크포인트 26개).
   *   구간 1 (0~20%%)   가을 낮 숲    autumn — 출발 → 계단식 판자 오르막 → 좁은 기둥 → 사라지는 발판·점프 버섯 첫 등장
   *   구간 2 (20~40%%)  황혼 노을 숲  dusk   — 최고 고지대 → 분기 1(윗길 사라지는 판자 / 아랫길) → 사라지는 발판 → 점프 버섯 → 무빙
   *   구간 3 (40~60%%)  안개 청록 숲  mist   — 리프트·무빙 → 장력 우회 절벽 → 분기 2(발판 위 점프 버섯 윗길 / 아랫길) → 리프트 등반
   *   구간 4 (60~80%%)  별빛 밤 숲    night  — 밤 협곡 낙하 → 리프트 등반 → 장거리 무빙 다리 → 분기 3(사라지는 판자 윗길 / 아랫길) → 무빙
   *   구간 5 (80~100%%) 황금 구름 정상 golden — 분기 5(발판 위 점프 버섯 윗길 / 아랫길) → 최후의 등반 → 사라지는 발판 → 정상 광장 골인
   *   - 숨겨진 체크포인트 26개(출발 포함): 구간 전환부·분기 갈림길/병합·어려운 구간 직전마다 배치(화면에는 표시하지 않음)
   *   - 분기(윗길/아랫길) 4곳: 윗길은 crumble·좁은 판자·점프 버섯으로 이어지고 바나나가 촘촘한 하이리스크 루트,
   *     아랫길은 넓은 흙 발판의 안정 루트. 두 길은 병합 발판에서 다시 만난다. */
  var STAGES = [
  {
    id: 1,
    name: '빛깔 정글 대장정',
    theme: 'autumn',
    width: 25200,
    deathY: 700,
    zones: [
      { from: 0.00, to: 0.20, theme: 'autumn', name: '가을 낮 숲' },
      { from: 0.20, to: 0.40, theme: 'dusk',   name: '황혼 노을 숲' },
      { from: 0.40, to: 0.60, theme: 'mist',   name: '안개 청록 숲' },
      { from: 0.60, to: 0.80, theme: 'night',  name: '별빛 밤 숲' },
      { from: 0.80, to: 1.00, theme: 'golden', name: '황금 구름 정상' }
    ],
    platforms: [
      /* ── 구간 1 · 가을 낮 숲 (0~20%) : 출발 → 계단식 판자 오르막 → 좁은 기둥 → 사라지는 발판 · 점프 버섯 첫 등장 ── */
      P(0, 540, 480, 420, 'ground', null, null),                     // 0 CP0
      P(600, 505, 210, 440, 'ground', null, null),                   // 1 g1
      P(980, 468, 190, 26, 'stone', null, 'plank'),                  // 2 p1
      P(1340, 426, 190, 26, 'stone', null, 'plank'),                 // 3 p2
      P(1710, 345, 100, 420, 'ground', null, null),                  // 4 좁은 기둥
      P(1940, 300, 250, 420, 'ground', null, null),                  // 5 CP1
      P(2325, 252, 135, 26, 'stone', null, 'plank'),                 // 6 p4
      P(2595, 205, 210, 420, 'ground', null, null),                  // 7 CP2
      C(2925, 240, 115),                                             // 8 사라지는 발판
      C(3180, 275, 115),                                             // 9 사라지는 발판
      P(3420, 310, 200, 420, 'ground', null, null),                  // 10 CP3
      M(3750, 330, 110),                                             // 11 점프 버섯
      P(4035, 300, 240, 420, 'ground', null, null),                  // 12 g4
      C(4410, 330, 115),                                             // 13 사라지는 발판
      P(4645, 360, 175, 420, 'ground', null, null),                  // 14 g5
      P(4955, 322, 120, 26, 'stone', null, 'plank'),                 // 15 p5
      /* ── 구간 2 · 황혼 노을 숲 (20~40%) : 최고 고지대 → 분기 1 → 사라지는 발판 → 점프 버섯 → 무빙 ── */
      P(5205, 285, 240, 420, 'ground', null, null),                  // 16 CP4
      P(5575, 240, 140, 26, 'stone', null, 'plank'),                 // 17 p6
      P(5855, 195, 230, 420, 'ground', null, null),                  // 18 CP5
      P(6200, 300, 150, 26, 'ground', null, null),                   // 19 b1l1
      C(6250, 128, 110),                                             // 20 사라지는 발판
      P(6460, 92, 130, 26, 'stone', null, 'plank'),                  // 21 b1u2
      P(6470, 345, 310, 26, 'ground', null, null),                   // 22 b1l2
      C(6700, 108, 120),                                             // 23 사라지는 발판
      P(6960, 315, 260, 420, 'ground', null, null),                  // 24 CP6
      C(7330, 349, 115),                                             // 25 사라지는 발판
      C(7540, 383, 115),                                             // 26 사라지는 발판
      P(7745, 417, 175, 420, 'ground', null, null),                  // 27 CP7
      M(8020, 452, 110),                                             // 28 점프 버섯
      P(8200, 452, 340, 420, 'ground', null, null),                  // 29 g8
      C(8675, 412, 115),                                             // 30 사라지는 발판
      P(8895, 372, 150, 26, 'stone', null, 'plank'),                 // 31 p7
      P(9135, 332, 110, 420, 'ground', null, null),                  // 32 좁은 기둥 · CP8
      P(9380, 367, 125, 26, 'log', { dx: 60, dy: 0, period: 4.0, phase: 0.0 }, 'blue'),  // 33 수평 무빙
      P(9665, 402, 230, 420, 'ground', null, null),                  // 34 CP9
      P(10025, 362, 130, 26, 'lift', { dx: 0, dy: -80, period: 4.0, phase: 0.0 }, 'blue'),  // 35 수직 리프트
      /* ── 구간 3 · 안개 청록 숲 (40~60%) : 리프트·무빙 → 장력 우회 절벽 → 분기 2 → 리프트 등반 ── */
      P(10255, 322, 110, 420, 'ground', null, null),                 // 36 좁은 기둥
      P(10505, 357, 120, 26, 'log', { dx: 60, dy: 0, period: 3.6, phase: 0.8 }, 'blue'),  // 37 수평 무빙
      P(10745, 397, 170, 420, 'ground', null, null),                 // 38 g10
      P(11010, 317, 140, 26, 'stone', null, 'plank'),                // 39 bypass1
      P(11255, 397, 110, 420, 'ground', null, null),                 // 40 좁은 기둥 · CP10
      P(11510, 477, 400, 420, 'ground', null, null),                 // 41 CP11
      C(12050, 367, 110),                                            // 42 사라지는 발판
      P(12070, 522, 150, 26, 'ground', null, null),                  // 43 b2l1
      P(12255, 322, 130, 26, 'stone', null, 'plank'),                // 44 b2u2
      P(12370, 537, 400, 26, 'ground', null, null),                  // 45 b2l2
      M(12455, 332, 110),                                            // 46 점프 버섯
      P(12670, 222, 160, 26, 'stone', null, 'plank'),                // 47 b2u3
      P(12925, 420, 260, 420, 'ground', null, null),                 // 48 CP12
      P(13325, 380, 120, 26, 'lift', { dx: 0, dy: -80, period: 4.0, phase: 0.0 }, 'blue'),  // 49 수직 리프트
      P(13575, 340, 110, 420, 'ground', null, null),                 // 50 좁은 기둥 · CP13
      P(13815, 300, 120, 26, 'log', { dx: 70, dy: 0, period: 3.8, phase: 0.5 }, 'blue'),  // 51 수평 무빙
      P(14055, 260, 230, 420, 'ground', null, null),                 // 52 CP14
      P(14465, 340, 120, 420, 'ground', null, null),                 // 53 g14
      P(14765, 460, 140, 420, 'ground', null, null),                 // 54 g15
      P(15080, 520, 130, 420, 'ground', null, null),                 // 55 CP15
      /* ── 구간 4 · 별빛 밤 숲 (60~80%) : 밤 협곡 낙하 → 리프트 → 무빙 다리 → 분기 3 → 무빙 ── */
      P(15350, 515, 120, 26, 'lift', { dx: 0, dy: -90, period: 4.0, phase: 0.0 }, 'blue'),  // 56 수직 리프트
      P(15620, 425, 100, 420, 'ground', null, null),                 // 57 좁은 기둥 · CP16
      P(15850, 375, 170, 420, 'ground', null, null),                 // 58 g17
      P(16100, 375, 110, 26, 'log', { dx: 170, dy: 0, period: 5.0, phase: 0.0 }, 'blue'),  // 59 수평 무빙
      P(16320, 375, 220, 420, 'ground', null, null),                 // 60 CP17
      C(16670, 295, 110),                                            // 61 사라지는 발판
      P(16670, 455, 150, 26, 'ground', null, null),                  // 62 b3l1
      P(16890, 255, 120, 26, 'stone', null, 'plank'),                // 63 b3u2
      P(16950, 480, 330, 26, 'ground', null, null),                  // 64 b3l2
      C(17130, 275, 110),                                            // 65 사라지는 발판
      P(17390, 420, 260, 420, 'ground', null, null),                 // 66 CP18
      P(17770, 375, 140, 26, 'stone', null, 'plank'),                // 67 p11
      P(18040, 335, 110, 420, 'ground', null, null),                 // 68 좁은 기둥 · CP19
      P(18290, 290, 120, 26, 'log', { dx: 60, dy: 0, period: 3.6, phase: 0.8 }, 'blue'),  // 69 수평 무빙
      P(18540, 250, 230, 420, 'ground', null, null),                 // 70 CP20
      P(18930, 290, 140, 26, 'stone', null, 'plank'),                // 71 p12
      P(19220, 440, 420, 420, 'ground', null, null),                 // 72 CP21
      C(19780, 340, 110),                                            // 73 사라지는 발판
      P(19800, 470, 150, 26, 'ground', null, null),                  // 74 b5l1
      P(19985, 300, 130, 26, 'stone', null, 'plank'),                // 75 b5u2
      P(20080, 495, 400, 26, 'ground', null, null),                  // 76 b5l2
      /* ── 구간 5 · 황금 구름 정상 (80~100%) : 분기 5 → 최후의 등반 → 사라지는 발판 → 정상 광장 골인 ── */
      M(20185, 310, 110),                                            // 77 점프 버섯
      P(20400, 200, 160, 26, 'stone', null, 'plank'),                // 78 b5u3
      P(20655, 420, 260, 420, 'ground', null, null),                 // 79 CP22
      P(21045, 380, 135, 26, 'stone', null, 'plank'),                // 80 p13
      P(21305, 340, 110, 420, 'ground', null, null),                 // 81 좁은 기둥
      P(21555, 300, 120, 26, 'log', { dx: 60, dy: 0, period: 3.4, phase: 0.8 }, 'blue'),  // 82 수평 무빙
      P(21785, 265, 140, 26, 'stone', null, 'plank'),                // 83 p14
      P(22045, 305, 130, 26, 'lift', { dx: 0, dy: -90, period: 4.0, phase: 0.0 }, 'blue'),  // 84 수직 리프트
      P(22285, 265, 200, 420, 'ground', null, null),                 // 85 CP23
      C(22635, 300, 120),                                            // 86 사라지는 발판
      P(22875, 335, 300, 420, 'ground', null, null),                 // 87 CP24
      P(23315, 245, 130, 26, 'stone', null, 'plank'),                // 88 p16
      P(23565, 280, 1200, 420, 'ground', null, null),                // 89 CP25
    ],
    checkpoints: [
      { x: 0, y: 540, name: '출발', spawn: [B(140, 522), B(220, 522)] },
      { x: 1952, y: 300, name: '계단 오르막', spawn: [B(1964, 282), B(2010, 282)] },
      { x: 2607, y: 205, name: '최고 고지대', spawn: [B(2619, 187), B(2665, 187)] },
      { x: 3432, y: 310, name: '사라지는 발판 건너편', spawn: [B(3444, 292), B(3490, 292)] },
      { x: 5217, y: 285, name: '구간 2 진입', spawn: [B(5229, 267), B(5275, 267)] },
      { x: 5867, y: 195, name: '분기 1 갈림길', spawn: [B(5879, 177), B(5925, 177)] },
      { x: 6972, y: 315, name: '분기 1 병합', spawn: [B(6984, 297), B(7030, 297)] },
      { x: 7757, y: 417, name: '협곡 내리막', spawn: [B(7769, 399), B(7815, 399)] },
      { x: 9147, y: 332, name: '좁은 기둥 위', spawn: [B(9159, 314), B(9205, 314)] },
      { x: 9677, y: 402, name: '무빙 발판 건너편', spawn: [B(9689, 384), B(9735, 384)] },
      { x: 11267, y: 397, name: '장력 절벽 건너편', spawn: [B(11279, 379), B(11325, 379)] },
      { x: 11522, y: 477, name: '분기 2 갈림길', spawn: [B(11534, 459), B(11580, 459)] },
      { x: 12937, y: 420, name: '분기 2 병합', spawn: [B(12949, 402), B(12995, 402)] },
      { x: 13587, y: 340, name: '리프트 오르막', spawn: [B(13599, 322), B(13645, 322)] },
      { x: 14067, y: 260, name: '구간 3 정상', spawn: [B(14079, 242), B(14125, 242)] },
      { x: 15092, y: 520, name: '별빛 밤 협곡', spawn: [B(15104, 502), B(15150, 502)] },
      { x: 15632, y: 425, name: '밤 리프트 위', spawn: [B(15644, 407), B(15690, 407)] },
      { x: 16332, y: 375, name: '무빙 다리 건너편', spawn: [B(16344, 357), B(16390, 357)] },
      { x: 17402, y: 420, name: '분기 3 병합', spawn: [B(17414, 402), B(17460, 402)] },
      { x: 18052, y: 335, name: '별빛 계단', spawn: [B(18064, 317), B(18110, 317)] },
      { x: 18552, y: 250, name: '구간 5 진입', spawn: [B(18564, 232), B(18610, 232)] },
      { x: 19232, y: 440, name: '분기 5 갈림길', spawn: [B(19244, 422), B(19290, 422)] },
      { x: 20667, y: 420, name: '분기 5 병합', spawn: [B(20679, 402), B(20725, 402)] },
      { x: 22297, y: 265, name: '최후의 등반', spawn: [B(22309, 247), B(22355, 247)] },
      { x: 22887, y: 335, name: '사라지는 발판 앞', spawn: [B(22899, 317), B(22945, 317)] },
      { x: 23577, y: 280, name: '정상 광장', spawn: [B(23589, 262), B(23635, 262)] }
    ],
    goal: { x: 24565, y: 280 },
    bananasRaw: [
      [463, 506], [683, 377], [748, 470], [967, 310], [1065, 433], [1143, 433], [1285, 273], [1363, 274], [1401, 391], [1499, 391],
      [1621, 231], [1721, 268], [1738, 310], [1791, 311], [1957, 150], [2011, 151], [2063, 265], [2143, 265], [2282, 105], [2364, 154],
      [2399, 217], [2619, 58], [2718, 170], [2785, 170], [2935, 88], [2983, 177], [3022, 207], [3229, 156], [3289, 242], [3504, 148],
      [3642, 275], [3808, 188], [3860, 309], [3948, 278], [4164, 267], [4381, 158], [4425, 220], [4455, 296], [4517, 297], [4731, 206],
      [4800, 327], [5012, 237], [5057, 288], [5276, 163], [5335, 250], [5414, 250], [5555, 90], [5634, 153], [5671, 205], [5891, 45],
      [5988, 160], [6068, 160], [6208, 0], [6277, 266], [6287, 63], [6343, 93], [6464, 136], [6529, 8], [6565, -30], [6576, 310],
      [6583, 58], [6636, 267], [6679, 214], [6729, 310], [6798, 73], [6871, 174], [6946, 227], [7009, 280], [7038, -2], [7115, 281],
      [7158, 239], [7202, 280], [7229, 120], [7303, 167], [7385, 314], [7422, 120], [7437, 318], [7512, 252], [7538, 329], [7590, 348],
      [7605, 154], [7773, 382], [7809, 252], [7907, 384], [7979, 359], [8111, 273], [8112, 432], [8227, 417], [8445, 334], [8483, 417],
      [8703, 296], [8779, 379], [8993, 288], [9042, 339], [9230, 298], [9448, 234], [9449, 172], [9550, 334], [9766, 239], [9828, 367],
      [9884, 367], [10049, 233], [10135, 319], [10316, 282], [10549, 249], [10620, 323], [10780, 362], [10837, 254], [10849, 354], [10947, 362],
      [10965, 226], [11091, 563], [11117, 283], [11308, 350], [11545, 442], [11548, 258], [11628, 444], [11730, 306], [11737, 442], [11843, 342],
      [11845, 429], [11900, 443], [12102, 487], [12133, 332], [12210, 487], [12364, 290], [12365, 230], [12437, 384], [12448, 235], [12461, 502],
      [12528, 269], [12537, 502], [12555, 189], [12577, 272], [12631, 130], [12638, 195], [12677, 420], [12684, 190], [12754, 504], [12768, 136],
      [12800, 191], [12857, 90], [12884, 136], [12923, 170], [12949, 61], [12961, 342], [12962, 262], [12974, 108], [12980, 385], [13003, 143],
      [13033, 239], [13040, 181], [13057, 385], [13057, 336], [13084, 271], [13118, 365], [13162, 385], [13276, 225], [13374, 331], [13615, 251],
      [13671, 306], [13889, 181], [13934, 265], [14080, 124], [14151, 110], [14230, 225], [14447, 130], [14471, 181], [14538, 305], [14747, 267],
      [14830, 425], [14889, 426], [15050, 265], [15108, 379], [15180, 486], [15400, 357], [15451, 394], [15661, 340], [15707, 392], [15917, 305],
      [15957, 340], [16177, 181], [16205, 340], [16245, 282], [16325, 222], [16372, 340], [16421, 226], [16466, 279], [16511, 340], [16592, 180],
      [16698, 420], [16707, 262], [16886, 308], [16925, 164], [16963, 100], [16984, 221], [16985, 445], [17082, 445], [17101, 319], [17162, 445],
      [17170, 372], [17228, 240], [17243, 445], [17267, 309], [17384, 310], [17462, 137], [17472, 385], [17588, 374], [17677, 388], [17692, 225],
      [17756, 327], [17835, 332], [18040, 180], [18143, 302], [18339, 163], [18353, 215], [18426, 256], [18648, 98], [18737, 215], [18958, 56],
      [18975, 178], [19060, 256], [19246, 290], [19289, 123], [19306, 405], [19440, 332], [19492, 405], [19527, 295], [19623, 405], [19711, 245],
      [19816, 306], [19818, 435], [19875, 305], [19982, 435], [20031, 389], [20033, 217], [20092, 223], [20149, 460], [20174, 369], [20219, 462],
      [20343, 353], [20427, 385], [20433, 168], [20472, 462], [20512, 107], [20530, 169], [20593, 108], [20644, 194], [20675, 301], [20683, 372],
      [20707, 93], [20771, 169], [20795, 385], [20814, 259], [20848, 353], [20900, 385], [21014, 225], [21112, 331], [21162, 287], [21243, 228],
      [21324, 240], [21356, 292], [21612, 209], [21699, 266], [21903, 230], [21943, 108], [22112, 192], [22151, 272], [22161, 181], [22232, 213],
      [22306, 50], [22313, 155], [22376, 122], [22395, 166], [22442, 230], [22660, 123], [22671, 188], [22742, 267], [22957, 173], [22962, 105],
      [23032, 300], [23125, 300], [23251, 140], [23347, 165], [23420, 211], [23572, 50], [23641, 53], [23703, 245], [23805, 245], [23922, 85],
      [24025, 86], [24061, 245], [24172, 245], [24280, 85], [24392, 85], [24422, 245], [24644, 122]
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
      // v16: 사라지는 발판 상태 (world.time 기반 결정론 타이머)
      if (p.kind === 'crumble') p.type = 'crumble';
      else if (p.kind === 'mushroom') p.type = 'mushroom';
      if (p.type === 'crumble') p.crumble = { s: 'solid', breakAt: 0, reviveAt: 0, shakeAt: -99 };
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
    // v14: STAGES 배열 기준으로 어느 스테이지에서든 시작 가능 (현재는 통합 Stage 1 하나)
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
      /* v15: 생명력(하트 3개) 상태 */
      hp: CFG.MAX_HP,
      maxHp: CFG.MAX_HP,
      drainRate: CFG.HP_BASE_DRAIN,
      gameOver: false,
      gameOverReason: '',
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
      // v16: 사라지는 발판은 매 판 시작 시 온전한( solid ) 상태로 초기화
      if (p.type === 'crumble') p.crumble = { s: 'solid', breakAt: 0, reviveAt: 0, shakeAt: -99 };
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
    // v14: STAGES 배열 기준으로 어느 스테이지에서든 재도전 가능 (현재는 통합 Stage 1 하나)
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
    /* v15: 생명력·게임오버 초기화 */
    world.hp = CFG.MAX_HP;
    world.maxHp = CFG.MAX_HP;
    world.drainRate = CFG.HP_BASE_DRAIN;
    world.gameOver = false;
    world.gameOverReason = '';
    world.respawnCooldown = 0;
    world.startStage = stage;
    world.bananaSet = new Set();
    world.ai = createAI();
    initStageState(world, stage);
    world.events.push({ type: 'reset', stage: stage });
    resetPositions(world, 0);
  }

  /* v15: 드레인 감소 속도(초당) — 플레이 경과 시간 t(초)에 따라 가속 */
  function drainRateAt(t) {
    t = Math.max(0, t || 0);
    return CFG.HP_BASE_DRAIN * (1 + CFG.HP_DRAIN_ACCEL * t);
  }
  /* v15: 바나나 1개 회복 — 현재 drainRate의 일정 시간(14초) 분량, 0.035~0.18 클램프, 최대 3.0 캡 */
  function bananaHeal(world) {
    if (!world || world.gameOver) return 0;
    var dr = (typeof world.drainRate === 'number' && world.drainRate > 0) ? world.drainRate : CFG.HP_BASE_DRAIN;
    var heal = Math.max(CFG.HP_HEAL_MIN, Math.min(CFG.HP_HEAL_MAX, dr * CFG.HP_HEAL_RATE_SEC));
    var before = world.hp == null ? CFG.MAX_HP : world.hp;
    if (before >= CFG.MAX_HP) { world.hp = CFG.MAX_HP; return 0; }
    world.hp = Math.min(CFG.MAX_HP, before + heal);
    return world.hp - before;
  }

  function applyRespawn(world, countFall) {
    if (!world || world.gameOver) return;
    if (countFall !== false) world.falls += 1;
    // v15: 부활에 하트 1개 소모 — 남은 하트가 1개 미만이면 부활 불가 → 게임 오버
    if (world.hp >= CFG.HP_REVIVE_COST) {
      world.hp = Math.max(0, world.hp - CFG.HP_REVIVE_COST);
      world.epoch += 1;
      resetPositions(world, world.checkpoint);
      world.respawnCooldown = 0.6;
      world.events.push({ type: 'respawn', hp: world.hp, spent: CFG.HP_REVIVE_COST });
    } else {
      world.hp = Math.max(0, world.hp);
      world.gameOver = true;
      world.gameOverReason = 'fell';
      world.events.push({ type: 'gameOver', reason: 'fell' });
    }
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
    // v16: 사라지는 발판 상태 동기화 (호스트 권위 · world.time 기반 결정론 타이머)
    if (snap.cr) {
      var crPlats = world.level.platforms;
      for (var ci = 0; ci < crPlats.length; ci++) {
        if (crPlats[ci].type === 'crumble' && crPlats[ci].crumble) crPlats[ci].crumble.s = 'solid';
      }
      for (var cj = 0; cj < snap.cr.length; cj++) {
        var ce = snap.cr[cj];
        var cp = world.level.platforms[ce[0]];
        if (cp && cp.type === 'crumble' && cp.crumble) {
          cp.crumble.s = ce[1] === 1 ? 'shake' : (ce[1] === 2 ? 'gone' : 'revive');
          cp.crumble.breakAt = ce[2] || 0;
          cp.crumble.reviveAt = ce[3] || 0;
        }
      }
    }
    // v15: 호스트 권위 생명력·게임오버·감소 속도 동기화
    if (typeof snap.hp === 'number') world.hp = Math.max(0, Math.min(CFG.MAX_HP, snap.hp));
    if (typeof snap.dr === 'number') world.drainRate = snap.dr;
    if (snap.go != null) world.gameOver = !!snap.go;
    if (snap.gr) world.gameOverReason = snap.gr;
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
    if (!p.move) return { id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, kind: p.kind, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY, type: p.type || null, cr: p.crumble ? p.crumble.s : null };
    var off = moveOffset(p, t);
    return { id: p.id, x: off.x, y: off.y, w: p.w, h: p.h, kind: p.kind, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY, type: p.type || null, cr: p.crumble ? p.crumble.s : null };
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
   *  v16: 사라지는 발판 (crumble) — 착지하면 0.95초 카운트다운, 부서져 사라짐, 2.8초 뒤 재생
   *   - 상태는 world.time 기반 결정론 타이머( solid → shake → gone → revive → solid ).
   *   - 착지할 때마다 0.95초 카운트다운이 새로 시작된다(두 원숭이가 번갈아 착지해도 0.95초의 반응 여유).
   *   - 'gone' 상태에서는 충돌이 해제되고, 'revive' 상태에서는 반투명으로 다시 재생되며 충돌이 살아난다.
   *   - makeSnapshot()의 cr 필드로 호스트→게스트 상태가 그대로 동기화된다.
   * ------------------------------------------------------------------- */
  function touchCrumble(world, p, m) {
    if (!p || p.type !== 'crumble' || !p.crumble) return;
    var c = p.crumble;
    if (c.s === 'gone') return;
    c.s = 'shake';
    c.breakAt = world.time + CFG.CRUMBLE_DELAY;
    c.shakeAt = world.time;
    world.events.push({ type: 'crumbleShake', id: p.id, idx: m ? m.idx : -1, x: p.x + p.w / 2, y: p.y, x0: p.x, w: p.w });
  }
  function updateCrumbles(world) {
    var plats = world.level.platforms;
    var t = world.time;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.type !== 'crumble' || !p.crumble) continue;
      var c = p.crumble;
      if (c.s === 'shake' && t >= c.breakAt) {
        c.s = 'gone';
        c.reviveAt = t + CFG.CRUMBLE_REVIVE;
        // 이 발판을 딛고 있던 원숭이는 아래로 떨어진다(충돌 해제)
        for (var mi = 0; mi < 2; mi++) {
          var m = world.monkeys[mi];
          if (m && m.onGround && m.standingPlat === p.id) { m.onGround = false; m.standingPlat = -1; }
        }
        world.events.push({ type: 'crumbleBreak', id: p.id, x: p.x + p.w / 2, y: p.y });
      } else if (c.s === 'gone' && t >= c.reviveAt) {
        c.s = 'revive';
        world.events.push({ type: 'crumbleRevive', id: p.id, x: p.x + p.w / 2, y: p.y });
      } else if (c.s === 'revive' && t >= c.reviveAt + CFG.CRUMBLE_REVIVE_FADE) {
        c.s = 'solid';
      }
    }
  }
  /* 사라진(또는 재생 중인) 발판이면 충돌에서 제외 — 'gone'만 빠진다 */
  function crGone(p) {
    return !!(p && p.type === 'crumble' && ((p.crumble && p.crumble.s === 'gone') || p.cr === 'gone'));
  }
  function isMushroom(p) {
    return !!(p && (p.type === 'mushroom' || p.kind === 'mushroom'));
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

    // v15: 게임 오버 이후에는 세계를 그대로 얼린다
    if (world.gameOver) return world;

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

    // ── v15: 생명력(하트) 시간 경과 감소 + 가속 ────────────────────────
    //    로비(시작 전)·클리어·게임오버 중에는 줄지 않는다.
    //    drainRate(t) = BASE * (1 + 0.0045 * t), t = 게임 시작 후 경과 시간(초)
    var elapsed = world.started ? Math.max(0, world.time - world.startAt) : 0;
    world.drainRate = drainRateAt(elapsed);
    if (world.started && !world.cleared && !world.stageCleared) {
      world.hp -= world.drainRate * dt;
      if (world.hp <= 0) {
        world.hp = 0;
        world.gameOver = true;
        world.gameOverReason = 'drain';
        world.events.push({ type: 'gameOver', reason: 'drain' });
        return world;
      }
    }

    updatePlatforms(world);
    updateCrumbles(world);   // v16: 사라지는 발판 타이머(흔들림 → 부서짐 → 재생)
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
    m.landedPlat = -1;

    // 가로 이동
    if (m.vx !== 0) {
      var nx = m.x + m.vx * dt;
      for (k = 0; k < plats.length; k++) {
        p = plats[k];
        if (crGone(p)) continue;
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
      if (crGone(p)) continue;
      if (!(m.x + hw > p.x + 0.5 && m.x - hw < p.x + p.w - 0.5)) continue;
      if (m.vy >= 0) {
        if (oldFeet <= p.y + 2.5 && ny + hh >= p.y) {
          // v16: 점프 버섯 — 밟는 순간 높고 멀리 튕겨 오른다 (착지하지 않고 튕겨 나감)
          if (isMushroom(p)) {
            m.y = p.y - hh;
            var dirB = m.vx < 0 ? -1 : 1;
            m.vx = dirB * Math.max(Math.abs(m.vx), CFG.MUSHROOM_VX);
            m.vy = -CFG.MUSHROOM_VY;
            m.onGround = false; m.standingPlat = -1; m.airTime = 0; m.lastFallVy = 0;
            if (m.propelling) { m.propelling = false; m.lastHold = m.holdTime; }
            m.mushBounces = (m.mushBounces || 0) + 1;
            return { type: 'bounce', plat: p.id, vy: m.vy };
          }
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
      // v16: 이번 스텝에 새로 착지했을 때만 landedPlat을 올린다 (서 있는 동안 매 스텝 착지로 오인해
      //      사라지는 발판 카운트다운이 계속 리셋되는 것을 막는다)
      if (!wasOnGround) m.landedPlat = landedOn;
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
    // v16: 사라지는 발판 착지 → 0.95초 카운트다운 시작(흔들림)
    if (m.landedPlat >= 0) {
      var lp = world.level.platforms[m.landedPlat];
      if (lp && lp.type === 'crumble') touchCrumble(world, lp, m);
    }
    if (ev) {
      if (ev.type === 'land') world.events.push({ type: 'land', idx: m.idx, hard: ev.hard, vy: ev.vy });
      else if (ev.type === 'bonk') world.events.push({ type: 'bonk', idx: m.idx });
      else if (ev.type === 'bounce') world.events.push({ type: 'mushroom', idx: m.idx, plat: ev.plat, x: m.x, y: m.y + m.halfH, vy: ev.vy });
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
          if (crGone(p)) continue;
          if (m.x + m.halfW > p.x + 0.5 && m.x - m.halfW < p.x + p.w - 0.5 &&
              m.y + m.halfH > p.y && m.y - m.halfH < p.y + p.h) {
            if (m.y < p.y) {
              if (isMushroom(p)) {
                // v16: 끌려 올라와 점프 버섯을 밟으면 그대로 튕겨 오른다
                m.y = p.y - m.halfH;
                m.vx = Math.max(Math.abs(m.vx), CFG.MUSHROOM_VX);
                m.vy = -CFG.MUSHROOM_VY;
                m.hanging = false; m.hangTime = 0; m.hangCooldown = CFG.HANG_COOLDOWN;
                m.onGround = false; m.standingPlat = -1;
                ev.push({ type: 'mushroom', idx: i, plat: p.id, x: m.x, y: m.y + m.halfH, vy: m.vy });
              } else {
                m.y = p.y - m.halfH; m.vy = 0; m.vx = 0; m.onGround = true; m.standingPlat = p.id;
                if (p.type === 'crumble') touchCrumble(world, p, m);
              }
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
          // v15: 바나나 1개 = 현재 감소 속도에 비례한 생명력 회복 (이미 가득이면 3.0 유지)
          var heal = bananaHeal(world);
          ev.push({ type: 'banana', id: bn.id, idx: i, x: bn.x, y: bn.y, heal: heal });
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
    /* v16: 시뮬레이션은 점프 시작점 주변 발판만 본다(전체 90개 발판을 매 스텝 훑지 않게 — 같은 결과, 훨씬 빠름) */
    var winLo = Math.min(m0.x, o0.x) - 520, winHi = Math.max(m0.x, o0.x) + 1200;
    var simPlats = [], simIndex = {};
    for (var k0 = 0; k0 < lvSim.platforms.length; k0++) {
      var pl0 = lvSim.platforms[k0];
      var keep = (pl0.x + pl0.w >= winLo && pl0.x <= winHi) || pl0.id === m0.standingPlat || pl0.id === o0.standingPlat;
      if (!keep) continue;
      simIndex[pl0.id] = simPlats.length;
      simPlats.push(pl0);
    }
    for (var s = 0; s < maxSteps; s++) {
      sim.time += dt; t += dt;
      // 발판 위치(움직이는 발판은 시간에 따라 예측)
      platsCache.length = 0;
      for (var k = 0; k < simPlats.length; k++) platsCache.push(platRectAt(simPlats[k], sim.time));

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
          var spk = simIndex[so.standingPlat];
          var pp = spk != null ? platsCache[spk] : null;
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
      cleared: world.cleared,
      hp: world.hp == null ? CFG.MAX_HP : world.hp,
      maxHp: CFG.MAX_HP,
      drainRate: world.drainRate || CFG.HP_BASE_DRAIN,
      gameOver: !!world.gameOver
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
      hp: Math.round((world.hp == null ? CFG.MAX_HP : world.hp) * 10000) / 10000,   // v15: 생명력(하트 3칸)
      go: world.gameOver ? 1 : 0,     // v15: 게임 오버 여부
      gr: world.gameOver ? (world.gameOverReason || 'fell') : undefined,  // v15: 게임 오버 사유('drain' | 'fell')
      dr: Math.round((world.drainRate || CFG.HP_BASE_DRAIN) * 100000) / 100000,      // v15: 현재 초당 감소 속도
      cr: crumbleSnapshot(world),     // v16: 사라지는 발판 상태 [[id, 1=shake|2=gone|3=revive, breakAt, reviveAt], ...]
      authoritative: true             // v13: 호스트 권위 스냅샷(같은 jumpCount에서도 lastJumper(구출 후 턴 포함)를 반영)
    };
  }

  /* v16: 호스트 → 게스트 동기화용 사라지는 발판 상태 목록 (solid는 생략) */
  function crumbleSnapshot(world) {
    var out = [];
    var plats = world.level.platforms;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.type !== 'crumble' || !p.crumble) continue;
      var s = p.crumble.s;
      if (s === 'solid') continue;
      out.push([p.id, s === 'shake' ? 1 : (s === 'gone' ? 2 : 3), Math.round(p.crumble.breakAt * 1000) / 1000, Math.round(p.crumble.reviveAt * 1000) / 1000]);
    }
    return out;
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
    drainRateAt: drainRateAt,
    bananaHeal: bananaHeal,
    supportNear: supportNear,
    platformUnderFoot: platformUnderFoot,
    jumpReach: jumpReach,
    simulateJump: simulateJump,
    planJump: planJump,
    kinkOnRelease: kinkOnRelease,
    tautLaunchKick: tautLaunchKick,
    ropeSpringForce: ropeSpringForce,
    touchCrumble: touchCrumble,
    updateCrumbles: updateCrumbles,
    crumbleSnapshot: crumbleSnapshot
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
