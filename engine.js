/* =========================================================================
 *  🐒 몽키 점프 v20 — 게임 엔진 (2인 모드 부활 직후 연속 추락 버그 수정 · 리스폰 안전 발판 보장 · 부활 안정화 창)
 *
 *  v20 핵심 — 사용자 제보 "2인모드일때 떨어져서 죽으면 리스폰이 안되고 계속죽고 끝나"
 *   - 원인: 온라인 2인 호스트는 부활(epoch 변화) 직후에도 게스트의 옛 원격 위치(net.remote)를 그대로 가지고
 *     있었고, 체크포인트에서 멀리 떨어진 구덩이 위치에 있는 파트너와의 고무줄이 팽팽해져
 *     SLING_GROUND_TAUT/SLING_GROUND_POP·applyRopeCap 이 방금 스폰된 지면의 원숭이를 구덩이로 다시 끌어당겨
 *     연속 추락 → 하트 연속 소모 → 게임 오버가 됐다(엔진 단독으로도 픽스처로 재현).
 *   - ensureSafeCheckpointSpawn: 부활·리셋 시 체크포인트 스폰 아래에 '고체 정지 발판'(비크럼블·비무빙·비버섯)이
 *     있고, 스폰이 크럼블·점프 버섯·무빙 발판 왕복 범위와 겹치지 않는지 검증한다. 불안전하면 가장 가까운
 *     안전 발판 중앙(또는 같은 발판의 안전한 위치)으로 강제 스폰하고, 안전한 발판이 없으면 흙 발판을 새로 보장한다.
 *     범위를 벗어난 체크포인트 인덱스는 마지막 유효 체크포인트로 보정한다.
 *   - restoreAllCrumbles: 부활 시 사라지는 발판을 모두 solid 로 복구한다.
 *   - respawnProtect (CFG.RESPAWN_PROTECT=0.8s): 부활 직후 안정화 창 동안 고무줄 스프링·줄 위치 보정이
 *     지면에 선 원숭이를 끌어내지 않고, bothFell 판정을 보류한다. 부활 직후 vx=vy=0 · 무적 · 카메라 스냅은 game.js 가 보장.
 *   - pruneWorld 는 현재 체크포인트 스폰이 딛는 발판(platId·스폰 아래 발판)을 절대 지우지 않는다.
 *
 *  v19 핵심
 *   - 모드별 거리 점수 배율: 1인(solo) 1.0× · 2인 협동(host/guest/practice) 1.25× —
 *     scoreForX(x, startX, mult) · xForScore · themeAtX(x, startX, mult) · tier/생성기 경계가 배율을 따라간다.
 *   - 다시하기(새 판): resetRun 이 runSerial 을 올리고(스냅샷 rs) 새 seed 로 월드를 다시 만든다.
 *     게스트 applySnapshot 은 rs 가 더 작은(늦게 도착한) 옛 판 스냅샷을 무시하고, epoch 변화가
 *     재시작(rematchStart)인지 부활(authRespawn)인지 rs 로 구분하며, 재시작 때 maxX·tier 를 되돌린다.
 *   - 게스트는 로컬에서 체크포인트를 올리지 않는다(checkProgress) — 게스트의 앞선 pruneWorld 가
 *     호스트에는 있는 발판을 지워 버려 “발판 없이 공중에 뜨는” 현상을 막는다.
 *
 *  v18 핵심
 *   - 단방향 구출 물리: 한쪽이 매달린(hanging=true) 동안 구출자(위, hanging=false)는 매달린 파트너의
 *     무게·로프 장력·줄 위치 보정·탄성 반동을 전혀 받지 않는다. 줄은 매달린 쪽만 앵커 쪽으로 끌어당기고
 *     (구출), 구출자의 점프·이동·착지 궤적은 파트너가 매달리지 않은 자유 점프와 완전히 같다.
 *   - 스킨 5종(탐험가·해적 캡틴·닌자·우주비행사·황금 왕관)과 점수 해금 로직, KST 월간 시즌 키(YYYY-MM) 계산을
 *     DOM 비의존 순수 함수로 제공한다(브라우저와 QuickJS 테스트가 함께 사용).
 *
 *  v16 핵심 — 25,200px 대장정 (사라지는 발판 · 점프 버섯 · 윗길/아랫길 분기 · 홀드 점프 · 고무줄 탄성 물리 · 하트 3개 생명력)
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
    HANG_ANCHOR_FACTOR: 0,    // v18: 구출자(앵커)가 받는 반동 비율 = 0 (단방향 구출 물리 — 예전 0.08)
    HANG_RESCUER_FREE: true,  // v18: 매달린 파트너의 무게·장력·줄 반동이 구출자에게 전혀 전달되지 않는다
    HANG_SNAP: 500,           // v17: 위 원숭이가 점프할 때 매달린 쪽이 받는 탄성 튕김(슬링샷 구출 — 더 높이·멀리)
    HANG_FORWARD_SHARE: 0.46, // v17: 구출 점프 때 매달린 원숭이가 앞쪽으로 받는 전진 속도 비율
    /* ── v17: 줄 당겨 던지기(슬링샷 탄성) ─────────────────────── */
    SLING_LEAD_REACT: 0.12,   // 팽팽한 줄이 앞선 원숭이를 뒤로 잡아당기는 반동 비율(작을수록 앞선 주자의 추진이 살아남)
    SLING_BOUNCE: 0.95,       // 팽팽한 줄 반동 계수(일반 슬링샷) — 뒤처진 원숭이에게 전달되는 분리 속도 배율
    SLING_GRACE: 0.55,        // 슬링샷으로 날아가는 동안에는 줄 길이 초과만으로 매달림 전환하지 않는 유예(초)
    SLING_FOLLOW_CARRY: 0.74, // 둘 다 공중일 때 줄 최대 길이 초과분 중 뒤처진 원숭이가 끌려가는 비율
    SLING_GROUND_TAUT: 0.46,  // 줄 팽팽함(tautT)이 이 이상이면 서 있던 뒤처진 원숭이도 줄에 끌려 떠오른다
    SLING_GROUND_POP: 460,    // 줄에 끌려 지면을 박차고 오를 때 추가 상승 속도(px/s) — 슬링샷 포물선 아치
    SLING_KICK_VX: 180,       // 줄에 낚아채일 때 뒤처진 원숭이가 받는 전진 탄성 킥(px/s)
    SLING_MAX_V: 900,         // 슬링샷으로 얻는 속도 안전 상한(px/s)
    HANG_GRAVITY_MULT: 0.5,   // 매달린 원숭이에 작용하는 유효 중력 배율 — 고무줄이 무게를 받쳐줘 일반 중력(2600)에서도 구출 점프가 가능하도록
    HANG_COOLDOWN: 0.35,
    DEATH_Y: 700,             // 데드존

    /* ── 선/후발 보정 ──────────────────────────────────────── */
    LEAD_EPS: 10,
    BOOST_LEAD: 0.90,         // 앞선 원숭이 점프력 -10%
    BOOST_TRAIL: 1.10,        // 뒤처진 원숭이 점프력 +10%

    RESPAWN_INVULN: 0.7,
    RESPAWN_PROTECT: 0.8,     // v20: 부활 직후 안정화 창(초) — 이 동안은 고무줄 슬링샷·줄 위치 보정이 지면의 원숭이를 끌어내지 않고 동반 추락 판정을 보류한다
    STEP: 1 / 60,

    /* ── v17: 무한 스테이지 · 거리 점수 · 구간별 난이도 ── */
    START_X: 220,              // 거리 점수 기준점(출발 시 가장 앞선 원숭이 x) — 시작 점수 0
    SCORE_PX: 25,              // 1점 = 25px (1,000점 = 25,000px)
    /* v19: 2인 협동(온라인 host/guest · 로컬 2인)은 거리 점수 1.25배 — 1인은 그대로 1.0배 */
    SOLO_SCORE_MULT: 1.0,
    COOP_SCORE_MULT: 1.25,
    TIER1_END_SCORE: 1000,     // 0~1,000점 = Lv.1 (v16 손제작 구간)
    TIER_STEP_SCORE: 2000,     // 1,000점 이후 2,000점마다 Lv.2 → Lv.3 → ...
    GEN_AHEAD: 3200,           // 현재 최대 x보다 이만큼 앞까지 무한 발판을 미리 생성
    KEEP_BEHIND: 1800,         // 현재 체크포인트보다 이만큼 뒤쪽 발판만 정리(그 앞·체크포인트 주변은 절대 보존)
    TIER_BLEND_X: 700,         // 난이도 구간 경계 ±px 구간에서 배경 테마 크로스페이드
    PREFIX_WIDTH: 25200,       // v16 손제작 구간 폭(0~약 1,000점)
    PREFIX_PLATFORMS: 90,      // v16 손제작 발판 수
    GEN_Y_MIN: 150,            // 생성 발판 높이 범위(위)
    GEN_Y_MAX: 555,            // 생성 발판 높이 범위(아래)
    CP_SPACING_MIN: 650,       // 무한 구간 체크포인트 간격(최소)
    CP_SPACING_MAX: 1050,      // 무한 구간 체크포인트 간격(최대)
    CP_FORCE_DIST: 1350,       // 이 이상 체크포인트가 없으면 다음 발판은 안전한 흙 발판으로 강제
    GROUND_BODY_DEPTH: 1600,   // v17: 흙/기둥 발판의 몸통 충돌 깊이(화면 아래 지표까지 이어지는 몸통 — 벽 통과 방지)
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

  /* =====================================================================
   *  v17: 무한 스테이지 · 거리 점수 · 구간별 난이도 · 시드 기반 절차 생성
   *   - 점수: floor(max(0, maxX - START_X) / 25)  (1점 = 25px)
   *   - 난이도: 0~1,000 Lv.1  ·  1,000~3,000 Lv.2  ·  3,000~5,000 Lv.3  ·  이후 2,000점마다 +1
   *   - 시드 PRNG(mulberry32)로 호스트·게스트가 완전히 같은 무한 맵을 만든다.
   *   - v16 손제작 구간(0~약 1,000점, 25,200px) 뒤를 이어서 발판·바나나·체크포인트를 끝없이 생성.
   *   - 생성 발판은 실제 점프 물리(JUMP_VX/JUMP_VY/GRAVITY/HOLD)로 도달 가능함을 매 배치마다 검증.
   * ===================================================================== */
  var PREFIX_THEME_SEQ = ['autumn', 'dusk', 'mist', 'night', 'golden'];
  var THEME_CYCLE = ['autumn', 'dusk', 'mist', 'night', 'golden', 'blossom'];
  var _landCache = {};

  function clampN(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerpN(a, b, t) { return a + (b - a) * t; }

  /* 점수 → 난이도 단계: 0~999 Lv.1 / 1000~2999 Lv.2 / 3000~4999 Lv.3 / 5000~6999 Lv.4 ... */
  function tierForScore(score) {
    score = Math.max(0, Math.floor(score || 0));
    if (score < CFG.TIER1_END_SCORE) return 1;
    return 2 + Math.floor((score - CFG.TIER1_END_SCORE) / CFG.TIER_STEP_SCORE);
  }
  /* 단계가 시작되는 점수: Lv.1=0, Lv.2=1000, Lv.3=3000, Lv.4=5000, Lv.5=7000 ... */
  function tierStartScore(tier) {
    tier = Math.max(1, Math.floor(tier || 1));
    if (tier <= 1) return 0;
    return CFG.TIER1_END_SCORE + (tier - 2) * CFG.TIER_STEP_SCORE;
  }
  /* v19: 모드별 거리 점수 배율 — 1인(solo) 1.0배, 2인 협동(host/guest/practice) 1.25배 */
  function scoreMultForMode(mode) {
    return mode === 'solo' ? CFG.SOLO_SCORE_MULT : CFG.COOP_SCORE_MULT;
  }
  /* 진행 거리 → 점수 (1점 = 25px × 배율). mult 를 생략하면 1.0배(1인 기준) */
  function scoreForX(x, startX, mult) {
    var sx = (startX == null) ? CFG.START_X : startX;
    var m = (typeof mult === 'number' && mult > 0 && isFinite(mult)) ? mult : 1;
    return Math.floor(Math.max(0, (x - sx)) / CFG.SCORE_PX * m);
  }
  /* 점수 → x 위치 (scoreForX 의 역함수, 배율 반영) — 난이도 경계·테마 경계 계산용 */
  function xForScore(score, startX, mult) {
    var sx = (startX == null) ? CFG.START_X : startX;
    var m = (typeof mult === 'number' && mult > 0 && isFinite(mult)) ? mult : 1;
    return sx + Math.max(0, score || 0) * CFG.SCORE_PX / m;
  }
  function scoreFor(world) {
    if (!world) return 0;
    var m = (typeof world.scoreMult === 'number' && world.scoreMult > 0) ? world.scoreMult : scoreMultForMode(world.mode);
    return scoreForX(world.maxX, world.startX == null ? CFG.START_X : world.startX, m);
  }

  /* 결정론적 시드 PRNG (mulberry32) — 호스트·게스트 동일 맵 보장 */
  function mulberry32(a) {
    a = (a >>> 0);
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normSeed(s) {
    if (typeof s === 'number' && isFinite(s)) return (Math.floor(s) >>> 0);
    if (typeof s === 'string' && s.length) {
      var h = 2166136261;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }
    return ((Math.random() * 0xFFFFFFFF) >>> 0);
  }

  /* v16 구간(0~25,200px)의 5가지 테마 크로스페이드 그대로 */
  function prefixThemeAtX(x) {
    var p = clampN(x / CFG.PREFIX_WIDTH, 0, 1);
    var half = 0.055, n = PREFIX_THEME_SEQ.length;
    for (var i = 0; i < n - 1; i++) {
      var b = (i + 1) / n;
      if (p < b - half) return { a: PREFIX_THEME_SEQ[i], b: PREFIX_THEME_SEQ[i], t: 0 };
      if (p <= b + half) {
        var t = (p - (b - half)) / (2 * half);
        t = t * t * (3 - 2 * t);
        return { a: PREFIX_THEME_SEQ[i], b: PREFIX_THEME_SEQ[i + 1], t: t };
      }
    }
    return { a: PREFIX_THEME_SEQ[n - 1], b: PREFIX_THEME_SEQ[n - 1], t: 0 };
  }
  /* 구간별 테마 순환(6가지): Lv.1 끝 golden → Lv.2 blossom → Lv.3 autumn → dusk → mist → night → golden ... */
  function tierThemeName(tier) {
    tier = Math.max(1, Math.floor(tier || 1));
    return THEME_CYCLE[(4 + (tier - 1)) % THEME_CYCLE.length];
  }
  /* x 위치의 배경 테마 블렌드 { a, b, t } — v16 구간은 기존 20/40/60/80% 경계, 이후는 난이도 경계(±700px)에서 크로스페이드 */
  function themeAtX(x, startX, mult) {
    var sx = (startX == null) ? CFG.START_X : startX;
    var m = (typeof mult === 'number' && mult > 0 && isFinite(mult)) ? mult : 1;
    var B2 = xForScore(tierStartScore(2), sx, m);   // 1000점 경계 x (v19: 2인 1.25배면 20,220px)
    var half = CFG.TIER_BLEND_X;
    if (x < B2 - half) return prefixThemeAtX(x);
    var stepPx = CFG.TIER_STEP_SCORE * CFG.SCORE_PX / m;   // 1인 50,000px · 2인 40,000px
    var k = 2 + Math.floor(Math.max(0, (x - (B2 - half)) / stepPx));
    var Bk = B2 + (k - 2) * stepPx;
    var prevThe = tierThemeName(k - 1), cur = tierThemeName(k);
    if (x < Bk + half) {
      var t = clampN((x - (Bk - half)) / (2 * half), 0, 1);
      t = t * t * (3 - 2 * t);
      return { a: prevThe, b: cur, t: t };
    }
    return { a: cur, b: cur, t: 0 };
  }

  /* 난이도 단계별 생성 파라미터 — 단계가 오를수록 좁아지고·멀어지고·높낮이가 커지고·기믹이 늘어난다 */
  function tierParams(tier) {
    var g = clampN((tier - 1) / 7, 0, 1);
    return {
      tier: tier, g: g,
      wMin: Math.round(lerpN(150, 74, g)),
      wMax: Math.round(lerpN(240, 128, g)),
      plankMin: Math.round(lerpN(130, 88, g)),
      plankMax: Math.round(lerpN(200, 128, g)),
      pillarMin: Math.round(lerpN(96, 70, g)),
      pillarMax: Math.round(lerpN(120, 86, g)),
      gapMin: Math.round(lerpN(115, 150, g)),
      gapMax: Math.round(lerpN(250, 325, g)),
      upMax: Math.round(lerpN(100, 150, g)),
      dropMax: Math.round(lerpN(100, 190, g)),
      pCrumble: lerpN(0.10, 0.20, g),
      pMoving: lerpN(0.08, 0.16, g),
      pMushroom: lerpN(0.05, 0.08, g),
      pPillar: lerpN(0.08, 0.14, g),
      pPlank: lerpN(0.14, 0.16, g),
      pBranch: lerpN(0.10, 0.24, g)
    };
  }

  /* 실제 점프 물리로 표적 높이 dy(내려가는 교차)에 닿는 x — step()/jumpReach 와 같은 식 */
  function landingDx(hold, mult, dy) {
    var key = Math.round(hold * 100) + '|' + mult + '|' + dy;
    var c = _landCache[key];
    if (c !== undefined) return c;
    var dt = CFG.STEP;
    var vx = CFG.JUMP_VX * mult, vy = -CFG.JUMP_VY * mult;
    var steps = Math.max(1, Math.min(Math.round(CFG.HOLD_TIME / dt), Math.round((hold || 0) / dt)));
    var x = 0, y = 0, released = false, out = null;
    for (var s = 0; s < 900; s++) {
      var py = y;
      if (s < steps) {
        vy = Math.min(CFG.HOLD_MAX_VY, vy + CFG.HOLD_GRAVITY * dt);
        vx = Math.min(CFG.HOLD_VX_HARD * mult, vx + CFG.HOLD_ACCEL_X * mult * dt);
      } else {
        if (!released) {
          released = true;
          vx *= CFG.RELEASE_VX_MULT;
          if (vy < 0) vy = Math.max(vy * CFG.RELEASE_VY_MULT, CFG.RELEASE_VY_MIN);
        }
        vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      }
      x += vx * dt; y += vy * dt;
      if (py <= dy && y >= dy && vy > 0) { out = x; break; }
    }
    _landCache[key] = out;
    return out;
  }
  /* 고무줄(동반 원숭이가 46px 뒤에 서 있음)을 고려한 착지 x — 착지 전에 줄에 매달리게 되면 null.
   *  실제 handleHang 조건(동반보다 60px 이상 아래 + 줄 길이 HANG_LEN 초과)을 그대로 따라
   *  생성 발판이 '매달림·구출 없이도' 곧바로 점프해 닿도록 보장한다. */
  var _ropeLandCache = {};
  function ropeLandingDx(hold, mult, dy) {
    var key = Math.round(hold * 100) + '|' + mult + '|' + dy;
    var c = _ropeLandCache[key];
    if (c !== undefined) return c;
    var dt = CFG.STEP;
    var vx = CFG.JUMP_VX * mult, vy = -CFG.JUMP_VY * mult;
    var steps = Math.max(1, Math.min(Math.round(CFG.HOLD_TIME / dt), Math.round((hold || 0) / dt)));
    var x = 0, y = 0, released = false, out = null;
    for (var s = 0; s < 900; s++) {
      var py = y;
      if (s < steps) {
        vy = Math.min(CFG.HOLD_MAX_VY, vy + CFG.HOLD_GRAVITY * dt);
        vx = Math.min(CFG.HOLD_VX_HARD * mult, vx + CFG.HOLD_ACCEL_X * mult * dt);
      } else {
        if (!released) {
          released = true;
          vx *= CFG.RELEASE_VX_MULT;
          if (vy < 0) vy = Math.max(vy * CFG.RELEASE_VY_MULT, CFG.RELEASE_VY_MIN);
        }
        vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      }
      x += vx * dt; y += vy * dt;
      if (py <= dy && y >= dy && vy > 0) { out = x; break; }
      if (y > 60 && Math.hypot(x + 46, y) > CFG.HANG_LEN - 22) { out = null; break; }
    }
    _ropeLandCache[key] = out;
    return out;
  }
  /* from 발판 오른쪽 끝에서 실제 점프로 to 발판에 (roomL>=8 · roomR>=22) 착지 가능한가?
   * 선/후발 보정(-10%/+10%) 모두에서 착지 가능하도록 세 배율을 모두 확인한다. */
  function canReachRect(from, to) {
    var startCx = from.x + from.w - CFG.HALF_W;
    var dy = Math.round(to.y - from.y);
    if (dy < -200 || dy > 420) return false;
    var lo = to.x + 8, hi = to.x + to.w - 22;
    if (hi < lo) { var mid = to.x + to.w / 2; lo = mid - 14; hi = mid + 14; }
    var mults = [0.9, 1.0, 1.1];
    for (var mi = 0; mi < mults.length; mi++) {
      var m = mults[mi], ok = false;
      for (var h = 0; h <= CFG.HOLD_TIME + 1e-6; h += 0.02) {
        var hh = Math.min(CFG.HOLD_TIME, Math.round(h * 100) / 100);
        var dx = ropeLandingDx(hh, m, dy);
        if (dx == null) continue;
        var lx = startCx + dx;
        if (lx >= lo && lx <= hi) { ok = true; break; }
      }
      if (!ok) return false;
    }
    return true;
  }
  /* 점프 버섯에서 튕겨 오른 뒤 표적 높이에 닿는 x */
  function bounceDx(dy) {
    var dt = CFG.STEP, vx = CFG.MUSHROOM_VX, vy = -CFG.MUSHROOM_VY, x = 0, y = 0;
    for (var s = 0; s < 600; s++) {
      vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      x += vx * dt; y += vy * dt;
      if (y >= dy && vy > 0) return x;
    }
    return null;
  }
  function canReachFromMushroom(mush, to) {
    var dx = bounceDx(Math.round(to.y - mush.y));
    if (dx == null) return false;
    // v17: 튕긴 원숭이는 고무줄 장력에 끌려 자유 포물선보다 앞으로 60~110px 덜 나간다.
    //  → 자유 궤적이 발판 안쪽(+100px~끝+10px)에 닿도록 해 실제 착지도 발판 안에 여유 있게 들어온다.
    var lo = to.x + 100, hi = to.x + to.w + 10;
    if (hi < lo) { var mid = to.x + to.w / 2; lo = mid - 30; hi = mid + 30; }
    for (var cx = mush.x + 18; cx <= mush.x + mush.w - 18; cx += 6) {
      var lx = cx + dx;
      if (lx >= lo && lx <= hi) return true;
    }
    return false;
  }

  function randRange(g, a, b) { return a + (b - a) * g.rng(); }
  function randInt(g, a, b) { a = Math.ceil(a); b = Math.floor(b); if (b < a) b = a; return a + Math.floor(g.rng() * (b - a + 1)); }
  function isSafeStatic(p) {
    return !!(p && !p.move && p.type !== 'crumble' && p.type !== 'mushroom' && p.kind !== 'crumble' && p.kind !== 'mushroom');
  }
  function platById(lv, id) {
    if (!lv || !lv.platMap) return null;
    return lv.platMap[id] || null;
  }
  function bananaById(world, id) {
    if (!world || !world.bananaMap) return null;
    return world.bananaMap[id] || null;
  }
  function rectOf(p) { return { x: p.baseX, y: p.baseY, w: p.w, h: p.h, kind: p.kind, style: p.style }; }
  /* v17: 흙·기둥 발판은 화면 아래 지표까지 이어지는 몸통 전체를 충돌체로 본다.
   *  (기존에는 p.h=26 인 낮은 흙 발판이 시각적으로는 깊은 기둥 몸통으로 그려졌는데 충돌은 26px 뿐이어서
   *   매달린 원숭이가 몸통 안으로 파고드는 버그가 있었다.) */
  function platEffH(p) {
    if (!p) return 0;
    if (p.kind === 'ground' || p.style === 'ground' || p.style === 'pillar') return Math.max(p.h || 0, CFG.GROUND_BODY_DEPTH);
    return p.h || 0;
  }
  /* v17: 원숭이 AABB가 발판 옆면/몸통 안에 들어가 있으면 가장 가까운 옆면으로 밀어낸다 (벽 통과·끼임 방지).
   *  - 매달림 직후·로프 장력/구출 이동·온라인 원격 위치 보정 등 moveBody 스윕을 거치지 않은 위치에도 적용.
   *  - 최소 침투 방향으로 밀고 벽 안쪽 속도 성분을 0으로 만든다(진자처럼 벽을 타고 흔들림). */
  function resolveMonkeyWalls(world, m) {
    if (!world || !m || m.kinematic) return false;
    var lv = world.level;
    if (!lv || !lv.platforms) return false;
    var plats = lv.platforms, hw = m.halfW, hh = m.halfH;
    var pushed = false;
    for (var it = 0; it < 2; it++) {
      var hit = false;
      for (var k = 0; k < plats.length; k++) {
        var p = plats[k];
        if (crGone(p)) continue;
        var eh = platEffH(p);
        // 위에서 착지한 상태(발이 윗면)는 충돌 아님
        if (!(m.x + hw > p.x + 0.5 && m.x - hw < p.x + p.w - 0.5 && m.y + hh > p.y + 1.5 && m.y - hh < p.y + eh)) continue;
        var penL = (m.x + hw) - p.x;
        var penR = (p.x + p.w) - (m.x - hw);
        if (penL <= penR) {
          m.x = p.x - hw;
          if (m.vx > 0) m.vx = 0;
        } else {
          m.x = p.x + p.w + hw;
          if (m.vx < 0) m.vx = 0;
        }
        hit = true; pushed = true;
      }
      if (!hit) break;
    }
    return pushed;
  }
  function resolveAllWalls(world) {
    if (!world || !world.monkeys) return;
    for (var i = 0; i < 2; i++) resolveMonkeyWalls(world, world.monkeys[i]);
  }

  /* ---------------------------------------------------------------------
   *  v20: 리스폰 안전장치 — 체크포인트 스폰 아래에 실제로 설 수 있는 고체 발판을 보장하고
   *  사라지는 발판을 모두 복구한다 (2인 온라인 부활 직후 연속 추락 방지)
   * ------------------------------------------------------------------- */
  /* 사라지는 발판 전부 복구 — 부활·재시작 시 gone/revive/shake 상태를 모두 solid 로 되돌린다 */
  function restoreAllCrumbles(world) {
    var lv = world && world.level;
    if (!lv || !lv.platforms) return 0;
    var n = 0;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      if (p && p.type === 'crumble' && p.crumble) {
        if (p.crumble.s !== 'solid') n++;
        p.crumble.s = 'solid';
        p.crumble.breakAt = 0;
        p.crumble.reviveAt = 0;
        p.crumble.shakeAt = -99;
      }
    }
    return n;
  }
  /* 스폰 좌표 (x, feetY) 아래에 원숭이가 온전히 올라설 수 있는 '고체 정지 발판'이 있는지 찾는다.
   *  crumble·mushroom·움직이는 발판은 제외한다(부활 직후 사라지거나 움직여서 다시 떨어질 수 있으므로). */
  function spawnSupportPlat(lv, x, feetY) {
    if (!lv || !lv.platforms) return null;
    var best = null, bestDy = 1e9;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      if (!isSafeStatic(p)) continue;
      if (x - CFG.HALF_W < p.x - 1 || x + CFG.HALF_W > p.x + p.w + 1) continue;
      var dy = Math.abs(p.y - feetY);
      if (dy > 6) continue;
      if (dy < bestDy) { best = p; bestDy = dy; }
    }
    return best;
  }
  /* 체크포인트 주변에서 가장 가까운 안전한 고체 정지 발판 (두 원숭이가 설 만큼 넓고 데드존보다 충분히 위) */
  function nearestSafePlat(lv, cp) {
    if (!lv || !lv.platforms) return null;
    var deathY = lv.deathY || CFG.DEATH_Y;
    var cxp = cp && cp.x != null ? cp.x : 0;
    var cyp = cp && cp.y != null ? cp.y : 300;
    var minW = CFG.HALF_W * 2 + 24;
    var best = null, bestScore = 1e15;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      if (!isSafeStatic(p)) continue;
      if (p.y > deathY - 80) continue;
      if (p.w < minW) continue;
      var cx = p.x + p.w / 2;
      var score = Math.abs(cx - cxp) + Math.abs(p.y - cyp) * 0.6;
      if (score < bestScore) { bestScore = score; best = p; }
    }
    return best;
  }
  /* 주어진 발판 위 두 원숭이 스폰 좌표 — 발판 중앙 부근에 나란히, 발이 윗면에 딱 닿도록 */
  function spawnsOnPlat(p) {
    var hw = CFG.HALF_W;
    var left = p.x + hw + 2, right = p.x + p.w - hw - 2;
    if (right < left) { left = right = p.x + p.w / 2; }
    var cx = clampN(p.x + p.w / 2, left, right);
    var half = Math.min(23, Math.max(0, (right - left) / 2));
    var x0 = clampN(cx - half, left, right);
    var x1 = clampN(cx + half, left, right);
    var y = p.y - CFG.HALF_H;
    return [{ x: Math.round(x0), y: y }, { x: Math.round(x1), y: y }];
  }
  /* 유효한 안전 발판이 하나도 없으면 체크포인트 자리에 넓은 흙 발판을 새로 보장한다 */
  function ensureFallbackPad(world, cp) {
    var lv = world.level;
    var y = Math.round(clampN(cp && cp.y != null ? cp.y : 300, CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
    var x = Math.round((cp && cp.x != null ? cp.x : 0) - 40);
    var p = {
      id: lv.nextPlatId++, x: x, y: y, w: 180, h: 420, kind: 'ground',
      move: null, style: null, type: null, baseX: x, baseY: y, prevX: x, prevY: y, dx: 0, dy: 0,
      gen: true, tier: world.tier || 1, role: 'respawnPad'
    };
    lv.platforms.push(p); lv.platMap[p.id] = p;
    if (x + p.w > lv.width) lv.width = x + p.w;
    return p;
  }
  /* v20: 스폰 지점이 크럼블·점프 버섯·움직이는 발판과 겹치지 않는지 — 겹치면 부활 직후 사라지거나 튕기거나
   *  지나가는 무빙 발판에 실려 체크포인트를 벗어날 수 있다. 움직이는 발판은 왕복 범위 전체로 검사한다. */
  function spawnPointClear(lv, x, feetY, selfPlat) {
    if (!lv || !lv.platforms) return true;
    var hw = CFG.HALF_W + 6;
    var l = x - hw, r = x + hw;
    for (var i = 0; i < lv.platforms.length; i++) {
      var q = lv.platforms[i];
      if (!q || q === selfPlat) continue;
      if (q.move) {
        var mv = q.move;
        var qx0 = q.baseX, qx1 = q.baseX + q.w + Math.max(0, mv.dx || 0);
        var qy0 = q.baseY + Math.min(0, mv.dy || 0), qy1 = q.baseY + Math.max(0, mv.dy || 0);
        if (r > qx0 && l < qx1 && feetY >= qy0 - 26 && feetY <= qy1 + 34) return false;
        continue;
      }
      if (q.type === 'crumble' || q.kind === 'crumble' || q.type === 'mushroom' || q.kind === 'mushroom') {
        if (r > q.x && l < q.x + q.w && Math.abs(q.y - feetY) < 30) return false;
      }
    }
    return true;
  }
  /* 발판 위에서 안전한(장애물과 겹치지 않는) 두 스폰 좌표 쌍을 찾는다 — 발판 중앙에 가까운 후보부터 */
  function clearSpawnsOnPlat(lv, p) {
    var hw = CFG.HALF_W;
    var left = p.x + hw + 2, right = p.x + p.w - hw - 2;
    if (right < left) { left = right = p.x + p.w / 2; }
    var half = Math.min(23, Math.max(0, (right - left) / 2));
    var cx = p.x + p.w / 2;
    var best = null, bestD = 1e9;
    var y = p.y - CFG.HALF_H;
    for (var c = left + half; c <= right - half + 1e-6; c += 6) {
      var a = c - half, b = c + half;
      if (a < left - 1e-6 || b > right + 1e-6) continue;
      if (!spawnPointClear(lv, a, p.y, p) || !spawnPointClear(lv, b, p.y, p)) continue;
      var d = Math.abs(c - cx);
      if (d < bestD) { bestD = d; best = [{ x: Math.round(a), y: y }, { x: Math.round(b), y: y }]; }
    }
    return best;
  }
  /* cp 주변에서 안전한 고체 정지 발판 + 스폰 쌍을 찾는다 (preferPlat 우선) */
  function findSafeSpawnPair(lv, cp, preferPlat) {
    var deathY = lv.deathY || CFG.DEATH_Y;
    var cxp = cp && cp.x != null ? cp.x : 0, cyp = cp && cp.y != null ? cp.y : 300;
    var minW = CFG.HALF_W * 2 + 12;
    var best = null, bestPlat = null, bestScore = 1e15;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      if (!isSafeStatic(p)) continue;
      if (p.y > deathY - 80) continue;
      if (p.w < minW) continue;
      var pair = clearSpawnsOnPlat(lv, p);
      if (!pair) continue;
      var score = Math.abs((p.x + p.w / 2) - cxp) + Math.abs(p.y - cyp) * 0.6;
      if (p === preferPlat) score -= 1e6;
      if (score < bestScore) { bestScore = score; best = pair; bestPlat = p; }
    }
    return best ? { pair: best, plat: bestPlat } : null;
  }
  /* 체크포인트 스폰을 검증하고, 아래에 안전한 고체 발판이 없으면 가장 가까운 유효 발판 중앙 위로 강제 스폰한다.
   *  (크럼블·점프 버섯·움직이는 발판·허공·prune 로 사라진 발판 위 스폰 → 부활하자마자 재추락하는 것을 막는다) */
  function ensureSafeCheckpointSpawn(world, cpIndex) {
    var lv = world && world.level;
    var cps = lv && lv.checkpoints;
    if (!cps || !cps.length) return null;
    var idx = clampN(Math.floor(cpIndex || 0), 0, cps.length - 1);
    var cp = cps[idx];
    var deathY = lv.deathY || CFG.DEATH_Y;
    function valid(sp) {
      if (!sp || sp.y + CFG.HALF_H > deathY - 30) return false;
      var p = spawnSupportPlat(lv, sp.x, sp.y + CFG.HALF_H);
      if (!p) return false;
      return spawnPointClear(lv, sp.x, p.y, p);
    }
    if (cp.spawn && cp.spawn[0] && cp.spawn[1] && valid(cp.spawn[0]) && valid(cp.spawn[1])) return cp;
    /* 한쪽이라도 불안전 — 유효한 스폰이 가리키는 발판 우선 → cp 주변의 안전 발판 → 없으면 새 발판 */
    var prefer = null;
    if (cp.spawn && cp.spawn[0] && valid(cp.spawn[0])) prefer = spawnSupportPlat(lv, cp.spawn[0].x, cp.spawn[0].y + CFG.HALF_H);
    if (!prefer && cp.spawn && cp.spawn[1] && valid(cp.spawn[1])) prefer = spawnSupportPlat(lv, cp.spawn[1].x, cp.spawn[1].y + CFG.HALF_H);
    if (!prefer && cp.platId != null) { var byId = platById(lv, cp.platId); if (isSafeStatic(byId) && byId.y <= deathY - 80 && clearSpawnsOnPlat(lv, byId)) prefer = byId; }
    var found = findSafeSpawnPair(lv, cp, prefer);
    if (!found) {
      var fb = nearestSafePlat(lv, cp) || ensureFallbackPad(world, cp);
      found = { pair: spawnsOnPlat(fb), plat: fb };
    }
    cp.spawn = found.pair;
    cp.platId = found.plat.id;
    cp.y = found.plat.y;
    return cp;
  }

  /* v16 손제작 구간을 복제하고 그 뒤를 이을 무한 생성기 상태를 붙인 새 레벨을 만든다 (월드별 독립) */
  function buildWorldLevel(world, seed) {
    seed = normSeed(seed);
    world.seed = seed;
    var tpl = STAGES[0];
    var lv = {
      id: 1, name: tpl.name, theme: 'autumn', infinite: true,
      deathY: tpl.deathY || CFG.DEATH_Y,
      zones: tpl.zones,
      platforms: [], platMap: {}, checkpoints: [],
      goal: null, width: tpl.width || CFG.PREFIX_WIDTH,
      nextPlatId: 0, nextBananaId: 0, gen: null
    };
    var i;
    for (i = 0; i < tpl.platforms.length; i++) {
      var t = tpl.platforms[i];
      var p = {
        id: i, x: t.x, y: t.y, w: t.w, h: t.h, kind: t.kind,
        move: t.move ? { dx: t.move.dx || 0, dy: t.move.dy || 0, period: t.move.period, phase: t.move.phase || 0 } : null,
        style: t.style || null, type: t.type || null,
        baseX: t.x, baseY: t.y, prevX: t.x, prevY: t.y, dx: 0, dy: 0
      };
      if (p.kind === 'crumble') p.type = 'crumble';
      else if (p.kind === 'mushroom') p.type = 'mushroom';
      if (p.type === 'crumble') p.crumble = { s: 'solid', breakAt: 0, reviveAt: 0, shakeAt: -99 };
      lv.platforms.push(p); lv.platMap[p.id] = p;
    }
    lv.nextPlatId = tpl.platforms.length;
    for (i = 0; i < tpl.checkpoints.length; i++) {
      var tc = tpl.checkpoints[i];
      lv.checkpoints.push({
        x: tc.x, y: tc.y, name: tc.name,
        spawn: [{ x: tc.spawn[0].x, y: tc.spawn[0].y }, { x: tc.spawn[1].x, y: tc.spawn[1].y }]
      });
    }
    var last = tpl.platforms[tpl.platforms.length - 1];
    var lastX = last.x + last.w, lastY = last.y;
    var lastCp = tpl.checkpoints[tpl.checkpoints.length - 1];
    lv.gen = {
      seed: seed, rng: mulberry32(seed),
      prevId: tpl.platforms.length - 1,
      nextX: lastX, frontierX: lastX, steps: 0,
      lastCpX: lastCp.x, nextCpX: lastCp.x + CFG.CP_SPACING_MIN
    };
    world.level = lv;
    world.bananas = [];
    world.bananaMap = {};
    var raw = tpl.bananasRaw || [];
    for (i = 0; i < raw.length; i++) {
      var bn = { id: i, x: raw[i][0], y: raw[i][1], taken: false };
      world.bananas.push(bn); world.bananaMap[bn.id] = bn;
    }
    lv.nextBananaId = raw.length;
    world.bananaSet = new Set();
    world.tier = 1;
    world.maxX = CFG.START_X;
    world.stage = 1;
    world.stageCleared = false;
    world.stageClearTimer = 0;
    return lv;
  }

  function addGenPlatform(world, spec) {
    var lv = world.level;
    var p = {
      id: lv.nextPlatId++,
      x: spec.x, y: spec.y, w: spec.w, h: spec.h, kind: spec.kind,
      move: spec.move || null, style: spec.style || null, type: spec.type || null,
      baseX: spec.x, baseY: spec.y, prevX: spec.x, prevY: spec.y, dx: 0, dy: 0,
      gen: true, tier: spec.tier, role: spec.role || null
    };
    if (p.kind === 'crumble') p.type = 'crumble';
    else if (p.kind === 'mushroom') p.type = 'mushroom';
    if (p.type === 'crumble') p.crumble = { s: 'solid', breakAt: 0, reviveAt: 0, shakeAt: -99 };
    lv.platforms.push(p); lv.platMap[p.id] = p;
    var right = p.baseX + p.w + (p.move && p.move.dx > 0 ? p.move.dx : 0);
    if (right > lv.width) lv.width = right;
    if (right > lv.gen.frontierX) lv.gen.frontierX = right;
    return p;
  }

  function addGenBanana(world, x, y) {
    var lv = world.level;
    var bn = { id: lv.nextBananaId++, x: Math.round(x), y: Math.round(y), taken: false };
    world.bananas.push(bn); world.bananaMap[bn.id] = bn;
    return bn;
  }
  function addPlatBananas(world, p, count) {
    for (var i = 0; i < count; i++) {
      var u = count === 1 ? 0.5 : (i + 0.5) / count;
      var bx = p.x + p.w * clampN(u + (world.level.gen.rng() - 0.5) * 0.18, 0.18, 0.82);
      var by = p.y - randInt(world.level.gen, 48, 86);
      if (by < 25) by = p.y - 30;
      addGenBanana(world, bx, by);
    }
  }

  function maybeAddCheckpoint(world, p) {
    var lv = world.level, g = lv.gen;
    if (!isSafeStatic(p)) return false;
    if (p.baseX < g.nextCpX) return false;
    var x0 = p.x + Math.min(p.w * 0.32, p.w - 28);
    var x1 = p.x + Math.min(p.w - 24, Math.max(p.w * 0.62, 44));
    if (x1 <= x0) x1 = p.x + p.w - 24;
    lv.checkpoints.push({
      x: p.x + 8, y: p.y, name: '무한 구간', platId: p.id,
      spawn: [{ x: x0, y: p.y - 18 }, { x: x1, y: p.y - 18 }]
    });
    g.lastCpX = p.x;
    g.nextCpX = p.x + randInt(g, CFG.CP_SPACING_MIN, CFG.CP_SPACING_MAX);
    g.lastCpPlatId = p.id;
    return true;
  }

  /* 다음 일반 발판 종류 선택 (가중치) */
  function weightedKind(g, tier, P) {
    if (tier <= 1) return g.rng() < 0.25 ? 'plank' : 'ground';
    var r = g.rng();
    var acc = 0;
    acc += P.pCrumble; if (r < acc) return 'crumble';
    acc += P.pMoving; if (r < acc) return 'moving';
    acc += P.pMushroom; if (r < acc) return 'mushroom';
    acc += P.pPillar; if (r < acc) return 'pillar';
    acc += P.pPlank; if (r < acc) return 'plank';
    return 'ground';
  }

  /* 발판 하나를 이전 발판 뒤에 배치 — 실제 점프 물리로 도달 가능한 배치를 찾을 때까지 재시도 */
  function placeNextPlatform(world, prev, tier, P, forcedKind) {
    var lv = world.level, g = lv.gen;
    var kind = forcedKind || weightedKind(g, tier, P);
    var fromMush = isMushroom(prev);
    /* 점프 버섯 뒤는 타이밍·고무줄 영향을 덜 받도록 넓은 흙 발판으로 받아 준다 */
    if (fromMush && kind !== 'ground') kind = 'ground';
    var prevR = rectOf(prev);
    var attempts = 46;
    for (var at = 0; at < attempts; at++) {
      var shrink = at / attempts;
      var gapHi = lerpN(P.gapMax, P.gapMin + 30, shrink * 0.85);
      var gap = Math.round(randRange(g, P.gapMin, Math.max(P.gapMin + 8, gapHi)));
      var upMax = lerpN(P.upMax, 45, shrink * 0.8);
      var dnMax = lerpN(P.dropMax, 45, shrink * 0.8);
      var dy = Math.round(randRange(g, -upMax, dnMax));
      var ny = Math.round(clampN(prev.baseY + dy, CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
      if (fromMush) ny = Math.round(clampN(prev.baseY + Math.min(dy, 60), CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));

      var x = Math.round(prev.baseX + prev.w + gap);
      var w, h, k, style = null, type = null, move = null;
      var kk = kind;
      if (kk === 'ground') {
        if (fromMush) w = randInt(g, 150, P.wMax + 28);
        else if (forcedKind === 'ground') w = randInt(g, Math.max(P.wMin, 118), P.wMax + 24);
        else w = randInt(g, P.wMin, P.wMax);
        h = 420; k = 'ground';
      } else if (kk === 'pillar') {
        w = randInt(g, P.pillarMin, P.pillarMax); h = 420; k = 'ground';
      } else if (kk === 'plank') {
        w = randInt(g, P.plankMin, P.plankMax); h = 26; k = 'stone'; style = 'plank';
      } else if (kk === 'crumble') {
        w = randInt(g, P.plankMin + 6, P.plankMax + 10); h = 26; k = 'crumble'; style = 'crumble'; type = 'crumble';
      } else if (kk === 'mushroom') {
        w = randInt(g, 96, 116); h = 24; k = 'mushroom'; style = 'mushroom'; type = 'mushroom';
      } else if (kk === 'moving') {
        w = randInt(g, Math.max(100, P.plankMin + 4), P.plankMax + 8); h = 26; style = 'blue';
        var sub = g.rng();
        var period = Math.round((4.0 - 0.55 * P.g) * 100) / 100;
        var phase = Math.round(g.rng() * 628) / 100;
        if (tier >= 4 && sub < 0.28) {
          // 사선 무빙 (대각선)
          k = 'log';
          move = { dx: randInt(g, 42, Math.round(62 + 20 * P.g)), dy: -randInt(g, 38, Math.round(52 + 26 * P.g)), period: period, phase: phase };
        } else if (sub < 0.62) {
          // 수평 무빙
          k = 'log';
          move = { dx: randInt(g, 52, Math.round(62 + 32 * P.g)), dy: 0, period: period, phase: phase };
        } else {
          // 수직 리프트
          k = 'lift';
          move = { dx: 0, dy: -randInt(g, 72, Math.round(82 + 28 * P.g)), period: period, phase: phase };
        }
      } else { // fallback ground
        w = randInt(g, P.wMin, P.wMax); h = 420; k = 'ground';
      }
      var to = { x: x, y: ny, w: w };
      var ok = fromMush ? canReachFromMushroom(prevR, to) : canReachRect(prevR, to);
      if (!ok) continue;
      var p = addGenPlatform(world, {
        x: x, y: ny, w: w, h: h, kind: k, style: style, type: type, move: move, tier: tier
      });
      addPlatBananas(world, p, p.type === 'mushroom' ? 1 : (p.type === 'crumble' ? 2 : randInt(g, 1, 2)));
      maybeAddCheckpoint(world, p);
      g.prevId = p.id;
      g.nextX = p.baseX + p.w;
      g.steps += 1;
      return p;
    }
    return null;
  }

  /* 분기 루트(윗길 하이리스크 / 아랫길 안정) — 두 길 모두 병합 발판에 도달 가능하도록 물리 검증 */
  function tryPlaceBranch(world, prev, tier, P) {
    var lv = world.level, g = lv.gen;
    var A = rectOf(prev);
    var axR = A.x + A.w;
    for (var at = 0; at < 18; at++) {
      var shrink = at / 18;
      var gapHi = lerpN(P.gapMax, P.gapMin + 30, shrink * 0.6);
      // 아랫길(안정): 넓은 흙 발판
      var gapL = Math.round(randRange(g, P.gapMin, Math.max(P.gapMin + 8, gapHi)));
      var yL = Math.round(clampN(A.y + randRange(g, 20, 95 - 30 * shrink), CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
      var wL = randInt(g, Math.max(128, P.wMin + 28), P.wMax + 30);
      var Lr = { x: Math.round(axR + gapL), y: yL, w: wL };
      if (!canReachRect(A, Lr)) continue;

      // 윗길(하이리스크): 좁은 사라지는 판자 / 나무 판자 / 무빙
      var rise = Math.round(randRange(g, 55, Math.max(75, Math.min(150, P.upMax + 25))));
      var yU = Math.round(clampN(A.y - rise, CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
      if (yL - yU < 125) continue;
      var gapU = Math.round(randRange(g, P.gapMin, Math.max(P.gapMin + 10, (P.gapMin + P.gapMax) * 0.5)));
      var wU = randInt(g, Math.max(66, P.plankMin - 18), Math.min(122, P.plankMax - 30));
      var Ur = { x: Math.round(axR + gapU), y: yU, w: wU };
      if (!canReachRect(A, Ur)) continue;

      // 윗길 2단 (선택)
      var U2r = null, u2kind = null;
      if (g.rng() < 0.55 && tier >= 2) {
        var gapU2 = randInt(g, P.gapMin, P.gapMin + 70);
        var wU2 = randInt(g, Math.max(66, P.plankMin - 20), Math.min(124, P.plankMax - 28));
        var yU2 = Math.round(clampN(yU + randInt(g, -25, 70), CFG.GEN_Y_MIN, Math.min(CFG.GEN_Y_MAX, yL - 60)));
        var U2cand = { x: Ur.x + Ur.w + gapU2, y: yU2, w: wU2 };
        if (yL - yU2 >= 90 && canReachRect(Ur, U2cand)) { U2r = U2cand; u2kind = g.rng() < 0.5 ? 'crumble' : 'plank'; }
      }
      var upEnd = U2r || Ur;
      // 병합 발판: 아랫길과 윗길(끝) 모두에서 도달 가능
      var Mr = null;
      for (var mt = 0; mt < 28; mt++) {
        var msh = mt / 28;
        var gmL = randInt(g, P.gapMin, Math.max(P.gapMin + 8, lerpN(P.gapMax, P.gapMin + 20, msh)));
        var gmU = randInt(g, Math.max(60, Math.round(P.gapMin * 0.6)), Math.max(80, lerpN(P.gapMax, P.gapMin, msh)));
        var yM = Math.round(clampN(A.y + randInt(g, -25, 55), CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
        var wM = randInt(g, Math.max(132, P.wMin + 40), P.wMax + 40);
        var xM = Math.max(Lr.x + Lr.w + gmL, upEnd.x + upEnd.w + gmU);
        var cand = { x: xM, y: yM, w: wM };
        if (cand.x <= upEnd.x + upEnd.w + 50) continue;
        if (canReachRect(Lr, cand) && canReachRect(upEnd, cand)) { Mr = cand; break; }
      }
      if (!Mr) continue;

      // 확정 — 발판 생성
      var Lp = addGenPlatform(world, { x: Lr.x, y: Lr.y, w: Lr.w, h: 420, kind: 'ground', style: null, type: null, tier: tier, role: 'branchLower' });
      addPlatBananas(world, Lp, randInt(g, 1, 2));
      maybeAddCheckpoint(world, Lp);
      var uk = g.rng() < 0.55 ? 'crumble' : (g.rng() < 0.65 ? 'plank' : 'blue');
      var Up = null;
      if (uk === 'crumble') {
        Up = addGenPlatform(world, { x: Ur.x, y: Ur.y, w: Ur.w, h: 26, kind: 'crumble', style: 'crumble', type: 'crumble', tier: tier, role: 'branchUpper' });
      } else if (uk === 'plank') {
        Up = addGenPlatform(world, { x: Ur.x, y: Ur.y, w: Ur.w, h: 26, kind: 'stone', style: 'plank', type: null, tier: tier, role: 'branchUpper' });
      } else {
        Up = addGenPlatform(world, {
          x: Ur.x, y: Ur.y, w: Ur.w, h: 26, kind: 'log', style: 'blue', type: null, tier: tier, role: 'branchUpper',
          move: { dx: randInt(g, 34, 52), dy: 0, period: Math.round((4.0 - 0.5 * P.g) * 100) / 100, phase: Math.round(g.rng() * 628) / 100 }
        });
      }
      addPlatBananas(world, Up, 3);
      var U2p = null;
      if (U2r) {
        U2p = addGenPlatform(world, {
          x: U2r.x, y: U2r.y, w: U2r.w, h: 26,
          kind: u2kind === 'crumble' ? 'crumble' : 'stone', style: u2kind === 'crumble' ? 'crumble' : 'plank',
          type: u2kind === 'crumble' ? 'crumble' : null, tier: tier, role: 'branchUpper'
        });
        addPlatBananas(world, U2p, 2);
      }
      var Mp = addGenPlatform(world, { x: Mr.x, y: Mr.y, w: Mr.w, h: 420, kind: 'ground', style: null, type: null, tier: tier, role: 'branchMerge' });
      addPlatBananas(world, Mp, 2);
      maybeAddCheckpoint(world, Mp);
      g.prevId = Mp.id;
      g.nextX = Mp.baseX + Mp.w;
      g.steps += 1;
      return true;
    }
    return false;
  }

  /* 무한 생성 1스텝: 마지막 발판 뒤에 다음 기능(분기 또는 발판)을 하나 붙인다 */
  function genFeature(world) {
    var lv = world.level, g = lv.gen;
    var prev = platById(lv, g.prevId);
    if (!prev) return false;
    var xHere = prev.baseX + prev.w;
    var tier = tierForScore(scoreForX(xHere + 12, world.startX, world.scoreMult));
    var P = tierParams(tier);
    var dueCp = (xHere - g.lastCpX) >= CFG.CP_FORCE_DIST;
    if (tier >= 2 && !dueCp && isSafeStatic(prev) && g.rng() < P.pBranch) {
      if (tryPlaceBranch(world, prev, tier, P)) return true;
    }
    var forced = null;
    if (dueCp) forced = 'ground';
    else if (!isSafeStatic(prev) && (xHere - g.lastCpX) > CFG.CP_SPACING_MAX + 120) forced = 'ground';
    var p = placeNextPlatform(world, prev, tier, P, forced);
    if (!p) {
      // 극단적 폴백 — 안전한 넓은 흙 발판
      var ny = Math.round(clampN(prev.baseY, CFG.GEN_Y_MIN, CFG.GEN_Y_MAX));
      var x = Math.round(prev.baseX + prev.w + 80);
      for (var t = 0; t < 60; t++) {
        var cand = { x: x + t * 20, y: ny + (t % 3 - 1) * 16, w: 170 };
        if (isMushroom(prev) ? canReachFromMushroom(rectOf(prev), cand) : canReachRect(rectOf(prev), cand)) {
          var fp = addGenPlatform(world, { x: cand.x, y: Math.round(clampN(cand.y, CFG.GEN_Y_MIN, CFG.GEN_Y_MAX)), w: 170, h: 420, kind: 'ground', style: null, type: null, tier: tier });
          addPlatBananas(world, fp, 1);
          maybeAddCheckpoint(world, fp);
          g.prevId = fp.id; g.nextX = fp.baseX + fp.w; g.steps += 1;
          return true;
        }
      }
      return false;
    }
    return true;
  }

  /* 지금부터 최소 toX 이상 앞까지 발판을 미리 생성해 둔다 (호스트·게스트가 같은 순서로 결정론적 생성) */
  function ensureGenerated(world, toX) {
    var lv = world.level;
    if (!lv || !lv.infinite || !lv.gen) return;
    var guard = 0;
    while (lv.gen.frontierX < toX && guard++ < 4000) {
      if (!genFeature(world)) break;
    }
  }

  /* 지나온 먼 뒤쪽 발판·바나나 정리 — 현재 부활 체크포인트와 그 주변(±1800px)은 절대 지우지 않는다 */
  function pruneWorld(world) {
    var lv = world.level;
    if (!lv || !lv.infinite || !lv.gen) return 0;
    var cps = lv.checkpoints;
    var cp = cps[world.checkpoint] || cps[0];
    if (!cp) return 0;
    var cutoff = cp.x - CFG.KEEP_BEHIND;
    var keep = {};
    for (var mi = 0; mi < 2; mi++) {
      var m = world.monkeys[mi];
      if (m && m.standingPlat >= 0) keep[m.standingPlat] = true;
      if (m && m.landedPlat >= 0) keep[m.landedPlat] = true;
    }
    /* v20: 체크포인트 스폰이 실제로 딛고 서는 발판은 어떤 경우에도 보존한다 */
    if (cp.platId != null) keep[cp.platId] = true;
    if (cp.spawn) {
      for (var csi = 0; csi < cp.spawn.length; csi++) {
        var csp = cp.spawn[csi];
        if (!csp) continue;
        var csup = spawnSupportPlat(lv, csp.x, csp.y + CFG.HALF_H);
        if (csup) keep[csup.id] = true;
      }
    }
    var out = [], removed = 0;
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      var nearCp = (p.baseX <= cp.x + 220 && p.baseX + p.w >= cp.x - 220);
      if (p.baseX + p.w >= cutoff || keep[p.id] || nearCp) out.push(p);
      else { delete lv.platMap[p.id]; removed++; }
    }
    if (removed) lv.platforms = out;
    // 바나나·바나나셋도 같은 경계 뒤로 정리 (스냅샷·프레임 부담 방지)
    var bCut = cutoff - 260;
    if (world.bananas && world.bananas.length) {
      var bout = [], prem = 0;
      var stagePrefix = (world.stage || 1) + ':';
      for (var k = 0; k < world.bananas.length; k++) {
        var bn = world.bananas[k];
        if (bn.x >= bCut) bout.push(bn);
        else {
          prem++;
          if (world.bananaMap) delete world.bananaMap[bn.id];
          if (world.bananaSet) world.bananaSet.delete(stagePrefix + bn.id);
        }
      }
      if (prem) world.bananas = bout;
    }
    return removed;
  }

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
    goal: null,   // v17: 무한 스테이지 — 골인 지점 없음 (이후 구간은 절차 생성으로 끝없이 이어진다)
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
  function createMonkey(i, name, skinId) {
    return {
      idx: i, name: name || ('P' + (i + 1)),
      skinId: skinById(skinId).id,   // v18: 오리지널 캐릭터 스킨 id (기본 explorer)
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
      bananaMap: {},
      bananasCollected: 0,
      /* v17: 무한 스테이지 · 거리 점수 · 구간 난이도 */
      seed: normSeed(opts.seed),
      startX: CFG.START_X,
      maxX: CFG.START_X,
      tier: 1, tierShown: 1,
      /* v19: 모드별 점수 배율(1인 1.0× · 2인 협동 1.25×) · 판(런) 일련번호(재시작 구분용) */
      scoreMult: scoreMultForMode(mode),
      runSerial: 0,
      slingGrace: 0,
      monkeys: [createMonkey(0, opts.name0, opts.skin0), createMonkey(1, opts.name1, opts.skin1)],
      events: [],
      ai: createAI(),
      rope: { dist: 0, stretchPx: 0, ratio: 0, pct: 0, taut: false, tautT: 0, tension: 0, hanging: false },
      respawnCooldown: 0,
      fellLatch: false,
      respawnProtect: 0,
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
    /* v17: v16 손제작 구간(0~약 1,000점)을 복제한 월드별 무한 레벨을 만들고 앞쪽을 미리 생성한다 */
    buildWorldLevel(world, world.seed);
    world.checkpoint = 0;
    updatePlatforms(world);
    resetPositions(world, 0);
    ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
    return world;
  }

  /* 호환용 — v17부터는 매번 v16 손제작 구간을 복제한 무한 레벨을 새로 만든다 */
  function initStageState(world, stageNum) {
    buildWorldLevel(world, world.seed);
    world.stage = 1;
    world.checkpoint = 0;
  }

  function enterStage(world, stageNum) {
    world.epoch += 1;
    initStageState(world, stageNum);
    resetPositions(world, 0);
    world.events.push({ type: 'stageStart', stage: 1 });
  }

  function resetPositions(world, cpIndex) {
    var cps = world.level.checkpoints;
    if (!cps || !cps.length) return;
    var ci = clampN(Math.floor(cpIndex || 0), 0, cps.length - 1);
    /* v20: 범위를 벗어난 체크포인트 인덱스는 마지막 체크포인트로 보정하고, 스폰 아래 고체 발판을 보장한다 */
    var cp = ensureSafeCheckpointSpawn(world, ci) || cps[ci] || cps[0];
    if (cp.spawn && cp.spawn[0] && cp.spawn[1]) {
      /* v20: 부활 직후 안정화 — 사라지는 발판을 모두 복구해 스폰 발판/주변이 무너진 채로 시작하지 않게 한다 */
      restoreAllCrumbles(world);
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
    }
    world.fellLatch = false;
    world.slingGrace = 0;
    world.lastJumper = 1; // P1(호스트/플레이어)부터 시작
    world.turnOwner = 0;
    if (world.rope) { world.rope.taut = false; world.rope.tautT = 0; world.rope.tension = 0; world.rope.hanging = false; }
  }

  function resetRun(world, opts) {
    opts = opts || {};
    world.epoch += 1;
    world.runSerial = (world.runSerial || 0) + 1;   // v19: 재시작(새 판) 표시 — 게스트가 부활과 재시작을 구분한다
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
    world.respawnProtect = 0;
    world.startStage = 1;
    world.slingGrace = 0;
    world.bananasCollected = 0;
    world.ai = createAI();
    /* v17: 같은 시드로 무한 레벨을 처음부터 다시 만든다 (거리 점수 0 · Lv.1) */
    if (typeof opts.seed === 'number' && isFinite(opts.seed)) world.seed = normSeed(opts.seed);
    buildWorldLevel(world, world.seed);
    world.events.push({ type: 'reset', stage: 1 });
    resetPositions(world, 0);
    ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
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
      world.slingGrace = 0;
      world.fellLatch = false;
      restoreAllCrumbles(world);   // v20: 사라지는 발판 전부 복구 후 안전 스폰
      resetPositions(world, world.checkpoint);   // 내부에서 스폰 아래 고체 발판 검증·보정 + respawnProtect 설정
      world.respawnCooldown = 0.6;
      world.respawnProtect = CFG.RESPAWN_PROTECT;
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
    if (!world || !snap) return;
    var prevRun = world.runSerial || 0;
    /* v19: 이전 판(런)의 늦게 도착한 스냅샷은 무시한다 — 게스트가 먼저 새 판으로 리셋된 뒤 옛 판 스냅샷이
     *  덮어써서 시드·발판이 어긋나는 것을 막는다. */
    if (world.mode === 'guest' && typeof snap.rs === 'number' && snap.rs < prevRun) return;
    if (typeof snap.t === 'number') world.time = snap.t;
    if (typeof snap.sa === 'number') world.startAt = snap.sa;
    world.started = !!snap.st;

    /* v17: 시드가 다르면(게스트가 시드를 못 받았거나 호스트가 새 판을 시작) 같은 시드로 레벨을 다시 만든다 */
    var reseeded = false;
    if (world.mode === 'guest' && typeof snap.sd === 'number' && snap.sd !== world.seed) {
      buildWorldLevel(world, snap.sd);
      world.checkpoint = 0;
      world.epoch = (typeof snap.ep === 'number' ? snap.ep : world.epoch) - 1;
      reseeded = true;
    }
    /* 호스트가 도달한 지점보다 앞까지 같은 시드로 결정론적 생성 (게스트가 뒤처져 있으면 여기서 따라잡는다) */
    if (typeof snap.mx === 'number' && world.level && world.level.infinite) {
      ensureGenerated(world, snap.mx + CFG.GEN_AHEAD);
    }
    if (snap.sg && snap.sg !== world.stage && STAGES[snap.sg - 1] && STAGES[snap.sg - 1].infinite) {
      initStageState(world, snap.sg);
      world.events.push({ type: 'stageSync', stage: 1 });
    }
    if (typeof snap.ss === 'number') world.startStage = 1;

    /* 게스트가 뒤처져 다음 체크포인트가 아직 없을 수 있으니, cp 인덱스만큼은 생성돼 있게 보정 */
    if (world.level && world.level.infinite && typeof snap.cp === 'number') {
      var guard = 0;
      while (world.level.checkpoints.length <= snap.cp && guard++ < 500) {
        ensureGenerated(world, world.level.gen.frontierX + 1200);
      }
    }

    var epochChanged = false;
    if (snap.ep !== world.epoch) {
      epochChanged = true;
      world.epoch = snap.ep;
      world.checkpoint = typeof snap.cp === 'number' ? snap.cp : 0;
      world.jumpCount = typeof snap.jc === 'number' ? snap.jc : world.jumpCount;
      world.lastJumper = snap.tj != null ? snap.tj : 1;
      resetPositions(world, world.checkpoint);
      // resetPositions가 lastJumper를 1로 되돌리므로 스냅샷 값 재적용
      world.lastJumper = snap.tj != null ? snap.tj : 1;
      /* v20: 게스트 부활 뒤에도 호스트와 같은 안정화 창을 연다 */
      world.respawnProtect = CFG.RESPAWN_PROTECT;
      /* v19: 재시작(새 판)이면 최대 거리·난이도 구간도 호스트 값으로 '되돌린다' — 예전에는 max()로만 갱신해
       *  게스트 화면의 점수·Lv.가 재시작 뒤에도 남아 있었다. */
      if (typeof snap.mx === 'number') world.maxX = snap.mx;
      if (typeof snap.tr === 'number') world.tier = snap.tr;
      if (typeof snap.rs === 'number' && snap.rs !== prevRun) {
        world.events.push({ type: 'rematchStart', seed: snap.sd, ep: snap.ep, rs: snap.rs });   // v19: 재시작(부활 아님)
      } else {
        world.events.push({ type: 'authRespawn' });
      }
    }
    if (typeof snap.rs === 'number') world.runSerial = snap.rs;
    world.checkpoint = typeof snap.cp === 'number' ? snap.cp : world.checkpoint;
    world.rescues = snap.r;
    world.falls = snap.f;

    /* v17: 호스트와 같은 기준(현재 체크포인트 - KEEP_BEHIND)으로 뒤쪽 발판·바나나 정리 */
    pruneWorld(world);

    if (snap.b) {
      var set = new Set(snap.b);
      world.bananaSet = set;
      for (var i = 0; i < world.bananas.length; i++) world.bananas[i].taken = set.has(world.stage + ':' + world.bananas[i].id);
    }
    if (typeof snap.bc === 'number') world.bananasCollected = snap.bc;
    world.cleared = !!snap.c;
    if (snap.c) world.finishedTime = snap.ft;
    // v16: 사라지는 발판 상태 동기화 (호스트 권위 · world.time 기반 결정론 타이머 · v17: 안정 id → platMap 조회)
    if (snap.cr) {
      var crPlats = world.level.platforms;
      for (var ci = 0; ci < crPlats.length; ci++) {
        if (crPlats[ci].type === 'crumble' && crPlats[ci].crumble) crPlats[ci].crumble.s = 'solid';
      }
      for (var cj = 0; cj < snap.cr.length; cj++) {
        var ce = snap.cr[cj];
        var cp = platById(world.level, ce[0]);
        if (cp && cp.type === 'crumble' && cp.crumble) {
          cp.crumble.s = ce[1] === 1 ? 'shake' : (ce[1] === 2 ? 'gone' : 'revive');
          cp.crumble.breakAt = ce[2] || 0;
          cp.crumble.reviveAt = ce[3] || 0;
        }
      }
    }
    // v18: 호스트 권위 스킨 동기화 — 상대 화면에도 상대가 고른 스킨이 보인다
    if (snap.sk && snap.sk.length === 2) {
      for (var ski = 0; ski < 2; ski++) {
        if (world.monkeys[ski].kinematic) world.monkeys[ski].skinId = skinById(snap.sk[ski]).id;
      }
    }
    // v15: 호스트 권위 생명력·게임오버·감소 속도 동기화
    if (typeof snap.hp === 'number') world.hp = Math.max(0, Math.min(CFG.MAX_HP, snap.hp));
    if (typeof snap.dr === 'number') world.drainRate = snap.dr;
    if (snap.go != null) world.gameOver = !!snap.go;
    if (snap.gr) world.gameOverReason = snap.gr;
    // v17: 호스트 권위 최대 거리·점수·난이도 구간 동기화 (게스트도 같은 점수·Lv 표시)
    if (typeof snap.mx === 'number') {
      if (snap.mx > world.maxX) world.maxX = snap.mx;
      var nt = tierForScore(scoreForX(world.maxX, world.startX, world.scoreMult));
      if (typeof snap.tr === 'number' && snap.tr > nt) nt = snap.tr;
      while (world.tier < nt) {
        world.tier += 1;
        world.events.push({ type: 'tierUp', tier: world.tier, score: scoreForX(world.maxX, world.startX, world.scoreMult), boundary: tierStartScore(world.tier) });
      }
      ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
    }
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
    if (!p.move) return { id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, kind: p.kind, style: p.style || null, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY, type: p.type || null, cr: p.crumble ? p.crumble.s : null };
    var off = moveOffset(p, t);
    return { id: p.id, x: off.x, y: off.y, w: p.w, h: p.h, kind: p.kind, style: p.style || null, move: p.move, dx: 0, dy: 0, baseX: p.baseX, baseY: p.baseY, type: p.type || null, cr: p.crumble ? p.crumble.s : null };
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
    if (world.respawnProtect > 0) world.respawnProtect = Math.max(0, world.respawnProtect - dt);
    if (world.slingGrace > 0) world.slingGrace = Math.max(0, world.slingGrace - dt);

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
        var sp = platById(world.level, m.standingPlat);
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
    // v17: 로프 장력·구출 당김으로 위치가 직접 바뀐 뒤에도 발판·기둥 벽을 뚫지 않게 보정
    resolveAllWalls(world);

    // 줄 · 부스트 상태 지표
    updateRopeMetrics(world);

    // 매달림 · 구출 · 추락
    handleHang(world, dt);

    // 바나나 · 체크포인트 · 골인
    checkProgress(world, dt);
    // v17: 최대 거리(거리 점수) · 난이도 구간 전환 · 무한 구간 미리 생성
    updateProgress(world);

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
      var sp = platById(world.level, m.standingPlat);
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
      // v17: 매달린 친구를 고무줄 슬링샷처럼 앞·위로 크게 튕겨 보낸다 (구출 호가 더 길고 높아진다)
      if (o.vy > -CFG.HANG_SNAP) o.vy = -CFG.HANG_SNAP;
      o.vx += vx * CFG.HANG_FORWARD_SHARE;
      if (o.vx > CFG.SLING_MAX_V) o.vx = CFG.SLING_MAX_V;
      world.events.push({ type: 'hangSnap', idx: o.idx, x: o.x, y: o.y });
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
    var tautT = anyHang ? 1 : ropeTautT(stretch / rest);
    // v17: 점프 방향(오른쪽) 기준으로 앞선 주자(lead) / 뒤처진 주자(follower) 구분
    var leadIdx = a.x >= b.x ? 0 : 1;

    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.kinematic) continue;
      var sgn = i === 0 ? 1 : -1;
      var ax = f * ux * sgn, ay = f * uy * sgn;
      if (anyHang) {
        // v18: 단방향 구출 물리 — 매달린 쪽만 줄에 끌려오고, 구출자(위, hanging=false)는
        //      매달린 파트너의 무게·장력·줄 당김을 전혀 받지 않는다 (아래·뒤로 끌려가거나 점프가 방해받지 않음)
        if (!m.hanging) continue;
        if (m.onGround) { ax = 0; if (ay > 0) ay = 0; }
        m.vx += ax * dt; m.vy += ay * dt;
        continue;
      }
      var isFollower = i !== leadIdx;
      // v17: 팽팽해지만 앞선 주자는 덜 당겨지고, 뒤처진 주자가 줄에 크게 끌려온다(슬링샷)
      if (tautT > 0.3) {
        var k = isFollower ? (1 + 0.35 * tautT) : CFG.SLING_LEAD_REACT;
        ax *= k; ay *= k;
      }
      if (m.onGround) {
        if (isFollower && tautT >= CFG.SLING_GROUND_TAUT && ax > 0 && !(world.respawnProtect > 0)) {
          // 서 있던 뒤처진 원숭이도 줄이 팽팽해지면 지면을 박차고 앞·위로 끌려 오른다
          m.onGround = false; m.standingPlat = -1; m.airTime = 0;
          world.slingGrace = Math.max(world.slingGrace || 0, CFG.SLING_GRACE);
          m.vy -= CFG.SLING_GROUND_POP * (0.55 + 0.45 * tautT);
          m.vx += CFG.SLING_KICK_VX * tautT;
          if (m.vy < -CFG.SLING_MAX_V) m.vy = -CFG.SLING_MAX_V;
        } else {
          ax = 0; if (ay > 0) ay = 0;
        }
      }
      m.vx += ax * dt;
      m.vy += ay * dt;
      if (m.vx > CFG.SLING_MAX_V) m.vx = CFG.SLING_MAX_V;
      if (m.vx < -CFG.SLING_MAX_V) m.vx = -CFG.SLING_MAX_V;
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
    var wa, wb;
    var leadIdx = a.x >= b.x ? 0 : 1;
    if (anyHang) {
      // v18: 단방향 구출 — 줄이 최대로 늘어나면 매달린 원숭이만 앵커 쪽으로 끌려오고(구출),
      //      구출자(앵커)는 위치 보정 0 (파트너 때문에 뒤로·아래로 끌려가지 않는다)
      wa = (!a.kinematic && a.hanging) ? 1 : 0;
      wb = (!b.kinematic && b.hanging) ? 1 : 0;
    } else {
      // v17 슬링샷: 줄 끝까지 팽팽해지면 뒤처진 원숭이가 앞선 주자 쪽으로 끌려 날아간다.
      //  - 뒤처진 쪽이 서 있으면 그대로 낚아채 올리고(onGround=false), 앞선 주자는 거의 안 당겨진다.
      //  - 둘 다 공중이면 뒤처진 쪽이 초과분의 대부분을 가져가 줄을 타고 휘둘려 날아간다.
      var aFol = 0, bFol = 0;
      var aLead = 0, bLead = 0;
      if (a.hanging) aFol = 1; else if (a.onGround) aFol = 0.92; else aFol = a.x < b.x ? CFG.SLING_FOLLOW_CARRY : (1 - CFG.SLING_FOLLOW_CARRY);
      if (b.hanging) bFol = 1; else if (b.onGround) bFol = 0.92; else bFol = b.x < a.x ? CFG.SLING_FOLLOW_CARRY : (1 - CFG.SLING_FOLLOW_CARRY);
      // 뒤처진 원숭이를 기준으로 가중치 구성 (앞선 쪽 공중 반동은 SLING_LEAD_REACT 수준으로 작게)
      if (leadIdx === 0) { wa = 1 - CFG.SLING_FOLLOW_CARRY; wb = CFG.SLING_FOLLOW_CARRY; if (a.onGround) wa = 0; if (b.onGround) { wb = 1; wa = 0; } }
      else { wb = 1 - CFG.SLING_FOLLOW_CARRY; wa = CFG.SLING_FOLLOW_CARRY; if (b.onGround) wb = 0; if (a.onGround) { wa = 1; wb = 0; } }
      if (a.hanging) { wa = 1; wb = 0; }
      if (b.hanging) { wb = 1; wa = 0; }
      wa *= a.kinematic ? 0 : 1; wb *= b.kinematic ? 0 : 1;
      /* v20: 부활 안정화 창에는 지면에 선 원숭이를 줄 위치 보정으로 끌어당기지 않는다 */
      if (world.respawnProtect > 0) { if (a.onGround) wa = 0; if (b.onGround) wb = 0; }
    }
    var sum = wa + wb;
    if (sum <= 0) return;
    wa /= sum; wb /= sum;

    // 뒤처진 원숭이가 지면에 붙어 있으면 줄에 낚아채여 공중으로 뜬다
    if (!anyHang && !(world.respawnProtect > 0)) {
      if (leadIdx === 0 && b.onGround && wb > 0) { b.onGround = false; b.standingPlat = -1; b.airTime = 0; b.vy -= CFG.SLING_GROUND_POP; b.vx += CFG.SLING_KICK_VX; world.slingGrace = Math.max(world.slingGrace || 0, CFG.SLING_GRACE); }
      else if (leadIdx === 1 && a.onGround && wa > 0) { a.onGround = false; a.standingPlat = -1; a.airTime = 0; a.vy -= CFG.SLING_GROUND_POP; a.vx += CFG.SLING_KICK_VX; world.slingGrace = Math.max(world.slingGrace || 0, CFG.SLING_GRACE); }
    }

    a.x += ux * excess * wa; a.y += uy * excess * wa;
    b.x -= ux * excess * wb; b.y -= uy * excess * wb;

    // v17: 줄 방향 탄성 반동 — 분리 속도를 되돌려 뒤처진 원숭이를 앞선 주자 쪽(앞·위)으로 튕겨 보낸다.
    //      앞선 주자는 반동을 거의 받지 않아 점프 추진이 끊기지 않는다.
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rv = rvx * ux + rvy * uy;
    if (rv > 0) {
      var j = rv * (anyHang ? CFG.ROPE_BOUNCE : CFG.SLING_BOUNCE);
      // v18: 매달림 상태에서는 구출자 가중치가 0이라 반동도 매달린 쪽에만 전달된다 (waK/wbK=1)
      var leadShare = anyHang ? 1 : CFG.SLING_LEAD_REACT;
      // 앞선 원숭이의 몫은 LEAD_REACT로 줄인다 (뒤처진 쪽에 더 많이 전달)
      var waK = anyHang ? 1 : ((leadIdx === 0) ? leadShare : 1);
      var wbK = anyHang ? 1 : ((leadIdx === 1) ? leadShare : 1);
      a.vx += ux * j * wa * waK; a.vy += uy * j * wa * waK;
      b.vx -= ux * j * wb * wbK; b.vy -= uy * j * wb * wbK;
      // 안전 상한
      for (var qi = 0; qi < 2; qi++) {
        var qm = world.monkeys[qi];
        if (qm.kinematic) continue;
        if (qm.vx > CFG.SLING_MAX_V) qm.vx = CFG.SLING_MAX_V;
        if (qm.vx < -CFG.SLING_MAX_V) qm.vx = -CFG.SLING_MAX_V;
        if (qm.vy < -CFG.SLING_MAX_V) qm.vy = -CFG.SLING_MAX_V;
      }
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
        if (nx + hw > p.x && nx - hw < p.x + p.w && m.y + hh > p.y + 1.5 && m.y - hh < p.y + platEffH(p)) {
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
    if (!m.onGround) resolveMonkeyWalls(world, m);   // v17: 공중 이동 중에도 발판·기둥 옆면을 뚫지 않는다
    // v16: 사라지는 발판 착지 → 0.95초 카운트다운 시작(흔들림)
    if (m.landedPlat >= 0) {
      var lp = platById(world.level, m.landedPlat);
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
    // v17b: 같은 스텝에서 두 원숭이가 함께 데드존에 들어가면 bothFell이 2번 쌓여
    //       (한 스텝에) 부활 처리·토스트가 중복될 수 있었다 → 스텝당 1번만 낸다.
    var bothFellPushed = false;
    function pushBothFell(idx) {
      if (bothFellPushed) return;
      /* v20: 부활 직후 안정화 창에는 동반 추락 판정을 보류한다 — 상대의 옛 추락 위치가 늦게 반영되어도
       *  하트가 연속으로 깎이지 않는다(창이 끝난 뒤에도 여전히 추락 상태면 그때 다시 판정된다). */
      if (world.respawnProtect > 0) return;
      bothFellPushed = true;
      ev.push({ type: 'bothFell', idx: idx });
    }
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
              m.y + m.halfH > p.y && m.y - m.halfH < p.y + platEffH(p)) {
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
                // v17b: 매달린 채 발판에 착지(구출)한 순간 바로 매달림 상태를 푼다 — "구해줘!!"가 한 프레임도 잔류하지 않게
                m.hanging = false; m.hangTime = 0; m.hangCooldown = CFG.HANG_COOLDOWN;
                if (p.type === 'crumble') touchCrumble(world, p, m);
              }
            } else {
              // v17: 최소 침투 방향으로 밀어낸다 (진자·구출 중에도 기둥 몸통 벽을 뚫지 않음)
              var penL = (m.x + m.halfW) - p.x;
              var penR = (p.x + p.w) - (m.x - m.halfW);
              if (penL <= penR) { m.x = p.x - m.halfW; if (m.vx > 0) m.vx = 0; }
              else { m.x = p.x + p.w + m.halfW; if (m.vx < 0) m.vx = 0; }
            }
          }
        }

        if (m.onGround) {
          m.hanging = false; m.hangTime = 0; m.hangCooldown = CFG.HANG_COOLDOWN;
        } else {
          m.standingPlat = -1;
          if (o.hanging || o.y > dm) pushBothFell(i);
          continue;
        }
      }

      // 줄이 팽팽해지거나 데드존에 들어가면 매달림
      if (!m.hanging && m.hangCooldown <= 0) {
        var ddx = m.x - o.x, ddy = m.y - o.y;
        var dist = Math.hypot(ddx, ddy);
        var partnerSafe = !o.hanging && o.y < dm - 20 && o.y < m.y - 40;
        var below = m.y > o.y + 60;
        var hangByDist = dist > CFG.HANG_LEN && !(world.slingGrace > 0);
        var catchNow = !m.onGround && below && partnerSafe && (m.y > dm || hangByDist) && m.vy > -150;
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
          pushBothFell(i);
        }
      }

      // 구출: 매달렸다가 발판에 착지
      if (m.wasHanging && m.onGround && !m.hanging) {
        m.wasHanging = false;
        m.hanging = false; m.hangTime = 0;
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
          var _bkey = world.stage + ':' + bn.id;
          if (!world.bananaSet.has(_bkey)) world.bananasCollected = (world.bananasCollected || 0) + 1;
          world.bananaSet.add(_bkey);
          // v15: 바나나 1개 = 현재 감소 속도에 비례한 생명력 회복 (이미 가득이면 3.0 유지)
          var heal = bananaHeal(world);
          ev.push({ type: 'banana', id: bn.id, idx: i, x: bn.x, y: bn.y, heal: heal });
          break;
        }
      }
    }

    if (world.stageCleared || world.cleared) return;

    // 체크포인트: 둘 다 깃발을 지나면 활성화
    // v19: 온라인 게스트는 스스로 체크포인트를 올리지 않는다(호스트 권위 스냅샷 cp 만 따른다).
    //      게스트가 로컬에서 먼저 cp를 올리면 그 cp 기준으로 pruneWorld가 발판을 지워버려
    //      호스트 화면에는 있는 발판이 게스트 화면에서만 사라지는(공중에 뜨는) 버그가 있었다.
    var next = lv.checkpoints[world.checkpoint + 1];
    if (world.mode !== 'guest' && next && !a.hanging && !b.hanging &&
        a.y < CFG.DEATH_Y && b.y < CFG.DEATH_Y &&
        a.x >= next.x && b.x >= next.x) {
      world.checkpoint += 1;
      ev.push({ type: 'checkpoint', index: world.checkpoint });
      pruneWorld(world);   // v17: 현재 체크포인트 뒤 1800px보다 먼 발판만 정리 (체크포인트 주변은 보존)
    }

    // 골인 (v17 무한 모드에서는 골인 지점이 없다 — lv.goal === null)
    if (lv.goal && !a.hanging && !b.hanging &&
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

  /* v17: 최대 거리·점수·난이도 구간 갱신 + 앞쪽 무한 생성 보장.
   *  온라인 게스트는 호스트 권위 스냅샷(applySnapshot)이 같은 값을 맞춘다. */
  function updateProgress(world) {
    if (world.mode === 'guest') return;
    var a = world.monkeys[0], b = world.monkeys[1];
    var mx = Math.max(a.x, b.x);
    if (mx > world.maxX) world.maxX = mx;
    var sc = scoreForX(world.maxX, world.startX, world.scoreMult);
    var nt = tierForScore(sc);
    while (world.tier < nt) {
      world.tier += 1;
      world.events.push({ type: 'tierUp', tier: world.tier, score: sc, boundary: tierStartScore(world.tier) });
    }
    ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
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
      var sp0 = platById(world.level, m0.standingPlat);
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
      so.vx += sm.vx * CFG.HANG_FORWARD_SHARE;
      if (so.vx > CFG.SLING_MAX_V) so.vx = CFG.SLING_MAX_V;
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
            var prev = platRectAt(platById(lvSim, so.standingPlat), sim.time - dt);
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
            var pkh = (pk.kind === 'ground' || pk.style === 'ground' || pk.style === 'pillar') ? Math.max(pk.h || 0, CFG.GROUND_BODY_DEPTH) : pk.h;
            if (mm.x + mm.halfW > pk.x + 0.5 && mm.x - mm.halfW < pk.x + pk.w - 0.5 &&
                mm.y + mm.halfH > pk.y && mm.y - mm.halfH < pk.y + pkh) {
              if (mm.y < pk.y) {
                mm.y = pk.y - mm.halfH; mm.vy = 0; mm.vx = 0;
                mm.onGround = true; mm.standingPlat = pk.id; mm.hanging = false;
                if (mm === sm) return { landPlat: pk.id, landX: sm.x, landY: sm.y, time: t, hold: holdTime, mult: b.mult, rescued: partnerRescued };
                partnerRescued = true;   // 매달려 있던 파트너가 발판에 착지 → 구출 성공
                if (smLanded && smLandRes) { smLandRes.rescued = true; return smLandRes; }
              } else {
                var pL = (mm.x + mm.halfW) - pk.x, pR = (pk.x + pk.w) - (mm.x - mm.halfW);
                if (pL <= pR) { mm.x = pk.x - mm.halfW; if (mm.vx > 0) mm.vx = 0; }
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
    var leadIdx = a.x >= b.x ? 0 : 1;
    if (stretch > 0) {
      var ux = dx / d, uy = dy / d;
      var rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      var f = ropeSpringForce(stretch, rest, anyHang, rv);
      var tautT = anyHang ? 1 : ropeTautT(stretch / rest);
      for (var i = 0; i < 2; i++) {
        var m = i === 0 ? a : b;
        var sgn = i === 0 ? 1 : -1;
        var ax = f * ux * sgn, ay = f * uy * sgn;
        if (anyHang) {
          // v18: 단방향 구출 물리 (step·applyRopeSpring과 동일) — 구출자는 파트너의 장력·무게를 받지 않는다
          if (!m.hanging) continue;
          if (m.onGround) { if (ay > 0) ay = 0; ax = 0; }
          m.vx += ax * dt; m.vy += ay * dt;
          continue;
        }
        var isFollower = i !== leadIdx;
        if (tautT > 0.3) {
          var k = isFollower ? (1 + 0.35 * tautT) : CFG.SLING_LEAD_REACT;
          ax *= k; ay *= k;
        }
        if (m.onGround) {
          if (isFollower && tautT >= CFG.SLING_GROUND_TAUT && ax > 0) {
            m.onGround = false; m.standingPlat = -1; m.airTime = 0;
            m.vy -= CFG.SLING_GROUND_POP * (0.55 + 0.45 * tautT);
            m.vx += CFG.SLING_KICK_VX * tautT;
          } else { ax = 0; if (ay > 0) ay = 0; }
        }
        m.vx += ax * dt; m.vy += ay * dt;
        if (m.vx > CFG.SLING_MAX_V) m.vx = CFG.SLING_MAX_V;
        if (m.vx < -CFG.SLING_MAX_V) m.vx = -CFG.SLING_MAX_V;
        if (m.vy < -CFG.SLING_MAX_V) m.vy = -CFG.SLING_MAX_V;
      }
    }
    // 하드 캡 (v17: 슬링샷 — 뒤처진 원숭이가 앞선 주자 쪽으로 끌려 날아간다)
    var maxLen = anyHang ? CFG.HANG_LEN : CFG.ROPE_MAX;
    if (d > maxLen) {
      var ux2 = dx / d, uy2 = dy / d;
      var excess = d - maxLen;
      var wa, wb;
      if (anyHang) {
        // v18: 단방향 구출 — 매달린 쪽이 초과분을 전부 가져간다 (구출자 위치 보정 0)
        wa = a.hanging ? 1 : 0; wb = b.hanging ? 1 : 0;
      } else {
        if (leadIdx === 0) {
          wa = 1 - CFG.SLING_FOLLOW_CARRY; wb = CFG.SLING_FOLLOW_CARRY;
          if (a.onGround) wa = 0;
          if (b.onGround) { wb = 1; wa = 0; }
        } else {
          wb = 1 - CFG.SLING_FOLLOW_CARRY; wa = CFG.SLING_FOLLOW_CARRY;
          if (b.onGround) wb = 0;
          if (a.onGround) { wa = 1; wb = 0; }
        }
        if (a.hanging) { wa = 1; wb = 0; }
        if (b.hanging) { wb = 1; wa = 0; }
      }
      var sum = wa + wb;
      if (sum > 0) {
        wa /= sum; wb /= sum;
        if (!anyHang) {
          if (leadIdx === 0 && b.onGround && wb > 0) { b.onGround = false; b.standingPlat = -1; b.airTime = 0; b.vy -= CFG.SLING_GROUND_POP; b.vx += CFG.SLING_KICK_VX; }
          else if (leadIdx === 1 && a.onGround && wa > 0) { a.onGround = false; a.standingPlat = -1; a.airTime = 0; a.vy -= CFG.SLING_GROUND_POP; a.vx += CFG.SLING_KICK_VX; }
        }
        a.x += ux2 * excess * wa; a.y += uy2 * excess * wa;
        b.x -= ux2 * excess * wb; b.y -= uy2 * excess * wb;
        var rv2 = (b.vx - a.vx) * ux2 + (b.vy - a.vy) * uy2;
        if (rv2 > 0) {
          var j = rv2 * (anyHang ? CFG.ROPE_BOUNCE : CFG.SLING_BOUNCE);
          var leadShare = anyHang ? 1 : CFG.SLING_LEAD_REACT;
          var waK = anyHang ? 1 : ((leadIdx === 0) ? leadShare : 1);
          var wbK = anyHang ? 1 : ((leadIdx === 1) ? leadShare : 1);
          a.vx += ux2 * j * wa * waK; a.vy += uy2 * j * wa * waK;
          b.vx -= ux2 * j * wb * wbK; b.vy -= uy2 * j * wb * wbK;
          if (a.vx > CFG.SLING_MAX_V) a.vx = CFG.SLING_MAX_V;
          if (b.vx > CFG.SLING_MAX_V) b.vx = CFG.SLING_MAX_V;
          if (a.vy < -CFG.SLING_MAX_V) a.vy = -CFG.SLING_MAX_V;
          if (b.vy < -CFG.SLING_MAX_V) b.vy = -CFG.SLING_MAX_V;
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
      var plat = platById(world.level, out.landPlat);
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
          var lp = platRectAt(platById(world.level, lo.landPlat), world.time + lo.time);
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
      bananas: (world.bananasCollected != null ? world.bananasCollected : world.bananaSet.size),
      totalBananas: lv.infinite ? null : stageTotalBananas(world.startStage || 1),
      infinite: !!lv.infinite, score: scoreFor(world), scoreMult: (typeof world.scoreMult === 'number' && world.scoreMult > 0) ? world.scoreMult : scoreMultForMode(world.mode), tier: world.tier || 1, tierStartScore: tierStartScore(world.tier || 1), maxX: world.maxX || 0, startX: world.startX == null ? CFG.START_X : world.startX, seed: world.seed || 0,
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
      sd: world.seed || 0,            // v17: 무한 맵 시드
      mx: Math.round((world.maxX || 0) * 10) / 10,   // v17: 최대 도달 x (거리 점수 기준)
      tr: world.tier || 1,            // v17: 현재 난이도 구간
      bc: world.bananasCollected || 0, // v17: 모은 바나나 누적 수
      cr: crumbleSnapshot(world),     // v16: 사라지는 발판 상태 [[id, 1=shake|2=gone|3=revive, breakAt, reviveAt], ...]
      sk: [skinById(world.monkeys[0].skinId).id, skinById(world.monkeys[1].skinId).id],   // v18: 플레이어별 장착 스킨 동기화
      rs: world.runSerial || 0,       // v19: 판(런) 일련번호 — 재시작(새 판)과 부활을 구분, 늦게 온 옛 판 스냅샷 무시
      sm: (typeof world.scoreMult === 'number' && world.scoreMult > 0) ? world.scoreMult : scoreMultForMode(world.mode),   // v19: 점수 배율 참고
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

  /* ---------------------------------------------------------------------
   *  v18: 스킨(오리지널 캐릭터) · 점수 해금 · 월간 시즌 (DOM 비의존 순수 로직)
   *   - 기본 스킨 '탐험가'는 0점부터 사용 가능, 나머지는 최고 거리 점수(score)로 해금한다.
   *   - 시즌은 KST(UTC+9) 기준 한 달 단위 'YYYY-MM'. 매월 1일 00:00 KST에 자동으로 새 시즌이 시작된다.
   * ------------------------------------------------------------------- */
  var SKINS = [
    { id: 'explorer', name: '탐험가', emoji: '🧭', unlock: 0, tagline: '고글과 스카프를 멘 정글 탐험가', desc: 'P1 황금 카라멜 + 빨간 스카프 · P2 코코아 + 파란 스카프' },
    { id: 'pirate', name: '해적 캡틴', emoji: '🏴‍☠️', unlock: 500, tagline: '해적 모자와 안대를 쓴 카리브해의 원숭이 선장', desc: '500점 달성 시 해금' },
    { id: 'ninja', name: '닌자', emoji: '🥷', unlock: 1500, tagline: '머리띠와 복면을 쓴 그림자 원숭이', desc: '1,500점 달성 시 해금' },
    { id: 'astro', name: '우주비행사', emoji: '🚀', unlock: 3000, tagline: '투명 우주 헬멧과 별빛 슈트를 입은 우주 원숭이', desc: '3,000점 달성 시 해금' },
    { id: 'royal', name: '황금 왕관', emoji: '👑', unlock: 5000, tagline: '황금 왕관과 망토를 두른 정글의 왕', desc: '5,000점 달성 시 해금' }
  ];
  function skinById(id) {
    for (var si = 0; si < SKINS.length; si++) if (SKINS[si].id === id) return SKINS[si];
    return SKINS[0];
  }
  function skinIndex(id) {
    for (var si2 = 0; si2 < SKINS.length; si2++) if (SKINS[si2].id === id) return si2;
    return 0;
  }
  function skinUnlocked(id, bestScore) {
    return (Number(bestScore) || 0) >= skinById(id).unlock;
  }
  function unlockedSkins(bestScore) {
    var out = [];
    for (var ui = 0; ui < SKINS.length; ui++) if ((Number(bestScore) || 0) >= SKINS[ui].unlock) out.push(SKINS[ui].id);
    return out;
  }
  /* 다음에 해금할 스킨(아직 잠긴 첫 스킨). 모두 해금했으면 null */
  function nextLockedSkin(bestScore) {
    var bs = Number(bestScore) || 0;
    for (var ni = 0; ni < SKINS.length; ni++) if (bs < SKINS[ni].unlock) return SKINS[ni];
    return null;
  }
  /* 이번 판에서 새로 해금된 스킨들 — 최고 점수가 prevBest → nextBest로 넘어가는 구간에 걸린 스킨 */
  function newlyUnlockedSkins(prevBest, nextBest) {
    var out = [];
    var a = Number(prevBest) || 0, b = Number(nextBest) || 0;
    if (b <= a) return out;
    for (var xi = 0; xi < SKINS.length; xi++) {
      var u = SKINS[xi].unlock;
      if (u > 0 && u > a && u <= b) out.push(SKINS[xi]);
    }
    return out;
  }
  /* 스킨 해금까지의 진행률 (0..1). 이미 해금했으면 1 */
  function skinProgress(id, bestScore) {
    var sk = skinById(id);
    if (sk.unlock <= 0) return 1;
    var p = (Number(bestScore) || 0) / sk.unlock;
    return p < 0 ? 0 : (p > 1 ? 1 : p);
  }

  var KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  function _kstParts(ts) {
    var ms = (ts == null) ? Date.now() : (typeof ts === 'number' ? ts : new Date(ts).getTime());
    var d = new Date(ms + KST_OFFSET_MS);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
  }
  /* KST 기준 월간 시즌 키: 'YYYY-MM' */
  function seasonKey(ts) {
    var p = _kstParts(ts);
    return p.y + '-' + (p.m < 10 ? '0' : '') + p.m;
  }
  /* '2026년 12월 시즌' 라벨 (시즌 키 또는 타임스탬프) */
  function seasonLabel(tsOrKey) {
    var y, m;
    if (typeof tsOrKey === 'string') {
      var mm = tsOrKey.match(/^(\d{4})-(\d{2})$/);
      if (mm) { y = parseInt(mm[1], 10); m = parseInt(mm[2], 10); }
    }
    if (y == null) { var p = _kstParts(tsOrKey); y = p.y; m = p.m; }
    return y + '년 ' + m + '월 시즌';
  }
  /* 이번 달 남은 일수 (오늘이 12월 19일 → 12 / 12월 31일 → 0). 시즌 키를 넘기면 그 달의 마지막 날 기준 */
  function seasonDaysLeft(tsOrKey) {
    var y, m, day;
    if (typeof tsOrKey === 'string') {
      var mm = tsOrKey.match(/^(\d{4})-(\d{2})$/);
      if (mm) { y = parseInt(mm[1], 10); m = parseInt(mm[2], 10); day = 1; }
    }
    if (y == null) {
      var p = _kstParts(tsOrKey); y = p.y; m = p.m; day = p.d;
    }
    var lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Math.max(0, lastDay - day);
  }
  /* 이번 시즌이 끝나는 시각(다음 달 1일 00:00 KST = 전 달 마지막 날 15:00 UTC) — ms 타임스탬프 */
  function seasonEndsAt(ts) {
    var p = _kstParts(ts);
    return Date.UTC(p.y, p.m, 1) - KST_OFFSET_MS;
  }
  /* 시즌 배지 문구: '2026년 12월 시즌 · D-12' (마지막 날은 'D-DAY') */
  function seasonBadgeText(ts) {
    var left = seasonDaysLeft(ts);
    return seasonLabel(ts) + ' · ' + (left <= 0 ? 'D-DAY' : 'D-' + left);
  }
  /* 리더보드 모드 정규화: 'solo' | 'coop' | 'all'(null) */
  function normMode(mode) {
    if (mode === 'solo' || mode === '1' || mode === 'solo1') return 'solo';
    if (mode === 'coop' || mode === 'online' || mode === '2') return 'coop';
    return null;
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
    crumbleSnapshot: crumbleSnapshot,
    /* v18: 스킨 · 월간 시즌 (순수 로직) */
    SKINS: SKINS,
    skinById: skinById,
    skinIndex: skinIndex,
    skinUnlocked: skinUnlocked,
    unlockedSkins: unlockedSkins,
    nextLockedSkin: nextLockedSkin,
    newlyUnlockedSkins: newlyUnlockedSkins,
    skinProgress: skinProgress,
    seasonKey: seasonKey,
    seasonLabel: seasonLabel,
    seasonDaysLeft: seasonDaysLeft,
    seasonEndsAt: seasonEndsAt,
    seasonBadgeText: seasonBadgeText,
    normMode: normMode,
    /* v17: 무한 스테이지 · 점수 · 난이도 · 생성기 (테스트/디버그용) */
    VERSION: 'v20',
    scoreMultForMode: scoreMultForMode,
    xForScore: xForScore,
    THEME_CYCLE: THEME_CYCLE,
    PREFIX_THEME_SEQ: PREFIX_THEME_SEQ,
    tierForScore: tierForScore,
    tierStartScore: tierStartScore,
    scoreForX: scoreForX,
    scoreFor: scoreFor,
    themeAtX: themeAtX,
    tierThemeName: tierThemeName,
    tierParams: tierParams,
    mulberry32: mulberry32,
    normSeed: normSeed,
    landingDx: landingDx,
    ropeLandingDx: ropeLandingDx,
    canReachRect: canReachRect,
    bounceDx: bounceDx,
    canReachFromMushroom: canReachFromMushroom,
    platById: platById,
    platEffH: platEffH,
    resolveMonkeyWalls: resolveMonkeyWalls,
    resolveAllWalls: resolveAllWalls,
    bananaById: bananaById,
    buildWorldLevel: buildWorldLevel,
    ensureGenerated: ensureGenerated,
    pruneWorld: pruneWorld,
    updateProgress: updateProgress,
    /* v20: 리스폰 안전장치 (테스트/디버그용) */
    restoreAllCrumbles: restoreAllCrumbles,
    spawnSupportPlat: spawnSupportPlat,
    spawnPointClear: spawnPointClear,
    ensureSafeCheckpointSpawn: ensureSafeCheckpointSpawn
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
