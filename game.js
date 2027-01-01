/* =========================================================================
 *  🐒 몽키 점프 v83 — 게임 클라이언트 (2인 완전 동기화 · WebRTC P2P 직통 · 기기 렌더렉 최적화 · ?v=20270102v83)
 *  v83 핵심 —
 *   1) 🖥️ 기기 렌더/렉 최적화 4곳 — 메인 캔버스 DPR 상한 3→2(fitCanvas), 매 프레임 localStorage·로비 DOM 갱신을
 *      1.5초 스로틀 + 게임오버/결과/로비/visibilitychange/pagehide 즉시 플러시, drawScene 핫패스 그라데이션 캐시,
 *      인게임 HUD·토스트 backdrop-filter blur 제거(반투명 배경으로 대체).
 *   2) ⏱️ 2인 완전 동기화 — ping/pong RTT 시계 동기(최저 RTT 3/8 표본) + 게스트 world.time 부드러운 추적(뒤로 점프 0),
 *      snap.rk 낙석 이벤트 중복 발화 수정, 돌다리·낙석·투석기·색 게이트·패드 이산 전이 즉시 스냅샷, state 30Hz(P2P)/20Hz(Supabase).
 *   3) 📡 WebRTC DataChannel P2P 직통(시그널링 Supabase 'rtc' 브로드캐스트) — pos(비신뢰·30Hz state/ping/pong) +
 *      rel(신뢰·world/evt/claim/start/ad/hello) 이중 채널, 실패·타임아웃·끊김 시 Supabase Realtime 로 무중단 자동 폴백(재시도 상한 2회).
 *  v82 핵심 — (#38961)
 *   1) 📲 웹 OTA(Play 정책 준수 · server.url 미사용) — 부팅 완료 후 window.MonkeyOtaBridge.markBootOk() 1회 호출,
 *      네이티브가 새 OTA를 준비하면 window.__MJ.onOtaUpdateReady(ver) 호출 → 로비에서만(게임 플레이 중 절대 리로드 금지)
 *      sessionStorage 가드(mj_ota_reloaded_<ver>)로 딱 1회 안내 토스트 후 MonkeyOtaBridge.applyPendingUpdate()/location.reload().
 *   2) 🧭 플레이 중 도착한 OTA는 OTA.pending 에 보관 → 로비 복귀 시 적용, __MJ.otaState() 로 상태 확인.
 *  v81 핵심 — (#38740)
 *   1) 🏆 랭킹 성별 수정 — submitGameOverScore 가 실제 플레이 성별(wrec.gender)을 제출하고, 랭킹 시상대·리스트가
 *      rankRowGender(row, isMe) 로 그린다(row.gender 우선 · 내 행은 spGender · 남의 행은 'm' — mode==='coop'→'f' 하드코딩 제거).
 *      submitWeeklyRecord 는 10인자(p_gender) 우선 → 서버 404/400(v81 SQL 미적용)이면 RANK.weeklyHasGender=false 캐시 후 9인자 자동 폴백.
 *   2) 🔇 앱 최소화·백그라운드에서 BGM·'어이!' 정지 — Audio.suspendForBackground() / resumeFromBackground() +
 *      visibilitychange·pagehide/pageshow·freeze/resume 리스너 + window.__MJ.setAppBackground(isBg)(MainActivity onPause/onResume 연동).
 *  v80 핵심 —
 *   1) 🕳️ 2인 온라인 원격 원숭이가 고체 땅·기둥 속에 '박혔다가 튀어나오는' 현상 수정 — applyRemote 낙하 Y 예측 45ms 캡 +
 *      예측 목표·보간 결과 모두에 고체 발판 윗면 바닥 클램프 · 옆벽 밀어내기(매달림·물·짚라인·투석기 제외).
 *   2) 🧱 돌다리(사라지는 발판) 2인 동기화 — 게스트 혼자 착지해도 sendClaim(kind:'crumble') → 호스트 touchCrumble +
 *      상태 패킷 폴백 · crumbleShake/Break/Revive 즉시 evt 전파 · 2인 유지시간 ×1.75 + 하한 2.20초(Lv.1 ≈ 2.83초).
 *  🐒 몽키 점프 v78 — 게임 클라이언트 (주아체 Jua 로컬 번들 · 랭킹 배지 정중앙 · ?v=20270102v83)
 *  v78 핵심 — (#37277 · #37292 · #37303 · #37339)
 *   1) ✨ 주아체(Jua, SIL OFL 1.1) 로컬 번들(assets/fonts/Jua-Regular.woff2) — font-synthesis: none 으로 가짜 굵기 차단 ·
 *      캔버스 FONT·ctx.font 가중치 400 통일 + boot() 에서 document.fonts.load('400 16px Jua') 프리로드.
 *   2) 🏆 랭킹 배지(시상대 1·2·3위 리본 · 전 시즌 1/2/3위 · 4위 이하 행) 실측 패딩 보정으로 상하·좌우 잉크 정중앙(390×844 dsf=3 |dX|·|dY| ≤ 1px).
 *  v77 핵심 — (#37137)
 *   1) 🏆 주간 랭킹 시상대 1·2·3위 배지의 '전 시즌 1/2/3위'(.prev-badge)를 순위 리본 바로 아래(세로 정렬)로 — .podium-badge.has-prev 클래스를
 *      prevBadgeFor() 결과가 있을 때만 추가하고, style.css v77 블록에서 flex-direction: column · 리본 꼬리(::after) 숨김 · 간격 4px(1위 3px)로 정리.
 *   2) 2줄이 되어 아래로 길어진 만큼 p1 top 0.5% · p2 16.2% · p3 20.8% 로 올려 우주비행사 헬멧·왕관과 겹침 0(4개 해상도 실측) — 4위 이하 .rank-row .prev-badge 는 기존 가로 배치 유지.
 *  v76 핵심 — (#31996 · #32008)
 *   1) 🛝 투석기 용암 협곡(catapultLavaPit) 진입부 — prev 휴식 발판과 투석기 절벽(cliffY 300~500 클램프) 사이에 생기던
 *      1~48px 수직 단차를 완만한 경사로(ramp, 가로 = 단차×3.0 ≈ 18.4°, x=cliffX-rampW..cliffX · yL=prev.baseY → yR=cliffY)로 잇는다.
 *      engine.js 경사로는 일방통행 경사면(seesaw 와 같은 규칙) — 위에서 내려오면 착지, 아래에서 올라가면 통과, 옆벽 밀기 없음.
 *      렌더 drawRamp(): 바이옴 흙·바위 몸통 + 잔디/용암 지각 캡을 경사면을 따라 그려 앞 발판 지각·몸통과 자연스럽게 이어진다.
 *   2) 🧗 벽 앞 점프 소프트락 수정 — moveBody/resolveMonkeyWalls/handleHang 에서 벽에 막히면 vx=0 으로 지우던 것을
 *      상승 중(vy<0)에는 보존(위치는 벽면에 고정 — 관통 0). 발이 윗면(p.y+1.5)을 넘는 순간에만 원래 vx로 올라탄다. 하강 중에는 vx=0 유지.
 *  v75 핵심 — (#31273 · #31333)
 *   1) 🎨 게임오버(#gameover)를 승인 시안 A(밝은 크림·골드 통일형)로 1:1 리뉴얼 — 핑크-크림 배지(heart_broken) · 우드 브라운 제목(#603416) ·
 *      흰색 히어로 점수 박스(#da7610) + 하단 걸침 '최고 기록' 골드 필 · 2×2 크림 타일 서브 스탯 · 연골드 EXP 카드(#fcf1d6) · 글로시 3D 버튼 3단.
 *      gameover-mult · gameover-rank · go-invite-banner · gameover-rematch 등 동적 안내도 밝은 배경 고가독성으로 갱신 · gameover-sub 숨김(레이아웃 생략).
 *   2) 📺 '광고 보고 이어하기' 버튼 내부 정리 — 하단 보조 문구(#go-revive-note) 제거, 라벨 바로 오른쪽에 남은/총 횟수 알약 배지 '1/1'.
 *      온라인 배리어 상태 문구('상대 광고 시청 중…' 등)는 별도 1줄 상태 텍스트(#go-revive-status)로 이동.
 *   3) ❤️ 보상형 광고 부활 시 하트 1개 → 하트 3개 전체 회복 (engine.js AD_RULES.reviveHp 1.0 → 3.0 = CFG.MAX_HP · 토스트 '하트 3개로 부활').
 *  v74 핵심 — (#31029)
 *   1) 📺 '광고 보고 이어하기' 버튼 영구 비활성 고착 수정 — 게임오버 결과 전면광고(첫 1판 스킵 후 3판당 1회)가 끝난 뒤
 *      전면광고 락(State.interstitialBusy — 보상형·결제 adBusy와 분리)을 성공·실패·거부·예외·무응답 타임아웃(15s) 모두에서 풀고
 *      updateGameOverReviveUI() 를 즉시 호출해 버튼을 다시 활성화한다. 온라인 배리어 광고 실패도 요청을 롤백해 다시 누를 수 있게 한다.
 *      (첫 1판 스킵 · 3판당 1회 · ₩4,900 광고제거 0회 · 판당 보상형 부활 1회 규칙은 그대로)
 *   2) 🐡 물속 가시복어가 기둥·벽을 지나가던 현상(engine.js addSwimmersForPool) — 수면 아래 헤엄 밴드와 겹치는 솔리드 발판을
 *      가로 구간에서 빼고 열린 물 구간에만 배치(시각 반폭 26px + 여유 = 벽 여유 28px · 최소 열린 구간 96px · sanitizeSwimmers 후처리).
 *  v73 핵심 — (#30767 · #30941 · #30732)
 *   1) 🎨 인게임 HUD 버튼 3종(#btn-mute · #btn-leave · #btn-help)을 로비와 통일된 크림→골드 3D 원형 버튼(.icon-btn)으로 교체.
 *      · 음소거(allSilent) 상태는 .muted — 차분한 베이지/그레이 톤 + 사선(mute-x) 아이콘 · OS 이모지 0(SVG 아이콘).
 *   2) 🗣️ 여자 캐릭터 전용 '어이!' 보이스 eoi_f.mp3(승인 시안 A · +4.5반음 · 0.31s · 따뜻한 여성 톤) 연동 —
 *      showEoi(idx) → monkeyGender(idx) → Audio.eoi(gender) · 'f' = eoi_f.mp3 · 'm'/기타 = eoi.mp3(기존 파일 무변경 보존) · 재생 실패 시 Web Audio 폴백 유지.
 *   3) 🛠️ 1인 모드 모바일 터치 고착 수정 — window.pointercancel · canvas.lostpointercapture · window.touchcancel · visibilitychange(hidden) · window.blur 해제(releaseAllPointers)
 *      + pointerdown 잔류 포인터 가드(이전 pointerId 가 남아 새 탭이 막히지 않게 — 진짜 두 번째 손가락 멀티터치는 그대로 무시).
 *  v72 핵심 — (#30644)
 *   1) 🔕 구출 이벤트 토스트 제거 — '한 원숭이가 다른 원숭이를 구출했어요!' · 'OO 님이 OO 님을 구출했어요!' toast(...) 호출만 삭제.
 *      · 구출 효과 자체(구출! 플로팅 텍스트 · 분홍 버스트 · rescue 효과음 · 물리)는 100% 그대로 유지 (engine.js VERSION 1줄만 변경).
 *   2) 🏷️ 랭킹 빈 상태 안내문(.rank-empty) word-break: keep-all — '등록됩니/다.' 1글자 줄바꿈 제거.
 *  v71 핵심 — (#30422 · #30427 · #30456 · #30513)
 *   1) 📢 비공개 테스트 공지사항 팝업 — TEST_NOTICE_ENABLED / LAUNCH_DATE_TEXT 코드 상단 2줄(정식 출시 시 1줄로 끄고 날짜만 변경).
 *      · 기존 유저(닉네임 있음): 로비 진입 시 1회 자동 노출 ('오늘 하루 보지 않기' 면 당일 미노출)
 *      · 신규 유저: 첫 프로필 설정(시작하기)을 완료한 직후 로비에서 노출 — 프로필 설정 팝업과 절대 겹치지 않음
 *      · '오늘 하루 보지 않기' → localStorage mj_notice_dismiss_v71 에 KST YYYY-MM-DD 저장 · '확인' → 그냥 닫기
 *      · 다시 보기: 로비 상단 우측 '공지' 버튼(사운드 옆) · ?nonotice=1 또는 TEST_NOTICE_ENABLED=false → 비활성화. __MJ.v71 훅.
 *   2) ✏️ 오타·줄바꿈 — engine.js SKINS pirate 이름을 '해적 캡틴'으로 수정 · 랭킹 하단 안내 .rank-status word-break keep-all(새 시/즌 1글자 줄바꿈 제거)
 *   3) 🚪 인게임 X(나가기) 확인 팝업 — 1인 모드는 팝업 동안 물리 일시정지(아니오 → 그대로 재개, 진행 중이던 터치·홀드 입력 해제) ·
 *      2인 협동은 '네'를 눌렀을 때만 기존 퇴장·로비 복귀 로직 실행 · '네' → 점수 제출 없이 goHome() (로비 복귀 + bgm_lobby.mp3 전환)
 *  v70 핵심 — (#29826 · #29908 · #29923 · #29928 · #29945)
 *   1) 🪈 메인 로비 전용 BGM 분리 — 로비(기본)는 assets/bgm_lobby.mp3(64.7초 · #29945 확정 시안 E 플루트+어쿠스틱 기타+피아노 · 앞 2.0s 페이드인·뒤 2.0s 페이드아웃),
 *      인게임 진입(1인 시작·2인 시작·재시작)은 assets/bgm_main.mp3(v42 확정곡 · 무변경). 전환은 0.5초 크로스페이드 + 이전 트랙 예약 timer clearTimeout·활성 소스 stop().
 *      볼륨 슬라이더·음소거·M 키·v59 bgmEffective() <= 0 가드(디코드·소스 예약·폴백 차단)는 두 트랙 공통. __MJ.v70 훅.
 *   2) 🖼️ 획득처 팝업(#sp-acquire-modal) 리뉴얼 — '미리보기' 배지 제거 · .sp-acq-duo translateX(-30px / -28px) → none(두 캐릭터 그룹 정중앙).
 *      spCharUrl() 이 옛 루트 assets/sp_*_m/f.png 대신 최신 원화 assets/diff/sp_*_base.png 를 그대로 추출한 assets/ui/sp_preview/{prefix}_{m|f}.png(6테마×남·여 12장 · 투명 RGBA)를 사용.
 *      우주비행사 여자(sp_astro_f_base.png)는 #29908 "이건 A 유지" 확정대로 현행 유지. 룰렛 로열 백작(rl-hero-char)·초대 한복 썸네일도 같은 spCharUrl 공용 최신 원화.
 *  v69 핵심 — 모바일 로비 리뉴얼(다리 올리기·원숭이 ×1.27·시안 B 하단 플레이 바) · 명패 빛줄기 위·아래 보라 통일 · 로비 '다음 ???' 줄 숨김 · 인게임 바나나 시안 B · 스페셜 1인 같은 성별(#29732).
 *  v68 핵심 —
 *   1) #29506: "빛줄기가 양끝단 그라데이션식으로 되었으면 좋겠는데 어때??" — v67 단일 줄기 SVG 혜성 경로 2개(반시계 a · 시계 b)는 그대로 두고
 *      같은 d 경로 위에 동심 5층 dash 스택(30px 0.14 → 23px 0.28 → 17px 0.50 → 11px 0.78 → 5px 1.0 순백/크림 코어)을 겹쳐
 *      양끝이 스르르 사라지고 가운데만 밝게 빛나는 하나의 혜성으로 완성. 각 층은 offset_i=(Cmax+Ci)/2−t·L 로 중심이 정확히 겹치고
 *      0→42% 이동해 42% TR 호 중점 도착 · 44% 별 피크 · 48% 페이드(v64TextSweep·v64Star 와 같은 3.2s·--v64-d).
 *      모서리는 명패 실제 border-radius(보더 안쪽 보정)를 clamp(r, W/2, H/2) 한 A(arc) 둥근 경로(v68RoundPath)로 맞춰
 *      빛이 명패 테두리 곡률 위를 정확히 흐른다. 스페셜 카드 6장 · 획득처 팝업 · 랭킹 1·2·3위 명판 전부.
 *  v67 핵심 —
 *   1) #29458: "위아래로 한줄기씩 가야하는데 각 라인에 두줄기로 나눠지네.." — 명패 테두리 빛을 실제 픽셀 크기(W×H) viewBox 의 SVG path 2개
 *      (아래→오른 a · 왼→위 b)로 교체. 경로마다 짧은 대시 1개만 0→L 로 이동 → 모서리(BR/TL)를 지날 때 두 조각으로 갈라지지 않고
 *      연속 1줄기로 꺾여 42% 오른쪽 위 모서리(TR)에서 두 빛이 만나고 44% 별 피크. (v68 에서 다층 그라데이션·둥근 곡률로 확장)
 *   2) v66 SQL(account_level) 적용 후 — 주간 랭킹 제출 submit_monkey_weekly_score 에 9번째 인자 p_account_level(정수 1~9999 · 게임오버 시점 계정 레벨) 전송.
 *  v66 핵심 —
 *   1) #29236: "도달한거리가 아니라 성취감있도록 많이 플레이하고 그거리를 합산한 점수로 레벨링을 했으면 좋겠어
 *      1만단위로 1레벨 그 이후에는 복리계산으로 20%씩늘어나는거야" — 판 종료(게임오버)마다 그 판의 최종 기록 점수를 계정 EXP로 누적(mj_account_xp_v66).
 *      Lv.lv→lv+1 = round(10000 × 1.2^(lv-1)) · 로비 Lv. 칩 + 미니 EXP 바 · 게임오버 +EXP 카드/진행 바/LEVEL UP! 연출 · 랭킹 내 행 Lv.N.
 *      인게임 난이도는 계정 Lv.와 헷갈리지 않게 '구간 N' 표기 — 기존 tierForScore·물리·생성 로직 무변경.
 *   2) #29252: 명패 테두리 빛 두 갈래(반시계 a · 시계 b)가 동시에 출발해 오른쪽 위 모서리에서 만나 반짝이도록 CSS 빔 세그먼트로 교체
 *      (기존 SVG stroke-dasharray+pathLength 는 비정방 viewBox + non-scaling-stroke에서 한 갈래만 그려졌다).
 *   3) #29264: 새 메인화면에 맞춘 우주비행사 커버(og-image)·앱 아이콘 5종 교체.
 *  v65 핵심 — 명판 빛 모션 리듬 동기화(#29181): 랭킹 1·2·3위 명판(--v64-d -0.46/−0.92/−1.38s) · 스페셜 카드 6장 · 획득처 팝업의
 *      글씨 스윕(v64TextSweep · 42%에 빛 띠가 글씨 오른쪽 끝 도달)과 테두리 2갈래 빛(42% 오른쪽 위 모서리 도착) · 모서리 4각 별(v64Star · 44% 피크)이
 *      같은 --v64-d(공용 v64PlateDelaySec)로 정확히 맞물린다. VERSION v66.
 *  v59 핵심 —
 *   1) #28087: "효과음만 켜놓고 가만히 있는데 빵빵 거리는 소리는뭐야? 없애줘" — 엔진은 로드된 레벨 전체의 간헐천·박자 발판·낙석·사라지는 발판 이벤트를
 *      계속 만들지만(game.js processEvent), 이제 화면 시야(카메라 뷰포트 + 여유 pad) 밖이면 효과음·파티클·camShake 를 모두 조용히 건너뛴다.
 *      isSfxVisible(x, y, padX, padY) → MJ.sfxVisibleInView(engine.js 순수 헬퍼).
 *   2) 엔진 물리·결정론·이벤트 생성은 무변경(온라인 동기화 안정 유지) — VERSION 'v59' 만 갱신.
 *   3) BGM 음소거(bgmMuted 또는 볼륨 0) 상태에서는 BGM 소스 자체를 시작하지 않는다(startBgm/scheduleBgm/useFallbackBgm 가드).
 *      음소거 해제·볼륨 상향 시 Audio.ensureBgm() 이 재생을 시작한다. 화면 안 간헐천 분사음은 노이즈 중심 '쉬익—후욱'으로 다듬음(sawtooth 130→320Hz 제거).
 *
 *  v58 핵심 —
 *   1) 로비 상단을 시즌·최고·바나나·사운드 1줄 슬림 HUD로 통합(2줄 HUD 제거, 360~1280px 무줄바꿈).
 *   2) 좌측 랭킹·스킨·미션, 우측 상점·룰렛·초대 — 1:1 정사각형 버튼 6개를 양옆 레일로 배치(모바일 54×54·412+ 56×56·태블릿 56·데스크톱 68×68·max-height 680 48×48).
 *   3) 미션 0/3 뱃지 + 수령 가능 빨간 점 · 룰렛 티켓 수 뱃지(1장 이상 황금·빨강 강조) · 초대 알림 점 유지. 인게임 진입 시 자동 숨김.
 *
 *  v57 핵심 —
 *   1) 기본 스킨 22장의 `*_fur.png` / `*_overlay.png` 털 마스크를 픽셀 단위로 재정비(왕관·모자 아래 이마 털밴드·머리 뭉치 누락 0, 로열 황금 브로치·마법사 금띠·탐험가 가죽띠·밀짚모자 챙 아랫면 등 의상 침범 0, 귀·턱·꼬리 외곽 갈색 잔털 0).
 *   2) `FUR_REF` 22색쌍을 새 레이어에서 재실측(잉크 L<0.34 제외 중앙값) — sky/hotpink/mint/charcoal/white 5색 모두 맑게.
 *   3) v54 얼굴색 smask·v56 초대 리워드·v55 쿠폰/룰렛/시상대·로열 대리석·v52 스페셜 diff 키잉 무변경.
 *
 *  v55 핵심 —
 *   1) 🎟️ 상점 하단 쿠폰 / 선물 코드 입력 · Supabase redeem_monkey_coupon RPC · 보상 6종 · ?v55demo=1 모의 체험
 *   2) 🎰 가챠 룰렛을 9등분(40°) 원형 회전판(Wheel of Fortune)으로 교체 — easeOutQuart 4.2초 · 틱 바운스 · 포인터 정합
 *   3) 🏛 랭킹 시상대를 16:9 로열 대리석 무대 일러스트(podium_hof_bg.jpg) + 절대좌표 오버레이로 개편
 *
 *  v50 핵심 —
 *   1) 🌋 쌍둥이 기둥 오른쪽 기둥 위 낙석(edge) 트리거 시작을 왼쪽 기둥 폭의 0.55 → 0.86으로 좁혔다.
 *      왼쪽 기둥 안쪽(0~84%)에 서 있으면 낙석은 idle 유지, 오른쪽 끄트머리(0.86w ~ 끝+14px)에 와야 흔들리며 떨어진다.
 *   2) 왼쪽 기둥 낙석(jump 이륙) 트리거 · 무빙 발판 · 불덩이 속도 · 1인 기준은 v49 그대로. 캐시 v20270102v83.
 *
 *  v49 핵심 —
 *   1) 🔗 동기화 이동 단차(syncMoveSteps): 작고 콤팩트한 발판 3~4개(56~70px)가 계단/파도 단차를 이루고,
 *      전부 같은 move(dx·dy·period·phase)를 공유해 한 몸처럼 같은 방향(오른쪽+위↔왼쪽+아래)으로 같이 움직인다.
 *      아래는 안전한 물웅덩이 → 끝은 휴식 절벽(체크포인트). 3,200점~ 학습 밴드(2,000~3,499). 테스트 링크 ?sync=1 · ?start=sync.
 *   2) 🌋 쌍둥이 기둥 용암 협곡 정밀 튜닝: 접근/탈출 무빙 발판 절반 폭(48~56px) + 좌우로 길게(96~128px) 왕복 ·
 *      기둥 사이 불덩이 간헐천 속도 강화(주기 1.75~2.05s · 전조 0.40s · vy 540) ·
 *      낙석은 한 사람 기준 트리거(왼쪽 기둥 위 낙석 = 왼쪽 접근 무빙 발판에서 점프 이륙하는 순간 · 오른쪽 기둥 위 낙석 = 왼쪽 기둥 오른쪽 끄트머리).
 *
 *  v48 핵심 —
 *   1) 🌋 쌍둥이 기둥 용암 협곡(twinPillarGauntlet): 접근 무빙 발판 1~2개 → 좁은 기둥 두 개(76~94px) 사이 용암 틈(≥110px)
 *      위로 불덩이 간헐천이 주기적으로 솟고, 왼쪽 또는 오른쪽 기둥 위로 낙석이 떨어진다 → 탈출 무빙 발판 1~2개 → 착지 휴식 절벽.
 *   2) 7,200점~ 학습 밴드 · 10,000+ 풀믹스(노을 화산·달빛 유적 가중). 안내 문구 0(용암 기포·전조 불빛·흔들리는 낙석 파편).
 *   3) 테스트 링크: ?twin=1 · ?start=twin (테스트 세션 · 노을 화산 · 랭킹/최고기록 차단).
 *
 *  v46 핵심 —
 *   1) 첫 가시몹(groundPatrol) 첫 등장은 넓은 기둥 1개(304~348px)에서 느린 가시몹 1마리로만 학습(연속 2기둥 제거).
 *   2) 기믹·마이크로·협동·콤보를 9,000점 몰아서 해금하던 것을 2,000점부터 단계별 해금(zipline·wind → seesaw·pendulum → beat·micro·coop → 콤보 → 10,000+ 풀믹스).
 *   3) 🔴🔵 빨강/파랑 선택 스위치(colorSwitchGate): 땅 위 두 패드 중 마지막으로 밟은 색만 계속 켜짐 — 최근 원소 단서(불=빨강·물=파랑)와 다른 색을 고르면 건널 수 없다(안내 문구 0).
 *   4) 테스트 링크: ?start=2000 · ?start=4000 · ?start=6000 · ?color=1 · ?color=blue · ?start=color (전부 랭킹 차단).
 *
 *  (v45 기록)
 *  v45 핵심 —
 *   1) 협동·구출 4종에서 텍스트 안내 배지·'▼ 밟기/눌림'·화살표·✕ 를 전부 없앴다 → 사용자 지시: "안내 표시글은 없어야할것 같아" /
 *      "반짝거림만으로도 뭔가 있구나 싶을정도로만하면돼". 대신 은은한 글린트·금빛 빛무리·반짝 점선 아크(coopSparkleArc·coopGlint·coopTwinkles)만으로 상태를 조용히 알린다.
 *   2) 협동 슈퍼 런치(bungeeLaunch·slingLaunch·bridgeLaunch)에 스프링 '보잉'음(Audio.boing) · 금빛 버스트·링 · 카메라 셰이크.
 *   3) 로비 프리뷰 루돌프 여자 빨간 코: g.scale(-1,1) 위에 flip=true 재반전이 겹쳐 오른쪽 볼·귀에 붙던 버그 수정(flip=false) · RUDOLPH_NOSE 좌표 재실측(0.6211, 0.5254).
 *   4) 엔진 v45: 스킵 불가 간극 + 고정 포물선 초대형 아크 런치(스킵 불가·소프트락 0) + 캐시 v20270102v83.
 *
 *  (v42 이하 기록)
 *  🐒 몽키 점프 v42 — 게임 클라이언트 (확정 메인 BGM Web Audio 2.0초 겹침 무한 루프 · 인게임/로비 사운드 설정 패널 · 측풍 시각 속도)
 *
 *  v42 핵심 —
 *   1) 확정 메인 BGM assets/bgm_main.mp3 (137.5초, 앞 2초 페이드인·뒤 2초 페이드아웃): 첫 터치/클릭 Audio.init() 에서 decodeAudioData →
 *      0:00 부터 시작, 종료 2.0초 전(duration-2.0)에 다음 소스를 절대 시각으로 예약해 끝 페이드아웃↔다음 페이드인이 2.0초 겹치는 무한 루프(실패 시 HTMLAudio loop 폴백).
 *   2) 볼륨 기본 BGM 0.45 / SFX 0.85 (bgmGain·master 분리 버스) · 상단 스피커/로비 🔊 버튼 → 글래스모픽 사운드 패널(BGM·SFX 슬라이더·빠른 음소거·localStorage 저장) · M 키 전체 음소거.
 *   3) 측풍 drawWinds 리본/화살표/잎 속도 상향(240→360 · 0.5→0.72 · 0.45→0.62).
 *   4) 엔진 v42: 측풍 강화 · 시소 끝단 미끄러짐 이탈 · 박자 교집합 +0.5초(2P +0.85초·코요테 0.12초) · 기믹 믹스 · 2P 여유 배율.
 *
 *  (v41 이하 기록)
 *  🐒 몽키 점프 v41 — 게임 클라이언트 (전 스킨 34장 종이인형 레이어 분리 *_fur.png + *_overlay.png · 낙석 예고 부스러기 타이밍 수정)
 *
 *  v41 핵심 —
 *   1) 전 스킨 34장(기본 10종×2 + astro 2 + 스페셜 6종×2)을 256×256 레이어 2장으로 분리:
 *      Layer 1 `*_fur.png` = 색이 바뀌는 털 영역만(머리·가발·귀 바깥·맨털 팔·다리·꼬리) → 털 색 리컬러(명암·잉크 어둠 보존).
 *      Layer 2 `*_overlay.png` = 절대 변색되면 안 되는 모든 픽셀(얼굴·눈·입 안·귀 안·코·볼터치·모든 손·손가락·발·발가락·모든 의상/모자/헬멧/장식).
 *      합성: ① fur 리컬러 → ② overlay 를 변색 없이 그대로 덮기 → ③ 동적 VFX(루돌프 빨간 코 등) 마지막. overlay 영역 0px 번짐 보장.
 *   2) 낙석(falling rock) 부스러기 타이밍: 흔들릴 때(st === 'wobble') 돌 밑에서 먼지·돌가루가 똑똑 떨어져 예고(emitRockDebris),
 *      떨어진 뒤(gone)에는 허공 y0 에 부스러기가 새로 터지지 않는다(게스트 스냅샷이 wobble→gone 을 건너뛰어도 실제 착지점에서만 부서짐 파편).
 *
 *  v39 핵심 —
 *   1) 전 스킨 34장(기본 11종×P1/P2 + 스페셜 12장) 털 마스크 재생성: 얼굴·눈동자·입 안·귀 안·배·의상 보호,
 *      손·발가락·누락 머리카락 추가, 털에 인접한 잉크/AA 윤곽선 흡수 → 갈색 림 제거.
 *   2) tintWithMask: 마스크 알파 연속 가중치(소프트 알파) 블렌드 + 잉크 어둠 보존(L<0.34 는 원래 밝기 이상으로 밝히지 않음).
 *   3) 루돌프 커플 빨간 코: 모달 썸네일 캔버스에서 중심(64,64) 좌표계로 이동 후 그려 코 정중앙에 표시.
 *
 *  v38 핵심 —
 *   1) 후반(10,000점+ Lv.6 · 13,000점+ Lv.8) 초소형 정밀 발판(micro, 폭 36~48px = 원숭이 반마리~0.69배):
 *      흑요석·강철 미니 펙(micro) · 하늘빛 립·리벳·글린트로 일반 판자와 즉시 구분. Lv.1~5에는 등장하지 않는다.
 *   2) 신규 구도 5종: zigzagClimb(수직 지그재그 타워) · rollerMicroLaunch(롤러→반마리 도약) ·
 *      elevatorSteps(엇박자 상·하 무빙 미니 스텝) · skyDropShaft(하늘 펙 등반→좁은 쿠션 착지판 대낙하) ·
 *      hazardMicroChain(용암/물·불덩이 위 초소형 징검다리). 모두 매 배치 점프 물리 도달 검증.
 *
 *  v37 핵심 — 
 *   1) 🧪 테스트 시작 점수 모드: URL 쿼리 `?start=10000` · `?start=13000` 처럼 0~500,000 점수를 주면
 *      그 점수의 난이도 구간(Lv.6·Lv.8 …)과 바이옴에서 실제 생성기로 레벨을 시작한다(안전한 평지 시작 발판).
 *      테스트 모드(isTestStart)에서는 시즌 랭킹 submit_monkey_score RPC 와 최고 기록(localStorage)·누적 바나나를
 *      절대 건드리지 않고, HUD 아래에 작은 `🧪 테스트 · N점 시작 (랭킹 미등록)` 알약을 보여 준다. start 없음/0 이면 v36과 100% 동일.
 *   2) 스킨에 몽키 색상 적용 수정(#23283): 스페셜 커플 스킨 6종(12장)에도 전용 털 마스크(assets/sp_*_mask.png)를 추가해
 *      기본 10종 + 밀짚모자 + 스페셜 6종 모두 20색 털 색을 실제 스프라이트(모달 미리보기·로비·인게임)에 적용한다.
 *      스페셜 탭에서도 털 색 팔레트를 숨기지 않는다.
 *
 *  (v31 이하 기록)
 *  🐒 몽키 점프 v30 — 게임 클라이언트 (원숭이 털 색깔 10색 팔레트 + 스킨 고유 기본색 · 웅덩이 경계 캡 · 부드러운 바이옴 전환)
 *  v30:
 *   - 원숭이 털 색깔(Fur Color): 스킨 모달의 스킨 그리드 아래에 '스킨 기본' 찰 + 10색 팔레트 바 추가.
 *     assets/skin_{id}_p{1,2}_mask.png 털 마스크로 털 픽셀만 골라 tintSkinCanvas 가 런타임 캔버스 캐시로 명암 보존 HSL 리컬러링한다
 *     (의상·얼굴·눈·윤곽선은 그대로 보존). 'auto'는 스킨마다 어울리는 고유 기본색(배열 defaultFur), 선택은 localStorage(mj_fur_v30)에 유지.
 *     온라인 2인은 hello·presence·start·state·스냅샷에 털 색(fur/fu)을 실어 서로의 화면에 보이고, 미지값은 'auto'로 안전 폴백한다.
 *   - 엔진 v30: 롤러(컨베이어) 위의 모든 활성 원숭이가 차례와 무관하게 벨트 방향으로 이동(반대 걷기 저항은 입력이 있는 쪽만).
 *   - 웅덩이 경계: 좌우 끝을 고정 기둥 벽면에 빈 틈 없이 맞물리게 스냅(엔진) + 안전용 수직 바위 테두리 캡(drawPoolEdgeCap).
 *   - 바이옴 전환: 알파 페더를 총 128px로 넓히고, 하늘 대표색을 보간한 대기 워시(±160px)와 중간 톤 미스트 베일(±72px, 최대 0.42)을 더해
 *     어두운 밤 보라 ↔ 밝은 핑크 산맥도 겹침 없이 자연스럽게 넘어간다.
 *  v28:
 *   - 바이옴 경계: v27의 240px 알파 크로스페이드는 두 일러스트가 넓게 겹쳐 보여 "맵이 겹쳐서 계속 바뀌는" 현상이 있었다.
 *     v28은 각 바이옴을 자기 영역에만 딱 1번 그리되, 경계 좌우 EDGE_HALF(총 56px)에서만 부드러운 와이프로 넘어간다.
 *     전환이 일어나는 월드 X 범위는 경계 ±TRANS_HALF(120px, 총 240px) 안으로 제한하고, 그 밖은 언제나 단일 바이옴이다.
 *     경계가 여러 개 걸쳐도 슬래브별 클리핑으로 각 바이옴이 자기 영역에만 그려진다(오프스크린 캔버스 완전 초기화·절단).
 *   - 롤러(컨베이어) 뗏목(plat.conveyor +1 >>> / -1 <<<): 벨트 화살표가 world.time에 맞춰 실제로 흐르고 양끝 회전 드럼이 돌아간다.
 *   - 일반 뗏목(conveyor 0): 화살표처럼 보이던 현무암 균열 `>` 자국을 없애 깨끗한 통나무·연잎 / 내화 현무암 판으로 그린다.
 *   - 엔진 v28: 버섯 바운스 ↔ 도깨비불 분리 · 양방향 롤러 배치 · 낙석 두 명 트리거.
 *  v27:
 *   - 수면·용암 뗏목(surfaceRaft) 렌더링: 물 위=통나무 뗏목+연잎 · 용암 위=내화 현무암 판+금박 브래킷·잔열 균열.
 *     둥둥 뜨는 연출은 시각 전용(충돌·피격 판정은 엔진 고정값).
 *   - 바이옴 전환: v25/v26의 딱딱한 세로 직선과 흰 빛 띠를 제거하고, 경계 전후 ±120px(총 240px) 구간에서
 *     오른쪽 바이옴 배경을 오프스크린 캔버스에 그린 뒤 destination-in 스무스스텝 수평 알파 마스크로 합성한다.
 *     파티클(낙엽·눈·하트·불티·반딧불)도 같은 마스크로 경계에서 부드럽게 페이드된다.
 *  v26:
 *   - 6종 바이옴 일러스트 배경(assets/bg_*.jpg, 1280×720 q82)을 게임에 입혔다. v25의 크리스프 세로 경계 와이프를 그대로 두고
 *     경계 왼쪽 슬래브=이전 바이옴 일러스트 · 오른쪽 슬래브=새 바이옴 일러스트로 선명하게 나눈다.
 *   - 일러스트는 화면 높이에 맞춰 가로 패럴랙스 타일링하고 인접 타일을 좌우 반전(미러)해 이음매를 잇는다. 이음매엔 아주 옅은 안개 띠,
 *     아래쪽 안개는 70%·아주 옅은 비네트만 더해 그림 색감은 살리고 전경(원숭이·기둥·발판·불덩이·낙석·바나나)은 또렷하게 둔다.
 *   - 바이옴 파티클(낙엽·눈송이·하트·불티·반딧불)은 각 바이옴 슬래브 안으로 클리핑된다. 이미지 로드 전/실패 시 기존 벡터 배경으로 폴백.
 *   - 오리지널 구조물·방해물 3종 렌더링: 기둥 위 지상 패트롤(가시 밤송이) · 물속 헤엄 방해물(가시 둥둥이) · 공중 부유 방해물(도깨비불 램프).
 *  v25:
 *   - 바이옴 전환: 20% 길이의 반투명 크로스페이드를 없애고, 세계 X 경계선에서 왼쪽=이전 바이옴·오른쪽=새 바이옴으로
 *     선명하게 나뉘는 세로 경계 와이프로 바꿨다(두 하늘/나무/장식이 섞여 탁해지지 않음).
 *   - 나무·장식·하늘·파티클(낙엽·하트·눈·불티)은 각 바이옴 쪽으로 클리핑되어 이전 바이옴 낙엽이 새 바이옴 하늘에 남지 않는다.
 *   - 기둥·잔디 캡·기둥 재질은 기둥의 세계 X 위치를 따라 경계 왼쪽/오른쪽이 즉시 이전/새 스타일로 바뀐다(경계에 걸친 기둥은 분할).
 *   - 초반부(400·600점대)와 무한 구간(1,000·3,000·5,000·7,000·9,000점… 경계)에 동일 적용.
 *  v24:
 *   - 물 웅덩이: 사망 대신 수영(부력·항력) — 물보라·물결 고리·기포·잔잔한 자세, 물속에서도 점프로 탈출
 *   - 공중 추락 사망선: 카메라 뷰포트 하단 + FALL_MARGIN 바깥까지 두 마리 모두 떨어져야 사망(updateFallLine)
 *   - 불덩이: 불꼬리가 이동 반대 방향으로 길게 뻗어 좌우로 흔들리는 화염구(drawFireball/flameBlob)
 *   - 낙석: 커진 바위에 맞춘 그림자·속도선, 느려진 낙하에 맞춘 전조 연출
 *  v22 (분기·표지판 제거 · 시드 기반 다채로운 섹션 믹스 · 물리 전조 패턴):
 *   - v21의 안내 표지판(drawHintSign)과 분기 단락을 완전히 제거했다 — 표지판 없이 입구 버섯+상승 바나나 아치,
 *     왕복 예고 무빙 발판, 단독 크럼블 전조가 다음 패턴을 물리적으로 암시한다(엔진 v22 섹션 믹스 담당).
 *   - v21의 지면 원숭이 줄 고정 · 바나나 반비례 회복·정렬 · 구출 후 턴=피구출자 · 통통 튕김 제거는 그대로 유지.
 *  v20 (2인 모드 부활 직후 연속 추락 버그 수정):
 *   - 호스트 tryHostRespawn 이 부활 직후 net.remote 를 비운다 — 게스트의 옛 추락 위치가 남아
 *     고무줄이 체크포인트 위 원숭이를 구덩이로 다시 끌어당기던 문제 차단.
 *   - sendClaim 에 현재 epoch 를 싣고(onClaim 'fell'/'respawnReq' 는 epoch 불일치 무시) — 부활 뒤
 *     늦게 도착한 옛 클레임이 하트를 또 소모하지 않는다. 게스트 스냅샷 epoch 변화 시 lastFellSent 초기화.
 *   - 엔진 v20 리스폰 안전장치(안전 발판 강제 스폰·crumble 복구·respawnProtect 0.8s·prune 보존)와 함께 동작.
 *  v19 (자동매칭 · 상호 동의 다시하기 · 2인 협동 1.25× 점수 · 2인 검수):
 *   - ⚡ 빠른 매칭(자동매칭): 전역 대기열 채널(mj-matchmaking-v1) Presence 로 코드 없이 호스트-게스트 자동 연결
 *     (검색 중 id가 가장 작은 사람만 호스트 → invite 브로드캐스트 + presence → 상대가 방 코드로 입장). 매칭 취소·재시도 포함.
 *   - 상호 동의 다시하기: 한쪽만 누르면 투표만 하고 대기(1/2), 상대에 “다시하기 요청” 강조 → 둘 다 누르면
 *     호스트가 새 seed 로 리셋하고 양쪽이 동시에 같은 맵·하트 3·점수 0으로 재시작.
 *   - 2인 협동 1.25× 점수(HUD “2인 1.25×” 배지) · 게스트 체크포인트/발판 동기화 수정(공중 부양 버그) · 상태 ep 검사.
 *  v18 (오리지널 스킨 · 새 로비 · 월간 시즌 랭킹):
 *   - 오리지널 카툰 원숭이 스킨 10종(탐험가·해적 캡틴·개구리 우비·요리사·닌자·마법사·우주비행사·기사·산타·황금 왕관) × P1/P2 256×256 스프라이트,
 *     최고 거리 점수(mj_best_score_v17) 기준 해금 · 게임 중 해금 토스트 · 온라인 2인 스킨 동기화
 *   - 로비 전면 개편: 타이틀 · 월간 시즌 배지(D-xx) · 내 최고 기록 · 스킨 라이브 프리뷰 캔버스 · 스킨 선택 모달
 *   - KST 한 달 단위 시즌 랭킹 보드(전체/1인/2인 협동 필터 · 메달 · 스킨 아이콘 · 내 기록 하이라이트 · Supabase 연동,
 *     테이블이 없을 때도 로컬 기록으로 graceful 동작)
 *  v16: 도트(픽셀) 렌더링 · 홀드 점프(완만한 사선 상승 → 사선 아치 낙하) · 턴 교대 · "어이!" · 온라인 동기화
 *  v16 (더 심플하고 재미있고 더 길게):
 *   - 25,200px 대장정 Stage 1 — 사라지는 발판(crumble: 금 간 낡은 나무판자, 0.95초 뒤 부서짐 → 2.8초 뒤 반투명 재생),
 *     점프 버섯(mushroom: 통통 튀는 주황/빨강 갓, 찌그러졌다 펴지는 애니메이션 + playMushroomBounce),
 *     윗길(하이리스크 바나나 루트) vs 아랫길(안정 루트) 분기 4곳
 *   - HUD 다이어트: 스테이지 번호 · 🍌 바나나 · ⏱ 시간 · ❤️ 하트 3개만 단정하게 (고무줄 미니 바 제거)
 *  v15: 하트 3개 생명력 — 상단 HUD에 실시간으로 비워지는 하트 게이지 3칸 · 바나나 회복 반짝임 ·
 *       하트 1개 미만 위험 맥박 · 시간 가속 감소 · 게임 오버 화면(💔 생명력이 다했어요! + 진행도·바나나·시간 + 🔁 다시 도전 / 🏠 로비로)
 *  v11: 상단 가이드 토스트 제거 · 무빙 발판 공중 레일/방향 화살표 제거
 *  v12: 코드 도형 대신 고퀄 2D 카툰 원숭이 일러스트 스프라이트(assets/monkey_p1.png·monkey_p2.png)로 교체 +
 *       상태별(idle/rise/fall/hang/squash) 모션 연출 · 스프라이트 손 비율에 맞춘 밧줄 연결
 *  v13: 체크포인트 깃발·안내 그래픽·토스트 숨김(도달/부활 설정은 그대로 조용히 저장) · STAGE n CLEAR! 배너
 *  v14: Stage 1~5를 하나의 심리스 Stage 1('빛깔 정글 대장정')로 통합 — X 진행률에 따라
 *       가을(autumn)·황혼(dusk)·청록(mist)·밤(night)·황금(golden) 배경 테마가 경계 부근에서 끊김 없이 크로스페이드(색상 보간) ·
 *       고저차 큰 맵에 맞춘 지면 기준 부드러운 cam.y 추적(공중 점프 출렁임 0) ·
 *       결과 화면 '🔁 다시 도전 / 🏠 로비로' 정리
 * ========================================================================= */
(function () {
  'use strict';

  /* ======================================================================
   *  v71 (#30422 · #30427): 📢 비공개 테스트 공지사항 팝업 설정 — 코드 상단 2줄
   *   · 정식 출시 시: 아래 TEST_NOTICE_ENABLED = false 한 줄만 바꾸면 공지 팝업·다시보기 버튼이 모두 꺼진다
   *   · 출시일이 바뀌면 LAUNCH_DATE_TEXT 만 바꾸면 된다 (팝업·훅·테스트가 모두 이 값을 사용)
   * ==================================================================== */
  var TEST_NOTICE_ENABLED = true;
  var LAUNCH_DATE_TEXT = '2027년 1월 중순 예정';

  var CFG = MJ.CFG;
  var STAGES = MJ.STAGES;
  function curLevel() { return (world && world.level) ? world.level : STAGES[0]; }
  var SB_URL = 'https://rettmzrijjietdugtjmf.supabase.co';
  var SB_KEY = 'sb_publishable_n5ut68CDrErDFgV-VaWGEA_3JWt_81V';
  var FONT = "'Jua', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', system-ui, sans-serif";

  function $(id) { return document.getElementById(id); }

  /* ======================================================================
   *  v62 (#28726): 공통 아이콘 헬퍼 — 3D PNG 17종 + 두꺼운 갈색 외곽선 카툰 인라인 SVG 세트
   *   · MJ_ICO(name, size) / v62Icon(name, size) → 3D PNG(있으면) 또는 카툰 SVG
   *   · v62Fix(html) → 남은 OS 이모티콘을 같은 톤의 아이콘으로 치환 + 스페셜 스킨명 .sp-rare-name 강조
   * ==================================================================== */
  var MJ62_VER = '20270102v83';
  var MJ3D_UI = { banana: 'ico_banana', ticket: 'ico_ticket', crown: 'ico_crown', lock: 'ico_lock', rank: 'ico_rank', skin: 'ico_skin', mission: 'ico_mission', shop: 'ico_shop', roulette: 'ico_roulette', invite: 'ico_invite', solo_monkey: 'ico_solo_monkey', quick_bolt: 'ico_quick_bolt', create_room: 'ico_create_room', banana_jackpot: 'ico_banana_jackpot', spin_btn: 'ico_spin_btn', ad_tv: 'ico_ad_tv', nick_ticket: 'ico_nick_ticket' };
  var MJ_BR = '#6b3a12';
  function _mjSvg(body) { return '<g fill="none" stroke="' + MJ_BR + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>'; }
  var MJ62_SVG = {
    star: _mjSvg('<path d="M12 2.8l2.2 6 6.4.9-4.7 4.4 1.3 6.3L12 17.4l-5.2 3 1.3-6.3-4.7-4.4 6.4-.9z" fill="#ffe066"/><path d="M19.4 3.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z" fill="#fff3b0" stroke-width="1.1"/>'),
    palette: _mjSvg('<path d="M12 3.2c5 0 8.8 3.3 8.8 7.3 0 2.7-2 4.3-3.8 4.3h-1.5c-1 0-1.6.7-1.2 1.6.4 1 0 2.2-1.6 2.2-4.6 0-8.6-3.5-8.6-7.8C4.1 6.4 7.6 3.2 12 3.2z" fill="#f6c98a"/><circle cx="8.3" cy="9.2" r="1.5" fill="#e2504c" stroke="none"/><circle cx="12.2" cy="6.8" r="1.5" fill="#ffd23f" stroke="none"/><circle cx="16" cy="9.2" r="1.5" fill="#5fa8e8" stroke="none"/><circle cx="8" cy="13.4" r="1.4" fill="#5fc47a" stroke="none"/>'),
    male: _mjSvg('<circle cx="10.2" cy="13.8" r="5.4" fill="#7fc8ff"/><path d="M14.4 9.6L20 4M15.2 4H20v4.8" stroke-width="2.2"/>'),
    female: _mjSvg('<circle cx="12" cy="8.8" r="5.4" fill="#ffb3d1"/><path d="M12 14.2v6.6M8.8 17.4h6.4" stroke-width="2.2"/>'),
    couple: _mjSvg('<circle cx="8.4" cy="9.4" r="3.6" fill="#7fc8ff"/><circle cx="15.6" cy="9.4" r="3.6" fill="#ffb3d1"/><path d="M12 13.2c-1-1.7-3.6-1.4-3.6.6 0 1.8 2.3 3.3 3.6 4.4 1.3-1.1 3.6-2.6 3.6-4.4 0-2-2.6-2.3-3.6-.6z" fill="#ff5a7a"/>'),
    gender_both: _mjSvg('<circle cx="12" cy="14" r="4.4" fill="#ffd9a0"/><path d="M12 9.6V4.2M9.7 6.4L12 4.1l2.3 2.3M8.6 19.4h6.8M12 18.4v4" stroke-width="2"/>'),
    gamepad: _mjSvg('<path d="M7.4 8h9.2c2.5 0 4 1.9 4.4 4.8.4 3.3-.6 5.7-2.3 5.7-1.4 0-2.1-1.3-2.9-2.5H8.2c-.8 1.2-1.5 2.5-2.9 2.5-1.7 0-2.7-2.4-2.3-5.7C3.4 9.9 4.9 8 7.4 8z" fill="#c9c2f0"/><path d="M6.8 11.4h3M8.3 9.9v3" stroke-width="2"/><circle cx="15.4" cy="10.9" r="1.25" fill="#ff6b6b" stroke="none"/><circle cx="17.2" cy="12.8" r="1.25" fill="#ffd23f" stroke="none"/>'),
    flag: _mjSvg('<path d="M6 21V3.6" stroke-width="2.3"/><path d="M6 4.4h12.6l-2.1 4 2.1 4H6z" fill="#fff8e7"/><path d="M8 6.4h2.4V8.8H8zM12.8 6.4h2.4V8.8h-2.4zM10.4 8.8h2.4v2.4h-2.4zM15.2 8.8h2.2v2.4h-2.2z" fill="#4a2c14" stroke="none"/>'),
    trophy: _mjSvg('<path d="M7.2 4.2h9.6v3.4c0 2.8-2 5-4.8 5s-4.8-2.2-4.8-5z" fill="#ffd23f"/><path d="M7.2 5.8H4.2c0 2.5 1.4 4 3.3 4.2M16.8 5.8h3c0 2.5-1.4 4-3.3 4.2"/><path d="M12 12.6v3.4M8.2 19.6c0-2.1 1.5-3.6 3.8-3.6s3.8 1.5 3.8 3.6z" fill="#ffb347"/><rect x="7.2" y="19.2" width="9.6" height="2.6" rx="1" fill="#c8891a"/>'),
    medal_gold: _mjSvg('<path d="M8.4 2.8L10.8 8 8.4 10.2 5.4 4.4z" fill="#e2504c"/><path d="M15.6 2.8L13.2 8l2.4 2.2 3-5.8z" fill="#e2504c"/><circle cx="12" cy="15" r="6.2" fill="#ffd23f"/><circle cx="12" cy="15" r="4.1" stroke-opacity=".45"/><path d="M12 12l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#fff6c8" stroke="none"/>'),
    medal_silver: _mjSvg('<path d="M8.4 2.8L10.8 8 8.4 10.2 5.4 4.4z" fill="#7f9bc4"/><path d="M15.6 2.8L13.2 8l2.4 2.2 3-5.8z" fill="#7f9bc4"/><circle cx="12" cy="15" r="6.2" fill="#dbe4ee"/><circle cx="12" cy="15" r="4.1" stroke-opacity=".45"/><path d="M12 12l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#ffffff" stroke="none"/>'),
    medal_bronze: _mjSvg('<path d="M8.4 2.8L10.8 8 8.4 10.2 5.4 4.4z" fill="#c46a3a"/><path d="M15.6 2.8L13.2 8l2.4 2.2 3-5.8z" fill="#c46a3a"/><circle cx="12" cy="15" r="6.2" fill="#e59a5a"/><circle cx="12" cy="15" r="4.1" stroke-opacity=".45"/><path d="M12 12l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#ffeed6" stroke="none"/>'),
    chart: _mjSvg('<rect x="4" y="12" width="3.8" height="8" rx="1" fill="#7fd3ff"/><rect x="10.1" y="7.4" width="3.8" height="12.6" rx="1" fill="#ffd23f"/><rect x="16.2" y="4" width="3.8" height="16" rx="1" fill="#ff9a6b"/><path d="M3 20.4h18" stroke-width="2"/>'),
    link: _mjSvg('<path d="M10.4 13.6a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1 1" stroke-width="2.2"/><path d="M13.6 10.4a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1-1" stroke-width="2.2"/>'),
    clipboard: _mjSvg('<rect x="5" y="4.4" width="14" height="17" rx="2.4" fill="#ffe2b0"/><rect x="8.4" y="2.6" width="7.2" height="3.6" rx="1.2" fill="#c8891a"/><path d="M8.6 11h6.8M8.6 14.2h6.8M8.6 17.4h4.4" stroke-width="1.8"/>'),
    share: _mjSvg('<path d="M12 13.6V3.4M8.2 6.8L12 3l3.8 3.8" stroke-width="2.2"/><path d="M5 12.4v6.8c0 .9.7 1.6 1.6 1.6h10.8c.9 0 1.6-.7 1.6-1.6v-6.8" stroke-width="2.2"/>'),
    gift: _mjSvg('<rect x="4" y="9.6" width="16" height="11.4" rx="2" fill="#ff8f8f"/><rect x="3" y="6.4" width="18" height="4.2" rx="1.4" fill="#ffd23f"/><path d="M12 6.4v14.6M12 6.4c-1.2-3-4.6-3.4-4.6-1.2 0 1.4 2.2 1.6 4.6 1.2zM12 6.4c1.2-3 4.6-3.4 4.6-1.2 0 1.4-2.2 1.6-4.6 1.2z" fill="#ffe680"/>'),
    tv: _mjSvg('<rect x="3.4" y="6.8" width="17.2" height="12.8" rx="2.6" fill="#63b9f2"/><path d="M8.4 3.4L12 6.8l3.6-3.4" stroke-width="2"/><path d="M10.2 10.4l4.7 2.8-4.7 2.8z" fill="#fff6d0"/>'),
    speaker: _mjSvg('<path d="M4 9.4h3.6L12 5.4v13.2l-4.4-4H4z" fill="#ffd23f"/><path d="M15.4 9.2a4.2 4.2 0 0 1 0 5.6M18 6.8a7.6 7.6 0 0 1 0 10.4" stroke-width="2"/>'),
    mute: _mjSvg('<path d="M4 9.4h3.6L12 5.4v13.2l-4.4-4H4z" fill="#ffd23f"/><path d="M15.4 9.6l4.6 4.8M20 9.6l-4.6 4.8" stroke-width="2"/>'),
    music: _mjSvg('<path d="M9 17.4V5.6l9-2v11.8" stroke-width="2"/><ellipse cx="6.8" cy="17.6" rx="3" ry="2.4" fill="#ff8f8f"/><ellipse cx="15.8" cy="15.6" rx="3" ry="2.4" fill="#ffd23f"/>'),
    bell: _mjSvg('<path d="M12 3.4c3.4 0 5.4 2.6 5.4 6v3.6l2 3H4.6l2-3V9.4c0-3.4 2-6 5.4-6z" fill="#ffd23f"/><path d="M9.8 18.6a2.4 2.4 0 0 0 4.4 0" stroke-width="2"/>'),
    heart: _mjSvg('<path d="M12 20.4C10.2 19 3.4 14.4 3.4 9.2 3.4 6.4 5.6 4.4 8.2 4.4c1.6 0 3 .8 3.8 2.2.8-1.4 2.2-2.2 3.8-2.2 2.6 0 4.8 2 4.8 4.8 0 5.2-6.8 9.8-8.6 11.2z" fill="#ff5a7a"/>'),
    heart_broken: _mjSvg('<path d="M12 20.4C10.2 19 3.4 14.4 3.4 9.2 3.4 6.4 5.6 4.4 8.2 4.4c1.6 0 3 .8 3.8 2.2.8-1.4 2.2-2.2 3.8-2.2 2.6 0 4.8 2 4.8 4.8 0 5.2-6.8 9.8-8.6 11.2z" fill="#c77a92"/><path d="M12.4 5.2l-2 3.6 3.2 2.2-2.6 2.8 2 2.2" stroke-width="1.8"/>'),
    check: _mjSvg('<circle cx="12" cy="12" r="9.2" fill="#4fd08a"/><path d="M7.6 12.4l3 3 5.8-6.4" stroke="#06401f" stroke-width="2.6"/>'),
    close: _mjSvg('<path d="M6.4 6.4l11.2 11.2M17.6 6.4L6.4 17.6" stroke-width="2.8"/>'),
    cross: _mjSvg('<circle cx="12" cy="12" r="9.2" fill="#ff6b6b"/><path d="M8 8l8 8M16 8l-8 8" stroke="#5a0c0c" stroke-width="2.6"/>'),
    pencil: _mjSvg('<path d="M4 20l1-4.2L16.4 4.4a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.2 19z" fill="#ffd23f"/><path d="M14.8 6l3.2 3.2M5 15.8L8.2 19"/>'),
    shield: _mjSvg('<path d="M12 3l7.4 2.8v5.6c0 4.6-3.2 8-7.4 9.6-4.2-1.6-7.4-5-7.4-9.6V5.8z" fill="#8fc7ff"/><path d="M12 8.4l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#eaf6ff" stroke="none"/>'),
    flame: _mjSvg('<path d="M12 2.6c.6 3.2 3.4 4.4 4.4 7 1.2 3 .2 6.8-2.2 8.6.4-1.8-.2-3.2-1.2-4.2-.4 2.2-1.6 3-2.6 4-2-1.2-4-3.2-4-6.2 0-3.4 3-5.4 5.6-9.2z" fill="#ff7a2f"/><path d="M12 13c.4 1.4 1.8 1.8 1.8 3.4 0 1.6-1 2.6-1.8 3.2-.8-.6-1.8-1.6-1.8-3.2 0-1.6 1.4-2 1.8-3.4z" fill="#ffe066" stroke="none"/>'),
    house: _mjSvg('<path d="M3.4 11.4L12 3.6l8.6 7.8" stroke-width="2.2"/><path d="M5.6 10v9.6c0 .6.4 1 1 1h10.8c.6 0 1-.4 1-1V10" fill="#ffd9a0"/><rect x="10.2" y="14" width="3.6" height="6.6" rx=".8" fill="#b06a2c"/>'),
    retry: _mjSvg('<path d="M19 12a7 7 0 1 1-2.4-5.3" stroke-width="2.4"/><path d="M19.4 3.8v4.4H15" stroke-width="2.4"/>'),
    boom: _mjSvg('<path d="M12 2.6l2 2.9 3.7-.8.3 3.5 3.4 1.7-2 2.8 1.6 3.3-3.5.9-1.2 3.4-3.3-1.5-3 2.3-1.9-2.9-3.7.6-.2-3.4-3-2 2.3-2.6-1.1-3.5 3.5-.5 1.6-3.3 3.1 1.9z" fill="#ff8a3c"/><path d="M12 7.6l1.4 2.5 2.7.6-2 2 .4 2.8-2.5-1.3-2.5 1.3.4-2.8-2-2 2.7-.6z" fill="#ffe066" stroke="none"/>'),
    flask: _mjSvg('<path d="M9 3.4h6M10.4 3.4v5L5.4 17.6c-.8 1.6.2 3 2 3h9.2c1.8 0 2.8-1.4 2-3l-5-9.2v-5" stroke-width="2"/><path d="M7.6 15.4h8.8" stroke-width="2"/><circle cx="10.4" cy="18" r="1.1" fill="#4fd08a" stroke="none"/><circle cx="13.6" cy="18.8" r=".9" fill="#7fd3ff" stroke="none"/>'),
    handshake: _mjSvg('<path d="M3 11.6l3.6-3.4 3.8 3.2c.8.7.8 1.9 0 2.6l-2 1.8c-.8.7-2 .7-2.8 0L3 13.4z" fill="#ffcf9a"/><path d="M21 11.6l-3.6-3.4-3.8 3.2c-.8.7-.8 1.9 0 2.6l2 1.8c.8.7 2 .7 2.8 0l2.6-2.4z" fill="#ffcf9a"/><path d="M9.6 12.6l2.4-2 2.4 2" stroke-width="1.6"/>'),
    planet: _mjSvg('<circle cx="12" cy="12" r="5.8" fill="#b08cff"/><ellipse cx="12" cy="12" rx="10.2" ry="3.2" stroke="#ffd23f" stroke-width="2"/>'),
    rocket: _mjSvg('<path d="M12 2.6c3.6 2 5.4 5.4 5.4 9.4l-2.4 3.4H9l-2.4-3.4c0-4 1.8-7.4 5.4-9.4z" fill="#ffe9e0"/><circle cx="12" cy="9.6" r="1.8" fill="#7fc8ff"/><path d="M6.6 13.4L4 16.4l3.6-.6M17.4 13.4L20 16.4l-3.6-.6M10 17.4c0 2 1 3.4 2 4.4 1-1 2-2.4 2-4.4" fill="#ff9a6b"/>'),
    moon: _mjSvg('<path d="M15.6 3.4a8.6 8.6 0 1 0 5 14.8 7 7 0 0 1-5-14.8z" fill="#ffe680"/>'),
    leaf: _mjSvg('<path d="M20 4C10 4 4.6 8.6 4.6 15.4c0 1.6.4 3 1 4.2 5.6-.4 14.4-3.2 14.4-15.6z" fill="#7fd67f"/><path d="M5.6 19.6c3.4-4.4 6.6-7 11-9.4" stroke-width="1.6"/>'),
    volcano: _mjSvg('<path d="M2.6 20.4l6.2-11h6.4l6.2 11z" fill="#9a7c68"/><path d="M8.8 9.4c1-1.6 2-1.4 3.2-2.6 1.2 1.2 2.2 1 3.2 2.6" fill="#ff7a2f"/><path d="M10 5.6c.6-.8 1.2-1 1.4-2M14 5.6c-.4-.8-.8-1-1-1.8" stroke="#ff5a2a" stroke-width="1.6"/>'),
    snow: _mjSvg('<path d="M12 2.6v18.8M3.8 7.4l16.4 9.2M20.2 7.4L3.8 16.6" stroke="#3b8fd0" stroke-width="2.2"/><path d="M9.4 4.4L12 6.4l2.6-2M9.4 19.6l2.6-2 2.6 2" stroke="#3b8fd0" stroke-width="2"/>'),
    maple: _mjSvg('<path d="M12 2.8l1.6 3.4 3.4-1.2-1 3.6 3.8.6-2.8 2.8 2 2.6-3.6.2.6 3.8-4-2-4 2 .6-3.8-3.6-.2 2-2.6L4.2 9.2l3.8-.6-1-3.6 3.4 1.2z" fill="#ff8f4d"/><path d="M12 11v9" stroke-width="1.6"/>'),
    flower: _mjSvg('<circle cx="12" cy="5.6" r="3.2" fill="#ffb3d1"/><circle cx="17.8" cy="9.8" r="3.2" fill="#ffb3d1"/><circle cx="15.6" cy="16.6" r="3.2" fill="#ffb3d1"/><circle cx="8.4" cy="16.6" r="3.2" fill="#ffb3d1"/><circle cx="6.2" cy="9.8" r="3.2" fill="#ffb3d1"/><circle cx="12" cy="11.8" r="2.6" fill="#ffd23f"/>'),
    globe: _mjSvg('<circle cx="12" cy="12" r="9" fill="#8fd3ff"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.4 12h17.2M5.4 7.4h13.2M5.4 16.6h13.2" stroke-width="1.4"/>'),
    alert: _mjSvg('<path d="M12 3.2L21.6 20H2.4z" fill="#ffd23f"/><path d="M12 9v4.6M12 16.6v.2" stroke-width="2.4"/>'),
    hourglass: _mjSvg('<path d="M6 3.4h12M6 20.6h12M7.4 3.4c0 4.6 3.4 5.8 4.6 8.6 1.2-2.8 4.6-4 4.6-8.6M7.4 20.6c0-4.6 3.4-5.8 4.6-8.6 1.2 2.8 4.6 4 4.6 8.6" stroke-width="2"/><path d="M9.4 18.4h5.2c-.4-1.8-1.8-2.6-2.6-3.4-.8.8-2.2 1.6-2.6 3.4z" fill="#ffd23f"/>'),
    key: _mjSvg('<circle cx="8" cy="8" r="4.4" fill="#ffd23f"/><circle cx="8" cy="8" r="1.6" fill="#fff6d0"/><path d="M11 11l8.6 8.6M16 15.6l2.2-2.2M18.2 17.8l2-2" stroke-width="2.4"/>'),
    party: _mjSvg('<path d="M3.4 20.6L9 9l6 6z" fill="#ffd23f"/><path d="M10.6 5.4l1-2M14.6 6.6l1.8-1.8M8.6 3.6l.4-2.2M16.8 10l2.2-.6M15.4 3.4l1.6-.6" stroke-width="1.8"/>'),
    drop: _mjSvg('<path d="M12 3.2c3 4.2 5.8 7.2 5.8 11a5.8 5.8 0 0 1-11.6 0c0-3.8 2.8-6.8 5.8-11z" fill="#7fd3ff"/><path d="M9.4 14.6c0 1.6 1 2.8 2.4 3" stroke="#ffffff" stroke-width="1.6"/>'),
    hand: _mjSvg('<path d="M8 12V5.4a1.6 1.6 0 0 1 3.2 0V10m0-5.6a1.6 1.6 0 0 1 3.2 0V10m0-4.6a1.6 1.6 0 0 1 3.2 0V14c0 3.8-2.4 6.6-6 6.6s-6.2-2.4-6.2-6.2v-2.2c0-1 .6-1.6 1.4-1.6.8 0 1.4.6 1.4 1.6" fill="#ffd9a0"/>'),
    rope: _mjSvg('<path d="M4 8c2-3 5-3 8 0s6 3 8 0M4 16c2-3 5-3 8 0s6 3 8 0M12 8v8" stroke="#c8891a" stroke-width="2.8"/>'),
    ogre: _mjSvg('<circle cx="12" cy="13" r="7.4" fill="#8e6bd6"/><path d="M7 7l-1.6-3 3.6 1.6M17 7l1.6-3-3.6 1.6M9 12.6h1.6M13.4 12.6H15M9.4 16c1.6 1.2 3.6 1.2 5.2 0" stroke-width="1.8"/>'),
    mushroom: _mjSvg('<path d="M4 12.4c0-4.6 3.6-7.6 8-7.6s8 3 8 7.6z" fill="#ff6b6b"/><path d="M8.6 12.4v4.4c0 1.8 1.4 3.2 3.4 3.2s3.4-1.4 3.4-3.2v-4.4z" fill="#fff1d6"/><circle cx="9" cy="9" r="1.3" fill="#fff1d6" stroke="none"/><circle cx="14.6" cy="8.4" r="1.6" fill="#fff1d6" stroke="none"/>'),
    log: _mjSvg('<rect x="3" y="9" width="18" height="9" rx="4" fill="#c8894a"/><ellipse cx="19" cy="13.5" rx="2.6" ry="4.5" fill="#f0c98a"/><path d="M8 11.6l4 4M12.4 11.2l-4 4.6" stroke-width="1.6"/>'),
    rock: _mjSvg('<path d="M4.6 18.4l2.6-8.6 5.4-3.6 5.4 2.4 1.8 9.8z" fill="#b8b0a4"/><path d="M9 12l3 1.4 3-2.4" stroke-width="1.6"/>'),
    dish: _mjSvg('<path d="M4 13a8 8 0 0 1 8-8" stroke-width="2.2"/><path d="M5.6 17.4l8.6-8.6" stroke-width="2.4"/><circle cx="15.6" cy="7.4" r="2.2" fill="#ffd23f"/><path d="M12 20.4h8" stroke-width="2.2"/>'),
    sun: _mjSvg('<circle cx="12" cy="12" r="4.6" fill="#ffd23f"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M18.6 5.4l-1.8 1.8M7.2 16.8l-1.8 1.8" stroke-width="2"/>'),
    stopwatch: _mjSvg('<circle cx="12" cy="13.4" r="7" fill="#ffe9c0"/><path d="M12 9.6v3.8l2.6 1.6M9.6 3.4h4.8M12 3.4v3M18.6 7.4l1.6-1.6" stroke-width="2"/>'),
    bolt: _mjSvg('<path d="M13.4 2.4L4.6 13.6h5.8L9.6 21.6l9-11.6h-6z" fill="#ffd23f"/>'),
    dot_red: _mjSvg('<circle cx="12" cy="12" r="6.4" fill="#ff4d4d"/><circle cx="10" cy="10" r="2" fill="#ffb3b3" stroke="none"/>'),
    dot_blue: _mjSvg('<circle cx="12" cy="12" r="6.4" fill="#4d8dff"/><circle cx="10" cy="10" r="2" fill="#b3d0ff" stroke="none"/>')
  };
  function v62Icon(name, size) {
    if (!name) return '';
    if (MJ3D_UI[name]) {
      var st = size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '';
      return '<img class="mj3d-ico mj3d-' + name + '" src="assets/ui/' + MJ3D_UI[name] + '.png?v=' + MJ62_VER + '"' + st + ' alt="" draggable="false" aria-hidden="true">';
    }
    var def = MJ62_SVG[name];
    if (!def) return '';
    var wh = size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '';
    return '<svg class="mj-svg-ico mj-svg-' + name + '" viewBox="0 0 24 24"' + wh + ' aria-hidden="true" focusable="false">' + def + '</svg>';
  }
  function MJ_ICO(name, size) { return v62Icon(name, size); }
  /* 정적 HTML의 <i class="mj-i" data-mjico="name" data-mjico-size="N"> 자리표시자를 아이콘으로 채운다 */
  function hydrateStaticIcons(root) {
    var els = (root || document).querySelectorAll('[data-mjico]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var nm = el.getAttribute('data-mjico');
      var sz = parseInt(el.getAttribute('data-mjico-size') || '0', 10) || 0;
      el.innerHTML = v62Icon(nm, sz);
    }
  }
  if (typeof window !== 'undefined') { window.MJ_ICO = MJ_ICO; window.v62Icon = v62Icon; window.v62Hydrate = hydrateStaticIcons; }

  /* 이모티콘 → 아이콘 이름 매핑 (긴 시퀀스 우선) */
  var MJ62_EMO = [
    ['🎟️', 'ticket'], ['🎟', 'ticket'], ['🎫', 'ticket'], ['🍌', 'banana'], ['👑', 'crown'], ['🔒', 'lock'], ['🔓', 'lock'],
    ['🎨', 'skin'], ['🎁', 'gift'], ['📺', 'ad_tv'], ['✏️', 'nick_ticket'], ['✏', 'nick_ticket'], ['🏆', 'rank'], ['🥇', 'medal_gold'], ['🥈', 'medal_silver'], ['🥉', 'medal_bronze'],
    ['🎯', 'mission'], ['🎰', 'roulette'], ['🐒', 'solo_monkey'], ['🐵', 'solo_monkey'], ['⚡', 'bolt'], ['🎮', 'gamepad'], ['🏁', 'flag'], ['🏠', 'house'], ['🔁', 'retry'],
    ['✨', 'star'], ['💫', 'star'], ['🌟', 'star'], ['🎉', 'party'], ['🤝', 'handshake'], ['❤️', 'heart'], ['❤', 'heart'], ['💔', 'heart_broken'], ['🔥', 'flame'], ['💥', 'boom'],
    ['♂', 'male'], ['♀', 'female'], ['💑', 'couple'], ['⚥', 'gender_both'], ['✔️', 'check'], ['✓', 'check'], ['✅', 'check'], ['❌', 'cross'], ['✕', 'close'], ['✖', 'close'],
    ['📊', 'chart'], ['🔗', 'link'], ['📋', 'clipboard'], ['📤', 'share'], ['🔊', 'speaker'], ['🔔', 'bell'], ['🎵', 'music'], ['🧪', 'flask'], ['📡', 'dish'],
    ['⏱️', 'stopwatch'], ['⏱', 'stopwatch'], ['⏳', 'hourglass'], ['🔑', 'key'], ['🪢', 'rope'], ['🙋', 'hand'], ['💦', 'drop'], ['💧', 'drop'], ['⚠️', 'alert'], ['⚠', 'alert'],
    ['🌿', 'leaf'], ['🌋', 'volcano'], ['❄️', 'snow'], ['❄', 'snow'], ['🍁', 'maple'], ['🌸', 'flower'], ['🌙', 'moon'], ['🌍', 'globe'], ['🌐', 'globe'], ['🌴', 'leaf'],
    ['🍄', 'mushroom'], ['🪵', 'log'], ['🪨', 'rock'], ['👹', 'ogre'], ['☀️', 'sun'], ['☀', 'sun'], ['🦸', 'star'], ['🚀', 'rocket'], ['🪐', 'planet'], ['🔴', 'dot_red'], ['🔵', 'dot_blue']
  ];
  var MJ62_EMO_RE = (function () {
    var parts = [];
    for (var i = 0; i < MJ62_EMO.length; i++) parts.push(MJ62_EMO[i][0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp('(' + parts.join('|') + '|[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}\\u{200D}])', 'gu');
  })();
  var MJ62_EMO_MAP = {}; (function () { for (var i = 0; i < MJ62_EMO.length; i++) MJ62_EMO_MAP[MJ62_EMO[i][0]] = MJ62_EMO[i][1]; })();
  function stripEmoji(s) {
    return String(s == null ? '' : s).replace(MJ62_EMO_RE, function (m) { return ''; }).replace(/\s{2,}/g, ' ').trim();
  }
  function _mjEmoReplace(seg) {
    return seg.replace(MJ62_EMO_RE, function (m) {
      var nm = MJ62_EMO_MAP[m];
      return nm ? v62Icon(nm) : '';
    });
  }
  /* 텍스트 세그먼트에만 이모티콘 치환 + 스페셜 스킨명(.sp-rare-name) 강조 적용 — 태그/속성은 건드리지 않는다 */
  function v62Fix(html, opts) {
    if (html == null) return '';
    var s = String(html);
    if (!s) return s;
    var dark = !!(opts && opts.dark);   /* v63: 딥퍼플 명패(어두운 배경) 위에서는 밝은 연보라~화이트 .sp-rare-name.on-dark */
    var rare = (typeof MJ !== 'undefined' && MJ.SPECIAL_SKINS) ? MJ.SPECIAL_SKINS : [];
    var names = [];
    for (var ri = 0; ri < rare.length; ri++) {
      var rsp = rare[ri];
      if (!rsp) continue;
      if (rsp.name) names.push(rsp.name);
      if (rsp.setShort) names.push(rsp.setShort);   /* v64: '우주비행사 Set' 등 짧은 Set 표기 */
      if (rsp.displayNames) { if (rsp.displayNames.m) names.push(rsp.displayNames.m); if (rsp.displayNames.f) names.push(rsp.displayNames.f); }   /* v64: '○○(남)' / '○○(여)' */
    }
    names.sort(function (a, b) { return b.length - a.length; });
    function fmtText(t) {
      var x = _mjEmoReplace(t);
      for (var ni = 0; ni < names.length; ni++) {
        var nm = names[ni];
        if (x.indexOf(nm) >= 0) x = x.split(nm).join('<span class="sp-rare-name' + (dark ? ' on-dark' : '') + '">' + nm + '</span>');
      }
      return x;
    }
    var out = '', i = 0, n = s.length;
    while (i < n) {
      var lt = s.indexOf('<', i);
      if (lt < 0) { out += fmtText(s.slice(i)); break; }
      if (lt > i) out += fmtText(s.slice(i, lt));
      var gt = s.indexOf('>', lt);
      if (gt < 0) { out += s.slice(lt); break; }
      out += s.slice(lt, gt + 1);
      i = gt + 1;
    }
    return out;
  }
  function v62RareName(name) {
    var nm = String(name == null ? '' : name);
    var sk = (typeof MJ !== 'undefined' && MJ.specialSkinById) ? MJ.specialSkinById(nm) : null;
    return (sk && sk.isSpecial) ? '<span class="sp-rare-name">' + nm + '</span>' : nm;
  }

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
    // v9: '#rrggbb' 와 'rgb(r,g,b)' 둘 다 받는다 (이전엔 두 번 섞으면 rgb() 문자열을 hex로 잘못 읽어 NaN → 줄이 검게 나왔다)
    function hx(c) {
      if (c.charAt(0) === '#') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
      var m = c.match(/rgba?\(([^)]+)\)/);
      if (!m) return [0, 0, 0];
      var p = m[1].split(',');
      return [parseFloat(p[0]) || 0, parseFloat(p[1]) || 0, parseFloat(p[2]) || 0];
    }
    if (isNaN(t)) t = 0;
    t = clamp(t, 0, 1);
    var a = hx(c1), b = hx(c2);
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')';
  }

  /* ======================================================================
   *  DOM 레퍼런스
   * ==================================================================== */
  var canvas = $('game');
  var ctx = canvas.getContext('2d');
  var elLobby = $('lobby'), elWaiting = $('waiting'), elResult = $('result'), elHud = $('hud'), elGameOver = $('gameover');
  var elToasts = $('toasts');
  var elNick = $('nickname'), elJoinCode = $('join-code'), elLobbyMsg = $('lobby-msg');
  /* v61: 로비 닉네임 표시 칩 (편집 입력창 제거) */
  var elNickChip = $('nick-chip'), elNickChipText = $('nick-chip-text'), elNickChipEdit = $('nick-chip-edit');
  /* v66 (#29236): 로비 계정 레벨 칩 · 게임오버 계정 EXP 카드 */
  var elAccLvChip = $('acc-lv-chip'), elAccLvBadge = $('acc-lv-badge'), elAccLvFill = $('acc-lv-fill'), elAccLvText = $('acc-lv-text');
  var elGoAcc = $('go-acc-exp'), elGoAccLv = $('go-acc-lv'), elGoAccGain = $('go-acc-gain'), elGoAccUp = $('go-acc-up'),
      elGoAccFill = $('go-acc-fill'), elGoAccCur = $('go-acc-cur'), elGoAccNext = $('go-acc-next'), elGoAccNote = $('go-acc-note');
  var elRoomCode = $('room-code'), elInviteLink = $('invite-link'), elCopy = $('btn-copy');
  var elTime = $('hud-time'), elBananas = $('hud-bananas');
  // v17: 거리 점수 · 최고 기록 · 난이도 구간 HUD
  var elScore = $('hud-score'), elBest = $('hud-best'), elTier = $('hud-tier');
  var elRopeFill = $('hud-rope-fill');
  // v15: 상단 하트 3개 게이지
  var elHearts = $('hud-hearts');
  var heartEls = [], heartClips = [];
  // v8: 하단 홀드 게이지 바(#chargebar) 제거 — DOM이 없어도 오류 없이 동작하도록 참조하지 않는다
  var elBtnMute = $('btn-mute'), elBtnHelp = $('btn-help'), elHelpPop = $('help-pop');
  /* v18: 로비 · 스킨 선택 모달 · 시즌 랭킹 모달 */
  var elLobbyBest = $('lobby-best'), elSeasonBadge = $('season-badge'), elSeasonBadgeTxt = $('season-badge-txt');
  var elBtnSkins = $('btn-skins'), elBtnRanking = $('btn-ranking');
  var elSkinModal = $('skin-modal'), elSkinGrid = $('skin-grid'), elSkinModalBest = $('skin-modal-best');
  var elRankModal = $('rank-modal'), elRankList = $('rank-list'), elRankStatus = $('rank-status'),
      elRankMe = $('rank-me'), elRankSeason = $('rank-season');
  var elLobbyPreview = $('lobby-preview');
  /* v19: 자동매칭 · 상호 동의 다시하기 UI */
  var elHudMult = $('hud-mult');
  /* v31: 황금 바나나 피버 HUD 칩 · 로비 해금 진행 게이지 */
  var elHudFever = $('hud-fever'), elLobbyUnlockBar = $('lobby-unlock-bar');
  /* v37: 🧪 테스트 시작 모드 알약 (HUD 아래) */
  var elHudTest = $('hud-test');
  var elMatchmaking = $('matchmaking'), elMmMsg = $('mm-msg');
  var elWaitTitle = $('wait-title'), elWaitSub = $('wait-sub'), elBtnCancelWait = $('btn-cancel-wait');
  var elResultRematch = $('result-rematch'), elGoRematch = $('gameover-rematch');
  var elBtnQuick = $('btn-quick');
  /* v61 (#28714): 장착 스킨 태그 — 이모지 대신 실제 스킨 미니 원형 얼굴 캔버스 */
  var elLobbySkinFace = $('lobby-skin-face'), elLobbySkinName = $('lobby-skin-name'), elLobbySkinNext = $('lobby-skin-next');
  var LOBBY_FACE = { lastTs: 0, sig: '' };
  function paintLobbySkinFace() {
    if (!elLobbySkinFace) return;
    var sid = MJ.skinById(State.skinId).id;
    var gd = MJ.onlineGenderFor(State.spGender, 0);
    var ft = currentFaceTone();
    var img = rankCharImage(sid, State.furId, gd, ft);
    var cg = elLobbySkinFace.getContext('2d'); if (!cg) return;
    var imgReady = !!(img && img.complete !== false && (img.naturalWidth == null || img.naturalWidth > 0));
    var sig = sid + '|' + MJ.normFurId(State.furId) + '|' + gd + '|' + ft + '|' + (imgReady ? ((img.src || 'cv') + (img.naturalWidth || 0)) : 'none');
    if (LOBBY_FACE.sig === sig) return;
    LOBBY_FACE.sig = sig;
    cg.clearRect(0, 0, elLobbySkinFace.width, elLobbySkinFace.height);
    if (imgReady) {
      cg.imageSmoothingEnabled = true; try { cg.imageSmoothingQuality = 'high'; } catch (e) {}
      cg.drawImage(img, 0, 0, elLobbySkinFace.width, elLobbySkinFace.height);
    }
    if (sid === 'sp_rudolph') { cg.save(); cg.translate(elLobbySkinFace.width / 2, elLobbySkinFace.height / 2); drawRudolphNose(cg, gd, elLobbySkinFace.width, 0.21, false); cg.restore(); }
  }
  /* v30: 털 색 팔레트 바 (스킨 모달 안) · v34: 진행 칩·탭·성별 선택 */
  var elFurPalette = $('fur-palette'), elFurCurName = $('fur-current-name'), elFurProgress = $('fur-progress'), elFurPicker = $('fur-picker');
  var elSkinTabBasic = $('skin-tab-basic'), elSkinTabSpecial = $('skin-tab-special'), elSkinGenderRow = $('skin-gender-row'), elSkinModalSub = $('skin-modal-sub');
  var elGoRank = $('gameover-rank'), elBtnGoRank = $('btn-go-rank');

  /* ======================================================================
   *  사운드 (Web Audio API + "어이!" TTS 파일 + v42 인게임 BGM/볼륨 설정)
   * ==================================================================== */
  /* v70 (#29826): 🎵 로비 전용 BGM · 인게임 BGM 분리
   *  - 로비(기본) → assets/bgm_lobby.mp3 (64.7초 · 플루트+어쿠스틱 기타+피아노 · 앞 2.0s 페이드인 · 뒤 2.0s 페이드아웃)
   *  - 인게임 진입(1인 시작·2인 시작·재시작) → assets/bgm_main.mp3 (137.5초 · v42 확정곡 · 기존 파일 무변경)
   *  - 두 트랙은 각자 독립 상태(buffer·timer·sources·gain)를 갖고, 전환 시 이전 트랙은 예약 timer clearTimeout +
   *    모든 활성 소스 stop() + HTMLAudio pause() 로 반드시 정리한 뒤 0.5초 크로스페이드한다 → 두 트랙 동시 무한 재생 불가.
   *  - 볼륨 슬라이더(bgmVol)·음소거(bgmMuted)·M 키·v59 bgmEffective() <= 0 가드(디코드·소스 예약·폴백 자체 차단)는 두 트랙 공통. */
  function newBgmTrack(name, url) {
    return {
      name: name, url: url, buffer: null, loading: false, loaded: false, failed: false, started: false, playing: false,
      src: null, sources: [], timer: null, starts: [], startCount: 0, stopCount: 0, lastDur: 0, lastOverlap: 0, nextAt: 0,
      fallback: null, usingFallback: false, gain: null, fadeIn: 0, fadeInCount: 0, wasPlayingBg: false
    };
  }
  var BGM_TRACKS_V70 = {
    lobby: newBgmTrack('lobby', 'assets/bgm_lobby.mp3?v=20270102v83'),
    main: newBgmTrack('main', 'assets/bgm_main.mp3?v=20270102v83')
  };
  var Audio = {
    ctx: null,
    muted: false,             // v42 호환용 — 전체 음소거(allSilent) 상태와 동기화
    master: null,             // v42: 효과음(SFX) 버스 게인
    bgmGain: null,            // v42: 배경음(BGM) 버스 게인
    comp: null,
    /* v42: 사운드 설정 — 배경음·효과음 개별 볼륨(0..1)과 빠른 음소거, localStorage 저장 */
    bgmVol: 0.45,
    sfxVol: 0.85,
    bgmMuted: false,
    sfxMuted: false,
    BGM_OVERLAP: 2.0,         // v42: 루프 이음매 2.0초 겹침 (끝 2초 페이드아웃 ↔ 다음 트랙 처음 2초 페이드인)
    BGM_FADE: 0.5,            // v70: 트랙 전환 크로스페이드 0.5초
    BGM_LOBBY_URL: 'assets/bgm_lobby.mp3?v=20270102v83',
    BGM_URL: 'assets/bgm_main.mp3?v=20270102v83',
    bgmTracks: BGM_TRACKS_V70,
    bgmTrack: 'lobby',        // v70: 현재 선택된 트랙 ('lobby' | 'main')
    bgm: BGM_TRACKS_V70.lobby, // v70: 현재 트랙 별칭 (구 검수 코드 호환)
    appBg: false,              // v81: 앱이 백그라운드(최소화·다른 앱 전환) 상태 — 이때는 BGM·어이! 음성을 멈추고 새 재생/예약을 막는다
    lastEoiVia: '',
    lastEoiGender: 'm',
    lastEoiSrc: '',
    eoiCount: 0,
    uiDeniedCount: 0,             // v61 (#28624): UI 잠금/거부음 호출 횟수 (인게임 "어이!" eoiCount 와 분리)
    bananaCombo: 0,
    bananaLast: -99,
    init: function () {
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { this.startBgm(); return; }
        try {
          this.ctx = new AC();
          // v9: 마스터 → 컴프레서 → 출력 (음량 밸런스 유지 + 클리핑 방지)
          this.comp = this.ctx.createDynamicsCompressor();
          try {
            this.comp.threshold.value = -15; this.comp.knee.value = 16;
            this.comp.ratio.value = 4; this.comp.attack.value = 0.004; this.comp.release.value = 0.18;
          } catch (e) {}
          this.master = this.ctx.createGain();
          this.master.gain.value = this.sfxEffective();   // v42: 효과음 버스(기본 0.85)
          this.master.connect(this.comp);
          this.comp.connect(this.ctx.destination);
          this.bgmGain = this.ctx.createGain();           // v42: 배경음 버스(기본 0.45)
          this.bgmGain.gain.value = this.bgmEffective();
          this.bgmGain.connect(this.ctx.destination);
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} }
      this.bgm = this.bgmTracks[this.bgmTrack] || BGM_TRACKS_V70.lobby;
      this.startBgm();   // v42/v70: 첫 터치/클릭에서 현재 트랙(기본 로비) BGM 로드·재생을 시작한다
    },
    /* ── v42: 볼륨·음소거 헬퍼 ── */
    sfxEffective: function () { return this.sfxMuted ? 0 : Math.max(0, Math.min(1, this.sfxVol)); },
    bgmEffective: function () { return this.bgmMuted ? 0 : Math.max(0, Math.min(1, this.bgmVol)); },
    allSilent: function () { return this.sfxEffective() <= 0 && this.bgmEffective() <= 0; },
    /* v59 (#28087): 음소거 해제·볼륨 상향 뒤 배경음 재생을 보장한다(음소거 중엔 startBgm 이 아무것도 하지 않는다) */
    ensureBgm: function () { if (this.appBg) return; if (this.bgmEffective() > 0) { try { this.startBgm(); } catch (e) {} } },
    applyVolumes: function () {
      try {
        if (this.master) this.master.gain.value = this.sfxEffective();
        if (this.bgmGain) this.bgmGain.gain.value = this.bgmEffective();
        for (var k in this.bgmTracks) {
          if (!Object.prototype.hasOwnProperty.call(this.bgmTracks, k)) continue;
          var fb = this.bgmTracks[k].fallback;
          if (fb) fb.volume = this.bgmEffective();
        }
        if (eoiAudio) eoiAudio.volume = this.sfxEffective();
        if (eoiAudioF) eoiAudioF.volume = this.sfxEffective();
      } catch (e) {}
    },
    loadSoundSettings: function () {
      try {
        var bv = localStorage.getItem('mj_bgm_vol_v42'), sv = localStorage.getItem('mj_sfx_vol_v42');
        var bm = localStorage.getItem('mj_bgm_muted_v42'), sm = localStorage.getItem('mj_sfx_muted_v42');
        var oldMute = localStorage.getItem('mj_muted') === '1';
        this.bgmVol = (bv != null && isFinite(parseFloat(bv))) ? Math.max(0, Math.min(1, parseFloat(bv))) : 0.45;
        this.sfxVol = (sv != null && isFinite(parseFloat(sv))) ? Math.max(0, Math.min(1, parseFloat(sv))) : 0.85;
        this.bgmMuted = bm != null ? bm === '1' : oldMute;
        this.sfxMuted = sm != null ? sm === '1' : oldMute;
      } catch (e) {}
      this.muted = this.allSilent();
      this.applyVolumes();
    },
    saveSoundSettings: function () {
      try {
        localStorage.setItem('mj_bgm_vol_v42', String(Math.round(this.bgmVol * 100) / 100));
        localStorage.setItem('mj_sfx_vol_v42', String(Math.round(this.sfxVol * 100) / 100));
        localStorage.setItem('mj_bgm_muted_v42', this.bgmMuted ? '1' : '0');
        localStorage.setItem('mj_sfx_muted_v42', this.sfxMuted ? '1' : '0');
        localStorage.setItem('mj_muted', this.allSilent() ? '1' : '0');
      } catch (e) {}
      this.muted = this.allSilent();
    },
    /* ── v70: 트랙별 BGM 게인 노드 (bgmGain 버스 아래) ── */
    ensureBgmGain: function (tr) {
      if (!this.ctx || !tr) return null;
      if (!tr.gain) {
        try { tr.gain = this.ctx.createGain(); tr.gain.gain.value = 1; tr.gain.connect(this.bgmGain); } catch (e) { tr.gain = null; }
      }
      return tr.gain;
    },
    /* ── v81: 앱 백그라운드(최소화·다른 앱) 전환 시 오디오 중지 · 복귀 시 이어서 재생 ──
     *  suspendForBackground: 예약 timer 해제 · HTMLAudio 폴백 pause(currentTime 유지) · eoiAudio pause · AudioContext suspend.
     *  resumeFromBackground : 음소거 중이면 재개 안 함 · ctx resume · 폴백 play 재시도 / Web Audio 는 다음 루프 타이머 재예약 또는 ensureBgm. */
    suspendForBackground: function () {
      if (this.appBg) return;
      this.appBg = true;
      for (var k in this.bgmTracks) {
        if (!Object.prototype.hasOwnProperty.call(this.bgmTracks, k)) continue;
        var tr = this.bgmTracks[k];
        if (!tr) continue;
        if (tr.timer) { clearTimeout(tr.timer); tr.timer = null; }
        tr.wasPlayingBg = !!(tr.playing || tr.started || (tr.fallback && !tr.fallback.paused));
        if (tr.fallback && !tr.fallback.paused) { try { tr.fallback.pause(); } catch (e1) {} }
      }
      try { if (eoiAudio && !eoiAudio.paused) eoiAudio.pause(); } catch (e2) {}
      try { if (eoiAudioF && !eoiAudioF.paused) eoiAudioF.pause(); } catch (e3) {}
      try {
        if (this.ctx && this.ctx.state === 'running') {
          var pr = this.ctx.suspend();
          if (pr && pr.catch) pr.catch(function () {});
        }
      } catch (e4) {}
    },
    resumeFromBackground: function () {
      if (!this.appBg) return;
      this.appBg = false;
      var muted = this.bgmEffective() <= 0;
      for (var mk in this.bgmTracks) {
        if (!Object.prototype.hasOwnProperty.call(this.bgmTracks, mk)) continue;
        if (muted && this.bgmTracks[mk]) this.bgmTracks[mk].wasPlayingBg = false;
      }
      try {
        if (this.ctx && this.ctx.state === 'suspended') {
          var pr = this.ctx.resume();
          if (pr && pr.catch) pr.catch(function () {});
        }
      } catch (e0) {}
      var tr = this.bgmTracks[this.bgmTrack];
      if (!tr) return;
      if (muted) {
        /* 음소거·볼륨 0 이면 복귀해도 재생하지 않는다 — 남은 소스 정지(started/playing=false → 나중에 음소거 해제 시 ensureBgm 이 처음부터 재생) */
        this.stopBgmTrack(tr, 0);
        for (var zk in this.bgmTracks) {
          if (!Object.prototype.hasOwnProperty.call(this.bgmTracks, zk)) continue;
          if (this.bgmTracks[zk]) this.bgmTracks[zk].wasPlayingBg = false;
        }
        return;
      }
      var self = this;
      if (tr.fallback && tr.fallback.paused && tr.wasPlayingBg) {
        try {
          tr.fallback.volume = this.bgmEffective();
          var pf = tr.fallback.play();
          if (pf && pf.then) pf.then(function () { if (!self.appBg && self.bgmTrack === tr.name) { tr.started = true; tr.playing = true; } }, function () {});
          else { tr.started = true; tr.playing = true; }
        } catch (e1) {}
      } else if (tr.sources.length > 0 && tr.nextAt && this.ctx) {
        var delayMs = Math.max(0, (tr.nextAt - this.ctx.currentTime - 0.2) * 1000);
        if (tr.timer) clearTimeout(tr.timer);
        tr.timer = setTimeout(function () {
          tr.timer = null;
          if (self.appBg || self.bgmTrack !== tr.name) return;
          self.scheduleBgm(tr, tr.nextAt);
        }, delayMs);
      } else if (tr.sources.length === 0 && tr.wasPlayingBg) {
        tr.started = false;
        this.ensureBgm();
      }
      tr.wasPlayingBg = false;
    },
    /* ── v70: 트랙 전환 — 이전 트랙 페이드아웃·정지, 새 트랙 페이드인·시작 ── */
    setTrack: function (name) {
      var want = (name === 'main') ? 'main' : 'lobby';
      var old = this.bgmTracks[this.bgmTrack], next = this.bgmTracks[want];
      if (!next) return this.bgmTrack;
      if (this.bgmTrack === want) { this.bgm = next; this.ensureBgm(); return this.bgmTrack; }
      var wasAudible = !!(old && (old.playing || (old.fallback && !old.fallback.paused)));
      if (old) this.stopBgmTrack(old, wasAudible ? this.BGM_FADE : 0);
      this.bgmTrack = want; this.bgm = next;
      next.fadeIn = wasAudible ? this.BGM_FADE : 0;
      this.ensureBgm();
      return this.bgmTrack;
    },
    /* ── v70: 트랙 정지 — 예약 timer clearTimeout · 모든 활성 소스 stop() · 폴백 pause() ── */
    stopBgmTrack: function (tr, fade) {
      if (!tr) return 0;
      if (tr.timer) { clearTimeout(tr.timer); tr.timer = null; }
      var c = this.ctx;
      var had = !!(tr.sources.length || (tr.fallback && !tr.fallback.paused) || tr.playing);
      tr.started = false; tr.playing = false; tr.fadeIn = 0; tr.wasPlayingBg = false;
      var srcs = tr.sources.slice(); tr.sources = []; tr.src = null;
      if (fade > 0 && c && tr.gain && srcs.length) {
        try {
          var now = c.currentTime, g = tr.gain.gain;
          if (g.cancelScheduledValues) g.cancelScheduledValues(now);
          if (g.setValueAtTime) g.setValueAtTime(Math.max(0.0001, g.value), now);
          if (g.linearRampToValueAtTime) g.linearRampToValueAtTime(0.0001, now + fade);
        } catch (e) {}
        for (var i = 0; i < srcs.length; i++) { try { srcs[i].stop(now + fade + 0.02); } catch (e2) {} }
      } else {
        for (var j = 0; j < srcs.length; j++) { try { srcs[j].stop(); } catch (e3) {} }
        if (tr.gain) { try { tr.gain.gain.cancelScheduledValues(c ? c.currentTime : 0); tr.gain.gain.value = 1; } catch (e4) {} }
      }
      if (tr.fallback) { try { tr.fallback.pause(); tr.fallback.currentTime = 0; } catch (e5) {} }
      if (had) tr.stopCount++;
      return had ? 1 : 0;
    },
    /* ── v70: 배경음(BGM) — Web Audio 2.0초 겹침 무한 루프 (트랙별) ──
     *  · 첫 재생은 0:00부터 — 파일 자체에 앞 2초 페이드인·뒤 2초 페이드아웃이 들어 있어 깨끗하게 시작
     *  · 매 반복 종료 2.0초 전(duration - 2.0)에 다음 소스를 절대 시각으로 예약 → 끝 2초 페이드아웃과
     *    다음 처음 2초 페이드인이 정확히 2.0초 겹치며 끊김 없는 무한 루프
     *  · 디코드/Web Audio 실패 시 HTMLAudioElement(loop=true) 폴백 */
    startBgm: function () {
      var tr = this.bgmTracks[this.bgmTrack] || this.bgmTracks.lobby, self = this;
      if (!tr) return;
      if (this.appBg) return;                // v81: 백그라운드에서는 새 재생·디코드 시작 금지
      if (this.bgmEffective() <= 0) return;   // v59 (#28087): 배경음 음소거·볼륨 0이면 디코드·소스 시작 자체를 하지 않는다 (두 트랙 공통)
      if (tr.started || tr.loading) return;
      if (tr.buffer && this.ctx) { this.scheduleBgm(tr, this.ctx.currentTime + 0.05); return; }
      if (tr.failed || !this.ctx) { this.useFallbackBgm(tr); return; }
      tr.loading = true;
      var finishOk = function (buf) {
        tr.loading = false; tr.buffer = buf; tr.loaded = true; tr.failed = false; tr.usingFallback = false;
        if (self.bgmTrack === tr.name) self.startBgm();   // 로딩 중 다른 트랙으로 전환됐으면 버퍼만 저장하고 재생하지 않는다
      };
      try {
        fetch(tr.url).then(function (r) {
          if (!r.ok) throw new Error('bgm ' + r.status);
          return r.arrayBuffer();
        }).then(function (ab) {
          var pr = self.ctx.decodeAudioData(ab);
          if (pr && pr.then) return pr.then(finishOk, function () { throw new Error('decode'); });
          return new Promise(function (res, rej) { self.ctx.decodeAudioData(ab, res, rej); }).then(finishOk);
        }).catch(function () {
          tr.loading = false; tr.failed = true;
          if (self.bgmTrack === tr.name) self.useFallbackBgm(tr);
        });
      } catch (e) {
        tr.loading = false; tr.failed = true;
        if (this.bgmTrack === tr.name) this.useFallbackBgm(tr);
      }
    },
    scheduleBgm: function (tr, t0) {
      if (tr && typeof tr === 'number') { t0 = tr; tr = this.bgmTracks[this.bgmTrack]; }   // 구 시그니처 scheduleBgm(t0) 호환
      var c = this.ctx, self = this;
      if (!tr) tr = this.bgmTracks[this.bgmTrack];
      if (!tr || this.bgmTrack !== tr.name) return;
      if (this.appBg) return;                // v81: 백그라운드에서는 예약 금지
      if (!c || !tr.buffer) return;
      if (this.bgmEffective() <= 0) { tr.started = false; tr.playing = false; return; }   // v59 (#28087): 음소거 중이면 다음 루프 소스 예약을 중단한다
      if (!(t0 > c.currentTime)) t0 = c.currentTime + 0.03;
      var g = this.ensureBgmGain(tr);
      if (g) {
        try {
          var gn = g.gain, nowT = c.currentTime;
          if (gn.cancelScheduledValues) gn.cancelScheduledValues(nowT);
          if (tr.fadeIn > 0) {
            if (gn.setValueAtTime) gn.setValueAtTime(0.0001, nowT);
            if (gn.linearRampToValueAtTime) gn.linearRampToValueAtTime(1, t0 + tr.fadeIn);
            tr.fadeInCount++;
            tr.fadeIn = 0;
          } else if (gn.setValueAtTime) gn.setValueAtTime(1, nowT);
        } catch (eG) {}
      }
      var dur = tr.buffer.duration || 137.5;
      var ov = this.BGM_OVERLAP;
      try {
        var src = c.createBufferSource();
        src.buffer = tr.buffer;
        if (g) src.connect(g); else src.connect(this.bgmGain);
        src.start(t0);
      } catch (e) { return; }
      tr.started = true; tr.playing = true; tr.src = src; tr.lastDur = dur; tr.lastOverlap = ov;
      tr.sources.push(src); tr.startCount++;
      if (tr.sources.length > 6) tr.sources.splice(0, tr.sources.length - 6);
      (function (sRef) {
        sRef.onended = function () {
          var ix = tr.sources.indexOf(sRef);
          if (ix >= 0) tr.sources.splice(ix, 1);
          if (!tr.sources.length) tr.playing = false;
        };
      })(src);
      tr.starts.push(Math.round(t0 * 1000) / 1000);
      if (tr.starts.length > 6) tr.starts.shift();
      var nextAt = t0 + dur - ov;   // 종료 2.0초 전 → 다음 트랙이 2초 페이드인으로 겹침
      tr.nextAt = nextAt;           // 검수용 — 다음 트랙 절대 시작 시각
      var delayMs = Math.max(0, (nextAt - c.currentTime - 0.2) * 1000);
      if (tr.timer) clearTimeout(tr.timer);
      tr.timer = setTimeout(function () {
        tr.timer = null;
        if (self.appBg || self.bgmTrack !== tr.name) return;
        self.scheduleBgm(tr, nextAt);
      }, delayMs);
    },
    useFallbackBgm: function (tr) {
      if (tr && typeof tr === 'string') tr = this.bgmTracks[tr];
      if (!tr) tr = this.bgmTracks[this.bgmTrack];
      var self = this;
      if (!tr || this.bgmTrack !== tr.name) return;
      if (this.appBg) return;                // v81: 백그라운드에서는 폴백 재생 금지
      if (this.bgmEffective() <= 0) return;   // v59 (#28087): 음소거 중이면 HTMLAudio 폴백도 재생하지 않는다
      if (tr.fallback) {
        try {
          tr.fallback.volume = this.bgmEffective();
          var p2 = tr.fallback.play();
          if (p2 && p2.then) p2.then(function () { if (self.bgmTrack === tr.name) { tr.started = true; tr.playing = true; } }, function () {});
          else { tr.started = true; tr.playing = true; }
        } catch (e) {}
        return;
      }
      tr.usingFallback = true;
      try {
        tr.fallback = new window.Audio(tr.url);
        tr.fallback.loop = true;
        tr.fallback.preload = 'auto';
        tr.fallback.volume = this.bgmEffective();
        var pr = tr.fallback.play();
        tr.startCount++;
        if (pr && pr.then) pr.then(function () { if (self.bgmTrack === tr.name) { tr.started = true; tr.playing = true; } }, function () { /* 첫 제스처 뒤 startBgm 에서 재시도 */ });
        else { tr.started = true; tr.playing = true; }
      } catch (e) { tr.fallback = null; }
    },
    /* v9 기본 신스 톤: 어택-디케이 엔벨로프 + 선택적 로우패스/비브라토/슬라이드 */
    toneEx: function (o) {
      if (this.sfxEffective() <= 0 || !this.ctx) return;
      var c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      var dur = Math.max(0.02, o.dur || 0.12);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, o.f0), t0);
      if (o.f1 != null) {
        try { osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t0 + (o.slide || dur)); } catch (e) {}
      }
      if (o.detune) osc.detune.value = o.detune;
      if (o.vibRate) {
        try {
          var lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vibRate; lg.gain.value = o.vibDepth || 0;
          lfo.connect(lg); lg.connect(osc.frequency);
          lfo.start(t0); lfo.stop(t0 + dur + 0.06);
        } catch (e) {}
      }
      var vol = Math.max(0.0002, o.vol == null ? 0.12 : o.vol);
      var atk = Math.min(dur * 0.5, o.atk == null ? 0.008 : o.atk);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + atk);
      if (o.hold) { try { g.gain.setValueAtTime(vol, t0 + atk + o.hold); } catch (e) {} }
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      var tail = osc;
      if (o.lp) {
        try {
          var flt = c.createBiquadFilter();
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(o.lp, t0);
          if (o.lp1) flt.frequency.exponentialRampToValueAtTime(Math.max(60, o.lp1), t0 + dur);
          flt.Q.value = o.q || 0.7;
          osc.connect(flt); tail = flt;
        } catch (e) {}
      }
      tail.connect(g); g.connect(this.master);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    },
    tone: function (freq, dur, type, vol, slideTo, delay) {
      this.toneEx({ f0: freq, f1: slideTo, dur: dur, type: type || 'sine', vol: vol || 0.12, delay: delay || 0 });
    },
    /* 짧은 노이즈 버스트 (공기·마찰·타격감) */
    noise: function (o) {
      if (this.sfxEffective() <= 0 || !this.ctx) return;
      var c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      var dur = o.dur || 0.12;
      try {
        var len = Math.max(1, Math.ceil(c.sampleRate * dur));
        var buf = c.createBuffer(1, len, c.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        var src = c.createBufferSource(); src.buffer = buf;
        var flt = c.createBiquadFilter();
        flt.type = o.type || 'bandpass';
        flt.frequency.setValueAtTime(o.f0 || 1200, t0);
        if (o.f1) { try { flt.frequency.exponentialRampToValueAtTime(Math.max(60, o.f1), t0 + dur); } catch (e) {} }
        flt.Q.value = o.q == null ? 1.0 : o.q;
        var g = c.createGain();
        var vol = Math.max(0.0002, o.vol == null ? 0.06 : o.vol);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + (o.atk || 0.008));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(flt); flt.connect(g); g.connect(this.master);
        src.start(t0); src.stop(t0 + dur + 0.02);
      } catch (e) {}
    },
    click: function () { this.toneEx({ f0: 680, f1: 960, dur: 0.07, type: 'triangle', vol: 0.07 }); },
    /* v61 (#28624): UI 잠금/거부음 — 짧고 부드러운 220→150Hz (0.08초 · sine+triangle) · sfxEnabled 존중 · ctx 없으면 무시 */
    uiDenied: function () {
      this.uiDeniedCount++;
      if (this.sfxEffective() <= 0 || !this.ctx) return;
      this.toneEx({ f0: 220, f1: 150, dur: 0.08, type: 'sine', vol: 0.06, atk: 0.004 });
      this.toneEx({ f0: 220, f1: 150, dur: 0.08, type: 'triangle', vol: 0.028, atk: 0.004 });
    },
    /* v55: 원형 룰렛 섹터 경계 통과 틱 — 가볍게 '틱' */
    wheelTick: function (strong) {
      this.toneEx({ f0: strong ? 1500 : 1180, f1: strong ? 920 : 760, dur: 0.042, type: 'triangle', vol: strong ? 0.08 : 0.05, atk: 0.002 });
      this.noise({ f0: 3200, f1: 1700, dur: 0.032, vol: 0.022, type: 'bandpass', q: 1.3, atk: 0.002 });
    },
    /* 점프(누르는 순간): 경쾌하고 부드러운 '뾱~!' */
    jump: function (mult) {
      var m = mult || 1;
      this.toneEx({ f0: 300 * m, f1: 665 * m, dur: 0.17, type: 'triangle', vol: 0.125, atk: 0.006, slide: 0.14 });
      this.toneEx({ f0: 600 * m, f1: 1180 * m, dur: 0.11, type: 'sine', vol: 0.07, atk: 0.005, delay: 0.035 });
      this.toneEx({ f0: 150 * m, f1: 320 * m, dur: 0.09, type: 'sine', vol: 0.065, atk: 0.005 });
      this.noise({ f0: 1800, f1: 4200, dur: 0.07, vol: 0.016, type: 'highpass' });
    },
    /* 손 뗌 / 하강 전환: 가벼운 공기 빠지는 '휘익' */
    release: function () {
      this.noise({ f0: 1500, f1: 480, dur: 0.15, vol: 0.042, type: 'bandpass', q: 0.9, atk: 0.03 });
      this.toneEx({ f0: 520, f1: 300, dur: 0.12, type: 'sine', vol: 0.032, atk: 0.02 });
    },
    /* 착지: 발판 재질(ground/grass · plank/wood · pillar/dirt · blue/metal)에 어울리는 '톡/통' */
    land: function (hard, surface) {
      var style = surface || 'grass';
      var hardK = hard ? 1.0 : 0.78;
      var thud = 0.095, tickF = 240, tickV = 0.05;
      if (style === 'wood' || style === 'plank') { tickF = 310; tickV = 0.08; thud = 0.085; }
      else if (style === 'blue' || style === 'metal') { tickF = 430; tickV = 0.06; thud = 0.055; }
      else if (style === 'pillar' || style === 'dirt') { tickF = 190; tickV = 0.055; thud = 0.11; }
      this.toneEx({ f0: (hard ? 140 : 118), f1: 60, dur: 0.10 + (hard ? 0.04 : 0), type: 'sine', vol: thud * hardK * (hard ? 1.25 : 1), atk: 0.004 });
      this.toneEx({ f0: tickF, f1: tickF * 0.62, dur: 0.055, type: 'triangle', vol: tickV * hardK, atk: 0.003 });
      if (style === 'wood' || style === 'plank') this.noise({ f0: 900, f1: 480, dur: 0.05, vol: 0.028, type: 'bandpass', q: 1.4 });
      else if (style === 'blue' || style === 'metal') this.toneEx({ f0: 880, f1: 660, dur: 0.09, type: 'sine', vol: 0.028, atk: 0.003 });
      else this.noise({ f0: 700, f1: 320, dur: 0.06, vol: 0.02, type: 'lowpass' });
      if (hard) this.noise({ f0: 700, f1: 240, dur: 0.11, vol: 0.05, type: 'lowpass' });
    },
    /* 고무줄 팽팽 / 튕김: 장력(tension 0..1)에 따라 피치가 올라가는 '띠용~ / 팅!' */
    twang: function (tension) {
      var t = clamp(tension == null ? 0.4 : tension, 0, 1);
      var f = 175 + 195 * t;
      var dur = 0.19 + 0.09 * t;
      this.toneEx({ f0: f, f1: f * 2.15, dur: dur, type: 'triangle', vol: 0.10 + 0.045 * t, atk: 0.004, vibRate: 24 + 22 * t, vibDepth: 16 + 30 * t });
      this.toneEx({ f0: f * 1.5, f1: f * 3.0, dur: dur * 0.8, type: 'sine', vol: 0.055, atk: 0.004, delay: 0.02 });
      this.noise({ f0: 900 + 900 * t, f1: 300, dur: 0.09, vol: 0.028, type: 'bandpass', q: 1.2 });
    },
    /* 바나나 획득: 맑고 상큼한 '띠링!' — 연속 획득하면 콤보 음계가 올라간다 */
    banana: function () {
      var now = this.ctx ? this.ctx.currentTime : 0;
      if (now - this.bananaLast > 1.0 || now < this.bananaLast) this.bananaCombo = 0;
      else this.bananaCombo = Math.min(7, this.bananaCombo + 1);
      this.bananaLast = now;
      var scale = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0, 2349.3, 2637.0];   // C6 D6 E6 G6 A6 C7 D7 E7 — 펜타토닉 상승
      var f = scale[this.bananaCombo % scale.length];
      this.toneEx({ f0: f, dur: 0.12, type: 'sine', vol: 0.10, atk: 0.004 });
      this.toneEx({ f0: f * 1.5, dur: 0.15, type: 'sine', vol: 0.06, atk: 0.004, delay: 0.045 });
      this.toneEx({ f0: f * 2, dur: 0.10, type: 'triangle', vol: 0.028, atk: 0.004, delay: 0.02 });
      this.noise({ f0: 5200, f1: 7000, dur: 0.07, vol: 0.011, type: 'highpass' });
    },
    /* 매달림: 긴장감 있는 '어어-' */
    hang: function () {
      this.toneEx({ f0: 520, f1: 255, dur: 0.34, type: 'triangle', vol: 0.105, atk: 0.012, vibRate: 9, vibDepth: 15, lp: 1500, lp1: 650 });
      this.toneEx({ f0: 390, f1: 195, dur: 0.30, type: 'sine', vol: 0.055, atk: 0.012, delay: 0.05, vibRate: 9, vibDepth: 11 });
    },
    /* 구출 성공: 맑은 팡파르 '따단!' */
    rescue: function () {
      var notes = [523.3, 659.3, 784.0, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        this.toneEx({ f0: notes[i], dur: 0.15, type: 'triangle', vol: 0.115, atk: 0.004, delay: i * 0.075 });
        this.toneEx({ f0: notes[i] * 2, dur: 0.12, type: 'sine', vol: 0.045, atk: 0.004, delay: i * 0.075 });
      }
      this.toneEx({ f0: 1046.5, dur: 0.36, type: 'triangle', vol: 0.115, atk: 0.005, delay: 0.30 });
      this.toneEx({ f0: 1318.5, dur: 0.36, type: 'triangle', vol: 0.095, atk: 0.005, delay: 0.30 });
      this.toneEx({ f0: 1568.0, dur: 0.40, type: 'sine', vol: 0.085, atk: 0.005, delay: 0.315 });
      this.noise({ f0: 4200, f1: 8000, dur: 0.26, vol: 0.022, type: 'highpass', delay: 0.30 });
    },
    checkpoint: function () {
      var s = [659.3, 880.0, 1174.7];
      for (var i = 0; i < s.length; i++) this.toneEx({ f0: s[i], dur: 0.16, type: 'triangle', vol: 0.095, atk: 0.004, delay: i * 0.085 });
      this.toneEx({ f0: 1760, dur: 0.22, type: 'sine', vol: 0.05, atk: 0.004, delay: 0.17 });
    },
    clear: function () {
      var s = [523.3, 659.3, 784.0, 1046.5, 1318.5, 1568.0];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], dur: 0.26, type: 'triangle', vol: 0.11, atk: 0.005, delay: i * 0.105 });
        this.toneEx({ f0: s[i] * 2, dur: 0.22, type: 'sine', vol: 0.045, atk: 0.005, delay: i * 0.105 });
      }
      this.toneEx({ f0: 261.6, dur: 0.6, type: 'sine', vol: 0.06, atk: 0.02, delay: 0.5 });
      this.toneEx({ f0: 1046.5, dur: 0.7, type: 'triangle', vol: 0.09, atk: 0.01, delay: 0.66 });
      this.toneEx({ f0: 1318.5, dur: 0.7, type: 'triangle', vol: 0.075, atk: 0.01, delay: 0.66 });
      this.toneEx({ f0: 1568.0, dur: 0.7, type: 'sine', vol: 0.07, atk: 0.01, delay: 0.66 });
    },
    /* v11: Stage 1 클리어 짧은 팡파르 */
    stageClear: function () {
      var s = [659.3, 880.0, 1046.5, 1318.5];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], dur: 0.20, type: 'triangle', vol: 0.11, atk: 0.004, delay: i * 0.09 });
        this.toneEx({ f0: s[i] * 2, dur: 0.16, type: 'sine', vol: 0.045, atk: 0.004, delay: i * 0.09 });
      }
      this.toneEx({ f0: 1760, dur: 0.38, type: 'triangle', vol: 0.09, atk: 0.006, delay: 0.40 });
      this.noise({ f0: 4200, f1: 8000, dur: 0.2, vol: 0.02, type: 'highpass', delay: 0.34 });
    },
    jumpHang: function () { this.toneEx({ f0: 300, f1: 820, dur: 0.18, type: 'sawtooth', vol: 0.05, lp: 1800 }); },
    /* v40: 짚라인 — 잡는 순간 '찌걱' / 끝단·중간 발사 '쉬익-' */
    zipCatch: function () { this.toneEx({ f0: 460, f1: 880, dur: 0.12, type: 'triangle', vol: 0.07, atk: 0.004, lp: 2400 }); },
    zipLaunch: function () { this.toneEx({ f0: 900, f1: 300, dur: 0.22, type: 'sawtooth', vol: 0.07, atk: 0.004, lp: 2200, lp1: 700 }); this.noise({ f0: 2400, f1: 600, dur: 0.18, vol: 0.025, type: 'bandpass' }); },
    /* v40: 박자 발판이 꺼질 때 · 다시 켜질 때 */
    beatOff: function () { this.toneEx({ f0: 380, f1: 200, dur: 0.10, type: 'sine', vol: 0.045 }); },
    beatOn: function () { this.toneEx({ f0: 520, f1: 760, dur: 0.09, type: 'triangle', vol: 0.045 }); },
    snap: function () { this.twang(0.9); },
    /* 추락·부활: 떨어지는 '어어어-' + 둔탁한 착지 */
    respawn: function () {
      this.toneEx({ f0: 430, f1: 120, dur: 0.42, type: 'triangle', vol: 0.10, atk: 0.012, lp: 1600, lp1: 480 });
      this.toneEx({ f0: 300, f1: 90, dur: 0.40, type: 'sine', vol: 0.065, atk: 0.012, delay: 0.05 });
      this.noise({ f0: 480, f1: 110, dur: 0.24, vol: 0.038, type: 'lowpass', delay: 0.30 });
    },
    /* v15: 게임 오버 — 힘없이 가라앉는 아쉬움의 멜로디 */
    gameOver: function () {
      var s = [523.3, 440.0, 349.2, 261.6];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], f1: s[i] * 0.94, dur: 0.30, type: 'triangle', vol: 0.10, atk: 0.008, delay: i * 0.16, lp: 1500, lp1: 700 });
        this.toneEx({ f0: s[i] * 0.5, dur: 0.34, type: 'sine', vol: 0.06, atk: 0.01, delay: i * 0.16 });
      }
      this.toneEx({ f0: 196.0, f1: 130.8, dur: 0.75, type: 'sine', vol: 0.075, atk: 0.02, delay: 0.68 });
      this.noise({ f0: 900, f1: 180, dur: 0.4, vol: 0.022, type: 'lowpass', delay: 0.64 });
    },
    /* v16: 점프 버섯 — 밟는 순간 '통통~!' 하고 튀어 오르는 탄성음 */
    playMushroomBounce: function () {
      this.toneEx({ f0: 210, f1: 560, dur: 0.15, type: 'sine', vol: 0.16, atk: 0.004, slide: 0.11 });
      this.toneEx({ f0: 430, f1: 1040, dur: 0.20, type: 'triangle', vol: 0.11, atk: 0.004, delay: 0.035 });
      this.toneEx({ f0: 140, f1: 68, dur: 0.12, type: 'sine', vol: 0.10, atk: 0.003 });
      this.toneEx({ f0: 780, f1: 1320, dur: 0.16, type: 'sine', vol: 0.055, atk: 0.004, delay: 0.08 });
      this.noise({ f0: 760, f1: 2600, dur: 0.08, vol: 0.026, type: 'bandpass', q: 1.2 });
    },
    /* v16: 사라지는 발판 — 착지하면 드르륵 흔들림 · 부서지면 콰직 · 재생되면 반짝 */
    crumbleShake: function () {
      this.noise({ f0: 1500, f1: 620, dur: 0.16, vol: 0.034, type: 'bandpass', q: 1.6, atk: 0.02 });
      this.toneEx({ f0: 190, f1: 140, dur: 0.11, type: 'triangle', vol: 0.05, atk: 0.004 });
    },
    crumbleBreak: function () {
      this.noise({ f0: 2000, f1: 220, dur: 0.30, vol: 0.07, type: 'lowpass', q: 0.8 });
      this.toneEx({ f0: 150, f1: 55, dur: 0.22, type: 'square', vol: 0.045, atk: 0.004, lp: 900 });
      this.toneEx({ f0: 330, f1: 90, dur: 0.15, type: 'triangle', vol: 0.05, atk: 0.003, delay: 0.02 });
    },
    crumbleRevive: function () {
      this.toneEx({ f0: 520, f1: 800, dur: 0.16, type: 'sine', vol: 0.04, atk: 0.02 });
      this.toneEx({ f0: 800, f1: 1080, dur: 0.14, type: 'triangle', vol: 0.028, atk: 0.02, delay: 0.07 });
    },
    /* v23: 낙석 — 흔들리는 낮은 울림 · 부서지는 돌 조각 · 용암/물 피격 · 불덩이 분출 */
    rockWobble: function () {
      this.noise({ f0: 170, f1: 90, dur: 0.42, vol: 0.032, type: 'lowpass', atk: 0.05 });
      this.toneEx({ f0: 96, f1: 70, dur: 0.30, type: 'triangle', vol: 0.04, atk: 0.04 });
    },
    rockShatter: function () {
      this.noise({ f0: 1700, f1: 170, dur: 0.32, vol: 0.075, type: 'lowpass', q: 0.8 });
      this.toneEx({ f0: 122, f1: 48, dur: 0.24, type: 'square', vol: 0.045, atk: 0.004, lp: 700 });
    },
    hazardBurn: function () {
      this.noise({ f0: 760, f1: 180, dur: 0.36, vol: 0.06, type: 'lowpass', q: 0.9 });
      this.toneEx({ f0: 260, f1: 90, dur: 0.25, type: 'sawtooth', vol: 0.05, atk: 0.006, lp: 900 });
    },
    hazardSplash: function () {
      this.noise({ f0: 2200, f1: 500, dur: 0.30, vol: 0.06, type: 'bandpass', q: 0.8, atk: 0.006 });
      this.toneEx({ f0: 380, f1: 140, dur: 0.20, type: 'sine', vol: 0.05, atk: 0.006 });
    },
    fireWarn: function () {
      this.toneEx({ f0: 150, f1: 210, dur: 0.28, type: 'sine', vol: 0.035, atk: 0.05 });
      this.noise({ f0: 420, f1: 900, dur: 0.35, vol: 0.02, type: 'bandpass', q: 1.1, atk: 0.08 });
    },
    fireLaunch: function () {
      /* v59 (#28087): 화면 안에서 볼 때의 분사음은 노이즈 중심의 '쉬익—후욱'으로 다듬었다.
       *  기존 sawtooth 130→320Hz(낮은 호른처럼 "빵—") 톤은 제거하고, 낮은 사인 숨결 + 높은 김 날림을 더한다. */
      this.noise({ f0: 320, f1: 1500, dur: 0.36, vol: 0.058, type: 'bandpass', q: 0.85, atk: 0.018 });
      this.noise({ f0: 2400, f1: 1100, dur: 0.20, vol: 0.022, type: 'highpass', atk: 0.012, delay: 0.015 });
      this.toneEx({ f0: 105, f1: 180, dur: 0.30, type: 'sine', vol: 0.038, atk: 0.03, lp: 600 });
    },
    /* v17: 난이도 구간 돌파 팡파르 */
    tierUp: function () {
      var s = [659.3, 880.0, 1108.7, 1318.5];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], dur: 0.18, type: 'triangle', vol: 0.105, atk: 0.004, delay: i * 0.09 });
        this.toneEx({ f0: s[i] * 2, dur: 0.14, type: 'sine', vol: 0.04, atk: 0.004, delay: i * 0.09 });
      }
      this.toneEx({ f0: 1318.5, dur: 0.34, type: 'triangle', vol: 0.09, atk: 0.006, delay: 0.36 });
      this.noise({ f0: 3800, f1: 7600, dur: 0.24, vol: 0.02, type: 'highpass', delay: 0.34 });
    },
    /* v47: 투석기 발사 'THWACK!' — 나무 채찍이 휘둘리는 뚝-심 + 튀어오르는 스프링 */
    thwack: function () {
      this.noise({ f0: 1100, f1: 180, dur: 0.17, vol: 0.095, type: 'lowpass', atk: 0.002 });
      this.toneEx({ f0: 200, f1: 68, dur: 0.15, type: 'square', vol: 0.10, atk: 0.002, lp: 900 });
      this.toneEx({ f0: 210, f1: 780, dur: 0.24, type: 'triangle', vol: 0.11, atk: 0.004, delay: 0.03, vibRate: 28, vibDepth: 30, slide: 0.18 });
      this.toneEx({ f0: 430, f1: 1220, dur: 0.18, type: 'sine', vol: 0.06, atk: 0.004, delay: 0.05 });
      this.noise({ f0: 700, f1: 2400, dur: 0.12, vol: 0.03, type: 'bandpass', q: 1.0, atk: 0.01, delay: 0.02 });
    },
    /* v45: 협동 스프링 '보잉~' — 레버·승강 다리 스프링 / 번지 슈퍼 런치 */
    boing: function () {
      this.toneEx({ f0: 170, f1: 540, dur: 0.26, type: 'triangle', vol: 0.11, atk: 0.004, vibRate: 30, vibDepth: 38, slide: 0.20 });
      this.toneEx({ f0: 340, f1: 980, dur: 0.20, type: 'sine', vol: 0.06, atk: 0.004, delay: 0.04 });
      this.noise({ f0: 700, f1: 2400, dur: 0.14, vol: 0.03, type: 'bandpass', q: 1.0, atk: 0.01 });
    },
    /* v17: 줄이 팽팽해져 친구가 슬링샷처럼 튕겨 날아갈 때 */
    sling: function () {
      this.toneEx({ f0: 240, f1: 880, dur: 0.22, type: 'sawtooth', vol: 0.09, atk: 0.005, lp: 2200, vibRate: 26, vibDepth: 26 });
      this.toneEx({ f0: 520, f1: 1320, dur: 0.18, type: 'triangle', vol: 0.075, atk: 0.005, delay: 0.03 });
      this.noise({ f0: 900, f1: 4200, dur: 0.18, vol: 0.04, type: 'bandpass', q: 1.1, atk: 0.02 });
    },
    /* v18: 신규 스킨 해금 팡파르 */
    unlock: function () {
      var s = [523.3, 659.3, 784.0, 1046.5, 1318.5];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], dur: 0.16, type: 'triangle', vol: 0.09, atk: 0.004, delay: i * 0.075 });
        this.toneEx({ f0: s[i] * 2, dur: 0.12, type: 'sine', vol: 0.035, atk: 0.004, delay: i * 0.075 });
      }
      this.noise({ f0: 5200, f1: 8800, dur: 0.3, vol: 0.02, type: 'highpass', delay: 0.28 });
    },
    /* v66 (#29236): 계정 레벨업 차임 — unlock 팡파르를 더 조용한 음량으로 재사용 */
    levelUp: function () {
      var s = [523.3, 659.3, 784.0, 1046.5];
      for (var i = 0; i < s.length; i++) {
        this.toneEx({ f0: s[i], dur: 0.15, type: 'triangle', vol: 0.05, atk: 0.006, delay: i * 0.085 });
        this.toneEx({ f0: s[i] * 2, dur: 0.11, type: 'sine', vol: 0.018, atk: 0.006, delay: i * 0.085 });
      }
    },
    /* "어이!" — TTS 파일을 우선 재생, 불가/로드 전/실패 시 Web Audio 2음절 폴백
     * v73 (#30941): 여자 캐릭터 전용 보이스 eoi_f.mp3 — gender 'f' 이면 eoi_f.mp3, 그 외('m'·기본·미상)는 기존 eoi.mp3 */
    eoi: function (gender) {
      this.eoiCount++;
      var g = gender === 'f' ? 'f' : 'm';
      this.lastEoiGender = g;
      this.lastEoiSrc = g === 'f' ? 'eoi_f.mp3' : 'eoi.mp3';
      var self = this;
      function mark(v) {
        self.lastEoiVia = v;
        if (State && State.lastEoi) State.lastEoi.via = v;
      }
      if (this.appBg) { mark('bg'); return; }   // v81: 백그라운드에서는 '어이!' 재생 금지
      if (this.sfxEffective() <= 0) { mark('muted'); return; }
      var a = g === 'f' ? eoiAudioF : eoiAudio;
      var ready = g === 'f' ? eoiAudioFReady : eoiAudioReady;
      if (a && ready) {
        try {
          a.pause();
          a.currentTime = 0;
          a.volume = Math.max(0, Math.min(1, this.sfxEffective()));
          var pr = a.play();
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
      if (this.sfxEffective() <= 0 || !this.ctx) return;
      this.toneEx({ f0: 540, f1: 360, dur: 0.13, type: 'sawtooth', vol: 0.10, lp: 1900 });
      this.toneEx({ f0: 420, f1: 320, dur: 0.09, type: 'square', vol: 0.045, delay: 0.03, lp: 1600 });
      this.toneEx({ f0: 470, f1: 900, dur: 0.20, type: 'sawtooth', vol: 0.105, delay: 0.13, lp: 2200 });
      this.toneEx({ f0: 720, f1: 1080, dur: 0.18, type: 'triangle', vol: 0.065, delay: 0.14 });
    }
  };
  var eoiAudio = null, eoiAudioReady = false;
  var eoiAudioF = null, eoiAudioFReady = false;   // v73 (#30941): 여자 캐릭터 전용 '어이!' 보이스 eoi_f.mp3
  function initEoiAudio() {
    try {
      eoiAudio = new window.Audio('eoi.mp3?v=20270102v83');
      eoiAudio.preload = 'auto';
      eoiAudio.addEventListener('canplaythrough', function () { eoiAudioReady = true; });
      eoiAudio.addEventListener('loadeddata', function () { eoiAudioReady = true; });
      eoiAudio.addEventListener('error', function () { eoiAudioReady = false; });
      try { eoiAudio.load(); } catch (e) {}
    } catch (e) { eoiAudio = null; }
    try {
      eoiAudioF = new window.Audio('eoi_f.mp3?v=20270102v83');
      eoiAudioF.preload = 'auto';
      eoiAudioF.addEventListener('canplaythrough', function () { eoiAudioFReady = true; });
      eoiAudioF.addEventListener('loadeddata', function () { eoiAudioFReady = true; });
      eoiAudioF.addEventListener('error', function () { eoiAudioFReady = false; });
      try { eoiAudioF.load(); } catch (e) {}
    } catch (e) { eoiAudioF = null; }
  }

  /* ======================================================================
   *  상태
   * ==================================================================== */
  var view = { w: 960, h: 540, scale: 1, offX: 0, offY: 0, cssW: 0, cssH: 0, dpr: 1 };
  var cam = { x: 0, y: 0, anchor: 520, soloLeadX: null, syncK: 0 };   // v17b: soloLeadX = 1인 모드에서 지금까지 가장 앞서 도달한 x(단조 증가) · v52: syncK = 세로 sync 시야 줌 아웃 량(0..1)
  var lobbyCam = { x: 0, y: 0, anchor: 520 };
  var world = null;
  var State = {
    screen: 'lobby',        // lobby | waiting | game | result
    mode: null,             // solo | online
    localIndex: 0,
    keyHold: false,
    keyDir: 0,              // v28: 좌우 방향 입력(-1 왼쪽 / +1 오른쪽) — 롤러(컨베이어) 위에서 반대로 걷기 저항
    pointerHold: false,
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
    squash: [0, 0],         // v7: 착지 스쿼시 애니메이션 값 (1 → 0)
    wasGround: [true, true],
    ropeTwang: 0,           // v7: 고무줄 텐션 스냅 연출 타이머
    lastEoi: null,          // { idx, gender, src, via, at } — 테스트/디버그용
    eoiCount: 0,
    soloOwner: -1,          // v10 1인 플레이: 지금 누른 손가락이 배정된 원숭이 (누를 때마다 한 마리)
    soloDown: false,
    stageBanner: null,      // v11: Stage 클리어/시작 연출 배너 { text, sub, life, max, key }
    /* v15: 하트 3개 생명력 UI 피드백 */
    hpShown: null,          // 화면에 표시 중인 생명력(회복 시 부드럽게 차오르도록 보간)
    heartHealUntil: 0,      // 바나나 회복 반짝임 종료 시각(performance.now)
    gameOverShown: false,
    gameOverReason: '',
    /* v16: 점프 버섯 찌그러짐 애니메이션 시작 시각(초) — 발판 id별 · 사라지는 발판 흔들림 소리 쓰로틀 */
    mushAnim: {},
    crumbleSoundAt: {},
    crumbleClaimAt: {},   // v80: 돌다리(사라지는 발판) 클레임 스팸 방지 — 발판 id별 마지막 전송 world.time
    /* v17: 무한 스테이지 거리 점수 · 최고 기록 · 난이도 배지 */
    bestScore: 0,
    bestSaved: 0,
    bestFlushTimer: null,   // v83: 최고 기록 디스크/로비 DOM 갱신 스로틀 타이머(1.5초)
    bestWrites: 0,          // v83: 실제 localStorage 기록 횟수(검수용)
    tierBadge: null,
    lastTierShown: 1,
    /* v18: 오리지널 스킨 · 시즌 랭킹 */
    skinId: 'explorer',          // 현재 장착 스킨 id
    furId: 'auto',               // v30: 선택한 털 색 id ('auto' = 스킨 고유 기본색, 나머지 20색 자유 팔레트)
    totalBananas: 0,             // v34: 누적 바나나 수(localStorage mj_total_bananas_v34) — 털 색 20색 해금 진행
    spGender: 'm',                // v34: 스페셜 스킨 성별 선택 ('m' 남자 | 'f' 여자 · v63 남·여 삭제)
    skinTab: 'basic',            // v34: 스킨 모달 탭 ('basic' | 'special')
    remoteGender: 'm',           // v34: 온라인 상대 성별
    unlockShown: {},             // 이미 해금 토스트를 띄운 스킨 id
    gameNick: '',                // 이번 판 닉네임 (빈 문자열이면 미입력)
    scoreSubmitted: false,       // 게임 오버 기록을 이번 판에 이미 제출했는지
    gameOverRankMsg: '',
    lastBiome: '',                // v31: 바이옴 진입 토스트용 마지막 바이옴 id
    testStart: 0,                 // v37: ?start=<점수> 테스트 시작 모드 값(0 = 일반)
    coopDemo: false,              // v43: ?coop=1 — 협동·구출 4종을 차례로 바로 체험(테스트 세션 · 랭킹/최고기록 차단)
    colorDemo: null,              // v46: ?color=1(빨강) / ?color=blue(파랑) — 원소 단서 → 빨강/파랑 선택 스위치 체험(테스트 세션 · 랭킹/최고기록 차단)
    catDemo: false,               // v47: ?catapult=1 / ?start=catapult — 🌋 투석기 협동 발사 + 불규칙 용암 우회로 체험(테스트 세션 · 6,200점 · 랭킹/최고기록 차단)
    twinDemo: false,              // v48: ?twin=1 / ?start=twin — 🌋 쌍둥이 기둥 용암 협곡 체험(테스트 세션 · 6,900점 · 노을 화산 · 랭킹/최고기록 차단)
    twinRockSide: null,           // v49: ?twin=1&rock=L|R — 낙석을 왼쪽/오른쪽 기둥 위로 강제(기본 R · 기동 검수용)
    syncDemo: false,              // v49: ?sync=1 / ?start=sync — 🔗 동기화 이동 단차 체험(테스트 세션 · 3,100점 · 랭킹/최고기록 차단)
    elevDemo: false,              // v50: ?elev=1 / ?start=elev — 엇박자 상하 미니 스텝 체험(테스트 세션 · 6,200점 · 랭킹/최고기록 차단)
    /* v53: 바나나 경제 · 20색 사다리 · 가챠 룰렛 · 일일 미션 · 상점/광고/부활 · 주간 시즌 */
    bananas: 0,                   // 보유 바나나 지갑 (localStorage mj_bananas_v53)
    furUnlockedList: ['brown'],   // v53: 사다리로 해금한 색 id 목록 — 왼쪽 1번 브라운은 무료
    unlockAll: false,             // ?unlock=1 — 전체 해금 확인용 테스트 파라미터(실제 지갑·해금 기록 미변경)
    tickets: 0,                   // 가챠권 (mj_tickets_v53)
    gachaSkinOwned: false,        // 룰렛 한정 스킨 보유 (mj_gacha_skin_v53)
    gachaAd: { day: '', adsUsed: 0 },   // 보상형 광고로 받은 가챠권 횟수 (mj_gacha_ad_v53 · KST 00:00 리셋)
    missions: null,               // 일일 미션 상태 (mj_missions_v53)
    shop: { starterPurchased: false, ownedSkins: [], singleSkinId: 'sp_dracula' },   // 상점 모의 구매 기록 (mj_shop_v53)
    adState: { runsCompleted: 0, runsSinceAd: 0 },        // 전면광고 판 수 (mj_ad_state_v53)
    reviveUsed: 0,                // 이번 판 보상형 부활 사용 횟수 (판당 1회)
    runBanked: 0,                 // 이번 판 지갑에 이미 반영한 바나나 수(부활 후 중복 누적 방지)
    runCounted: false,            // 이번 판 미션/전면광고 판 수를 이미 기록했는지
    rankDemo: false,              // ?v53demo=1 — 가득 찬 주간 TOP50 + 포디움 + 전 시즌 배지 시각 검수(프로덕션 쓰기 0)
    /* v54: 🎨 얼굴색 프리셋 · 얼굴/성별 변경권 · 데모 모드 */
    v54Demo: false,               // ?v54demo=1 — 얼굴색·변경권·9칸 룰렛 시각 검수(저장값·장수·지갑 미변경)
    /* v55: 🎟️ 쿠폰 / 선물 코드 (Supabase RPC · ?v55demo=1 모의 체험) */
    v55Demo: false,               // ?v55demo=1 — DEMO-BANANA · DEMO-SKIN · DEMO-VIP 모의 체험(저장·RPC 0)
    /* v56: 🤝 친구 초대 리워드 (Supabase RPC · ?v56demo=1 모의 체험) */
    v56Demo: false,               // ?v56demo=1 — 2/3명·대기 가챠권 1장에서 3명 🎎 한복 커플 수령까지 모의 체험(저장·RPC 0)
    faceTone: 'default',          // 현재 적용된 얼굴색 id (mj_face_tone_v54)
    facePreview: null,            // 무료 미리보기 중인 얼굴색 id (null=미리보기 없음 · 저장/소모 0)
    faceTickets: 0,               // 얼굴색 변경권 보유 장수 (mj_face_tickets_v54)
    genderTickets: 0,             // ⚥ 성별 변경권 보유 장수 (mj_gender_tickets_v54)
    genderPreview: null,          // 성별 무료 미리보기 ('m'|'f'|null)
    /* v63 (#28977·#28986·#28995): 첫 프로필 설정(닉네임 + 성별) 1회 무료 확정 여부 (mj_gender_chosen_v63) */
    genderChosen: false,          // true = 성별 확정 완료 — 이후 남↔여 변경은 성별 변경권 1장
    /* v61 (#28519 #3·#5): ✏️ 닉네임 변경권 · 저장 닉네임 (로비 편집 입력창 제거 — 변경권으로만 변경) */
    savedNick: '',                // 저장된 닉네임 (localStorage mj_nick · 첫 1회 설정 무료)
    nickTickets: 0,               // 닉네임 변경권 보유 장수 (mj_nick_tickets_v61)
    adBusy: false,                // 광고·결제 모의 진행 중 중복 클릭 방지
    interstitialBusy: false,      // v74 (#31029): 전면광고(게임오버 결과) 진행 중 락 — 보상형·결제(adBusy)와 분리
    /* v66 (#29236): 🏆 누적 점수 계정 레벨링 (+20% 복리) — 도달 거리가 아닌 판별 최종 점수 합산 EXP */
    accountXp: 0,                 // 누적 합산 EXP (localStorage mj_account_xp_v66)
    v66Demo: false,               // ?v66demo=1 — 로비 Lv.4 진행 바 + 게임오버 Lv.1→Lv.2 레벨업 연출(저장·RPC 0)
    runXpBanked: 0,               // 이번 판에서 이미 계정에 적립한 최대 점수(부활 후 델타 적립·중복 적립 방지)
    lastAccountGrant: null,       // 마지막 게임오버 EXP 적립 결과 {before,after,gained,leveledUp,levelsGained,skipped}
    /* v71 (#30422): ?nonotice=1 — 비공개 테스트 공지사항 팝업 비활성화 */
    noNotice: false
  };
  var particles = [];
  var floatTexts = [];
  var ripples = [];   // v35: 수면에 퍼지는 동심원 물결(퐁당·물속 출렁임)
  var fxRings = [];   // v35: 스페셜 스킨 점프·착지 시그니처 확산 링
  var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* ======================================================================
   *  원숭이 스프라이트 — v10 측면 카툰 치비 캐릭터 (참고 영상 f_003/f_030/f_050)
   *  오른쪽을 바라보는 둥글고 앙증맞은 3/4 측면 2등신 · 크림빛 얼굴 마스크 안에
   *  깔끔한 까만 세로 타원형 눈 2개 · 짙은 갈색(#3d2415) 라운드 외곽선
   *  · 작은 코/입 · 말린 꼬리 · 고해상도 5배 슈퍼샘플링 (v18: 네잎클로버 제거 — 오리지널 탐험가 디자인)
   *  P1: 따뜻한 황금빛 카라멜 브라운 · P2: 부드러운 소프트 코코아/밀크초코
   * ==================================================================== */
  var CHIP_DW = 80, CHIP_DH = 86, CHIP_PADX = 4, CHIP_PADY = 9;
  var CHIP_ANCHOR_X = 38, CHIP_ANCHOR_Y = 74.5;   // 디자인 좌표계의 중심 x · 발바닥 y
  var CHIP_RES = 5;                                // 디자인 단위당 5px 고해상도 슈퍼샘플링
  var CHIP_SCALE = 0.84;                           // 디자인 단위 → 월드 px
  var SPR_W = 80, SPR_H = 86, SPR_SCALE = CHIP_SCALE, SPR_CX = 38, SPR_FOOT = 73.7;

  /* v12: 고퀄 2D 카툰 원숭이 일러스트 스프라이트 (256×256 투명 PNG)
   *  - 파일: assets/monkey_p1.png(황금 카라멜) · assets/monkey_p2.png(코코아 밀크초코)
   *  - 로드 전/실패 시에는 위의 벡터 CHIBI 폴백 스프라이트를 그대로 사용한다.
   *  - 좌표 비율은 스프라이트(256px) 안에서 캐릭터의 발바닥·양손 위치를 잰 값. */
  var MONKEY_IMG_SRC = ['assets/monkey_p1.png?v=20270102v83', 'assets/monkey_p2.png?v=20270102v83'];
  /* v18: 오리지널 스킨별 256×256 투명 PNG — skin_{id}_p1/p2.png (P1 황금 카라멜 / P2 코코아) */
  var SKIN_IMG_SRC = {};
  var SKIN_IMGS = {};
  var SKIN_IMG_OK = {};
  (function () {
    for (var si = 0; si < MJ.SKINS.length; si++) {
      var sid = MJ.SKINS[si].id;
      SKIN_IMG_SRC[sid] = ['assets/skin_' + sid + '_p1.png?v=20270102v83', 'assets/skin_' + sid + '_p2.png?v=20270102v83'];
      SKIN_IMGS[sid] = [null, null];
      SKIN_IMG_OK[sid] = [false, false];
    }
  })();
  /* v34: 스페셜 커플 스킨 6종 — 남/여 전용 스프라이트 assets/sp_{id}_{m,f}.png */
  var SP_IMG_SRC = {}, SP_IMGS = {}, SP_IMG_OK = {};
  (function () {
    for (var spi = 0; spi < MJ.SPECIAL_SKINS.length; spi++) {
      var spid = MJ.SPECIAL_SKINS[spi].id, spbase = MJ.SPECIAL_SKINS[spi].spriteBase || spid;
      SP_IMG_SRC[spid] = { m: 'assets/' + spbase + '_m.png?v=20270102v83', f: 'assets/' + spbase + '_f.png?v=20270102v83' };
      SP_IMGS[spid] = { m: null, f: null };
      SP_IMG_OK[spid] = { m: false, f: false };
    }
  })();
  /* v52: 스페셜 커플 6테마 차이 키잉(Difference Keying) 자유 20색 털 색
   *  assets/diff/sp_{sid}_{m|f}_base.png  — 무채색 화이트 털 + 시그니처 눈동자 (256×256 · 발끝 y_bot=243 통일)
   *  assets/diff/sp_{sid}_{m|f}_dmask.png — 차이 키잉 정밀 털 마스크 L-채널 (옷·모자·눈·얼굴·손발·테두리 0%)
   *  4색 완성 PNG 잠금 모드를 대체한다: white = base 그대로 · 나머지 색 = lum 음영 보존 키잉 틴트 */
  var DIFF_SRC = {}, DIFF_IMGS = {}, DIFF_OK = {};
  (function () {
    for (var dsi in MJ.DIFF_COLOR_SKINS) {
      if (!Object.prototype.hasOwnProperty.call(MJ.DIFF_COLOR_SKINS, dsi)) continue;
      var dpre = MJ.DIFF_COLOR_SKINS[dsi].prefix;
      DIFF_SRC[dsi] = {}; DIFF_IMGS[dsi] = {}; DIFF_OK[dsi] = {};
      ['m', 'f'].forEach(function (gdD) {
        DIFF_SRC[dsi][gdD] = {
          base: 'assets/diff/' + dpre + '_' + gdD + '_base.png?v=20270102v83',
          mask: 'assets/diff/' + dpre + '_' + gdD + '_dmask.png?v=20270102v83'
        };
        DIFF_IMGS[dsi][gdD] = { base: null, mask: null, baseData: null, maskData: null };
        DIFF_OK[dsi][gdD] = { base: false, mask: false };
      });
    }
  })();
  function loadDiffImages() {
    for (var dsi in MJ.DIFF_COLOR_SKINS) {
      if (!Object.prototype.hasOwnProperty.call(MJ.DIFF_COLOR_SKINS, dsi)) continue;
      (function (sidD) {
        ['m', 'f'].forEach(function (gdD) {
          var st = DIFF_IMGS[sidD][gdD];
          function onDoneD() { if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderSkinGrid(); }
          var imB = new Image();
          imB.onload = function () { st.base = imB; DIFF_OK[sidD][gdD].base = true; onDoneD(); };
          imB.onerror = function () { DIFF_OK[sidD][gdD].base = false; };
          imB.src = DIFF_SRC[sidD][gdD].base;
          st.base = imB;
          var imM = new Image();
          imM.onload = function () { st.mask = imM; DIFF_OK[sidD][gdD].mask = true; onDoneD(); };
          imM.onerror = function () { DIFF_OK[sidD][gdD].mask = false; };
          imM.src = DIFF_SRC[sidD][gdD].mask;
          st.mask = imM;
        });
      })(dsi);
    }
  }
  function diffBaseImg(sid, gender) {
    var gdd = gender === 'f' ? 'f' : 'm';
    var st = DIFF_IMGS[sid] && DIFF_IMGS[sid][gdd];
    if (st && DIFF_OK[sid][gdd].base && st.base && st.base.naturalWidth) return st.base;
    return null;
  }
  function diffMaskImg(sid, gender) {
    var gdd = gender === 'f' ? 'f' : 'm';
    var st = DIFF_IMGS[sid] && DIFF_IMGS[sid][gdd];
    if (st && DIFF_OK[sid][gdd].mask && st.mask && st.mask.naturalWidth) return st.mask;
    return null;
  }

  /* ======================================================================
   *  v54: 🎨 얼굴(피부) 색상 8종 — 캐릭터별 정밀 smask 32장
   *   · assets/diff/sp_{prefix}_{m|f}_smask.png  (스페셜 6테마 × 남/여 12장)
   *   · assets/diff/skin_{sid}_{p1|p2}_smask.png (기본 스킨 10종 × P1/P2 20장)
   *   · 마스크 밖(옷·모자·눈·입·볼터치·털·드레스)은 픽셀·알파 100% 불변(번짐 0)
   *   · 휘도 보존(lum / ref_lum) 블렌딩 — 드라큘라 창백 피부도 자기 ref_lum 기준.
   * ==================================================================== */
  var FACE_MASK_SRC = {}, FACE_MASK_IMGS = {}, FACE_MASK_OK = {};
  (function () {
    for (var fsi in MJ.DIFF_COLOR_SKINS) {
      if (!Object.prototype.hasOwnProperty.call(MJ.DIFF_COLOR_SKINS, fsi)) continue;
      var fpre = MJ.DIFF_COLOR_SKINS[fsi].prefix;
      FACE_MASK_SRC[fsi] = {}; FACE_MASK_IMGS[fsi] = {}; FACE_MASK_OK[fsi] = {};
      ['m', 'f'].forEach(function (gdF) {
        FACE_MASK_SRC[fsi][gdF] = 'assets/diff/' + fpre + '_' + gdF + '_smask.png?v=20270102v83';
        FACE_MASK_IMGS[fsi][gdF] = null; FACE_MASK_OK[fsi][gdF] = false;
      });
    }
    for (var skiF = 0; skiF < MJ.SKINS.length; skiF++) {
      var skidF = MJ.SKINS[skiF].id;
      FACE_MASK_SRC['skin_' + skidF] = { p1: 'assets/diff/skin_' + skidF + '_p1_smask.png?v=20270102v83', p2: 'assets/diff/skin_' + skidF + '_p2_smask.png?v=20270102v83' };
      FACE_MASK_IMGS['skin_' + skidF] = { p1: null, p2: null };
      FACE_MASK_OK['skin_' + skidF] = { p1: false, p2: false };
    }
  })();
  function loadFaceMasks() {
    for (var fsk in FACE_MASK_SRC) {
      if (!Object.prototype.hasOwnProperty.call(FACE_MASK_SRC, fsk)) continue;
      (function (keyF) {
        for (var slotF in FACE_MASK_SRC[keyF]) {
          if (!Object.prototype.hasOwnProperty.call(FACE_MASK_SRC[keyF], slotF)) continue;
          (function (sl) {
            var im = new Image();
            im.onload = function () {
              FACE_MASK_IMGS[keyF][sl] = im; FACE_MASK_OK[keyF][sl] = true;
              if (window.__MJ && window.__MJ.refreshFaceUI) window.__MJ.refreshFaceUI();
            };
            im.onerror = function () { FACE_MASK_OK[keyF][sl] = false; };
            im.src = FACE_MASK_SRC[keyF][sl];
            FACE_MASK_IMGS[keyF][sl] = im;
          })(slotF);
        }
      })(fsk);
    }
  }
  function faceMaskFor(sid, genderOrP1) {
    sid = MJ.skinById(sid).id;
    if (MJ.isSpecialSkin(sid)) {
      var gd = (genderOrP1 === 'f') ? 'f' : 'm';
      return (FACE_MASK_OK[sid] && FACE_MASK_OK[sid][gd] && FACE_MASK_IMGS[sid][gd] && FACE_MASK_IMGS[sid][gd].naturalWidth) ? FACE_MASK_IMGS[sid][gd] : null;
    }
    var key = 'skin_' + sid, slot = (genderOrP1 === 1 || genderOrP1 === 'p2' || genderOrP1 === 'p1') ? (genderOrP1 === 2 || genderOrP1 === 'p2' ? 'p2' : 'p1') : 'p1';
    return (FACE_MASK_OK[key] && FACE_MASK_OK[key][slot] && FACE_MASK_IMGS[key][slot] && FACE_MASK_IMGS[key][slot].naturalWidth) ? FACE_MASK_IMGS[key][slot] : null;
  }
  var FACE_TINT_CACHE = {}, FACE_TINT_ORDER = [], FACE_TINT_MAX = 120;
  /* v54: 휘도 보존 얼굴색 합성 — base(256 캔버스/이미지)의 피부 픽셀에만 tone.rgb 를 입힌다 */
  function faceToneComposite(baseImg, maskImg, tone, refKey, cacheKey) {
    if (FACE_TINT_CACHE[cacheKey]) return FACE_TINT_CACHE[cacheKey];
    if (!baseImg || !maskImg || !tone || tone.id === 'default') return null;
    try {
      var cvB = document.createElement('canvas'); cvB.width = 256; cvB.height = 256;
      var cg = cvB.getContext('2d');
      cg.drawImage(baseImg, 0, 0, 256, 256);
      var bd = cg.getImageData(0, 0, 256, 256).data;
      var cvM = document.createElement('canvas'); cvM.width = 256; cvM.height = 256;
      var cgm = cvM.getContext('2d'); cgm.drawImage(maskImg, 0, 0, 256, 256);
      var md = cgm.getImageData(0, 0, 256, 256).data;
      var out = new ImageData(new Uint8ClampedArray(bd), 256, 256);
      var od = out.data;
      var refL = MJ.FACE_TONE_REF[refKey] || 0.80;
      var cr = tone.rgb || [236, 232, 224];
      for (var p = 0, n = od.length; p < n; p += 4) {
        var a = bd[p + 3]; if (a === 0) continue;
        var m = md[p] / 255; if (m <= 0) continue;
        var br = bd[p], bg = bd[p + 1], bb = bd[p + 2];
        var lum = (0.299 * br + 0.587 * bg + 0.114 * bb) / 255;
        var shade = lum / refL;
        if (shade < 0.25) shade = 0.25; else if (shade > 1.25) shade = 1.25;
        var tr = cr[0] * shade, tg = cr[1] * shade, tb = cr[2] * shade;
        var hi = shade > 1.05 ? (shade - 1.05) / 0.30 : 0;
        if (hi < 0) hi = 0; else if (hi > 1) hi = 1;
        hi *= 0.35;
        tr = tr * (1 - hi) + 255 * hi; tg = tg * (1 - hi) + 255 * hi; tb = tb * (1 - hi) + 255 * hi;
        if (tr > 255) tr = 255; if (tg > 255) tg = 255; if (tb > 255) tb = 255;
        od[p] = Math.round(br * (1 - m) + tr * m);
        od[p + 1] = Math.round(bg * (1 - m) + tg * m);
        od[p + 2] = Math.round(bb * (1 - m) + tb * m);
        /* 알파는 base 그대로 — 테두리 AA 불변 */
      }
      var cvO = document.createElement('canvas'); cvO.width = 256; cvO.height = 256;
      cvO.getContext('2d').putImageData(out, 0, 0);
      FACE_TINT_CACHE[cacheKey] = cvO;
      FACE_TINT_ORDER.push(cacheKey);
      while (FACE_TINT_ORDER.length > FACE_TINT_MAX) { var oldF = FACE_TINT_ORDER.shift(); delete FACE_TINT_CACHE[oldF]; }
      return cvO;
    } catch (e) { return null; }
  }
  /* base 완성 스프라이트에 얼굴색 프리셋을 적용 — default(무료)는 원본 피부 그대로 */
  function applyFaceToneImg(baseImg, sid, genderOrP1, furCacheTag, faceToneId) {
    var ft = MJ.normFaceToneId(faceToneId);
    if (!baseImg || ft === 'default') return baseImg;
    var mask = faceMaskFor(sid, genderOrP1);
    if (!mask) return baseImg;
    var isSp = MJ.isSpecialSkin(sid);
    var normSid = MJ.skinById(sid).id;
    var slotKey = isSp ? (genderOrP1 === 'f' ? 'f' : 'm') : ((genderOrP1 === 2 || genderOrP1 === 'p2') ? 'p2' : 'p1');
    var refKey = isSp ? (MJ.diffColorPrefix(normSid) + '_' + slotKey) : ('skin_' + normSid + '_' + slotKey);
    var cacheKey = 'face_' + normSid + '_' + slotKey + '_' + furCacheTag + '_' + ft;
    var cv = faceToneComposite(baseImg, mask, MJ.faceToneById(ft), refKey, cacheKey);
    return cv || baseImg;
  }
  /* v26: 6종 바이옴 일러스트 배경 — 1280×720 JPEG(q82, 약 70~125KB). 각 바이옴 파노라마를 패럴랙스 가로 타일링한다 */
  var BG_IMG_SRC = {
    jungle: 'assets/bg_jungle.jpg?v=20270102v83',
    maple: 'assets/bg_maple.jpg?v=20270102v83',
    graveyard: 'assets/bg_graveyard.jpg?v=20270102v83',
    pinkpeaks: 'assets/bg_pinkpeaks.jpg?v=20270102v83',
    snowglacier: 'assets/bg_snowglacier.jpg?v=20270102v83',
    volcano: 'assets/bg_volcano.jpg?v=20270102v83'
  };
  var BG_IMGS = {}, BG_IMG_OK = {};
  function loadBgImages() {
    for (var nm in BG_IMG_SRC) {
      if (!Object.prototype.hasOwnProperty.call(BG_IMG_SRC, nm)) continue;
      (function (name) {
        var im = new Image();
        im.onload = function () { BG_IMGS[name] = im; BG_IMG_OK[name] = true; };
        im.onerror = function () { BG_IMG_OK[name] = false; };
        im.src = BG_IMG_SRC[name];
        BG_IMGS[name] = im;
      })(nm);
    }
  }
  var MONKEY_IMGS = [null, null];
  var MONKEY_IMG_OK = [false, false];
  var IMG_SPR = 70;                              // 256px 스프라이트를 월드에 그리는 한 변(px)
  var IMG_FOOT_FRAC = 0.965;                     // 스프라이트 안 발바닥 y 비율
  var IMG_HAND_L = { x: 0.415, y: 0.775 };       // 화면 왼쪽 손(비율)
  var IMG_HAND_R = { x: 0.665, y: 0.775 };       // 화면 오른쪽 손(비율)
  var IMG_ANCHOR_Y = 19;                         // m.y 기준 발바닥 로컬 y
  function imgHandLocal(side) {
    var h = side > 0 ? IMG_HAND_R : IMG_HAND_L;
    return { x: (h.x - 0.5) * IMG_SPR, y: (IMG_ANCHOR_Y - IMG_FOOT_FRAC * IMG_SPR) + h.y * IMG_SPR };
  }
  function loadMonkeyImages() {
    for (var si = 0; si < MJ.SKINS.length; si++) {
      (function (sid) {
        for (var pi = 0; pi < 2; pi++) {
          (function (idx) {
            var im = new Image();
            im.onload = function () {
              SKIN_IMGS[sid][idx] = im; SKIN_IMG_OK[sid][idx] = true;
              if (sid === 'explorer') { MONKEY_IMGS[idx] = im; MONKEY_IMG_OK[idx] = true; }
              if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderSkinGrid();
            };
            im.onerror = function () { SKIN_IMG_OK[sid][idx] = false; };
            im.src = SKIN_IMG_SRC[sid][idx];
            SKIN_IMGS[sid][idx] = im;
          })(pi);
        }
      })(MJ.SKINS[si].id);
    }
    /* v34: 스페셜 스킨 12장(6종 × 남/여) 로드 */
    for (var spi = 0; spi < MJ.SPECIAL_SKINS.length; spi++) {
      (function (sid2) {
        ['m', 'f'].forEach(function (gd) {
          var im2 = new Image();
          im2.onload = function () {
            SP_IMGS[sid2][gd] = im2; SP_IMG_OK[sid2][gd] = true;
            if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderSkinGrid();
          };
          im2.onerror = function () { SP_IMG_OK[sid2][gd] = false; };
          im2.src = SP_IMG_SRC[sid2][gd];
          SP_IMGS[sid2][gd] = im2;
        });
      })(MJ.SPECIAL_SKINS[spi].id);
    }
  }
  /* v34: 스페셜 스킨 성별 이미지(로드 전/실패면 반대 성별 → null 순 폴백) */
  function specialImgFor(sid, gender) {
    sid = MJ.skinById(sid).id;
    if (!SP_IMGS[sid]) return null;
    var g = gender === 'f' ? 'f' : 'm';
    if (SP_IMG_OK[sid][g] && SP_IMGS[sid][g]) return SP_IMGS[sid][g];
    var og = g === 'f' ? 'm' : 'f';
    if (SP_IMG_OK[sid][og] && SP_IMGS[sid][og]) return SP_IMGS[sid][og];
    return null;
  }
  /* v34: 스킨 종류별 최종 스프라이트 — 스페셜은 성별(m/f) + 털 색, 기본은 P1/P2 + 털 색 (v37: 스페셜도 리컬러) */
  function spriteForMonkeyAt(sid, idx, gender, furId, total, faceTone) {
    sid = MJ.skinById(sid).id;
    if (MJ.isSpecialSkin(sid)) return specialImgForFur(sid, gender, furId, total, faceTone);
    return skinImgForFur(sid, idx, furId, total, faceTone);
  }
  /* 해당 원숭이(0=P1, 1=P2)가 입은 스킨의 이미지 — 월드가 없으면(로비) 장착 중인 스킨 */
  function monkeySkinId(idx) {
    if (world && world.monkeys && world.monkeys[idx] && world.monkeys[idx].skinId) return MJ.skinById(world.monkeys[idx].skinId).id;
    if (State.mode === 'online' && State.localIndex !== idx) return State.remoteSkin || 'explorer';
    return MJ.skinById(State.skinId).id;
  }
  function skinImgFor(sid, idx) {
    sid = MJ.skinById(sid).id;
    if (MJ.isSpecialSkin(sid)) return specialImgFor(sid, idx === 1 ? 'f' : 'm');
    return (SKIN_IMG_OK[sid] && SKIN_IMG_OK[sid][idx]) ? SKIN_IMGS[sid][idx] : null;
  }
  /* v34: 해당 원숭이(0=P1, 1=P2)의 성별('m'|'f') — 월드가 있으면 월드의 몬키, 없으면 선택값 */
  function monkeyGender(idx) {
    if (world && world.monkeys && world.monkeys[idx] && world.monkeys[idx].gender) return world.monkeys[idx].gender === 'f' ? 'f' : 'm';
    if (State.mode === 'solo') return MJ.soloGenders(State.spGender)[idx] === 'f' ? 'f' : 'm';
    if (State.mode === 'online' && State.localIndex !== idx) return State.remoteGender === 'f' ? 'f' : 'm';
    return MJ.onlineGenderFor(State.spGender, State.localIndex || 0) === 'f' ? 'f' : 'm';
  }
  /* v30: 해당 원숭이(0=P1, 1=P2)가 선택한 털 색 id — 월드가 있으면 월드의 몬키(내/상대), 없으면 내 선택 */
  function monkeyFurId(idx) {
    if (world && world.monkeys && world.monkeys[idx]) return MJ.normFurId(world.monkeys[idx].furId);
    return MJ.normFurId(State.furId);
  }

  /* ======================================================================
   *  v41: 원숭이 털 색깔(Fur Color) — 종이인형 레이어 분리 합성 (*_fur.png + *_overlay.png)
   *   · assets/skin_{id}_p{1,2}_fur.png · assets/sp_*_{m,f}_fur.png  (Layer 1, 256×256)
   *       → 색이 바뀌는 털 영역만 담긴 레이어. 털 색 리컬러(명암·잉크 어둠 보존 HSL)를 이 레이어에만 칠한다.
   *   · assets/skin_{id}_p{1,2}_overlay.png · assets/sp_*_{m,f}_overlay.png  (Layer 2, 256×256)
   *       → 절대 변색되면 안 되는 모든 픽셀(얼굴·눈·입 안·귀 안·코·볼터치·손·손가락·발·발가락·모든 의상/모자/헬멧/장식).
   *         리컬러한 fur 레이어 위에 변색 없이 원본 픽셀 그대로 덮어 그린다 → overlay 영역은 수학적으로 0px 번짐.
   *   · 합성 순서: ① fur 레이어 리컬러 → ② overlay 레이어 그대로 덮기 → ③ 동적 VFX(루돌프 빨간 코 등) 맨 마지막.
   *   · (스킨, P1/P2|성별, 색 id) 조합마다 결과 캔버스를 캐시(FUR_TINT_CACHE)해 매 프레임 재계산을 피한다.
   * ==================================================================== */
  var FUR_SRC = {};     // sid -> [{fur, ov}, {fur, ov}]
  var FUR_IMGS = {};    // sid -> [{fur, ov, n}, ...]
  var FUR_OK = {};      // sid -> [bool, bool]
  /* v41: 최종 fur 레이어 실측 기준값 [refL, refS] (명암 비율 보존용 — v57 기본 스킨 22마리 레이어 재빌드에서 재실측) */
  var FUR_REF = {
    explorer_1: [0.483, 0.526], explorer_2: [0.450, 0.406], pirate_1: [0.477, 0.526], pirate_2: [0.436, 0.424],
    frog_1: [0.473, 0.530], frog_2: [0.473, 0.527], chef_1: [0.478, 0.533], chef_2: [0.478, 0.534],
    ninja_1: [0.484, 0.539], ninja_2: [0.421, 0.392], wizard_1: [0.472, 0.533], wizard_2: [0.469, 0.538],
    strawhat_1: [0.479, 0.523], strawhat_2: [0.443, 0.414], knight_1: [0.478, 0.524], knight_2: [0.478, 0.514],
    santa_1: [0.478, 0.534], santa_2: [0.478, 0.531], royal_1: [0.479, 0.532], royal_2: [0.443, 0.440],
    astro_1: [0.503, 0.527], astro_2: [0.501, 0.361], sp_dracula_m: [0.384, 0.571], sp_dracula_f: [0.396, 0.602],
    sp_hanbok_m: [0.445, 0.522], sp_hanbok_f: [0.427, 0.440], sp_rudolph_m: [0.502, 0.538], sp_rudolph_f: [0.467, 0.413],
    sp_gentleman_m: [0.492, 0.525], sp_gentleman_f: [0.351, 0.457], sp_royal_m: [0.478, 0.528], sp_royal_f: [0.349, 0.446],
    sp_astro_sp_m: [0.506, 0.512], sp_astro_sp_f: [0.475, 0.388]
  };
  var FUR_TINT_CACHE = {};
  var FUR_TINT_ORDER = [];
  var FUR_TINT_MAX = 72;
  var _furTintReady = false;
  function hexToHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
    if (mx !== mn) {
      var d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, s, l];
  }
  function _hue2(p, q, tt) {
    tt = tt % 1; if (tt < 0) tt += 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 0.5) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  }
  (function () {
    for (var si = 0; si < MJ.SKINS.length; si++) {
      var sid = MJ.SKINS[si].id;
      FUR_SRC[sid] = [
        { fur: 'assets/skin_' + sid + '_p1_fur.png?v=20270102v83', ov: 'assets/skin_' + sid + '_p1_overlay.png?v=20270102v83' },
        { fur: 'assets/skin_' + sid + '_p2_fur.png?v=20270102v83', ov: 'assets/skin_' + sid + '_p2_overlay.png?v=20270102v83' }
      ];
      FUR_IMGS[sid] = [null, null];
      FUR_OK[sid] = [false, false];
    }
  })();
  /* v37/v41: 스페셜 커플 스킨 6종 × 남/여 12장 전용 fur/overlay 레이어 */
  var SP_FUR_SRC = {}, SP_FUR_IMGS = {}, SP_FUR_OK = {};
  (function () {
    for (var sci = 0; sci < MJ.SPECIAL_SKINS.length; sci++) {
      var spid = MJ.SPECIAL_SKINS[sci].id, spb = MJ.SPECIAL_SKINS[sci].spriteBase || spid;
      SP_FUR_SRC[spid] = {
        m: { fur: 'assets/' + spb + '_m_fur.png?v=20270102v83', ov: 'assets/' + spb + '_m_overlay.png?v=20270102v83' },
        f: { fur: 'assets/' + spb + '_f_fur.png?v=20270102v83', ov: 'assets/' + spb + '_f_overlay.png?v=20270102v83' }
      };
      SP_FUR_IMGS[spid] = { m: null, f: null };
      SP_FUR_OK[spid] = { m: false, f: false };
    }
  })();
  function loadFurLayers() {
    function loadOne(a, b, onDone) {
      var imF = new Image(), imO = new Image();
      var st = { fur: imF, ov: imO, n: 0, bad: false };
      function step() {
        st.n++;
        if (st.bad) return;
        if (st.n >= 2) { onDone(true); _furTintReady = true; if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderSkinGrid(); }
      }
      imF.onload = step; imO.onload = step;
      imF.onerror = function () { st.bad = true; onDone(false); };
      imO.onerror = function () { st.bad = true; onDone(false); };
      imF.src = a; imO.src = b;
      return st;
    }
    for (var si = 0; si < MJ.SKINS.length; si++) {
      (function (sid) {
        for (var pi = 0; pi < 2; pi++) {
          (function (idx) {
            FUR_IMGS[sid][idx] = loadOne(FUR_SRC[sid][idx].fur, FUR_SRC[sid][idx].ov, function (ok) { FUR_OK[sid][idx] = ok; });
          })(pi);
        }
      })(MJ.SKINS[si].id);
    }
    for (var sci = 0; sci < MJ.SPECIAL_SKINS.length; sci++) {
      (function (spid) {
        if (MJ.isDiffColorSkin(spid)) return;   // v52: 스페셜 6테마는 차이 키잉(base+dmask)으로 그리므로 옛 fur/overlay 리이어는 로드하지 않는다
        ['m', 'f'].forEach(function (gd) {
          SP_FUR_IMGS[spid][gd] = loadOne(SP_FUR_SRC[spid][gd].fur, SP_FUR_SRC[spid][gd].ov, function (ok) { SP_FUR_OK[spid][gd] = ok; });
        });
      })(MJ.SPECIAL_SKINS[sci].id);
    }
  }
  /* v41: Layer 1(fur) 리컬러 → Layer 2(overlay) 그대로 덮기. 실패/로드 전 null */
  function composeFurLayer(key, furIm, ovIm, ref, col) {
    if (FUR_TINT_CACHE[key]) return FUR_TINT_CACHE[key];
    try {
      if (!furIm || !furIm.naturalWidth || !ovIm || !ovIm.naturalWidth) return null;
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      var cg = cv.getContext('2d');
      cg.drawImage(furIm, 0, 0, 256, 256);
      var idata = cg.getImageData(0, 0, 256, 256);
      var px = idata.data;
      var t = hexToHsl(col.hex);
      var th = t[0] / 360, ts = t[1], tl = t[2];
      var refL = ref[0], refS = ref[1];
      var kL = tl < 0.7 ? 0.85 : 0.72;
      for (var p = 0, n = px.length; p < n; p += 4) {
        if (px[p + 3] === 0) continue;
        /* fur 레이어는 털 픽셀만 담고 있으므로 전부(가중치 1) 리컬러한다 — 알파(실루엣 AA)는 원본 그대로 */
        var r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2;
        var d = mx - mn, S = 0;
        if (d > 1e-6) S = (L > 0 && L < 1) ? d / (1 - Math.abs(2 * L - 1)) : 0;
        var nL = tl + (L - refL) * kL;
        if (nL < 0.03) nL = 0.03; else if (nL > 0.98) nL = 0.98;
        /* 어두운 윤곽선(잉크)·짙은 그림자(L<0.34)는 원래 어둠보다 밝아지지 않게 묶는다 */
        if (L < 0.34) { var inkMax = L * 1.03 + 0.015; if (nL > inkMax) nL = inkMax; }
        var nS = ts * ((S + 0.22) / (refS + 0.22)); if (nS < 0) nS = 0; else if (nS > 0.97) nS = 0.97;
        var q = nL < 0.5 ? nL * (1 + nS) : nL + nS - nL * nS;
        var pp = 2 * nL - q;
        px[p] = Math.round(_hue2(pp, q, th + 1 / 3) * 255);
        px[p + 1] = Math.round(_hue2(pp, q, th) * 255);
        px[p + 2] = Math.round(_hue2(pp, q, th - 1 / 3) * 255);
      }
      cg.putImageData(idata, 0, 0);
      /* Layer 2: overlay — 변색 없이 원본 픽셀 그대로 위에 그린다(0px 번짐 보장) */
      cg.drawImage(ovIm, 0, 0, 256, 256);
      FUR_TINT_CACHE[key] = cv;
      FUR_TINT_ORDER.push(key);
      while (FUR_TINT_ORDER.length > FUR_TINT_MAX) { var old = FUR_TINT_ORDER.shift(); delete FUR_TINT_CACHE[old]; }
      return cv;
    } catch (e) { return null; }
  }
  /* (기본 스킨, P1/P2, 색) 합성 캔버스. 레이어 로드 전/실패면 null(호출부는 원본 폴백) */
  function tintSkinCanvas(sid, idx, furId, total) {
    sid = MJ.skinById(sid).id;
    if (MJ.isSpecialSkin(sid)) return null;   // 기본 스킨 전용(스페셜은 tintSpecialCanvas)
    if (!(SKIN_IMG_OK[sid] && SKIN_IMG_OK[sid][idx])) return null;
    if (!(FUR_OK[sid] && FUR_OK[sid][idx])) return null;
    var col = MJ.resolveFurColor(sid, furId, total);
    var st = FUR_IMGS[sid][idx];
    return composeFurLayer(sid + '_' + idx + '_' + col.id, st.fur, st.ov, FUR_REF[sid + '_' + (idx + 1)] || [0.5, 0.52], col);   /* v41: _1=P1, _2=P2 (v39 의 off-by-one 수정) */
  }
  /* v52: 차이 키잉 합성 — 색마다 1회 캐시. 흰 바탕 털의 명암(lum)을 보존해 col 색을 입힌다(번짐 0) */
  function hexToRgb255(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  var DIFF_TINT_CACHE = {}, DIFF_TINT_ORDER = [], DIFF_TINT_MAX = 96;
  function composeDiffCanvas(sid, gender, col) {
    sid = MJ.skinById(sid).id;
    var gd = gender === 'f' ? 'f' : 'm';
    var key = sid + '_' + gd + '_' + col.id;
    if (DIFF_TINT_CACHE[key]) return DIFF_TINT_CACHE[key];
    try {
      var st = DIFF_IMGS[sid] && DIFF_IMGS[sid][gd];
      if (!st || !diffBaseImg(sid, gd) || !diffMaskImg(sid, gd)) return null;
      if (!st.baseData) {
        var cvB = document.createElement('canvas'); cvB.width = 256; cvB.height = 256;
        var cgb = cvB.getContext('2d'); cgb.drawImage(st.base, 0, 0, 256, 256);
        st.baseData = cgb.getImageData(0, 0, 256, 256);
      }
      if (!st.maskData) {
        var cvM = document.createElement('canvas'); cvM.width = 256; cvM.height = 256;
        var cgm = cvM.getContext('2d'); cgm.drawImage(st.mask, 0, 0, 256, 256);
        st.maskData = cgm.getImageData(0, 0, 256, 256);
      }
      var bd = st.baseData.data, md = st.maskData.data;
      var out = new ImageData(new Uint8ClampedArray(bd), 256, 256);
      var od = out.data;
      var cr = col.rgb ? col.rgb : hexToRgb255(col.hex);
      var colR = cr[0], colG = cr[1], colB = cr[2];
      for (var p = 0, n = od.length; p < n; p += 4) {
        var a = bd[p + 3];
        if (a === 0) continue;
        var m = md[p] / 255;
        if (m <= 0) continue;   // 마스크 밖(옷·눈·얼굴·테두리) = base 원판 100% 그대로
        var br = bd[p], bg = bd[p + 1], bb = bd[p + 2];
        var lum = (0.299 * br + 0.587 * bg + 0.114 * bb) / 255;
        var shade = lum / 0.90; if (shade < 0) shade = 0; else if (shade > 1.12) shade = 1.12;
        var k = 0.28 + 0.72 * (shade > 1.08 ? 1.08 : shade);
        var tr = colR * k, tg = colG * k, tb = colB * k;
        var hi = shade > 0.92 ? (shade - 0.92) / 0.20 : 0;
        if (hi < 0) hi = 0; else if (hi > 1) hi = 1;
        hi *= 0.35;
        tr = tr * (1 - hi) + 255 * hi; tg = tg * (1 - hi) + 255 * hi; tb = tb * (1 - hi) + 255 * hi;
        if (tr > 255) tr = 255; if (tg > 255) tg = 255; if (tb > 255) tb = 255;
        od[p] = Math.round(br * (1 - m) + tr * m);
        od[p + 1] = Math.round(bg * (1 - m) + tg * m);
        od[p + 2] = Math.round(bb * (1 - m) + tb * m);
        /* 알파는 base 그대로 — 테두리 AA 불변 */
      }
      var cvO = document.createElement('canvas'); cvO.width = 256; cvO.height = 256;
      cvO.getContext('2d').putImageData(out, 0, 0);
      DIFF_TINT_CACHE[key] = cvO;
      DIFF_TINT_ORDER.push(key);
      while (DIFF_TINT_ORDER.length > DIFF_TINT_MAX) { var oldK = DIFF_TINT_ORDER.shift(); delete DIFF_TINT_CACHE[oldK]; }
      return cvO;
    } catch (e) { return null; }
  }
  /* v52: 스페셜 6테마 털 색 합성 캔버스 — white 는 base 그대로, 나머지는 차이 키잉 틴트 */
  function tintDiffCanvas(sid, gender, col) {
    if (!MJ.isDiffColorSkin(sid)) return null;
    if (!col) return null;
    return composeDiffCanvas(sid, gender, col);
  }
  /* v37/v41: 스페셜 커플 스킨(남 m / 여 f) — fur/overlay 레이어 합성(레거시 경로) */
  function tintSpecialCanvas(sid, gender, furId, total) {
    sid = MJ.skinById(sid).id;
    if (!MJ.isSpecialSkin(sid)) return null;
    if (MJ.isDiffColorSkin(sid)) return null;   // v52: 스페셜 6테마는 차이 키잉 합성이 담당
    var gd = gender === 'f' ? 'f' : 'm';
    if (!(SP_IMG_OK[sid] && SP_IMG_OK[sid][gd])) return null;
    if (!(SP_FUR_OK[sid] && SP_FUR_OK[sid][gd])) return null;
    var col = MJ.resolveFurColor(sid, furId, total);
    var st = SP_FUR_IMGS[sid][gd];
    return composeFurLayer(sid + '_' + gd + '_' + col.id, st.fur, st.ov, FUR_REF[sid + '_' + gd] || [0.5, 0.52], col);
  }
  /* v37: 스페셜 스킨용 털 색 적용 스프라이트(로드 전/실패면 원본 specialImgFor 폴백) */
  function specialImgForFur(sid, gender, furId, total, faceTone) {
    sid = MJ.skinById(sid).id;
    if (!MJ.isSpecialSkin(sid)) return null;
    if (MJ.isDiffColorSkin(sid)) {
      /* v52: 차이 키잉 20색 — white = base.png 그대로(가장 선명) · 나머지 = 검증된 lum 음영 보존 틴트 */
      var dgd = gender === 'f' ? 'f' : 'm';
      var dfid = MJ.normFurId(furId == null ? 'auto' : furId);
      var baseImg, baseTag;
      if (dfid === 'white') {
        baseImg = diffBaseImg(sid, dgd) || specialImgFor(sid, gender); baseTag = 'white';
      } else {
        var dcol = MJ.resolveFurColor(sid, furId == null ? 'auto' : furId, total);
        baseImg = tintDiffCanvas(sid, dgd, dcol) || diffBaseImg(sid, dgd) || specialImgFor(sid, gender);
        baseTag = dcol.id;
      }
      /* v54: 얼굴색 프리셋 적용(기본이면 base 그대로) */
      return applyFaceToneImg(baseImg, sid, dgd, baseTag, faceTone);
    }
    var tinted = tintSpecialCanvas(sid, gender, furId == null ? 'auto' : furId, total);
    var baseL = tinted || specialImgFor(sid, gender);
    var colL = MJ.resolveFurColor(sid, furId == null ? 'auto' : furId, total);
    return applyFaceToneImg(baseL, sid, gender === 'f' ? 'f' : 'm', 'legacy_' + colL.id, faceTone);
  }
  /* 해당 원숭이(0=P1, 1=P2)가 입은 스킨 + 털 색의 스프라이트 — 합성 캔버스(못 만들면 원본 이미지) */
  function skinImgForFur(sid, idx, furId, total, faceTone) {
    sid = MJ.skinById(sid).id;
    if (MJ.isSpecialSkin(sid)) return specialImgForFur(sid, idx === 1 ? 'f' : 'm', furId, total, faceTone);
    if (!(SKIN_IMG_OK[sid] && SKIN_IMG_OK[sid][idx])) return null;
    var tinted = tintSkinCanvas(sid, idx, furId == null ? 'auto' : furId, total);
    var baseImg = tinted || SKIN_IMGS[sid][idx];
    var colS = MJ.resolveFurColor(sid, furId == null ? 'auto' : furId, total);
    return applyFaceToneImg(baseImg, sid, idx + 1, colS.id, faceTone);
  }

  var CHIBI_PALS = [
    {   // P1 — 따뜻한 황금빛 카라멜 브라운
      fur: '#ecb65e', furHi: '#fbdb98', furLo: '#cf9444', furDk: '#a8713a',
      belly: '#f6cf86', cream: '#fff5e2', creamHi: '#fffaf0', creamLo: '#eed9b8',
      earIn: '#f2b39a', earInLo: '#d98f78', blush: 'rgba(255,128,110,0.34)',
      ink: '#3d2415', eye: '#1c0f07', nose: '#8a5636', mouth: '#8a3a2a', tongue: '#ff9d86',
      scarf: '#e0492f', scarfHi: '#ff8a6a', scarfDk: '#a52f1c'
    },
    {   // P2 — 부드러운 소프트 코코아 / 밀크초코 (크림 마스크)
      fur: '#b47d56', furHi: '#d6a37c', furLo: '#93603e', furDk: '#744a2e',
      belly: '#c9996f', cream: '#fbeed8', creamHi: '#fff7e8', creamLo: '#e6cfac',
      earIn: '#e7aa8f', earInLo: '#c9836c', blush: 'rgba(255,128,110,0.34)',
      ink: '#3d2415', eye: '#1c0f07', nose: '#6c4128', mouth: '#7a2e22', tongue: '#ff9d86',
      scarf: '#3f8fd8', scarfHi: '#7fc4f5', scarfDk: '#2a65a8'
    }
  ];

  function kEll(g, cx, cy, rx, ry, rot) {
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
  }
  function kFill(g, fill, lw, stroke) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  function kStroke(g, pts, lw, col, alpha) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2;
      g.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
    }
    var last = pts[pts.length - 1];
    g.lineTo(last[0], last[1]);
    g.lineWidth = lw; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    if (alpha != null) { g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; } else g.stroke();
  }

  /* v10: 말린 꼬리 — 몸통 왼쪽 뒤쪽에서 참고 영상처럼 동그랗게 말려 들어간다 */
  function drawCuteTail(g, pal, mode) {
    var pts;
    if (mode === 'rise') {          // 홀드 상승: 꼬리가 뒤로 길게 펴진다
      pts = [[29.6, 60.0], [22.4, 62.4], [15.0, 62.0], [9.2, 58.4], [6.6, 52.4], [8.0, 46.8], [12.6, 44.6], [16.6, 47.0], [17.4, 51.0]];
    } else if (mode === 'fall') {   // 하강: 꼬리가 위로 살짝 들린다
      pts = [[29.6, 60.0], [22.6, 62.8], [15.6, 62.0], [10.6, 57.4], [10.0, 51.0], [13.6, 46.6], [18.4, 47.2], [20.0, 51.4], [17.4, 54.2]];
    } else if (mode === 'hang') {   // 매달림: 꼬리가 아래로 축 처진다
      pts = [[29.6, 60.6], [22.8, 64.8], [15.8, 66.8], [10.2, 65.6], [7.4, 61.2], [9.2, 56.8], [13.2, 56.6], [14.4, 59.6]];
    } else {                        // idle: 동그랗게 말린 꼬리
      pts = [[29.6, 60.6], [22.8, 64.0], [16.2, 64.6], [10.8, 61.8], [8.6, 56.6], [10.4, 51.6], [15.0, 49.6], [19.2, 52.0], [20.2, 56.2], [17.4, 59.2], [14.4, 57.6], [14.2, 54.6]];
    }
    kStroke(g, pts, 8.0, pal.ink);
    kStroke(g, pts, 5.0, pal.fur);
    kStroke(g, [[pts[2][0] + 0.2, pts[2][1] - 1.0], [pts[3][0], pts[3][1] - 0.8], [pts[4][0], pts[4][1] - 0.4]], 1.3, pal.furHi);
  }

  function drawCuteArm(g, pal, sx, sy, hx, hy, handR) {
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy);
    g.lineWidth = 7.6; g.strokeStyle = pal.ink; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy);
    g.lineWidth = 4.6; g.strokeStyle = pal.fur; g.lineCap = 'round'; g.stroke();
    kEll(g, hx, hy, handR, handR, 0); kFill(g, pal.fur, 2.0, pal.ink);
    kEll(g, hx - handR * 0.22, hy - handR * 0.26, handR * 0.42, handR * 0.36, 0); kFill(g, pal.furHi, 0);
  }

  /* 짧은 다리와 동그란 발 (참고 영상처럼 황금빛 털 발) */
  function drawCuteLegs(g, pal, pose) {
    var lx = 33.4, rx = 43.4, fy = 74.4;
    var ldx = 0, rdx = 0, lift = 0;
    if (pose === 'rise') { ldx = -2.2; rdx = -1.6; lift = 1.4; }
    else if (pose === 'fall') { ldx = -1.0; rdx = 1.2; lift = 0.6; }
    else if (pose === 'hang') { ldx = -0.4; rdx = 0.6; lift = 0; }
    var feet = [[lx + ldx, fy - lift, 5.0], [rx + rdx, fy - lift, 5.1]];
    for (var i = 0; i < feet.length; i++) {
      var fx = feet[i][0], fyy = feet[i][1], fr = feet[i][2];
      kEll(g, fx, fyy - 7.2, 3.5, 4.6, 0); kFill(g, pal.fur, 2.6, pal.ink);
      kEll(g, fx + 1.2, fyy - 3.0, fr, 3.1, 0); kFill(g, pal.fur, 2.6, pal.ink);
      kEll(g, fx + 1.6, fyy - 3.9, fr * 0.5, 1.2, -0.05); kFill(g, pal.furHi, 0);
      g.strokeStyle = pal.ink; g.lineWidth = 1.0; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fx + 2.6, fyy - 2.0); g.lineTo(fx + 2.7, fyy - 0.5);
      g.moveTo(fx + 4.3, fyy - 2.3); g.lineTo(fx + 4.5, fyy - 1.0);
      g.stroke();
    }
  }

  /* v10: 오른쪽을 바라보는 둥글고 앙증맞은 3/4 측면 치비 원숭이 (이미지 로드 전/실패 시 폴벡)
   *  pose: 'idle' | 'rise'(홀드 상승) | 'fall'(하강) | 'hang'(매달림) */
  function drawChibiMonkey(g, pal, pose) {
    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (pose === 'air') pose = 'fall';
    var isRise = pose === 'rise', isFall = pose === 'fall', isHang = pose === 'hang';
    var HX = 38.6, HY = 31.6, HRX = 20.2, HRY = 18.3;

    // 1) 꼬리 (몸통·머리 뒤)
    drawCuteTail(g, pal, isHang ? 'hang' : (isRise ? 'rise' : (isFall ? 'fall' : 'idle')));

    // 2) 뒤쪽 팔 (몸통 뒤)
    if (isRise) drawCuteArm(g, pal, 33.4, 52.6, 25.0, 57.4, 2.5);
    else if (isFall) drawCuteArm(g, pal, 33.4, 51.8, 28.8, 43.0, 2.5);
    else if (isHang) drawCuteArm(g, pal, 35.0, 47.0, 36.2, 15.5, 2.6);
    else drawCuteArm(g, pal, 32.6, 53.2, 28.6, 60.4, 2.5);

    // 3) 다리·발
    drawCuteLegs(g, pal, pose);

    // 4) 몸통 (머리보다 아담한 둥근 물방울 몸)
    g.beginPath();
    g.moveTo(38.8, 46.6);
    g.bezierCurveTo(46.8, 46.6, 50.6, 52.0, 50.2, 59.2);
    g.bezierCurveTo(49.8, 66.0, 45.2, 70.2, 38.6, 70.2);
    g.bezierCurveTo(31.8, 70.2, 27.4, 65.6, 27.4, 58.8);
    g.bezierCurveTo(27.4, 51.8, 31.8, 46.6, 38.8, 46.6);
    g.closePath();
    kFill(g, pal.fur, 2.9, pal.ink);
    // 밝은 배 (앞쪽)
    kEll(g, 42.4, 61.8, 4.9, 6.3, 0.08); kFill(g, pal.belly, 0);
    // 몸통 왼쪽 하이라이트
    g.beginPath(); g.ellipse(31.6, 54.4, 2.4, 5.0, 0.35, Math.PI * 1.02, Math.PI * 1.66);
    g.lineWidth = 1.6; g.strokeStyle = pal.furHi; g.stroke();

    // 5) 앞쪽 팔 (몸통 앞)
    if (isRise) drawCuteArm(g, pal, 45.0, 52.0, 56.8, 50.0, 2.6);
    else if (isFall) drawCuteArm(g, pal, 45.4, 51.8, 52.6, 42.4, 2.6);
    else if (isHang) drawCuteArm(g, pal, 42.4, 47.0, 43.6, 15.5, 2.6);
    else drawCuteArm(g, pal, 45.2, 53.2, 51.0, 60.2, 2.6);

    // 6) 머리 (큼직한 둥근 머리)
    kEll(g, HX, HY, HRX, HRY, 0);
    kFill(g, pal.fur, 3.0, pal.ink);

    // 7) 크림빛 얼굴 마스크 (오른쪽 앞부분) — 머리 안쪽에만 그려지도록 클립
    g.save();
    kEll(g, HX, HY, HRX - 0.3, HRY - 0.3, 0);
    g.clip();
    kEll(g, 44.2, 33.4, 12.6, 13.6, 0); kFill(g, pal.cream, 0);
    kEll(g, 51.4, 37.6, 6.8, 8.4, 0); kFill(g, pal.cream, 0);
    kEll(g, 45.4, 24.0, 6.4, 2.4, -0.2); kFill(g, pal.creamHi, 0);
    kEll(g, 41.6, 44.4, 4.6, 2.2, 0.1); kFill(g, pal.creamLo, 0);
    kEll(g, 37.8, 40.8, 2.9, 1.9, -0.12); kFill(g, pal.blush, 0);
    g.restore();
    // 머리 외곽선 정리
    kEll(g, HX, HY, HRX, HRY, 0); kFill(g, null, 3.0, pal.ink);

    // 8) 귀 (3/4 측면 — 머리 왼쪽 뒤쪽에 보이는 한쪽 귀)
    kEll(g, 24.0, 34.6, 6.2, 6.6, 0); kFill(g, pal.fur, 2.3, pal.ink);
    kEll(g, 24.3, 34.9, 3.9, 4.1, 0); kFill(g, pal.earIn, 0);
    g.beginPath(); g.ellipse(24.5, 35.1, 2.8, 2.9, 0, Math.PI * 0.1, Math.PI * 0.85);
    g.lineWidth = 1.2; g.strokeStyle = pal.earInLo; g.stroke();
    kEll(g, 22.9, 33.3, 1.1, 0.95, 0); kFill(g, 'rgba(255,255,255,0.5)', 0);

    // 9) 머리 꼭대기 잔털 (작게 오른쪽으로 휘는 한 가닥)
    g.beginPath();
    g.moveTo(49.4, 16.6);
    g.quadraticCurveTo(51.8, 14.6, 53.4, 15.8);
    g.quadraticCurveTo(52.2, 16.4, 51.8, 18.2);
    g.closePath();
    kFill(g, pal.fur, 2.0, pal.ink);

    // 10) 눈 — 깔끔한 까만 세로 타원형 2개 (+ 윗부분 아주 작은 하이라이트)
    var gx = 0, gy = 0;
    if (isRise) { gx = 0.45; gy = -0.6; }
    else if (isFall) { gx = 0.3; gy = 0.65; }
    else if (isHang) { gx = 0.15; gy = -0.35; }
    var e1x = 41.6 + gx, e2x = 49.0 + gx, eyc = 31.8 + gy;
    kEll(g, e1x, eyc, 2.55, 4.0, 0); kFill(g, pal.eye, 0);
    kEll(g, e2x, eyc, 2.3, 3.7, 0); kFill(g, pal.eye, 0);
    kEll(g, e1x - 0.8, eyc - 1.55, 0.72, 0.95, 0); kFill(g, 'rgba(255,255,255,0.9)', 0);
    kEll(g, e2x - 0.72, eyc - 1.45, 0.62, 0.85, 0); kFill(g, 'rgba(255,255,255,0.85)', 0);

    // 11) 작은 둥근 코 · 입
    kEll(g, 53.2, 35.8, 1.15, 0.85, 0); kFill(g, pal.nose, 0);
    if (isRise || isFall) {
      kEll(g, 52.6, 40.2, 1.7, 2.0, 0); kFill(g, pal.mouth, 1.0, pal.ink);
      kEll(g, 52.4, 41.2, 0.9, 0.8, 0); kFill(g, pal.tongue, 0);
    } else if (isHang) {
      kEll(g, 52.6, 39.8, 1.1, 1.4, 0); kFill(g, pal.mouth, 0.9, pal.ink);
    } else {
      g.beginPath();
      g.moveTo(50.9, 39.0); g.quadraticCurveTo(52.2, 40.6, 53.6, 39.1);
      g.lineWidth = 1.1; g.strokeStyle = pal.mouth; g.stroke();
    }

    // 12) v18: 머리 꼭대기 잔털 한 가닥 (네잎클로버 제거 — 오리지널 디자인)
    g.beginPath();
    g.moveTo(43.6, 13.6);
    g.quadraticCurveTo(45.4, 10.6, 48.2, 11.4);
    g.quadraticCurveTo(46.6, 12.6, 46.2, 15.0);
    g.closePath();
    kFill(g, pal.fur, 2.0, pal.ink);

    g.restore();
  }

  var SPRITES = [null, null];
  function buildMonkeySprite(pal, pose) {
    var cv = document.createElement('canvas');
    cv.width = CHIP_DW * CHIP_RES; cv.height = CHIP_DH * CHIP_RES;
    var g = cv.getContext('2d');
    g.imageSmoothingEnabled = true;
    try { g.imageSmoothingQuality = 'high'; } catch (e) {}
    g.scale(CHIP_RES, CHIP_RES);
    g.translate(CHIP_PADX, CHIP_PADY);
    drawChibiMonkey(g, pal, pose);
    return cv;
  }

  var BANANA_SPRITE = null;

  function buildSprites() {
    SPRITES = [null, null];
    for (var i = 0; i < 2; i++) {
      SPRITES[i] = {
        idle: buildMonkeySprite(CHIBI_PALS[i], 'idle'),
        rise: buildMonkeySprite(CHIBI_PALS[i], 'rise'),
        fall: buildMonkeySprite(CHIBI_PALS[i], 'fall'),
        air: buildMonkeySprite(CHIBI_PALS[i], 'fall'),
        hang: buildMonkeySprite(CHIBI_PALS[i], 'hang')
      };
    }
  }

  /* ======================================================================
   *  캔버스 크기 / 좌표계
   * ==================================================================== */
  function fitCanvas() {
    /* v83: 메인 게임 캔버스 DPR 상한 3→2 — 고DPI 폰(갤럭시 S21·Z 플립7 등)에서 픽셀 채움 비용을 최대 ~55% 절감(룰렛 휠·로비 프리뷰는 기존 해상도 유지) */
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var cssW = window.innerWidth, cssH = window.innerHeight;
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    var aspect = cssW / Math.max(1, cssH);
    if (aspect >= 1) {
      // 가로/정사각 화면
      view.h = 540;
      view.w = clamp(540 * aspect, 560, 1200);
    } else {
      // 세로(모바일) 화면: 시야가 화면을 가득 채우는 세로형 창 (남는 여백 없이)
      // v7: 430→450 — 캐릭터와 발판이 조금 더 아담하게 보이고 시야가 답답하지 않도록
      view.w = 450;
      view.h = clamp(450 / aspect, 540, 1180);
      if (450 / aspect < 540) view.w = clamp(540 * aspect, 360, 450);
    }
    view.scale = Math.min(cssW / view.w, cssH / view.h);
    view.offX = (cssW - view.w * view.scale) / 2;
    view.offY = (cssH - view.h * view.scale) / 2;
    view.cssW = cssW; view.cssH = cssH; view.dpr = dpr;
    view.baseW = view.w; view.baseH = view.h;   // v52: 세로 화면 sync 줌 아웃 기준 크기
    view.zoomK = 1; view.zoomedByGame = false;
  }
  window.addEventListener('resize', fitCanvas);
  window.addEventListener('resize', function () { try { fitPodiumNames(); } catch (eFit2) {} });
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
   *  v83: 그라데이션 캐시 — drawScene 핫패스에서 매 프레임 createLinearGradient /
   *  createRadialGradient 로 새 객체를 만들지 않고 (컨텍스트 + 키) 로 재사용한다.
   *  · 캔버스 그라데이션 좌표는 '칠하는 시점의 사용자 좌표계' 로 해석된다(Chromium 실측) —
   *    같은 숫자 좌표·스톱이면 다른 translate(다른 발판·다른 위치)에서도 그대로 재사용한다.
   *  · 좌표·알파가 매 프레임 변하는 애니메이션 그라데이션(호흡 글로우·카메라 추적 배경)은 캐시하지 않는다.
   *  · 키에는 좌표를 바꾸는 모든 이산 값(치수·바이옴/스타일·색상 플래그)을 포함한다.
   *  · 움직이는 발판(p.move/p.pend)처럼 좌표가 매 프레임 바뀌는 것은 호출부에서 캐시를 건너뛴다.
   * ==================================================================== */
  var _gradCacheByCtx = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;
  var _gradCacheMaps = [];
  var GRAD_CACHE_MAX = 900;
  var GRAD_STATS = { built: 0, reused: 0, maxSize: 0 };
  function gradCacheMap(g) {
    if (!_gradCacheByCtx) return null;
    var m = _gradCacheByCtx.get(g);
    if (!m) { m = new Map(); _gradCacheByCtx.set(g, m); _gradCacheMaps.push(m); }
    return m;
  }
  function gradLinearCached(g, key, x0, y0, x1, y1) {
    var m = gradCacheMap(g);
    if (m) { var hit = m.get(key); if (hit) { GRAD_STATS.reused++; return hit; } }
    var gr = g.createLinearGradient(x0, y0, x1, y1);
    for (var i = 6; i + 1 < arguments.length; i += 2) gr.addColorStop(arguments[i], arguments[i + 1]);
    GRAD_STATS.built++;
    if (m) {
      if (m.size >= GRAD_CACHE_MAX) m.delete(m.keys().next().value);
      m.set(key, gr);
      if (m.size > GRAD_STATS.maxSize) GRAD_STATS.maxSize = m.size;
    }
    return gr;
  }
  function gradRadialCached(g, key, x0, y0, r0, x1, y1, r1) {
    var m = gradCacheMap(g);
    if (m) { var hit = m.get(key); if (hit) { GRAD_STATS.reused++; return hit; } }
    var gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1);
    for (var i = 8; i + 1 < arguments.length; i += 2) gr.addColorStop(arguments[i], arguments[i + 1]);
    GRAD_STATS.built++;
    if (m) {
      if (m.size >= GRAD_CACHE_MAX) m.delete(m.keys().next().value);
      m.set(key, gr);
      if (m.size > GRAD_STATS.maxSize) GRAD_STATS.maxSize = m.size;
    }
    return gr;
  }
  function gradCacheSize() {
    var n = 0;
    for (var i = 0; i < _gradCacheMaps.length; i++) n += _gradCacheMaps[i].size;
    return n;
  }
  function gradCacheClear() {
    if (_gradCacheByCtx) { try { _gradCacheByCtx = new WeakMap(); } catch (e) {} }
    _gradCacheMaps = [];
  }

  /* ======================================================================
   *  토스트 · 파티클 · 플로팅 텍스트
   * ==================================================================== */
  function toast(text, cls, life) {
    var d = document.createElement('div');
    d.className = 'toast' + (cls ? ' ' + cls : '');
    /* v62 (#28726): OS 이모티콘 0개 — 이모지는 전용 아이콘으로 치환하고 HTML로 표시 */
    d.innerHTML = v62Fix(escHtml(String(text == null ? '' : text)));
    var ms = life || 1800;
    d.style.setProperty('--life', (ms / 1000) + 's');
    elToasts.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, ms + 500);
  }
  /* v52 (#26307): 순수 시각 효과(파티클·반짝임·버스트)만 +10% —
   *  탄성 줄·짚라인 케이블·바람 줄기·화염 기둥(drawFireColumn) 등 '줄기/선/기둥'은 건드리지 않는다 */
  var VFX_BOOST = 1.10;
  function vfxCount(n) { return Math.max(1, Math.round(n * VFX_BOOST)); }
  function spawnParticle(x, y, vx, vy, life, color, size, gravity, shape) {
    /* v52: 크기·수명·초기 속도를 1.10× (수량은 호출부에서 vfxCount 로 반올림) */
    particles.push({ x: x, y: y, vx: vx * VFX_BOOST, vy: vy * VFX_BOOST, life: life * VFX_BOOST, max: life * VFX_BOOST, color: color, size: size * VFX_BOOST, g: gravity == null ? 600 : gravity, shape: shape || 'circle', rot: Math.random() * 6.28 });
  }
  function spawnBurst(x, y, n, color) {
    var nb = vfxCount(n);
    for (var i = 0; i < nb; i++) {
      var a = Math.random() * 6.283, sp = 60 + Math.random() * 220;
      spawnParticle(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 60, 0.45 + Math.random() * 0.4, color, 2.5 + Math.random() * 3, 500, 'star');
    }
  }
  function spawnRing(x, y, color) {
    var nr = vfxCount(12);
    for (var i = 0; i < nr; i++) {
      var a = (i / nr) * 6.283;
      spawnParticle(x, y, Math.cos(a) * 210, Math.sin(a) * 210, 0.33, color, 3.5, 0, 'circle');
    }
  }
  function spawnDust(x, y, n, col) {
    var nd = vfxCount(n);
    for (var i = 0; i < nd; i++) {
      spawnParticle(x + (Math.random() - 0.5) * 22, y, (Math.random() - 0.5) * 150, -20 - Math.random() * 80, 0.35 + Math.random() * 0.25, col || 'rgba(255,255,255,0.8)', 3, 140, 'circle');
    }
  }
  function spawnJumpDust(m, e) {
    spawnDust(m.x, m.y + m.halfH, 5);
    /* v35: 이륙 순간 위로 폭발하는 작은 먼지 퍼프 — 상승 스트레치와 짝을 이룬다 */
    for (var jd = 0; jd < vfxCount(4); jd++) {
      spawnParticle(m.x + (Math.random() - 0.5) * 18, m.y + m.halfH - 1, (Math.random() - 0.5) * 80, -60 - Math.random() * 90, 0.26 + Math.random() * 0.16, 'rgba(255,250,235,0.85)', 2.0 + Math.random() * 1.8, -120, 'circle');
    }
    if (e && e.mult > 1) spawnRing(m.x, m.y, 'rgba(255,225,90,0.85)');
  }
  /* v35: 스페셜 스킨 전용 점프·착지 시그니처 버스트 — 테마 확산 링 3겹 + 테마 입자 방사 */
  var SP_BURST_K = { dracula: [0, 0, 1, 0, 0], hanbok: [0, 1, 0, 0], rudolph: [0, 1, 1, 0], gentleman: [0, 1, 0, 0], royal: [1, 0, 2, 0], astro_sp: [0, 1, 3, 0] };
  function spawnSpecialBurst(idx, x, y, kind) {
    var sid = monkeySkinId(idx);
    if (!MJ.isSpecialSkin(sid)) return false;
    var gd = monkeyGender(idx), pal = spTrailPal(sid, gd);
    if (!pal) return false;
    var theme = sid.indexOf('sp_') === 0 ? sid.slice(3) : sid;
    var isJump = kind !== 'land';
    /* v36: 착지 버스트는 v35의 약 절반(반지름·투명도 50%, 입자 20→10)으로 줄이고 원숭이 뒤 레이어에 그린다 —
     *      얼굴·의상을 가리지 않으면서도 반짝임은 남긴다. 점프 버스트는 ~25%만 부드럽게. */
    if (isJump) {
      spawnFxRing(x, y, 'rgba(' + pal.glow + ',0.70)', 38, 0.42, 2.9, 0, true);
      spawnFxRing(x, y, 'rgba(' + pal.a + ',0.66)', 24, 0.30, 2.1, 0.05, true);
      spawnFxRing(x, y, 'rgba(' + pal.b + ',0.50)', 52, 0.50, 1.7, 0.10, true);
    } else {
      spawnFxRing(x, y, 'rgba(' + pal.glow + ',0.48)', 29, 0.34, 2.3, 0, true);
      spawnFxRing(x, y, 'rgba(' + pal.a + ',0.45)', 19, 0.26, 1.5, 0.04, true);
      spawnFxRing(x, y, 'rgba(' + pal.b + ',0.36)', 40, 0.42, 1.2, 0.08, true);
    }
    var ks = SP_BURST_K[theme] || [0, 1];
    var n = isJump ? vfxCount(12) : vfxCount(10);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + idx * 0.7 + (Math.random() - 0.5) * 0.35;
      var spd, vx, vy, lf, sz, gv, oy;
      if (isJump) {
        spd = 140 + Math.random() * 230;
        vx = Math.cos(a) * spd; vy = Math.sin(a) * spd * 0.72 - 60;
        lf = 0.46 + Math.random() * 0.34; sz = 5.5 + Math.random() * 3.5; gv = 80; oy = y + Math.sin(a) * 6;
      } else {
        /* 착지: 발밑에서 바깥·아래쪽으로만 작게 퍼지는 입자 — 얼굴 위로 솟지 않는다 */
        spd = 70 + Math.random() * 120;
        var ca = Math.cos(a);
        vx = ca * spd; vy = Math.abs(Math.sin(a)) * spd * 0.45 + 12;
        lf = 0.30 + Math.random() * 0.26; sz = 3.8 + Math.random() * 2.6; gv = 120; oy = y - 1 - Math.random() * 2;
      }
      particles.push({
        x: x + Math.cos(a) * (isJump ? 9 : 6), y: oy, vx: vx * VFX_BOOST, vy: vy * VFX_BOOST,
        life: lf * VFX_BOOST, max: lf * VFX_BOOST, color: '#fff', size: sz * VFX_BOOST, g: gv, back: true,
        shape: 'spvfx', spSid: sid, spF: gd === 'f', spK: ks[i % ks.length], rot: Math.random() * 6.28, spin: (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 2.2)
      });
    }
    return true;
  }
  function addFloatText(x, y, text, color) { floatTexts.push({ x: x, y: y, text: text, color: color || '#fff', life: 1.1, max: 1.1 }); }
  /* v35: 수면 동심원 물결 — delay 후 퍼지며 옅어진다(수면은 타원형으로 그린다) */
  function spawnRipple(x, y, color, maxR, life, delay, width) {
    var lf = (life || 0.66) * VFX_BOOST;
    ripples.push({ x: x, y: y, color: color || 'rgba(228,249,255,0.95)', r0: 6, r1: (maxR || 46) * VFX_BOOST, life: lf, max: lf, delay: delay || 0, width: (width || 2.6) * VFX_BOOST });
  }
  /* v35: 스페셜 스킨 전용 원형 확산 링(점프·착지 시그니처 버스트) */
  function spawnFxRing(x, y, color, maxR, life, width, delay, back) {
    var lf = (life || 0.46) * VFX_BOOST;
    fxRings.push({ x: x, y: y, color: color || 'rgba(255,255,255,0.9)', r0: 8, r1: (maxR || 44) * VFX_BOOST, life: lf, max: lf, delay: delay || 0, width: (width || 3.6) * VFX_BOOST, back: !!back });
  }
  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= (1 - 1.2 * dt);
      if (p.spin) p.rot += p.spin * dt;
    }
    for (var j = floatTexts.length - 1; j >= 0; j--) {
      var f = floatTexts[j];
      f.life -= dt; f.y -= 42 * dt;
      if (f.life <= 0) floatTexts.splice(j, 1);
    }
    for (var ri = ripples.length - 1; ri >= 0; ri--) {
      var rp = ripples[ri];
      if (rp.delay > 0) { rp.delay -= dt; continue; }
      rp.life -= dt;
      if (rp.life <= 0) ripples.splice(ri, 1);
    }
    for (var fi = fxRings.length - 1; fi >= 0; fi--) {
      var fr = fxRings[fi];
      if (fr.delay > 0) { fr.delay -= dt; continue; }
      fr.life -= dt;
      if (fr.life <= 0) fxRings.splice(fi, 1);
    }
  }
  function spawnConfetti() {
    if (!world) return;
    var cols = ['#ffd84d', '#ff8c42', '#2fd6d3', '#7ef0a6', '#ff9ad2', '#fff'];
    for (var i = 0; i < vfxCount(80); i++) {
      var cx = cam.x + Math.random() * view.w;
      spawnParticle(cx, cam.y - 20 + Math.random() * 80, (Math.random() - 0.5) * 120, 60 + Math.random() * 180, 1.6 + Math.random() * 1.2, cols[i % cols.length], 3 + Math.random() * 4, 160, 'rect');
    }
  }

  /* ======================================================================
   *  카메라 — v14: 고저차 큰 통합 맵에 맞춘 '지면(발판) 기준' 부드러운 Y 추적 + 매끄러운 X 스크롤
   *   - 세로(Y) 목표는 원숭이 중심이 아니라 '원숭이 발밑 발판의 높이'다.
   *     → 같은 발판 위 점프 중에는 목표가 변하지 않으므로 camY 출렁임(멀미) 0.
   *     → 더 높은 발판으로 건너뛰거나 낙하할 때만 목표가 바뀌고, 지수 스무딩(시정수 0.30s) +
   *       속도 상한(상승 520px/s · 하강 820px/s)으로 부드럽게 따라간다.
   *   - 기본 지면/발판 윗선은 화면 아래 1/3 선(화면 높이의 66% 지점)에 놓인다.
   * ==================================================================== */
  var GROUND_REF = 540;        // 기본 지면 높이(통합 Stage 1 출발 지면)
  var CAM_Y_FRAC = 0.66;       // 발판 윗선이 놓이는 화면 세로 비율(위에서부터 66% = 아래 1/3 선 부근)

  function camYForAnchor(anchor) {
    return anchor - view.h * CAM_Y_FRAC;
  }

  /* v14: 화면 초점 원숭이의 '발밑 지면' 높이.
   *  - 착지해 있으면 딛고 있는 발판 윗면 y.
   *  - 공중이면 원숭이 바로 아래(가로 범위가 겹치는)에 있는 가장 가까운 발판의 윗면 y.
   *    (올라가는 점프 중에는 출발 발판이 그대로 잡혀 목표가 변하지 않고, 더 높은 발판 위로
   *     넘어가거나 낙하하며 아래 발판 위로 들어설 때만 목표가 바뀐다.)
   *  - 매달림이거나 아래에 발판이 전혀 없으면 null. */
  function platformBelowY(m) {
    var lv = curLevel();
    if (m.onGround && m.standingPlat >= 0) {
      // 발판은 id로 찾는다 — v17부터 체크포인트 뒤쪽 발판이 정리(prune)되어 배열 인덱스 ≠ id가 될 수 있다
      var sp = MJ.platById(lv, m.standingPlat);
      if (sp) return sp.y;
    }
    if (m.hanging) return null;
    var feet = m.y + m.halfH;
    var best = null;
    for (var k = 0; k < lv.platforms.length; k++) {
      var q = lv.platforms[k];
      if (m.x + m.halfW > q.x && m.x - m.halfW < q.x + q.w) {
        if (q.y >= feet - 4) { if (best == null || q.y < best) best = q.y; }
      }
    }
    return best;
  }

  /* 화면 초점 원숭이 (1인: 앞선 주자 / 온라인: 내 원숭이) */
  function focusMonkey() {
    if (!world) return null;
    if (State.mode === 'online') return world.monkeys[State.localIndex === 1 ? 1 : 0];
    var a = world.monkeys[0], b = world.monkeys[1];
    return a.x >= b.x ? a : b;
  }

  /* 현재 카메라 세로 기준(anchor)이 가야 할 발판 높이.
   *  - 초점 원숭이의 발밑 지면 → 없으면 파트너의 발밑 지면 → 둘 다 없으면 null(이전 값 유지).
   *  - 한 명이 매달려 있으면 화면을 조금 더 내려 둘 다 보이게 한다(매달린 원숭이 y - 110). */
  function stageAnchorTarget() {
    if (!world) return GROUND_REF;
    var fm = focusMonkey();
    var om = world.monkeys[0] === fm ? world.monkeys[1] : world.monkeys[0];
    var fy = platformBelowY(fm);
    if (fy == null) fy = platformBelowY(om);
    if (fy == null) return null;
    for (var i = 0; i < 2; i++) {
      var m = world.monkeys[i];
      if (m.hanging) fy = Math.max(fy, m.y - 110);
    }
    return fy;
  }

  /* v17b: 1인 모드 전용 세로(Y) 기준 — '발이 붙은 발판'이 바뀔 때만 목표가 변한다.
   *  - 공중에 뜬 원숭이의 아래 발판을 미리 좇던 platformBelowY 추적을 1인 모드에서는 쓰지 않는다
   *    → 점프·체공 중에는 목표가 변하지 않아 공중 점프마다 cam.y가 출렁이지 않는다.
   *  - 둘 다 서 있으면 더 낮은(화면 아래쪽) 발판을 기준으로 삼아 고저차가 커도 둘 다 화면에 들어온다.
   *  - 둘 다 공중/매달림이면 null → 이전 anchor 유지(낙하 안전선은 updateCamera가 보정).
   *  - 매달린 원숭이가 있으면 화면을 조금 내려 둘 다 보이게 한다(기존 규칙 유지). */
  function soloAnchorTarget() {
    if (!world) return GROUND_REF;
    var lv = curLevel();
    var gy = null;
    for (var j = 0; j < 2; j++) {
      var m = world.monkeys[j];
      if (!m.onGround || m.hanging || m.standingPlat < 0) continue;
      var p = MJ.platById(lv, m.standingPlat);
      if (!p) continue;
      if (gy == null || p.y > gy) gy = p.y;
    }
    if (gy == null) return null;
    for (var i = 0; i < 2; i++) {
      var mm = world.monkeys[i];
      if (mm.hanging) gy = Math.max(gy, mm.y - 110);
    }
    return gy;
  }

  function nearestGroundAnchor() {
    if (!world) return GROUND_REF;
    var fm = focusMonkey();
    var best = null, bestD = 1e9;
    var lvN = curLevel();
    for (var k = 0; k < lvN.platforms.length; k++) {
      var p = lvN.platforms[k];
      if (fm.x >= p.x - 6 && fm.x <= p.x + p.w + 6) {
        var d = Math.abs(p.y - (fm.y + fm.halfH));
        if (d < bestD) { bestD = d; best = p.y; }
      }
    }
    return best == null ? GROUND_REF : best;
  }

  /* v10: 카메라 가로(X) 타겟 — 두 원숭이의 중간이 아니라 '내가 보는 원숭이'가 화면 가로 중앙(45%)에 오도록.
   *  - 온라인 2인(mode === 'online'): 각자의 폰에서 자기 원숭이(localIndex)가 중앙 — 호스트는 P1, 게스트는 P2!
   *  - 1인 플레이(mode === 'solo'): 두 마리 중 앞선 주자(max x)가 중앙.
   *  세로(Y)는 v14의 지면 기준 부드러운 추적을 쓴다. */
  function cameraFocusX() {
    var a = world.monkeys[0], b = world.monkeys[1];
    if (State.mode === 'online') return world.monkeys[State.localIndex === 1 ? 1 : 0].x;
    return a.x >= b.x ? a.x : b.x;
  }

  var CAM_Y_TAU = 0.30;        // 세로 추적 시정수(초)
  var CAM_Y_MAX_UP = 520;      // anchor 감소(화면 상승) 최대 속도 px/s
  var CAM_Y_MAX_DOWN = 820;    // anchor 증가(화면 하강·낙하 추적) 최대 속도 px/s
  var CAM_X_FRAC = 0.45;       // 기준 원숭이가 놓이는 화면 가로 비율
  var CAM_SOLO_KX = 12;        // v17b: 1인 모드 가로 추적 이득(1/s) — 앞선 캐릭터를 빠르게 따라가 기준점에 고정
  var CAM_SOLO_EDGE = 0.10;    // v17b: 선두가 화면 왼쪽 이 비율 안쪽까지 밀려날 때만 후퇴 허용
  var CAM_SOLO_BACK_K = 6.0;   // v17b: 안전 후퇴 이득(1/s)
  var CAM_ANCHOR_MAX = 760;    // v24: 세로 카메라 기준 상한 — 낙하·매달림을 끝없이 따라 내려가지 않게 고정

  /* v24: 공중 추락 사망선 갱신 — 화면 하단(뷰포트 바닥)보다 FALL_MARGIN 만큼 더 아래.
   *  카메라 anchor 가 CAM_ANCHOR_MAX 에서 멈추므로 사망선도 끝없이 내려가지 않는다.
   *  (v23은 레벨 고정 deathY=700 에서 죽어, 세로로 긴 폰 화면에서는 아직 화면 안인데도 죽었다) */
  function updateFallLine() {
    if (!world) return;
    var bottom = cam.y + view.h;
    world.fallY = Math.max(CFG.FALL_Y, bottom + CFG.FALL_MARGIN);
  }

  /* 세로 anchor 지수 스무딩 + 속도 상한 (목표가 없으면 이전 값 유지) */
  function smoothAnchor(dt, tg) {
    if (tg == null) return;
    if (tg > CAM_ANCHOR_MAX) tg = CAM_ANCHOR_MAX;
    var k = 1 - Math.exp(-dt / CAM_Y_TAU);
    var step = (tg - cam.anchor) * k;
    var upMax = CAM_Y_MAX_UP * dt, downMax = CAM_Y_MAX_DOWN * dt;
    if (step < -upMax) step = -upMax; else if (step > downMax) step = downMax;
    cam.anchor += step;
    if (Math.abs(tg - cam.anchor) < 0.05) cam.anchor = tg;
  }

  /* v53 (#26587 · #26600): 모바일 세로 sync 자동 줌아웃을 끄고 기존 1.0 고정 시야로 복귀.
   *  · SYNC_MOBILE_ZOOM = 1.0 고정 · syncK 는 항상 0 → view.w/h(현장 시야)는 데스크톱·모바일 동일.
   *  · SYNC_MOBILE_LEAD_FRAC 도 기본 카메라 기준(CAM_X_FRAC)으로 원복 → 구간 진입·이탈 시 급격한 시야·리드 변화 없음.
   *  · syncZoomSectionAt() 은 검수 훅(구간 판정)용으로만 남긴다. */
  var SYNC_MOBILE_ZOOM = 1.0;
  var SYNC_MOBILE_LEAD_FRAC = CAM_X_FRAC;
  var SYNC_ZOOM_FADE = 4.2;   // 1/s (미사용 — 호환 상수)
  function isPortraitView() { return view.cssW > 0 && view.cssW < view.cssH; }
  function syncZoomSectionAt() {
    var lv = world && world.level;
    if (!lv || !lv.platforms || !world.monkeys) return null;
    var a = world.monkeys[0], b = world.monkeys[1];
    if (!a || !b) return null;
    var lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x);
    var cps = lv.checkpoints || [];
    for (var ci = 0; ci < cps.length; ci++) {
      var cp = cps[ci];
      if (!cp || typeof cp.name !== 'string' || cp.name.indexOf('동기화') < 0) continue;
      var far = lv.platMap ? lv.platMap[cp.platId] : null;
      if (!far) continue;
      var first = null;
      for (var i = 0; i < lv.platforms.length; i++) {
        var p = lv.platforms[i];
        if (p.role !== 'syncStep') continue;
        if (p.baseX < far.baseX - 4 && (!first || p.baseX < first.baseX)) first = p;
      }
      if (!first) continue;
      var prev = lv.platMap ? lv.platMap[first.id - 1] : null;
      var x0 = prev ? (prev.baseX + prev.w - 44) : (first.baseX - 150);
      var x1 = far.baseX + 10;
      if (hi >= x0 && lo <= x1) return { prev: prev, far: far, first: first };
    }
    return null;
  }
  function applyViewZoom() {
    if (!view.baseW) return;
    if (cam.syncK <= 0.001) {
      if (view.zoomedByGame) {
        view.w = view.baseW; view.h = view.baseH;
        view.scale = Math.min(view.cssW / view.w, view.cssH / view.h);
        view.offX = (view.cssW - view.w * view.scale) / 2;
        view.offY = (view.cssH - view.h * view.scale) / 2;
        view.zoomK = 1; view.zoomedByGame = false;
      }
      return;
    }
    var k = 1 - (1 - SYNC_MOBILE_ZOOM) * cam.syncK;
    view.w = view.baseW / k; view.h = view.baseH / k;
    view.scale = Math.min(view.cssW / view.w, view.cssH / view.h);
    view.offX = (view.cssW - view.w * view.scale) / 2;
    view.offY = (view.cssH - view.h * view.scale) / 2;
    view.zoomK = k; view.zoomedByGame = true;
  }
  function updateSyncZoom(dt, snap) {
    /* v53: 자동 줌아웃 비활성 — 어느 뷰포트에서도 want = 0(줌 1.0 고정) */
    var want = 0;
    if (snap) cam.syncK = 0;
    else {
      var kk = 1 - Math.exp(-Math.max(0, dt) * SYNC_ZOOM_FADE);
      cam.syncK += (want - cam.syncK) * kk;
      if (Math.abs(cam.syncK) < 0.003) cam.syncK = 0;
    }
    applyViewZoom();
  }

  function updateCamera(dt, snap) {
    if (!world) return;
    updateSyncZoom(dt, snap);   // v52: 세로 sync 구간 줌 아웃을 view 에 먼저 반영
    var maxCamX = Math.max(0, curLevel().width - view.w);
    var online = State.mode === 'online';
    var a = world.monkeys[0], b = world.monkeys[1];
    var leaderX = a.x >= b.x ? a.x : b.x;
    var leadFrac = CAM_X_FRAC + (SYNC_MOBILE_LEAD_FRAC - CAM_X_FRAC) * cam.syncK;   // v52: sync 구간에선 선두를 왼쪽으로

    if (snap) {
      if (online) {
        var t0 = stageAnchorTarget();
        cam.anchor = Math.min(CAM_ANCHOR_MAX, (t0 == null) ? nearestGroundAnchor() : t0);
        cam.x = clamp(cameraFocusX() - view.w * leadFrac, 0, maxCamX);
      } else {
        // 1인 모드: 스냅(시작·부활·체크포인트 복귀 등) 때는 앞선 캐릭터 자리로 기준을 새로 맞춘다
        cam.soloLeadX = leaderX;
        cam.x = clamp(leaderX - view.w * leadFrac, 0, maxCamX);
        var t1 = soloAnchorTarget();
        cam.anchor = Math.min(CAM_ANCHOR_MAX, (t1 == null) ? nearestGroundAnchor() : t1);
      }
      cam.y = camYForAnchor(cam.anchor);
      updateFallLine();
      return;
    }

    if (online) {
      // 온라인 2인: 각자 자기 원숭이가 화면 가로 45%(sync 줌 중엔 34%)에 오도록 (기존 동작 유지)
      var txO = clamp(cameraFocusX() - view.w * leadFrac, 0, maxCamX);
      cam.x += (txO - cam.x) * (1 - Math.exp(-dt * 5.5));
      smoothAnchor(dt, stageAnchorTarget());
    } else {
      // ── 1인 모드(v17b): 가장 앞선 캐릭터를 화면 기준점에 '고정' ──
      //  핵심: 카메라는 '지금까지의 최전선(soloLeadX)'을 단조 증가로만 따라간다.
      //   → 앞선 캐릭터가 뒤로 밀리거나(줄 반동·낙하) 앞뒤가 뒤바뀌어도 카메라가 뒤로 끌려가지 않는다.
      //   → 새로 앞서 나간 순간에만 부드럽게 전진한다(흔들림·왕복 스크롤 0).
      if (cam.soloLeadX == null) cam.soloLeadX = leaderX;
      if (leaderX > cam.soloLeadX) cam.soloLeadX = leaderX;
      var tx = clamp(cam.soloLeadX - view.w * leadFrac, 0, maxCamX);
      if (tx > cam.x) {
        cam.x += (tx - cam.x) * (1 - Math.exp(-dt * CAM_SOLO_KX));
        if (tx - cam.x < 0.05) cam.x = tx;
      }
      // 안전장치: 선두가 화면 왼쪽 가장자리까지 밀려났을 때만 그 자리를 지킬 만큼 천천히 후퇴
      //  (평소의 작은 뒤로 밀림에는 카메라가 절대 후퇴하지 않는다)
      var edge = view.w * CAM_SOLO_EDGE;
      if (leaderX - cam.x < edge) {
        var wantX = Math.max(0, leaderX - edge);
        if (wantX < cam.x) {
          cam.x += (wantX - cam.x) * (1 - Math.exp(-dt * CAM_SOLO_BACK_K));
          // 래칫(soloLeadX)도 함께 내려 다음 프레임의 전진 규칙(tx > cam.x)과 부딪치지 않게 한다
          cam.soloLeadX = Math.min(cam.soloLeadX, cam.x + view.w * leadFrac);
        }
      }
      if (cam.x > maxCamX) cam.x = maxCamX;

      // 세로: 착지한 발판이 바뀔 때만 목표가 변한다 — 공중 점프 중에는 목표가 고정돼 출렁임 0
      var tg = soloAnchorTarget();
      if (tg == null) {
        // 둘 다 공중/매달림: 이전 anchor 유지. 단 선두가 화면 높이 88% 아래로 내려가려 하면 그만큼만 따라 내려간다
        var fmS = focusMonkey();
        if (fmS) {
          var lowY = Math.min(CAM_ANCHOR_MAX, fmS.y - view.h * 0.22);   // v24: 상한에서 멈춰 끝없이 따라 내려가지 않는다
          if (lowY > cam.anchor) tg = lowY;
        }
      }
      smoothAnchor(dt, tg);
    }
    cam.y = camYForAnchor(cam.anchor);
    updateFallLine();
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

  /* ======================================================================
   *  렌더링 — v9 고화질 카툰 가을 숲 배경 (부드러운 레이어드 숲 · 햇살 · 나뭇잎)
   * ==================================================================== */
  var LEAF_COLS = ['#ffb23e', '#ff8f3a', '#ffd15c', '#f2632e', '#ffc45e', '#e8562c'];
  var LEAF_COLS_DUSK = ['#ff7ea8', '#c86dd7', '#ff9d6b', '#8a5cd6', '#ffb86b', '#e45fa0'];
  var LEAF_COLS_MIST = ['#8fe0cf', '#6cccb8', '#a8ecde', '#58b8a8', '#c2f3e7', '#4aaaa0'];
  var LEAF_COLS_NIGHT = ['#8ea8ff', '#a48cff', '#79cbe8', '#b9a7ff', '#8ab4ff', '#d0c4ff'];
  var LEAF_COLS_GOLDEN = ['#ffe08a', '#ffc65e', '#fff1b8', '#ffab52', '#ffe9a6', '#ffcf78'];
  var LEAF_COLS_BLOSSOM = ['#ffc2d9', '#ff9ec4', '#fff0f6', '#ff85b3', '#ffd6e6', '#f77fae'];
  /* v23: 새 바이옴 6종의 나뭇잎·눈·하트·불티 색 */
  var LEAF_COLS_JUNGLE = ['#9be8a8', '#7ad87e', '#b8f2b0', '#5cc96a', '#cdf5c6', '#48b860'];
  var LEAF_COLS_MAPLE = ['#ff9d3e', '#f0602a', '#ffc24f', '#e84a1c', '#ffd66e', '#c93a1a'];
  var LEAF_COLS_GRAVE = ['#8e82c8', '#6f63aa', '#a79ce0', '#574b94', '#c2b8f0', '#4a3f86'];
  var LEAF_COLS_PINK = ['#ffc2dc', '#ff9ec8', '#fff0f8', '#ff80b8', '#ffd6ea', '#f66fb0'];
  var LEAF_COLS_SNOW = ['#ffffff', '#e6f4ff', '#cfeaff', '#f4fbff', '#b9defa', '#ffffff'];
  var LEAF_COLS_VOLCANO = ['#ff9a4e', '#ffb86b', '#e86a2c', '#ffd27a', '#d24a22', '#ff8a3e'];

  /* v11: 스테이지별 배경 테마 — Stage 1 가을 낮 숲 / Stage 2 황혼 노을 숲 (v13: + Stage 3 안개 청록 숲 · Stage 4 별빛 밤 숲 · Stage 5 황금 구름 정상) */
  var THEMES = {
    autumn: {
      sky: [[0, '#fff3d4'], [0.32, '#ffe4b0'], [0.62, '#ffd096'], [1, '#f7b478']],
      sunX: 0.78, sunY: 0.10, sunR: 0.9, discR: 0.055,
      glow: [[0, 'rgba(255,253,235,0.95)'], [0.18, 'rgba(255,246,206,0.62)'], [0.5, 'rgba(255,240,190,0.20)'], [1, 'rgba(255,240,190,0)']],
      disc: 'rgba(255,252,238,0.85)', beams: 0.09, beamCol: '#fffbe8', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#f3c08c', trunkHi: '#ffd9ae', canopyR: 150, cols: ['#ffd8a2', '#ffcd8e', '#ffe2b4'], seed: 11, alpha: 0.78 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#dba06a', trunkHi: '#f4c08c', canopyR: 135, cols: ['#ffc66e', '#ffb857', '#ffd583', '#ffab4a'], seed: 23, alpha: 0.9 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#b8744a', trunkHi: '#de9d6c', canopyR: 150, cols: ['#ff9e42', '#f47f38', '#ffb555', '#ffc56b'], seed: 37, alpha: 0.96 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#935a38', trunkHi: '#c88655', canopyR: 190, cols: ['#f2632e', '#e8522a', '#ff8535', '#ff9d3e', '#ffb44a'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(255,214,150,0)'], [1, 'rgba(255,206,140,0.40)']],
      leafCols: LEAF_COLS, vein1: 'rgba(180,70,20,0.35)', vein2: 'rgba(150,55,15,0.3)', vein3: 'rgba(170,65,20,0.35)',
      falling: 18, fireflies: 0,
      grass: { shadow: 'rgba(70,32,12,0.30)', top: '#ffe086', mid: '#ffc24f', low: '#ff9d2e', deep: '#e57a1e', stroke: '#6e3b14', hi: 'rgba(255,248,205,0.8)', bladeA: '#ffc94f', bladeB: '#ff9a2a', leafCols: LEAF_COLS }
    },
    dusk: {
      sky: [[0, '#1d153d'], [0.30, '#452769'], [0.55, '#96427e'], [0.78, '#e56d5f'], [1, '#ffb066']],
      sunX: 0.70, sunY: 0.60, sunR: 0.85, discR: 0.07,
      glow: [[0, 'rgba(255,232,185,0.95)'], [0.16, 'rgba(255,168,116,0.55)'], [0.48, 'rgba(255,110,120,0.22)'], [1, 'rgba(255,110,120,0)']],
      disc: 'rgba(255,240,205,0.92)', beams: 0.055, beamCol: '#ffd6bd', stars: 30,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#5d4688', trunkHi: '#8468b0', canopyR: 150, cols: ['#7b5aa6', '#6d4d95', '#8d6bb8'], seed: 11, alpha: 0.55 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#46326e', trunkHi: '#6b4f94', canopyR: 135, cols: ['#5b3c86', '#6e4a9c', '#8255ad', '#523378'], seed: 23, alpha: 0.82 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#33244f', trunkHi: '#52386f', canopyR: 150, cols: ['#4a2f6e', '#5c3a7e', '#7a418f', '#c45a8a'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#221838', trunkHi: '#3e2c5c', canopyR: 190, cols: ['#2c1e49', '#3a2458', '#5a2f6a', '#8f3f75', '#c75a7c'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(90,40,110,0)'], [1, 'rgba(80,35,100,0.55)']],
      leafCols: LEAF_COLS_DUSK, vein1: 'rgba(95,25,85,0.4)', vein2: 'rgba(80,20,75,0.35)', vein3: 'rgba(85,25,80,0.4)',
      falling: 12, fireflies: 16,
      grass: { shadow: 'rgba(20,30,30,0.30)', top: '#a8f0b8', mid: '#58d492', low: '#2ea66f', deep: '#1e7d57', stroke: '#123a2a', hi: 'rgba(220,255,235,0.75)', bladeA: '#7de3a4', bladeB: '#45c088', leafCols: LEAF_COLS_DUSK }
    },
    /* v13: Stage 3 안개 청록 숲 — 청록빛 안개가 흐르는 습한 숲 */
    mist: {
      sky: [[0, '#eefcf8'], [0.30, '#c6f0e6'], [0.62, '#94dccd'], [1, '#63bfb0']],
      sunX: 0.72, sunY: 0.16, sunR: 0.95, discR: 0.05,
      glow: [[0, 'rgba(250,255,252,0.95)'], [0.2, 'rgba(214,250,240,0.6)'], [0.5, 'rgba(170,240,225,0.22)'], [1, 'rgba(170,240,225,0)']],
      disc: 'rgba(255,255,248,0.78)', beams: 0.11, beamCol: '#eafff8', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#b7ddd4', trunkHi: '#d3efe8', canopyR: 150, cols: ['#cdeee4', '#bfe9dd', '#d9f4ec'], seed: 11, alpha: 0.72 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#8fc0b6', trunkHi: '#b8ded5', canopyR: 135, cols: ['#a9ded0', '#9ad6c6', '#b8e6da', '#8ccdbf'], seed: 23, alpha: 0.88 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#5d9990', trunkHi: '#8cc2b8', canopyR: 150, cols: ['#79c9b8', '#67bcaa', '#8fd4c4', '#55ad9f'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#3d746e', trunkHi: '#619e96', canopyR: 190, cols: ['#4f9f93', '#3f8d83', '#5cb0a2', '#358079', '#6cbcae'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(200,242,232,0)'], [0.55, 'rgba(196,240,230,0.34)'], [1, 'rgba(186,234,224,0.66)']],
      leafCols: LEAF_COLS_MIST, vein1: 'rgba(26,96,86,0.4)', vein2: 'rgba(20,84,76,0.34)', vein3: 'rgba(24,90,82,0.4)',
      falling: 10, fireflies: 12,
      grass: { shadow: 'rgba(14,56,50,0.30)', top: '#c0f7e4', mid: '#72dec4', low: '#3cb69c', deep: '#288a78', stroke: '#14473f', hi: 'rgba(232,255,248,0.82)', bladeA: '#84e5cc', bladeB: '#49c0a8', leafCols: LEAF_COLS_MIST }
    },
    /* v13: Stage 4 별빛 밤 숲 — 깊은 남색 밤하늘·별·달빛 숲 */
    night: {
      sky: [[0, '#0a0f2c'], [0.34, '#18224e'], [0.64, '#2b3874'], [1, '#464a8c']],
      sunX: 0.78, sunY: 0.14, sunR: 0.6, discR: 0.055,
      glow: [[0, 'rgba(232,240,255,0.9)'], [0.16, 'rgba(170,196,255,0.42)'], [0.5, 'rgba(120,150,255,0.14)'], [1, 'rgba(120,150,255,0)']],
      disc: 'rgba(238,244,255,0.92)', beams: 0.045, beamCol: '#cdd8ff', stars: 78,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#333f7a', trunkHi: '#4d5da0', canopyR: 150, cols: ['#3a4888', '#324078', '#44549a'], seed: 11, alpha: 0.6 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#262f63', trunkHi: '#3d4a86', canopyR: 135, cols: ['#2f3b76', '#3a4888', '#43529a', '#283267'], seed: 23, alpha: 0.85 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#1b2350', trunkHi: '#313d72', canopyR: 150, cols: ['#242f63', '#2e3a72', '#3a4888', '#39407e'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#111640', trunkHi: '#283165', canopyR: 190, cols: ['#161d4b', '#1e2760', '#2a3372', '#343b80', '#3c4a90'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(26,34,84,0)'], [1, 'rgba(16,22,64,0.6)']],
      leafCols: LEAF_COLS_NIGHT, vein1: 'rgba(40,56,140,0.46)', vein2: 'rgba(34,48,124,0.4)', vein3: 'rgba(38,52,134,0.44)',
      falling: 10, fireflies: 26,
      grass: { shadow: 'rgba(8,12,40,0.36)', top: '#9fe8e0', mid: '#4fb8c8', low: '#2b89a8', deep: '#1d6484', stroke: '#0e2c48', hi: 'rgba(210,245,255,0.78)', bladeA: '#6fd6d8', bladeB: '#3fa8c0', leafCols: LEAF_COLS_NIGHT }
    },
    /* v13: Stage 5 황금 구름 정상 — 황금빛 햇살과 구름 위 정상 */
    golden: {
      sky: [[0, '#fff8e2'], [0.30, '#ffe8ad'], [0.60, '#ffc765'], [0.85, '#ff9c46'], [1, '#ffd189']],
      sunX: 0.5, sunY: 0.10, sunR: 1.25, discR: 0.07,
      glow: [[0, 'rgba(255,252,235,0.98)'], [0.18, 'rgba(255,240,190,0.68)'], [0.5, 'rgba(255,214,130,0.26)'], [1, 'rgba(255,214,130,0)']],
      disc: 'rgba(255,252,232,0.95)', beams: 0.13, beamCol: '#fff6d8', stars: 10,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.88, trunkW: 26, trunkCol: '#f5d59c', trunkHi: '#ffebc4', canopyR: 160, cols: ['#fff0c4', '#ffe7a8', '#fff6d8'], seed: 11, alpha: 0.72 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.92, trunkW: 34, trunkCol: '#e8bb78', trunkHi: '#ffdca4', canopyR: 145, cols: ['#ffe2a0', '#ffd486', '#ffecb8', '#ffc96e'], seed: 23, alpha: 0.88 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.0, trunkW: 48, trunkCol: '#c98f4e', trunkHi: '#eeae6c', canopyR: 155, cols: ['#ffc865', '#ffb64f', '#ffd67c', '#ffa94a'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.1, trunkW: 72, trunkCol: '#9a6738', trunkHi: '#cf9256', canopyR: 195, cols: ['#f5a445', '#ee8f3c', '#ffb85a', '#ffc76a', '#ffd684'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(255,228,170,0)'], [0.6, 'rgba(255,230,180,0.30)'], [1, 'rgba(255,236,196,0.62)']],
      leafCols: LEAF_COLS_GOLDEN, vein1: 'rgba(180,110,30,0.36)', vein2: 'rgba(156,94,24,0.3)', vein3: 'rgba(170,102,28,0.36)',
      falling: 14, fireflies: 18,
      grass: { shadow: 'rgba(90,48,10,0.28)', top: '#fff1b0', mid: '#ffd268', low: '#ffab3e', deep: '#ec8626', stroke: '#6e3b14', hi: 'rgba(255,252,224,0.86)', bladeA: '#ffe07a', bladeB: '#ffa93a', leafCols: LEAF_COLS_GOLDEN }
    },
    /* v17: 봄 벚꽃 숲 — 무한 스테이지 순환 테마(6번째). 분홍 꽃잎이 흩날리는 봄 숲 */
    blossom: {
      sky: [[0, '#fff7fb'], [0.32, '#ffe3f0'], [0.64, '#ffcfe3'], [1, '#f6b6d3']],
      sunX: 0.76, sunY: 0.12, sunR: 0.9, discR: 0.055,
      glow: [[0, 'rgba(255,252,246,0.95)'], [0.18, 'rgba(255,240,246,0.62)'], [0.5, 'rgba(255,222,238,0.22)'], [1, 'rgba(255,222,238,0)']],
      disc: 'rgba(255,252,244,0.88)', beams: 0.10, beamCol: '#fff8fb', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#f2c4d6', trunkHi: '#ffe0ec', canopyR: 150, cols: ['#ffd9e8', '#ffc8de', '#ffe9f2'], seed: 11, alpha: 0.72 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#d99bb8', trunkHi: '#f4c3d9', canopyR: 135, cols: ['#ffc2da', '#ffb4d0', '#ffd4e3', '#ffa8c8'], seed: 23, alpha: 0.86 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#b97799', trunkHi: '#dfa3c0', canopyR: 150, cols: ['#ff9cc2', '#f97fb0', '#ffb6d2', '#ffc7dc'], seed: 37, alpha: 0.94 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#8f5675', trunkHi: '#c489a8', canopyR: 190, cols: ['#e96a9e', '#de568f', '#f78ab4', '#ff9fc4', '#ffb8d3'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(255,214,232,0)'], [0.6, 'rgba(255,220,236,0.30)'], [1, 'rgba(255,226,240,0.60)']],
      leafCols: LEAF_COLS_BLOSSOM, vein1: 'rgba(180,70,120,0.36)', vein2: 'rgba(156,54,104,0.3)', vein3: 'rgba(170,64,114,0.36)',
      falling: 22, fireflies: 12,
      grass: { shadow: 'rgba(60,30,52,0.28)', top: '#d6f7c8', mid: '#8fe0a0', low: '#4dbd7a', deep: '#2f9760', stroke: '#174a30', hi: 'rgba(240,255,232,0.84)', bladeA: '#a8ecae', bladeB: '#63cc8c', leafCols: LEAF_COLS_BLOSSOM }
    },
    /* v23: 초록 정글 — 시작 바이옴. 밝은 연두빛 하늘·무성한 초록 수관·흔/나무 기둥 */
    jungle: {
      sky: [[0, '#f0fff6'], [0.32, '#cdf6e2'], [0.62, '#9febc8'], [1, '#74d6b0']],
      sunX: 0.78, sunY: 0.10, sunR: 0.9, discR: 0.055,
      glow: [[0, 'rgba(255,255,240,0.95)'], [0.18, 'rgba(240,255,225,0.6)'], [0.5, 'rgba(225,255,235,0.2)'], [1, 'rgba(225,255,235,0)']],
      disc: 'rgba(255,255,242,0.86)', beams: 0.12, beamCol: '#f4fff0', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#c6e6c8', trunkHi: '#e4f7e0', canopyR: 150, cols: ['#c9f2d0', '#b8ecc6', '#daf7dc'], seed: 11, alpha: 0.78 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#9ccfa4', trunkHi: '#c2e7c4', canopyR: 135, cols: ['#8fe2a8', '#7cd79a', '#a6eab8', '#6ec98c'], seed: 23, alpha: 0.9 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#6ea77a', trunkHi: '#96cf9f', canopyR: 150, cols: ['#5bc980', '#4dbb72', '#6fd992', '#42a868'], seed: 37, alpha: 0.96 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#42734f', trunkHi: '#6a9e75', canopyR: 190, cols: ['#2f9e5c', '#2a8f53', '#3cb06a', '#36a05e', '#48c07a'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(180,240,210,0)'], [1, 'rgba(150,225,190,0.45)']],
      leafCols: LEAF_COLS_JUNGLE, vein1: 'rgba(30,110,70,0.35)', vein2: 'rgba(24,96,60,0.3)', vein3: 'rgba(28,104,66,0.35)',
      falling: 14, fireflies: 12, pillarKind: 'dirt', particle: 'leaf',
      grass: { shadow: 'rgba(16,60,36,0.28)', top: '#c8f7a8', mid: '#7ede78', low: '#45c264', deep: '#2c9b50', stroke: '#17512f', hi: 'rgba(238,255,225,0.85)', bladeA: '#8eea84', bladeB: '#56c66e', leafCols: LEAF_COLS_JUNGLE }
    },
    /* v23: 단풍 숲 — 주황·금빛 단풍 수관과 짙은 갈색 기둥 */
    maple: {
      sky: [[0, '#fff3d6'], [0.30, '#ffe2b0'], [0.62, '#ffc986'], [1, '#f2a468']],
      sunX: 0.76, sunY: 0.11, sunR: 0.92, discR: 0.055,
      glow: [[0, 'rgba(255,253,235,0.95)'], [0.18, 'rgba(255,240,200,0.62)'], [0.5, 'rgba(255,226,170,0.22)'], [1, 'rgba(255,226,170,0)']],
      disc: 'rgba(255,250,230,0.9)', beams: 0.10, beamCol: '#fff5de', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#f0c08e', trunkHi: '#ffd9ae', canopyR: 150, cols: ['#ffd59c', '#ffc888', '#ffe0b0'], seed: 11, alpha: 0.78 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#cf9460', trunkHi: '#efb884', canopyR: 135, cols: ['#ffbe6e', '#ffa950', '#ffd080', '#ff943c'], seed: 23, alpha: 0.9 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#9a6038', trunkHi: '#c98655', canopyR: 150, cols: ['#ff9a40', '#f47a30', '#ffb050', '#ffc060'], seed: 37, alpha: 0.96 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#6a3f28', trunkHi: '#985f3e', canopyR: 190, cols: ['#e84a1c', '#f0602a', '#ff7d32', '#ff9a3e', '#c93a1a'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(255,210,150,0)'], [0.6, 'rgba(255,204,140,0.30)'], [1, 'rgba(255,196,128,0.55)']],
      leafCols: LEAF_COLS_MAPLE, vein1: 'rgba(160,60,20,0.36)', vein2: 'rgba(140,48,14,0.3)', vein3: 'rgba(150,56,18,0.36)',
      falling: 22, fireflies: 10, pillarKind: 'dirt', particle: 'leaf',
      grass: { shadow: 'rgba(70,32,12,0.30)', top: '#ffe086', mid: '#ffc24f', low: '#ff9d2e', deep: '#e57a1e', stroke: '#6e3b14', hi: 'rgba(255,248,205,0.8)', bladeA: '#ffc94f', bladeB: '#ff9a2a', leafCols: LEAF_COLS_MAPLE }
    },
    /* v23: 밤 묘지 — 보랏·남색 밤하늘·보름달·바랜 나무 실루엣·회색 석조 기둥 */
    graveyard: {
      sky: [[0, '#120d2c'], [0.34, '#231a4e'], [0.64, '#3a2a70'], [1, '#5a3f92']],
      sunX: 0.78, sunY: 0.15, sunR: 0.62, discR: 0.06,
      glow: [[0, 'rgba(236,240,255,0.9)'], [0.18, 'rgba(170,180,255,0.42)'], [0.5, 'rgba(120,120,230,0.15)'], [1, 'rgba(120,120,230,0)']],
      disc: 'rgba(244,242,226,0.95)', beams: 0.035, beamCol: '#cfd4ff', stars: 96,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#3a3268', trunkHi: '#514a88', canopyR: 150, cols: ['#3a3268'], seed: 11, alpha: 0.62, bare: true },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#2d2658', trunkHi: '#443c7a', canopyR: 135, cols: ['#2d2658'], seed: 23, alpha: 0.84, bare: true },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#211b46', trunkHi: '#362e68', canopyR: 150, cols: ['#211b46'], seed: 37, alpha: 0.94, bare: true },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#141032', trunkHi: '#2a2456', canopyR: 190, cols: ['#141032'], seed: 51, alpha: 1, bare: true }
      ],
      fog: [[0, 'rgba(40,30,90,0)'], [0.55, 'rgba(34,26,78,0.32)'], [1, 'rgba(24,18,62,0.66)']],
      leafCols: LEAF_COLS_GRAVE, vein1: 'rgba(40,30,100,0.46)', vein2: 'rgba(32,24,84,0.4)', vein3: 'rgba(36,28,92,0.44)',
      falling: 8, fireflies: 24, pillarKind: 'stone', particle: 'leaf', deco: 'graves',
      grass: { shadow: 'rgba(8,6,24,0.4)', top: '#b9a8dc', mid: '#7c6aa6', low: '#56497e', deep: '#3a315c', stroke: '#1a1632', hi: 'rgba(224,216,255,0.78)', bladeA: '#9d8cc6', bladeB: '#6e5e98', leafCols: LEAF_COLS_GRAVE }
    },
    /* v23: 핑크 하트 산맥 — 파스텔 핑크 봉우리·하트·사탕 줄무늬 기둥 */
    pinkpeaks: {
      sky: [[0, '#fff3fb'], [0.32, '#ffdff1'], [0.64, '#ffc7e6'], [1, '#ffb2da']],
      sunX: 0.74, sunY: 0.12, sunR: 0.9, discR: 0.055,
      glow: [[0, 'rgba(255,252,250,0.95)'], [0.18, 'rgba(255,236,248,0.62)'], [0.5, 'rgba(255,214,238,0.22)'], [1, 'rgba(255,214,238,0)']],
      disc: 'rgba(255,250,252,0.9)', beams: 0.10, beamCol: '#fff6fb', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#f6c8dc', trunkHi: '#ffe4f0', canopyR: 150, cols: ['#ffdcea', '#ffcce0', '#ffeaf4'], seed: 11, alpha: 0.72 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#e0a4c2', trunkHi: '#f8cbe0', canopyR: 135, cols: ['#ffc4dc', '#ffb6d2', '#ffd6e6', '#ffa8c8'], seed: 23, alpha: 0.86 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#c482aa', trunkHi: '#e8aac8', canopyR: 150, cols: ['#ff9ec6', '#f981b4', '#ffb8d4', '#ffc9de'], seed: 37, alpha: 0.94 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#9a5a82', trunkHi: '#cf90b2', canopyR: 190, cols: ['#e96aa2', '#de5692', '#f78ab8', '#ff9fc8', '#ffb8d6'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(255,214,236,0)'], [0.6, 'rgba(255,218,240,0.30)'], [1, 'rgba(255,224,244,0.6)']],
      leafCols: LEAF_COLS_PINK, vein1: 'rgba(180,70,120,0.36)', vein2: 'rgba(156,54,104,0.3)', vein3: 'rgba(170,64,114,0.36)',
      falling: 18, fireflies: 10, pillarKind: 'candy', particle: 'heart', deco: 'pink',
      grass: { shadow: 'rgba(90,30,64,0.26)', top: '#ffe2f2', mid: '#ff9ed2', low: '#ff6fb8', deep: '#e04b98', stroke: '#7a2354', hi: 'rgba(255,246,252,0.86)', bladeA: '#ffb2dc', bladeB: '#f778b8', leafCols: LEAF_COLS_PINK }
    },
    /* v23: 설산·빙하 — 푸른 설산·눈발·얼음 결정 기둥 */
    snowglacier: {
      sky: [[0, '#f2faff'], [0.32, '#d9efff'], [0.64, '#bce0fb'], [1, '#9acdf0']],
      sunX: 0.78, sunY: 0.12, sunR: 0.85, discR: 0.05,
      glow: [[0, 'rgba(255,255,255,0.95)'], [0.2, 'rgba(236,248,255,0.6)'], [0.5, 'rgba(200,232,255,0.22)'], [1, 'rgba(200,232,255,0)']],
      disc: 'rgba(255,255,255,0.92)', beams: 0.09, beamCol: '#f4fbff', stars: 0,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#c4daec', trunkHi: '#e4f2ff', canopyR: 150, cols: ['#e6f4ff', '#d6ecff', '#f4fbff'], seed: 11, alpha: 0.74 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#a4c2da', trunkHi: '#c8e0f4', canopyR: 135, cols: ['#cfe8fb', '#bfe0f6', '#e2f2ff', '#b2d6f0'], seed: 23, alpha: 0.88 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#7fa6c4', trunkHi: '#a8cbe4', canopyR: 150, cols: ['#b4daf6', '#a2cfee', '#cceafb', '#94c4e6'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#557d9c', trunkHi: '#84aac8', canopyR: 190, cols: ['#cfe8fb', '#b6d9f5', '#e6f4ff', '#9fc9e8', '#ffffff'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(226,244,255,0)'], [0.6, 'rgba(224,242,255,0.34)'], [1, 'rgba(230,246,255,0.62)']],
      leafCols: LEAF_COLS_SNOW, vein1: 'rgba(110,160,200,0.3)', vein2: 'rgba(90,140,184,0.26)', vein3: 'rgba(104,152,192,0.3)',
      falling: 42, fireflies: 6, pillarKind: 'ice', particle: 'snow', deco: 'snow',
      grass: { shadow: 'rgba(40,80,110,0.25)', top: '#ffffff', mid: '#e2f3ff', low: '#aed8f4', deep: '#7fb2d8', stroke: '#2e5a7a', hi: 'rgba(255,255,255,0.95)', bladeA: '#f0faff', bladeB: '#bfe2fa', leafCols: LEAF_COLS_SNOW }
    },
    /* v23: 화산/노을 — 붉은 노을·검은 화산과 분화구 빛·현무암 기둥 */
    volcano: {
      sky: [[0, '#2a1232'], [0.28, '#571d40'], [0.55, '#9c2f34'], [0.8, '#e2662c'], [1, '#ffb463']],
      sunX: 0.5, sunY: 0.62, sunR: 0.95, discR: 0.075,
      glow: [[0, 'rgba(255,226,170,0.95)'], [0.16, 'rgba(255,140,80,0.55)'], [0.48, 'rgba(255,90,50,0.22)'], [1, 'rgba(255,90,50,0)']],
      disc: 'rgba(255,224,170,0.92)', beams: 0.06, beamCol: '#ffd0a0', stars: 26,
      layers: [
        { par: 0.08, every: 300, baseFrac: 0.98, tallFrac: 0.92, trunkW: 26, trunkCol: '#4a3044', trunkHi: '#6e4a56', canopyR: 150, cols: ['#4a3044', '#543648', '#5e3c4a'], seed: 11, alpha: 0.6 },
        { par: 0.16, every: 360, baseFrac: 1.0, tallFrac: 0.96, trunkW: 34, trunkCol: '#38222e', trunkHi: '#5c3a3e', canopyR: 135, cols: ['#48262e', '#5a3034', '#6e3a34', '#42242a'], seed: 23, alpha: 0.84 },
        { par: 0.30, every: 470, baseFrac: 1.03, tallFrac: 1.02, trunkW: 48, trunkCol: '#28181e', trunkHi: '#4a2c2e', canopyR: 150, cols: ['#3a1c22', '#522822', '#6e3226', '#8a3e28'], seed: 37, alpha: 0.95 },
        { par: 0.48, every: 660, baseFrac: 1.08, tallFrac: 1.12, trunkW: 72, trunkCol: '#160c10', trunkHi: '#38201e', canopyR: 190, cols: ['#1c0e12', '#2e1418', '#4a1e1a', '#6e2a1c', '#8a3624'], seed: 51, alpha: 1 }
      ],
      fog: [[0, 'rgba(120,40,36,0)'], [0.6, 'rgba(110,34,32,0.3)'], [1, 'rgba(80,22,24,0.6)']],
      leafCols: LEAF_COLS_VOLCANO, vein1: 'rgba(140,40,16,0.4)', vein2: 'rgba(120,32,12,0.34)', vein3: 'rgba(130,36,14,0.4)',
      falling: 24, fireflies: 18, pillarKind: 'rock', particle: 'ember', deco: 'volcano',
      grass: { shadow: 'rgba(20,8,6,0.4)', top: '#ffb46a', mid: '#c85a2e', low: '#8a3a20', deep: '#5a2416', stroke: '#2a120c', hi: 'rgba(255,224,170,0.8)', bladeA: '#ff9a4e', bladeB: '#c8502a', leafCols: LEAF_COLS_VOLCANO }
    }
  };
  /* v26: 테마 객체에 id 부여 — 바이옴 일러스트 배경(BG_IMGS[id]) 조회용 */
  (function () { for (var tk in THEMES) if (Object.prototype.hasOwnProperty.call(THEMES, tk)) THEMES[tk].id = tk; })();
  /* ======================================================================
   *  v14: 구간별 심리스 배경 테마 크로스페이드
   *  - 통합 Stage 1의 X 진행률(0..1)에 따라 5개 테마가 구간 경계(20/40/60/80%) 부근에서
   *    끊김 없이 색상 보간(스무스스텝)된다: autumn → dusk → mist → night → golden.
   *  - 각 테마의 하늘·노을/햇살·안개·레이어 나무·나뭇잎·잔디 색을 모두 보간해 한 프레임도 튀지 않는다.
   * ==================================================================== */
  var THEME_SEQ = ['autumn', 'dusk', 'mist', 'night', 'golden'];
  var THEME_BLEND_HALF = 0.055;    // 구간 경계 ±5.5%(≈495px) 구간에서 크로스페이드
  function parseCol(c) {
    if (!c) return [0, 0, 0, 1];
    c = String(c).trim();
    if (c.charAt(0) === '#') {
      if (c.length >= 7) return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1];
      return [0, 0, 0, 1];
    }
    var m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return [0, 0, 0, 1];
    var p = m[1].split(',');
    return [parseFloat(p[0]) || 0, parseFloat(p[1]) || 0, parseFloat(p[2]) || 0, p.length > 3 ? (parseFloat(p[3]) || 0) : 1];
  }
  function colStr(a) {
    if (a[3] >= 0.999) return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')';
    return 'rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + Math.max(0, Math.min(1, a[3])).toFixed(3) + ')';
  }
  function mixCss(c1, c2, t) {
    var a = parseCol(c1), b = parseCol(c2);
    return colStr([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]);
  }
  function mixCols(colsA, colsB, t) {
    var n = Math.max(colsA.length, colsB.length), out = [];
    for (var i = 0; i < n; i++) out.push(mixCss(colsA[i % colsA.length], colsB[i % colsB.length], t));
    return out;
  }
  function sampleStops(stops, pos) {
    if (pos <= stops[0][0]) return parseCol(stops[0][1]);
    for (var i = 1; i < stops.length; i++) {
      if (pos <= stops[i][0]) {
        var a = parseCol(stops[i - 1][1]), b = parseCol(stops[i][1]);
        var span = stops[i][0] - stops[i - 1][0] || 1;
        var t = (pos - stops[i - 1][0]) / span;
        return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];
      }
    }
    return parseCol(stops[stops.length - 1][1]);
  }
  function resampleStops(stops, positions) {
    var out = [];
    for (var i = 0; i < positions.length; i++) out.push([positions[i], colStr(sampleStops(stops, positions[i]))]);
    return out;
  }
  var STOPS5 = [0, 0.25, 0.5, 0.75, 1];
  var STOPS3 = [0, 0.5, 1];
  function blendTheme(A, B, t) {
    if (!B || t <= 0) return A;
    if (t >= 1) return B;
    var out = {}, i;
    var skyA = resampleStops(A.sky, STOPS5), skyB = resampleStops(B.sky, STOPS5);
    out.sky = [];
    for (i = 0; i < STOPS5.length; i++) out.sky.push([STOPS5[i], mixCss(skyA[i][1], skyB[i][1], t)]);
    out.sunX = lerp(A.sunX, B.sunX, t); out.sunY = lerp(A.sunY, B.sunY, t);
    out.sunR = lerp(A.sunR, B.sunR, t); out.discR = lerp(A.discR, B.discR, t);
    var gA = resampleStops(A.glow, STOPS5), gB = resampleStops(B.glow, STOPS5);
    out.glow = [];
    for (i = 0; i < STOPS5.length; i++) out.glow.push([STOPS5[i], mixCss(gA[i][1], gB[i][1], t)]);
    out.disc = mixCss(A.disc, B.disc, t);
    out.beams = lerp(A.beams, B.beams, t);
    out.beamCol = mixCss(A.beamCol, B.beamCol, t);
    out.stars = Math.round(lerp(A.stars, B.stars, t));
    out.layers = [];
    for (i = 0; i < A.layers.length; i++) {
      var la = A.layers[i], lb = B.layers[i] || B.layers[B.layers.length - 1] || la;
      out.layers.push({
        par: lerp(la.par, lb.par, t), every: lerp(la.every, lb.every, t),
        baseFrac: lerp(la.baseFrac, lb.baseFrac, t), tallFrac: lerp(la.tallFrac, lb.tallFrac, t),
        trunkW: lerp(la.trunkW, lb.trunkW, t), canopyR: lerp(la.canopyR, lb.canopyR, t),
        trunkCol: mixCss(la.trunkCol, lb.trunkCol, t), trunkHi: mixCss(la.trunkHi, lb.trunkHi, t),
        cols: mixCols(la.cols, lb.cols, t), seed: la.seed, alpha: lerp(la.alpha, lb.alpha, t),
        bare: (t < 0.5 ? la.bare : lb.bare)
      });
    }
    var fA = resampleStops(A.fog, STOPS3), fB = resampleStops(B.fog, STOPS3);
    out.fog = [];
    for (i = 0; i < STOPS3.length; i++) out.fog.push([STOPS3[i], mixCss(fA[i][1], fB[i][1], t)]);
    out.leafCols = mixCols(A.leafCols, B.leafCols, t);
    out.vein1 = mixCss(A.vein1, B.vein1, t); out.vein2 = mixCss(A.vein2, B.vein2, t); out.vein3 = mixCss(A.vein3, B.vein3, t);
    out.falling = Math.round(lerp(A.falling, B.falling, t));
    out.fireflies = Math.round(lerp(A.fireflies, B.fireflies, t));
    var ga = A.grass, gb = B.grass;
    out.grass = {
      shadow: mixCss(ga.shadow, gb.shadow, t), top: mixCss(ga.top, gb.top, t), mid: mixCss(ga.mid, gb.mid, t),
      low: mixCss(ga.low, gb.low, t), deep: mixCss(ga.deep, gb.deep, t), stroke: mixCss(ga.stroke, gb.stroke, t),
      hi: mixCss(ga.hi, gb.hi, t), bladeA: mixCss(ga.bladeA, gb.bladeA, t), bladeB: mixCss(ga.bladeB, gb.bladeB, t),
      leafCols: mixCols(ga.leafCols, gb.leafCols, t)
    };
    /* v23: 바이옴 표현 옵션(장식·파티클·기둥 재질)은 지배적인 테마를 따르고, 경계 한가운데서 사라졌다 나타난다 */
    out.deco = t < 0.5 ? A.deco : B.deco;
    out.particle = t < 0.5 ? A.particle : B.particle;
    out.pillarKind = t < 0.5 ? A.pillarKind : B.pillarKind;
    out.decoA = Math.abs(t - 0.5) * 2;
    return out;
  }

  /* 현재 배경 테마의 X 진행률(0..1) — v16 구간 기준(호환용) */
  function themeProgress() {
    if (!world) return 0;
    return clamp(cameraFocusX() / CFG.PREFIX_WIDTH, 0, 1);
  }
  /* v25: 세계 X 위치의 바이옴 테마(크리스프 존) — 색 보간 없이 경계 왼쪽/오른쪽이 서로 다른 테마 오브젝트를 쓴다 */
  function themeForWorldX(x) {
    var startX = world && world.startX != null ? world.startX : CFG.START_X;
    var nm = MJ.zoneThemeNameAtX(x, startX, world && world.scoreMult);
    return THEMES[nm] || THEMES.jungle;
  }
  function themeNameForWorldX(x) {
    var startX = world && world.startX != null ? world.startX : CFG.START_X;
    return MJ.zoneThemeNameAtX(x, startX, world && world.scoreMult);
  }
  function curTheme() {
    return themeForWorldX(world ? cameraFocusX() : 0);
  }

  /* 단풍잎 모양 (매끄러운 베지어 잎 + 잎맥) */
  function drawLeaf(g, x, y, r, rot, color, vein) {
    g.save();
    g.translate(x, y); g.rotate(rot);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -r * 1.15);
    g.bezierCurveTo(r * 0.22, -r * 0.72, r * 0.42, -r * 0.58, r * 0.95, -r * 0.46);
    g.bezierCurveTo(r * 0.56, -r * 0.22, r * 0.55, 0, r * 0.82, r * 0.12);
    g.bezierCurveTo(r * 0.42, r * 0.16, r * 0.3, r * 0.36, r * 0.26, r * 0.58);
    g.bezierCurveTo(r * 0.1, r * 0.42, -r * 0.1, r * 0.42, -r * 0.26, r * 0.58);
    g.bezierCurveTo(-r * 0.3, r * 0.36, -r * 0.42, r * 0.16, -r * 0.82, r * 0.12);
    g.bezierCurveTo(-r * 0.55, 0, -r * 0.56, -r * 0.22, -r * 0.95, -r * 0.46);
    g.bezierCurveTo(-r * 0.42, -r * 0.58, -r * 0.22, -r * 0.72, 0, -r * 1.15);
    g.closePath();
    g.fill();
    if (vein) {
      g.strokeStyle = vein; g.lineWidth = Math.max(0.7, r * 0.085); g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, r * 0.5); g.lineTo(0, -r * 0.92);
      g.moveTo(0, -r * 0.16); g.lineTo(r * 0.56, -r * 0.34);
      g.moveTo(0, -r * 0.16); g.lineTo(-r * 0.56, -r * 0.34);
      g.moveTo(0, r * 0.14); g.lineTo(r * 0.46, r * 0.1);
      g.moveTo(0, r * 0.14); g.lineTo(-r * 0.46, r * 0.1);
      g.stroke();
    }
    g.restore();
  }

  function starPath(g, cx, cy, r, n, inner) {
    g.beginPath();
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n;
      var rr = i % 2 === 0 ? r : inner;
      var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
  }

  /* 캐노피(잎 무리): 겹치는 둥근 잎 덩어리로 부드러운 수채화 느낌 */
  function drawCanopy(g, cx, cy, r, cols, seed) {
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * Math.PI * 2 + hash(seed + i * 1.7) * 0.7;
      var rr2 = r * (0.32 + hash(seed + i * 2.3) * 0.28);
      var px = cx + Math.cos(a) * r * (0.28 + hash(seed + i * 0.9) * 0.44);
      var py = cy + Math.sin(a) * r * (0.20 + hash(seed + i * 1.3) * 0.28);
      g.fillStyle = cols[(i + Math.floor(seed)) % cols.length];
      g.beginPath(); g.ellipse(px, py, rr2, rr2 * 0.85, 0, 0, 6.283); g.fill();
    }
    g.fillStyle = cols[cols.length - 1];
    g.beginPath(); g.ellipse(cx, cy, r * 0.6, r * 0.48, 0, 0, 6.283); g.fill();
  }

  /* 나무 한 켤레 층 — 부드러운 줄기 + 가지 + 잎 무리 (패럴랙스) */
  function drawTreeLayer(g, c, par, every, baseFrac, tallFrac, trunkW, trunkCol, trunkHi, canopyR, canopyCols, seed, alpha, bare) {
    setParallaxX(par, c);
    var ox = c.x * par;
    var i0 = Math.floor(ox / every) - 2, i1 = Math.ceil((ox + view.w) / every) + 1;
    var baseY = c.y + view.h * baseFrac;
    for (var i = i0; i <= i1; i++) {
      var x = i * every + hash(i * 3.7 + seed) * every * 0.55;
      var hVar = 0.8 + hash(i * 1.9 + seed * 1.3) * 0.4;
      var h = view.h * tallFrac * hVar;
      var w = trunkW * (0.82 + hash(i * 2.6 + seed * 0.7) * 0.36);
      var topY = baseY - h;
      g.save();
      if (alpha != null) g.globalAlpha = alpha;
      if (bare) { drawBareTree(g, x, baseY, h, w, trunkCol, trunkHi, i * 7.3 + seed); g.restore(); continue; }
      // 줄기 (위로 갈수록 가늘어지는 곡선)
      g.fillStyle = trunkCol;
      g.beginPath();
      g.moveTo(x - w * 0.62, baseY);
      g.bezierCurveTo(x - w * 0.46, baseY - h * 0.3, x - w * 0.42, baseY - h * 0.7, x - w * 0.28, topY);
      g.lineTo(x + w * 0.28, topY);
      g.bezierCurveTo(x + w * 0.42, baseY - h * 0.7, x + w * 0.5, baseY - h * 0.3, x + w * 0.72, baseY);
      g.closePath(); g.fill();
      // 왼쪽 하이라이트
      g.strokeStyle = trunkHi; g.lineWidth = Math.max(1.5, w * 0.1); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - w * 0.3, baseY - h * 0.06); g.quadraticCurveTo(x - w * 0.3, baseY - h * 0.5, x - w * 0.16, baseY - h * 0.86); g.stroke();
      // 오른쪽 그늘
      g.fillStyle = 'rgba(70,35,18,0.16)';
      g.beginPath();
      g.moveTo(x + w * 0.12, baseY);
      g.bezierCurveTo(x + w * 0.2, baseY - h * 0.4, x + w * 0.24, baseY - h * 0.7, x + w * 0.24, topY);
      g.lineTo(x + w * 0.28, topY);
      g.bezierCurveTo(x + w * 0.42, baseY - h * 0.7, x + w * 0.5, baseY - h * 0.3, x + w * 0.72, baseY);
      g.closePath(); g.fill();
      // 가지
      g.strokeStyle = trunkCol; g.lineWidth = Math.max(2, w * 0.24); g.lineCap = 'round';
      var bdir = hash(i * 5.3 + seed) > 0.5 ? 1 : -1;
      g.beginPath(); g.moveTo(x, baseY - h * 0.62); g.quadraticCurveTo(x + bdir * w * 1.2, baseY - h * 0.74, x + bdir * w * 2.6, baseY - h * 0.86); g.stroke();
      // 잎 무리
      var cr = canopyR * (0.85 + hash(i * 4.4 + seed) * 0.35);
      drawCanopy(g, x + bdir * cr * 0.35, topY + cr * 0.35, cr, canopyCols, i * 7.1 + seed);
      drawCanopy(g, x - bdir * cr * 0.55, topY + cr * 0.85, cr * 0.74, canopyCols, i * 9.7 + seed + 3);
      drawCanopy(g, x + bdir * cr * 1.05, topY + cr * 0.95, cr * 0.62, canopyCols, i * 5.9 + seed + 5);
      g.restore();
    }
  }

  /* v23: 밤 묘지 — 잎 없는 메마른 가지 실루엣 나무 */
  function drawBareTree(g, x, baseY, h, w, trunkCol, trunkHi, seed) {
    var lean = (hash(seed + 4.2) - 0.5) * w * 1.4;
    var topY = baseY - h * 0.86;
    g.fillStyle = trunkCol;
    g.beginPath();
    g.moveTo(x - w * 0.66, baseY);
    g.bezierCurveTo(x - w * 0.44, baseY - h * 0.28, x - w * 0.2 + lean * 0.4, baseY - h * 0.55, x - w * 0.16 + lean, topY);
    g.lineTo(x + w * 0.16 + lean, topY);
    g.bezierCurveTo(x + w * 0.24 + lean * 0.4, baseY - h * 0.55, x + w * 0.5, baseY - h * 0.28, x + w * 0.7, baseY);
    g.closePath(); g.fill();
    // 왼쪽 하이라이트
    g.strokeStyle = trunkHi; g.lineWidth = Math.max(1.4, w * 0.09); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - w * 0.3, baseY - h * 0.05); g.quadraticCurveTo(x - w * 0.24 + lean * 0.3, baseY - h * 0.5, x - w * 0.1 + lean, topY + h * 0.1); g.stroke();
    // 구불구불한 가지들
    g.strokeStyle = trunkCol;
    for (var b = 0; b < 4; b++) {
      var sy = baseY - h * (0.42 + 0.11 * b);
      var dir = ((b + Math.floor(hash(seed + 1.7) * 2)) % 2 === 0) ? 1 : -1;
      var len = h * (0.22 + 0.09 * hash(seed + b * 2.7));
      var lw = Math.max(2, w * (0.28 - 0.045 * b));
      var bx0 = x + lean * (0.5 + 0.12 * b);
      g.lineWidth = lw;
      g.beginPath(); g.moveTo(bx0, sy);
      g.quadraticCurveTo(bx0 + dir * len * 0.55, sy - len * 0.32, bx0 + dir * len, sy - len * 0.72);
      g.stroke();
      g.lineWidth = Math.max(1.2, lw * 0.52);
      g.beginPath(); g.moveTo(bx0 + dir * len * 0.52, sy - len * 0.3); g.lineTo(bx0 + dir * len * 0.86, sy - len * 0.08); g.stroke();
      g.beginPath(); g.moveTo(bx0 + dir * len * 0.82, sy - len * 0.58); g.lineTo(bx0 + dir * len * 1.14, sy - len * 0.86); g.stroke();
    }
  }

  /* v23: 하트 모양 패스(핑크 산맥 파티클·장식) */
  function heartPath(g, cx, cy, s) {
    g.beginPath();
    g.moveTo(cx, cy + s * 0.95);
    g.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.9, cy - s * 1.12, cx, cy - s * 0.35);
    g.bezierCurveTo(cx + s * 0.9, cy - s * 1.12, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.95);
    g.closePath();
  }

  /* v23: 바이옴 장식 — 밤 묘지 비석 / 파스텔·설산 봉우리 / 화산 */
  function drawGravesDeco(g, c, t, a) {
    setParallaxX(0.12, c);
    var ox = c.x * 0.12, W = view.w, H = view.h;
    var baseY = c.y + H * 0.87;
    var i0 = Math.floor(ox / 150) - 1, i1 = Math.ceil((ox + W) / 150) + 1;
    g.save();
    for (var i = i0; i <= i1; i++) {
      var x = i * 150 + hash(i * 3.3 + 7.1) * 80;
      var kind = hash(i * 5.7 + 2.2);
      var h = 34 + hash(i * 2.9 + 1.1) * 36;
      var w = 20 + hash(i * 4.1) * 14;
      g.globalAlpha = 0.85 * a;
      g.fillStyle = '#221a44';
      if (kind > 0.62) {
        roundRectPath(g, x - 3.5, baseY - h, 7, h, 2); g.fill();
        roundRectPath(g, x - 15, baseY - h * 0.72, 30, 6.5, 2.5); g.fill();
      } else {
        g.beginPath();
        g.moveTo(x - w / 2, baseY); g.lineTo(x - w / 2, baseY - h * 0.6);
        g.arc(x, baseY - h * 0.6, w / 2, Math.PI, 0);
        g.lineTo(x + w / 2, baseY); g.closePath(); g.fill();
        g.fillStyle = 'rgba(120,104,180,0.35)';
        roundRectPath(g, x - w / 2 + 4, baseY - h * 0.52, w - 8, 3.2, 1.6); g.fill();
      }
      // 희미한 유령불
      if (hash(i * 9.1 + 3.3) > 0.6) {
        var gl = g.createRadialGradient(x + 22, baseY - h - 18, 1, x + 22, baseY - h - 18, 14);
        gl.addColorStop(0, 'rgba(170,240,255,' + (0.5 * a).toFixed(2) + ')');
        gl.addColorStop(1, 'rgba(170,240,255,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(x + 22 + Math.sin(t * 1.4 + i) * 6, baseY - h - 18 + Math.cos(t * 1.1 + i) * 4, 14, 0, 6.283); g.fill();
      }
    }
    g.restore();
  }

  var PINK_PEAK_LAYERS = [
    { par: 0.05, every: 260, hMin: 150, hMax: 250, col: '#ffd4ea', hi: '#ffe8f5', snow: '#fffcfe', seed: 3.1 },
    { par: 0.10, every: 330, hMin: 220, hMax: 340, col: '#fbaed6', hi: '#ffc6e4', snow: '#ffe6f4', seed: 9.7 }
  ];
  var SNOW_PEAK_LAYERS = [
    { par: 0.05, every: 280, hMin: 170, hMax: 280, col: '#cfe9fb', hi: '#e8f5ff', snow: '#ffffff', seed: 4.3 },
    { par: 0.10, every: 340, hMin: 240, hMax: 370, col: '#a8d4f2', hi: '#c9e6fa', snow: '#f4fbff', seed: 8.1 }
  ];
  function drawMountainRange(g, c, t, a, layers, hearts) {
    for (var li = 0; li < layers.length; li++) {
      var L = layers[li];
      g.save(); g.globalAlpha = a;
      setParallaxX(L.par, c);
      var ox = c.x * L.par, W = view.w, H = view.h;
      var baseY = c.y + H * 0.92;
      var i0 = Math.floor(ox / L.every) - 1, i1 = Math.ceil((ox + W) / L.every) + 1;
      for (var i = i0; i <= i1; i++) {
        var cx = i * L.every + hash(i * 2.7 + L.seed) * L.every * 0.5;
        var h = L.hMin + hash(i * 1.9 + L.seed * 2.1) * (L.hMax - L.hMin);
        var w = h * (0.95 + hash(i * 4.3 + L.seed) * 0.35);
        g.fillStyle = L.col;
        g.beginPath(); g.moveTo(cx - w, baseY); g.lineTo(cx - w * 0.12, baseY - h); g.lineTo(cx + w * 0.06, baseY - h * 0.96); g.lineTo(cx + w, baseY); g.closePath(); g.fill();
        g.fillStyle = L.hi;
        g.beginPath(); g.moveTo(cx - w * 0.12, baseY - h); g.lineTo(cx - w, baseY); g.lineTo(cx - w * 0.12, baseY); g.closePath(); g.fill();
        g.fillStyle = L.snow;
        g.beginPath(); g.moveTo(cx - w * 0.12, baseY - h); g.lineTo(cx - w * 0.34, baseY - h * 0.72); g.lineTo(cx - w * 0.1, baseY - h * 0.76); g.lineTo(cx + w * 0.06, baseY - h * 0.96); g.closePath(); g.fill();
        // 등고선 흐름
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx - w * 0.45, baseY - h * 0.45); g.lineTo(cx - w * 0.12, baseY - h * 0.55); g.lineTo(cx + w * 0.2, baseY - h * 0.42); g.stroke();
      }
      g.restore();
    }
    if (hearts) {
      g.save(); g.globalAlpha = 0.55 * a;
      setParallaxX(0.04, c);
      var hx0 = c.x * 0.04;
      for (var k = 0; k < 5; k++) {
        var hx = hx0 + hash(k * 7.7 + 1.1) * (W + 160) - 60;
        var hy = c.y + view.h * (0.12 + 0.065 * k) + Math.sin(t * 0.8 + k) * 10;
        var hs = 10 + (k % 3) * 5;
        g.fillStyle = k % 2 ? 'rgba(255,255,255,0.8)' : 'rgba(255,158,206,0.8)';
        heartPath(g, hx, hy, hs); g.fill();
      }
      g.restore();
    }
  }
  function drawVolcanoDeco(g, c, t, a) {
    setParallaxX(0.06, c);
    var ox = c.x * 0.06, W = view.w, H = view.h;
    var baseY = c.y + H * 0.93;
    for (var i = Math.floor(ox / 640) - 1; i <= Math.ceil((ox + W) / 640) + 1; i++) {
      var cx = i * 640 + hash(i * 3.7 + 1.3) * 200;
      var h = 250 + hash(i * 2.1 + 5.5) * 90;
      var w = 360 + hash(i * 4.4) * 80;
      g.save(); g.globalAlpha = a;
      g.fillStyle = '#2a1626';
      g.beginPath(); g.moveTo(cx - w, baseY);
      g.quadraticCurveTo(cx - w * 0.25, baseY - h * 0.55, cx - w * 0.12, baseY - h);
      g.lineTo(cx + w * 0.12, baseY - h);
      g.quadraticCurveTo(cx + w * 0.25, baseY - h * 0.55, cx + w, baseY);
      g.closePath(); g.fill();
      // 분화구 빛
      var cr = g.createRadialGradient(cx, baseY - h, 4, cx, baseY - h, 130);
      var pulse = 0.8 + 0.2 * Math.sin(t * 2.1 + i);
      cr.addColorStop(0, 'rgba(255,214,110,' + (0.85 * pulse * a).toFixed(2) + ')');
      cr.addColorStop(0.35, 'rgba(255,110,40,' + (0.55 * pulse * a).toFixed(2) + ')');
      cr.addColorStop(1, 'rgba(255,80,30,0)');
      g.fillStyle = cr; g.beginPath(); g.arc(cx, baseY - h, 130, 0, 6.283); g.fill();
      // 용암 줄기
      g.strokeStyle = 'rgba(255,140,50,' + (0.75 * a).toFixed(2) + ')'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 10, baseY - h + 6); g.quadraticCurveTo(cx - 46, baseY - h * 0.6, cx - 84, baseY - h * 0.12); g.stroke();
      g.strokeStyle = 'rgba(255,190,80,' + (0.55 * a).toFixed(2) + ')'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx + 8, baseY - h + 8); g.quadraticCurveTo(cx + 30, baseY - h * 0.55, cx + 62, baseY - h * 0.2); g.stroke();
      // 연기
      g.fillStyle = 'rgba(70,40,60,' + (0.35 * a).toFixed(2) + ')';
      for (var s2 = 0; s2 < 4; s2++) {
        var sxx = cx + Math.sin(t * 0.7 + s2 * 1.9 + i) * 24;
        var syy = baseY - h - 26 - s2 * 26 + Math.cos(t * 0.9 + s2) * 8;
        g.beginPath(); g.arc(sxx, syy, 26 - s2 * 3, 0, 6.283); g.fill();
      }
      g.restore();
    }
  }
  function drawThemeDeco(g, c, t, th) {
    if (!th.deco) return;
    var a = th.decoA == null ? 1 : th.decoA;
    if (a <= 0.02) return;
    if (th.deco === 'graves') drawGravesDeco(g, c, t, a);
    else if (th.deco === 'pink') drawMountainRange(g, c, t, a, PINK_PEAK_LAYERS, true);
    else if (th.deco === 'snow') drawMountainRange(g, c, t, a, SNOW_PEAK_LAYERS, false);
    else if (th.deco === 'volcano') drawVolcanoDeco(g, c, t, a);
  }

  /* ======================================================================
   *  v30: 바이옴 경계 전환 — "겹침(고스팅) 없이, 색이 자연스럽게 녹아드는" 부드러운 전환
   *   · 각 바이옴은 여전히 자기 영역(슬래브)에만 딱 1번 그린다(오프스크린 clearRect + source-over/alpha=1 리셋, ctx try/finally 복원).
   *   · 실제 알파 페더 폭을 경계 ±EDGE_HALF(64px, 총 128px)로 넓혀 와이프가 더 부드럽다.
   *   · 경계 위에 출발·도착 바이옴의 하늘 대표색을 보간한 '대기(안개) 워시'(±160px, 최대 0.16)와
   *     두 하늘색의 중간 톤 '미스트 베일'(±72px, 최대 0.42)을 얇게 깔아, 어두운 바이옴↔밝은 바이옴(밤 보라→핑크 산맥)도
   *     색이 자연스럽게 넘어가고 나무·산 실루엣이 이중으로 비치지 않는다.
   *   · 모든 계산은 월드 X 고정 좌표 기준 → 전진·후퇴 스윙에도 깜빡임·재전환 0.
   * ==================================================================== */
  var TRANS_HALF = 196;   // 바이옴 전환(페더+대기 워시)이 허용되는 월드 X 범위(경계 ±196px)
  var EDGE_HALF = 68;     // 실제 알파 페더 반폭(월드 px) — 넓은 소프트 와이프(총 136px)
  var WASH_HALF = 176;    // 대기(안개) 워시 반폭(월드 px)
  var VEIL_HALF = 96;     // 중간 톤 미스트 베일 반폭(월드 px)
  var _maskCv = null, _maskCtx = null;
  function themeMaskCtx() {
    try {
      if (!_maskCv) { _maskCv = document.createElement('canvas'); _maskCtx = _maskCv.getContext('2d'); }
      if (!_maskCtx) return null;
      if (_maskCv.width !== canvas.width || _maskCv.height !== canvas.height) {
        _maskCv.width = canvas.width; _maskCv.height = canvas.height;
      }
      return _maskCtx;
    } catch (e) { return null; }
  }
  /* 바이옴 하늘 대표색 — sky 그라데이션 앞 3개 정지점의 가중 평균(대기 워시·미스트 베일 색) */
  function themeSkyTint(th) {
    try {
      var s0 = parseCol(th.sky[0][1]), s1 = parseCol(th.sky[1][1]), s2 = parseCol(th.sky[2][1]);
      return [
        Math.round(s0[0] * 0.34 + s1[0] * 0.36 + s2[0] * 0.30),
        Math.round(s0[1] * 0.34 + s1[1] * 0.36 + s2[1] * 0.30),
        Math.round(s0[2] * 0.34 + s1[2] * 0.36 + s2[2] * 0.30)
      ];
    } catch (e) { return [200, 220, 230]; }
  }

  function drawBackdrop(c, t) {
    var g = ctx;
    var startX = world && world.startX != null ? world.startX : CFG.START_X;
    var mult = world && world.scoreMult;
    var xL = c.x - TRANS_HALF, xR = c.x + view.w + TRANS_HALF;
    var bounds = MJ.themeBoundaries(xL, xR, startX, mult);
    var k = view.scale * view.dpr, offXpx = view.offX * view.dpr;
    /* 화면에 실제로 걸치는 경계만 추린다(경계 ±EDGE_HALF 밖이면 이 화면과 무관) */
    var vis = [];
    for (var bi = 0; bi < bounds.length; bi++) {
      var b = bounds[bi];
      var bxv = (b.x - c.x) * k + offXpx;
      if (bxv + EDGE_HALF * k < -1 || bxv - EDGE_HALF * k > canvas.width + 1) continue;
      var thR = themeForWorldX(b.x + 10), thL = themeForWorldX(b.x - 10);
      vis.push({ wx: b.x, bx: bxv, th: thR, thL: thL, tintL: themeSkyTint(thL), tintR: themeSkyTint(thR) });
    }
    if (!vis.length) {
      // 경계가 화면에 없으면: 화면 전체가 하나의 바이옴 — 딱 1번만 그린다
      drawBackdropTheme(c, t, themeForWorldX(c.x + view.w * 0.5));
      return;
    }
    /* 1) 화면 왼쪽 바이옴 — 자기 영역(화면 왼쪽 ~ 첫 경계 + EDGE_HALF)에만 그린다 */
    var b0 = vis[0];
    var leftW = Math.max(0, Math.min(canvas.width, b0.bx + EDGE_HALF * k));
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.beginPath(); g.rect(0, 0, leftW, canvas.height); g.clip();
    drawBackdropTheme(c, t, b0.thL);
    g.restore();
    /* 2) 경계마다 오른쪽(새) 바이옴을 오프스크린에 통째로 그린 뒤 경계 ±EDGE_HALF만 알파 마스크로 합성 */
    for (var vi = 0; vi < vis.length; vi++) {
      var v = vis[vi];
      var clipL = Math.max(0, v.bx - EDGE_HALF * k);
      var clipR = vi + 1 < vis.length ? Math.min(canvas.width, vis[vi + 1].bx + EDGE_HALF * k) : canvas.width;
      if (clipR <= clipL) continue;
      var mc = themeMaskCtx();
      if (!mc) {
        /* 비상 폴백: 오프스크린 캔버스를 만들 수 없으면 경계 오른쪽만 직접 그린다 */
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.beginPath(); g.rect(Math.max(0, Math.round(v.bx)), 0, canvas.width, canvas.height); g.clip();
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        drawBackdropTheme(c, t, v.th);
        g.restore();
        continue;
      }
      var mainCtx = ctx;
      try {
        ctx = mc;
        mc.setTransform(1, 0, 0, 1, 0, 0);
        mc.globalAlpha = 1; mc.globalCompositeOperation = 'source-over';
        mc.clearRect(0, 0, _maskCv.width, _maskCv.height);
        drawBackdropTheme(c, t, v.th);
      } finally {
        ctx = mainCtx;   // 예외가 나도 반드시 본 캔버스로 복원
      }
      mc.setTransform(1, 0, 0, 1, 0, 0);
      mc.globalAlpha = 1;
      mc.globalCompositeOperation = 'destination-in';
      var grad = mc.createLinearGradient(v.bx - EDGE_HALF * k, 0, v.bx + EDGE_HALF * k, 0);
      for (var mi = 0; mi <= 12; mi++) {
        var u = mi / 12, aa = u * u * (3 - 2 * u);
        grad.addColorStop(u, 'rgba(0,0,0,' + aa.toFixed(3) + ')');
      }
      mc.fillStyle = grad;
      mc.fillRect(0, 0, _maskCv.width, _maskCv.height);
      mc.globalCompositeOperation = 'source-over';
      mc.globalAlpha = 1;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.beginPath(); g.rect(clipL, 0, clipR - clipL, canvas.height); g.clip();
      g.drawImage(_maskCv, 0, 0);
      g.restore();
    }
    /* 3) v30: 대기 워시 + 미스트 베일 — 경계 일대의 색을 출발→도착 하늘색으로 자연스럽게 녹인다 */
    for (var vi2 = 0; vi2 < vis.length; vi2++) {
      var vm = vis[vi2];
      var halfW = WASH_HALF * k;
      if (vm.bx + halfW < 0 || vm.bx - halfW > canvas.width) continue;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      /* (a) 넓은 대기 워시: 왼쪽 하늘색 → 오른쪽 하늘색으로 보간, 양 끝 0% · 가운데 최대 0.16 */
      var wg = g.createLinearGradient(vm.bx - halfW, 0, vm.bx + halfW, 0);
      var ST = 12;
      for (var si2 = 0; si2 <= ST; si2++) {
        var uw = si2 / ST, su = uw * uw * (3 - 2 * uw);
        var wr = Math.round(lerp(vm.tintL[0], vm.tintR[0], su));
        var wgc = Math.round(lerp(vm.tintL[1], vm.tintR[1], su));
        var wb = Math.round(lerp(vm.tintL[2], vm.tintR[2], su));
        var aw = Math.pow(Math.sin(Math.PI * uw), 0.9) * 0.16;
        wg.addColorStop(uw, 'rgba(' + wr + ',' + wgc + ',' + wb + ',' + aw.toFixed(3) + ')');
      }
      g.fillStyle = wg;
      g.fillRect(vm.bx - halfW, 0, halfW * 2, canvas.height);
      /* (b) 중간 톤 미스트 베일: 두 하늘색의 중간 톤을 경계 중앙에 최대 0.42 — 겹친 실루엣을 감춘다 */
      var vhalf = VEIL_HALF * k;
      var mr = Math.round((vm.tintL[0] + vm.tintR[0]) / 2), mgc = Math.round((vm.tintL[1] + vm.tintR[1]) / 2), mb = Math.round((vm.tintL[2] + vm.tintR[2]) / 2);
      var vgrad = g.createLinearGradient(vm.bx - vhalf, 0, vm.bx + vhalf, 0);
      for (var sj = 0; sj <= 10; sj++) {
        var uj = sj / 10;
        var av = Math.pow(Math.sin(Math.PI * uj), 1.25) * 0.40;
        vgrad.addColorStop(uj, 'rgba(' + mr + ',' + mgc + ',' + mb + ',' + av.toFixed(3) + ')');
      }
      g.fillStyle = vgrad;
      g.fillRect(vm.bx - vhalf, 0, vhalf * 2, canvas.height);
      g.restore();
    }
  }

  function drawBackdropVector(c, t, th) {
    var g = ctx;
    g.globalAlpha = 1;
    setWorldTransform(c.x, c.y);
    var top = c.y, H = view.h, W = view.w;

    // 1) 하늘 — 테마별 그라데이션 (Stage 1 크림/복숭아 · Stage 2 보랏빛 노을 · Stage 3 청록 안개 · Stage 4 별빛 밤 · Stage 5 황금)
    var sky = g.createLinearGradient(0, top - 40, 0, top + H + 40);
    for (var si2 = 0; si2 < th.sky.length; si2++) sky.addColorStop(th.sky[si2][0], th.sky[si2][1]);
    g.fillStyle = sky;
    g.fillRect(c.x - 20, top - 20, W + 40, H + 40);

    // 1.5) 별빛 (Stage 2 노을 · Stage 4 밤하늘 · Stage 5 정상)
    if (th.stars) {
      setParallaxX(0.02, c);
      var sx0 = c.x * 0.02;
      for (var si = 0; si < th.stars; si++) {
        var stx = sx0 + hash(si * 3.1 + 1.7) * (W + 60) - 20;
        var sty = top - 10 + hash(si * 5.7 + 2.3) * H * 0.42;
        var tw = 0.4 + 0.5 * Math.abs(Math.sin(t * 1.1 + si * 2.1));
        g.fillStyle = 'rgba(255,240,220,' + tw.toFixed(2) + ')';
        g.beginPath(); g.arc(stx, sty, 0.9 + hash(si * 2.9) * 1.4, 0, 6.283); g.fill();
      }
    }

    // 2) 햇살 / 석양 광원
    setParallaxX(0.03, c);
    var sx = c.x * 0.03 + W * th.sunX, sy = top + H * th.sunY;   // v25: 월드 X를 따라가도 해·달이 화면 밖으로 밀려나지 않게 패럴랙스 기준 추가
    var glow = g.createRadialGradient(sx, sy, 6, sx, sy, W * th.sunR);
    for (var gi = 0; gi < th.glow.length; gi++) glow.addColorStop(th.glow[gi][0], th.glow[gi][1]);
    g.fillStyle = glow; g.beginPath(); g.arc(sx, sy, W * th.sunR, 0, 6.283); g.fill();
    g.fillStyle = th.disc; g.beginPath(); g.arc(sx, sy, W * th.discR, 0, 6.283); g.fill();

    // 비스듬한 햇살 빔 (은은하게)
    g.save();
    g.globalAlpha = th.beams;
    g.fillStyle = th.beamCol;
    for (var b = 0; b < 3; b++) {
      var bx = sx - W * (0.12 + b * 0.34);
      g.beginPath();
      g.moveTo(bx, sy - H * 0.06);
      g.lineTo(bx + W * 0.055, sy - H * 0.06);
      g.lineTo(bx - W * 0.34, top + H * 1.05);
      g.lineTo(bx - W * 0.5, top + H * 1.05);
      g.closePath(); g.fill();
    }
    g.restore();

    // 3) 바이옴 장식 (밤 묘지 비석 · 파스텔/설산 봉우리 · 화산) — 나무 층 뒤에 고요하게
    drawThemeDeco(g, c, t, th);

    // 3.5) 먼 숲 → 가까운 숲 (테마별 패럴랙스 레이어)
    for (var li = 0; li < th.layers.length; li++) {
      var ly2 = th.layers[li];
      drawTreeLayer(g, c, ly2.par, ly2.every, ly2.baseFrac, ly2.tallFrac, ly2.trunkW, ly2.trunkCol, ly2.trunkHi, ly2.canopyR, ly2.cols, ly2.seed, ly2.alpha, ly2.bare);
    }

    // 7) 아래쪽 숲 안개 — 테마 색으로 마무리 (v25: 나무 레이어 패럴랙스 변환이 남은 상태에서 월드 변환으로 그리도록 수정)
    g.save();
    setWorldTransform(c.x, c.y);
    var fog = g.createLinearGradient(0, top + H * 0.72, 0, top + H);
    for (var fi2 = 0; fi2 < th.fog.length; fi2++) fog.addColorStop(th.fog[fi2][0], th.fog[fi2][1]);
    g.fillStyle = fog; g.fillRect(c.x - 10, top + H * 0.7, W + 20, H * 0.32);
    g.restore();

    // 8) 위쪽을 감싸는 나뭇잎 캐노피 프레임
    setParallaxX(0.55, c);
    var ox = c.x * 0.55;
    var li0 = Math.floor(ox / 88) - 1, li1 = Math.ceil((ox + W) / 88) + 1;
    for (var li2 = li0; li2 <= li1; li2++) {
      var lx = li2 * 88 + hash(li2 * 2.3 + 1.1) * 60;
      var ly = top - 14 + hash(li2 * 1.7 + 4.2) * H * 0.085;
      var lr = 17 + hash(li2 * 3.1 + 7.7) * 13;
      var sway = Math.sin(t * 0.9 + li2 * 1.3) * 0.10;
      drawLeaf(g, lx, ly + Math.sin(t * 1.3 + li2) * 2.5, lr, 0.35 + hash(li2 * 5.1) * 0.9 + sway, th.leafCols[((li2 % th.leafCols.length) + th.leafCols.length) % th.leafCols.length], th.vein1);
      if (hash(li2 * 8.3 + 2.9) > 0.35) {
        drawLeaf(g, lx + 26, ly - 10 + hash(li2 * 6.1) * 18, lr * 0.72, -0.5 + hash(li2 * 3.3) * 0.8 - sway, th.leafCols[(((li2 + 3) % th.leafCols.length) + th.leafCols.length) % th.leafCols.length], th.vein2);
      }
    }

    drawBackdropParticles(c, t, th);
  }

  /* ======================================================================
   *  v26: 6종 바이옴 일러스트 배경 — v25의 크리스프 세로 경계 와이프는 그대로
   *   · drawBackdrop 이 경계 슬래브별로 이 함수를 호출한다(왼쪽=이전 바이옴 · 오른쪽=새 바이옴, 서로 반투명 혼합 없음)
   *   · 일러스트는 화면 높이에 맞춰 가로 패럴랙스(0.22) 타일링 · 인접 타일 미러링 · 이음매 옅은 안개 띠
   *   · 아래쪽 안개 70% + 아주 옅은 비네트만 더해 그림 색감은 살리고 전경은 또렷하게
   *   · 이미지 로드 전/실패 시 drawBackdropVector(기존 벡터 배경)로 폴백
   * ==================================================================== */
  function drawBackdropTheme(c, t, th) {
    var nm = th && th.id;
    var im = nm ? BG_IMGS[nm] : null;
    if (im && BG_IMG_OK[nm] && im.naturalWidth > 0) { drawBackdropIllo(c, t, th, im); return; }
    drawBackdropVector(c, t, th);
  }

  function drawBackdropIllo(c, t, th, im) {
    var g = ctx;
    setWorldTransform(c.x, c.y);
    var top = c.y, H = view.h, W = view.w;
    var iw = im.naturalWidth || 1280, ih = im.naturalHeight || 720;
    // 1) 하늘 바탕(이미지가 덮지 못하는 틈 방지)
    g.fillStyle = th.sky[0][1];
    g.fillRect(c.x - 20, top - 20, W + 40, H + 40);
    // 2) 바이옴 일러스트 — 가로 패럴랙스 타일링(홀수 타일 좌우 반전으로 이음매 연결)
    var tileH = H, tileW = H * (iw / ih);
    var par = 0.22;
    var base = c.x * (1 - par);
    var k0 = Math.floor((c.x - base) / tileW) - 1;
    var k1 = Math.ceil((c.x + W - base) / tileW) + 1;
    for (var k = k0; k <= k1; k++) {
      var tx = base + k * tileW;
      if (tx > c.x + W + 2 || tx + tileW < c.x - 2) continue;
      if (k & 1) {
        g.save();
        g.translate(tx + tileW, top);
        g.scale(-1, 1);
        g.drawImage(im, 0, 0, tileW, tileH);
        g.restore();
      } else {
        g.drawImage(im, tx, top, tileW, tileH);
      }
    }
    // 3) 이음매 페이드 — 미러 경계에 아주 옅은 세로 안개 띠를 덮어 대칭 티를 줄인다
    var fogLast = parseCol(th.fog[th.fog.length - 1][1]);
    var bandW = Math.max(16, tileW * 0.030);
    for (var s = k0; s <= k1; s++) {
      var sx = base + s * tileW;
      if (sx < c.x - bandW || sx > c.x + W + bandW) continue;
      /* v83: 이음매 안개 띠 — 로컬 translate 로 좌표를 고정해 바이옴·bandW 키로 그라데이션 캐시 */
      var cEnd = colStr([fogLast[0], fogLast[1], fogLast[2], 0]);
      var cMid = colStr([fogLast[0], fogLast[1], fogLast[2], Math.min(0.30, 0.10 + fogLast[3] * 0.25)]);
      var gseam = gradLinearCached(g, 'seam|' + (th && th.id || '') + '|' + Math.round(bandW * 10), -bandW, 0, bandW, 0, 0, cEnd, 0.5, cMid, 1, cEnd);
      g.save(); g.translate(sx, top);
      g.fillStyle = gseam;
      g.fillRect(-bandW, 0, bandW * 2, H);
      g.restore();
    }
    // 4) 아래쪽 안개 — 그림 색감을 살리도록 옅게(기존 안개의 70%)
    g.save();
    /* v83: 일러스트 바이옴 아래쪽 안개 — 카메라 y(top)·높이·바이옴 키로 캐시(지면 주행 중 대부분 히트) */
    var fogKey = 'bloFog|' + (th && th.id || '') + '|' + Math.round(top * 10) + '|' + Math.round(H);
    var fog = null;
    if (_gradCacheByCtx) { var fm = gradCacheMap(g); fog = fm ? fm.get(fogKey) : null; if (fog) GRAD_STATS.reused++; }
    if (!fog) {
      fog = g.createLinearGradient(0, top + H * 0.72, 0, top + H);
      for (var fi2 = 0; fi2 < th.fog.length; fi2++) {
        var fc = parseCol(th.fog[fi2][1]); fc[3] *= 0.70;
        fog.addColorStop(th.fog[fi2][0], colStr(fc));
      }
      GRAD_STATS.built++;
      if (_gradCacheByCtx) { var fm2 = gradCacheMap(g); if (fm2) { if (fm2.size >= GRAD_CACHE_MAX) fm2.delete(fm2.keys().next().value); fm2.set(fogKey, fog); if (fm2.size > GRAD_STATS.maxSize) GRAD_STATS.maxSize = fm2.size; } }
    }
    g.fillStyle = fog; g.fillRect(c.x - 10, top + H * 0.70, W + 20, H * 0.32);
    g.restore();
    // 5) 아주 옅은 비네트 — 전경(원숭이·기둥·발판·위험 지형·바나나)이 그림 위에서 또렷하게 보이도록
    g.save();
    /* v83: 비네트 — 카메라 X·Y 를 translate 로 분리해 W·H 키로 그라데이션 캐시 */
    var vg = gradRadialCached(g, 'vig|' + Math.round(W) + '|' + Math.round(H), W * 0.5, H * 0.52, Math.min(W, H) * 0.32, W * 0.5, H * 0.52, Math.max(W, H) * 0.78,
      0, 'rgba(0,0,0,0)', 0.72, 'rgba(0,0,0,0)', 1, 'rgba(12,10,20,0.16)');
    g.translate(c.x, top);
    g.fillStyle = vg; g.fillRect(-10, -10, W + 20, H + 20);
    g.restore();
    // 6) 바이옴 파티클(낙엽·눈송이·하트·불티·반딧불) — 이 바이옴 슬래브 안으로 클리핑되어 그려진다
    drawBackdropParticles(c, t, th);
  }

  /* v25의 바이옴 파티클(낙엽·눈송이·하트·불티 + 반딧불) — 벡터 배경과 일러스트 배경이 함께 쓴다 */
  function drawBackdropParticles(c, t, th) {
    var g = ctx;
    var top = c.y, H = view.h, W = view.w;
    // 9) 살랑살랑 떨어지는 것들 — 테마별 나뭇잎/눈발/하트/불티 (패럴랙스 0.85)
    setParallaxX(0.85, c);
    var fx0 = c.x * 0.85;
    var part = th.particle || 'leaf';
    for (var k = 0; k < th.falling; k++) {
      var seed = k * 7.3 + 1.9;
      var fallSpeed = 0.035 + hash(seed + 0.4) * 0.035;
      var prog = (hash(seed + 1.2) + t * (part === 'snow' ? fallSpeed * 1.5 : fallSpeed)) % 1;
      var fy = top - 30 + prog * (H + 60);
      var fx = fx0 + hash(seed + 2.6) * (W + 80) + Math.sin(t * 0.9 + seed) * 34 - prog * (part === 'snow' ? 44 : 70);
      var fr = 7.5 + hash(seed + 3.9) * 6.5;
      var fAl = 0.9 * Math.min(1, Math.min(prog * 8, (1 - prog) * 8));
      if (part === 'snow') {
        var sr = 2 + hash(seed + 5.1) * 3;
        g.globalAlpha = 0.82 * Math.min(1, Math.min(prog * 6, (1 - prog) * 6));
        g.fillStyle = th.leafCols[k % th.leafCols.length];
        g.beginPath(); g.arc(fx, fy, sr, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(170,214,244,0.5)';
        g.beginPath(); g.arc(fx + sr * 0.3, fy + sr * 0.35, sr * 0.42, 0, 6.283); g.fill();
        continue;
      }
      if (part === 'heart') {
        var rotH = Math.sin(t * 1.2 + seed) * 0.4;
        g.globalAlpha = 0.8 * Math.min(1, Math.min(prog * 8, (1 - prog) * 8));
        g.save(); g.translate(fx, fy); g.rotate(rotH);
        g.fillStyle = th.leafCols[k % th.leafCols.length];
        heartPath(g, 0, 0, fr * 0.62); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.55)';
        heartPath(g, -fr * 0.16, -fr * 0.18, fr * 0.2); g.fill();
        g.restore();
        continue;
      }
      if (part === 'ember') {
        var ey = top + H + 40 - prog * (H + 100);
        var er = 1.8 + hash(seed + 4.4) * 2.6;
        g.globalAlpha = (0.85 * Math.min(1, Math.min(prog * 6, (1 - prog) * 6)));
        var eg = g.createRadialGradient(fx, ey, 0.5, fx, ey, er * 4);
        eg.addColorStop(0, th.leafCols[k % th.leafCols.length]);
        eg.addColorStop(0.35, 'rgba(255,150,60,0.75)');
        eg.addColorStop(1, 'rgba(255,110,40,0)');
        g.fillStyle = eg; g.beginPath(); g.arc(fx, ey, er * 4, 0, 6.283); g.fill();
        g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(fx, ey, er * 0.7, 0, 6.283); g.fill();
        continue;
      }
      var rot = t * (0.5 + hash(seed + 4.8) * 0.7) * (hash(seed + 5.2) > 0.5 ? 1 : -1) + seed;
      g.globalAlpha = fAl;
      drawLeaf(g, fx, fy, fr, rot, th.leafCols[(k * 2 + 1) % th.leafCols.length], th.vein3);
    }
    g.globalAlpha = 1;

    // 10) 반딧불 (Stage 2 노을 · Stage 3 안개 · Stage 4 밤 · Stage 5 정상)
    if (th.fireflies) {
      /* v83: 반딧불 글로우 — 매 프레임 원형 그라데이션을 새로 만들지 않고 로컬 좌표 캐시 + globalAlpha 로 맥동 */
      var fgl0 = gradRadialCached(g, 'fireflyGlow', 0, 0, 0.5, 0, 0, 9, 0, 'rgba(255,245,170,0.85)', 1, 'rgba(255,220,120,0)');
      for (var fi = 0; fi < th.fireflies; fi++) {
        var fs = fi * 11.3 + 4.7;
        var ffx = fx0 + hash(fs) * (W + 60) + Math.sin(t * 0.6 + fs) * 26 - 30;
        var ffy = top + H * 0.28 + hash(fs + 1.3) * H * 0.58 + Math.cos(t * 0.9 + fs) * 14;
        var puls = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2 + fs * 1.7));
        g.translate(ffx, ffy);
        g.globalAlpha = puls;
        g.fillStyle = fgl0; g.beginPath(); g.arc(0, 0, 9, 0, 6.283); g.fill();
        g.globalAlpha = 1;
        g.fillStyle = 'rgba(255,250,200,' + (0.9 * puls).toFixed(2) + ')';
        g.beginPath(); g.arc(0, 0, 1.6, 0, 6.283); g.fill();
        g.translate(-ffx, -ffy);
      }
      g.globalAlpha = 1;
    }
  }

  /* ======================================================================
   *  렌더링 — v9 카툰 발판 (흙 기둥·황금빛 잔디 · 나무 판자 · 파란 무빙 발판)
   * ==================================================================== */
  function roundRectPath(g, x, y, w, h, r) {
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

  function drawGrassCap(g, p, t, th) {
    var x = p.x, y = p.y, w = p.w, h = 17;
    var gc = (th || curTheme()).grass;   // v25: 기둥의 세계 X 위치에 맞는 바이옴 잔디 색
    // 캡 아래 부드러운 그림자
    g.fillStyle = gc.shadow;
    roundRectPath(g, x + 2, y + 11, w - 4, 12, 6); g.fill();
    // 잔디 캡 본체 (윗면 둥근 모서리 + 아랫면 물결 스캘럽)
    g.beginPath();
    g.moveTo(x, y + 10);
    g.quadraticCurveTo(x, y, x + 10, y);
    g.lineTo(x + w - 10, y);
    g.quadraticCurveTo(x + w, y, x + w, y + 10);
    var seg = 24;
    var bx = x + w;
    while (bx > x + 1) {
      var nx = Math.max(x, bx - seg);
      g.quadraticCurveTo(bx - (bx - nx) * 0.5, y + h + 6, nx, y + h - 1);
      bx = nx;
    }
    g.closePath();
    /* v83: 정적 발판의 잔디 캡 그라데이션 캐시(바이옴·y·높이 키) */
    var grCap = (p.move || p.pend)
      ? (function () { var q = g.createLinearGradient(0, y, 0, y + h + 6); q.addColorStop(0, gc.top); q.addColorStop(0.35, gc.mid); q.addColorStop(0.75, gc.low); q.addColorStop(1, gc.deep); return q; })()
      : gradLinearCached(g, 'grass|' + (th && th.id || '') + '|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h + 6,
          0, gc.top, 0.35, gc.mid, 0.75, gc.low, 1, gc.deep);
    g.fillStyle = grCap; g.fill();
    g.lineWidth = 2.2; g.strokeStyle = gc.stroke; g.lineJoin = 'round'; g.stroke();
    // 윗면 하이라이트
    g.fillStyle = gc.hi;
    roundRectPath(g, x + 6, y + 2.2, w - 12, 4.2, 2.1); g.fill();
    // 잔디 풀잎 (바람에 살랑)
    var n = Math.floor(w / 20);
    for (var i = 0; i <= n; i++) {
      var gx = x + 10 + (w - 20) * (i / Math.max(1, n)) + (hash(p.id * 3.7 + i * 5.1) - 0.5) * 8;
      var gh = 6 + hash(p.id * 2.3 + i * 1.9) * 8;
      var sway = Math.sin(t * 1.8 + i * 0.7 + p.id) * 2.2;
      g.strokeStyle = i % 2 === 0 ? gc.bladeA : gc.bladeB;
      g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(gx, y + 1.5);
      g.quadraticCurveTo(gx + sway * 0.4, y - gh * 0.6, gx + sway, y - gh);
      g.stroke();
    }
    // 작은 나뭇잎 포인트
    for (var k = 0; k < Math.floor(w / 120); k++) {
      var lx = x + 24 + hash(p.id * 8.1 + k * 4.7) * (w - 48);
      drawLeaf(g, lx, y + 5.5 + hash(p.id + k) * 3, 5.5, hash(p.id * 2.1 + k) * 3, gc.leafCols[(p.id + k) % 3], null);
    }
  }

  function drawDirtBody(g, p, depth, th) {
    var x = p.x, y = p.y + 12, w = p.w, h = depth;
    var pk = (th || curTheme()).pillarKind || 'dirt';   // v23: 바이옴별 기둥 재질(흙·석조·사탕줄무늬·얼음·현무암) — v25: 기둥별 바이옴
    /* v83: 기둥 몸통 그라데이션 캐시(재질·y·깊이 키, 움직이는 발판은 제외) */
    var dirtH = Math.min(h, 800);
    var gr;
    if (p.move || p.pend) {
      gr = g.createLinearGradient(0, y, 0, y + dirtH);
      if (pk === 'stone') { gr.addColorStop(0, '#a9a7bd'); gr.addColorStop(0.3, '#8a889f'); gr.addColorStop(0.65, '#6a687e'); gr.addColorStop(1, '#494760'); }
      else if (pk === 'candy') { gr.addColorStop(0, '#ffc8e6'); gr.addColorStop(0.3, '#ff9ad0'); gr.addColorStop(0.65, '#f074b4'); gr.addColorStop(1, '#c95494'); }
      else if (pk === 'ice') { gr.addColorStop(0, '#ecf9ff'); gr.addColorStop(0.3, '#b6e2fa'); gr.addColorStop(0.65, '#7fc4ec'); gr.addColorStop(1, '#4f9bd0'); }
      else if (pk === 'rock') { gr.addColorStop(0, '#5a4038'); gr.addColorStop(0.3, '#442c28'); gr.addColorStop(0.65, '#301c1c'); gr.addColorStop(1, '#1e1012'); }
      else { gr.addColorStop(0, '#96552f'); gr.addColorStop(0.3, '#824525'); gr.addColorStop(0.65, '#6b371e'); gr.addColorStop(1, '#4d2716'); }
    } else {
      var dk = 'dirt|' + pk + '|' + Math.round(y * 10) + '|' + dirtH;
      if (pk === 'stone') gr = gradLinearCached(g, dk, 0, y, 0, y + dirtH, 0, '#a9a7bd', 0.3, '#8a889f', 0.65, '#6a687e', 1, '#494760');
      else if (pk === 'candy') gr = gradLinearCached(g, dk, 0, y, 0, y + dirtH, 0, '#ffc8e6', 0.3, '#ff9ad0', 0.65, '#f074b4', 1, '#c95494');
      else if (pk === 'ice') gr = gradLinearCached(g, dk, 0, y, 0, y + dirtH, 0, '#ecf9ff', 0.3, '#b6e2fa', 0.65, '#7fc4ec', 1, '#4f9bd0');
      else if (pk === 'rock') gr = gradLinearCached(g, dk, 0, y, 0, y + dirtH, 0, '#5a4038', 0.3, '#442c28', 0.65, '#301c1c', 1, '#1e1012');
      else gr = gradLinearCached(g, dk, 0, y, 0, y + dirtH, 0, '#96552f', 0.3, '#824525', 0.65, '#6b371e', 1, '#4d2716');
    }
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
    // 왼쪽 밝은 면 / 오른쪽 그늘
    g.fillStyle = pk === 'ice' ? 'rgba(255,255,255,0.34)' : (pk === 'stone' ? 'rgba(230,228,255,0.18)' : (pk === 'rock' ? 'rgba(255,150,90,0.12)' : 'rgba(255,200,130,0.16)'));
    g.fillRect(x + 2, y, Math.min(12, w * 0.12), h);
    var sw = Math.max(10, Math.min(20, w * 0.12));
    g.fillStyle = pk === 'ice' ? 'rgba(20,70,120,0.22)' : 'rgba(20,10,16,0.24)'; g.fillRect(x + w - sw, y, sw, h);

    if (pk === 'stone') {
      // 석조 블록 줄눈
      var row = 0;
      for (var sy = y + 22; sy < y + h; sy += 40) {
        g.fillStyle = 'rgba(34,30,54,0.36)';
        roundRectPath(g, x + 3, sy, w - 6, 5, 2.5); g.fill();
        g.fillStyle = 'rgba(226,224,255,0.14)';
        roundRectPath(g, x + 3, sy + 5, w - 6, 3, 1.5); g.fill();
        var off = (row % 2 === 0 ? 0.5 : 0.33) * w;
        g.fillStyle = 'rgba(34,30,54,0.3)';
        g.fillRect(x + off - 1.5, sy - 18, 3, 18);
        if (w > 70) g.fillRect(x + Math.min(w - 8, off + w * 0.4), sy - 18, 3, 18);
        row++;
      }
      for (var mi = 0; mi < Math.max(1, Math.floor(w / 60)); mi++) {
        var mx2 = x + 14 + hash(p.id * 4.3 + mi * 3.7) * Math.max(4, w - 28);
        var my2 = y + 40 + hash(p.id * 2.9 + mi) * Math.min(220, h - 60);
        g.strokeStyle = 'rgba(60,52,96,0.55)'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(mx2, my2); g.lineTo(mx2 + 5, my2 + 12); g.lineTo(mx2 - 2, my2 + 22); g.stroke();
      }
    } else if (pk === 'candy') {
      // 사탕 줄무늬 (분홍·흰색 교대)
      for (var sy2 = y + 20, ri = 0; sy2 < y + h; sy2 += 28, ri++) {
        g.fillStyle = ri % 2 === 0 ? 'rgba(255,244,252,0.55)' : 'rgba(214,84,150,0.28)';
        roundRectPath(g, x + 2, sy2, w - 4, 12, 5); g.fill();
      }
      for (var si2 = 0; si2 < Math.max(2, Math.floor(w / 34)); si2++) {
        var sx2 = x + 12 + hash(p.id * 6.1 + si2 * 2.3) * Math.max(4, w - 24);
        var sy3 = y + 30 + hash(p.id * 3.7 + si2) * Math.min(240, h - 50);
        g.fillStyle = si2 % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(255,214,236,0.8)';
        g.beginPath(); g.arc(sx2, sy3, 2.4, 0, 6.283); g.fill();
      }
    } else if (pk === 'ice') {
      // 얼음 결정·사선 광택
      for (var ic = 0; ic < Math.max(2, Math.floor(w / 40)); ic++) {
        var ix = x + 12 + hash(p.id * 5.1 + ic * 3.3) * Math.max(4, w - 30);
        var iy = y + 36 + hash(p.id * 2.3 + ic * 7.1) * Math.min(260, h - 60);
        var ih = 16 + hash(p.id + ic) * 20;
        g.fillStyle = 'rgba(255,255,255,0.42)';
        g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + 6, iy + ih * 0.5); g.lineTo(ix, iy + ih); g.lineTo(ix - 6, iy + ih * 0.5); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(214,244,255,0.65)'; g.lineWidth = 1.4; g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3;
      for (var gl2 = 0; gl2 < 3; gl2++) {
        var gy2 = y + 30 + gl2 * 70;
        if (gy2 > y + h - 20) break;
        g.beginPath(); g.moveTo(x + 6, gy2 + 26); g.lineTo(x + w - 6, gy2); g.stroke();
      }
    } else if (pk === 'rock') {
      // 현무암 균열 사이로 달군 용암 빛
      var pulse = 0.65 + 0.35 * Math.sin((world ? world.time : 0) * 2.2 + p.id);
      for (var mk = 0; mk < Math.max(1, Math.floor(w / 48)); mk++) {
        var kx = x + 14 + hash(p.id * 7.7 + mk * 4.1) * Math.max(4, w - 30);
        var ky = y + 30 + hash(p.id * 4.9 + mk * 2.3) * Math.min(240, h - 50);
        g.strokeStyle = 'rgba(255,120,50,' + (0.72 * pulse).toFixed(2) + ')'; g.lineWidth = 2.6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + 7, ky + 12); g.lineTo(kx - 4, ky + 26); g.lineTo(kx + 4, ky + 38); g.stroke();
        g.strokeStyle = 'rgba(255,210,120,' + (0.5 * pulse).toFixed(2) + ')'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + 7, ky + 12); g.stroke();
      }
    } else {
      // 기존 흔결 줄무늬 + 자갈
      var idx = 0;
      for (var sy4 = y + 26; sy4 < y + h; sy4 += 46) {
        g.fillStyle = idx % 2 === 0 ? 'rgba(58,26,12,0.30)' : 'rgba(156,92,52,0.26)';
        roundRectPath(g, x + 4, sy4, w - 8, 9, 4.5); g.fill();
        if (idx % 3 === 0) {
          g.fillStyle = 'rgba(255,205,140,0.14)';
          roundRectPath(g, x + 4, sy4 - 3, w - 8, 3, 1.5); g.fill();
        }
        idx++;
      }
      var nPeb = Math.min(10, Math.floor(w / 52));
      for (var k = 0; k < nPeb; k++) {
        var rx = x + 16 + hash(p.id * 11.3 + k * 3.1) * Math.max(4, w - 34);
        var ry = y + 34 + hash(p.id * 5.7 + k * 9.2) * Math.max(10, Math.min(240, h - 60));
        var rw = 5 + hash(p.id * 2.9 + k) * 6;
        g.fillStyle = '#5a3019'; g.beginPath(); g.ellipse(rx, ry, rw, rw * 0.66, 0, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(255,200,140,0.28)'; g.beginPath(); g.ellipse(rx - rw * 0.25, ry - rw * 0.24, rw * 0.55, rw * 0.3, 0, 0, 6.283); g.fill();
      }
    }
    // 좌우 외곽선
    g.fillStyle = pk === 'stone' ? '#2c2848' : (pk === 'candy' ? '#8a2c5e' : (pk === 'ice' ? '#2f6d9c' : (pk === 'rock' ? '#1a0c0c' : '#4a2614')));
    g.fillRect(x - 1.5, y, 3, h);
    g.fillRect(x + w - 1.5, y, 3, h);
  }

  function drawVines(g, p, t) {
    var n = Math.floor(p.w / 150);
    for (var i = 0; i < n; i++) {
      var vx = p.x + 60 + i * 150 + hash(p.id * 29 + i) * 50;
      var vl = 28 + hash(p.id * 3 + i) * 34;
      var sw = Math.sin(t * 1.3 + i * 0.9 + p.id) * 6;
      g.strokeStyle = '#3f8f45'; g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(vx, p.y + 14);
      g.bezierCurveTo(vx + sw * 0.4, p.y + 14 + vl * 0.4, vx - sw * 0.4, p.y + 14 + vl * 0.7, vx + sw, p.y + 14 + vl);
      g.stroke();
      drawLeaf(g, vx + sw * 0.7, p.y + 14 + vl * 0.55, 6.5, 0.9 + sw * 0.03, '#5aa84a', null);
      drawLeaf(g, vx + sw, p.y + 14 + vl, 7.5, 2.4 + sw * 0.03, '#74bd55', null);
    }
  }

  /* v47: 용암 구덩이 위 좁은 흑요석 디딤돌(catStone) — 날카로운 흑요석 판 + 아래로 붉은 용암 잔불 반사 */
  function drawObsidianStone(g, p, t) {
    var now = world ? world.time : t;
    var x = p.x, y = p.y, w = p.w, h = 22;
    var br = 0.5 + 0.5 * Math.sin(now * 2.4 + p.id * 0.9);
    g.save();
    // 아래쪽 용암 열기 잔광
    coopGlow(g, x + w / 2, y + h + 6, w * 0.64, 22, 0.16 + 0.08 * br, '255,120,50');
    // 그림자
    g.fillStyle = 'rgba(20,8,14,0.42)';
    roundRectPath(g, x + 3, y + h - 1, w - 6, 8, 4); g.fill();
    // 흑요석 몸통 (다각형 — 날카롭게 깎인 윗면)
    var gr = gradLinearCached(g, 'obsid|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, '#4b3f66', 0.35, '#2b2340', 1, '#151022');   // v83 캐시
    g.beginPath();
    g.moveTo(x + 3, y + 3); g.lineTo(x + w * 0.22, y); g.lineTo(x + w * 0.78, y); g.lineTo(x + w - 3, y + 3);
    g.lineTo(x + w, y + h - 4); g.lineTo(x + w - 10, y + h); g.lineTo(x + 10, y + h); g.lineTo(x, y + h - 4);
    g.closePath(); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.2; g.strokeStyle = '#0d0818'; g.lineJoin = 'round'; g.stroke();
    // 윗면 하이라이트(보랏빛 유리 광택)
    g.beginPath();
    g.moveTo(x + 7, y + 4.2); g.lineTo(x + w * 0.24, y + 1.8); g.lineTo(x + w * 0.74, y + 1.8); g.lineTo(x + w - 8, y + 4);
    g.strokeStyle = 'rgba(196,172,255,0.62)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke();
    // 용암 반사 균열
    g.strokeStyle = 'rgba(255,138,58,' + (0.38 + 0.24 * br).toFixed(3) + ')'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x + w * 0.30, y + 8); g.lineTo(x + w * 0.44, y + 13); g.lineTo(x + w * 0.38, y + 18); g.moveTo(x + w * 0.66, y + 7); g.lineTo(x + w * 0.58, y + 12); g.stroke();
    // 맨틀 모서리 잔별
    coopTwinkles(g, now, x + w / 2, y - 2, w - 8, 12, 2, 0.40, '255,176,110', p.id * 1.3);
    g.restore();
  }

  /* v48: 쌍둥이 기둥 용암 협곡의 좁은 흑요석 기둥 — 용암에서 솟은 어두운 흑요석 기둥 + 윗면 보랏빛 광택 + 붉은 균열 */
  function drawTwinPillar(g, p, t) {
    var now = world ? world.time : t;
    var x = p.x, y = p.y, w = p.w, h = Math.max(p.h, 420) + 180;
    var br = 0.5 + 0.5 * Math.sin(now * 2.2 + p.id * 0.8);
    g.save();
    var gr = gradLinearCached(g, 'twinp|' + Math.round(y * 10) + '|' + Math.round(h), 0, y, 0, y + h, 0, '#4a3d68', 0.14, '#322a4c', 0.55, '#201a34', 1, '#120e20');   // v83 캐시
    g.beginPath();
    g.moveTo(x + 2, y + 4); g.lineTo(x + w * 0.18, y); g.lineTo(x + w * 0.82, y); g.lineTo(x + w - 2, y + 4);
    g.lineTo(x + w - 5, y + h); g.lineTo(x + 5, y + h); g.closePath();
    g.fillStyle = gr; g.fill();
    g.lineWidth = 2.6; g.strokeStyle = '#0c0818'; g.lineJoin = 'round'; g.stroke();
    g.beginPath();
    g.moveTo(x + 6, y + 4.5); g.lineTo(x + w * 0.2, y + 2); g.lineTo(x + w * 0.8, y + 2); g.lineTo(x + w - 6, y + 4.5);
    g.strokeStyle = 'rgba(206,182,255,0.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.stroke();
    g.strokeStyle = 'rgba(255,138,58,' + (0.34 + 0.22 * br).toFixed(3) + ')'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x + w * 0.36, y + 18); g.lineTo(x + w * 0.44, y + 44); g.lineTo(x + w * 0.34, y + 74); g.lineTo(x + w * 0.42, y + 112);
    g.moveTo(x + w * 0.66, y + 12); g.lineTo(x + w * 0.58, y + 38); g.lineTo(x + w * 0.66, y + 66);
    g.stroke();
    var lg = g.createLinearGradient(0, y + h - 170, 0, y + h);
    lg.addColorStop(0, 'rgba(255,120,40,0)'); lg.addColorStop(1, 'rgba(255,120,40,' + (0.22 + 0.10 * br).toFixed(3) + ')');
    g.fillStyle = lg; g.fillRect(x + 3, y + h - 170, w - 6, 170);
    coopTwinkles(g, now, x + w / 2, y - 4, w - 10, 12, 2, 0.42, '255,190,120', p.id * 1.1);
    g.restore();
  }

  function drawPlank(g, p) {
    var x = p.x, y = p.y, w = p.w, h = 15;
    g.fillStyle = 'rgba(60,28,10,0.28)';
    roundRectPath(g, x + 4, y + h, w - 8, 11, 5.5); g.fill();
    var gr = (p.move || p.pend)
      ? (function () { var q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#f0c07c'); q.addColorStop(0.4, '#d39a55'); q.addColorStop(1, '#9a632f'); return q; })()
      : gradLinearCached(g, 'plank|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, '#f0c07c', 0.4, '#d39a55', 1, '#9a632f');   // v83 캐시
    roundRectPath(g, x, y, w, h, 7.5); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.6; g.strokeStyle = '#4a2a12'; g.stroke();
    g.fillStyle = 'rgba(255,240,200,0.72)'; roundRectPath(g, x + 5, y + 2.4, w - 10, 3.4, 1.7); g.fill();
    g.strokeStyle = 'rgba(110,62,26,0.42)'; g.lineWidth = 1.3; g.lineCap = 'round';
    for (var gx = x + 22; gx < x + w - 14; gx += 30) {
      g.beginPath(); g.moveTo(gx, y + 5.5); g.quadraticCurveTo(gx + 7, y + 8.5, gx + 14, y + 6.5); g.stroke();
    }
    g.strokeStyle = 'rgba(90,50,20,0.4)'; g.lineWidth = 1.4;
    for (var sx = x + 46; sx < x + w - 16; sx += 46) { g.beginPath(); g.moveTo(sx, y + 2.5); g.lineTo(sx, y + h - 2.5); g.stroke(); }
    [x + 9, x + w - 9].forEach(function (bx) {
      g.fillStyle = '#6a421f'; g.beginPath(); g.arc(bx, y + h * 0.5, 2.4, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,225,180,0.65)'; g.beginPath(); g.arc(bx - 0.7, y + h * 0.5 - 0.7, 0.9, 0, 6.283); g.fill();
    });
  }

  function drawBluePlatform(g, p, t) {
    var x = p.x, y = p.y, w = p.w, h = Math.max(14, p.h);
    // v11: 공중 레일(리프트 줄)과 이동 방향 배지(↔/↕)는 그리지 않는다 — 발판만 깔끔하게 공중에 떠 있다
    g.fillStyle = 'rgba(30,70,130,0.22)';
    roundRectPath(g, x + 3, y + h, w - 6, 12, 6); g.fill();
    var gr = (p.move || p.pend)
      ? (function () { var q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#a9ddff'); q.addColorStop(0.32, '#63b0f5'); q.addColorStop(0.78, '#3f86da'); q.addColorStop(1, '#2a62b4'); return q; })()
      : gradLinearCached(g, 'blue|' + Math.round(y * 10) + '|' + Math.round(h * 10), 0, y, 0, y + h, 0, '#a9ddff', 0.32, '#63b0f5', 0.78, '#3f86da', 1, '#2a62b4');   // v83 캐시
    roundRectPath(g, x, y, w, h, Math.min(10, Math.max(4, h / 2))); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.6; g.strokeStyle = '#1c3f6c'; g.stroke();
    g.fillStyle = 'rgba(240,250,255,0.78)'; roundRectPath(g, x + 5, y + 2.6, w - 10, 3.6, 1.8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.22)'; roundRectPath(g, x + 3, y + 3, 9, h - 6, 4); g.fill();
    roundRectPath(g, x + w - 12, y + 3, 9, h - 6, 4); g.fill();
    for (var bx = x + 18; bx < x + w - 14; bx += 22) {
      g.fillStyle = '#cfe9ff'; g.beginPath(); g.arc(bx + 3, y + h * 0.56, 2.1, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(20,50,90,0.55)'; g.beginPath(); g.arc(bx + 3.7, y + h * 0.56 + 0.7, 1.0, 0, 6.283); g.fill();
    }
  }

  /* ======================================================================
   *  v27: 수면·용암 뗏목(surfaceRaft) — 물 위=나무 뗏목(연잎 장식), 용암 위=내화 현무암 판
   *   · 충돌 윗면 p.y 는 웅덩이 표면보다 6px 위. 둥둥 뜨는 연출은 시각 전용(충돌·피격 판정 불변).
   *   · 오리지널 카툰 스타일 — 사진/게임 에셋 참조 없음.
   * ==================================================================== */
  function drawSurfaceRaft(g, p, t, isLava) {
    var x = p.x, y = p.y, w = p.w;
    var now = world ? world.time : t;
    var bob = Math.sin(now * (isLava ? 1.35 : 1.8) + p.id * 1.17) * (isLava ? 0.9 : 1.6);
    g.save();
    g.translate(0, bob);
    if (isLava) {
      /* 내화 현무암 판 — 아래 용암 열기 글로우(판정 제외) + 밝은 열 차단 테두리 */
      var heat = gradLinearCached(g, 'raftHeat|' + Math.round(y * 10), 0, y + 5, 0, y + 28, 0, 'rgba(255,170,60,0.55)', 1, 'rgba(255,110,30,0)');   // v83 캐시
      g.fillStyle = heat;
      roundRectPath(g, x + 3, y + 6, w - 6, 26, 9); g.fill();
      // 현무암 본판
      g.fillStyle = 'rgba(20,8,14,0.35)';
      roundRectPath(g, x + 3, y + 15, w - 6, 12, 6); g.fill();
      var sg = gradLinearCached(g, 'raftLava|' + Math.round(y * 10), 0, y, 0, y + 18, 0, '#7f7488', 0.38, '#55495e', 1, '#2b2336');   // v83 캐시
      roundRectPath(g, x, y, w, 18, 7); g.fillStyle = sg; g.fill();
      g.lineWidth = 2.6; g.strokeStyle = '#1a1322'; g.lineJoin = 'round'; g.stroke();
      // 윗면 하이라이트(열 차단 금박 띠)
      g.fillStyle = 'rgba(255,226,160,0.72)';
      roundRectPath(g, x + 5, y + 2.2, w - 10, 3.2, 1.6); g.fill();
      // v28: 화살표처럼 보이던 `>` 자국(균열)은 제거 — 작은 잔열 점점이(둥근 은은한 잔불)만 남긴다
      for (var cv = 0; cv < 4; cv++) {
        var cx = x + w * (0.20 + cv * 0.20);
        var gl2 = gradRadialCached(g, 'raftEmber|' + Math.round(cx * 10) + '|' + Math.round(y * 10), cx, y + 10.5, 0.5, cx, y + 10.5, 7, 0, 'rgba(255,196,96,0.85)', 1, 'rgba(255,150,50,0)');   // v83 캐시
        g.fillStyle = gl2; g.beginPath(); g.arc(cx, y + 10.5, 7, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(255,232,170,0.9)'; g.beginPath(); g.arc(cx, y + 10.5, 1.4, 0, 6.283); g.fill();
      }
      // 양끝 강철 보강 브래킷 + 리벳
      [x + 4, x + w - 16].forEach(function (bx) {
        var bg2 = gradLinearCached(g, 'raftBracket|' + Math.round(y * 10), 0, y, 0, y + 18, 0, '#f2d795', 1, '#a9782e');   // v83 캐시
        roundRectPath(g, bx, y + 1, 12, 16, 3); g.fillStyle = bg2; g.fill();
        g.lineWidth = 1.8; g.strokeStyle = '#4a3212'; g.stroke();
        g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(bx + 6, y + 9, 1.9, 0, 6.283); g.fill();
      });
    } else {
      /* 나무 뗏목 — 물결 잔상 + 둥구미 통나무 3~4개 + 밧줄 + 연잎 */
      g.strokeStyle = 'rgba(230,250,255,0.8)'; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath();
      for (var wx = 0; wx <= w; wx += 12) {
        var wy = y + 22 + Math.sin(now * 2.0 + (x + wx) * 0.045) * 1.8;
        if (wx === 0) g.moveTo(x + wx, wy); else g.lineTo(x + wx, wy);
      }
      g.stroke();
      g.fillStyle = 'rgba(8,44,80,0.30)';
      roundRectPath(g, x + 4, y + 15, w - 8, 10, 5); g.fill();
      var lg = gradLinearCached(g, 'raftWood|' + Math.round(y * 10), 0, y, 0, y + 18, 0, '#f3c88d', 0.45, '#d39a55', 1, '#8f5c2c');   // v83 캐시
      roundRectPath(g, x, y, w, 18, 8); g.fillStyle = lg; g.fill();
      g.lineWidth = 2.6; g.strokeStyle = '#4a2a12'; g.lineJoin = 'round'; g.stroke();
      // 통나무 마디
      g.strokeStyle = 'rgba(96,54,20,0.5)'; g.lineWidth = 1.4;
      for (var lx = x + 24; lx < x + w - 16; lx += 26) { g.beginPath(); g.moveTo(lx, y + 3); g.lineTo(lx, y + 15); g.stroke(); }
      // 윗면 밝은 결
      g.fillStyle = 'rgba(255,242,206,0.72)'; roundRectPath(g, x + 5, y + 2.3, w - 10, 3.2, 1.6); g.fill();
      // 밧줄 두 줄
      [x + w * 0.26, x + w * 0.74].forEach(function (rx, ri) {
        g.strokeStyle = '#8a5526'; g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(rx - 3, y + 1.5); g.lineTo(rx + 3, y + 16.5); g.stroke();
        g.strokeStyle = 'rgba(255,224,170,0.55)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(rx - 2.2, y + 2.5); g.lineTo(rx + 3.8, y + 15.5); g.stroke();
      });
      // 연잎 장식(왼쪽 끝)
      var lpx = x + 13, lpy = y + 3;
      g.fillStyle = '#4fa85a'; g.beginPath(); g.ellipse(lpx, lpy, 10, 4.6, -0.12, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(170,230,150,0.65)'; g.beginPath(); g.ellipse(lpx - 2.2, lpy - 1.2, 4.6, 1.9, -0.12, 0, 6.283); g.fill();
    }
    g.restore();
  }

  /* ======================================================================
   *  v28: 롤러(컨베이어) 뗏목 — plat.conveyor(+1 →, -1 ←)이 있는 surfaceRaft.
   *   · 벨트 위 화살표(>>> / <<<)가 world.time × CONVEYOR_SPEED 로 실제로 흐르고,
   *     양끝 회전 드럼(원통)이 벨트 이동에 맞춰 돌아간다 → 한눈에 롤러임이 보인다.
   *   · 물 위=나무 프레임 + 청록 벨트 · 용암 위=강철 프레임 + 자줏빛 벨트(열 차단 금 박음).
   *   · 충돌 윗면은 p.y 그대로 — 그림만 바뀐다(물리·판정 불변).
   * ==================================================================== */
  function drawConveyorRaft(g, p, t, isLava) {
    var x = p.x, y = p.y, w = p.w;
    var dir = p.conveyor > 0 ? 1 : -1;
    var now = world ? world.time : t;
    var speed = CFG.CONVEYOR_SPEED || 96;
    var frameHi = isLava ? '#a89ab8' : '#f0c586';
    var frameMid = isLava ? '#7a6f8c' : '#c9934f';
    var frameLo = isLava ? '#3a3148' : '#7a4a20';
    var beltHi = isLava ? '#5a5170' : '#6b4a2a';
    var beltMid = isLava ? '#3c3452' : '#4a311c';
    var beltLo = isLava ? '#241e36' : '#2c1b0d';
    var chevCol = isLava ? 'rgba(255,214,110,0.95)' : 'rgba(255,240,190,0.95)';
    var bodyH = 20, drumR = 11, cy = y + bodyH * 0.5;
    g.save();
    if (isLava) {
      /* 용암 위 열기 글로우(판정 제외) */
      var heat = gradLinearCached(g, 'convHeat|' + Math.round(y * 10), 0, y + 6, 0, y + 30, 0, 'rgba(255,170,60,0.55)', 1, 'rgba(255,110,30,0)');   // v83 캐시
      g.fillStyle = heat;
      roundRectPath(g, x + 4, y + 8, w - 8, 26, 10); g.fill();
    }
    // 1) 벨트 몸통(양끝 드럼과 이어지는 둥근 사각 실루엣) + 아래 그늘
    g.fillStyle = 'rgba(16,8,14,0.35)';
    roundRectPath(g, x + 4, y + bodyH - 2, w - 8, 11, 5.5); g.fill();
    var bg = gradLinearCached(g, 'convBody|' + (isLava ? 1 : 0) + '|' + Math.round(y * 10), 0, y, 0, y + bodyH, 0, beltHi, 0.5, beltMid, 1, beltLo);   // v83 캐시
    roundRectPath(g, x + 2, y, w - 4, bodyH, 9); g.fillStyle = bg; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = frameLo; g.lineJoin = 'round'; g.stroke();
    // 2) 흐르는 벨트 띠(드럼 사이) — 안쪽에 클립하고 화살표를 speed×time 으로 굴린다
    var belX0 = x + 16, belX1 = x + w - 16, belW = Math.max(8, belX1 - belX0);
    g.save();
    roundRectPath(g, belX0, y + 3, belW, bodyH - 6, 4); g.clip();
    var beltG = gradLinearCached(g, 'convBelt|' + (isLava ? 1 : 0) + '|' + Math.round(y * 10), 0, y + 3, 0, y + bodyH - 3,
      0, isLava ? '#2a233c' : '#3a2614', 0.5, isLava ? '#463c62' : '#5c3c20', 1, isLava ? '#221c34' : '#2f1d0e');   // v83 캐시
    g.fillStyle = beltG; g.fillRect(belX0, y + 3, belW, bodyH - 6);
    // 벨트 이동 줄무늬(트레드)
    var gap = 28;
    var flow = (now * speed) % gap; if (flow < 0) flow += gap;
    for (var tx = belX0 - gap + flow; tx < belX1 + gap; tx += gap) {
      g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(tx, y + 3); g.lineTo(tx, y + bodyH - 3); g.stroke();
    }
    // 흐르는 화살표(>>> 또는 <<<) — 방향 dir 쪽으로 굴러간다
    var chevGap = 30;
    var cflow = (now * speed * dir) % chevGap; if (cflow < 0) cflow += chevGap;
    for (var cx2 = belX0 - chevGap + cflow; cx2 < belX1 + chevGap; cx2 += chevGap) {
      for (var k2 = 0; k2 < 2; k2++) {
        var ox = cx2 + (dir > 0 ? k2 * 8 : -k2 * 8);
        g.strokeStyle = chevCol; g.lineWidth = 2.8; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath();
        if (dir > 0) { g.moveTo(ox - 4, y + 5.5); g.lineTo(ox + 3, y + 10); g.lineTo(ox - 4, y + 14.5); }
        else { g.moveTo(ox + 4, y + 5.5); g.lineTo(ox - 3, y + 10); g.lineTo(ox + 4, y + 14.5); }
        g.stroke();
      }
    }
    g.restore();
    // 3) 양끝 회전 드럼(원통) — 벨트 이동에 맞춰 살아 돌아간다
    var ang = (now * speed / drumR) * dir;
    [x + 12, x + w - 12].forEach(function (dx2) {
      var dg = gradRadialCached(g, 'convDrum|' + (isLava ? 1 : 0) + '|' + Math.round(dx2 * 10) + '|' + Math.round(cy * 10), dx2 - 3, cy - 3, 1, dx2, cy, drumR,
        0, isLava ? '#efe2b0' : '#ffe8b8', 0.55, frameMid, 1, frameLo);   // v83 캐시
      g.fillStyle = dg; g.beginPath(); g.arc(dx2, cy, drumR, 0, 6.283); g.fill();
      g.lineWidth = 2.2; g.strokeStyle = frameLo; g.stroke();
      // 회전 살(스포크) — 회전 방향이 belt와 같다
      g.save(); g.translate(dx2, cy); g.rotate(ang);
      g.strokeStyle = 'rgba(30,16,8,0.78)'; g.lineWidth = 2.0; g.lineCap = 'round';
      for (var s2 = 0; s2 < 3; s2++) {
        g.rotate(Math.PI / 3);
        g.beginPath(); g.moveTo(-drumR + 3.2, 0); g.lineTo(drumR - 3.2, 0); g.stroke();
      }
      g.restore();
      g.fillStyle = frameHi; g.beginPath(); g.arc(dx2, cy, 2.4, 0, 6.283); g.fill();
      g.fillStyle = frameLo; g.beginPath(); g.arc(dx2, cy, 1.0, 0, 6.283); g.fill();
    });
    // 4) 방향 표시 못(양끝 상단) + 금속 레일 하이라이트
    g.fillStyle = 'rgba(255,236,190,0.55)';
    roundRectPath(g, x + 6, y + 1.4, w - 12, 2.4, 1.2); g.fill();
    g.restore();
  }

  /* ======================================================================
   *  v16: 사라지는 발판(crumble) — 금 간 낡은 나무판자 · 점프 버섯(mushroom)
   * ==================================================================== */
  function drawCrumble(g, p, t) {
    var c = p.crumble || { s: 'solid' };
    if (c.s === 'gone') return;                       // 부서져 사라진 상태 — 충돌도 없다
    var now = world ? world.time : t;
    var x = p.x, y = p.y, w = p.w, h = 16;
    var alpha = 1, sx = 0, sy = 0, rot = 0, crack = 0.26, lift = 0;
    if (c.s === 'shake') {
      var k = clamp(1 - (c.breakAt - now) / CFG.CRUMBLE_DELAY, 0, 1);   // 0 → 1
      var amp = 0.8 + 2.6 * k;
      sx = Math.sin(now * 64 + p.id * 1.7) * amp;
      sy = Math.abs(Math.sin(now * 51 + p.id * 0.9)) * (0.6 + 1.2 * k);
      rot = Math.sin(now * 57 + p.id * 2.1) * (0.008 + 0.016 * k);
      crack = 0.26 + 0.74 * k;
    } else if (c.s === 'revive') {
      var rk = clamp((now - c.reviveAt) / CFG.CRUMBLE_REVIVE_FADE, 0, 1);
      alpha = 0.16 + 0.84 * rk;                       // 반투명에서 서서히 재생
      crack = 1 - rk * 0.7;
      lift = (1 - rk) * (1 - rk) * 8;
    }
    g.save();
    g.globalAlpha = alpha;
    g.translate(x + w / 2 + sx, y + sy - lift);
    g.rotate(rot);
    g.translate(-(x + w / 2), -y);
    // 그림자
    g.fillStyle = 'rgba(40,22,8,0.22)';
    roundRectPath(g, x + 4, y + h + 2, w - 8, 9, 4.5); g.fill();
    // 낡아 바랜 나무판자 (회색빗 갈색 — 멀쩡한 판자와 바로 구분된다)
    var gr = (p.move || p.pend)
      ? (function () { var q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#b7a58d'); q.addColorStop(0.45, '#8d7d68'); q.addColorStop(1, '#5f5342'); return q; })()
      : gradLinearCached(g, 'crumble|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, '#b7a58d', 0.45, '#8d7d68', 1, '#5f5342');   // v83 캐시
    roundRectPath(g, x, y, w, h, 6); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#332a1e'; g.lineJoin = 'round'; g.stroke();
    // 나뭇결
    g.strokeStyle = 'rgba(80,55,30,0.42)'; g.lineWidth = 1.2; g.lineCap = 'round';
    for (var gx = x + 16; gx < x + w - 12; gx += 24) {
      g.beginPath(); g.moveTo(gx, y + 4.5); g.quadraticCurveTo(gx + 6, y + 8, gx + 12, y + 5.5); g.stroke();
    }
    // 금 간 틈 (흔들수록 벌어지고 길어진다)
    g.strokeStyle = '#2f1f10'; g.lineWidth = 1.6 + crack * 1.4;
    var nc = 2 + Math.floor(w / 60);
    for (var ci = 0; ci < nc; ci++) {
      var cx = x + 14 + (w - 28) * ((ci + 0.5) / nc) + Math.sin(p.id * 3.1 + ci * 2.3) * 6;
      var len = (5 + crack * 13) * (0.7 + 0.5 * hash(p.id * 5.3 + ci));
      g.beginPath();
      g.moveTo(cx, y + (ci % 2 === 0 ? 0 : h));
      g.lineTo(cx + 3.5, y + h * (ci % 2 === 0 ? 0.45 : 0.55));
      g.lineTo(cx - 3, y + h * (ci % 2 === 0 ? 0.8 : 0.2));
      if (len > h * 0.6) g.lineTo(cx + 1.5, y + (ci % 2 === 0 ? h : 0));
      g.stroke();
    }
    // 모서리 못
    [x + 8, x + w - 8].forEach(function (bx2) {
      g.fillStyle = '#5b4a36'; g.beginPath(); g.arc(bx2, y + h * 0.45, 2.0, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,235,200,0.5)'; g.beginPath(); g.arc(bx2 - 0.6, y + h * 0.45 - 0.6, 0.8, 0, 6.283); g.fill();
    });
    // 흔들릴 때 아래로 떨어지는 부스러기
    if (c.s === 'shake' && crack > 0.25) {
      g.fillStyle = 'rgba(120,88,52,' + (0.5 + 0.4 * crack).toFixed(2) + ')';
      for (var di = 0; di < 3; di++) {
        var dx = x + 12 + ((p.id * 37 + di * 53) % Math.max(1, w - 24));
        var dy = y + h + 6 + ((now * 90 + di * 17) % 14);
        g.fillRect(dx, dy, 2.4, 2.4);
      }
    }
    g.restore();
  }

  function drawMushroom(g, p, t) {
    var x = p.x, y = p.y, w = p.w, h = p.h || 24;
    var cx = x + w / 2;
    var sqy = 1, sqx = 1;
    var t0 = State.mushAnim ? State.mushAnim[p.id] : null;
    if (t0 != null) {
      var dtm = t - t0;
      if (dtm >= 0 && dtm < 0.55) {
        if (dtm < 0.07) { var q = dtm / 0.07; sqy = 1 - 0.34 * q; sqx = 1 + 0.22 * q; }   // 통통 찌그러짐
        else {
          var q2 = (dtm - 0.07) / 0.48;
          var e = Math.exp(-q2 * 5.2) * Math.cos(q2 * Math.PI * 3.2);                      // 촐랑촐랑 되돌아옴
          sqy = 1 + 0.26 * e; sqx = 1 - 0.14 * e;
        }
      }
    }
    var bob = Math.sin(t * 2.2 + p.id) * 1.5;
    // 줄기 (크림빗)
    var stemW = Math.min(30, w * 0.30);
    var stemTop = y + 10, stemBot = y + h + 12;
    g.fillStyle = 'rgba(40,22,8,0.20)';
    g.beginPath(); g.ellipse(cx, stemBot + 2, stemW * 0.85, 5, 0, 0, 6.283); g.fill();
    var sg = gradLinearCached(g, 'mushStem|' + Math.round((cx - stemW / 2) * 10) + '|' + Math.round((cx + stemW / 2) * 10), cx - stemW / 2, 0, cx + stemW / 2, 0, 0, '#fff1d2', 0.55, '#f2d7a4', 1, '#c9a26a');   // v83 캐시
    g.beginPath();
    g.moveTo(cx - stemW * 0.5, stemTop);
    g.quadraticCurveTo(cx - stemW * 0.72, stemBot - 10, cx - stemW * 0.55, stemBot);
    g.lineTo(cx + stemW * 0.55, stemBot);
    g.quadraticCurveTo(cx + stemW * 0.72, stemBot - 10, cx + stemW * 0.5, stemTop);
    g.closePath();
    g.fillStyle = sg; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#5a3a1a'; g.lineJoin = 'round'; g.stroke();
    // 갓 (찌그러짐은 갓 아랫면을 기준으로 발바닥에 붙은 채 눌린다)
    g.save();
    g.translate(cx, y + h);
    g.scale(sqx, sqy);
    g.translate(-cx, -(y + h));
    g.translate(0, bob * 0.5);
    var capW = w * 0.52, capH = h + 12;
    g.beginPath();
    g.moveTo(cx - capW, y + h - 2);
    g.bezierCurveTo(cx - capW, y - capH * 0.72, cx - capW * 0.42, y - capH * 0.5, cx, y - capH * 0.5);
    g.bezierCurveTo(cx + capW * 0.42, y - capH * 0.5, cx + capW, y - capH * 0.72, cx + capW, y + h - 2);
    g.quadraticCurveTo(cx, y + h + 7, cx - capW, y + h - 2);
    g.closePath();
    var cg = gradLinearCached(g, 'mushCap|' + Math.round(y * 10) + '|' + Math.round(h * 10), 0, y - capH * 0.5, 0, y + h + 4, 0, '#ffb45c', 0.42, '#ff7a3d', 1, '#d9372c');   // v83 캐시
    g.fillStyle = cg; g.fill();
    g.lineWidth = 2.8; g.strokeStyle = '#4d1a12'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = 'rgba(255,236,200,0.45)';
    g.beginPath(); g.ellipse(cx - capW * 0.38, y - capH * 0.16, capW * 0.26, capH * 0.12, -0.45, 0, 6.283); g.fill();
    // 크림빗 점박이
    var spots = [[-0.5, 0.05, 7], [0.05, -0.22, 9], [0.52, 0.02, 6.5], [-0.18, 0.28, 5.5], [0.3, 0.3, 5]];
    for (var si = 0; si < spots.length; si++) {
      var sp = spots[si];
      var px2 = cx + capW * sp[0], py2 = y + capH * (0.28 + sp[1] * 0.8);
      g.fillStyle = 'rgba(255,243,214,0.92)';
      g.beginPath(); g.ellipse(px2, py2, sp[2], sp[2] * 0.72, 0, 0, 6.283); g.fill();
    }
    g.strokeStyle = 'rgba(90,20,10,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx - capW * 0.85, y + h - 3); g.quadraticCurveTo(cx, y + h + 5, cx + capW * 0.85, y + h - 3); g.stroke();
    g.restore();
  }

  /* v25: 기둥 하나를 지정한 바이옴/클립 범위로 그린다(경계에 걸친 기둥은 왼쪽=이전, 오른쪽=새 바이옴 분할 렌더) */
  function drawPillarStyled(g, p, t, depth, style, th) {
    drawDirtBody(g, p, depth, th);
    drawGrassCap(g, p, t, th);
    if (style === 'ground' && ((th.pillarKind || 'dirt') === 'dirt')) {
      drawVines(g, p, t);
    } else if (style === 'pillar') {
      for (var pk = 0; pk < 3; pk++) {
        var px2 = p.x + 16 + hash(p.id * 7.1 + pk * 3.3) * Math.max(4, p.w - 40);
        var py2 = p.y + 48 + pk * 80 + hash(p.id * 2.9 + pk) * 16;
        g.fillStyle = '#4f8c3f'; g.beginPath(); g.ellipse(px2, py2, 9, 4.5, 0, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(160,220,110,0.55)'; g.beginPath(); g.ellipse(px2 - 2, py2 - 1.2, 4.5, 2, 0, 0, 6.283); g.fill();
      }
    }
  }

  /* ======================================================================
   *  v38: 후반(10,000점+) 초소형 '반마리' 정밀 발판(micro) — 흑요석·강철 미니 펙
   *   · 일반 판자(나무)와 한눈에 구분되는 짙은 흑요석 몸체 + 강철 브래킷 + 리벳 + 하늘빛 상단 립
   *   · 중앙의 작은 V 홈과 반짝이는 글린트로 '정밀 착지 지점'임을 즉시 알린다.
   * ==================================================================== */
  function drawMicroPlatform(g, p, t) {
    var x = p.x, y = p.y, w = p.w, h = 14;
    var now = world ? world.time : t;
    // 아래 그림자
    g.fillStyle = 'rgba(10,14,28,0.30)';
    roundRectPath(g, x + 3, y + h + 1, w - 6, 7, 3.5); g.fill();
    // 강철 브래킷(아래쪽 작은 받침 쐬기)
    g.fillStyle = '#2b3348';
    g.beginPath(); g.moveTo(x + 8, y + h); g.lineTo(x + w - 8, y + h); g.lineTo(x + w / 2, y + h + 9); g.closePath(); g.fill();
    g.lineWidth = 1.6; g.strokeStyle = '#121826'; g.lineJoin = 'round'; g.stroke();
    // 흑요석 몸통
    var gr = (p.move || p.pend)
      ? (function () { var q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#8fa6c8'); q.addColorStop(0.34, '#3d4968'); q.addColorStop(0.78, '#1f2638'); q.addColorStop(1, '#0e1320'); return q; })()
      : gradLinearCached(g, 'micro|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, '#8fa6c8', 0.34, '#3d4968', 0.78, '#1f2638', 1, '#0e1320');   // v83 캐시
    roundRectPath(g, x, y, w, h, 5); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#0c1120'; g.stroke();
    // 상단 하늘빛 정밀 립(한눈에 일반 판자와 구분)
    var lip = gradLinearCached(g, 'microLip|' + Math.round(y * 10), 0, y, 0, y + 4, 0, '#dff6ff', 1, '#6fd0ff');   // v83 캐시
    roundRectPath(g, x + 3.5, y + 1.4, w - 7, 3.4, 1.7); g.fillStyle = lip; g.fill();
    // 양끝 강철 리벳
    [x + 7.5, x + w - 7.5].forEach(function (rx) {
      g.fillStyle = '#e8c26a'; g.beginPath(); g.arc(rx, y + h * 0.56, 2.4, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,248,220,0.85)'; g.beginPath(); g.arc(rx - 0.7, y + h * 0.56 - 0.7, 1.0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(12,17,32,0.75)'; g.lineWidth = 1.1; g.beginPath(); g.arc(rx, y + h * 0.56, 2.4, 0, 6.283); g.stroke();
    });
    // 중앙 정밀 홈(작은 V자 눈금)
    g.strokeStyle = 'rgba(150,220,255,0.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
    var cx = x + w / 2;
    g.beginPath(); g.moveTo(cx - 4, y + 6.4); g.lineTo(cx, y + 9.2); g.lineTo(cx + 4, y + 6.4); g.stroke();
    // 반짝이는 글린트(주기)
    var gl = 0.5 + 0.5 * Math.sin(now * 3.1 + p.id * 1.7);
    if (gl > 0.35) {
      g.save();
      g.globalAlpha = (gl - 0.35) / 0.65 * 0.9;
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.lineCap = 'round';
      var gy = y + 2.2, gr2 = 3 + gl * 2.4;
      g.beginPath(); g.moveTo(cx - gr2, gy); g.lineTo(cx + gr2, gy); g.moveTo(cx, gy - gr2 * 0.7); g.lineTo(cx, gy + gr2 * 0.7); g.stroke();
      g.restore();
    }
  }

  /* v49: 🔗 동기화 이동 단차 발판 — 작고 콤팩트한(56~70px) 민트·청록 유리 발판.
   *   모든 발판이 같은 방향으로 같이 미끄러지므로 몸통 테두리에 흐르는 방향의 잔상 점을 은은히 그린다(안내 문구 없음). */
  function drawSyncStep(g, p, t) {
    var x = p.x, y = p.y, w = p.w, h = 18;
    var now = world ? world.time : t;
    var mv = p.move;
    var dxv = 0, dyv = 0;
    if (mv) {
      var ph = (now / mv.period) * Math.PI * 2 + (mv.phase || 0);
      var vel = Math.sin(ph) * Math.PI * 2 / mv.period;   // f'(t) — 양수면 오른쪽+위로 이동 중
      dxv = (mv.dx || 0) * vel; dyv = (mv.dy || 0) * vel;
    }
    g.save();
    // 아래 그림자
    g.fillStyle = 'rgba(8,30,34,0.30)';
    roundRectPath(g, x + 3, y + h + 1, w - 6, 7, 3.5); g.fill();
    // 작은 강철 받칩
    g.fillStyle = '#1f3a44';
    g.beginPath(); g.moveTo(x + 10, y + h); g.lineTo(x + w - 10, y + h); g.lineTo(x + w / 2, y + h + 8); g.closePath(); g.fill();
    g.lineWidth = 1.6; g.strokeStyle = '#0c1c22'; g.lineJoin = 'round'; g.stroke();
    // 민트·청록 유리 몸통
    var gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#b9fff0'); gr.addColorStop(0.30, '#4fe0c8'); gr.addColorStop(0.72, '#1fa89a'); gr.addColorStop(1, '#0f6e6a');
    roundRectPath(g, x, y, w, h, 6); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#083a3c'; g.stroke();
    // 윗면 밝은 립
    g.fillStyle = 'rgba(240,255,250,0.85)'; roundRectPath(g, x + 4, y + 2.0, w - 8, 3.2, 1.6); g.fill();
    // 양끝 금빛 리벳
    [x + 8, x + w - 8].forEach(function (bx) {
      g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(bx, y + h * 0.58, 2.0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(8,40,44,0.7)'; g.lineWidth = 1; g.stroke();
    });
    // 중앙 작은 다이아몬드(동기화 표식)
    var cx = x + w / 2, cy = y + h * 0.58;
    g.fillStyle = 'rgba(240,255,250,0.88)';
    g.beginPath(); g.moveTo(cx, cy - 3.4); g.lineTo(cx + 3.4, cy); g.lineTo(cx, cy + 3.4); g.lineTo(cx - 3.4, cy); g.closePath(); g.fill();
    // 움직이는 방향으로 흐르는 잔상 점(속도 비례) — 같이 움직인다는 느낌만 은은하게
    var sp = Math.sqrt(dxv * dxv + dyv * dyv);
    if (sp > 8) {
      var ux = dxv / sp, uy = dyv / sp;
      g.globalAlpha = Math.min(0.55, sp / 180);
      g.fillStyle = '#d8fff7';
      for (var k = 1; k <= 3; k++) {
        var px = cx - ux * (w * 0.22 + k * 7), py = y + h * 0.5 - uy * (h * 0.4 + k * 4);
        g.beginPath(); g.arc(px, py, 2.4 - k * 0.45, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  /* v38: 하늘 낙하 샤프트 착지용 쿠션 발판(cushion) — 이끼/연잎 쿠션을 엌은 좁은 바위 받침 */
  function drawCushion(g, p, t) {
    var x = p.x, y = p.y, w = p.w, h = 16;
    var now = world ? world.time : t;
    var bob = Math.sin(now * 2.1 + p.id * 1.3) * 0.9;
    g.save();
    g.translate(0, bob);
    g.fillStyle = 'rgba(10,20,12,0.26)';
    roundRectPath(g, x + 4, y + h + 1, w - 8, 8, 4); g.fill();
    // 바위 받침 쐬기
    g.fillStyle = '#3a3f52';
    g.beginPath(); g.moveTo(x + 9, y + h - 1); g.lineTo(x + w - 9, y + h - 1); g.lineTo(x + w / 2, y + h + 15); g.closePath(); g.fill();
    g.lineWidth = 2; g.strokeStyle = '#141824'; g.lineJoin = 'round'; g.stroke();
    // 연잎/이끼 쿠션
    var cg = gradLinearCached(g, 'cushion|' + Math.round(y * 10) + '|' + h, 0, y - 2, 0, y + h, 0, '#c9f2a6', 0.45, '#6ecf73', 1, '#2f8f52');   // v83 캐시
    g.beginPath();
    g.moveTo(x + 2, y + h * 0.85);
    g.quadraticCurveTo(x + w * 0.5, y - 6, x + w - 2, y + h * 0.85);
    g.quadraticCurveTo(x + w * 0.5, y + h + 3, x + 2, y + h * 0.85);
    g.closePath(); g.fillStyle = cg; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#1d4a2c'; g.lineJoin = 'round'; g.stroke();
    // 밝은 잎맥 하이라이트
    g.strokeStyle = 'rgba(240,255,220,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + 8, y + 5.5); g.quadraticCurveTo(x + w * 0.5, y + 1.2, x + w - 8, y + 5.5); g.stroke();
    g.restore();
  }

  function drawPlatform(p, t, splitB) {
    var g = ctx;
    if (p.bungee) { if (p.bungee.kind === 'perch') drawBungeePerch(g, p, t); else drawBungeeLever(g, p, t); return; }   // v43: 번지 퍼치·레버
    if (p.anchor) { drawAnchor(g, p, t); return; }                     // v43: 닻 발판
    if (p.pad) { drawPad(g, p, t); return; }                           // v43: 압력 패드
    if (p.lift) { drawBridge(g, p, t); return; }                       // v43: 승강 다리 발판
    if (p.pend) { drawPendulum(g, p, t); return; }                     // v40: 진자 그네 발판
    if (p.type === 'seesaw') { drawSeesaw(g, p, t); return; }          // v40: 물리 시소 발판
    if (p.type === 'ramp') { drawRamp(g, p, t); return; }              // v76 (#32008): 완만한 경사로(투석기 절벽 진입)
    if (p.type === 'beat') { drawBeatPlatform(g, p, t); return; }      // v40: 박자 점멸 발판
    if (p.csGateId != null) { drawColorSwitchBridge(g, p, t); return; }   // v46: 🔴🔵 색 선택 스위치 다리(고체/유령)
    if (p.type === 'crumble') { drawCrumble(g, p, t); return; }
    if (p.type === 'mushroom') { drawMushroom(g, p, t); return; }
    if (p.kind === 'raft' || p.type === 'raft') {
      if (p.conveyor) drawConveyorRaft(g, p, t, p.style === 'raftLava');   // v28: 양방향 롤러(컨베이어) 뗏목
      else drawSurfaceRaft(g, p, t, p.style === 'raftLava');               // v28: 화살표 없는 깨끗한 일반 뗏목
      return;
    }
    var style = p.style || (p.kind === 'ground' ? 'ground' : ((p.kind === 'log' || p.kind === 'lift') ? 'blue' : 'plank'));
    if (style === 'micro') { drawMicroPlatform(g, p, t); return; }           // v38: 흑요석·강철 반마리 정밀 발판
    if (style === 'syncStep') { drawSyncStep(g, p, t); return; }             // v49: 🔗 동기화 이동 단차 발판(작고 콤팩트)
    if (style === 'obsidian') { drawObsidianStone(g, p, t); return; }        // v47: 용암 위 좁은 흑요석 디딤돌(투석기 우회로)
    if (style === 'twinPillar') { drawTwinPillar(g, p, t); return; }         // v48: 쌍둥이 기둥 용암 협곡의 좁은 흑요석 기둥
    if (style === 'cushion') { drawCushion(g, p, t); return; }              // v38: 하늘 낙하 샤프트 착지 쿠션
    if (style === 'roller') { drawConveyorRaft(g, p, t, false); return; }   // v38: 공중 롤러(컨베이어) 받침
    if (style === 'ground' || style === 'pillar') {
      var depth = style === 'pillar'
        ? Math.max(760, p.h + 620)
        : Math.max(p.h, 420 + Math.max(0, view.h - 700));
      if (splitB) {
        // v25: 경계에 걸친 기둥 — 왼쪽 절반은 이전 바이옴, 오른쪽 절반은 새 바이옴 스타일로 선명하게 나눈다
        var thL = THEMES[splitB.left] || themeForWorldX(p.x), thR = THEMES[splitB.right] || themeForWorldX(p.x + p.w);
        var y0 = p.y - 600, yh = depth + 1200;
        // 오른쪽을 먼저 1.5px 겹쳐 그린 뒤 왼쪽을 위에 그린다 — 두 클립 가장자리가 정확히 겹쳐 생기는 1px 빛 틈 제거
        g.save(); g.beginPath(); g.rect(splitB.x - 1.5, y0, p.x + p.w + 40 - (splitB.x - 1.5), yh); g.clip();
        drawPillarStyled(g, p, t, depth, style, thR);
        g.restore();
        g.save(); g.beginPath(); g.rect(p.x - 40, y0, splitB.x - (p.x - 40), yh); g.clip();
        drawPillarStyled(g, p, t, depth, style, thL);
        g.restore();
        return;
      }
      drawPillarStyled(g, p, t, depth, style, themeForWorldX(p.x + p.w * 0.5));
    } else if (style === 'plank') {
      drawPlank(g, p);
    } else if (style === 'blue') {
      drawBluePlatform(g, p, t);
    }
  }

  /* ======================================================================
   *  v40: 1만 점 이후(Lv.6+) 신규 인터랙티브 기믹 5종 렌더링
   *    · 진자 그네 발판(p.pend)      · 물리 시소 발판(p.type === 'seesaw')
   *    · 박자 점멸 발판(p.type==='beat') · 바람 구역(lv.winds) · 짚라인 레일(lv.ziplines)
   * ==================================================================== */
  /* 1) 진자 그네 발판 — 천장 앵커·밧줄·피벗 고리·스윙 점선 궤적·나무 판자 */
  function drawPendulum(g, p, t) {
    var now = world ? world.time : t;
    var pd = p.pend;
    var pose = (MJ.pendulumPoseAt && pd) ? MJ.pendulumPoseAt(p, now) : null;
    if (!pd || !pose) { drawPlank(g, p); return; }
    var ax = pd.ax, ay = pd.ay, len = pd.len, thMax = pd.thetaMax;
    var cx = pose.cx, cy = pose.cy;   // 판자 윗면 중앙
    var hw = p.w / 2;
    var moving = Math.hypot(pose.vx, pose.vy) > 30;
    // 1) 은은한 점선 스윙 궤적 호 + 양쪽 극점 점 + 수직 기준선
    g.save();
    g.strokeStyle = 'rgba(255,236,170,0.55)'; g.lineWidth = 2.2; g.setLineDash([5, 5]);
    g.beginPath(); g.arc(ax, ay, len, Math.PI / 2 - thMax, Math.PI / 2 + thMax, false); g.stroke();
    g.strokeStyle = 'rgba(255,246,210,0.30)'; g.lineWidth = 1.6; g.setLineDash([2, 7]);
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay + len); g.stroke();
    g.setLineDash([]);
    [-thMax, thMax].forEach(function (a) {
      var ex = ax + Math.sin(a) * len, ey = ay + Math.cos(a) * len;
      g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(ex, ey, 3.2, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(60,36,8,0.8)'; g.lineWidth = 1.4; g.stroke();
    });
    g.restore();
    // 2) 천장 앵커 브래킷 + 피벗 고리
    g.save();
    g.fillStyle = '#3a2a1a'; roundRectPath(g, ax - 34, ay - 13, 68, 13, 4); g.fill();
    g.lineWidth = 2.2; g.strokeStyle = '#1c1208'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(ax, ay, 6.5, 0, 6.283); g.fill();
    g.lineWidth = 2.2; g.strokeStyle = '#5a3c16'; g.stroke();
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(ax - 1.8, ay - 1.8, 2.1, 0, 6.283); g.fill();
    // 3) 밧줄 두 가닥 (앵커 → 판자 좌우 끝 매듭)
    var lx = cx - hw + 10, rx = cx + hw - 10;
    g.lineCap = 'round';
    g.strokeStyle = '#7a5426'; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(lx, cy + 3); g.stroke();
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(rx, cy + 3); g.stroke();
    g.strokeStyle = '#d9b26a'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(lx, cy + 3); g.stroke();
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(rx, cy + 3); g.stroke();
    [lx, rx].forEach(function (kx) {
      g.fillStyle = '#5c3f1c'; g.beginPath(); g.arc(kx, cy + 3, 3.8, 0, 6.283); g.fill();
      g.fillStyle = '#e6c27c'; g.beginPath(); g.arc(kx - 0.9, cy + 2.1, 1.3, 0, 6.283); g.fill();
    });
    g.restore();
    // 4) 그네 판자 (스윙 방향으로 살짝 기울어 모양새가 읽히게)
    g.save();
    g.translate(cx, cy + 8); g.rotate(pose.theta * 0.55);
    var pw = p.w, ph = 14;
    g.fillStyle = 'rgba(10,16,10,0.25)'; roundRectPath(g, -pw / 2 + 3, -ph + 9, pw - 6, 7, 3.5); g.fill();
    var gr = gradLinearCached(g, 'pend|' + ph, 0, -ph, 0, 0, 0, '#e9b96e', 0.45, '#b9782f', 1, '#7a4a1a');   // v83 캐시(로컬 좌표)
    roundRectPath(g, -pw / 2, -ph, pw, ph, 5); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#3a2410'; g.lineJoin = 'round'; g.stroke();
    var lip = gradLinearCached(g, 'pendLip|' + ph, 0, -ph, 0, -ph + 4, 0, '#fff0c4', 1, '#f0b056');
    roundRectPath(g, -pw / 2 + 4, -ph + 1.4, pw - 8, 3.2, 1.6); g.fillStyle = lip; g.fill();
    g.strokeStyle = 'rgba(255,240,190,0.65)'; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, -ph * 0.58); g.lineTo(0, -ph * 0.32); g.lineTo(6, -ph * 0.58); g.stroke();
    g.restore();
    // 5) 스윙 속도 스트릭 (움직임 반대쪽 잔상)
    if (moving) {
      var spd = Math.hypot(pose.vx, pose.vy);
      g.save(); g.globalAlpha = Math.min(0.55, spd / 900);
      g.strokeStyle = '#fff4cc'; g.lineWidth = 2; g.lineCap = 'round';
      for (var i2 = 0; i2 < 3; i2++) {
        var off = p.w * 0.30 + i2 * 13;
        var ox = cx - (pose.vx / spd) * off, oy = cy + 4 - (pose.vy / spd) * off;
        g.beginPath(); g.moveTo(ox - 9, oy - 4 + i2 * 4); g.lineTo(ox + 9, oy - 4 + i2 * 4); g.stroke();
      }
      g.restore();
    }
  }

  /* 2) 물리 시소 발판 — 삼각 받침점 + 실제 각도(ss.ang)로 회전하는 판자 + 각도 눈금 */
  function drawSeesaw(g, p, t) {
    var ss = p.seesaw;
    if (!ss) { drawPlank(g, p); return; }
    var px = ss.pivotX, py = ss.pivotY, hl = ss.halfLen, ang = ss.ang || 0;
    var maxA = CFG.SEESAW_MAX_ANG || 0.4363;
    // 1) 받침 바위 삼각형
    g.save();
    g.fillStyle = 'rgba(10,14,22,0.26)';
    g.beginPath(); g.ellipse(px, py + 47, hl * 0.5, 7, 0, 0, 6.283); g.fill();
    var fg = gradLinearCached(g, 'seesawBase|' + Math.round(py * 10), 0, py, 0, py + 48, 0, '#98a2bd', 0.5, '#4b5470', 1, '#252c42');   // v83 캐시
    g.beginPath(); g.moveTo(px - 32, py + 47); g.lineTo(px + 32, py + 47); g.lineTo(px + 5, py + 5); g.lineTo(px - 5, py + 5); g.closePath();
    g.fillStyle = fg; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#131826'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#ffd66b'; g.beginPath(); g.arc(px, py + 8, 5.2, 0, 6.283); g.fill();
    g.strokeStyle = '#5a3c16'; g.lineWidth = 1.8; g.stroke();
    // 2) 기울기 눈금 호 (±maxA)
    g.strokeStyle = 'rgba(190,220,255,0.34)'; g.lineWidth = 1.5; g.setLineDash([3, 5]);
    g.beginPath(); g.arc(px, py, hl + 16, Math.PI / 2 - maxA, Math.PI / 2 + maxA); g.stroke(); g.setLineDash([]);
    g.restore();
    // 3) 기운 판자 (회전)
    g.save();
    g.translate(px, py); g.rotate(ang);
    var ph = CFG.SEESAW_H || 14, pw = hl * 2;
    g.fillStyle = 'rgba(10,16,10,0.22)'; roundRectPath(g, -pw / 2 + 4, 5, pw - 8, 8, 4); g.fill();
    var gr = gradLinearCached(g, 'seesaw|' + ph, 0, -ph, 0, 2, 0, '#d7e2f2', 0.4, '#7d93b8', 1, '#3c4a68');   // v83 캐시(로컬 좌표)
    roundRectPath(g, -pw / 2, -ph, pw, ph, 4); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#18202f'; g.lineJoin = 'round'; g.stroke();
    var lip = gradLinearCached(g, 'seesawLip|' + ph, 0, -ph, 0, -ph + 4, 0, '#ffffff', 1, '#9fd0ff');
    roundRectPath(g, -pw / 2 + 4, -ph + 1.4, pw - 8, 3.2, 1.6); g.fillStyle = lip; g.fill();
    [-pw / 2 + 4, pw / 2 - 4].forEach(function (bx) {
      g.fillStyle = '#ff9d2e'; g.beginPath(); g.arc(bx, -ph / 2, 4.2, 0, 6.283); g.fill();
      g.strokeStyle = '#3a2008'; g.lineWidth = 1.4; g.stroke();
    });
    g.strokeStyle = 'rgba(220,240,255,0.42)'; g.lineWidth = 1.3;
    for (var k = -3; k <= 3; k++) { var kx = k * pw / 8; g.beginPath(); g.moveTo(kx, -ph + 5); g.lineTo(kx, -3); g.stroke(); }
    g.restore();
    // 4) 판자 위 중심 축 핀
    g.save(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(px, py - 1, 3.2, 0, 6.283); g.fill();
    g.strokeStyle = '#3a2410'; g.lineWidth = 1.4; g.stroke(); g.restore();
  }

  /* 2-b) v76 (#32008): 완만한 경사로(ramp) — 투석기 절벽 진입 단차를 잇는 오르막.
   *   발판(p.x..p.x+p.w) 윗면이 왼쪽 yL → 오른쪽 yR 로 선형으로 올라간다.
   *   prev 발판 몸통은 그대로 두고, 경사를 따라 지각·잔디 캡(두께 15px · 물결 아랫단)과
   *   캡 아래 쐐기(캡 아랫선 ~ prev 윗면 yL)만 바이옴 흙·바위 색으로 덮어 앞 발판 지각과 자연스럽게 이어진다. */
  function drawRamp(g, p, t) {
    var rp = p.ramp;
    if (!rp) return;
    var x = p.x, w = p.w, yL = rp.yL, yR = rp.yR;
    var th = themeForWorldX(x + w * 0.5);
    var gc = (th && th.grass) || curTheme().grass;
    var pk = (th && th.pillarKind) || 'dirt';
    var capH = 17;
    var rise = yL - yR;
    if (rise < 0.5) rise = 0.5;
    /* 바이옴 몸통 윗색·외곽선색 (drawDirtBody 와 같은 팔레트) */
    var topCol = pk === 'stone' ? '#a9a7bd' : (pk === 'candy' ? '#ffc8e6' : (pk === 'ice' ? '#ecf9ff' : (pk === 'rock' ? '#5a4038' : '#96552f')));
    var bodyY = yL + 24;   // prev 발판 지각(두께 17 + 물결 아랫단)까지 덮는 몸통 높이
    g.save();
    /* 1) 경사 아래 몸통 — 경사면 ~ prev 지각 아랫선(bodyY)까지 prev 평지 지각을 덮어 바이옴 흙·바위 색으로 채운다
     *    (그 아래 prev 몸통 질감은 그대로 → 이음매 없음) */
    g.beginPath();
    g.moveTo(x, yL);
    g.lineTo(x + w, yR);
    g.lineTo(x + w, bodyY);
    g.lineTo(x, bodyY);
    g.closePath();
    g.fillStyle = topCol; g.fill();
    /* 2) 지각·잔디 캡 — 경사면을 따라 두께 capH, 아래는 물결 스캘럽(평지 지각과 같은 결).
     *    왼쪽 끝(prev 지각과 맞닿는 곳)은 테두리를 긋지 않아 평지 크러스트와 이음매 없이 이어진다 */
    var cg = gradLinearCached(g, 'ramp|' + (th && th.id || '') + '|' + Math.round(yR * 10) + '|' + Math.round(yL * 10), 0, yR, 0, yL + capH, 0, gc.top, 0.35, gc.mid, 0.78, gc.low, 1, gc.deep);   // v83 캐시
    var capPath = function (closeIt) {
      g.beginPath();
      g.moveTo(x, yL);
      g.lineTo(x + w, yR);
      g.lineTo(x + w, yR + capH);
      var seg = 24, bx = x + w;
      while (bx > x + 1) {
        var nx = Math.max(x, bx - seg);
        var by1 = yL + (yR - yL) * ((bx - x) / w) + capH;
        var by2 = yL + (yR - yL) * ((nx - x) / w) + capH;
        g.quadraticCurveTo((bx + nx) / 2, (by1 + by2) / 2 + 6, nx, by2 - 1);
        bx = nx;
      }
      if (closeIt) g.closePath();
    };
    capPath(true);
    g.fillStyle = cg; g.fill();
    capPath(false);
    g.lineWidth = 2.2; g.strokeStyle = gc.stroke; g.lineJoin = 'round'; g.stroke();
    /* 윗면 하이라이트 — 경사면을 따라 */
    g.strokeStyle = gc.hi; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + 5, yL - 2.4); g.lineTo(x + w - 5, yR - 2.4); g.stroke();
    /* 3) 풀잎/불티 — 경사면을 따라 살랑이는 잔디 블레이드 */
    var n = Math.max(2, Math.floor(w / 20));
    for (var i = 0; i <= n; i++) {
      var u = i / Math.max(1, n);
      var gx = x + 10 + (w - 20) * u + (hash(p.id * 3.7 + i * 5.1) - 0.5) * 6;
      var gy = yL + (yR - yL) * ((gx - x) / w);
      var gh = 6 + hash(p.id * 2.3 + i * 1.9) * 8;
      var sway = Math.sin(t * 1.8 + i * 0.7 + p.id) * 2.2;
      g.strokeStyle = i % 2 === 0 ? gc.bladeA : gc.bladeB;
      g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(gx, gy + 1.5);
      g.quadraticCurveTo(gx + sway * 0.4, gy - gh * 0.6, gx + sway, gy - gh);
      g.stroke();
    }
    g.restore();
  }

  /* 3) 박자 점멸 발판 — A조(호박 ▲) / B조(민트 ●) · 경고 점멸·흔들림 · 하단 박자 링 */
  function drawBeatPlatform(g, p, t) {
    var now = world ? world.time : t;
    var st = MJ.beatStateAt ? MJ.beatStateAt(p, now) : { solid: true, on: true, alpha: 1, warn: false, warnK: 0, fade: false, fadeK: 0, shake: 0, u: 0, period: 2.45, group: 0 };
    var grp = st.group || 0;
    var col = grp ? { a: '#b9ffe8', b: '#2fd0a0', c: '#0f7a5c', ink: '#053528', glow: '130,255,210', label: 'B' }
                  : { a: '#ffe9ad', b: '#ffa53a', c: '#b05a12', ink: '#3a1d06', glow: '255,190,90', label: 'A' };
    var x = p.x + (st.shake || 0), y = p.y, w = p.w, h = 20;
    g.save();
    if (st.on) {
      g.globalAlpha = st.alpha == null ? 1 : st.alpha;
      // 은은한 발광
      var glow = g.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.72);
      glow.addColorStop(0, 'rgba(' + col.glow + ',' + (st.warn ? 0.16 : 0.30) + ')');
      glow.addColorStop(1, 'rgba(' + col.glow + ',0)');
      g.fillStyle = glow; g.fillRect(x - 20, y - 26, w + 40, h + 52);
      // 슬랩 몸통
      var gr = gradLinearCached(g, 'beat|' + grp + '|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, col.a, 0.42, col.b, 1, col.c);   // v83 캐시
      roundRectPath(g, x, y, w, h, 6); g.fillStyle = gr; g.fill();
      g.lineWidth = 2.4; g.strokeStyle = col.ink; g.lineJoin = 'round'; g.stroke();
      var lip = gradLinearCached(g, 'beatLip|' + grp + '|' + Math.round(y * 10), 0, y, 0, y + 4, 0, '#ffffff', 1, col.a);
      roundRectPath(g, x + 4, y + 1.4, w - 8, 3.2, 1.6); g.fillStyle = lip; g.fill();
      // 조 문양: A=▲ / B=●
      var mx = x + w / 2, my = y + h * 0.55;
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.strokeStyle = col.ink; g.lineWidth = 1.2;
      if (!grp) {
        g.beginPath(); g.moveTo(mx, my - 4.6); g.lineTo(mx + 5.2, my + 3.4); g.lineTo(mx - 5.2, my + 3.4); g.closePath(); g.fill(); g.stroke();
      } else {
        g.beginPath(); g.arc(mx, my - 0.5, 4.2, 0, 6.283); g.fill(); g.stroke();
      }
    } else {
      // 꺼짐: 점선 유령 윤곽(다시 나타나기 직전 페이드인 예고)
      g.globalAlpha = st.fade ? (0.55 + 0.40 * st.fadeK) : 0.45;
      g.fillStyle = 'rgba(' + col.glow + ',' + (st.fade ? (0.28 + 0.34 * st.fadeK) : 0.16) + ')';
      roundRectPath(g, x, y, w, h, 6); g.fill();
      g.setLineDash(st.fade ? [] : [6, 5]);
      g.lineWidth = 2.4; g.strokeStyle = col.b;
      roundRectPath(g, x, y, w, h, 6); g.stroke();
      g.setLineDash([]);
      // 옅은 조 문양
      var mx2 = x + w / 2, my2 = y + h * 0.55;
      g.fillStyle = 'rgba(255,255,255,0.72)';
      if (!grp) { g.beginPath(); g.moveTo(mx2, my2 - 4.6); g.lineTo(mx2 + 5.2, my2 + 3.4); g.lineTo(mx2 - 5.2, my2 + 3.4); g.closePath(); g.fill(); }
      else { g.beginPath(); g.arc(mx2, my2 - 0.5, 4.2, 0, 6.283); g.fill(); }
    }
    g.restore();
    // 4) 하단 박자 링 — 남은 켜짐 시간(또는 다시 켜질 때까지) 진행 원호 + 조 표시
    g.save();
    var rx = x + w / 2, ry = y + h + 19;
    var frac = st.on ? (1 - st.u) : (st.u - 1);
    g.globalAlpha = st.on ? 1 : 0.72;
    g.fillStyle = 'rgba(10,18,16,0.66)'; g.beginPath(); g.arc(rx, ry, 11.5, 0, 6.283); g.fill();
    g.lineWidth = 3.4; g.strokeStyle = st.on ? (st.warn ? '#ff5a2e' : col.b) : 'rgba(210,226,226,0.7)';
    g.lineCap = 'round';
    g.beginPath(); g.arc(rx, ry, 8.8, -Math.PI / 2, -Math.PI / 2 + Math.max(0, Math.min(1, frac)) * 6.283); g.stroke();
    g.fillStyle = st.on ? '#fff3d0' : '#d7e6e6';
    g.font = '400 12px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(col.label, rx, ry + 0.8);
    g.restore();
  }

  /* ======================================================================
   *  v46: 🔴🔵 빨강/파랑 선택 스위치 게이트 렌더링 — 안내 문구·화살표·X 없음
   *    · 진입 발판 위 두 패드: 빨강(불꽃 무늬) / 파랑(물방울 무늬). 마지막으로 밟은 패드가 환하게 켜진다.
   *    · 켜진 색의 다리 발판은 또렷한 고체(발광·반짝 테두리), 꺼진 색은 유령(점선 윤곽)만 보인다.
   *    · 상태는 텍스트가 아니라 빛·반짝임·고체/유령 실루엣으로만 읽힌다.
   * ====================================================================== */
  var CS_LOOK = {
    red: { a: '#fff0e6', b: '#ff6a52', c: '#b7281f', ink: '#3c0d08', glow: '255,104,78', spark: '255,220,196' },
    blue: { a: '#e6f7ff', b: '#3eb5ff', c: '#145fc6', ink: '#07243f', glow: '84,190,255', spark: '204,240,255' }
  };
  function csGateById(lv, id) {
    var gs = (lv && lv.colorGates) || [];
    for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i];
    return null;
  }
  /* 패드 위 무늬 — 빨강: 작은 불꽃 / 파랑: 물방울 (글자 없음) */
  function csPadIcon(g, kind, cx, cy, s, col) {
    g.save();
    g.translate(cx, cy);
    g.fillStyle = col;
    g.strokeStyle = 'rgba(20,14,10,0.55)'; g.lineWidth = Math.max(1, s * 0.12); g.lineJoin = 'round';
    g.beginPath();
    if (kind === 'red') {
      // v47: 뚜렷한 불꼬리 실루엣 — 둥근 밑배 + 비대칭 쌍갈래 끝(길게 오른쪽으로 기우는 큰 끝 · 작은 왼쪽 끝)으로 물방울과 즉시 구분
      g.moveTo(0.00, s * 0.95);
      g.bezierCurveTo(s * 0.50, s * 0.96, s * 0.80, s * 0.56, s * 0.70, s * 0.05);
      g.bezierCurveTo(s * 0.66, -s * 0.22, s * 0.60, -s * 0.56, s * 0.42, -s * 1.05);
      g.bezierCurveTo(s * 0.36, -s * 0.76, s * 0.24, -s * 0.56, s * 0.08, -s * 0.42);
      g.bezierCurveTo(-s * 0.06, -s * 0.56, -s * 0.30, -s * 0.64, -s * 0.60, -s * 0.66);
      g.bezierCurveTo(-s * 0.66, -s * 0.40, -s * 0.74, -s * 0.10, -s * 0.70, s * 0.12);
      g.bezierCurveTo(-s * 0.68, s * 0.52, -s * 0.42, s * 0.86, 0.00, s * 0.95);
    } else {
      // 물방울 실루엣
      g.moveTo(0, -s * 1.0);
      g.bezierCurveTo(s * 0.62, -s * 0.18, s * 0.78, s * 0.2, s * 0.52, s * 0.62);
      g.bezierCurveTo(s * 0.26, s * 1.0, -s * 0.26, s * 1.0, -s * 0.52, s * 0.62);
      g.bezierCurveTo(-s * 0.78, s * 0.2, -s * 0.62, -s * 0.18, 0, -s * 1.0);
    }
    g.closePath(); g.fill(); g.stroke();
    // 작은 속불꽃 하이라이트 — 불꽃은 둥근 밑둥 안쪽에 밝은 심(심지), 물방울은 옆 하이라이트
    g.fillStyle = kind === 'red' ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.72)';
    g.beginPath();
    if (kind === 'red') g.ellipse(0, s * 0.42, s * 0.24, s * 0.34, 0, 0, 6.283);
    else g.ellipse(-s * 0.2, s * 0.36, s * 0.14, s * 0.24, -0.4, 0, 6.283);
    g.fill();
    g.restore();
  }
  function drawColorSwitchPad(g, gate, kind, now) {
    var col = CS_LOOK[kind];
    var pd = kind === 'red' ? gate.redPad : gate.bluePad;
    if (!pd) return;
    var x = pd.x0, w = pd.x1 - pd.x0, y = gate.padY;
    var lit = (gate.active === kind);
    var dim = !!gate.active && !lit;
    var breath = 0.5 + 0.5 * Math.sin(now * (lit ? 5.2 : 2.3) + (kind === 'red' ? 0 : 1.7));
    var alpha = lit ? 1 : (dim ? 0.52 : 0.9);
    g.save();
    g.globalAlpha = alpha;
    /* 1) 빛무리 — 켜지면 환하게, 고르기 전엔 은은하게, 다른 색이 켜지면 거의 꺼짐 */
    var glowA = lit ? (0.42 + 0.22 * breath) : (dim ? 0.05 : (0.14 + 0.10 * breath));
    coopGlow(g, x + w / 2, y - 6, w * 0.95, lit ? 46 : 34, glowA, col.glow);
    /* 2) 패드 몸통 — 발판 윗면에 얹힌 둥근 버튼 */
    var ph = 13, py = y - ph + 2;
    g.fillStyle = 'rgba(8,10,14,0.30)';
    roundRectPath(g, x + 4, y - 2, w - 8, 6, 3); g.fill();
    var gr = gradLinearCached(g, 'cspad|' + kind + '|' + (dim ? 1 : 0) + '|' + Math.round(py * 10) + '|' + ph, 0, py, 0, py + ph,
      0, dim ? '#6b6f78' : col.a, 0.42, dim ? '#4a4f58' : col.b, 1, dim ? '#2a2e35' : col.c);   // v83 캐시
    roundRectPath(g, x, py, w, ph, 5); g.fillStyle = gr; g.fill();
    g.lineWidth = 2.2; g.strokeStyle = col.ink; g.lineJoin = 'round'; g.stroke();
    var lip = gradLinearCached(g, 'cspadLip|' + kind + '|' + (dim ? 1 : 0) + '|' + Math.round(py * 10), 0, py, 0, py + 3.4, 0, '#ffffff', 1, dim ? '#6b6f78' : col.a);
    roundRectPath(g, x + 4, py + 1.3, w - 8, 3.0, 1.5); g.fillStyle = lip; g.fill();
    /* 3) 무늬 — 불꽃 / 물방울 */
    csPadIcon(g, kind, x + w / 2, py + ph * 0.55, 6.2, dim ? 'rgba(210,214,222,0.7)' : '#ffffff');
    g.restore();
    /* 4) 반짝임 — 켜진 패드: 잔별이 피어오름 / 고르기 전: 가끔 반짝 */
    if (lit) {
      coopTwinkles(g, now, x + w / 2, py - 2, w + 18, 28, 6, 0.95, col.spark, gate.id * 3 + (kind === 'red' ? 1 : 5));
      for (var r2 = 0; r2 < 3; r2++) {
        var ph2 = (now * 0.55 + r2 / 3) % 1;
        coopGlint(g, x + w * (0.22 + 0.28 * r2) + Math.sin(now * 2.2 + r2 * 1.8) * 5, py - 6 - ph2 * 26, 3.0 + 2.0 * (1 - ph2), 0.9 * (1 - ph2), col.spark);
      }
    } else if (!dim) {
      coopTwinkles(g, now, x + w / 2, py - 2, w + 6, 18, 2, 0.48, col.spark, gate.id * 3 + (kind === 'red' ? 1 : 5));
    }
  }
  function drawColorSwitchStructures(lv, t, c) {
    if (!lv || !lv.colorGates || !lv.colorGates.length) return;
    var g = ctx, now = world ? world.time : t;
    for (var i = 0; i < lv.colorGates.length; i++) {
      var gate = lv.colorGates[i];
      var entry = lv.platMap[gate.entryId];
      if (!entry) continue;
      if (entry.baseX + entry.w < c.x - 120 || entry.baseX > c.x + view.w + 120) continue;
      drawColorSwitchPad(g, gate, 'red', now);
      drawColorSwitchPad(g, gate, 'blue', now);
    }
  }
  function drawColorSwitchBridge(g, p, t) {
    var now = world ? world.time : t;
    var kind = p.csColor === 'blue' ? 'blue' : 'red';
    var col = CS_LOOK[kind];
    var lv = curLevel();
    var gate = lv ? csGateById(lv, p.csGateId) : null;
    var solid = !!p.csSolid;
    var x = p.x, y = p.y, w = p.w, h = 20;
    g.save();
    if (solid) {
      var breath = 0.5 + 0.5 * Math.sin(now * 3.4 + p.id * 0.9);
      /* 발광 */
      coopGlow(g, x + w / 2, y + h / 2, w * 0.8, 30, 0.30 + 0.14 * breath, col.glow);
      /* 몸통 */
      g.fillStyle = 'rgba(8,10,14,0.24)';
      roundRectPath(g, x + 4, y + h - 1, w - 8, 7, 3.5); g.fill();
      var gr = gradLinearCached(g, 'csbridge|' + kind + '|' + Math.round(y * 10) + '|' + h, 0, y, 0, y + h, 0, col.a, 0.42, col.b, 1, col.c);   // v83 캐시
      roundRectPath(g, x, y, w, h, 6); g.fillStyle = gr; g.fill();
      g.lineWidth = 2.4; g.strokeStyle = col.ink; g.lineJoin = 'round'; g.stroke();
      var lip = gradLinearCached(g, 'csbridgeLip|' + kind + '|' + Math.round(y * 10), 0, y, 0, y + 4.2, 0, '#ffffff', 1, col.a);
      roundRectPath(g, x + 4, y + 1.4, w - 8, 3.4, 1.7); g.fillStyle = lip; g.fill();
      /* 무늬 — 불꽃 / 물방울 */
      csPadIcon(g, kind, x + w / 2, y + h * 0.56, 5.4, 'rgba(255,255,255,0.92)');
      /* 반짝 테두리 */
      coopTwinkles(g, now, x + w / 2, y - 2, w + 8, 18, 3, 0.82, col.spark, p.id * 1.7);
      for (var e = 0; e < 2; e++) {
        var ex = e === 0 ? x + 5 : x + w - 5;
        coopGlint(g, ex, y + 1.5 + Math.sin(now * 4.2 + e * 2.1 + p.id) * 1.2, 2.4 + 1.2 * breath, 0.72, col.spark);
      }
    } else {
      /* 유령 — 점선 윤곽만. 고르기 전엔 아주 옅게, 다른 색이 켜져 있으면 더 흐리게 */
      var none = !gate || !gate.active;
      var ga = none ? 0.36 : 0.28;
      var shim = 0.5 + 0.5 * Math.sin(now * 1.8 + p.id * 1.3);
      g.globalAlpha = ga * (0.65 + 0.35 * shim);
      g.fillStyle = 'rgba(' + col.glow + ',0.13)';
      roundRectPath(g, x, y, w, h, 6); g.fill();
      g.setLineDash([6, 5]); g.lineDashOffset = -now * 12;
      g.lineWidth = 1.8; g.strokeStyle = col.b;
      roundRectPath(g, x, y, w, h, 6); g.stroke();
      g.setLineDash([]);
      csPadIcon(g, kind, x + w / 2, y + h * 0.56, 4.8, 'rgba(' + col.glow + ',0.55)');
    }
    g.restore();
  }

  /* 4) 바람 구역 — 상승 기류(세로 리본·위 화살표) / 측풍(가로 리본·오른쪽 화살표) */
  function drawWinds(lv, t, c) {
    var zs = (lv && lv.winds) || [];
    if (!zs.length) return;
    var g = ctx, now = world ? world.time : t;
    for (var i = 0; i < zs.length; i++) {
      var z = zs[i];
      if (z.x + z.w < c.x - 90 || z.x > c.x + view.w + 90) continue;
      g.save();
      /* 영역 둘레 점선 테두리 (어느 구역이 바람 범위인지 한눈에 보이게) */
      g.strokeStyle = z.kind === 'up' ? 'rgba(210,246,255,0.46)' : 'rgba(255,246,205,0.46)';
      g.lineWidth = 1.6; g.setLineDash([9, 7]); g.lineDashOffset = -now * 26;
      roundRectPath(g, z.x + 4, z.y, Math.max(8, z.w - 8), z.h, 16); g.stroke(); g.setLineDash([]);
      if (z.kind === 'up') {
        var bg = gradLinearCached(g, 'windUp|' + Math.round(z.y * 10) + '|' + Math.round(z.h), 0, z.y, 0, z.y + z.h,
          0, 'rgba(140,225,255,0.03)', 0.5, 'rgba(150,232,255,0.10)', 1, 'rgba(150,238,255,0.22)');   // v83 캐시
        g.fillStyle = bg; g.fillRect(z.x + 6, z.y + 4, Math.max(0, z.w - 12), z.h - 8);
        // 세로 물결 리본 3가닥 (밝은 시안 + 어두운 밑선으로 밝은 배경에서도 뚜렷하게)
        for (var r = 0; r < 3; r++) {
          var rx = z.x + z.w * (0.24 + 0.26 * r);
          g.lineCap = 'round'; g.setLineDash([14, 10]); g.lineDashOffset = -(now * 210) * (r === 2 ? -0.18 : 0.2);
          var segs = [];
          for (var yy = z.y + z.h - 8; yy >= z.y + 8; yy -= 14) segs.push([rx + Math.sin(yy / 46 + now * 2.6 + r * 1.7) * 9, yy]);
          g.strokeStyle = 'rgba(18,72,98,0.30)'; g.lineWidth = 7.4 - r * 1.0;
          g.beginPath(); segs.forEach(function (pt, i2) { if (!i2) g.moveTo(pt[0], pt[1]); else g.lineTo(pt[0], pt[1]); }); g.stroke();
          g.strokeStyle = 'rgba(224,250,255,' + (0.70 + 0.10 * r).toFixed(2) + ')'; g.lineWidth = 4.6 - r * 0.9;
          g.beginPath(); segs.forEach(function (pt, i2) { if (!i2) g.moveTo(pt[0], pt[1]); else g.lineTo(pt[0], pt[1]); }); g.stroke();
          g.setLineDash([]);
        }
        // 위로 흐르는 화살표 (밝은 채움 + 진한 테두리)
        var hz2 = Math.max(140, z.h - 100);
        for (var a = 0; a < 3; a++) {
          var ay2 = z.y + z.h - 50 - ((now * 130 + a * (hz2 / 3)) % hz2);
          var ax2 = z.x + z.w * (0.30 + 0.20 * a);
          g.beginPath(); g.moveTo(ax2, ay2 - 17); g.lineTo(ax2 - 13, ay2 + 5); g.lineTo(ax2 + 13, ay2 + 5); g.closePath();
          g.fillStyle = 'rgba(238,253,255,0.96)'; g.fill();
          g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12,62,88,0.85)'; g.stroke();
        }
        // 떠오르는 나뭇잎·먼지
        for (var k = 0; k < 10; k++) {
          var ph = ((now * (0.55 + k * 0.07) + k * 0.19) % 1);
          var lx = z.x + 16 + ((k * 53) % Math.max(40, z.w - 32)) + Math.sin(now * 3 + k) * 8;
          var ly = z.y + z.h - ph * z.h;
          g.fillStyle = k % 3 === 0 ? 'rgba(206,248,170,0.95)' : 'rgba(255,255,255,0.85)';
          g.beginPath(); g.ellipse(lx, ly, 4.2, 2.1, now * 2 + k, 0, 6.283); g.fill();
        }
      } else {
        var dir = z.dir < 0 ? -1 : 1;
        var bgc = dir > 0
          ? gradLinearCached(g, 'windSide|1|' + Math.round(z.x * 10) + '|' + Math.round(z.w), z.x, 0, z.x + z.w, 0, 0, 'rgba(255,236,150,0.03)', 1, 'rgba(255,236,150,0.17)')
          : gradLinearCached(g, 'windSide|-1|' + Math.round(z.x * 10) + '|' + Math.round(z.w), z.x, 0, z.x + z.w, 0, 0, 'rgba(255,236,150,0.17)', 1, 'rgba(255,236,150,0.03)');   // v83 캐시
        g.fillStyle = bgc; g.fillRect(z.x + 6, z.y + 10, Math.max(0, z.w - 12), Math.max(0, z.h - 20));
        // 가로 물결 리본 3줄
        for (var r2 = 0; r2 < 3; r2++) {
          var ry2 = z.y + z.h * (0.26 + 0.24 * r2);
          g.lineCap = 'round'; g.lineWidth = 4.2 - r2 * 0.8; g.setLineDash([15, 11]); g.lineDashOffset = -dir * now * 360;   // v42: 측풍 강화에 맞춰 리본 흐름 속도 상향(240→360)
          var segs2 = [];
          for (var xx = z.x + 6; xx <= z.x + z.w - 6; xx += 16) segs2.push([xx, ry2 + Math.sin(xx / 52 + now * 2.8 + r2 * 1.5) * 8]);
          g.strokeStyle = 'rgba(86,56,10,0.26)'; g.lineWidth += 2.6;
          g.beginPath(); segs2.forEach(function (pt, i3) { if (!i3) g.moveTo(pt[0], pt[1]); else g.lineTo(pt[0], pt[1]); }); g.stroke();
          g.strokeStyle = 'rgba(255,248,210,' + (0.72 + 0.09 * r2).toFixed(2) + ')'; g.lineWidth -= 2.6;
          g.beginPath(); segs2.forEach(function (pt, i3) { if (!i3) g.moveTo(pt[0], pt[1]); else g.lineTo(pt[0], pt[1]); }); g.stroke();
          g.setLineDash([]);
        }
        // 진행 방향 화살표(갈매기형 꺾쇠) — 밝은 채움 + 진한 테두리
        var span = Math.max(120, z.w);
        for (var a2 = 0; a2 < 5; a2++) {
          var prog = ((now * 0.72 + a2 * 0.2) % 1);   // v42: 화살표(갈매기 꺾쇠) 이동 속도 상향(0.5→0.72)
          var ax3 = dir > 0 ? z.x + 20 + prog * (span - 40) : z.x + (1 - prog) * (span - 40) + 20;
          var ay3 = z.y + z.h * (0.28 + 0.13 * (a2 % 3));
          g.lineJoin = 'round'; g.lineCap = 'round';
          g.beginPath(); g.moveTo(ax3 - 16 * dir, ay3 - 14); g.lineTo(ax3 + 8 * dir, ay3); g.lineTo(ax3 - 16 * dir, ay3 + 14);
          g.strokeStyle = 'rgba(70,44,6,0.62)'; g.lineWidth = 8.4; g.stroke();
          g.strokeStyle = 'rgba(255,251,228,0.97)'; g.lineWidth = 4.2; g.stroke();
        }
        // 바람에 날리는 잎·먼지
        for (var k2 = 0; k2 < 12; k2++) {
          var ph2 = ((now * (0.62 + k2 * 0.05) + k2 * 0.17) % 1);   // v42: 날리는 잎 스트릭 속도 상향(0.45→0.62)
          var px2 = dir > 0 ? z.x + 12 + ph2 * (z.w - 24) : z.x + (1 - ph2) * (z.w - 24) + 12;
          var py2 = z.y + 24 + ((k2 * 41) % Math.max(40, z.h - 48)) + Math.sin(now * 4 + k2) * 6;
          g.fillStyle = k2 % 3 === 0 ? 'rgba(206,248,170,0.92)' : 'rgba(255,252,230,0.82)';
          g.beginPath(); g.ellipse(px2, py2, 4.4, 2.1, now * 3 + k2, 0, 6.283); g.fill();
        }
      }
      g.restore();
    }
  }

  /* 5) 짚라인 레일 — 지지대 기둥·케이블·도르래 손잡이·속도 바람줄 */
  function drawZipPost(g, bx, by, tx2, ty2) {
    g.save();
    g.fillStyle = '#2a3448';
    g.beginPath(); g.moveTo(bx - 11, by + 2); g.lineTo(bx + 11, by + 2); g.lineTo(tx2 + 4, ty2 + 3); g.lineTo(tx2 - 4, ty2 + 3); g.closePath(); g.fill();
    g.lineWidth = 2.2; g.strokeStyle = '#101724'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#5b6c8c'; g.beginPath(); g.moveTo(bx - 7, by); g.lineTo(bx + 2, by); g.lineTo(tx2 - 1, ty2 + 4); g.lineTo(tx2 - 4, ty2 + 4); g.closePath(); g.fill();
    g.fillStyle = '#d9b26a'; g.beginPath(); g.arc(tx2, ty2, 4.2, 0, 6.283); g.fill();
    g.strokeStyle = '#4a3210'; g.lineWidth = 1.6; g.stroke();
    g.restore();
  }
  function drawZiplines(lv, t, c) {
    var zs = (lv && lv.ziplines) || [];
    if (!zs.length) return;
    var g = ctx;
    for (var i = 0; i < zs.length; i++) {
      var z = zs[i];
      if (z.x1 < c.x - 120 || z.x0 > c.x + view.w + 120) continue;
      g.save();
      // 지지대 기둥 두 개 (출발 발판 위 → 케이블 시작 · 착지 발판 위 → 케이블 끝)
      drawZipPost(g, z.postAX != null ? z.postAX : z.x0 - 8, z.postAY != null ? z.postAY : z.y0 + 90, z.x0, z.y0);
      drawZipPost(g, z.postBX != null ? z.postBX : z.x1, z.postBY != null ? z.postBY : z.y1 + 120, z.x1, z.y1);
      // 케이블 (이중선 + 하이라이트)
      g.lineCap = 'round';
      g.strokeStyle = '#232c3c'; g.lineWidth = 4.4;
      g.beginPath(); g.moveTo(z.x0, z.y0); g.lineTo(z.x1, z.y1); g.stroke();
      g.strokeStyle = '#b9c8e0'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(z.x0, z.y0); g.lineTo(z.x1, z.y1); g.stroke();
      // 끝단 스토퍼
      g.fillStyle = '#ffd66b'; g.beginPath(); g.arc(z.x1, z.y1, 5, 0, 6.283); g.fill();
      g.strokeStyle = '#4a3210'; g.lineWidth = 1.6; g.stroke();
      // 잡기 안내 점선 (케이블 아래 ZIP_HANG 궤적)
      g.strokeStyle = 'rgba(255,236,160,0.30)'; g.lineWidth = 1.4; g.setLineDash([3, 7]);
      g.beginPath(); g.moveTo(z.x0 + 6, z.y0 + CFG.ZIP_HANG); g.lineTo(z.x1 - 6, z.y1 + CFG.ZIP_HANG); g.stroke(); g.setLineDash([]);
      // 도르래(트롤리) — 탑승 중인 원숭이가 있으면 그 위치
      var rider = null;
      if (world) { for (var mi = 0; mi < 2; mi++) { var mm = world.monkeys[mi]; if (mm && mm.zip && mm.zip.id === z.id) rider = mm; } }
      var dist = rider ? rider.zip.dist : 26;
      var tx2 = z.x0 + z.ux * dist, ty2 = z.y0 + z.uy * dist;
      g.strokeStyle = '#d9b26a'; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(tx2, ty2 + 5); g.lineTo(tx2, ty2 + CFG.ZIP_HANG - 14); g.stroke();
      g.strokeStyle = '#ffd66b'; g.lineWidth = 4.4;
      g.beginPath(); g.moveTo(tx2 - 9, ty2 + CFG.ZIP_HANG - 14); g.lineTo(tx2 + 9, ty2 + CFG.ZIP_HANG - 14); g.stroke();
      g.fillStyle = '#2f3a4f'; roundRectPath(g, tx2 - 10, ty2 - 9, 20, 13, 4); g.fill();
      g.lineWidth = 1.8; g.strokeStyle = '#0e1420'; g.stroke();
      g.fillStyle = '#ffb84a'; g.beginPath(); g.arc(tx2, ty2 - 1.5, 3.2, 0, 6.283); g.fill();
      if (rider) {
        // 속도 바람줄 + 작은 스파크
        var spd = rider.zip.speed || 0;
        g.globalAlpha = Math.max(0.15, Math.min(0.85, spd / 620));
        g.strokeStyle = '#fff1c0'; g.lineWidth = 1.9; g.lineCap = 'round';
        for (var s2 = 0; s2 < 3; s2++) {
          var off = 20 + s2 * 15;
          g.beginPath();
          g.moveTo(tx2 - z.ux * off - 4, ty2 - z.uy * off + s2 * 5 - 4); g.lineTo(tx2 - z.ux * (off + 18) - 4, ty2 - z.uy * (off + 18) + s2 * 5 - 4);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      g.restore();
    }
  }

  /* ======================================================================
   *  v45: 협동·구출 전용 구간 4종 렌더링 — 텍스트·화살표 없는 '은은한 반짝거림' 시그널
   *    · 번지 퍼치/레버(bungee/lever) · 닻(anchor) · 압력 패드(pad) · 승강 다리(bridge)
   *    · drawCoopStructures: 반짝 아크 · 글린트 · 패드→다리 반짝 점선 · 물가 잔물결 글린트
   *    · 사용자 지시(2026-12-24): "안내 표시글은 없어야할것 같아" · "반짝거림만으로도 뭔가 있구나 싶을정도로만하면돼"
   *      → 안내 배지·텍스트·화살표·✕ 없음. 반짝거림/은은한 빛무리만으로 상태를 조용히 알린다.
   * ==================================================================== */
  function coopStanding(m, p, pad) {
    if (!m || !p) return false;
    pad = pad || 0;
    if (!m.onGround || m.hanging || m.inWater) return false;
    if (m.x + m.halfW <= p.x - pad || m.x - m.halfW >= p.x + p.w + pad) return false;
    return Math.abs((m.y + m.halfH) - p.y) <= 8;
  }
  function coopAnyStanding(p, pad) {
    if (!world || !p) return false;
    return coopStanding(world.monkeys[0], p, pad) || coopStanding(world.monkeys[1], p, pad);
  }
  function coopPulse(now, sp, ph) { return 0.5 + 0.5 * Math.sin(now * (sp || 3.2) + (ph || 0)); }
  /* 4각 잔별 글린트 — 반짝거림의 기본 조각 */
  function coopGlint(g, x, y, r, alpha, col) {
    if (alpha <= 0.012) return;
    var a = Math.max(0, Math.min(1, alpha));
    g.save();
    g.globalAlpha = a;
    g.fillStyle = 'rgba(' + (col || '255,228,150') + ',1)';
    g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    g.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    g.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    g.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    g.closePath(); g.fill();
    g.globalAlpha = Math.min(1, a + 0.1) * 0.85;
    g.fillStyle = 'rgba(255,255,255,1)';
    g.beginPath(); g.arc(x, y, Math.max(0.6, r * 0.28), 0, 6.283); g.fill();
    g.restore();
  }
  /* 부드러운 타원 빛무리 (은은한 숨결 글로우) */
  function coopGlow(g, x, y, rx, ry, alpha, col) {
    if (alpha <= 0.01) return;
    g.save();
    var c0 = col || '255,220,120';
    var gr = g.createRadialGradient(x, y, 1, x, y, Math.max(rx, ry));
    gr.addColorStop(0, 'rgba(' + c0 + ',' + alpha.toFixed(3) + ')');
    gr.addColorStop(0.55, 'rgba(' + c0 + ',' + (alpha * 0.42).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + c0 + ',0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.283); g.fill();
    g.restore();
  }
  /* 협동 런치 포물선 샘플 (엔진의 고정 포물선과 같은 식) */
  function coopArcSamples(x0, y0, tx, ty, T, n) {
    var v = MJ.coopArcVelocity(x0, y0, tx, ty, T, CFG.STEP);
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var tt = T * i / n;
      pts.push({ x: x0 + v.vx * tt, y: y0 + v.vy * tt + 0.5 * CFG.GRAVITY * tt * (tt + CFG.STEP) });
    }
    return pts;
  }
  /* 은은한 금빛 점선 아크 + 아크를 따라 흐르며 반짝이는 점 (텍스트·화살표 없음) */
  function coopSparkleArc(g, pts, now, o) {
    o = o || {};
    if (!pts || pts.length < 3) return;
    var col = o.col || '255,226,140';
    var a = o.alpha == null ? 0.45 : o.alpha;
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    // 1) 아주 옅은 빛 띠
    g.strokeStyle = 'rgba(' + col + ',' + (a * 0.24).toFixed(3) + ')';
    g.lineWidth = 6;
    g.beginPath();
    for (var i = 0; i < pts.length; i++) { if (!i) g.moveTo(pts[i].x, pts[i].y); else g.lineTo(pts[i].x, pts[i].y); }
    g.stroke();
    // 2) 천천히 흐르는 점선
    g.strokeStyle = 'rgba(' + col + ',' + (a * 0.74).toFixed(3) + ')';
    g.lineWidth = 1.8;
    g.setLineDash([3, 9]); g.lineDashOffset = -now * 26;
    g.beginPath();
    for (var i2 = 0; i2 < pts.length; i2++) { if (!i2) g.moveTo(pts[i2].x, pts[i2].y); else g.lineTo(pts[i2].x, pts[i2].y); }
    g.stroke();
    g.setLineDash([]);
    // 3) 아크를 따라 흐르며 반짝이는 점
    var nd = o.dots || 3;
    for (var d = 0; d < nd; d++) {
      var ph = (now * (o.dotSpeed || 0.30) + d / nd + (o.seed || 0)) % 1;
      var k = ph * (pts.length - 1);
      var i0 = Math.floor(k), f = k - i0;
      var p0 = pts[i0], p1 = pts[Math.min(pts.length - 1, i0 + 1)];
      var px = p0.x + (p1.x - p0.x) * f, py = p0.y + (p1.y - p0.y) * f;
      var tw = 0.5 + 0.5 * Math.sin(now * 7.0 + d * 2.1);
      coopGlint(g, px, py, 4.6 + 2.6 * tw, (a + 0.26) * (0.55 + 0.45 * tw), col);
    }
    g.restore();
  }
  /* 결정적 잔별 반짝임 — 위치·박자를 고정해 흔들리지 않는다 */
  function coopTwinkles(g, now, cx, cy, spreadX, spreadY, n, alpha, col, phase) {
    for (var i = 0; i < n; i++) {
      var h1 = Math.abs(Math.sin((i + 1) * 12.9898 + (phase || 0) * 78.233) * 43758.5453) % 1;
      var h2 = Math.abs(Math.sin((i + 1) * 78.233 + (phase || 0) * 12.9898) * 24634.6345) % 1;
      var h3 = Math.abs(Math.sin((i + 1) * 39.346 + (phase || 0) * 33.123) * 13579.2468) % 1;
      var per = 1.5 + h3 * 1.7;
      var tw = Math.max(0, Math.sin((now / per + h1) * 6.2832));
      if (tw <= 0.05) continue;
      var x = cx + (h1 - 0.5) * spreadX;
      var y = cy + (h2 - 0.5) * spreadY - tw * 2.6;
      coopGlint(g, x, y, 2.6 + h3 * 3.0 * tw, alpha * tw, col);
    }
  }
  function drawBungeePerch(g, p, t) {
    var now = world ? world.time : t;
    drawPlank(g, p);
    g.save();
    // 오른쪽 끝 번지 줄 코일(스프링 띠)
    var cx = p.x + p.w - 24, cy = p.y - 2;
    g.strokeStyle = '#f0b96e'; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath();
    for (var i = 0; i <= 10; i++) { var yy = cy - i * 2.0; var xx = cx + ((i % 2) ? 5 : -5); if (!i) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
    g.stroke();
    g.fillStyle = '#ffd166'; g.beginPath(); g.arc(cx, cy - 22, 4.2, 0, 6.283); g.fill();
    g.strokeStyle = '#5a3c12'; g.lineWidth = 1.4; g.stroke();
    /* v45: 은은한 반짝임 — 레버에 파트너가 서면(무게추) 코일이 더 밝게 반짝인다 */
    var hot = false;
    if (p.bungee && p.bungee.leverId != null && world && world.level && world.level.platMap) {
      var lp = world.level.platMap[p.bungee.leverId];
      if (lp) hot = coopStanding(world.monkeys[0], lp, CFG.BUNGEE_PAD_2P) || coopStanding(world.monkeys[1], lp, CFG.BUNGEE_PAD_2P);
    }
    coopGlow(g, cx, cy - 12, 26, 20, hot ? 0.32 : (0.11 + 0.05 * coopPulse(now, 2.6, p.id)), '255,222,130');
    coopTwinkles(g, now, cx, cy - 14, 30, 30, hot ? 4 : 2, hot ? 0.9 : 0.5, '255,236,170', p.id);
    g.restore();
  }
  function drawBungeeLever(g, p, t) {
    var now = world ? world.time : t;
    var held = coopAnyStanding(p, 12);
    var ready = false;
    if (p.bungee && p.bungee.restId != null && world && world.level && world.level.platMap) {
      var rp = world.level.platMap[p.bungee.restId];
      if (rp) ready = coopAnyStanding(rp, 4);
    }
    drawPlank(g, p);
    g.save();
    // v45: 은은한 금빛 숨결 — 레버 선반을 부드럽게 감싸는 빛 무리 (State 1 은은 → State 2 환하게)
    var breath = coopPulse(now, 2.5, p.id * 0.7);
    coopGlow(g, p.x + p.w / 2, p.y - 4, p.w * 0.80, held ? 26 : 20, held ? (0.34 + 0.16 * breath) : (0.11 + 0.09 * breath), '255,214,110');
    // 스프링 판 몸통
    var sway = held ? Math.sin(now * 9) * 1.2 : 0;
    g.fillStyle = '#3b4557'; roundRectPath(g, p.x + 8, p.y + 2, p.w - 16, 11, 4); g.fill();
    g.strokeStyle = '#141b28'; g.lineWidth = 1.6; g.stroke();
    // 작은 스프링 코일 (손잡이 아래 지그재그)
    var sx = p.x + p.w / 2 + sway, sy = p.y - 2;
    g.strokeStyle = held ? '#ffe9a6' : 'rgba(255,214,130,0.70)'; g.lineWidth = 1.8; g.lineCap = 'round';
    g.beginPath();
    for (var c = 0; c < 5; c++) { var yy2 = sy - c * 2.0; var xx2 = sx + ((c % 2) ? 5.2 : -5.2); if (!c) g.moveTo(xx2, yy2); else g.lineTo(xx2, yy2); }
    g.stroke();
    var lx = p.x + p.w / 2 + sway, ly = p.y - 14;
    g.fillStyle = held ? '#ffe27a' : '#c9973e';
    g.beginPath(); g.arc(lx, ly, 8, 0, 6.283); g.fill();
    g.strokeStyle = '#4a3210'; g.lineWidth = 1.8; g.stroke();
    if (held) {
      g.globalAlpha = 0.42 + 0.25 * Math.sin(now * 8);
      g.strokeStyle = '#fff4b8'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(lx, ly, 13, 0, 6.283); g.stroke();
      g.globalAlpha = 1;
    }
    if (ready) {
      /* State 3 — 파트너가 휴식에 내려앉아 이 레버의 스프링이 켜진 순간: 잔별이 은은하게 피어오른다 */
      for (var r2 = 0; r2 < 4; r2++) {
        var ph = (now * 0.45 + r2 * 0.25) % 1;
        var rx = lx + Math.sin(now * 2.0 + r2 * 1.7) * 10;
        var ry = ly - 10 - ph * 30;
        coopGlint(g, rx, ry, 3.2 + 2.0 * (1 - ph), 0.85 * (1 - ph), '255,238,170');
      }
    }
    coopTwinkles(g, now, p.x + p.w / 2, p.y - 8, p.w + 16, 26, held ? 5 : 3, held ? 0.95 : 0.62, '255,232,160', p.id + 1);
    g.restore();
  }
  function drawAnchor(g, p, t) {
    var now = world ? world.time : t;
    var locked = !!(p.anchor && p.anchor.locked);
    var releaseReady = false;
    if (locked && p.slingFarId != null && world && world.level && world.level.platMap) {
      var fp = world.level.platMap[p.slingFarId];
      if (fp) releaseReady = coopAnyStanding(fp, 4);
    }
    g.save();
    // 묵직한 강철 닻 발판
    g.fillStyle = '#39435a'; roundRectPath(g, p.x, p.y, p.w, 26, 8); g.fill();
    g.strokeStyle = '#101724'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = '#55627e'; roundRectPath(g, p.x + 5, p.y + 3, p.w - 10, 8, 4); g.fill();
    // 사슬
    var cxm = p.x + p.w / 2;
    g.strokeStyle = locked ? '#ffd66b' : '#7b879e'; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cxm, p.y + 26); g.lineTo(cxm, p.y + 44); g.stroke();
    for (var c = 0; c < 3; c++) { g.beginPath(); g.arc(cxm, p.y + 30 + c * 7, 3.4, 0, 6.283); g.stroke(); }
    // 닻 고리 — 고정 중이면 황금빛 발광
    g.globalAlpha = locked ? (0.55 + 0.35 * Math.sin(now * 7)) : 0.2;
    g.fillStyle = locked ? '#ffd66b' : '#b9c4d8';
    g.beginPath(); g.arc(cxm, p.y + 12, locked ? 17 : 11, 0, 6.283); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = locked ? '#fff1b8' : '#2d3648'; g.lineWidth = locked ? 3.2 : 2;
    g.beginPath(); g.arc(cxm, p.y + 12, locked ? 13 : 8.5, 0, 6.283); g.stroke();
    if (locked) {
      g.strokeStyle = '#ffd66b'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(cxm, p.y - 4, 5.6, 0, 6.283); g.stroke();
    }
    /* v45: 은은한 반짝거림 — State 1: 금빛 고리 실루엣 + 가끔 잔별 / State 2: 환한 금빛 고리 + 잔별 */
    var cym = p.y + 12;
    if (!locked) {
      var br = coopPulse(now, 2.2, p.id * 0.9);
      coopGlow(g, cxm, cym, 30, 24, 0.11 + 0.08 * br, '255,214,120');
      g.save();
      g.strokeStyle = 'rgba(255,224,140,' + (0.24 + 0.20 * br).toFixed(3) + ')';
      g.lineWidth = 2.2; g.setLineDash([5, 6]); g.lineDashOffset = now * 10;
      g.beginPath(); g.arc(cxm, cym, 15.5, 0, 6.283); g.stroke();
      g.restore();
      coopTwinkles(g, now, cxm, p.y + 2, 46, 30, 2, 0.52, '255,232,160', p.id + 2);
    } else {
      coopGlow(g, cxm, cym, 38, 30, 0.28 + 0.14 * coopPulse(now, 6.0, p.id), '255,206,90');
      coopTwinkles(g, now, cxm, p.y + 2, 52, 34, 4, 0.95, '255,236,170', p.id + 2);
      if (releaseReady) {
        /* State 3 — 파트너가 먼 발판에 내려앉아 닻 해제 합류가 열림: 고리 위로 잔별이 은은하게 피어오른다(화살표 없음) */
        for (var r3 = 0; r3 < 4; r3++) {
          var ph3 = (now * 0.5 + r3 * 0.25) % 1;
          coopGlint(g, cxm + Math.sin(now * 2.2 + r3 * 1.9) * 11, cym - 20 - ph3 * 34, 3.2 + 2.2 * (1 - ph3), 0.85 * (1 - ph3), '255,240,180');
        }
      }
    }
    g.restore();
  }
  function drawPad(g, p, t) {
    var now = world ? world.time : t;
    var pressed = !!(p.pad && p.pad.pressed);
    g.save();
    var dy = pressed ? 3 : 0;
    /* v45: 숨쉬는 은은한 반짝 빛 — 밟으면 따뜻한 금빛으로 (텍스트 없음) */
    var br = coopPulse(now, pressed ? 7.0 : 2.4, p.id * 0.6);
    coopGlow(g, p.x + p.w / 2, p.y + 2, p.w * 0.74, pressed ? 22 : 18, pressed ? (0.32 + 0.18 * br) : (0.10 + 0.08 * br), pressed ? '255,214,110' : '190,226,255');
    g.fillStyle = '#2b3446'; roundRectPath(g, p.x, p.y + 6, p.w, 14, 6); g.fill();
    g.strokeStyle = '#101724'; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = pressed ? '#ffbe4d' : '#8ea2c4';
    roundRectPath(g, p.x + 4, p.y + dy, p.w - 8, 10, 5); g.fill();
    g.strokeStyle = '#1a2230'; g.lineWidth = 1.6; g.stroke();
    // 밟는 면의 은은한 하이라이트
    g.fillStyle = 'rgba(255,255,255,' + (pressed ? 0.48 : (0.24 + 0.20 * br)).toFixed(3) + ')';
    roundRectPath(g, p.x + 12, p.y + dy + 2, p.w - 24, 3, 1.5); g.fill();
    if (pressed) {
      g.globalAlpha = 0.34 + 0.22 * Math.sin(now * 8);
      g.fillStyle = '#ffd66b'; g.beginPath(); g.ellipse(p.x + p.w / 2, p.y + 4, p.w * 0.56, 12, 0, 0, 6.283); g.fill();
      g.globalAlpha = 1;
    }
    coopTwinkles(g, now, p.x + p.w / 2, p.y - 4, p.w + 6, 22, pressed ? 4 : 2, pressed ? 0.92 : 0.55, pressed ? '255,232,160' : '205,235,255', p.id + 3);
    g.restore();
  }
  function drawBridge(g, p, t) {
    var now = world ? world.time : t;
    var lift = p.lift || {};
    var up = lift.upK || 0;
    g.save();
    // 위로 매달린 사슬
    g.strokeStyle = 'rgba(200,214,236,' + (0.22 + 0.4 * up).toFixed(2) + ')'; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(p.x + 10, p.y); g.lineTo(p.x + 10, p.y - 42); g.moveTo(p.x + p.w - 10, p.y); g.lineTo(p.x + p.w - 10, p.y - 42); g.stroke();
    g.setLineDash([]);
    // 다리 판자
    g.fillStyle = up > 0.5 ? '#7ea8d8' : '#5c6f8e';
    roundRectPath(g, p.x, p.y, p.w, 24, 8); g.fill();
    g.strokeStyle = '#14202e'; g.lineWidth = 2.2; g.stroke();
    g.fillStyle = up > 0.5 ? 'rgba(215,240,255,0.85)' : 'rgba(190,205,228,0.5)';
    roundRectPath(g, p.x + 5, p.y + 3, p.w - 10, 7, 4); g.fill();
    // 홀드 잔여 시간 게이지 (가늘고 매끈한 바 — 텍스트 없음)
    if (up > 0.4 && lift.holdT > 0) {
      var frac = Math.max(0, Math.min(1, lift.holdT / 2.6));
      g.fillStyle = 'rgba(10,18,28,0.55)'; roundRectPath(g, p.x + 14, p.y - 16, p.w - 28, 5, 2.5); g.fill();
      g.fillStyle = '#8fe3ff'; roundRectPath(g, p.x + 14, p.y - 16, Math.max(4, (p.w - 28) * frac), 5, 2.5); g.fill();
      g.fillStyle = 'rgba(220,246,255,0.55)'; roundRectPath(g, p.x + 16, p.y - 15, Math.max(2, (p.w - 32) * frac), 1.4, 0.7); g.fill();
    }
    if (up > 0.5) coopTwinkles(g, now, p.x + p.w / 2, p.y - 4, p.w - 20, 18, 3, 0.72, '190,236,255', p.id + 4);
    g.restore();
  }
  /* v45: 협동 구조물 주변의 반짝 아크 · 반짝 점선 (텍스트·화살표 없음) */
  function drawCoopStructures(lv, t, c) {
    if (!lv || !lv.platforms) return;
    var g = ctx;
    var now = world ? world.time : t;
    var plats = lv.platforms;
    var pm = lv.platMap || {};
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.x + p.w < c.x - 220 || p.x > c.x + view.w + 220) continue;
      if (p.bungee && p.bungee.kind === 'perch') {
        /* State 2: 레버에 파트너가 서 있으면 퍼치 → 휴식 고궁 아크의 은은한 금빛 반짝 점선
         * State 3: 파트너가 휴식에 내려앉으면 레버 스프링 → 휴식의 짧은 반짝 아크 */
        var lvP = p.bungee.leverId != null ? pm[p.bungee.leverId] : null;
        var restP = p.bungee.restId != null ? pm[p.bungee.restId] : null;
        if (lvP && restP && world) {
          var heldAny = coopStanding(world.monkeys[0], lvP, CFG.BUNGEE_PAD_2P) || coopStanding(world.monkeys[1], lvP, CFG.BUNGEE_PAD_2P);
          var restAny = coopStanding(world.monkeys[0], restP, 4) || coopStanding(world.monkeys[1], restP, 4);
          if (heldAny && !restAny) {
            var pts = coopArcSamples(p.baseX + p.w * 0.5, p.baseY - CFG.HALF_H, MJ.coopAimX(restP), restP.baseY - CFG.HALF_H, CFG.BUNGEE_ARC_T, 22);
            coopSparkleArc(g, pts, now, { alpha: 0.52, dots: 3, col: '255,226,138', seed: 0 });
          } else if (heldAny && restAny) {
            var pts2 = coopArcSamples(lvP.baseX + lvP.w * 0.5, lvP.baseY - CFG.HALF_H, MJ.coopAimX(restP), restP.baseY - CFG.HALF_H, CFG.BUNGEE_LEVER_T, 16);
            coopSparkleArc(g, pts2, now, { alpha: 0.58, dots: 2, col: '255,232,150', seed: 0.4 });
          }
        }
      } else if (p.anchor) {
        var locked = !!(p.anchor && p.anchor.locked);
        var farA = p.slingFarId != null ? pm[p.slingFarId] : null;
        if (locked && farA && world) {
          var farAny = coopStanding(world.monkeys[0], farA, 4) || coopStanding(world.monkeys[1], farA, 4);
          if (!farAny) {
            /* State 2: 닻 고정 — 출발 돔 → 먼 발판을 가로지르는 슬링샷 반짝 아크 + 팽팽한 은은한 슬링 밴드 */
            var dk = null;
            for (var di = 0; di < plats.length; di++) { if (plats[di].slingAnchorId === p.id) { dk = plats[di]; break; } }
            if (dk) {
              var ptsS = coopArcSamples(dk.baseX + dk.w * 0.5, dk.baseY - CFG.HALF_H, MJ.coopAimX(farA), farA.baseY - CFG.HALF_H, CFG.SLING_ARC_T, 24);
              coopSparkleArc(g, ptsS, now, { alpha: 0.55, dots: 3, col: '255,224,132', seed: 0.2 });
              var x0 = dk.baseX + dk.w - 6, y0 = dk.baseY - 4, x1 = p.baseX + p.w / 2, y1 = p.baseY + 12;
              var taut = 0.40 + 0.18 * coopPulse(now, 7.5, p.id);
              g.save();
              g.lineCap = 'round';
              g.strokeStyle = 'rgba(255,196,92,' + (taut * 0.32).toFixed(3) + ')'; g.lineWidth = 5;
              g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
              g.strokeStyle = 'rgba(255,226,150,' + taut.toFixed(3) + ')'; g.lineWidth = 1.8;
              g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
              g.restore();
            }
          }
        }
      } else if (p.pad) {
        /* 패드 → 다리로 이어지는 은은한 반짝 점선 (누르면 또렷한 청록 점이 흐른다) */
        var br2 = (pm && p.pad.bridgeId != null) ? pm[p.pad.bridgeId] : null;
        if (br2 && br2.lift) {
          var upK = br2.lift.upK || 0;
          var a = upK > 0.08 ? 0.78 : (0.18 + 0.12 * coopPulse(now, 2.2, p.id));
          var sx0 = p.x + p.w / 2, sy0 = p.y - 6, sx1 = br2.x + br2.w / 2, sy1 = br2.y - 6;
          g.save();
          g.strokeStyle = 'rgba(143,227,255,' + a.toFixed(3) + ')'; g.lineWidth = upK > 0.08 ? 2.2 : 1.4;
          g.setLineDash([4, 8]); g.lineDashOffset = -now * (upK > 0.08 ? 52 : 16);
          g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx1, sy1); g.stroke();
          g.setLineDash([]);
          if (upK > 0.08) {
            for (var d2 = 0; d2 < 3; d2++) {
              var ph2 = ((now * 0.9 + d2 / 3) % 1);
              coopGlint(g, sx0 + (sx1 - sx0) * ph2, sy0 + (sy1 - sy0) * ph2, 3.6, 0.85, '190,238,255');
            }
          }
          g.restore();
        }
      } else if (p.role === 'waterRescueLedge') {
        /* 물가 구조 착지 판자 가장자리의 잔잔한 물빛 반짝임 (배지·화살표 없음) */
        g.save();
        var br3 = coopPulse(now, 1.8, p.id * 0.8);
        coopGlow(g, p.x + p.w / 2, p.y - 2, p.w * 0.62, 16, 0.09 + 0.08 * br3, '150,230,255');
        for (var w2 = 0; w2 < 3; w2++) {
          var wph = (now * 0.35 + w2 / 3) % 1;
          var wx2 = p.x + 10 + (p.w - 20) * wph;
          var wenv = Math.sin(wph * 3.1416);
          coopGlint(g, wx2, p.y + 5 + Math.sin(now * 2.6 + w2 * 1.9) * 1.6, 2.8 + 1.6 * wenv, 0.62 * wenv, '190,240,255');
        }
        g.restore();
      }
    }
  }
  /* ======================================================================
   *  v47: 🌋 투석기 협동 발사(catapultLavaPit) 렌더링 — 안내 문구·화살표·✕ 없음, 은은한 금빛 반짝거림만
   *   · 나무 A자 틀 + 비틀림 축(밧줄 코일 드럼) + 채찍처럼 휘둘리는 나무 팔 + 나무 숟가락 그릇
   *   · 빨간 발사 버튼 패드: State 1(숟가락 비었음) → 숟가락 위 금빛 잔별 / State 2(착석) → 패드가 따뜨하게 점등 + 금빛 잔별
   * ==================================================================== */
  function catArmPose(cat, now) {
    var pivX = cat.pivotX, pivY = cat.pivotY;
    var restDx = cat.spoonX - pivX, restDy = (cat.spoonY - 6) - pivY;
    var restA = Math.atan2(restDy, restDx);   // 캔버스 각도(아래 = +) — 왼쪽 아래로 젖힌 발사 대기 자세
    var launchA = -1.02;                       // 오른쪽 위(-58°) — 채찍처럼 꺾어 올린 발사 자세
    var a = restA;
    var st = cat.state;
    if (st === 'firing' || st === 'yanked') {
      var tt = cat.timer || 0;
      if (tt < 0.13) {
        var k = tt / 0.13;
        a = restA + (launchA - restA) * (1 - Math.pow(1 - k, 3));
      } else if (tt < 0.95) {
        var u = (tt - 0.13) / 0.82;
        var ease = u * u * (3 - 2 * u);
        a = launchA + (restA - launchA) * ease + Math.sin(u * Math.PI * 3.0) * 0.09 * (1 - u);
      } else a = restA;
    } else if (st === 'loaded') {
      a = restA + 0.11 + Math.sin(now * 6.5) * 0.012;   // 숟가락에 앉으면 살짝 더 젖힘
    }
    return { a: a, len: Math.hypot(restDx, restDy) };
  }
  function drawCatapult(g, cat, lv, now) {
    var bx = cat.x, by = cat.y;
    var pivX = cat.pivotX, pivY = cat.pivotY;
    var ink = '#3b2312';
    var locked = !cat.unlocked;   // v52 (#26350): 열쇠 버튼 미터치 → 투석기·발사 버튼이 꺼진 회색
    g.save();
    if (locked) { try { g.filter = 'grayscale(0.88) brightness(0.58)'; } catch (eF) {} }
    /* 1) 받침 그림자 + 바닥 빔 */
    g.fillStyle = 'rgba(20,10,4,0.26)';
    roundRectPath(g, bx - 154, by + 1, 150, 8, 4); g.fill();
    var bg = g.createLinearGradient(0, by - 15, 0, by);
    bg.addColorStop(0, '#bf7e43'); bg.addColorStop(0.5, '#8f5828'); bg.addColorStop(1, '#5e3616');
    roundRectPath(g, bx - 152, by - 15, 148, 15, 5); g.fillStyle = bg; g.fill();
    g.lineWidth = 2.6; g.strokeStyle = ink; g.stroke();
    g.strokeStyle = 'rgba(255,224,170,0.42)'; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx - 144, by - 11.5); g.lineTo(bx - 14, by - 11.5); g.stroke();
    g.strokeStyle = 'rgba(86,48,18,0.55)'; g.lineWidth = 1.3;
    for (var gx = bx - 136; gx < bx - 16; gx += 26) { g.beginPath(); g.moveTo(gx, by - 9); g.quadraticCurveTo(gx + 6, by - 5.5, gx + 12, by - 8); g.stroke(); }
    /* 2) 나무 빔 도우미 */
    function beam(x0, y0, x1, y1, w, col, hi) {
      g.save(); g.lineCap = 'round';
      g.strokeStyle = ink; g.lineWidth = w + 4.4;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = col; g.lineWidth = w;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (hi) { g.strokeStyle = hi; g.lineWidth = Math.max(1.4, w * 0.28); g.beginPath(); g.moveTo(x0, y0 - w * 0.2); g.lineTo(x1, y1 - w * 0.2); g.stroke(); }
      g.restore();
    }
    /* 3) A자 다리 두 개 + 가운데 지지대 + 윗 보 */
    beam(bx - 126, by - 13, pivX - 9, pivY + 5, 9, '#b0753c', 'rgba(255,224,170,0.36)');
    beam(bx - 12, by - 13, pivX + 9, pivY + 5, 9, '#9a6430', 'rgba(255,224,170,0.30)');
    beam(pivX - 38, pivY + 36, pivX + 26, pivY + 32, 6, '#8a5a2a', 'rgba(255,224,170,0.22)');
    roundRectPath(g, pivX - 22, pivY - 10, 44, 13, 4); g.fillStyle = '#c48a4c'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = ink; g.stroke();
    /* 4) 비틀림 축 드럼(밧줄 코일) */
    var drumY = by - 20;
    var dg = g.createLinearGradient(0, drumY - 8, 0, drumY + 8);
    dg.addColorStop(0, '#ecc994'); dg.addColorStop(0.5, '#b98548'); dg.addColorStop(1, '#6d4520');
    roundRectPath(g, bx - 134, drumY - 8, 114, 16, 7); g.fillStyle = dg; g.fill(); g.lineWidth = 2.4; g.strokeStyle = ink; g.stroke();
    g.strokeStyle = 'rgba(90,52,20,0.62)'; g.lineWidth = 1.6;
    for (var cx = bx - 126; cx < bx - 28; cx += 7) { g.beginPath(); g.moveTo(cx, drumY - 6.5); g.lineTo(cx + 4, drumY + 6.5); g.stroke(); }
    /* 5) 팔 + 숟가락 그릇 */
    var pose = catArmPose(cat, now);
    var tipX = pivX + Math.cos(pose.a) * pose.len, tipY = pivY + Math.sin(pose.a) * pose.len;
    /* 드럼→팔 원심 밧줄(제동 끈) */
    var tieX = pivX + Math.cos(pose.a) * pose.len * 0.34, tieY = pivY + Math.sin(pose.a) * pose.len * 0.34;
    g.strokeStyle = 'rgba(232,186,110,0.9)'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(bx - 88, drumY - 6); g.lineTo(tieX, tieY); g.stroke();
    g.strokeStyle = '#4a2c12'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(bx - 88, drumY - 6); g.lineTo(tieX, tieY); g.stroke();
    beam(pivX, pivY, tipX, tipY, 11, '#c18a4f', 'rgba(255,232,180,0.42)');
    /* 회전축 고리 */
    g.fillStyle = '#e2b67a'; g.beginPath(); g.arc(pivX, pivY, 9, 0, 6.283); g.fill();
    g.lineWidth = 2.4; g.strokeStyle = ink; g.stroke();
    g.fillStyle = '#5b3718'; g.beginPath(); g.arc(pivX, pivY, 3.4, 0, 6.283); g.fill();
    /* 나무 숟가락 그릇 — 팔 끝에서 팔 방향으로 뻗은 둥근 컵 */
    g.save();
    g.translate(tipX, tipY);
    g.rotate(pose.a);
    g.fillStyle = '#8a5a2b'; g.strokeStyle = ink; g.lineWidth = 2.4; g.lineJoin = 'round';
    g.beginPath(); g.ellipse(9, 0, 25, 12, 0, 0, 6.283); g.fill(); g.stroke();
    g.fillStyle = '#5a3719';
    g.beginPath(); g.ellipse(12, -1.5, 18, 7.4, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,228,170,0.5)';
    g.beginPath(); g.ellipse(1, -6.4, 9, 2.4, 0, 0, 6.283); g.fill();
    g.restore();
    /* 6) 빨간 발사 버튼 패드 — 절벽 왼쪽 */
    var px0 = cat.padX0, px1 = cat.padX1, pw = px1 - px0, pyy = cat.padY;
    var loaded = (cat.state === 'loaded');
    var firing = (cat.state === 'firing' || cat.state === 'yanked');
    var lit = loaded && !locked;   // 착석 순간부터 따뜨하게 점등 (v52: 잠금 중엔 절대 켜지지 않는다)
    var breath = 0.5 + 0.5 * Math.sin(now * (lit ? 6.4 : 2.2));
    /* 패드 빛무리 */
    coopGlow(g, px0 + pw / 2, pyy - 6, pw * 0.95, lit ? 40 : 26, lit ? (0.40 + 0.22 * breath) : (0.12 + 0.08 * breath), lit ? '255,214,96' : '255,120,84');
    /* 나무 받침 소켓 */
    g.fillStyle = '#5a3a1c'; roundRectPath(g, px0 - 7, pyy - 7, pw + 14, 12, 5); g.fill();
    g.lineWidth = 2.2; g.strokeStyle = ink; g.stroke();
    /* 빨간 돔 버튼 */
    var ph = 12, py = pyy - ph - 2 + (firing ? 3 : 0);
    var rg = g.createLinearGradient(0, py, 0, py + ph);
    if (lit) { rg.addColorStop(0, '#ffd76a'); rg.addColorStop(0.42, '#ff9a3c'); rg.addColorStop(1, '#e2441c'); }
    else { rg.addColorStop(0, '#ff8f7a'); rg.addColorStop(0.45, '#e04832'); rg.addColorStop(1, '#8f1f14'); }
    roundRectPath(g, px0, py, pw, ph, 6); g.fillStyle = rg; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#4a1208'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = 'rgba(255,244,232,' + (lit ? 0.85 : 0.5) + ')';
    roundRectPath(g, px0 + 5, py + 1.6, pw - 10, 3.0, 1.5); g.fill();
    /* (글자 없음) 무늬 없이 매끄러운 돔 버튼 */
    /* 7) 상태별 반짝거림 — State 1: 숟가락 위 금빛 글린트 / State 2: 패드 점등 + 금빛 잔별 */
    if (cat.state === 'idle') {
      var spX = cat.spoonX, spY = cat.spoonY - 34;
      var pl = 0.5 + 0.5 * Math.sin(now * 2.6 + cat.id);
      coopGlow(g, spX, spY, 30, 26, 0.16 + 0.12 * pl, '255,222,130');
      for (var r1 = 0; r1 < 3; r1++) {
        var ph1 = (now * 0.42 + r1 / 3 + cat.id * 0.21) % 1;
        coopGlint(g, spX + Math.sin(now * 2.2 + r1 * 2.1) * 9, spY - 4 - ph1 * 26, 3.2 + 2.4 * (1 - ph1), 0.85 * (1 - ph1), '255,236,170');
      }
      coopTwinkles(g, now, spX, spY - 4, 38, 26, 3, 0.62 + 0.22 * pl, '255,234,168', cat.id * 3 + 1);
    } else if (loaded) {
      /* 패드 위로 금빛 잔별이 피어오른다 */
      for (var r2 = 0; r2 < 4; r2++) {
        var ph2 = (now * 0.55 + r2 * 0.25) % 1;
        coopGlint(g, px0 + pw * (0.16 + 0.225 * r2) + Math.sin(now * 2.4 + r2 * 1.7) * 5, py - 6 - ph2 * 30, 3.4 + 2.6 * (1 - ph2), 0.95 * (1 - ph2), '255,242,176');
      }
      coopTwinkles(g, now, px0 + pw / 2, py - 4, pw + 14, 26, 6, 0.98, '255,236,170', cat.id * 3 + 5);
      /* 은은한 금빛 점선 — 패드 → 숟가락으로 흐르는 잔별 점선(텍스트·화살표 없음) */
      g.save();
      var aX0 = px0 + pw / 2, aY0 = pyy - 16, aX1 = cat.spoonX, aY1 = cat.spoonY - 26;
      g.strokeStyle = 'rgba(255,226,140,' + (0.30 + 0.20 * breath).toFixed(3) + ')'; g.lineWidth = 1.8;
      g.setLineDash([4, 8]); g.lineDashOffset = -now * 30;
      g.beginPath(); g.moveTo(aX0, aY0); g.quadraticCurveTo((aX0 + aX1) / 2, aY0 - 44, aX1, aY1); g.stroke();
      g.setLineDash([]);
      g.restore();
    }
    /* 8) 비행 중 아크 점선(금빛) — 발사 순간부터 두 원숭이의 고정 포물선을 은은하게 보여 준다 */
    if (firing) {
      var far = lv.platMap[cat.farId];
      var tt2 = cat.timer || 0;
      if (far) {
        var fadeA = clamp(1 - tt2 / (CFG.CAT_ARC_T + 0.2), 0, 1);
        if (tt2 < CFG.CAT_ARC_T && fadeA > 0.02) {
          var ptsA = coopArcSamples(cat.spoonX, cat.spoonY - CFG.HALF_H, far.baseX + far.w * CFG.CAT_AIM_A, far.baseY - CFG.HALF_H, CFG.CAT_ARC_T, 24);
          coopSparkleArc(g, ptsA, now + tt2, { alpha: 0.30 * fadeA, dots: 2, col: '255,226,140', seed: 0.1 });
        }
        if (cat.state === 'yanked' && cat.bx0 != null) {
          var tB = Math.max(0, tt2 - (cat.snapT || 0));
          var fadeB = clamp(1 - tB / (CFG.CAT_ARC_T_B + 0.15), 0, 1);
          if (tB < CFG.CAT_ARC_T_B && fadeB > 0.02) {
            var ptsB = coopArcSamples(cat.bx0, cat.by0, far.baseX + far.w * CFG.CAT_AIM_B, far.baseY - CFG.HALF_H, CFG.CAT_ARC_T_B, 22);
            coopSparkleArc(g, ptsB, now + tB, { alpha: 0.30 * fadeB, dots: 2, col: '255,238,170', seed: 0.5 });
          }
        }
      }
    }
    g.restore();
    drawCatapultKey(g, cat, now);   // v52: 위 잠금 필터 밖에서 항상 밝은 금빛으로 그린다
  }
  /* v52 (#26350): 투석기 반짝이 열쇠 버튼 — 잠금 중엔 밝은 금빛 별 판 + 반짝임, 해금 후엔 사용된 소켓만 남긴다 (안내 글씨 0) */
  function drawCatapultKey(g, cat, now) {
    var k = cat.key;
    if (!k) return;
    var kx = k.x, ky = k.y, r = 17;
    g.save();
    if (!cat.unlocked) {
      var pulse = 0.5 + 0.5 * Math.sin(now * 3.4 + cat.id);
      coopGlow(g, kx, ky, 46, 36, 0.34 + 0.20 * pulse, '255,222,110');
      var kg = g.createRadialGradient(kx - r * 0.3, ky - r * 0.35, r * 0.15, kx, ky, r);
      kg.addColorStop(0, '#fff7c8'); kg.addColorStop(0.45, '#ffd34d'); kg.addColorStop(1, '#e0951c');
      g.fillStyle = kg; g.beginPath(); g.arc(kx, ky, r, 0, 6.283); g.fill();
      g.lineWidth = 2.6; g.strokeStyle = '#7a4a0a'; g.stroke();
      g.fillStyle = '#fffbe6';
      g.beginPath();
      for (var i = 0; i < 8; i++) { var rr = (i % 2) ? r * 0.24 : r * 0.58; var a = i * Math.PI / 4 - Math.PI / 2 + Math.sin(now * 1.8 + cat.id) * 0.25; g.lineTo(kx + Math.cos(a) * rr, ky + Math.sin(a) * rr); }
      g.closePath(); g.fill();
      for (var s = 0; s < 4; s++) {
        var phs = (now * 0.5 + s * 0.25 + cat.id * 0.13) % 1;
        coopGlint(g, kx + Math.sin(now * 1.9 + s * 1.9) * (r + 10), ky - 2 - phs * 26, 3.2 + 2.4 * (1 - phs), 0.9 * (1 - phs), '255,246,200');
      }
      coopTwinkles(g, now, kx, ky, 48, 30, 4, 0.72 + 0.20 * pulse, '255,236,170', cat.id * 5 + 3);
    } else {
      g.globalAlpha = 0.5;
      g.lineWidth = 2.2; g.strokeStyle = 'rgba(190,196,204,0.9)';
      g.beginPath(); g.arc(kx, ky, r * 0.72, 0, 6.283); g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
  }
  function drawCatapults(lv, t, c) {
    if (!lv || !lv.catapults || !lv.catapults.length) return;
    var g = ctx, now = world ? world.time : t;
    for (var i = 0; i < lv.catapults.length; i++) {
      var cat = lv.catapults[i];
      if (cat.x < c.x - 200 || cat.x > c.x + view.w + 200) continue;
      if (!lv.platMap[cat.cliffId] || !lv.platMap[cat.farId]) continue;
      drawCatapult(g, cat, lv, now);
    }
  }

  /* ======================================================================
   *  v23: 위험 지형 렌더링 — 용암/물 웅덩이 · 불덩이 간헐천 · 낙석
   * ==================================================================== */
  /* v30: 웅덩이 좌우 양끝의 수직 바위·절벽 테두리 캡 — 혹시라도 웅덩이 옆에 빈 공간이 남아도 물·용암이 허공에 직각으로 끊겨 보이지 않는다.
   *  (실제 기둥 벽과 맞물린 곳에서는 뒤이어 그려지는 발판 몸통이 이 캡을 덮는다.) */
  function drawPoolEdgeCap(g, x, y, dir, h, isLava) {
    var w = 13, top = y - 16, r = 5;
    var x0 = dir < 0 ? x - w : x;
    g.save();
    g.beginPath();
    if (dir < 0) {
      g.moveTo(x0 + w, top);
      g.lineTo(x0 + r, top);
      g.quadraticCurveTo(x0, top, x0, top + r);
      g.lineTo(x0, y + h);
      g.lineTo(x0 + w, y + h);
      g.closePath();
    } else {
      g.moveTo(x0, top);
      g.lineTo(x0 + w - r, top);
      g.quadraticCurveTo(x0 + w, top, x0 + w, top + r);
      g.lineTo(x0 + w, y + h);
      g.lineTo(x0, y + h);
      g.closePath();
    }
    var gr = gradLinearCached(g, 'poolCap|' + (isLava ? 1 : 0) + '|' + Math.round(x0 * 10), x0, 0, x0 + w, 0,
      0, isLava ? '#3a2f2b' : '#3a4450', 0.45, isLava ? '#5a463d' : '#63707f', 1, isLava ? '#2b2220' : '#2f3742');   // v83 캐시
    g.fillStyle = gr; g.fill();
    g.lineWidth = 2; g.strokeStyle = isLava ? 'rgba(26,16,14,0.85)' : 'rgba(18,24,30,0.85)'; g.lineJoin = 'round'; g.stroke();
    // 위쪽 립 하이라이트 + 돌결
    g.strokeStyle = isLava ? 'rgba(255,150,90,0.35)' : 'rgba(190,220,240,0.35)';
    g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 2.5, top + 5.5); g.lineTo(x0 + w - 2.5, top + 5.5); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1.5;
    for (var ci = 0; ci < 5; ci++) {
      var cy = top + 26 + ci * 84 + hash(x * 0.013 + dir * 3.1 + ci) * 24;
      g.beginPath(); g.moveTo(x0 + 2.5, cy); g.lineTo(x0 + w - 2.5, cy + 5); g.stroke();
    }
    g.restore();
  }

  function drawPool(g, pool, t) {
    var x = pool.x, y = pool.y, w = pool.w, h = Math.max(pool.h || 200, 900);
    var isLava = pool.kind === 'lava';
    var now = world ? world.time : t;
    g.save();
    var gr = gradLinearCached(g, 'pool|' + (isLava ? 1 : 0) + '|' + Math.round(y * 10), 0, y, 0, y + 260,
      0, isLava ? '#ffc24a' : '#bfeeff', 0.12, isLava ? '#ff8a26' : '#6fc6f0', 0.45, isLava ? '#e8481c' : '#2f88cc', 1, isLava ? '#8a1c0c' : '#154a86');   // v83 캐시
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
    // 표면 물결 띠
    var waveAmp = isLava ? 5 : 4, wl = isLava ? 34 : 28;
    g.beginPath();
    g.moveTo(x, y + 40);
    for (var wx = 0; wx <= w; wx += wl) {
      var ph = now * (isLava ? 2.0 : 1.6) + (x + wx) * 0.035;
      var wy = y + Math.sin(ph) * waveAmp + Math.sin(ph * 0.6) * waveAmp * 0.5;
      g.lineTo(x + wx, wy);
    }
    g.lineTo(x + w, y + 48); g.lineTo(x, y + 48); g.closePath();
    g.fillStyle = isLava ? '#ffb03e' : '#7fd4f6'; g.fill();
    // 표면 하이라이트 선
    g.strokeStyle = isLava ? 'rgba(255,244,180,0.9)' : 'rgba(240,252,255,0.9)';
    g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath();
    for (var wx2 = 0; wx2 <= w; wx2 += 12) {
      var wy2 = y + Math.sin(now * (isLava ? 2.0 : 1.6) + (x + wx2) * 0.035) * waveAmp + 2;
      if (wx2 === 0) g.moveTo(x + wx2, wy2); else g.lineTo(x + wx2, wy2);
    }
    g.stroke();
    // 반짝·부글거림
    var n = Math.max(1, Math.floor(w / 90));
    for (var k = 0; k < n; k++) {
      var bx = x + 30 + hash(pool.id * 4.1 + k * 3.7) * Math.max(10, w - 60);
      var bper = isLava ? 1.7 : 2.4;
      var bu = ((now * (isLava ? 0.9 : 0.5) + hash(pool.id + k * 1.7) * bper) % bper) / bper;
      var by = y + 22 + bu * 120;
      g.fillStyle = isLava ? 'rgba(255,230,140,' + (0.7 * (1 - bu)).toFixed(2) + ')' : 'rgba(235,250,255,' + (0.7 * (1 - bu)).toFixed(2) + ')';
      g.beginPath(); g.arc(bx + Math.sin(bu * 9 + k) * 5, by, 2 + (1 - bu) * 3, 0, 6.283); g.fill();
    }
    // v30: 좌우 양끝 수직 바위·절벽 테두리 캡(기둥 벽과 맞물리지 못한 곳의 안전 장치)
    drawPoolEdgeCap(g, x, y, -1, h, isLava);
    drawPoolEdgeCap(g, x + w, y, 1, h, isLava);
    // 윗면 글로우
    var gl = gradLinearCached(g, 'poolGlow|' + (isLava ? 1 : 0) + '|' + Math.round(y * 10), 0, y - 30, 0, y + 26,
      0, isLava ? 'rgba(255,130,40,0)' : 'rgba(150,220,255,0)', 1, isLava ? 'rgba(255,150,60,0.38)' : 'rgba(150,220,255,0.32)');   // v83 캐시
    g.fillStyle = gl; g.fillRect(x, y - 30, w, 56);
    // 물 웅덩이: 위 발판에서 떨어지는 낙수 방울
    if (!isLava) {
      var nd = Math.max(1, Math.floor(w / 70));
      for (var d2 = 0; d2 < nd; d2++) {
        var dx2 = x + 18 + hash(pool.id * 5.3 + d2 * 2.9) * Math.max(10, w - 36);
        var du = (now * 0.85 + hash(pool.id * 1.9 + d2) * 1.2) % 1;
        var dy2 = y - 118 + du * 118;
        g.strokeStyle = 'rgba(214,246,255,0.75)'; g.lineWidth = 2.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(dx2, dy2); g.lineTo(dx2, dy2 + 12); g.stroke();
      }
    }
    g.restore();
  }

  /* v24: 불꽃 물방울 모양 — 둥근 본체(bx,by,rb) + tailDir 방향(+1 아래 · -1 위)으로 뻗는 뾰족한 꼬리.
   *  꼬리는 S자 베지어 곡선(sway 로 끝을 좌우로 흔든다)이고, 본체 반대쪽은 둥근 머리로 닫는다. */
  function flameBlob(g, bx, by, rb, tailDir, len, sway) {
    var sx = rb * 0.92, sy = by + tailDir * rb * 0.15;
    var tipX = bx + sway, tipY = by + tailDir * (rb * 0.6 + len);
    var c1x = bx - sway * 0.32, c1y = by + tailDir * (rb + len * 0.30);   // S자 곡선: 뿌리는 반대로 휘었다가 끝이 sway 쪽으로
    var c2x = bx + sway * 1.08, c2y = by + tailDir * (rb + len * 0.74);
    g.beginPath();
    g.moveTo(bx - sx, sy);
    g.bezierCurveTo(bx - sx * 1.05, by + tailDir * (rb + len * 0.22), c1x - rb * 0.42, c1y, tipX, tipY);
    g.bezierCurveTo(c2x + rb * 0.36, c2y, bx + sx * 1.05, by + tailDir * (rb + len * 0.22), bx + sx, sy);
    g.arc(bx, by, sx, Math.atan2(sy - by, -sx), Math.atan2(sy - by, sx), tailDir < 0);
    g.closePath();
  }

  /* v24: 불꼬리가 좌우로 흔들리는 화염구.
   *  - 상승(vy<-30): 위가 둥글고 꼬리는 아래로 / 정점 부근·하강: 아래가 둥글고 꼬리는 위로 위로 흔들린다.
   *  - 피격 판정은 밝은 코어(본체) 반지름 FIRE_RADIUS(17) 기준 — 꼬리 끝은 시각 연출이며 판정에 넣지 않는다. */
  function drawFireball(g, x, y, t, vy, seed) {
    var R = CFG.FIRE_RADIUS;
    var s = seed || 0;
    vy = vy || 0;
    var tailDir = (vy < -30) ? 1 : -1;               // +1 = 꼬리 아래(상승 중) · -1 = 꼬리 위(정점·하강)
    var spd = clamp(Math.abs(vy) / 560, 0, 1);
    var len = 30 + 30 * spd + (tailDir < 0 ? 6 : 0);
    var swayOuter = Math.sin(t * 10.5 + s * 1.7) * (9 + 8 * spd) + Math.sin(t * 17.7 + 0.7 + s) * 4.0;
    var swayMid = Math.sin(t * 10.5 + 0.8 + s * 1.7) * (6.5 + 6 * spd);
    var swayCore = Math.sin(t * 12.0 + 1.4 + s * 1.7) * (4 + 3.5 * spd);

    // 1) 바깥 주황 글로우
    var glowR = 58 + 10 * spd;
    var glow = g.createRadialGradient(x, y, 2, x, y, glowR);
    glow.addColorStop(0, 'rgba(255,236,150,0.92)');
    glow.addColorStop(0.32, 'rgba(255,150,50,0.55)');
    glow.addColorStop(1, 'rgba(255,80,30,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(x, y, glowR, 0, 6.283); g.fill();

    // 2) 작은 불티 파티클 — 위로 떠오르며 사라지는 잔불
    for (var e = 0; e < 5; e++) {
      var ph = ((t * 1.35 + e * 0.21 + s * 0.37) % 1);
      var ex = x + Math.sin(t * 5.2 + e * 2.1 + s) * (10 + 14 * ph) + (e - 2) * 3;
      var ey = y - 12 - ph * (36 + 18 * spd);
      g.fillStyle = 'rgba(255,' + (200 - e * 14) + ',90,' + (0.85 * (1 - ph)).toFixed(2) + ')';
      g.beginPath(); g.arc(ex, ey, 1.8 + (1 - ph) * 1.6, 0, 6.283); g.fill();
    }

    // 3) 바깥 불꼬리(주황) — 끝이 좌우로 흔들리는 뾰족한 물방울꼴
    g.save();
    flameBlob(g, x, y, R * 1.22, tailDir, len, swayOuter);
    var og = g.createLinearGradient(x, y - R * 2, x, y + R * 2);
    og.addColorStop(0, '#ff9b2e'); og.addColorStop(0.55, '#ff6a1c'); og.addColorStop(1, '#e8481c');
    g.fillStyle = og; g.fill();
    g.lineWidth = 2.2; g.lineJoin = 'round'; g.strokeStyle = '#8f2a08'; g.stroke();
    g.restore();

    // 4) 밝은 불꽃 본체(노랑) — 피격 판정 원(FIRE_RADIUS)과 같은 크기
    g.save();
    flameBlob(g, x, y, R * 0.95, tailDir, len * 0.72, swayMid);
    g.fillStyle = '#ffc93c'; g.fill();
    g.restore();

    // 5) 흰노랑 코어
    g.save();
    flameBlob(g, x, y, R * 0.60, tailDir, len * 0.42, swayCore);
    g.fillStyle = '#fff2b0'; g.fill();
    g.beginPath(); g.arc(x - 2, y - 2, R * 0.36, 0, 6.283); g.fillStyle = '#fffbe6'; g.fill();
    g.restore();
  }

  /* v50: 쌍둥이 기둥 중앙 간헐천(twinColumn) — 불덩이 코어 아래부터 용암 표면까지 이어지는 화염 기둥.
   *  판정(engine TWIN_GEY_COL_R=12px)과 추이한 폭: 주황 몸통 반폭 ≈ 10~13px(미세 흔들임) · 노랑 6~8 · 흰 심지 3~4.
   *  위(코어)는 drawFireball 이 덮어 하나의 불기둥으로 이어진다. */
  function drawFireColumn(g, x, yTop, yLava, t, vy, seed) {
    if (!(yLava > yTop + 6)) return;
    var s = seed || 0, R = CFG.FIRE_RADIUS;
    var h = yLava - yTop;
    var baseW = R * 0.70;                            // ≈ 11.9px — 기둥 판정 반경(12px)과 같은 폭
    var N = 12;
    function edge(u, k) {                            // u: 0=코어 위 → 1=용암 표면, k: 폭 배율
      var breathe = 0.86 + 0.14 * Math.sin(t * 9.0 + u * 7.0 + s * 1.3);
      var w = baseW * k * breathe * (0.78 + 0.22 * u);
      var sway = Math.sin(t * 11.5 - u * 6.5 + s * 1.7) * (1.3 + 1.1 * u);
      return { x: x + sway, y: yTop + h * u, w: w };
    }
    function plume(k, fill, stroke) {
      var L = [], Rt = [], i;
      for (i = 0; i <= N; i++) { var e = edge(i / N, k); L.push(e.x - e.w); Rt.push(e.x + e.w); }
      g.beginPath();
      g.moveTo(L[0], yTop);
      for (i = 1; i <= N; i++) g.lineTo(L[i], yTop + h * (i / N));
      for (i = N; i >= 0; i--) g.lineTo(Rt[i], yTop + h * (i / N));
      g.closePath();
      g.fillStyle = fill; g.fill();
      if (stroke) { g.lineWidth = stroke.w; g.strokeStyle = stroke.c; g.lineJoin = 'round'; g.stroke(); }
    }
    g.save();
    /* 1) 바깥 주황 글로우 — 판정 밖 부드러운 불빛 */
    var glow = g.createLinearGradient(x, yTop, x, yLava);
    glow.addColorStop(0, 'rgba(255,190,80,0.42)');
    glow.addColorStop(0.5, 'rgba(255,140,50,0.34)');
    glow.addColorStop(1, 'rgba(255,120,40,0.52)');
    g.fillStyle = glow;
    g.beginPath();
    g.moveTo(x - baseW * 2.0, yLava); g.lineTo(x - baseW * 1.25, yTop); g.lineTo(x + baseW * 1.25, yTop); g.lineTo(x + baseW * 2.0, yLava);
    g.closePath(); g.fill();
    /* 2) 주황 불기둥 몸통 — 판정 폭(12px)과 일치 */
    var body = g.createLinearGradient(x, yTop, x, yLava);
    body.addColorStop(0, '#ffb238'); body.addColorStop(0.45, '#ff7a22'); body.addColorStop(1, '#ef4f1e');
    plume(1.0, body, { w: 1.6, c: 'rgba(143,42,8,0.85)' });
    /* 3) 노란 속불 */
    var mid = g.createLinearGradient(x, yTop, x, yLava);
    mid.addColorStop(0, '#ffd94a'); mid.addColorStop(0.6, '#ffc93c'); mid.addColorStop(1, '#ffb02e');
    plume(0.62, mid, null);
    /* 4) 흰노랑 뜨거운 심지 (용암에서 코어로 솟는 줄기) */
    plume(0.30, '#fff2b0', null);
    /* 5) 용암 표면 분출 물결 + 기둥을 타고 오르는 불티 */
    g.strokeStyle = 'rgba(255,214,110,0.85)';
    g.lineWidth = 3; g.beginPath(); g.ellipse(x, yLava - 1, 26 + 8 * Math.sin(t * 13 + s), 6, 0, 0, 6.283); g.stroke();
    for (var p = 0; p < 6; p++) {
      var ph = ((t * 1.9 + p * 0.17 + s * 0.23) % 1);
      var py = yLava - ph * h;
      var px = x + Math.sin(t * 9.0 + p * 1.9 + s + ph * 5.0) * (baseW * 0.62);
      g.fillStyle = 'rgba(255,' + (225 - p * 10) + ',120,' + (0.9 * (1 - ph * 0.7)).toFixed(2) + ')';
      g.beginPath(); g.arc(px, py, 1.6 + 1.4 * (1 - ph), 0, 6.283); g.fill();
    }
    g.restore();
  }

  function drawGeysers(lv, t, c) {
    var gs = lv.geysers || [];
    if (!gs.length) return;
    var g = ctx, tm = world ? world.time : t;
    for (var i = 0; i < gs.length; i++) {
      var ge = gs[i];
      if (ge.x < c.x - 140 || ge.x > c.x + view.w + 140) continue;
      var fs = MJ.fireballStateAt(ge, tm);
      if (fs.phase === 'warn') {
        var k = fs.k;
        var glow = g.createRadialGradient(ge.x, ge.y, 3, ge.x, ge.y, 46 + 28 * k);
        glow.addColorStop(0, 'rgba(255,214,110,' + (0.75 * k).toFixed(2) + ')');
        glow.addColorStop(0.5, 'rgba(255,110,40,' + (0.4 * k).toFixed(2) + ')');
        glow.addColorStop(1, 'rgba(255,80,30,0)');
        g.fillStyle = glow; g.beginPath(); g.arc(ge.x, ge.y, 70, 0, 6.283); g.fill();
        for (var b = 0; b < 5; b++) {
          var bu = (tm * 2.6 + b * 0.37 + ge.id) % 1;
          var bx = ge.x + Math.sin(b * 2.3 + ge.id) * 20 * (0.5 + bu * 0.5);
          var by = ge.y - 2 - bu * (18 + 26 * k);
          g.fillStyle = 'rgba(255,206,110,' + (0.85 * (1 - bu)).toFixed(2) + ')';
          g.strokeStyle = 'rgba(190,54,16,' + (0.7 * (1 - bu)).toFixed(2) + ')'; g.lineWidth = 1.6;
          g.beginPath(); g.arc(bx, by, 2 + bu * 5.5, 0, 6.283); g.fill(); g.stroke();
        }
      } else if (fs.phase === 'fly') {
        if (ge.twinColumn) drawFireColumn(g, ge.x, fs.y, ge.y, tm, fs.vy, ge.id);   // v50: 중앙 간헐천 — 용암 표면에서 불덩이까지 이어지는 화염 기둥
        drawFireball(g, ge.x, fs.y, tm, fs.vy, ge.id);
        if (fs.k > 0.55) {
          g.strokeStyle = 'rgba(255,190,90,' + (0.5 * (1 - (fs.k - 0.55) / 0.45)).toFixed(2) + ')';
          g.lineWidth = 3; g.beginPath(); g.ellipse(ge.x, ge.y + 1, 22, 5, 0, 0, 6.283); g.stroke();
        }
      }
    }
  }

  function rockGroundY(lv, r) {
    var best = null;
    var plats = lv.platforms || [];
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (p.crumble && p.crumble.s === 'gone') continue;
      if (r.x + r.w * 0.42 < p.baseX || r.x - r.w * 0.42 > p.baseX + p.w) continue;
      if (p.baseY > r.y + 10 && (best == null || p.baseY < best)) best = p.baseY;
    }
    var pools = lv.pools || [];
    for (var k = 0; k < pools.length; k++) {
      var pl = pools[k];
      if (r.x < pl.x || r.x > pl.x + pl.w) continue;
      if (pl.y > r.y + 10 && (best == null || pl.y < best)) best = pl.y;
    }
    var dm = lv.deathY || CFG.DEATH_Y;
    if (best == null || best > dm + 40) best = Math.min(dm + 40, r.y + 420);
    return best;
  }

  function drawRock(g, r, t) {
    if (r.st === 'gone') return;
    var now = world ? world.time : t;
    var cx = r.x, cy = r.y, hw = r.w * 0.5, hh = r.h * 0.5;
    if (r.st === 'idle') {
      cy += Math.sin(now * 1.7 + r.id * 1.3) * 4;
    } else if (r.st === 'wobble') {
      var k = clamp((now - r.wobbleAt) / Math.max(0.1, r.wobbleDur), 0, 1);
      cx += Math.sin(now * 58 + r.id) * (1.8 + 4.6 * k);
      cy += Math.abs(Math.sin(now * 43 + r.id * 0.7)) * (0.9 + 2.0 * k);
      // 떨어질 자리 그림자·먼지 전조
      var gy = rockGroundY(curLevel(), r);
      g.save();
      g.globalAlpha = 0.16 + 0.34 * k;
      g.fillStyle = '#1a1014';
      // v24: 커진 바위에 맞춰 그림자 폭·높이도 확대 (hw=29 → 22~35px)
      g.beginPath(); g.ellipse(r.x, gy, hw * (0.78 + 0.42 * k), 6.5 + 3 * k, 0, 0, 6.283); g.fill();
      g.globalAlpha = 0.10 + 0.20 * k;
      g.fillStyle = '#3a2a1e';
      g.beginPath();
      g.moveTo(r.x - hw * 0.9, gy); g.lineTo(r.x + hw * 0.9, gy);
      g.lineTo(r.x + hw * 0.55, r.y + hh); g.lineTo(r.x - hw * 0.55, r.y + hh);
      g.closePath(); g.fill();
      g.restore();
      g.fillStyle = 'rgba(160,150,140,' + (0.55 + 0.35 * k).toFixed(2) + ')';
      for (var di = 0; di < 4; di++) {
        var dx = r.x - hw * 0.5 + ((r.id * 37 + di * 53) % Math.max(1, r.w));
        var dy = r.y + hh + 4 + ((now * (70 + 60 * k) + di * 17) % 22);
        g.fillRect(dx, dy, 2.6 + (1 - k) * 1.4, 2.6 + (1 - k) * 1.4);
      }
    } else if (r.st === 'fall') {
      g.strokeStyle = 'rgba(255,255,255,0.34)'; g.lineWidth = 2.4; g.lineCap = 'round';
      for (var si = 0; si < 3; si++) {
        var sx = cx - hw * 0.6 + si * hw * 0.6;
        g.beginPath(); g.moveTo(sx, cy - hh - 10); g.lineTo(sx, cy - hh - 34 - si * 8); g.stroke();
      }
    }
    g.save();
    g.translate(cx, cy);
    if (r.st === 'fall') g.rotate(Math.sin(now * 30 + r.id) * 0.1);
    g.fillStyle = 'rgba(30,20,14,0.22)';
    g.beginPath(); g.ellipse(0, hh * 0.8, hw * 0.9, 4.5, 0, 0, 6.283); g.fill();
    // 각진 회색 바위 (불규칙 7각형)
    var pts = [], n = 7, jit = [0.06, 0.16, 0.05, 0.18, 0.08, 0.2, 0.1];
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / n;
      var rr = 1 - jit[i % jit.length] * (0.6 + 0.4 * hash(r.id * 3.1 + i));
      pts.push([Math.cos(a) * hw * 0.95 * rr, Math.sin(a) * hh * 1.05 * rr]);
    }
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j < n; j++) g.lineTo(pts[j][0], pts[j][1]);
    g.closePath();
    var rg = gradLinearCached(g, 'rock|' + Math.round(hw * 10) + '|' + Math.round(hh * 10), -hw, -hh, hw, hh, 0, '#c9c3bb', 0.45, '#99938c', 1, '#625c58');   // v83 캐시(로컬 좌표)
    g.fillStyle = rg; g.fill();
    g.lineWidth = 2.8; g.lineJoin = 'round'; g.strokeStyle = '#322c2a'; g.stroke();
    g.fillStyle = 'rgba(255,252,240,0.4)';
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0] * 0.7, pts[1][1] * 0.7); g.lineTo(pts[6][0] * 0.7, pts[6][1] * 0.7); g.closePath(); g.fill();
    g.fillStyle = 'rgba(30,24,20,0.25)';
    g.beginPath(); g.moveTo(pts[3][0] * 0.85, pts[3][1] * 0.85); g.lineTo(pts[4][0], pts[4][1]); g.lineTo(pts[5][0], pts[5][1]); g.closePath(); g.fill();
    // 금\은 흔들리수록 벌어지고 낙하 중엔 깊다
    var crackK = r.st === 'wobble' ? clamp((now - r.wobbleAt) / Math.max(0.1, r.wobbleDur), 0, 1) : (r.st === 'fall' ? 1 : 0.35);
    if (crackK > 0.05) {
      g.strokeStyle = 'rgba(40,30,26,' + (0.55 + 0.4 * crackK).toFixed(2) + ')'; g.lineWidth = 1.4 + crackK * 1.6; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-hw * 0.35, -hh * 0.55); g.lineTo(-hw * 0.05, -hh * 0.05); g.lineTo(-hw * 0.25, hh * 0.28); g.lineTo(hw * 0.08, hh * 0.62);
      g.moveTo(hw * 0.05, -hh * 0.6); g.lineTo(hw * 0.22, -hh * 0.1); g.lineTo(hw * 0.4, hh * 0.2);
      g.stroke();
      if (crackK > 0.6) {
        g.strokeStyle = 'rgba(255,220,160,' + (0.5 * crackK).toFixed(2) + ')'; g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(-hw * 0.05, -hh * 0.05); g.lineTo(-hw * 0.25, hh * 0.28); g.stroke();
      }
    }
    // 이끼 점
    g.fillStyle = 'rgba(120,150,90,0.55)';
    g.beginPath(); g.ellipse(-hw * 0.25, -hh * 0.55, 5.5, 3, -0.4, 0, 6.283); g.fill();
    g.restore();
  }

  /* v41: 낙석 예고 부스러기 — 흔들리는 동안 돌 밑에서 먼지·돌가루가 똑똑 떨어져 위험을 예고한다.
   *      낙하 중에도 돌 아래로 잔가루가 흩날리고, 떨어진 뒤(gone)에는 아무것도 뿌리지 않는다. */
  function emitRockDebris(r, now) {
    if (r.st !== 'wobble' && r.st !== 'fall') {
      r._dustAcc = 0; r._emT = null;
      return;
    }
    if (r._emT == null) r._emT = now;
    var dt = now - r._emT; r._emT = now;
    if (dt <= 0 || dt > 0.25) return;
    if (r.st === 'wobble') {
      var k = clamp((now - r.wobbleAt) / Math.max(0.1, r.wobbleDur), 0, 1);
      r._dustAcc = (r._dustAcc || 0) + dt * (16 + 26 * k) * VFX_BOOST;       // 흔들림이 깊어질수록 더 쏟아진다
      while (r._dustAcc >= 1) {
        r._dustAcc -= 1;
        var px = r.x + (Math.random() - 0.5) * r.w * 0.72;
        var py = r.y + r.h * 0.40 + Math.random() * 5;
        spawnParticle(px, py, (Math.random() - 0.5) * 30, 26 + Math.random() * 62, 0.62 + Math.random() * 0.42,
          Math.random() < 0.5 ? '#b9b1a4' : '#8b837a', 1.8 + Math.random() * 2.4, 540, Math.random() < 0.62 ? 'circle' : 'rect');
      }
    } else {
      r._dustAcc = (r._dustAcc || 0) + dt * 24 * VFX_BOOST;
      while (r._dustAcc >= 1) {
        r._dustAcc -= 1;
        spawnParticle(r.x + (Math.random() - 0.5) * r.w * 0.8, r.y + r.h * 0.34 + Math.random() * 6, (Math.random() - 0.5) * 36, -26 + Math.random() * 36, 0.28 + Math.random() * 0.22,
          '#c7c0b4', 1.5 + Math.random() * 1.6, 360, 'circle');
      }
    }
  }
  function drawRocks(lv, t, c) {
    var rs = lv.rocks || [];
    if (!rs.length) return;
    var g = ctx, nowR = world ? world.time : t;
    for (var i = 0; i < rs.length; i++) {
      var r = rs[i];
      if (r.x < c.x - 160 || r.x > c.x + view.w + 160) continue;
      emitRockDebris(r, nowR);
      drawRock(g, r, t);
    }
  }

  /* ======================================================================
   *  v26: 움직이는 방해물 3종 렌더링 — 지상 패트롤(가시 밤송이) · 물속 헤엄(가시 둥둥이) · 공중 부유(도깨비불 램프)
   *   오리지널 카툰 스타일 · 피격 판정은 각 방해물의 밝은 본체(반경 PATROL_R/SWIMMER_R/FLOATER_R)와 일치한다.
   * ==================================================================== */
  function drawPatrol(g, h, t) {
    var ps = MJ.patrolPosAt(h, t);
    var r = h.r || CFG.PATROL_R;
    var cx = ps.x, cy = h.y - r - Math.abs(Math.sin(t * 7.2 + h.id * 1.7)) * 2.2;
    var dir = ps.dir || 1;
    g.save();
    // 발판 위 그림자
    g.fillStyle = 'rgba(20,14,24,0.28)';
    g.beginPath(); g.ellipse(ps.x, h.y + 1, r * 1.1, 4.8, 0, 0, 6.283); g.fill();
    g.translate(cx, cy);
    // 발밑 작은 발 2개
    g.fillStyle = '#4a2413';
    g.beginPath(); g.ellipse(-r * 0.42, r * 0.95, r * 0.34, r * 0.2, 0, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(r * 0.42, r * 0.95, r * 0.34, r * 0.2, 0, 0, 6.283); g.fill();
    // 뾰족 가시 5개(밤송이)
    g.lineWidth = 2.4; g.strokeStyle = '#34170a'; g.lineJoin = 'round';
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI + i * (Math.PI / 4);
      var bx = Math.cos(a) * r * 0.86, by = Math.sin(a) * r * 0.86;
      var tx = Math.cos(a) * r * 1.72, ty = Math.sin(a) * r * 1.72;
      var px = -Math.sin(a) * r * 0.34, py = Math.cos(a) * r * 0.34;
      g.beginPath();
      g.moveTo(bx + px, by + py); g.lineTo(tx, ty); g.lineTo(bx - px, by - py); g.closePath();
      g.fillStyle = i % 2 ? '#a24c22' : '#8a3a18'; g.fill(); g.stroke();
    }
    // 몸통 — 둥근 갈색 밤송이
    var bg = gradRadialCached(g, 'patrol|' + Math.round(r * 10), -r * 0.3, -r * 0.35, 1, 0, 0, r * 1.15, 0, '#d98a4e', 0.55, '#a9542a', 1, '#6e3018');   // v83 캐시(로컬 좌표)
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
    g.lineWidth = 2.6; g.strokeStyle = '#34170a'; g.stroke();
    // 얼굴 — 앙칼진 눈썹 + 반짝이는 눈
    var edx = dir * r * 0.14;
    g.fillStyle = '#fff8ec';
    g.beginPath(); g.ellipse(-r * 0.34 + edx, -r * 0.08, r * 0.26, r * 0.30, 0, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(r * 0.34 + edx, -r * 0.08, r * 0.26, r * 0.30, 0, 0, 6.283); g.fill();
    g.fillStyle = '#1c1108';
    g.beginPath(); g.arc(-r * 0.28 + edx, -r * 0.05, r * 0.13, 0, 6.283); g.fill();
    g.beginPath(); g.arc(r * 0.28 + edx, -r * 0.05, r * 0.13, 0, 6.283); g.fill();
    g.lineWidth = 2.0; g.strokeStyle = '#34170a'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-r * 0.56 + edx, -r * 0.44); g.lineTo(-r * 0.16 + edx, -r * 0.3); g.stroke();
    g.beginPath(); g.moveTo(r * 0.56 + edx, -r * 0.44); g.lineTo(r * 0.16 + edx, -r * 0.3); g.stroke();
    g.fillStyle = '#3a1208';
    g.beginPath(); g.ellipse(edx, r * 0.46, r * 0.2, r * 0.12, 0, 0, 6.283); g.fill();
    g.restore();
  }

  /* v60 (#28266): 🐡 뾰로통 가시복어 스프라이트 — drawSwimmer 도형(원+삼각 지느러미) → 160×124 PNG 렌더
   *   · 실측 앵커: 몸통 원 중심 (91.5, 62.0) → norm (0.5719, 0.4996) · body_radius_px 60.5
   *   · r(= CFG.SWIMMER_R 13) 기준 dh = r * 2.65 (dw = dh * 160/124) → 둥근 몸통이 피격 반경 r 에 자연스럽게 맞는다
   *   · dir < 0 → 좌우 반전(g.scale(-1,1)) 후 앵커가 (sp.x, sp.y) 에 정확히 오도록 (-0.5719*dw, -0.4996*dh) 에 그린다
   *   · 살짝 위아래 까딱(bob) + 미세 회전(wobble) + 수면 물결 고리 · 이미지 로드 전/실패 시 기존 도형 폴백 */
  var SWIMMER_IMG_SRC = 'assets/ui/swimmer_puffer.png?v=20270102v83';
  var SWIMMER_IMG = null, SWIMMER_IMG_OK = false;
  var SWIMMER_PUF = { ax: 0.5719, ay: 0.4996, aspect: 160 / 124, dhK: 2.65 };
  function loadSwimmerImage() {
    var im = new Image();
    im.onload = function () { SWIMMER_IMG = im; SWIMMER_IMG_OK = true; };
    im.onerror = function () { SWIMMER_IMG_OK = false; };
    im.src = SWIMMER_IMG_SRC;
    SWIMMER_IMG = im;
  }
  function drawSwimmer(g, s, t) {
    var sp = MJ.swimmerPosAt(s, t);
    var r = s.r || CFG.SWIMMER_R;
    var dir = sp.dir || 1;
    g.save();
    // 수면 물결 고리(물속 헤엄 — 물 자체는 무사망)
    g.strokeStyle = 'rgba(230,250,255,0.85)'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.ellipse(sp.x, s.y - 3, r * 1.55, r * 0.44, 0, 0, 6.283); g.stroke();
    g.strokeStyle = 'rgba(120,200,240,0.55)'; g.lineWidth = 2.0;
    g.beginPath(); g.ellipse(sp.x - dir * r * 1.2, s.y - 2, r * 0.6, r * 0.2, 0, 0, 6.283); g.stroke();
    g.translate(sp.x, sp.y);
    /* 살짝 위아래 까딱(bob) + 미세 회전(wobble) */
    var phB = (s.bob || 0) + s.id * 0.7;
    var bob = Math.sin(t * 3.4 + phB) * r * 0.10;
    var wob = Math.sin(t * 5.2 + phB * 1.3) * 0.075;
    if (dir < 0) g.scale(-1, 1);
    g.translate(0, bob);
    g.rotate(wob);
    var img = SWIMMER_IMG;
    if (SWIMMER_IMG_OK && img && img.complete && img.naturalWidth > 0) {
      var dh = r * SWIMMER_PUF.dhK, dw = dh * SWIMMER_PUF.aspect;
      g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {}
      g.drawImage(img, -SWIMMER_PUF.ax * dw, -SWIMMER_PUF.ay * dh, dw, dh);
      g.restore();
      return;
    }
    /* ── 폴백(이미지 로드 전·실패): 기존 도형 가시 물고기 간소화 ── */
    var wag = Math.sin(t * 9 + s.id * 1.3) * 0.45;
    g.save(); g.translate(-r * 0.95, 0); g.rotate(wag);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.95, -r * 0.62); g.lineTo(-r * 0.72, 0); g.lineTo(-r * 0.95, r * 0.62); g.closePath();
    g.fillStyle = '#ff8a5c'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = '#4a1c10'; g.lineJoin = 'round'; g.stroke();
    g.restore();
    for (var i = 0; i < 3; i++) {
      var bx = -r * 0.45 + i * r * 0.42;
      g.beginPath(); g.moveTo(bx - r * 0.2, -r * 0.72); g.lineTo(bx + r * 0.04, -r * 1.35 - i * 2); g.lineTo(bx + r * 0.24, -r * 0.72); g.closePath();
      g.fillStyle = '#ffb347'; g.fill(); g.lineWidth = 2.0; g.strokeStyle = '#4a1c10'; g.stroke();
    }
    var bg = g.createRadialGradient(-r * 0.3, -r * 0.35, 1, 0, 0, r * 1.15);
    bg.addColorStop(0, '#ffd27a'); bg.addColorStop(0.55, '#ff8f4a'); bg.addColorStop(1, '#d0522a');
    g.fillStyle = bg; g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
    g.lineWidth = 2.6; g.strokeStyle = '#4a1c10'; g.stroke();
    g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(r * 0.36, -r * 0.12, r * 0.3, 0, 6.283); g.fill();
    g.fillStyle = '#1c1108'; g.beginPath(); g.arc(r * 0.42, -r * 0.1, r * 0.14, 0, 6.283); g.fill();
    g.restore();
  }

  function drawFloater(g, f, t) {
    var fp = MJ.floaterPosAt(f, t);
    var r = f.r || CFG.FLOATER_R;
    var x = fp.x, y = fp.y;
    var puls = 0.5 + 0.5 * Math.sin(t * 3.1 + f.id * 1.9);
    g.save();
    // 바깥 글로우(판정 제외 — 시각 연출)
    var glowR = r * 3.4 + puls * 5;
    var gl = g.createRadialGradient(x, y, 1, x, y, glowR);
    gl.addColorStop(0, 'rgba(190,245,255,0.68)');
    gl.addColorStop(0.35, 'rgba(130,200,255,0.38)');
    gl.addColorStop(0.7, 'rgba(150,130,255,0.16)');
    gl.addColorStop(1, 'rgba(140,120,255,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y, glowR, 0, 6.283); g.fill();
    // 아래로 흐르는 유령불 꼬리
    g.beginPath();
    g.moveTo(x - r * 0.72, y + r * 0.3);
    g.quadraticCurveTo(x - r * 0.5 + Math.sin(t * 4 + f.id) * 3, y + r * 1.5, x + Math.sin(t * 5 + f.id) * 4, y + r * 2.15);
    g.quadraticCurveTo(x + r * 0.5 + Math.sin(t * 4 + f.id) * 3, y + r * 1.35, x + r * 0.72, y + r * 0.3);
    g.closePath();
    g.fillStyle = 'rgba(150,225,255,0.72)'; g.fill();
    // 밝은 본체 — 피격 판정 원(r)과 같은 크기의 둥근 도깨비불 램프
    var bg = g.createRadialGradient(x - r * 0.25, y - r * 0.3, 1, x, y, r * 1.05);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#d7f6ff'); bg.addColorStop(1, '#8ad4ff');
    g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    g.lineWidth = 2.2; g.strokeStyle = '#35648f'; g.stroke();
    // 작은 유령 얼굴
    g.fillStyle = '#1c3348';
    g.beginPath(); g.ellipse(x - r * 0.34, y - r * 0.06, r * 0.14, r * 0.2, 0, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(x + r * 0.34, y - r * 0.06, r * 0.14, r * 0.2, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,150,190,0.55)';
    g.beginPath(); g.arc(x - r * 0.56, y + r * 0.26, r * 0.13, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + r * 0.56, y + r * 0.26, r * 0.13, 0, 6.283); g.fill();
    g.fillStyle = '#1c3348'; g.beginPath(); g.ellipse(x, y + r * 0.3, r * 0.12, r * 0.14, 0, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.4, r * 0.14, 0, 6.283); g.fill();
    g.restore();
  }

  function drawHazardsV26(lv, t, c) {
    var g = ctx;
    var tm = world ? world.time : t;   // 피격 판정과 같은 world.time 기준(결정적 · 온라인 동일)
    var swimmers = lv.swimmers || [];
    for (var i = 0; i < swimmers.length; i++) {
      var s = swimmers[i];
      if (s.x1 < c.x - 80 || s.x0 > c.x + view.w + 80) continue;
      drawSwimmer(g, s, tm);
    }
    var patrols = lv.patrols || [];
    for (var j = 0; j < patrols.length; j++) {
      var h = patrols[j];
      if (h.x1 < c.x - 80 || h.x0 > c.x + view.w + 80) continue;
      drawPatrol(g, h, tm);
    }
    var floaters = lv.floaters || [];
    for (var k = 0; k < floaters.length; k++) {
      var f = floaters[k];
      if (f.x + f.ax < c.x - 90 || f.x - f.ax > c.x + view.w + 90) continue;
      drawFloater(g, f, tm);
    }
  }

  function drawStartSign(x, y) {
    var g = ctx;
    var pg = gradLinearCached(g, 'startPost|' + Math.round(x), x - 6, 0, x + 6, 0, 0, '#d59a5c', 0.5, '#b5773d', 1, '#8a5226');   // v83 캐시
    roundRectPath(g, x - 5, y - 62, 10, 62, 4); g.fillStyle = pg; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = '#4a2a12'; g.stroke();
    g.fillStyle = 'rgba(60,30,10,0.25)'; roundRectPath(g, x - 45, y - 94, 92, 40, 10); g.fill();
    var bg = gradLinearCached(g, 'startSign|' + Math.round(y * 10), 0, y - 100, 0, y - 58, 0, '#ffe3a3', 1, '#e6b061');   // v83 캐시
    roundRectPath(g, x - 46, y - 98, 92, 40, 11); g.fillStyle = bg; g.fill();
    g.lineWidth = 2.8; g.strokeStyle = '#4a2a12'; g.stroke();
    g.fillStyle = 'rgba(255,248,220,0.65)'; roundRectPath(g, x - 40, y - 94, 80, 5.5, 2.7); g.fill();
    g.fillStyle = '#5a3410'; g.font = '400 19px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('START', x, y - 76);
    drawLeaf(g, x + 42, y - 100, 8, 0.7, '#ff9d3e', null);
    drawLeaf(g, x - 42, y - 62, 6.5, -0.6, '#ffc94f', null);
  }

  /* v13: 체크포인트는 설정(도달 판정·부활 위치 저장)은 그대로 두되 화면에 깃발/표지판을 그리지 않는다.
   *  (기존 drawFlag 깃발 그래픽 제거 — "체크포인트는 그대로 설정하되 굳이 보이게는 안했으면 좋겠어") */

  function drawGoal(t) {
    var g = ctx;
    var gx = curLevel().goal.x, gy = curLevel().goal.y;
    [gx - 78, gx + 66].forEach(function (px) {
      var pg = g.createLinearGradient(px - 10, 0, px + 10, 0);
      pg.addColorStop(0, '#d59a5c'); pg.addColorStop(0.5, '#b5773d'); pg.addColorStop(1, '#8a5226');
      roundRectPath(g, px - 9, gy - 164, 18, 164, 6); g.fillStyle = pg; g.fill();
      g.lineWidth = 2.8; g.strokeStyle = '#4a2a12'; g.stroke();
    });
    var bg = g.createLinearGradient(0, gy - 186, 0, gy - 160);
    bg.addColorStop(0, '#f0bf7c'); bg.addColorStop(1, '#a86f38');
    roundRectPath(g, gx - 98, gy - 186, 196, 26, 12); g.fillStyle = bg; g.fill();
    g.lineWidth = 2.8; g.strokeStyle = '#4a2a12'; g.stroke();
    g.fillStyle = 'rgba(255,240,200,0.6)'; roundRectPath(g, gx - 90, gy - 182, 180, 5, 2.5); g.fill();
    g.fillStyle = 'rgba(60,30,10,0.25)'; roundRectPath(g, gx - 62, gy - 162, 128, 52, 15); g.fill();
    var sg = g.createLinearGradient(0, gy - 168, 0, gy - 118);
    sg.addColorStop(0, '#fff39a'); sg.addColorStop(0.5, '#ffd543'); sg.addColorStop(1, '#f5a623');
    roundRectPath(g, gx - 64, gy - 168, 128, 50, 15); g.fillStyle = sg; g.fill();
    g.lineWidth = 2.8; g.strokeStyle = '#4a2a12'; g.stroke();
    g.fillStyle = '#5a3600'; g.font = '400 27px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('골인', gx, gy - 141);
    for (var i = 0; i < 6; i++) {
      var a = t * 1.5 + i * 1.047;
      var sx = gx + Math.cos(a) * 96, sy = gy - 110 + Math.sin(a * 2.2) * 40;
      var sz = 4.5 + Math.sin(a * 3) * 2.2;
      g.fillStyle = 'rgba(255,246,180,' + (0.55 + 0.35 * Math.sin(a * 2)).toFixed(2) + ')';
      starPath(g, sx, sy, sz, 4, sz * 0.42); g.fill();
    }
  }

  /* 바나나: 부드러운 벡터 초승달 (은은한 뒤광 + 반짝임) */
  function drawBananaShape(g, x, y, s, rot) {
    g.save();
    g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath();
    g.moveTo(-15, -3.5);
    g.bezierCurveTo(-13, 8.5, -2, 13.5, 13.5, 9.5);
    g.bezierCurveTo(16.5, 8.7, 17, 5.5, 14.5, 4.5);
    g.bezierCurveTo(2, 8.5, -7.5, 5.5, -10.6, -5.5);
    g.bezierCurveTo(-11.6, -7.2, -14.8, -6.4, -15, -3.5);
    g.closePath();
    var gr = gradLinearCached(g, 'bananaShape', 0, -7, 0, 12, 0, '#fff5b0', 0.42, '#ffd83f', 1, '#f0a51c');   // v83 캐시(로컬 좌표)
    g.fillStyle = gr; g.fill();
    g.lineWidth = 2.3; g.strokeStyle = '#5b3a0c'; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-9.5, 0.5); g.quadraticCurveTo(-4, 7.5, 5.5, 8.2);
    g.lineWidth = 2.0; g.strokeStyle = 'rgba(255,252,224,0.8)'; g.lineCap = 'round'; g.stroke();
    g.fillStyle = '#7a4a16';
    g.beginPath(); g.ellipse(-13.2, -4.6, 2.1, 1.6, 0.5, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(14.8, 7.0, 2.0, 1.5, -0.4, 0, 6.283); g.fill();
    g.restore();
  }

  /* v69 (#29570 #4 · #29625): 인게임 바나나 시안 B(통통 꿀빛 골드) — assets/ui/banana_B.png 스프라이트.
     로드 전/실패 시 기존 벡터 drawBananaShape 로 폴백. 크기: 일반 30px · 황금 40px(×1.33 · 금빛 후광·궤도 반짝임 유지). 물리 판정 반경(engine.js) 무변경. */
  var BANANA_SPRITE_SRC = 'assets/ui/banana_B.png?v=' + MJ62_VER;
  var BANANA_SPRITE = null, BANANA_SPRITE_OK = false;
  var BANANA_SPRITE_SIZE = 30, BANANA_SPRITE_GOLDEN_SIZE = 40, BANANA_SPRITE_ROT = 0.78;
  function loadBananaSprite() {
    var im = new Image();
    im.onload = function () { BANANA_SPRITE = im; BANANA_SPRITE_OK = true; };
    im.onerror = function () { BANANA_SPRITE_OK = false; };
    im.src = BANANA_SPRITE_SRC;
    BANANA_SPRITE = im;
  }
  function bananaSpriteReady() { return !!(BANANA_SPRITE_OK && BANANA_SPRITE && BANANA_SPRITE.complete && BANANA_SPRITE.naturalWidth > 0); }
  function drawBananaSprite(g, x, y, size, rot) {
    if (!bananaSpriteReady()) return false;
    g.save();
    g.translate(x, y); g.rotate(rot);
    g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {}
    g.drawImage(BANANA_SPRITE, -size * 0.5, -size * 0.5, size, size);
    g.restore();
    return true;
  }

  function drawBanana(x, y, t, id, golden) {
    var g = ctx;
    var bob = Math.sin(t * 3 + id * 0.9) * 3;
    var rot = -0.35 + Math.sin(t * 2 + id) * 0.18;
    if (golden) {
      /* v31: ✨ 황금 바나나 — 회전하는 금빛 후광 고리 + 궤도 반짝임 6개 + 1.42배 크기 */
      var ggr = g.createRadialGradient(x, y + bob, 2, x, y + bob, 40);
      ggr.addColorStop(0, 'rgba(255,238,150,0.66)'); ggr.addColorStop(0.55, 'rgba(255,196,64,0.3)'); ggr.addColorStop(1, 'rgba(255,180,40,0)');
      g.fillStyle = ggr; g.beginPath(); g.arc(x, y + bob, 40, 0, 6.283); g.fill();
      g.save(); g.translate(x, y + bob); g.rotate(t * 1.6);
      g.strokeStyle = 'rgba(255,238,150,0.9)'; g.lineWidth = 2.2;
      g.beginPath(); g.ellipse(0, 0, 25, 17, 0, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(255,214,92,0.55)'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(0, 0, 29, 20, 0, 0, 6.283); g.stroke();
      g.restore();
      for (var gk = 0; gk < 6; gk++) {
        var gang = t * 1.6 + gk * 1.0472;
        var gsx = x + Math.cos(gang) * 25, gsy = y + bob + Math.sin(gang) * 17;
        var gtw = 0.55 + 0.45 * Math.sin(t * 5 + gk * 1.7);
        g.fillStyle = 'rgba(255,248,190,' + (0.45 + 0.5 * gtw).toFixed(2) + ')';
        starPath(g, gsx, gsy, 3.6 + gtw * 2.2, 4, 1.3); g.fill();
      }
      if (!drawBananaSprite(g, x, y + bob, BANANA_SPRITE_GOLDEN_SIZE, rot + BANANA_SPRITE_ROT)) drawBananaShape(g, x, y + bob, 1.42, rot);
      g.fillStyle = 'rgba(255,255,235,0.95)';
      starPath(g, x + 15, y - 18 + bob, 5.5, 4, 2); g.fill();
      return;
    }
    var gl = g.createRadialGradient(x, y + bob, 2, x, y + bob, 26);
    gl.addColorStop(0, 'rgba(255,240,150,0.34)'); gl.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(x, y + bob, 26, 0, 6.283); g.fill();
    if (!drawBananaSprite(g, x, y + bob, BANANA_SPRITE_SIZE, rot + BANANA_SPRITE_ROT)) drawBananaShape(g, x, y + bob, 1.05, rot);
    var tw = Math.sin(t * 4 + id * 1.7);
    if (tw > 0.35) {
      g.fillStyle = 'rgba(255,252,220,' + (0.55 + tw * 0.4).toFixed(2) + ')';
      starPath(g, x + 12, y - 12 + bob, 3.2 + tw * 1.8, 4, 1.2); g.fill();
    }
  }

  /* ======================================================================
   *  렌더링 — 고무줄 밧줄
   * ==================================================================== */
  function ropeHand(m, other) {
    var d = other && other.x >= m.x ? 1 : -1;
    // v12: 카툰 일러스트 스프라이트의 양손 위치(IMG_HAND_L/R 비율)에 맞춰 밧줄을 연결한다.
    //  - 상대가 오른쪽(d>0)이면 화면 오른쪽 손, 왼쪽이면 화면 왼쪽 손에 매듭이 놓인다.
    //  - 매달림에서도 손에 줄을 쥔 모습이 자연스럽고, drawMonkey가 같은 손을 피벗으로 흔들린다.
    var h = imgHandLocal(d);
    var lift = m.hanging ? 0 : (m.propelling ? 1.5 : 0);
    return { x: m.x + h.x, y: m.y + h.y - lift };
  }

  function drawRope(t) {
    var g = ctx;
    var a = world.monkeys[0], b = world.monkeys[1];
    var pa = ropeHand(a, b), pb = ropeHand(b, a);
    var dx = pb.x - pa.x, dy = pb.y - pa.y;
    var d = Math.hypot(dx, dy) || 1;
    var anyHang = a.hanging || b.hanging;
    /* v36: 한 명이 물속 매달림(구해줘)이면 줄은 축 늘어진(limp) 상태 — 텐션 없이 아래로 처진다 */
    var waterTrap = (a.hanging && a.inWater) || (b.hanging && b.inWater);
    var rest = anyHang ? CFG.HANG_REST : CFG.ROPE_REST;
    var stretch = waterTrap ? 0 : Math.max(0, d - rest);
    var ratio = stretch / rest;
    // v7: 시각 텐션 0..1 — 엔진의 tension(오렌지빛 시작 0.10 → 최대 0.65 비율)을 그대로 시각화
    var tautT;
    if (waterTrap) tautT = 0;
    else if (anyHang) tautT = clamp(ratio / 0.7, 0, 1);
    else if (world.rope && typeof world.rope.tension === 'number') tautT = world.rope.tension;
    else tautT = clamp((ratio - CFG.ROPE_VIS_START) / (CFG.ROPE_TAUT_FULL - CFG.ROPE_VIS_START), 0, 1);

    var strained = stretch > 0;
    var nx = -dy / d, ny = dx / d;
    var mx, my;
    if (waterTrap) {
      /* v36: 축 늘어진 줄 — 두 손 사이를 잇는 곡선이 아래로 깊게 처지고 잔잔히 흔들린다 */
      var wsag = Math.min(86, d * 0.42 + 12);
      mx = (pa.x + pb.x) / 2 + Math.sin(t * 2.2) * 4;
      my = (pa.y + pb.y) / 2 + wsag + Math.sin(t * 2.7) * 3;
    } else if (!strained) {
      // 평소: 줄이 자연스럽게 U자로 처지고 천천히 출렁인다
      var sag = Math.min(20, (rest - d) * 0.14 + 5);   // v9: 처짐이 발판 아래로 파고들지 않게 부드럽게 제한
      mx = (pa.x + pb.x) / 2 + Math.sin(t * 2.1) * 3;
      my = (pa.y + pb.y) / 2 + sag + Math.sin(t * 2.8) * 2;
    } else {
      // 팽팽: 처짐이 빠르게 사라지고 점점 직선으로 당겨지며 텐션 진동이 붙는다
      var droop = Math.max(0, 1 - ratio / 0.12) * 10;
      var vib = Math.sin(t * (32 + tautT * 70)) * tautT * 9;
      mx = (pa.x + pb.x) / 2 + nx * vib;
      my = (pa.y + pb.y) / 2 + ny * vib + droop;
    }

    var cInk = '#3a2414', cMain = '#e8b45e', cDark = '#b0762e', cHi = '#ffe2a8';
    if (anyHang) { cMain = '#ffd056'; cDark = '#d08a2a'; cHi = '#fff0b8'; }
    if (tautT > 0) {
      // 붉은/오렌지빛 텐션: 0→1에 따라 주황 → 빨강으로 조여든다
      var k1 = clamp(tautT * 1.5, 0, 1), k2 = clamp((tautT - 0.5) / 0.5, 0, 1);
      cMain = mixColor(mixColor(cMain, '#ff9d2e', k1), '#ff3f1e', k2);
      cDark = mixColor(mixColor(cDark, '#c85a12', k1), '#a81c08', k2);
      cHi = mixColor(mixColor(cHi, '#ffe08a', k1), '#ffd0b0', k2);
      cInk = mixColor(cInk, '#5c1a08', k1);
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

    /* v47: 🌋 투석기 비행 중에는 줄이 금빛으로 타오른다(양쪽 모두 공중일 때 — 줄 반동 연출) */
    var catRopeGlow = 0;
    if (world && world.level && world.level.catapults && world.level.catapults.length) {
      for (var cgl = 0; cgl < world.level.catapults.length; cgl++) {
        var cgo = world.level.catapults[cgl];
        if (cgo.state === 'firing' || cgo.state === 'yanked') {
          if (!a.onGround && !b.onGround) catRopeGlow = 1;
          else if (cgo.state === 'firing') catRopeGlow = Math.max(catRopeGlow, 0.55);
        }
      }
    }
    if (catRopeGlow > 0) {
      var cgp = 0.72 + 0.28 * Math.sin(t * 18);
      strokePath('rgba(255,206,92,' + (0.42 * catRopeGlow * cgp).toFixed(3) + ')', 18);
      strokePath('rgba(255,246,190,' + (0.36 * catRopeGlow * cgp).toFixed(3) + ')', 9);
      cMain = mixColor(cMain, '#ffe273', 0.85);
      cHi = mixColor(cHi, '#fffbe0', 0.9);
      cInk = mixColor(cInk, '#7a4a08', 0.5);
    }

    /* v31: ✨ 피버 — 5초 동안 고무줄이 금빛으로 발광한다(물리 영향 없음, 순수 연출) */
    var fever = false;
    try { fever = !!(MJ.goldenFeverActive && MJ.goldenFeverActive(world)); } catch (eF) { fever = false; }
    if (fever) {
      var fp = 0.75 + 0.25 * Math.sin(t * 9);
      cMain = mixColor(cMain, '#ffe066', 0.85);
      cDark = mixColor(cDark, '#e09a1c', 0.8);
      cHi = mixColor(cHi, '#fffbe0', 0.9);
      cInk = mixColor(cInk, '#7a4a08', 0.55);
      strokePath('rgba(255,224,96,' + (0.34 * fp).toFixed(3) + ')', anyHang ? 20 : 16);
      strokePath('rgba(255,246,180,' + (0.22 * fp).toFixed(3) + ')', 10);
    }

    // 1) 텐션 빛무리: 팽팽할수록 줄 둘레에 오렌지/붉은 기운이 번진다
    if (tautT > 0.06) {
      var glowA = 0.10 + 0.30 * tautT;
      strokePath(tautT > 0.6 ? 'rgba(255,82,30,' + glowA.toFixed(3) + ')' : 'rgba(255,160,50,' + glowA.toFixed(3) + ')', anyHang ? 15 : 11 + tautT * 5);
    }
    // 2) 본체: 잉크 외곽 → 메인 → 밝은 심
    strokePath(cInk, anyHang ? 8 : 7.4);
    strokePath(cMain, anyHang ? 5.4 : 4.8 + tautT * 0.5);
    strokePath(cMain, 2.6);

    // 3) 꼬인 밧줄 질감 (대각선 이음매) — 팽팽할수록 촘촘하고 밝게 반짝인다
    var N = Math.max(5, Math.round(d / 11));
    var shim = Math.floor(t * 30);
    for (var i = 0; i < N; i++) {
      var u = (i + 0.5) / N;
      var P = bez(u), T = bezT(u);
      var tl = Math.hypot(T.x, T.y) || 1;
      var tx = T.x / tl, ty = T.y / tl;
      var nx2 = -ty, ny2 = tx;
      g.strokeStyle = (tautT > 0.55 && (i + shim) % 3 === 0) ? '#fff6d8' : ((i % 2 === 0) ? cDark : cHi);
      g.lineWidth = 1.6 + tautT * 0.5;
      g.beginPath();
      g.moveTo(P.x - nx2 * 2.3 + tx * 1.6, P.y - ny2 * 2.3 + ty * 1.6);
      g.lineTo(P.x + nx2 * 2.3 - tx * 1.6, P.y + ny2 * 2.3 - ty * 1.6);
      g.stroke();
    }

    // 4) 팽팽할 때 줄 중앙에 '탱-' 하고 퍼지는 부챗살 표시
    if (tautT > 0.42) {
      var mid = bez(0.5);
      g.strokeStyle = tautT > 0.72 ? 'rgba(255,225,190,0.92)' : 'rgba(255,225,160,0.78)';
      g.lineWidth = 2;
      var r1 = 7 + tautT * 6, r2 = r1 + 4 + tautT * 5;
      g.beginPath();
      for (var sgn2 = -1; sgn2 <= 1; sgn2 += 2) {
        g.moveTo(mid.x + nx * r1 * sgn2, mid.y + ny * r1 * sgn2);
        g.lineTo(mid.x + nx * r2 * sgn2, mid.y + ny * r2 * sgn2);
      }
      g.stroke();
    }

    // 5) 손잡이 매듭 (텐션 시 주황 기운)
    [pa, pb].forEach(function (p) {
      if (tautT > 0.25) {
        g.fillStyle = 'rgba(255,120,40,' + (0.22 * tautT).toFixed(3) + ')';
        g.beginPath(); g.arc(p.x, p.y, 8 + tautT * 3, 0, 6.283); g.fill();
      }
      g.fillStyle = cInk; g.beginPath(); g.arc(p.x, p.y, 5, 0, 6.283); g.fill();
      g.fillStyle = cMain; g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.283); g.fill();
    });
  }

  /* ======================================================================
   *  렌더링 — 원숭이 · 배지 · 턴 인디케이터 · "어이!!" 말풍선
   * ==================================================================== */
  /* ======================================================================
   *  v34: 스페셜 커플 스킨 전용 VFX — 성별·테마별 오라 입자 + 점프 궤적
   *   · 인게임 월드(drawMonkey)와 로비 히어로 무대(drawLobbyPreview) 공통 호출.
   *   · 프레임마다 새 객체없이 시간 t 기반 결정적 그리기(가볍다).
   * ==================================================================== */
  var SP_VFX_PAL = {
    dracula:   { trail: ['rgba(200,16,46,0.60)', 'rgba(40,8,18,0)'],   m: { a: '#c8102e', b: '#2a0a12', c: '#ff4d6d' }, f: { a: '#d64a7a', b: '#4a0f22', c: '#ff9ab8' } },
    hanbok:    { trail: ['rgba(255,214,90,0.55)', 'rgba(47,75,143,0)'], m: { a: '#f7d046', b: '#2f4b8f', c: '#7fe0c4' }, f: { a: '#ffb3cc', b: '#d6334f', c: '#fff0f5' } },
    rudolph:   { trail: ['rgba(80,235,175,0.60)', 'rgba(255,215,94,0)'], m: { a: '#41e0a3', b: '#ffd75e', c: '#eafff7' }, f: { a: '#e23a4e', b: '#fff1e0', c: '#41e0a3' } },
    gentleman: { trail: ['rgba(255,214,110,0.55)', 'rgba(61,99,184,0)'], m: { a: '#3d63b8', b: '#f3c84b', c: '#ffe7a8' }, f: { a: '#fff8ee', b: '#f5dca4', c: '#7ce8c4' } },   // v53 (#26871): 여캐 순백 드레스 — 순백 깃털 + 샴페인 골드 + 에메랄드 반짝임
    royal:     { trail: ['rgba(255,225,150,0.60)', 'rgba(40,80,190,0)'], m: { a: '#c2202e', b: '#e9f2ff', c: '#4f8cff' }, f: { a: '#2748a8', b: '#dbe9ff', c: '#7fb4ff' } },
    astro_sp:  { trail: ['rgba(80,225,255,0.65)', 'rgba(180,120,255,0)'], m: { a: '#35e0ff', b: '#ffffff', c: '#8ff2ff' }, f: { a: '#ff9ad4', b: '#ffd7a8', c: '#bfe9ff' } }
  };
  /* v35: 스페셜 스킨 전용 성별·테마 맞춤 리본 궤적 팔레트 — 흰색 삼각 꼬리 대신 부드러운 실크빛 그라데이션 리본.
   *  a = 몸쪽 진한 주색, b = 중간색, c = 꼬리 끝으로 사라지는 색, glow = 바깥 광채. (rgb 문자열) */
  var SP_TRAIL_PAL = {
    dracula:   { m: { a: '200,32,58',  b: '86,14,28',   c: '20,5,12',   glow: '255,96,122' }, f: { a: '214,74,122', b: '118,30,68',  c: '42,10,28',  glow: '255,164,198' } },
    hanbok:    { m: { a: '61,99,184',  b: '127,224,196', c: '28,48,104', glow: '168,228,255' }, f: { a: '255,182,204', b: '224,85,111', c: '150,40,70', glow: '255,206,224' } },
    rudolph:   { m: { a: '65,224,163', b: '255,215,94', c: '43,212,200', glow: '130,255,224' }, f: { a: '226,58,78',  b: '255,241,224', c: '255,176,160', glow: '255,220,190' } },
    gentleman: { m: { a: '61,99,184',  b: '243,200,75', c: '24,34,72',  glow: '255,222,130' }, f: { a: '255,250,242', b: '245,220,164', c: '124,232,196', glow: '255,244,214' } },   // v53 (#26894): 여캐 순백 실크 → 샴페인 골드 → 에메랄드 끝자락 + 진주빛 광채
    royal:     { m: { a: '194,32,46',  b: '255,215,106', c: '110,14,26', glow: '255,210,126' }, f: { a: '39,72,168',  b: '219,233,255', c: '86,132,220', glow: '170,206,255' } },
    astro_sp:  { m: { a: '53,224,255', b: '44,70,255',  c: '10,20,80',  glow: '108,236,255' }, f: { a: '255,176,216', b: '255,122,208', c: '150,52,140', glow: '255,188,238' } }
  };
  function spTrailPal(sid, gd) {
    var theme = sid && sid.indexOf('sp_') === 0 ? sid.slice(3) : sid;
    var p = SP_TRAIL_PAL[theme];
    if (!p) return null;
    return gd === 'f' ? p.f : p.m;
  }
  /* v35: 스페셜 스킨 빠른 상승·하강 잔상 — 스프라이트 실루엣을 테마 색으로 물들여 캐시한다 */
  var SP_AFTER_CACHE = {};
  function spAfterimage(sid, gd, img, faceTone) {
    if (!img) return null;
    var key = sid + '_' + (gd === 'f' ? 'f' : 'm') + '_' + MJ.normFaceToneId(faceTone);
    if (SP_AFTER_CACHE[key]) return SP_AFTER_CACHE[key];
    var pal = spTrailPal(sid, gd);
    if (!pal) return null;
    try {
      var cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
      var cg = cv.getContext('2d');
      cg.clearRect(0, 0, 128, 128);
      cg.drawImage(img, 0, 0, 128, 128);
      cg.globalCompositeOperation = 'source-in';
      cg.fillStyle = 'rgb(' + pal.a + ')';
      cg.fillRect(0, 0, 128, 128);
      SP_AFTER_CACHE[key] = cv;
      return cv;
    } catch (e) { return null; }
  }
  function vfxSparkle(g, x, y, r, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col;
    g.beginPath();
    for (var i = 0; i < 8; i++) { var rr = (i % 2) ? r * 0.36 : r; var a = i * Math.PI / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function vfxPetal(g, x, y, r, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col;
    g.beginPath(); g.ellipse(0, 0, r, r * 0.56, 0, 0, 6.283); g.fill(); g.restore();
  }
  function vfxDiamond(g, x, y, r, col, hi) {
    g.save(); g.translate(x, y); g.fillStyle = col;
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.72, 0); g.lineTo(0, r); g.lineTo(-r * 0.72, 0); g.closePath(); g.fill();
    g.fillStyle = hi;
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.36, -r * 0.04); g.lineTo(0, r * 0.18); g.lineTo(-r * 0.36, -r * 0.04); g.closePath(); g.fill();
    g.restore();
  }
  function vfxBat(g, x, y, r, col, flap, eye) {
    g.save(); g.translate(x, y); g.fillStyle = col;
    var f = 0.62 + flap * 0.38;
    g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(-r * 0.9, -r * 1.2 * f, -r * 1.9, -r * 0.35 * f);
    g.quadraticCurveTo(-r * 1.2, -r * 0.1, -r * 1.05, r * 0.4);
    g.quadraticCurveTo(-r * 0.55, r * 0.05, 0, r * 0.45);
    g.quadraticCurveTo(r * 0.55, r * 0.05, r * 1.05, r * 0.4);
    g.quadraticCurveTo(r * 1.2, -r * 0.1, r * 1.9, -r * 0.35 * f);
    g.quadraticCurveTo(r * 0.9, -r * 1.2 * f, 0, 0);
    g.fill();
    g.beginPath(); g.moveTo(-r * 0.32, -r * 0.35); g.lineTo(-r * 0.22, -r * 0.78); g.lineTo(-r * 0.02, -r * 0.4); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(r * 0.32, -r * 0.35); g.lineTo(r * 0.22, -r * 0.78); g.lineTo(r * 0.02, -r * 0.4); g.closePath(); g.fill();
    if (eye) { g.fillStyle = eye; g.beginPath(); g.arc(-r * 0.14, -r * 0.08, r * 0.1, 0, 6.283); g.arc(r * 0.14, -r * 0.08, r * 0.1, 0, 6.283); g.fill(); }
    g.restore();
  }
  function vfxSnow(g, x, y, r, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.strokeStyle = col; g.lineWidth = Math.max(1, r * 0.2); g.lineCap = 'round';
    for (var i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); }
    g.restore();
  }
  function vfxFeather(g, x, y, r, col, edge, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col;
    g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.55, r, 0); g.quadraticCurveTo(0, r * 0.55, -r, 0); g.fill();
    g.strokeStyle = edge; g.lineWidth = Math.max(0.8, r * 0.12); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke();
    g.restore();
  }
  function vfxGear(g, x, y, r, col, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col;
    g.beginPath(); g.arc(0, 0, r * 0.72, 0, 6.283); g.fill();
    for (var i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-r * 0.17, -r, r * 0.34, r * 0.55); g.restore(); }
    g.fillStyle = 'rgba(20,24,40,0.6)'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, 6.283); g.fill();
    g.restore();
  }
  /* v35: 별빛 우주비행사 — 고리가 달린 미니 행성 */
  function vfxPlanet(g, x, y, r, col, ring, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.strokeStyle = ring; g.lineWidth = Math.max(1.2, r * 0.24);
    g.beginPath(); g.ellipse(0, 0, r * 1.55, r * 0.55, -0.35, 0, 6.283); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * 0.78, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(-r * 0.26, -r * 0.26, r * 0.22, 0, 6.283); g.fill();
    g.restore();
  }
  /* 테마·성별에 맞는 입자 하나를 (x,y)에 그린다 (i = 입자 인덱스, k = 크기 배율) */
  function spVfxShape(g, sid, isF, i, x, y, r, t, k) {
    var theme = sid.indexOf('sp_') === 0 ? sid.slice(3) : sid;
    var p = SP_VFX_PAL[theme];
    if (!p) return;
    var c = isF ? p.f : p.m;
    var a = 0.55 + 0.45 * (k == null ? 1 : k);
    if (theme === 'dracula') {
      if (i % 2 === 0) vfxBat(g, x, y, r * 1.15, isF ? c.b : c.b, Math.sin(t * 11 + i), isF ? c.c : '#ff2a45');
      else vfxSparkle(g, x, y, r * 0.72, c.c, t + i);
    } else if (theme === 'hanbok') {
      if (i % 2 === 0) vfxPetal(g, x, y, r, isF ? (i % 4 === 0 ? c.a : c.b) : (i % 4 === 0 ? c.a : c.c), t * 0.8 + i);
      else vfxSparkle(g, x, y, r * 0.66, isF ? c.c : c.c, t * 0.5 + i);
    } else if (theme === 'rudolph') {
      if (isF) {
        if (i % 2 === 0) vfxSparkle(g, x, y, r * 0.85, i % 4 === 0 ? c.a : c.b, t + i);
        else vfxPetal(g, x, y, r * 0.78, c.c, t + i);
      } else {
        if (i % 2 === 1) vfxSnow(g, x, y, r * 0.92, c.c, t * 0.8 + i);
        else vfxSparkle(g, x, y, r * 0.78, i % 4 === 0 ? c.b : c.a, t + i);
      }
    } else if (theme === 'gentleman') {
      if (isF) {
        if (i % 2 === 0) vfxFeather(g, x, y, r * 1.5, i % 4 === 0 ? c.b : c.a, 'rgba(255,255,255,0.7)', -0.5 + Math.sin(t * 2.0 + i) * 0.4);
        else vfxSparkle(g, x, y, r * 0.78, c.c, t + i);
      } else {
        if (i % 2 === 0) vfxGear(g, x, y, r * 1.05, c.b, t * 1.5 + i);
        else vfxSparkle(g, x, y, r * 0.78, i % 4 === 1 ? c.c : c.b, t + i);
      }
    } else if (theme === 'royal') {
      if (i % 3 === 0) vfxDiamond(g, x, y, r * 1.1, c.c, '#ffffff');
      else if (i % 3 === 1) vfxFeather(g, x, y, r * 1.55, isF ? c.b : (i % 2 === 0 ? '#fff6f0' : c.a), isF ? 'rgba(120,170,255,0.75)' : 'rgba(200,40,50,0.65)', -0.55 + Math.sin(t * 1.6 + i) * 0.4);
      else vfxPetal(g, x, y, r * 0.85, isF ? '#ffd3e2' : '#e0405a', t + i);
    } else if (theme === 'astro_sp') {
      if (i % 4 === 3) vfxPlanet(g, x, y, r * 0.95, isF ? c.a : c.b, isF ? c.b : c.c, t * 0.7 + i);
      else if (isF) {
        if (i % 2 === 0) vfxSparkle(g, x, y, r * 0.88, i % 4 === 0 ? c.a : c.b, t + i);
        else vfxDiamond(g, x, y, r * 0.68, c.c, '#ffffff');
      } else {
        if (i % 2 === 0) vfxSparkle(g, x, y, r * 0.9, i % 4 === 0 ? c.a : c.c, t + i);
        else vfxDiamond(g, x, y, r * 0.64, c.c, '#ffffff');
      }
    }
  }
  function drawSpecialVfx(g, sid, gd, cx, cy, sz, t, air, facing, vx, vy) {
    var theme = sid.indexOf('sp_') === 0 ? sid.slice(3) : sid;
    var p = SP_VFX_PAL[theme];
    if (!p) return;
    var isF = gd === 'f';
    g.save();
    g.lineCap = 'round';
    /* 1) v35: 점프 궤적 — 성별·테마 색의 부드러운 실크빛 리본(바깥 광채 + 본체 + 속 광택) + 떠다니는 테마 입자.
     *    (기존의 단색·흰 삼각 꼬리는 스페셜 스킨에서 완전히 제거) */
    if (air > 0.08) {
      var sp = Math.sqrt((vx || 0) * (vx || 0) + (vy || 0) * (vy || 0));
      var tx = sp > 60 ? -(vx / sp) : -(facing || 1) * 0.45;
      var ty = sp > 60 ? -(vy / sp) : 0.9;
      var tl = sz * 1.02 * (0.6 + air * 0.4);
      var ex = cx + tx * tl, ey = cy + sz * 0.10 + ty * tl;
      var qcx = cx + tx * tl * 0.5 - ty * sz * 0.12 * Math.sin(t * 9 + 0.7);
      var qcy = cy + sz * 0.10 + ty * tl * 0.5 + tx * sz * 0.12 * Math.sin(t * 9 + 0.7);
      var tp = spTrailPal(sid, isF ? 'f' : 'm') || { a: '200,200,200', b: '150,150,150', c: '100,100,100', glow: '255,255,255' };
      var trRgba = function (rgb, al) { return 'rgba(' + rgb + ',' + al.toFixed(3) + ')'; };
      g.globalAlpha = 1;
      // a) 넓고 옅은 바깥 광채 — 가장자리가 부드럽게 퍼진다
      var g0 = g.createLinearGradient(cx, cy + sz * 0.10, ex, ey);
      g0.addColorStop(0, trRgba(tp.glow, 0.42 * air)); g0.addColorStop(0.5, trRgba(tp.glow, 0.20 * air)); g0.addColorStop(1, trRgba(tp.glow, 0));
      g.strokeStyle = g0; g.lineWidth = sz * (0.46 + 0.08 * air);
      g.beginPath(); g.moveTo(cx, cy + sz * 0.10); g.quadraticCurveTo(qcx, qcy, ex, ey); g.stroke();
      // b) 본체 실크 리본 — 몸쪽 주색 → 중간색 → 투명
      var g1 = g.createLinearGradient(cx, cy + sz * 0.10, ex, ey);
      g1.addColorStop(0, trRgba(tp.a, 0.88 * air)); g1.addColorStop(0.42, trRgba(tp.b, 0.58 * air)); g1.addColorStop(1, trRgba(tp.c, 0));
      g.strokeStyle = g1; g.lineWidth = sz * (0.22 + 0.04 * air);
      g.beginPath(); g.moveTo(cx, cy + sz * 0.10); g.quadraticCurveTo(qcx, qcy, ex, ey); g.stroke();
      // c) 가운데 얇은 광택 실
      var g2 = g.createLinearGradient(cx, cy + sz * 0.10, ex, ey);
      g2.addColorStop(0, trRgba(tp.glow, 0.70 * air)); g2.addColorStop(1, trRgba(tp.b, 0));
      g.strokeStyle = g2; g.lineWidth = sz * 0.065;
      g.beginPath(); g.moveTo(cx, cy + sz * 0.10); g.quadraticCurveTo(qcx, qcy, ex, ey); g.stroke();
      // d) 궤적을 따라 떠다니는 테마 입자(성별 맞춤)
      for (var k = 0; k < 8; k++) {
        var kk = (k + 1) / 8.8;
        var cxx = (1 - kk) * (1 - kk) * cx + 2 * (1 - kk) * kk * qcx + kk * kk * ex;
        var cyy = (1 - kk) * (1 - kk) * (cy + sz * 0.10) + 2 * (1 - kk) * kk * qcy + kk * kk * ey;
        var px = cxx + Math.sin(t * 9 + k * 1.9) * sz * 0.085;
        var py = cyy + Math.cos(t * 8 + k * 2.3) * sz * 0.085;
        g.globalAlpha = 0.95 * air * (1 - kk * 0.55);
        spVfxShape(g, sid, isF, k, px, py, sz * (0.115 + 0.035 * (1 - kk)), t + k, 1 - kk * 0.4);
      }
      g.globalAlpha = 1;
    }
    /* 2) 루돌프 남 — 초록-금빛 오로라 리본 */
    if (theme === 'rudolph' && !isF) {
      var ag = g.createLinearGradient(cx - sz * 0.62, cy, cx + sz * 0.62, cy);
      ag.addColorStop(0, 'rgba(65,224,163,0)'); ag.addColorStop(0.32, 'rgba(65,224,163,0.78)');
      ag.addColorStop(0.68, 'rgba(255,215,94,0.72)'); ag.addColorStop(1, 'rgba(255,215,94,0)');
      g.strokeStyle = ag; g.lineWidth = sz * 0.15;
      g.beginPath();
      for (var ai = 0; ai <= 24; ai++) {
        var ax = cx - sz * 0.62 + (sz * 1.24) * ai / 24;
        var ay = cy + Math.sin(t * 2.2 + ai * 0.45) * sz * 0.09 - sz * 0.10 + Math.sin(ai * 0.8 + t) * sz * 0.05;
        if (ai === 0) g.moveTo(ax, ay); else g.lineTo(ax, ay);
      }
      g.stroke();
    }
    /* 3) v36: 주변 오라 입자 — 2겹 궤도(안쪽 3 + 바깥 5)로 공전. v35보다 약 30% 옅고 작게(얼굴을 가리지 않게)
     *      궤도 반지름은 살짝 넓혀 몸 바깥을 돈다. 박쥐·꽃잎·기어·깃털·행성 테마는 그대로. */
    for (var i = 0; i < 8; i++) {
      var outer = i >= 3;
      var ph = t * (outer ? 1.30 : 2.00) * (outer ? -1 : 1) + i * 1.31 + (outer ? 0.7 : 0);
      var orbR = outer ? 0.62 : 0.47;
      var px2 = cx + Math.sin(ph) * sz * orbR;
      var py2 = cy - sz * 0.02 + Math.cos(ph * 1.25 + i) * sz * (orbR * 0.9 - 0.04);
      g.globalAlpha = Math.max(0.34, 0.56 + 0.18 * Math.sin(ph * 1.7 + i));
      spVfxShape(g, sid, isF, i, px2, py2, sz * (outer ? 0.092 : 0.108), t, 1);
    }
    g.globalAlpha = 1;
    g.restore();
  }

  /* ======================================================================
   *  v37: 루돌프 커플(sp_rudolph 남·여) — 반짝이는 빨간 코
   *   · 스프라이트 로컬 좌표(원점 = 스프라이트 중심, 크기 sz)에 그려서 스프라이트의 회전·스쿼시·반전에 그대로 따라간다.
   *   · 진홍빛 광택 원형 코 + 작은 흰 하이라이트 + sin(t×4.5) 맥동 루비 후광 + 1.5초마다 4각 별 글린트.
   *   · 코 좌표는 스프라이트 실측(158.5, 130.5 / 256px) — 눈·입은 가리지 않는다.
   * ==================================================================== */
  /* v45: 코 좌표 재실측 — sp_rudolph_m/f(256px) 둘 다 코(콧등·콧구멍) 중심 = (159, 134.5)px → 0.6211, 0.5254 (기존 0.5098은 콧등 위라 살짝 높았다) */
  /* v52: v52 차이 키잉 base(256px · 발끝 y_bot=243)에서 코 중심 재실측 — 남 (158.5, 134.5)px · 여 (158.5, 133.5)px */
  var RUDOLPH_NOSE = { m: [0.6191, 0.5254], f: [0.6191, 0.5215] };
  function drawRudolphNose(g, gd, sz, t, flip) {
    var uv = RUDOLPH_NOSE[gd === 'f' ? 'f' : 'm'];
    var nx = (uv[0] - 0.5) * sz, ny = (uv[1] - 0.5) * sz;
    if (flip) nx = -nx;
    var pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    var r = sz * 0.040;
    g.save();
    g.translate(nx, ny);
    /* 1) 맥동하는 루비빛 부드러운 후광 */
    var glR = sz * (0.135 + 0.052 * pulse);
    var gg = g.createRadialGradient(0, 0, r * 0.35, 0, 0, glR);
    gg.addColorStop(0, 'rgba(255,74,98,' + (0.50 + 0.22 * pulse).toFixed(3) + ')');
    gg.addColorStop(0.45, 'rgba(255,36,66,' + (0.22 + 0.11 * pulse).toFixed(3) + ')');
    gg.addColorStop(1, 'rgba(255,30,60,0)');
    g.fillStyle = gg;
    g.beginPath(); g.arc(0, 0, glR, 0, 6.283); g.fill();
    /* 2) 광택 있는 진홍빛 코 도트 */
    var ng = g.createRadialGradient(-r * 0.35, -r * 0.42, r * 0.10, 0, 0, r);
    ng.addColorStop(0, '#ff8f9a'); ng.addColorStop(0.35, '#ff2e46'); ng.addColorStop(0.8, '#e00e2a'); ng.addColorStop(1, '#98041a');
    g.fillStyle = ng;
    g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fill();
    g.lineWidth = Math.max(0.7, r * 0.17); g.strokeStyle = 'rgba(116,5,20,0.85)';
    g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.stroke();
    /* 3) 작은 흰색 반사 하이라이트 */
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath(); g.ellipse(-r * 0.34, -r * 0.40, r * 0.30, r * 0.21, -0.6, 0, 6.283); g.fill();
    /* 4) 1.5초마다 반짝이는 4각 별 글린트(흰색·분홍) — 코 오른쪽 위 */
    var cyc = 1.5, ph = (((t % cyc) + cyc) % cyc) / cyc;
    var bl = ph < 0.30 ? Math.sin(Math.PI * (ph / 0.30)) : 0;
    if (bl > 0.03) {
      var sgn = flip ? -1 : 1;
      var sr = r * (1.15 + 0.85 * bl);
      g.save();
      g.translate(sgn * r * 1.32, -r * 1.38);
      g.globalAlpha = Math.min(1, 0.95 * bl);
      g.fillStyle = '#fff3f7';
      g.beginPath();
      g.moveTo(0, -sr); g.quadraticCurveTo(sr * 0.14, -sr * 0.14, sr, 0); g.quadraticCurveTo(sr * 0.14, sr * 0.14, 0, sr);
      g.quadraticCurveTo(-sr * 0.14, sr * 0.14, -sr, 0); g.quadraticCurveTo(-sr * 0.14, -sr * 0.14, 0, -sr);
      g.fill();
      g.fillStyle = 'rgba(255,206,222,0.95)';
      g.beginPath(); g.arc(-sgn * r * 1.05, r * 1.05, Math.max(0.7, sr * 0.17), 0, 6.283); g.fill();
      g.restore();
    }
    g.restore();
  }

  /* v35: 물속 원숭이 — 수면 위(머리)는 또렷하게, 수면 아래 몸은 물속에 잠긴 듯 클리핑·청람색 틴트.
   *  drawScene에서 앞면 물 표면/뗏목보다 먼저 그려, 뗏목 가장자리에 겹쳐 보이지 않고 물속에 푹 잠겨 보인다. */
  function drawSubmergedMonkey(m, t) {
    var g = ctx;
    var wy = (m.waterY != null && m.waterY > 0) ? m.waterY : (m.y + m.halfH - 40);
    var rx0 = m.x - 96, rw = 192, top = m.y - 110;
    // 1) 수면 위 부분 — 선명하게
    g.save();
    g.beginPath(); g.rect(rx0, top, rw, Math.max(0, wy - top)); g.clip();
    drawMonkeyBody(m, t);
    g.restore();
    // 2) 수면 아래 부분 — 반투명 + 물빛 틴트로 물속에 잠긴 느낌
    g.save();
    g.beginPath(); g.rect(rx0, wy, rw, 190); g.clip();
    g.globalAlpha = 0.80;
    drawMonkeyBody(m, t);
    g.globalAlpha = 1;
    var dg = g.createLinearGradient(0, wy, 0, wy + 66);
    dg.addColorStop(0, 'rgba(120,205,245,0.34)');
    dg.addColorStop(0.55, 'rgba(70,165,225,0.26)');
    dg.addColorStop(1, 'rgba(40,130,200,0)');
    g.fillStyle = dg;
    g.beginPath(); g.rect(rx0, wy, rw, 66); g.fill();
    g.restore();
  }

  /* v35: 하강 '팔을 벌린 낙하산' 공기 연출 — 어깨 위로 스쳐 올라가는 바람 줄기 + 양옆으로 부드럽게 휘어진 팔/낙하산 궤적선 */
  function drawFallAirFx(m, t, fk) {
    if (fk <= 0.03) return;
    var g = ctx;
    var cx = m.x, cy = m.y - 6;
    var fl = Math.sin(t * 12 + m.idx * 1.7);
    g.save();
    g.lineCap = 'round';
    // 1) 어깨 위로 스쳐 올라가는 바람 줄기(떨어지는 원숭이 기준 위쪽으로 흐름)
    for (var i = 0; i < 5; i++) {
      var u = ((t * 1.9 + i * 0.21 + m.idx * 0.13) % 1);
      var sx = cx + (-30 + i * 15) + Math.sin(t * 12 + i * 1.4) * 2.4;
      var sy = cy - 24 - u * 34;
      var lh = 10 + (i % 2) * 6;
      var a = Math.sin(Math.PI * u) * 0.72 * fk;
      g.strokeStyle = 'rgba(244,252,255,' + a.toFixed(3) + ')';
      g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.sin(t * 9 + i) * 1.5, sy + lh); g.stroke();
    }
    // 2) 양옆으로 활짝 편 팔·낙하산처럼 휘어진 곡선 궤적(좌우 대칭 + 나풀거림)
    var sway = 1 + fl * 0.06;
    var r1 = 34 * sway, r2 = 44 * sway;
    g.strokeStyle = 'rgba(236,250,255,' + (0.62 * fk).toFixed(3) + ')';
    g.lineWidth = 2.6;
    g.beginPath(); g.arc(cx, cy, r1, Math.PI * 1.10, Math.PI * 1.43); g.stroke();
    g.beginPath(); g.arc(cx, cy, r1, Math.PI * 1.57, Math.PI * 1.90); g.stroke();
    g.strokeStyle = 'rgba(190,232,255,' + (0.42 * fk).toFixed(3) + ')';
    g.lineWidth = 2.0;
    g.beginPath(); g.arc(cx, cy, r2, Math.PI * 1.16, Math.PI * 1.36); g.stroke();
    g.beginPath(); g.arc(cx, cy, r2, Math.PI * 1.64, Math.PI * 1.84); g.stroke();
    // 3) 손끝 부근 작은 공기 소용돌이 점
    g.fillStyle = 'rgba(240,252,255,' + (0.55 * fk).toFixed(3) + ')';
    g.beginPath(); g.arc(cx - r1 - 2 + fl * 2, cy - 8, 1.9, 0, 6.283); g.fill();
    g.beginPath(); g.arc(cx + r1 + 2 + fl * 2, cy - 8, 1.9, 0, 6.283); g.fill();
    g.restore();
  }

  function drawMonkey(m, t, phase) {
    // v35/v36: 물속 원숭이(물속 매달림 포함)는 drawScene에서 수면 앞면 레이어·발판·뗏목보다 먼저(phase 'back') 그린다.
    var inWater = !!m.inWater;
    if (inWater) {
      if (phase === 'back') drawSubmergedMonkey(m, t);
      return;
    }
    if (phase === 'back') return;
    drawMonkeyBody(m, t);
  }
  function drawMonkeyBody(m, t) {
    var g = ctx;
    // v9: 홀드 상승(rise) / 하강(fall) / 매달림(hang) / 정지(idle) 포즈
    var isRise = !!m.propelling, isHang = !!m.hanging, isAir = !m.onGround && !isHang;
    var inWater = !!m.inWater && !isHang;   // v24: 물속 수영 — 하강 자세 대신 잔잔히 떠 있는 자세
    var pose = isHang ? 'hang' : (isRise ? 'rise' : ((!m.onGround && !inWater) ? 'fall' : 'idle'));
    var spr = SPRITES[m.idx][pose] || SPRITES[m.idx].fall;
    var s = SPR_SCALE;
    var x = m.x, y = m.y;

    if (m.onGround && !m.hanging) {
      // 부드러운 타원 그림자 (발밑 접지감)
      g.fillStyle = 'rgba(70,35,12,0.26)';
      g.beginPath(); g.ellipse(m.x, m.y + m.halfH + 3, 16, 4.6, 0, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(70,35,12,0.16)';
      g.beginPath(); g.ellipse(m.x, m.y + m.halfH + 3, 23, 6.4, 0, 0, 6.283); g.fill();
    }
    if (m.respawnInvuln > 0 && Math.floor(t * 20) % 2 === 0) g.globalAlpha = 0.45;

    var rot = 0, bob = 0, sqx = 1, sqy = 1, jx = 0;
    var fallK = 0;
    if (isRise || (!m.onGround && !isHang && !inWater && (m.vy || 0) < -60)) {
      // v35: 상승 — 탄력적인 세로 스트레치 + 진행 방향으로 살짝 기울임 + 미세 진동
      var rvy = m.vy || 0;
      var rk = clamp(-rvy / 820, 0, 1);
      var hp = isRise ? clamp((m.holdTime || 0) / CFG.HOLD_TIME, 0, 1) : 0.25;
      sqx = clamp(0.935 - 0.028 * rk + Math.sin(t * 46) * 0.010, 0.90, 0.94);
      sqy = clamp(1.085 + 0.055 * Math.max(rk * 0.7, hp) + Math.sin(t * 46) * 0.010, 1.08, 1.14);
      jx = Math.sin(t * 58) * 0.9;
      var dirR = clamp((m.vx || 0) / 700, -1, 1);
      rot = 0.06 + dirR * 0.08 + Math.sin(t * 46) * 0.016;
    } else if (isHang) {
      if (inWater) {
        // v36: 물속 매달림 — 수면에 잔잔히 둥둥 뜬 채 파트너를 기다리는 몸짓
        bob = Math.sin(t * 4.2 + m.idx * 1.7) * 2.2;
        rot = Math.sin(t * 2.6 + m.idx * 1.3) * 0.07;
        sqx = 0.985; sqy = 1.04;
      } else {
        // 매달림: 손을 피벗으로 좌우 스윙 + 살짝 늘어난 자세
        rot = Math.sin(t * 3.4 + m.idx * 1.3) * 0.16;
        sqx = 0.985; sqy = 1.05;
      }
    } else if (inWater) {
      // v24/v35: 물속 — 잔잔한 상하 바운스 + 부드러운 물속 흔들림
      bob = Math.sin(t * 4.2 + m.idx * 1.7) * 2.4;
      rot = Math.sin(t * 2.4 + m.idx) * 0.05;
      jx = Math.sin(t * 3.1 + m.idx * 1.1) * 1.3;
    } else if (!m.onGround) {
      var vy = m.vy || 0;
      var dirK = clamp((m.vx || 0) / 700, -1, 1);
      if (vy <= 90) {
        // v35: 정점 — 잠시 떠 있는 듯한 여유, 수평에 가깝게 기울기 완화
        var ak = clamp((vy + 60) / 150, 0, 1);
        bob = Math.sin(t * 4.0 + m.idx * 1.3) * 1.3;
        sqx = 1.02 + 0.018 * ak;
        sqy = 1.03 - 0.018 * ak;
        rot = dirK * 0.05 + Math.sin(t * 3.6 + m.idx) * 0.055;
        jx = Math.sin(t * 3.6 + m.idx) * 0.8;
      } else {
        // v35: 하강 — 공기를 가슴에 안고 팔을 벌린 낙하산 자세(부드럽게 넓어짐 + sin(t*12) 좌우 나풀거림)
        fallK = clamp((vy - 90) / 260, 0, 1);
        var fl = Math.sin(t * 12 + m.idx * 1.7);
        var fl2 = Math.sin(t * 12 + m.idx * 1.7 + 0.9);
        sqx = 1.015 + fallK * (0.072 + 0.034 * fl);
        sqy = 1.005 - fallK * (0.042 + 0.022 * Math.abs(fl2));
        rot = fallK * (0.025 * dirK + 0.082 * fl) + (1 - fallK) * Math.sin(t * 3.6 + m.idx) * 0.05;
        jx = Math.sin(t * 12 + m.idx * 1.7) * 1.5 * fallK;
        bob = Math.sin(t * 12 + m.idx * 1.7 + 1.2) * 1.2 * fallK;
      }
    } else if (m.onGround) {
      // 정지: 귀여운 숨쉬기 바운스
      var br = Math.sin(t * 3.2 + m.idx * 2.1);
      bob = br * 1.05;
      sqy *= 1 + 0.028 * br;
      sqx *= 1 - 0.016 * br;
      rot = Math.sin(t * 1.6 + m.idx * 1.9) * 0.02;
    }
    // v47: 🌋 투석기 비행 — 천천히 앞으로 공중제비(스핀)하며 날아간다
    if ((m.catFly || 0) > 0) {
      rot = (m.catSpin || 0);
      sqx = 1; sqy = 1; bob = 0; jx = 0; fallK = 0;
    }
    // 착지 스쿼시 — v35: 발판이 눌렸다가 0.16초 만에 탄성 회복 (scaleX 1.18 · scaleY 0.84)
    var sq = (State.squash && State.squash[m.idx]) || 0;
    if (sq > 0 && m.onGround && !m.hanging) {
      var es = Math.min(1, sq);
      sqx *= 1 + 0.18 * es;
      sqy *= 1 - 0.16 * es;
      bob += 1.5 * es;
    }
    // v35: 하강 중 바람 줄기·낙하산 궤적선은 원숭이 뒤에 그린다
    if (fallK > 0.03) drawFallAirFx(m, t, fallK);

    var skIdNow = monkeySkinId(m.idx), gdNow = monkeyGender(m.idx);
    var ftNow = monkeyFaceTone(m.idx);
    var skIm = spriteForMonkeyAt(skIdNow, m.idx, gdNow, monkeyFurId(m.idx), furCtx(), ftNow);
    /* v34: 스페셜 스킨 전용 성별 일치 오라·점프 궤적 VFX (원숭이 뒤에 그린다) */
    if (MJ.isSpecialSkin(skIdNow) && skIm) {
      var airNow = (m.onGround || m.hanging) ? 0 : clamp(Math.abs(m.vy || 0) / 420, 0.35, 1);
      drawSpecialVfx(g, skIdNow, gdNow, m.x, m.y - 16, IMG_SPR, t, airNow, m.facing || 1, m.vx || 0, m.vy || 0);
    }
    var useImg = !!skIm;
    /* v35: 스페셜 스킨 — 빠른 상승·하강 중 테마 색 실루엣 잔상 2장이 뒤따라와 속도감을 살린다 */
    if (useImg && MJ.isSpecialSkin(skIdNow) && !m.onGround && !m.hanging && !inWater) {
      var aspd = Math.hypot(m.vx || 0, m.vy || 0);
      if (aspd > 190) {
        var afIm = spAfterimage(skIdNow, gdNow, skIm, ftNow);
        if (afIm) {
          var afK = clamp((aspd - 190) / 460, 0, 1);
          var anx = -(m.vx || 0) / aspd, any = -(m.vy || 0) / aspd;
          for (var agi = 2; agi >= 1; agi--) {
            g.save();
            g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (eA) {}
            g.translate(x + jx + anx * agi * 13, y + bob + any * agi * 13);
            g.translate(0, IMG_ANCHOR_Y);
            if (rot) g.rotate(rot);
            g.scale(sqx, sqy);
            g.translate(0, -IMG_ANCHOR_Y);
            g.globalAlpha = (agi === 1 ? 0.30 : 0.16) * (0.45 + 0.55 * afK);
            g.drawImage(afIm, -0.5 * IMG_SPR, IMG_ANCHOR_Y - IMG_FOOT_FRAC * IMG_SPR, IMG_SPR, IMG_SPR);
            g.restore();
          }
          g.globalAlpha = 1;
        }
      }
    }
    if (useImg) {
      // v12: 고퀄 2D 카툰 일러스트 스프라이트 렌더링 (v18: 스킨별 스프라이트)
      // 피벗: 지면·공중은 발바닥, 매달림은 밧줄을 쥔 손(ropeHand와 같은 손) — 스윙해도 줄이 떨어지지 않는다.
      var pivotX = 0, pivotY = IMG_ANCHOR_Y;
      if (isHang) {
        var oth = (world && world.monkeys) ? world.monkeys[1 - m.idx] : null;
        var side = (oth && oth.x >= m.x) ? 1 : -1;
        var hl = imgHandLocal(side);
        pivotX = hl.x; pivotY = hl.y;
      }
      g.save();
      g.imageSmoothingEnabled = true;
      try { g.imageSmoothingQuality = 'high'; } catch (e) {}
      g.translate(x + jx, y + bob);
      g.translate(pivotX, pivotY);
      if (rot) g.rotate(rot);
      g.scale(sqx, sqy);
      g.translate(-pivotX, -pivotY);
      // 스프라이트 안 발바닥(IMG_FOOT_FRAC)이 m.y + IMG_ANCHOR_Y에 오도록 매핑
      g.drawImage(skIm, -0.5 * IMG_SPR, IMG_ANCHOR_Y - IMG_FOOT_FRAC * IMG_SPR, IMG_SPR, IMG_SPR);
      /* v37: 루돌프 커플 — 반짝이는 빨간 코를 스프라이트와 같은 변환 위에(코 위치에) 그린다 */
      if (skIdNow === 'sp_rudolph') {
        g.translate(0, IMG_ANCHOR_Y - IMG_FOOT_FRAC * IMG_SPR + IMG_SPR * 0.5);
        drawRudolphNose(g, gdNow, IMG_SPR, t, false);
      }
      g.restore();
    } else {
      // 폴백: 이미지 로드 전/실패 시 기존 벡터 치비 스프라이트
      g.save();
      g.imageSmoothingEnabled = true;
      try { g.imageSmoothingQuality = 'high'; } catch (e) {}
      g.translate(x + jx, y + bob);
      var pvy = isHang ? 0 : 19;
      g.translate(0, pvy);
      if (rot) g.rotate(rot);
      g.scale(sqx, sqy);
      g.translate(0, -pvy);
      g.drawImage(spr, -(CHIP_ANCHOR_X + CHIP_PADX) * s, 19 - (CHIP_ANCHOR_Y + CHIP_PADY) * s, CHIP_DW * s, CHIP_DH * s);
      g.restore();
    }
    g.globalAlpha = 1;

    // 하강 중 놀란 표정의 '!' 표시 (빠르게 떨어질 때만) — v24: 물속에서는 표시하지 않는다
    if (isAir && !inWater && !isRise && (m.vy || 0) > 120 && !((m.catFly || 0) > 0)) {
      var ex = m.x + 20, ey = m.y - 39 + Math.sin(t * 32 + m.idx) * 1.4;
      g.save();
      g.font = '400 20px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = 'rgba(46,24,10,0.9)'; g.lineJoin = 'round';
      g.strokeText('!', ex, ey);
      g.fillStyle = '#ffe14d'; g.fillText('!', ex, ey);
      g.restore();
    }

    // 매달림 땀방울 (부드러운 물방울) — v36: 물속 매달림은 물속이라 땀방울을 띄우지 않는다
    if (m.hanging && !m.inWater) {
      var dw1 = Math.sin(t * 6 + m.idx) * 3, dw2 = Math.cos(t * 5 + m.idx) * 3;
      g.fillStyle = 'rgba(170,230,255,0.92)';
      g.beginPath(); g.ellipse(m.x - 26, m.y - 24 + dw1, 3.2, 4.4, 0.3, 0, 6.283); g.fill();
      g.beginPath(); g.ellipse(m.x + 25, m.y - 30 + dw2, 2.8, 3.8, -0.3, 0, 6.283); g.fill();
      g.beginPath(); g.ellipse(m.x - 17, m.y - 34 - dw1 * 0.6, 2.2, 3.0, 0.15, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.beginPath(); g.arc(m.x - 27, m.y - 25.5 + dw1, 1.0, 0, 6.283); g.fill();
    }
  }

  /* ----------------------------------------------------------------------
   *  v33: 인게임 이름표
   *   - 1인 모드(solo): 원숭이 위 P1·P2 글자를 완전히 없앤다(차례 표시 ▼ 는 그대로 유지).
   *   - 온라인 2인(online): P1·P2 대신 호스트(원숭이 0)·게스트(원숭이 1)의 실제 닉네임을
   *     같은 모양의 반투명 알약 이름표로 그린다 — 호스트·게스트 양쪽 화면에 같은 이름이 보인다.
   *     빈 이름은 P1/P2 로 폴백, 긴 이름은 8글자(… 포함)로 줄이고, 두 원숭이가 가까우면
   *     이름표끼리 겹치지 않도록 서로 반대쪽으로 살짝 벌린다.
   * -------------------------------------------------------------------- */
  var NAME_TAG_MAX_CHARS = 8;
  /* v37: 2P 이름표를 가벼운 플로팅 텍스트로 — 두꺼운 어두운 알약 상자·테두리 제거 · 작은 글씨(~12px) */
  var NAME_TAG_FONT = '400 12px ' + FONT;
  var NAME_TAG_DOT = 4, NAME_TAG_DOT_GAP = 4, NAME_TAG_TEXT_ALPHA = 0.86;
  /* v37: 이름표 화면 위치 저역통과(lerp) 상태 — 점프·바운스·겹침 보정으로 까닥이지 않게 */
  var nameTagSmooth = [{ x: null, y: null, t: 0 }, { x: null, y: null, t: 0 }];
  function onlineNameOf(m) {
    if (!m) return '';
    var raw = (m.name != null ? String(m.name) : '').trim();
    if (!raw) raw = m.idx === 0 ? 'P1' : 'P2';
    var chars = raw.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|./g) || [];
    if (chars.length > NAME_TAG_MAX_CHARS) chars = chars.slice(0, NAME_TAG_MAX_CHARS - 1).concat('…');
    return chars.join('');
  }
  function nameTagWidth(g, label) {
    g.font = NAME_TAG_FONT;
    return g.measureText(label).width + NAME_TAG_DOT + NAME_TAG_DOT_GAP;
  }
  function drawNameTag(m, t) {
    var g = ctx;
    var bob = Math.sin(t * 4 + m.idx) * 2;
    var online = State.mode === 'online';
    if (online && world) {
      var label = onlineNameOf(m);
      var tw = nameTagWidth(g, label);
      /* v37: 고정 레인 순서 — 호스트(P1·원숭이 0)는 항상 왼쪽 레인(−), 게스트(P2·원숭이 1)는 항상 오른쪽 레인(+).
       *  두 원숭이가 가까우면 연속 함수로 부드럽게 갈라지고, 교차해도 레인이 절대 뒤바뀌지 않는다(진동 없음) */
      var shift = 0;
      var oth = world.monkeys[1 - m.idx];
      if (oth) {
        var dx = m.x - oth.x;
        var minGap = (tw + nameTagWidth(g, onlineNameOf(oth))) / 2 + 8;
        var adx = Math.abs(dx);
        if (adx < minGap) shift = (m.idx === 0 ? -1 : 1) * ((minGap - adx) / 2);
      }
      /* v37: 알약·테두리 없이 — 원숭이 위 조금 높게(뿔·모자·특수 VFX 자리 확보), 얹은 부드러운 글씨.
       *  목표(y)에서 잦은 바운스(bob)를 없애고, 화면 좌표도 부드럽게 따라가게(lerp) 해 이름표가 잔잔하게 머문다. */
      var tgx = m.x + shift, tgy = m.y - 74;
      var ns = nameTagSmooth[m.idx];
      var dt = Math.max(0, Math.min(0.1, t - (ns.t || t)));
      ns.t = t;
      if (ns.x == null || Math.abs(ns.x - tgx) > 260 || Math.abs(ns.y - tgy) > 220) {
        ns.x = tgx; ns.y = tgy;                          // 첫 프레임·리스폰·재시작 순간이동은 바로 스냅
      } else {
        var kx = 1 - Math.exp(-dt / 0.16), ky = 1 - Math.exp(-dt / 0.20);
        ns.x += (tgx - ns.x) * kx; ns.y += (tgy - ns.y) * ky;
        if (ns.x < tgx - 42) ns.x = tgx - 42; else if (ns.x > tgx + 42) ns.x = tgx + 42;
        if (ns.y < tgy - 16) ns.y = tgy - 16; else if (ns.y > tgy + 16) ns.y = tgy + 16;
      }
      var px = Math.round(ns.x), py = Math.round(ns.y);
      var isHost = m.idx === 0;
      var dotCol = isHost ? '#ffd18a' : '#a9dcff';                // 호스트=호박빛 점 · 게스트=하늘빛 점
      var txtCol = isHost ? '#ffe9c4' : '#e4f3ff';                // 호스트=소프트 앰버크림 · 게스트=소프트 스카이화이트
      g.save();
      g.globalAlpha = NAME_TAG_TEXT_ALPHA;
      g.font = NAME_TAG_FONT;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      var sx = px - tw / 2, tx = sx + NAME_TAG_DOT + NAME_TAG_DOT_GAP;
      /* 작은 4px 점(반짝임 없이 담백하게) */
      g.fillStyle = dotCol;
      g.beginPath(); g.arc(sx + NAME_TAG_DOT / 2, py, NAME_TAG_DOT / 2, 0, 6.283); g.fill();
      /* 얇고 부드러운 어두운 외곽선 — 어떤 바이옴에서도 읽히지만 무겁지 않게 */
      g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,0.65)';
      g.strokeText(label, tx, py + 0.5);
      g.fillStyle = txtCol; g.fillText(label, tx, py + 0.5);
      g.restore();
      /* v53: 상대 끊김 → AI 대타 중인 원숭이 머리 위 작은 '📡 AI' 칩 (반투명 다크 + 은은한 주황/빨강 점) */
      if (world && world.aiSubIdx === m.idx) {
        var cw2 = 46, ch2 = 17, cx2 = px - cw2 / 2, cy2 = py - 19;
        g.save();
        g.globalAlpha = 0.92;
        g.fillStyle = 'rgba(10, 16, 22, 0.72)';
        rr(g, cx2, cy2 - ch2 / 2, cw2, ch2, 9); g.fill();
        g.lineWidth = 1; g.strokeStyle = 'rgba(255, 170, 90, 0.62)'; g.stroke();
        var pulse = 0.5 + 0.5 * Math.sin(t * 6);
        g.fillStyle = 'rgba(255,' + Math.round(110 + 70 * pulse) + ',70,' + (0.5 + 0.5 * pulse).toFixed(2) + ')';
        g.beginPath(); g.arc(cx2 + 8.5, cy2, 2.6, 0, 6.283); g.fill();
        g.font = '400 10.5px ' + FONT;
        g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillStyle = '#fff3e0';
        g.fillText('AI', cx2 + 17, cy2 + 0.5);   /* v62 (#28726): OS 이모티콘 0개 — 점 표시 + AI 텍스트 */
        g.restore();
      }
      g.textAlign = 'center'; g.textBaseline = 'middle';
    }
    if (m.hanging) {
      // v10: 매달렸을 때는 간단명료하게 "구해줘!!" — v36: 물속 매달림도 공중 매달림과 똑같은 작은 배지 (수면 바로 위)
      var hjx = Math.round(m.x);
      var hjy = m.y - (online ? 96 : 82) + bob;   // 온라인은 이름표 알약 위로
      if (m.inWater && m.waterY) hjy = Math.min(hjy, m.waterY - 30);   // 물속 매달림: 수면 위로 너무 멀어지지 않게
      g.font = '400 17px ' + FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = 'rgba(10,18,12,0.82)';
      g.fillStyle = '#ffe14d';
      g.strokeText('구해줘!!', hjx, hjy);
      g.fillText('구해줘!!', hjx, hjy);
    }
  }

  /* ======================================================================
   *  공중 궤적 — 참고 이미지처럼 원숭이 뒤로 이어지는 흰색 테이퍼드 아치 리본
   *  (반투명 원숭이 스프라이트 잔상은 사용하지 않는다)
   * ==================================================================== */
  var TRAIL_LIFE = 0.62;       // 궤적 한 점이 사라지기까지(초) — v7: 상승+꺾임 급강하 전체 호가 남도록
  var TRAIL_MAX = 48;          // 최대 기록 점 수
  var TRAIL_WIDTH = 25;        // 원숭이 뒤쪽(최신)에서의 최대 리본 폭(px)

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
      var air = !m.onGround && !m.hanging && !m.inWater;   // v24: 물속 수영 중에는 궤적 리본을 그리지 않는다
      if (!air) continue;
      var last = tr.length ? tr[tr.length - 1] : null;
      var px = m.x, py = m.y - 7;   // 몸통 뒤쪽(머리·어깨 높이)에서 리본이 이어짐
      if (!last || Math.abs(last.x - px) + Math.abs(last.y - py) > 0.9) {
        tr.push({ x: px, y: py, age: 0 });
        if (tr.length > TRAIL_MAX) tr.shift();
      }
    }
  }

  function drawMonkeyTrail(m, t) {
    if (!State.trails) return;
    var tr = State.trails[m.idx];
    var n = tr ? tr.length : 0;
    if (n < 3) return;
    var g = ctx;
    var newest = tr[n - 1];
    var newestFade = clamp(1 - newest.age / 0.30, 0, 1);   // 착지 후엔 빠르게 사라진다
    if (newestFade <= 0.01) return;
    /* v35: 스페셜 스킨(sp_*)은 일반 흰색 삼각 꼬리를 완전히 끄고, 성별·테마 맞춤 실크빛 그라데이션 리본으로 그린다 */
    var spSid = monkeySkinId(m.idx);
    var spPal = MJ.isSpecialSkin(spSid) ? spTrailPal(spSid, monkeyGender(m.idx)) : null;
    var isSpecialTrail = !!spPal;

    // 각 점의 접선→법선과 폭(꼬리 끝 0 → 원숭이 쪽 최대)을 계산
    var P = [], L = [], R = [];
    for (var i = 0; i < n; i++) {
      var p = tr[i];
      var a = tr[Math.max(0, i - 1)], b = tr[Math.min(n - 1, i + 1)];
      var tx = b.x - a.x, ty = b.y - a.y;
      var tl = Math.hypot(tx, ty) || 1;
      var nx = -ty / tl, ny = tx / tl;
      var u = i / (n - 1);
      var w = TRAIL_WIDTH * (isSpecialTrail ? 1.40 : 1) * Math.pow(u, isSpecialTrail ? 1.08 : 1.45);   // 뾰족한 시작 → 부드럽게 넓어지는 테이퍼
      /* v35: 스페셜 리본은 가장자리가 실크처럼 살랑거리도록 중심선을 크게 흔든다 */
      var flut = isSpecialTrail ? Math.sin(u * 8.4 + t * 7.5 + m.idx * 1.3) * 4.2 * u : 0;
      var px0 = p.x + nx * flut, py0 = p.y + ny * flut;
      P.push({ x: px0, y: py0, nx: nx, ny: ny, w: w });
      L.push([px0 + nx * w * 0.5, py0 + ny * w * 0.5]);
      R.push([px0 - nx * w * 0.5, py0 - ny * w * 0.5]);
    }

    function ribbonPath(scaleW) {
      g.beginPath();
      g.moveTo(P[0].x, P[0].y);          // 꼬리 끝(폭 0 → 뾰족)
      for (var i = 1; i < n; i++) {
        var lx = P[i].x + (L[i][0] - P[i].x) * scaleW, ly = P[i].y + (L[i][1] - P[i].y) * scaleW;
        g.lineTo(lx, ly);
      }
      // 원숭이 몸 뒤쪽 끝은 살짝 둥글게 마무리한다 (스프라이트 뒤에 가려짐)
      var eL = [newest.x + (L[n - 1][0] - newest.x) * scaleW, newest.y + (L[n - 1][1] - newest.y) * scaleW];
      var eR = [newest.x + (R[n - 1][0] - newest.x) * scaleW, newest.y + (R[n - 1][1] - newest.y) * scaleW];
      g.quadraticCurveTo(newest.x + (eL[0] - newest.x) * 1.25, newest.y + (eL[1] - newest.y) * 1.25, eR[0], eR[1]);
      for (var j = n - 1; j >= 0; j--) {
        var rx = P[j].x + (R[j][0] - P[j].x) * scaleW, ry = P[j].y + (R[j][1] - P[j].y) * scaleW;
        g.lineTo(rx, ry);
      }
      g.closePath();
    }

    function ribbonGrad(strength) {
      // x가 항상 증가하므로 꼬리→원숭이 방향으로 매끄럽게 진해지는 그라데이션
      var gx0 = tr[0].x, gy0 = tr[0].y, gx1 = newest.x, gy1 = newest.y;
      var gr = g.createLinearGradient(gx0, gy0, gx1, gy1);
      /* v47: 투석기 비행 중에는 금빛 궤적 */
      var tRGB = (m.catFly || 0) > 0 ? '255,226,140' : '255,255,255';
      function a(v) { return 'rgba(' + tRGB + ',' + (v * strength * newestFade).toFixed(3) + ')'; }
      gr.addColorStop(0, 'rgba(' + tRGB + ',0)');
      gr.addColorStop(0.16, a(0.22));
      gr.addColorStop(0.5, a(0.68));
      gr.addColorStop(0.85, a(0.94));
      gr.addColorStop(1, a(0.98));
      return gr;
    }

    if (isSpecialTrail) {
      /* v35: 스페셜 스킨 — 바깥 광채 → 부드러운 실크 본체 → 속 광택 → 양 가장자리 페더선 (테마·성별 색) */
      var cA = spPal.a, cB = spPal.b, cC = spPal.c, cG = spPal.glow;
      var tRgba = function (rgb, al) { return 'rgba(' + rgb + ',' + al.toFixed(3) + ')'; };
      var tGrad = function (layer) {
        var gr = g.createLinearGradient(tr[0].x, tr[0].y, newest.x, newest.y);
        if (layer === 0) {
          gr.addColorStop(0, tRgba(cG, 0));
          gr.addColorStop(0.20, tRgba(cG, 0.085 * newestFade));
          gr.addColorStop(0.58, tRgba(cG, 0.235 * newestFade));
          gr.addColorStop(1, tRgba(cG, 0.460 * newestFade));
        } else if (layer === 1) {
          gr.addColorStop(0, tRgba(cC, 0));
          gr.addColorStop(0.12, tRgba(cC, 0.28 * newestFade));
          gr.addColorStop(0.42, tRgba(cB, 0.60 * newestFade));
          gr.addColorStop(0.76, tRgba(cA, 0.82 * newestFade));
          gr.addColorStop(1, tRgba(cA, 0.95 * newestFade));
        } else if (layer === 2) {
          gr.addColorStop(0, tRgba(cB, 0));
          gr.addColorStop(0.42, tRgba(cB, 0.32 * newestFade));
          gr.addColorStop(1, tRgba(cB, 0.52 * newestFade));
        } else {
          gr.addColorStop(0, tRgba(cG, 0));
          gr.addColorStop(0.50, tRgba(cG, 0.30 * newestFade));
          gr.addColorStop(1, tRgba(cG, 0.62 * newestFade));
        }
        return gr;
      };
      g.save();
      ribbonPath(2.15); g.fillStyle = tGrad(0); g.fill();
      ribbonPath(1.0);  g.fillStyle = tGrad(1); g.fill();
      ribbonPath(0.50); g.fillStyle = tGrad(2); g.fill();
      ribbonPath(0.22); g.fillStyle = tGrad(3); g.fill();
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (var edge = 0; edge < 2; edge++) {
        var E = edge === 0 ? L : R;
        g.beginPath();
        for (var ei = 1; ei < n; ei++) {
          var exx = P[ei].x + (E[ei][0] - P[ei].x), eyy = P[ei].y + (E[ei][1] - P[ei].y);
          if (ei === 1) g.moveTo(exx, eyy); else g.lineTo(exx, eyy);
        }
        g.strokeStyle = tRgba(cA, 0.40 * newestFade); g.lineWidth = 2.4; g.stroke();
      }
      g.restore();
      g.globalAlpha = 1;
      return;
    }
    g.save();
    // 1) 바깥 광채(살짝 넓고 옅게) → 2) 선명한 흰색 리본 본체
    ribbonPath(1.5);
    g.fillStyle = ribbonGrad(0.28); g.fill();
    ribbonPath(1.0);
    g.fillStyle = ribbonGrad(1.0); g.fill();
    g.restore();
    g.globalAlpha = 1;
  }

  function drawTurnMarker(m, t) {
    if (!world || world.cleared) return;
    if (world.turnOwner !== m.idx) return;
    var g = ctx;
    var cx = Math.round(m.x), cy = Math.round(m.y - 98 + Math.sin(t * 5 + m.idx) * 3);
    // 주황색 역삼각형 ▼ (픽셀)
    g.fillStyle = '#2a1808';
    g.beginPath(); g.moveTo(cx - 12, cy - 11); g.lineTo(cx + 12, cy - 11); g.lineTo(cx, cy + 9); g.closePath(); g.fill();
    g.fillStyle = '#ff9d2e';
    g.beginPath(); g.moveTo(cx - 8, cy - 8); g.lineTo(cx + 8, cy - 8); g.lineTo(cx, cy + 5); g.closePath(); g.fill();
    g.fillStyle = '#ffd58a';
    g.fillRect(cx - 5, cy - 8, 10, 2);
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
      g.font = '400 34px ' + FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 7; g.strokeStyle = '#1d2418'; g.lineJoin = 'round';
      g.strokeText('어이!!', 0, 0);
      g.fillStyle = '#ff5a2e';
      g.fillText('어이!!', 0, 0);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  function drawParticles(backPass) {
    var g = ctx;
    var ptNow = world ? world.time : 0;
    /* v35/v36: 스페셜 스킨 점프·착지 시그니처 확산 링 — back 태그는 원숭이 뒤 레이어에서 그린다 */
    for (var fi = 0; fi < fxRings.length; fi++) {
      var fr = fxRings[fi];
      if (!!fr.back !== !!backPass) continue;
      if (fr.delay > 0) continue;
      var fu = 1 - fr.life / fr.max;
      var frr = fr.r0 + (fr.r1 - fr.r0) * (1 - Math.pow(1 - fu, 2));
      g.save();
      g.globalAlpha = clamp(fr.life / fr.max, 0, 1) * 0.95;
      g.strokeStyle = fr.color; g.lineWidth = Math.max(1.2, fr.width * (1 - fu * 0.45));
      g.beginPath(); g.arc(fr.x, fr.y, frr, 0, 6.283); g.stroke();
      g.restore();
    }
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!!p.back !== !!backPass) continue;
      var a = clamp(p.life / p.max, 0, 1);
      if (p.shape === 'spvfx') {
        g.save();
        g.globalAlpha = a * 0.95;
        spVfxShape(g, p.spSid, !!p.spF, p.spK || 0, p.x, p.y, p.size, ptNow + (p.rot || 0), 1);
        g.restore();
        continue;
      }
      g.globalAlpha = a;
      g.fillStyle = p.color;
      if (p.shape === 'star') {
        starPath(g, p.x, p.y, p.size * 1.55, 4, p.size * 0.52); g.fill();
      } else if (p.shape === 'square' || p.shape === 'rect') {
        roundRectPath(g, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2, p.size * 0.55); g.fill();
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
      g.font = '400 20px ' + FONT;
      g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.6)';
      g.strokeText(f.text, f.x, f.y); g.fillStyle = f.color; g.fillText(f.text, f.x, f.y);
    }
    g.globalAlpha = 1;
  }

  /* ======================================================================
   *  v35: 물 표면 앞면 레이어 · 수면 연출(퐁당 물결 · 꼬르륵 기포)
   * ==================================================================== */
  function drawWaterFront(t) {
    var lv = curLevel(); if (!lv || !lv.pools || !lv.pools.length) return;
    var g = ctx, now = world ? world.time : t;
    for (var k = 0; k < lv.pools.length; k++) {
      var pool = lv.pools[k];
      if (pool.kind !== 'water') continue;
      if (pool.x + pool.w < cam.x - 160 || pool.x > cam.x + view.w + 160) continue;
      var x = pool.x, y = pool.y, w = pool.w;
      g.save();
      /* 1) 반투명 수면 앞면 띠 — 물속 원숭이의 잠긴 몸 위를 덮어 물속에 푹 잠겨 보이게 한다 */
      var grd = gradLinearCached(g, 'waterFront|' + Math.round(y * 10), 0, y - 3, 0, y + 80,
        0, 'rgba(224,249,255,0.42)', 0.16, 'rgba(132,215,246,0.32)', 0.52, 'rgba(72,168,226,0.19)', 1, 'rgba(40,120,190,0)');   // v83 캐시
      g.fillStyle = grd;
      g.fillRect(x, y - 3, w, 84);
      /* 2) 수면 앞면 물결 하이라이트(밝은 메니스커스) */
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = 'rgba(244,253,255,0.92)'; g.lineWidth = 3.2;
      g.beginPath();
      for (var wx = 0; wx <= w; wx += 12) {
        var wy = y + 1.2 + Math.sin(now * 1.9 + (x + wx) * 0.036) * 3.2;
        if (wx === 0) g.moveTo(x + wx, wy); else g.lineTo(x + wx, wy);
      }
      g.stroke();
      g.strokeStyle = 'rgba(188,236,255,0.48)'; g.lineWidth = 2.0;
      g.beginPath();
      for (var wx2 = 0; wx2 <= w; wx2 += 14) {
        var wy2 = y + 10 + Math.sin(now * 1.55 + (x + wx2) * 0.042 + 1.1) * 2.6;
        if (wx2 === 0) g.moveTo(x + wx2, wy2); else g.lineTo(x + wx2, wy2);
      }
      g.stroke();
      /* 3) 수면 반짝임 점 */
      var glN = Math.max(2, Math.floor(w / 120));
      for (var gi = 0; gi < glN; gi++) {
        var gt = ((now * 0.55 + hash(pool.id * 3.1 + gi * 2.7)) % 1);
        var gx = x + 26 + hash(pool.id * 1.7 + gi * 5.3) * Math.max(10, w - 52);
        var gy = y + 5 + Math.sin(now * 1.9 + gx * 0.036) * 2.4;
        g.fillStyle = 'rgba(255,255,255,' + (0.65 * Math.sin(Math.PI * gt)).toFixed(3) + ')';
        g.beginPath(); g.arc(gx, gy, 2.2 + (gi % 2) * 1.1, 0, 6.283); g.fill();
      }
      g.restore();
    }
  }

  function drawWaterFx(t) {
    var g = ctx, now = world ? world.time : t;
    /* A) 퐁당·출렁임 동심원 물결 */
    for (var ri = 0; ri < ripples.length; ri++) {
      var rp = ripples[ri];
      if (rp.delay > 0) continue;
      var u = 1 - rp.life / rp.max;
      var rr = rp.r0 + (rp.r1 - rp.r0) * (1 - Math.pow(1 - u, 2));
      var ra = clamp(rp.life / rp.max, 0, 1);
      g.save();
      g.globalAlpha = ra * 0.92;
      g.strokeStyle = rp.color; g.lineWidth = Math.max(1.2, rp.width * (1 - u * 0.45));
      g.beginPath(); g.ellipse(rp.x, rp.y, rr, rr * 0.34, 0, 0, 6.283); g.stroke();
      g.restore();
    }
    if (!world) return;
    /* B) 물속 원숭이: 목선 물결 고리 + 꼬르륵 상승 기포(수면에서 톡) + 잔잔한 물속 흔들림 */
    for (var mi = 0; mi < 2; mi++) {
      var m = world.monkeys[mi];
      if (!m || !m.inWater) continue;   // v36: 물속 매달림(구해줘)도 구출될 때까지 기포·꼬르륵을 계속 보여 준다
      var trapped = !!m.hanging;
      var wy = (m.waterY != null && m.waterY > 0) ? m.waterY : (m.y + m.halfH - 40);
      g.save();
      /* 목선 고리(물이 목까지 차오른 느낌의 잔물결) */
      var rw = 27 + Math.sin(now * 4 + m.idx * 1.3) * 3.2;
      g.fillStyle = 'rgba(228,249,255,0.18)';
      g.beginPath(); g.ellipse(m.x, wy + 2, rw, 6.6, 0, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(245,253,255,0.92)'; g.lineWidth = 2.8;
      g.beginPath(); g.ellipse(m.x, wy + 2, rw, 6.6, 0, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(188,234,255,0.55)'; g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(m.x, wy + 3, rw + 15, 8.8, 0, 0, 6.283); g.stroke();
      /* v36: 물속 매달림 — 구출을 기다리는 동안 수면 둘레로 잔잔한 물결 고리가 계속 퍼진다 */
      if (trapped) {
        for (var tr = 0; tr < 2; tr++) {
          var tph = ((now * 0.78 + tr * 0.5 + m.idx * 0.23) % 1);
          var trx = rw + 6 + tph * 30, try2 = (rw + 6 + tph * 30) * 0.30;
          g.strokeStyle = 'rgba(238,251,255,' + (0.52 * (1 - tph)).toFixed(3) + ')'; g.lineWidth = 2.0;
          g.beginPath(); g.ellipse(m.x, wy + 2, trx, try2, 0, 0, 6.283); g.stroke();
        }
      }
      /* 꼬르륵 기포 — 몸속(가슴 부근)에서 수면까지 천천히 올라와 톡 터진다 */
      var startY = Math.max(wy + 20, Math.min(wy + 104, m.y + 8));
      for (var bk = 0; bk < 6; bk++) {
        var ph = ((now * 0.62 + bk * 0.18 + m.idx * 0.31) % 1);
        var bx = m.x + ((bk % 2) ? 1 : -1) * (7 + (bk * 7) % 17) + Math.sin(now * 5.2 + bk * 1.7) * 3.2 * (0.35 + ph);
        var by = startY - ph * (startY - (wy - 1));
        var br = 1.8 + (bk % 3) * 0.9 + ph * 1.2;
        var ba = (1 - ph * 0.72) * (ph < 0.08 ? ph / 0.08 : 1);
        g.fillStyle = 'rgba(214,247,255,' + (0.20 * ba).toFixed(3) + ')';
        g.strokeStyle = 'rgba(238,252,255,' + (0.88 * ba).toFixed(3) + ')'; g.lineWidth = 1.5;
        g.beginPath(); g.arc(bx, by, br, 0, 6.283); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,' + (0.85 * ba).toFixed(3) + ')';
        g.beginPath(); g.arc(bx - br * 0.32, by - br * 0.34, br * 0.28, 0, 6.283); g.fill();
        if (ph > 0.86) {
          var pp = (ph - 0.86) / 0.14;
          g.strokeStyle = 'rgba(242,253,255,' + ((1 - pp) * 0.72).toFixed(3) + ')'; g.lineWidth = 1.6;
          g.beginPath(); g.ellipse(bx, wy + 1, 3 + pp * 7, (3 + pp * 7) * 0.4, 0, 0, 6.283); g.stroke();
        }
      }
      /* 꼬르륵 — 수면 위로 살짝 떠오르며 사라지는 작은 글씨 */
      var gp = (now * 0.46 + m.idx * 0.43) % 1;
      /* 입수 직후 '퐁당!' 순간과 깊게 잠긴 순간에는 글씨를 띄우지 않고, 가슴 높이로 떠오른 뒤에만 '꼬르륵' */
      if (trapped) {
        /* v36: 물속 매달림 — 구출될 때까지 '꼬르륵'이 수면 위에서 잔잔히 둥둥 떠다니며 계속 보인다 */
        var gxp = m.x + (m.idx === 0 ? -38 : 38) + Math.sin(now * 2.6 + m.idx) * 3.5;
        var gyp = wy - 12 + Math.sin(now * 3.4 + m.idx * 0.7) * 2.6;
        g.font = '400 13px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 3.4; g.strokeStyle = 'rgba(8,48,80,0.82)'; g.lineJoin = 'round';
        g.strokeText('꼬르륵', gxp, gyp);
        g.fillStyle = 'rgba(240,253,255,0.97)'; g.fillText('꼬르륵', gxp, gyp);
      } else if (gp < 0.5 && m.waterDepth > 22 && m.waterDepth < 68) {
        var ga = Math.sin(Math.PI * (gp / 0.5));
        var gx2 = m.x + (m.idx === 0 ? -34 : 34) + Math.sin(now * 3 + m.idx) * 3;
        var gy2 = wy - 10 - gp * 10;
        g.font = '400 13px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 3.4; g.strokeStyle = 'rgba(8,48,80,' + (0.82 * ga).toFixed(3) + ')'; g.lineJoin = 'round';
        g.strokeText('꼬르륵', gx2, gy2);
        g.fillStyle = 'rgba(240,253,255,' + Math.min(1, 1.0 * ga).toFixed(3) + ')'; g.fillText('꼬르륵', gx2, gy2);
      }
      g.restore();
    }
  }

  function drawScene(c, t, backdropOnly) {
    drawBackdrop(c, t);
    if (backdropOnly) return;

    // ── 월드 레이어 ──
    setWorldTransform(c.x, c.y);
    var lvS = curLevel();
    var p, k;
    // v25: 화면 근처 바이옴 경계 — 경계에 걸친 기둥을 좌우 바이옴 스타일로 분할 렌더하는 데 쓴다
    var zbS = MJ.themeBoundaries(c.x - 60, c.x + view.w + 60, world && world.startX != null ? world.startX : CFG.START_X, world && world.scoreMult);
    // v23: 용암/물 웅덩이는 발판 몸통 뒤에 깔린다
    if (lvS.pools && lvS.pools.length) {
      for (k = 0; k < lvS.pools.length; k++) {
        var poolS = lvS.pools[k];
        if (poolS.x + poolS.w < c.x - 160 || poolS.x > c.x + view.w + 160) continue;
        drawPool(ctx, poolS, t);
      }
    }
    /* v35: 물속 원숭이는 수면 앞면 레이어보다 뒤에 그린다(물속에 푹 잠김) — 뒤이어 앞면 물결·뗏목·발판이 그 위에 깨끗하게 덮인다 */
    if (world) {
      for (k = 0; k < 2; k++) drawMonkey(world.monkeys[k], t, 'back');
    }
    drawWaterFront(t);
    drawWaterFx(t);
    drawWinds(lvS, t, c);   // v40: 바람·상승 기류 영역(반투명 리본·화살표·잉 목격)
    for (k = 0; k < lvS.platforms.length; k++) {
      p = lvS.platforms[k];
      if (p.x + p.w < c.x - 140 || p.x > c.x + view.w + 140) continue;
      var splP = null;
      for (var zbi = 0; zbi < zbS.length; zbi++) {
        if (zbS[zbi].x > p.x + 2 && zbS[zbi].x < p.x + p.w - 2) { splP = zbS[zbi]; break; }
      }
      drawPlatform(p, t, splP);
    }
    drawZiplines(lvS, t, c);   // v40: 짚라인 기둥·케이블·도르래 손잡이
    drawColorSwitchStructures(lvS, t, c);   // v46: 🔴🔵 색 선택 스위치 — 진입 발판 위 두 패드(반짝 빛무리)
    drawCoopStructures(lvS, t, c);   // v43: 협동·구출 안내 배지·점선 아크·에너지 라인
    drawCatapults(lvS, t, c);   // v47: 🌋 나무 투석기 + 빨간 발사 버튼 패드 + 은은한 금빛 반짝거림
    // v23: 불덩이 간헐천 · 낙석은 발판 앞·원숭이 뒤에 그린다
    drawGeysers(lvS, t, c);
    drawRocks(lvS, t, c);
    drawHazardsV26(lvS, t, c);   // v26: 지상 패트롤 · 물속 헤엄 · 공중 부유 방해물
    if (c.x < 420) drawStartSign(60, lvS.checkpoints[0].y);
    // v13: 체크포인트 깃발은 화면에 그리지 않는다 (도달 저장·부활은 엔진에서 그대로 동작)
    if (lvS.goal && lvS.goal.x > c.x - 320 && lvS.goal.x < c.x + view.w + 320) drawGoal(t);
    if (world) {
      for (k = 0; k < world.bananas.length; k++) {
        var bn = world.bananas[k];
        if (bn.taken) continue;
        if (bn.x < c.x - 60 || bn.x > c.x + view.w + 60) continue;
        drawBanana(bn.x, bn.y, t, bn.id, MJ.isGoldenBanana ? MJ.isGoldenBanana(bn) : !!bn.golden);
      }
      drawRope(t);
      for (k = 0; k < 2; k++) drawMonkeyTrail(world.monkeys[k], t);
      drawParticles(true);    // v36: 스페셜 착지·이륙 버스트(원숭이 뒤 레이어) — 얼굴을 가리지 않는다
      for (k = 0; k < 2; k++) drawMonkey(world.monkeys[k], t, 'front');
      drawParticles(false);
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
  function initHearts() {
    if (!elHearts) return;
    heartEls = Array.prototype.slice.call(elHearts.querySelectorAll('.heart'));
    heartClips = heartEls.map(function (h) { return h.querySelector('.heart-clip'); });
  }
  function fmtNum(n) { return String(Math.max(0, Math.floor(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* v37: ?start=<점수> 테스트 시작 모드 — 안전 범위 0~500000, NaN·음수·비숫자는 무시(0 = 일반 모드) */
  var TEST_START_MAX = 500000;
  function parseTestStartScore(raw) {
    if (raw == null) return 0;
    var s = String(raw).trim();
    if (!/^\d+$/.test(s)) return 0;
    var n = parseInt(s, 10);
    if (!isFinite(n) || n <= 0) return 0;
    if (n > TEST_START_MAX) n = TEST_START_MAX;
    return n;
  }
  /* 이번 세션이 테스트 시작 모드인가 — URL 에 ?start>0 이거나 현재 월드가 테스트 시작으로 시작됐는가.
   *  테스트 세션에서는 랭킹 제출 · 최고 기록(localStorage) · 누적 바나나 저장을 절대 건드리지 않는다. */
  function isTestStartSession() {
    /* v53: ?v53demo=1 시각 검수 모드도 실제 기록·랭킹·광고 카운터를 건드리지 않는다 */
    return (State.testStart || 0) > 0 || !!(world && world.testStartScore > 0) || !!State.rankDemo || !!State.v54Demo || !!State.v55Demo || !!State.v56Demo || !!State.v66Demo;   /* v66: v66demo=1 도 테스트 세션(저장·랭킹 RPC 0) */
  }
  /* v83: 최고 기록 갱신 — updateHud() 가 매 프레임(60Hz) 호출하므로
   *  · 메모리(State.bestScore)와 해금 토스트(checkUnlockToasts)는 즉시(해금 순간 바로),
   *  · localStorage 기록 + 로비 DOM(updateLobbyBest/updateLobbySkinTag)은 1.5초 스로틀(선두 트레일링 coalesce)로 묶는다.
   *  · 게임오버·결과·로비 복귀·visibilitychange·pagehide·freeze 에서 flushBestScore() 로 즉시 반영한다. */
  var BEST_FLUSH_MS = 1500;
  function scheduleBestFlush() {
    if (State.bestFlushTimer) return;   // 이미 예약됨 — 점수가 계속 올라도 1.5초에 1회만 기록
    State.bestFlushTimer = setTimeout(function () { State.bestFlushTimer = null; flushBestScore(); }, BEST_FLUSH_MS);
  }
  function flushBestScore() {
    if (State.bestFlushTimer) { clearTimeout(State.bestFlushTimer); State.bestFlushTimer = null; }
    if (isTestStartSession()) return false;
    if (State.bestScore > State.bestSaved) {
      State.bestSaved = State.bestScore;
      State.bestWrites = (State.bestWrites || 0) + 1;
      try { localStorage.setItem('mj_best_score_v17', String(State.bestSaved)); } catch (e) {}
      updateLobbyBest();
      updateLobbySkinTag();
      return true;
    }
    return false;
  }
  function saveBestScore(score) {
    if (isTestStartSession()) return;   // v37: 테스트 시작 모드 — 실제 최고 기록·해금 토스트를 건드리지 않는다
    if (score > State.bestScore) {
      var prevBest = State.bestScore;
      State.bestScore = score;
      checkUnlockToasts(prevBest, State.bestScore);   // v18: 최고 기록을 넘으면 신규 스킨 해금 토스트(즉시)
    }
    if (State.bestScore > State.bestSaved) scheduleBestFlush();
  }
  function updateHud() {
    if (!world) return;
    var s = MJ.getStats(world);
    // v53 (#27014·#27034): 2인 협동 = 진행 중 점수는 1인과 동일(1.0×) · 최종 점수만 ×2 배지 (온라인 2인일 때만 표시)
    if (elHudMult) {
      var online = State.mode === 'online';
      if (elHudMult.classList.contains('hidden') !== !online) elHudMult.classList.toggle('hidden', !online);
      if (online) {
        var mTxt = '2인 최종 ' + (s.finalScoreMult || 2) + '×';
        if (elHudMult.textContent !== mTxt) elHudMult.textContent = mTxt;
        elHudMult.setAttribute('title', '2인 협동 최종점수 ' + (s.finalScoreMult || 2) + '배');
      }
    }
    // v17: 거리 점수(크게) · 난이도 구간 · 최고 기록 · 바나나/시간 · 하트 3개
    /* v31: ✨ 황금 바나나 피버 칩 — 남은 시간을 0.1초 단위로 표시 */
    if (elHudFever) {
      var fvSec = s.fever || 0;
      var showFever = fvSec > 0.01;
      if (elHudFever.classList.contains('hidden') === showFever) elHudFever.classList.toggle('hidden', !showFever);
      if (showFever) {
        var fTxt = '✨ 피버 ' + fvSec.toFixed(1) + 's';
        if (elHudFever.getAttribute('data-txt') !== fTxt) { elHudFever.innerHTML = v62Fix(fTxt); elHudFever.setAttribute('data-txt', fTxt); }   /* v62 (#28726): 이모티콘 0개 */
      }
    }
    /* v31: 바이옴 진입 토스트 — 새 순서(정글→화산→빙하→단풍→벚꽃봉→달빛 유적)를 플레이어가 알 수 있게 */
    if (State.screen === 'game' && world && world.started && !world.gameOver && typeof cameraFocusX === 'function') {
      var biomeNow = themeNameForWorldX(cameraFocusX());
      if (biomeNow !== State.lastBiome) {
        var hadBiome = !!State.lastBiome;
        State.lastBiome = biomeNow;
        if (hadBiome && MJ.BIOME_LABELS && MJ.BIOME_LABELS[biomeNow]) {
          var bEmo = { jungle: '🌿', volcano: '🌋', snowglacier: '❄️', maple: '🍁', pinkpeaks: '🌸', graveyard: '🌙' }[biomeNow] || '🌍';
          toast(bEmo + ' ' + MJ.BIOME_LABELS[biomeNow] + ' 진입!', 'gold', 1500);   /* v62: toast()가 아이콘으로 치환 */
        }
      }
    } else if (State.screen !== 'game') {
      State.lastBiome = '';
    }
    if (elScore) {
      var scTxt = fmtNum(s.score);
      if (elScore.textContent !== scTxt) elScore.textContent = scTxt;
      if (elScore.getAttribute('data-score') !== String(s.score)) elScore.setAttribute('data-score', String(s.score));
      if (s.finalScore > State.bestScore) saveBestScore(s.finalScore);   // v53: 최고 기록·스킨 해금은 최종 점수 기준
    }
    /* v37: 🧪 테스트 시작 모드 알약 — HUD 아래 작은 안내(테스트가 아니면 숨김) */
    if (elHudTest) {
      var tsN = (world && world.testStartScore) ? world.testStartScore : 0;
      var showTs = tsN > 0;
      if (elHudTest.classList.contains('hidden') !== !showTs) elHudTest.classList.toggle('hidden', !showTs);
      if (showTs) {
        var tsTxt = '🧪 테스트 · ' + fmtNum(tsN) + '점 시작 (랭킹 미등록)';
        if (elHudTest.getAttribute('data-txt') !== tsTxt) { elHudTest.innerHTML = v62Fix(tsTxt); elHudTest.setAttribute('data-txt', tsTxt); }
      }
    }
    if (elBest) {
      var bTxt = fmtNum(State.bestScore);
      if (elBest.textContent !== bTxt) elBest.textContent = bTxt;
    }
    if (elTier) {
      var tTxt = '구간 ' + (s.tier || 1);
      if (elTier.textContent !== tTxt) elTier.textContent = tTxt;
      var hot = (s.tier || 1) >= 2;
      if (elTier.classList.contains('hot') !== hot) elTier.classList.toggle('hot', hot);
      if (elTier.getAttribute('data-tier') !== String(s.tier || 1)) elTier.setAttribute('data-tier', String(s.tier || 1));
    }
    if (elTime) elTime.textContent = fmtTime(s.time);
    if (elBananas) elBananas.textContent = String(s.bananas);
    updateHearts();
  }

  /* v15: 상단 하트 3개 실시간 게이지 — hp를 1.0 단위 3칸으로 나눠 각 하트를 아래에서부터
   *  frac만큼 빨갛게 채운다 (hp=2.65 → 하트1 100% · 하트2 100% · 하트3 65%).
   *  바나나로 회복할 때는 hpShown이 부드럽게 따라 올라가 하트가 차오르는 게 보인다. */
  var HEART_VB_H = 30;
  function updateHearts() {
    if (!elHearts || !heartClips.length) return;
    var maxHp = CFG.MAX_HP || 3.0;
    var hp = clamp(world.hp == null ? maxHp : world.hp, 0, maxHp);
    if (State.hpShown == null) State.hpShown = hp;
    if (hp > State.hpShown + 0.0005) {
      State.hpShown = Math.min(hp, State.hpShown + (hp - State.hpShown) * 0.16 + 0.003);
    } else {
      State.hpShown = hp;
    }
    var shown = State.hpShown;
    for (var hi = 0; hi < heartClips.length; hi++) {
      var frac = clamp(shown - hi, 0, 1);
      var clip = heartClips[hi];
      if (clip) {
        var hgt = HEART_VB_H * frac;
        var hStr = hgt.toFixed(2);
        var yStr = (HEART_VB_H - hgt).toFixed(2);
        if (clip.getAttribute('height') !== hStr) clip.setAttribute('height', hStr);
        if (clip.getAttribute('y') !== yStr) clip.setAttribute('y', yStr);
      }
      var he = heartEls[hi];
      if (he) {
        var isPart = frac > 0.001 && frac < 0.999;
        he.classList.toggle('partial', isPart);
        he.classList.toggle('empty', frac <= 0.001);
        // 하트 1개 미만(부활 불가 위험)이면 마지막으로 남은 하트(0번째)가 은은하게 맥박
        he.classList.toggle('danger', hp < 1.0 && hi === 0);
      }
    }
    var hpStr = hp.toFixed(2);
    if (elHearts.getAttribute('data-hp') !== hpStr) elHearts.setAttribute('data-hp', hpStr);
    var healing = performance.now() < State.heartHealUntil;
    if (elHearts.classList.contains('heal') !== healing) elHearts.classList.toggle('heal', healing);
  }

  /* ======================================================================
   *  v18: 오리지널 스킨 해금 · 로비 프리뷰 · 월간 시즌 랭킹
   * ==================================================================== */
  var SEASON_KEY_STORE = { key: '', label: '' };
  function currentSeasonKey() { return MJ.seasonKey(Date.now()); }

  /* v63 (#28919): 스페셜 스킨 보유 여부 — 상점 번들·단품 · 쿠폰/추천 보유 목록 · 룰렛 0.1% 한정 */
  function specialSkinOwned(id) {
    if (id === 'sp_royal' && State.gachaSkinOwned) return true;
    if (id === 'sp_astro_sp' && State.shop && State.shop.starterPurchased) return true;
    return !!(State.shop && State.shop.ownedSkins && State.shop.ownedSkins.indexOf(id) >= 0);
  }
  /* v63: ?unlock=1 은 세션 한정 특별 해금(저장 X) — 일반 세션은 보유(owned)만 */
  function specialSkinUnlockedGame(id) {
    return MJ.specialSkinUnlocked(id, { sessionUnlock: !!State.unlockAll, owned: specialSkinOwned(id) });
  }
  function skinUnlockedGame(id) {
    var sk = MJ.skinById(id);
    if (sk.isSpecial) return specialSkinUnlockedGame(sk.id);
    return MJ.skinUnlocked(id, State.bestScore);
  }

  function loadSkinState() {
    var id = 'explorer';
    /* v34: 누적 바나나 복원 (v53: 지갑 마이그레이션에 쓰인다) */
    try {
      var tb = parseInt(localStorage.getItem('mj_total_bananas_v34') || '0', 10);
      if (isFinite(tb) && tb > 0) State.totalBananas = tb;
    } catch (e0) {}
    loadV53State();   // v53: 바나나 지갑 · 사다리 해금 목록 · 가챠권/스킨 보유 · 미션 · 상점/광고 상태 복원
    loadV54State();   // v54: 얼굴색 적용·얼굴/성별 변경권 장수 복원
    couponLoadState(); // v55: 쿠폰 수령 기록 · 쿠폰 해금 스킨 목록 복원(상점 보유 목록에 연동)
    referralLoadState(); // v56: 친구 초대 대기 코드 · 내 코드/상태 캐시 복원
    loadAccountXpV66();  // v66: 누적 점수 계정 EXP 복원 (mj_account_xp_v66)
    try {
      var saved = localStorage.getItem('mj_skin_v18');
      /* v32: 'astro' 는 스페셜 스킨 예약으로 무료 사다리에서 빠졌다 — 저장돼 있으면 탐험가로 안전 폴백 */
      if (saved === 'astro') saved = 'explorer';
      /* v63 (#28919): 과거 버전에서 잠긴 스페셜 스킨으로 저장돼 있고 보유하지 않았다면 안전하게 explorer 폴백 */
      if (saved && MJ.isSpecialSkin(saved)) {
        if (specialSkinUnlockedGame(saved)) id = saved; else saved = 'explorer';
      } else if (saved && MJ.skinUnlocked(saved, State.bestScore)) id = MJ.skinById(saved).id;
    } catch (e) {}
    State.skinId = id;
    /* v30/v34/v53: 저장된 털 색 복원 — 미해금(잠김) 색은 'brown'으로 안전 폴백 */
    try {
      var savedFur = localStorage.getItem('mj_fur_v30');
      State.furId = MJ.effectiveFurId(MJ.normFurId(savedFur || 'auto'), furCtx());
    } catch (e2) { State.furId = 'auto'; }
    /* v44: 장착 스킨에 맞게 털 색 정규화 — 네이티브 스킨은 4색 중 가장 가까운 색, 일반 스킨은 전용색을 일반 팔레트로 */
    var nfLoad = furForSkinId(State.skinId, State.furId);
    State.furId = nfLoad;
    try { localStorage.setItem('mj_fur_v30', nfLoad); } catch (e2b) {}
    /* v34: 스페셜 스킨 성별 선택 복원 (v63: 'couple' 등 구 값은 normGender 가 'm'으로 안전 마이그레이션) */
    try { State.spGender = MJ.normGender(localStorage.getItem('mj_sp_gender_v34') || 'm'); } catch (e3) { State.spGender = 'm'; }
    // 이미 최고 기록으로 해금된 스킨은 해금 토스트를 다시 띄우지 않는다
    var un = MJ.unlockedSkins(State.bestScore);
    for (var i = 0; i < un.length; i++) State.unlockShown[un[i]] = true;
  }
  function updateLobbyBest() {
    if (elLobbyBest) elLobbyBest.textContent = fmtNum(State.bestScore);
  }
  function updateLobbySeason() {
    /* v53: 주간 시즌(매주 월요일 00:00 KST 리셋) 배지 + 카운트다운(D-N HH:MM) */
    /* v61 (#28714): 🏆 이모지 → 3D ico_rank.png 아이콘은 HTML 에, 텍스트만 갱신 */
    var txt = MJ.weeklyBadgeText(Date.now()).replace(/^🏆\s*/, '');
    if (elSeasonBadgeTxt) elSeasonBadgeTxt.textContent = txt;
    else if (elSeasonBadge) elSeasonBadge.textContent = txt;
    if (elRankSeason) {
      elRankSeason.innerHTML = v62Fix('🏆 ' + MJ.weeklySeasonKey(Date.now()) + ' · ' + MJ.weeklyRangeShortLabel(Date.now()) + ' · <b>' + MJ.weeklyCountdown(Date.now()) + '</b>' + (State.rankDemo ? ' <span class="rank-demo-flag">DEMO</span>' : ''));
    }
    updateLobbyHud();
  }
  function updateLobbyHud() {
    if (elLobbyBananas) elLobbyBananas.textContent = fmtNum(State.bananas || 0);
    var tickets = State.tickets || 0;
    if (elLobbyTickets) {
      elLobbyTickets.textContent = String(tickets);
      /* v58: 룰렛 티켓 1장 이상이면 황금·빨강 뱃지로 강조 */
      elLobbyTickets.classList.toggle('hot', tickets >= 1);
    }
    if (elLobbyMissionCount) {
      var nowMs = Date.now();
      var ms = MJ.missionStatus(State.missions, nowMs);
      var doneN = 0, claimable = false;
      for (var i = 0; i < ms.length; i++) {
        if (ms[i].done) doneN++;
        if (ms[i].done && !ms[i].claimed) claimable = true;
      }
      /* v58: 완료/수령 가능한 미션이 있으면 빨간 알림 점 (올클리어 가챠권 포함) */
      if (MJ.missionAllDone(State.missions, nowMs) && !(State.missions && State.missions.allClearClaimed)) claimable = true;
      elLobbyMissionCount.textContent = doneN + '/' + ms.length;
      elLobbyMissionCount.classList.toggle('ready', claimable);
      if (elLobbyMissionDot) elLobbyMissionDot.classList.toggle('hidden', !claimable);
    }
  }
  function updateLobbyUI() { updateLobbyBest(); updateLobbySeason(); updateLobbySkinTag(); updateLobbyHud(); updateLobbyAccountLevel(); }
  function updateLobbySkinTag() {
    var sk = MJ.skinById(State.skinId);
    if (elLobbySkinName) elLobbySkinName.innerHTML = sk.isSpecial ? ('<span class="sp-rare-name">' + escHtml(MJ.specialSkinDisplayName(sk.id, currentGender())) + '</span>') : escHtml(sk.name);   /* v62 (#28734): 스페셜 스킨명 연보라 반짝이 · v64 (#29062): 현재 선택 성별 표기 ○○(남)/○○(여) */
    paintLobbySkinFace();
    var nx = MJ.nextLockedSkin(State.bestScore);
    /* v31: 상단 왼쪽 해금 상태 배지 + 진행 게이지 · v61 (#28671·#28714): 이모지 없이 인라인 SVG 아이콘 + ??? */
    if (elLobbySkinNext) {
      elLobbySkinNext.textContent = nx ? ('다음 ??? · ' + fmtNum(nx.unlock) + '점') : '모든 스킨 해금!';
      var line = elLobbySkinNext.parentNode;
      var box = line && line.parentNode;
      if (box && box.classList) box.classList.toggle('all-unlocked', !nx);
    }
    if (elLobbyUnlockBar) {
      elLobbyUnlockBar.style.width = nx ? Math.round(MJ.skinProgress(nx.id, State.bestScore) * 100) + '%' : '100%';
    }
  }

  function showUnlockToast(sk) {
    if (!sk || State.unlockShown[sk.id]) return;
    State.unlockShown[sk.id] = true;
    toast('🎉 신규 스킨 해금! ' + sk.name + ' — 로비에서 장착해 보세요!', 'gold', 2800);
    if (Audio.unlock) Audio.unlock();
    if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderSkinGrid();
  }
  function checkUnlockToasts(prevBest, newBest) {
    var list = MJ.newlyUnlockedSkins(prevBest, newBest);
    for (var i = 0; i < list.length; i++) showUnlockToast(list[i]);
  }

  function equipSkin(id) {
    var sk = MJ.skinById(id);
    if (!skinUnlockedGame(sk.id)) {
      /* v61 (#28671): 잠긴 기본 스킨 클릭 → 이름 숨김 토스트 + 부드러운 UI 잠금음 */
      if (Audio.uiDenied) Audio.uiDenied();
      toast('🔒 최고 ' + fmtNum(sk.unlock) + '점 달성 시 해금돼요!', 'warn', 2200);
      return false;
    }
    State.skinId = sk.id;
    if (!isV54StorageLocked()) { try { localStorage.setItem('mj_skin_v18', sk.id); } catch (e) {} }   /* v63: ?unlock=1 등 테스트 세션은 영구 저장 X */
    /* v44: 스킨에 맞게 현재 털 색 정규화(네이티브 4색 ↔ 일반 20색) */
    var nfSkin = furForSkinId(sk.id, State.furId);
    if (nfSkin !== State.furId) {
      State.furId = nfSkin;
      try { localStorage.setItem('mj_fur_v30', nfSkin); } catch (eN) {}
      if (world && world.monkeys) {
        for (var nfi = 0; nfi < world.monkeys.length; nfi++) {
          if (State.mode === 'online' && nfi !== State.localIndex) continue;
          if (world.monkeys[nfi]) world.monkeys[nfi].furId = nfSkin;
        }
      }
    }
    Audio.click();
    updateLobbySkinTag();
    renderFurPalette();
    renderSkinGrid();
    return true;
  }

  /* v34: 누적 바나나(평생 수집량 — 통계·호환용) — v53부터 털 색 해금은 '보유 지갑 + 사다리' 규칙 */
  var TOTAL_BANANAS_KEY = 'mj_total_bananas_v34';
  function addTotalBananas(n) {
    n = Math.max(0, Math.floor(n || 0));
    if (!n) return State.totalBananas;
    State.totalBananas = (State.totalBananas || 0) + n;
    try { localStorage.setItem(TOTAL_BANANAS_KEY, String(State.totalBananas)); } catch (e) {}
    if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderFurPalette();
    else updateFurProgress();
    return State.totalBananas;
  }
  function setTotalBananas(total) {   /* 복원·검수용 */
    State.totalBananas = Math.max(0, Math.floor(Number(total) || 0));
    try { localStorage.setItem(TOTAL_BANANAS_KEY, String(State.totalBananas)); } catch (e) {}
    if (MJ.normFurId(State.furId) !== 'auto' && !MJ.furUnlocked(State.furId, furCtx())) {
      State.furId = MJ.effectiveFurId(State.furId, furCtx());
      try { localStorage.setItem('mj_fur_v30', State.furId); } catch (e2) {}
    }
    if (elSkinModal && !elSkinModal.classList.contains('hidden')) renderFurPalette(); else updateFurProgress();
    return State.totalBananas;
  }
  function updateFurProgress() {
    if (!elFurProgress) return;
    if (State.unlockAll) { elFurProgress.innerHTML = v62Fix('전체 해금 테스트(?unlock=1)'); return; }   /* v64: 우측 끝 잘림 0 — 문구 축약 */
    var nxId = MJ.furLadderNextLocked(State.furUnlockedList);
    if (!nxId) { elFurProgress.innerHTML = v62Fix('🍌 보유 ' + fmtNum(State.bananas) + ' · 모든 털 색 해금!'); return; }
    var nx = MJ.furById(nxId);
    elFurProgress.innerHTML = v62Fix('🍌 보유 ' + fmtNum(State.bananas) + ' / 다음 ' + nx.name + ' ' + fmtNum(MJ.furLadderCost(nxId)) + '개');
  }
  function updateFurLadderHint() {
    if (!elFurLadderHint) return;
    elFurLadderHint.textContent = '· 왼쪽부터 순서대로 — 이전 색을 해금해야 다음 색이 열려요 · 잠긴 색을 누르면 바로 해금!';
  }

  /* ======================================================================
   *  v53 — 바나나 경제 · 가챠 룰렛 · 일일 미션 · 상점/광고/부활 (로컬 저장·UI)
   * ==================================================================== */
  var K_BANANAS = 'mj_bananas_v53', K_FUR_UNLOCK = 'mj_fur_unlocked_v53', K_TICKETS = 'mj_tickets_v53',
      K_GACHA_SKIN = 'mj_gacha_skin_v53', K_GACHA_AD = 'mj_gacha_ad_v53',
      K_MISSIONS = 'mj_missions_v53', K_SHOP = 'mj_shop_v53', K_AD_STATE = 'mj_ad_state_v53',
      K_WEEKLY_LOCAL = 'mj_local_weekly_v53';
  var KST_MS = 9 * 60 * 60 * 1000, DAY_MS_V53 = 24 * 60 * 60 * 1000;
  /* 털 색 해금 문맥 — ?unlock=1 이면 전체 해금({all:true}), 평소엔 해금 목록 배열 */
  function furCtx() { return State.unlockAll ? { all: true } : (State.furUnlockedList || ['brown']); }
  function readJSONKey(key, fb) {
    try { var raw = localStorage.getItem(key); if (!raw) return fb; var v = JSON.parse(raw); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function writeJSONKey(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
  function loadV53State() {
    /* 지갑 — 키가 없으면(첫 v53 실행) 기존 누적 바나나를 보유 재화로 이어받는다 */
    try {
      var rawB = localStorage.getItem(K_BANANAS);
      if (rawB != null && isFinite(parseInt(rawB, 10))) State.bananas = Math.max(0, parseInt(rawB, 10));
      else State.bananas = Math.max(0, Math.floor(State.totalBananas || 0));
    } catch (e1) { State.bananas = 0; }
    var lst = readJSONKey(K_FUR_UNLOCK, ['brown']);
    if (Object.prototype.toString.call(lst) !== '[object Array]') lst = ['brown'];
    var clean = ['brown'];
    for (var i = 0; i < lst.length; i++) {
      if (typeof lst[i] === 'string' && clean.indexOf(lst[i]) < 0 && MJ.furLadderIndex(lst[i]) >= 0) clean.push(lst[i]);
    }
    State.furUnlockedList = clean;
    State.tickets = Math.max(0, parseInt(localStorage.getItem(K_TICKETS) || '0', 10) || 0);
    State.gachaSkinOwned = localStorage.getItem(K_GACHA_SKIN) === '1';
    var ga = readJSONKey(K_GACHA_AD, null);
    State.gachaAd = (ga && typeof ga === 'object') ? { day: String(ga.day || ''), adsUsed: Math.max(0, parseInt(ga.adsUsed, 10) || 0) } : { day: '', adsUsed: 0 };
    State.missions = MJ.normMissionState(readJSONKey(K_MISSIONS, null), Date.now());
    var sh = readJSONKey(K_SHOP, null);
    State.shop = { starterPurchased: !!(sh && sh.starterPurchased), ownedSkins: (sh && Object.prototype.toString.call(sh.ownedSkins) === '[object Array]') ? sh.ownedSkins.slice() : [],
      singleSkinId: (sh && typeof sh.singleSkinId === 'string' && (MJ.SKIN_SINGLE_CHOICES || []).indexOf(sh.singleSkinId) >= 0) ? sh.singleSkinId : 'sp_dracula' };
    var ads = readJSONKey(K_AD_STATE, null);
    State.adState = { runsCompleted: Math.max(0, parseInt(ads && ads.runsCompleted, 10) || 0), runsSinceAd: Math.max(0, parseInt(ads && ads.runsSinceAd, 10) || 0) };
    saveBananas(); saveFurUnlocked(); saveTickets(); saveGachaState(); saveGachaAd(); saveMissions(); saveShop(); saveAdState();
  }
  /* v55: 테스트 세션(?start=·?v55demo=1·?v54demo=1·?v53demo=1·?unlock=1 등)은 실제 저장을 절대 하지 않는다 */
  function saveBananas() { if (isV54StorageLocked()) return; try { localStorage.setItem(K_BANANAS, String(Math.max(0, Math.floor(State.bananas || 0)))); } catch (e) {} }
  function saveFurUnlocked() { if (isV54StorageLocked()) return; writeJSONKey(K_FUR_UNLOCK, State.furUnlockedList || ['brown']); }
  function saveTickets() { if (isV54StorageLocked()) return; try { localStorage.setItem(K_TICKETS, String(Math.max(0, Math.floor(State.tickets || 0)))); } catch (e) {} }
  function saveGachaState() { if (isV54StorageLocked()) return; try { localStorage.setItem(K_GACHA_SKIN, State.gachaSkinOwned ? '1' : '0'); } catch (e) {} }
  function saveGachaAd() { if (isV54StorageLocked()) return; writeJSONKey(K_GACHA_AD, State.gachaAd); }
  function saveMissions() { if (isV54StorageLocked()) return; writeJSONKey(K_MISSIONS, State.missions); }
  function saveShop() { if (isV54StorageLocked()) return; writeJSONKey(K_SHOP, State.shop); }
  function saveAdState() { if (isV54StorageLocked()) return; writeJSONKey(K_AD_STATE, State.adState); }
  /* ======================================================================
   *  v66 (#29236) — 🏆 누적 점수 계정 레벨링 (+20% 복리)
   *   · 사용자 지시: "도달한거리가 아니라 성취감있도록 많이 플레이하고 그거리를 합산한 점수로 레벨링을 했으면 좋겠어
   *                   1만단위로 1레벨 그 이후에는 복리계산으로 20%씩늘어나는거야"
   *   · 판 종료(게임오버) 때 그 판의 최종 기록 점수(2인 협동 = 최종 ×2)를 EXP로 합산 → localStorage mj_account_xp_v66.
   *   · 1판에 정확히 1회(부활 후에는 늘어난 점수 델타만) — 테스트/데모 세션은 절대 적립·저장하지 않는다.
   *   · 인게임 난이도 구간(구간 N)과는 완전히 별개 — 기존 tierForScore·생성·물리 로직 무변경.
   * ==================================================================== */
  var K_ACCOUNT_XP_V66 = 'mj_account_xp_v66';
  var V66_DEMO_LOBBY_XP = 37200;    // ?v66demo=1 로비: Lv.4 (36,400 누적 + 800 / 17,280)
  var V66_DEMO_RUN_BEFORE = 8800;   // ?v66demo=1 게임오버 연출: Lv.1 (8,800 / 10,000)
  var V66_DEMO_RUN_GAIN = 6800;     // → 15,600 = Lv.2 (5,600 / 12,000 · 46.67%)
  function accountXpLocked() { return isV54StorageLocked() || isTestStartSession(); }
  function loadAccountXpV66() {
    var v = 0;
    /* 읽기는 항상 허용(테스트·데모 세션에서도 내 실제 Lv.를 보여 줌) — 쓰기만 accountXpLocked 로 차단 */
    try { v = MJ.normAccountXp(localStorage.getItem(K_ACCOUNT_XP_V66)); } catch (e) { v = 0; }
    State.accountXp = Math.max(0, Math.floor(v || 0));
    if (State.v66Demo) State.accountXp = V66_DEMO_LOBBY_XP;
  }
  function saveAccountXpV66() {
    if (accountXpLocked()) return;
    try { localStorage.setItem(K_ACCOUNT_XP_V66, String(Math.max(0, Math.floor(State.accountXp || 0)))); } catch (e) {}
  }
  function accountLevelNow() { return MJ.accountLevelInfo(State.accountXp); }
  /* 판 종료 EXP 적립 — 한 판에서 한 번만(부활 후 델타). 반환: {before,after,gained,leveledUp,levelsGained,skipped} */
  function grantAccountXpForRun(runFinalScore) {
    var score = Math.max(0, Math.floor(Number(runFinalScore) || 0));
    if (State.v66Demo) {
      if (State.lastAccountGrant) return State.lastAccountGrant;   // 데모: 한 판에 한 번만 연출(저장 0)
      var dr = MJ.applyAccountXp(V66_DEMO_RUN_BEFORE, V66_DEMO_RUN_GAIN);
      State.lastAccountGrant = dr;
      State.runXpBanked = 1;
      return dr;
    }
    if (accountXpLocked()) {
      State.lastAccountGrant = { before: State.accountXp, after: State.accountXp, gained: 0, leveledUp: false, levelsGained: 0, skipped: true };
      return State.lastAccountGrant;
    }
    var already = Math.max(0, Math.floor(State.runXpBanked || 0));
    if (score <= already) {
      State.lastAccountGrant = { before: State.accountXp, after: State.accountXp, gained: 0, leveledUp: false, levelsGained: 0 };
      return State.lastAccountGrant;
    }
    var res = MJ.applyAccountXp(State.accountXp, score - already);
    State.accountXp = res.after;
    State.runXpBanked = score;
    State.lastAccountGrant = res;
    saveAccountXpV66();
    updateLobbyAccountLevel();
    return res;
  }
  /* 로비 계정 레벨 칩 — Lv.N + 미니 EXP 진행 바(현재 / 필요) */
  function updateLobbyAccountLevel() {
    var info = accountLevelNow();
    if (elAccLvBadge) elAccLvBadge.textContent = 'Lv.' + info.level;
    if (elAccLvFill) elAccLvFill.style.width = Math.max(0, Math.min(100, info.pct)).toFixed(2) + '%';
    if (elAccLvText) elAccLvText.textContent = fmtNum(info.curXp) + ' / ' + fmtNum(info.needXp);
    if (elAccLvChip) {
      elAccLvChip.setAttribute('data-lv', String(info.level));
      elAccLvChip.setAttribute('title', '계정 Lv.' + info.level + ' · 누적 ' + fmtNum(info.totalXp) + '점 · 다음 레벨까지 ' + fmtNum(Math.max(0, info.needXp - info.curXp)) + '점');
    }
  }
  function showAccountLevelToast() {
    var info = accountLevelNow();
    try { Audio.click(); } catch (e) {}
    toast('계정 Lv.' + info.level + ' · 누적 ' + fmtNum(info.totalXp) + '점 · 다음 레벨까지 ' + fmtNum(Math.max(0, info.needXp - info.curXp)) + '점', 'gold', 2600);
  }
  /* 게임오버 카드 — +EXP 적립 · 애니메이션 진행 바 · LEVEL UP! 연출 */
  function renderGameOverAccountXp(grant) {
    if (!elGoAcc) return;
    var g = grant || State.lastAccountGrant || { before: State.accountXp, after: State.accountXp, gained: 0, leveledUp: false, levelsGained: 0 };
    var beforeInfo = MJ.accountLevelInfo(g.before), afterInfo = MJ.accountLevelInfo(g.after);
    elGoAcc.classList.toggle('levelup', !!g.leveledUp);
    elGoAcc.classList.toggle('skipped', !!g.skipped);
    if (elGoAccLv) elGoAccLv.textContent = 'Lv.' + afterInfo.level;
    if (elGoAccGain) elGoAccGain.textContent = g.skipped ? '테스트 세션 · EXP 미적립' : ('+' + fmtNum(g.gained) + ' EXP');
    if (elGoAccUp) {
      elGoAccUp.classList.toggle('hidden', !g.leveledUp);
      elGoAccUp.textContent = g.leveledUp ? ('LEVEL UP! Lv.' + beforeInfo.level + ' → Lv.' + afterInfo.level) : '';
      if (g.leveledUp) { elGoAccUp.classList.remove('pop'); void elGoAccUp.offsetWidth; elGoAccUp.classList.add('pop'); }
    }
    if (elGoAccCur) elGoAccCur.textContent = fmtNum(afterInfo.curXp) + ' / ' + fmtNum(afterInfo.needXp);
    if (elGoAccNext) elGoAccNext.textContent = '다음 레벨까지 ' + fmtNum(Math.max(0, afterInfo.needXp - afterInfo.curXp)) + '점';
    if (elGoAccNote) elGoAccNote.textContent = State.v66Demo ? 'v66demo=1 · 데모 연출 (저장 안 함)' : '';
    if (elGoAccFill) {
      var fromPct = g.leveledUp ? 0 : beforeInfo.pct;
      elGoAccFill.classList.remove('fill-anim');
      elGoAccFill.style.width = Math.max(0, Math.min(100, fromPct)).toFixed(2) + '%';
      void elGoAccFill.offsetWidth;
      elGoAccFill.classList.add('fill-anim');
      elGoAccFill.style.width = Math.max(0, Math.min(100, afterInfo.pct)).toFixed(2) + '%';
    }
    if (g.leveledUp) {
      setTimeout(function () { try { if (Audio.levelUp) Audio.levelUp(); else if (Audio.unlock) Audio.unlock(); } catch (e) {} }, 320);
    }
  }
  /* ======================================================================
   *  v54 — 🎨 얼굴색 프리셋(8종) · 🎫 얼굴색 변경권 · ⚥ 성별 변경권 (로컬 저장·UI)
   *   · 테스트 모드(?start=·?v53demo=1·?v54demo=1·?unlock=1 등)에서는 저장값·장수·지갑을 일절 건드리지 않는다.
   * ==================================================================== */
  var K_FACE_TONE = 'mj_face_tone_v54', K_FACE_TICKETS = 'mj_face_tickets_v54', K_GENDER_TICKETS = 'mj_gender_tickets_v54';
  var K_GENDER_CHOSEN_V63 = 'mj_gender_chosen_v63';
  var K_NICK_V61 = 'mj_nick', K_NICK_TICKETS_V61 = 'mj_nick_tickets_v61';
  function isV54StorageLocked() {
    if (State.testStart > 0 || State.rankDemo || State.unlockAll || State.v54Demo || State.v55Demo || State.v56Demo || State.v66Demo || State.coopDemo || State.colorDemo || State.catDemo || State.twinDemo || State.syncDemo || State.elevDemo) return true;
    try {
      var q = new URLSearchParams(location.search);
      if (parseTestStartScore(q.get('start')) > 0) return true;
      var sq = (q.get('start') || '').trim().toLowerCase();
      if (sq === 'color' || sq === 'catapult' || sq === 'twin' || sq === 'sync' || sq === 'elev') return true;
      var flags = ['v53demo', 'v54demo', 'v55demo', 'v56demo', 'v66demo', 'unlock', 'coop', 'catapult', 'twin', 'sync', 'elev'];
      for (var i = 0; i < flags.length; i++) { var v = (q.get(flags[i]) || '').trim().toLowerCase(); if (v === '1' || v === 'true' || v === 'on') return true; }
      var cq = (q.get('color') || '').trim().toLowerCase();
      if (cq === '1' || cq === 'true' || cq === 'on' || cq === 'blue' || cq === 'red' || cq === 'fire' || cq === 'water') return true;
    } catch (e) {}
    return false;
  }
  function loadV54State() {
    try {
      var ft = localStorage.getItem(K_FACE_TONE);
      State.faceTone = MJ.normFaceToneId(ft || 'default');
      State.faceTickets = Math.max(0, parseInt(localStorage.getItem(K_FACE_TICKETS) || '0', 10) || 0);
      State.genderTickets = Math.max(0, parseInt(localStorage.getItem(K_GENDER_TICKETS) || '0', 10) || 0);
      State.genderChosen = localStorage.getItem(K_GENDER_CHOSEN_V63) === '1';
    } catch (e) { State.faceTone = 'default'; State.faceTickets = 0; State.genderTickets = 0; State.genderChosen = false; }
    State.facePreview = null; State.genderPreview = null;
  }
  function saveV54State() {
    if (isV54StorageLocked()) return;   // 테스트 세션: 저장값·장수 절대 미변경
    try {
      localStorage.setItem(K_FACE_TONE, MJ.normFaceToneId(State.faceTone));
      localStorage.setItem(K_FACE_TICKETS, String(Math.max(0, Math.floor(State.faceTickets || 0))));
      localStorage.setItem(K_GENDER_TICKETS, String(Math.max(0, Math.floor(State.genderTickets || 0))));
      localStorage.setItem(K_GENDER_CHOSEN_V63, State.genderChosen ? '1' : '0');
    } catch (e) {}
  }
  function currentFaceTone() { return MJ.normFaceToneId(State.facePreview || State.faceTone); }
  function currentGender() { return MJ.normGender(State.genderPreview || State.spGender); }
  function addFaceTickets(n) {
    State.faceTickets = Math.max(0, Math.floor(State.faceTickets || 0)) + Math.max(0, Math.floor(Number(n) || 0));
    saveV54State(); updateLobbyHud(); renderFacePalette();
    return State.faceTickets;
  }
  function addGenderTickets(n) {
    State.genderTickets = Math.max(0, Math.floor(State.genderTickets || 0)) + Math.max(0, Math.floor(Number(n) || 0));
    saveV54State(); updateLobbyHud(); renderGenderUI();
    return State.genderTickets;
  }
  /* ======================================================================
   *  v61 — ✏️ 닉네임 변경권 · 저장 닉네임 (mj_nick · mj_nick_tickets_v61)
   *   · 로비 편집 입력창 제거 → 표시 칩 클릭으로 모달 오픈
   *   · 최초 1회 설정은 무료 · 저장된 닉네임을 바꿀 때만 변경권 1장 소모
   *   · 테스트/데모 세션(nickStorageLocked)에서는 저장값·장수 미변경
   * ==================================================================== */
  var NICK = { open: false, mode: 'change', pendingAction: '' };
  function nickStorageLocked() { return isV54StorageLocked(); }
  function getSavedNick() {
    var v = '';
    try { v = String(State.savedNick || (elNick && elNick.value) || '').replace(/\s+/g, ' ').trim().slice(0, 10); } catch (e) { v = ''; }
    return v;
  }
  function loadNickState() {
    try {
      var n = String(localStorage.getItem(K_NICK_V61) || '').replace(/\s+/g, ' ').trim().slice(0, 10);
      State.savedNick = n;
      State.nickTickets = Math.max(0, parseInt(localStorage.getItem(K_NICK_TICKETS_V61) || '0', 10) || 0);
    } catch (e) { State.savedNick = ''; State.nickTickets = 0; }
    if (elNick) elNick.value = State.savedNick;
    renderNickChip();
  }
  function saveNickState() {
    if (nickStorageLocked()) return;
    try {
      if (State.savedNick) localStorage.setItem(K_NICK_V61, State.savedNick); else localStorage.removeItem(K_NICK_V61);
      localStorage.setItem(K_NICK_TICKETS_V61, String(Math.max(0, Math.floor(State.nickTickets || 0))));
    } catch (e) {}
  }
  function addNickTickets(n) {
    State.nickTickets = Math.max(0, Math.floor(State.nickTickets || 0)) + Math.max(0, Math.floor(Number(n) || 0));
    saveNickState();
    if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal();
    if (NICK.open) renderNickModal();
    renderNickChip();
    return State.nickTickets;
  }
  function setNickTickets(n) {
    State.nickTickets = Math.max(0, Math.floor(Number(n) || 0)); saveNickState();
    if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal();
    if (NICK.open) renderNickModal();
    renderNickChip();
    return State.nickTickets;
  }
  function renderNickChip() {
    if (!elNickChip) return;
    var saved = getSavedNick();
    elNickChip.classList.toggle('set', !!saved);
    if (saved) {
      if (elNickChipText) elNickChipText.innerHTML = '<span class="nick-chip-label">닉네임</span> <b>' + escHtml(saved) + '</b>';
      if (elNickChipEdit) elNickChipEdit.classList.remove('hidden');
    } else {
      if (elNickChipText) elNickChipText.textContent = '닉네임 설정 (첫 1회 무료)';
      if (elNickChipEdit) elNickChipEdit.classList.add('hidden');
    }
  }
  function openNickModal(pendingAction) {
    Audio.init(); Audio.click();
    if (!elNickModal) return;
    var saved = getSavedNick();
    NICK.open = true; NICK.mode = saved ? 'change' : 'first';
    if (pendingAction) NICK.pendingAction = pendingAction;
    elNickModal.classList.remove('hidden');
    if (elNickInput) elNickInput.value = '';
    renderNickModal();
    try { if (elNickInput) elNickInput.focus(); } catch (e) {}
  }
  function closeNickModal(resetPending) {
    NICK.open = false;
    if (resetPending !== false) NICK.pendingAction = '';
    if (elNickModal) elNickModal.classList.add('hidden');
  }
  function updateNickModalCount() {
    if (!elNickInputCount || !elNickInput) return;
    var len = String(elNickInput.value || '').length;
    elNickInputCount.textContent = len + '/10';
    elNickInputCount.classList.toggle('full', len >= 10);
  }
  function renderNickModal() {
    if (!elNickModal || !NICK.open) return;
    var saved = getSavedNick();
    var first = !saved;
    var tk = State.nickTickets || 0;
    if (elNickCurrentRow) elNickCurrentRow.classList.toggle('hidden', first);
    if (elNickCurrentName) elNickCurrentName.textContent = saved || '—';
    if (elNickModalTitle) elNickModalTitle.textContent = first ? '닉네임 설정' : '닉네임 변경';
    if (elNickRule) {
      elNickRule.textContent = first ? '첫 1회 닉네임 설정은 무료예요! (공백 제외 1~10자)' : '닉네임을 바꾸려면 변경권 1장이 필요해요 (같은 닉네임은 차감 0) · 공백 제외 1~10자';
      elNickRule.classList.toggle('free', first);
    }
    if (elNickTickets) elNickTickets.textContent = String(tk);
    if (elNickZero) elNickZero.classList.toggle('hidden', first || tk > 0);
    if (elBtnNickSubmit) {
      elBtnNickSubmit.textContent = first ? '무료로 설정하기' : '변경권 1장 사용';
      elBtnNickSubmit.disabled = (!first && tk < 1);
    }
    updateNickModalCount();
  }
  function submitNickModal() {
    if (!NICK.open) return null;
    var raw = elNickInput ? elNickInput.value : '';
    var v = MJ.nicknameValidate(raw);
    if (!v.ok) {
      var msg = v.reason === 'empty' ? '닉네임을 입력해 주세요!' : (v.reason === 'too_long' ? '닉네임은 10자 이하로 입력해 주세요!' : '사용할 수 없는 문자가 들어 있어요!');
      toast('✏️ ' + msg, 'warn', 2200);
      try { if (elNickInput) elNickInput.focus(); } catch (e) {}
      return null;
    }
    var saved = getSavedNick();
    if (saved) {
      if (v.nickname === saved) { toast('지금 쓰고 있는 닉네임이에요 — 변경권은 차감되지 않아요', 'warn', 2200); renderNickModal(); return null; }
      if ((State.nickTickets || 0) < 1) { renderNickModal(); toast('✏️ 닉네임 변경권이 없어요 — 상점에서 ₩600으로 구매할 수 있어요!', 'warn', 2400); return null; }
      closeNickModal();
      openV54Confirm('nick', v.nickname);
      return null;
    }
    /* 최초 1회 — 무료 등록 */
    var res = MJ.nicknameChangeApply({ savedNick: '', nickTickets: State.nickTickets }, v.nickname, { testMode: nickStorageLocked() });
    if (!res.ok) return null;
    var pa = NICK.pendingAction;
    State.savedNick = res.nextNick;
    if (elNick) elNick.value = State.savedNick;
    saveNickState();
    closeNickModal();
    renderNickChip(); updateLobbyUI();
    Audio.click(); if (Audio.unlock) Audio.unlock();
    toast('🎉 닉네임이 「' + State.savedNick + '」로 설정되었어요! (첫 1회 무료)', 'gold', 2600);
    if (pa === 'quick') setTimeout(function () { startQuickMatch(); }, 0);
    else if (pa === 'create') setTimeout(function () { createRoom(); }, 0);
    else if (pa === 'join') setTimeout(function () { joinRoom(); }, 0);
    return res;
  }
  function updateLocalMonkeyFace() {
    if (!world || !world.monkeys) return;
    var ft = currentFaceTone();
    for (var i = 0; i < world.monkeys.length; i++) {
      if (State.mode === 'online' && i !== State.localIndex) continue;
      if (world.monkeys[i]) world.monkeys[i].faceTone = ft;
    }
    if (State.mode === 'online' && net.channel) { try { sendLocalState(); } catch (e) {} }
  }
  function monkeyFaceTone(idx) {
    if (world && world.monkeys && world.monkeys[idx]) {
      if (State.mode === 'online' && idx !== State.localIndex) return MJ.normFaceToneId(world.monkeys[idx].faceTone);
      return currentFaceTone();
    }
    return currentFaceTone();
  }
  function addBananas(n) {
    n = Math.max(0, Math.floor(Number(n) || 0));
    if (!n) return State.bananas;
    State.bananas = Math.max(0, Math.floor(State.bananas || 0)) + n;
    saveBananas(); updateLobbyHud();
    return State.bananas;
  }
  function setBananas(n) { State.bananas = Math.max(0, Math.floor(Number(n) || 0)); saveBananas(); updateLobbyHud(); return State.bananas; }
  function addTickets(n) {
    State.tickets = Math.max(0, Math.floor(State.tickets || 0)) + Math.max(0, Math.floor(Number(n) || 0));
    saveTickets(); updateLobbyHud();
    return State.tickets;
  }
  function setTickets(n) { State.tickets = Math.max(0, Math.floor(Number(n) || 0)); saveTickets(); updateLobbyHud(); return State.tickets; }
  function setFurUnlockedList(lst) {
    var clean = ['brown'];
    (lst || []).forEach(function (id) { if (clean.indexOf(id) < 0 && MJ.furLadderIndex(id) >= 0) clean.push(id); });
    State.furUnlockedList = clean; saveFurUnlocked(); updateFurProgress();
    return clean;
  }
  /* KST 00:00 일일 리셋 — 미션 3종 · 보상형 광고 가챠권(하루 2장) */
  function updateDailyRollover() {
    var now = Date.now();
    var ms = MJ.normMissionState(State.missions, now);
    if (!State.missions || State.missions.day !== ms.day) { State.missions = ms; saveMissions(); }
    var ga = MJ.gachaDailyAdState(State.gachaAd, now);
    if (!State.gachaAd || State.gachaAd.day !== ga.day) { State.gachaAd = { day: ga.day, adsUsed: 0 }; saveGachaAd(); }
  }
  function dailyResetLeftText() {
    var now = Date.now();
    var next = (Math.floor((now + KST_MS) / DAY_MS_V53) + 1) * DAY_MS_V53 - KST_MS;
    var left = Math.max(0, next - now);
    var h = Math.floor(left / 3600000), m = Math.floor((left % 3600000) / 60000);
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  /* v52: 스킨 종류에 맞는 털 색 정규화 — 스페셜 6테마(차이 키잉)도 일반 20색(+화이트·핫핑크) 그대로 쓴다 */
  function furForSkinId(skinId, furId) {
    if (MJ.isDiffColorSkin(skinId)) return MJ.normFurId(furId);
    return MJ.normalFurForSkin(furId);
  }
  /* v30/v34/v53: 털 색 팔레트 — '스킨 기본' 칩 + 20색 사다리 스와치(가로 스크롤·잠금 배지·단가표시) */
  function furLabelFor(skinId, fid) {
    var nid = MJ.normFurId(fid);
    if (nid === 'auto') {
      var sk = MJ.skinById(skinId);
      var df = MJ.furById(MJ.defaultFurForSkin(sk.id));
      return '스킨 기본 · ' + df.name;
    }
    return MJ.furById(nid).name;
  }
  function renderFurPalette() {
    updateFurProgress();
    updateFurLadderHint();
    if (!elFurPalette) return;
    var cur = MJ.effectiveFurId(State.furId, furCtx());
    var html = '<button type="button" class="fur-chip' + (cur === 'auto' ? ' active' : '') + '" data-fur="auto" title="스킨 기본 — 스킨마다 어울리는 고유 털 색" role="radio" aria-checked="' + (cur === 'auto') + '">✨ 스킨 기본</button>';
    for (var li = 0; li < MJ.FUR_LADDER_IDS.length; li++) {
      var id = MJ.FUR_LADDER_IDS[li];
      var c = MJ.furById(id);
      var on = cur === c.id;
      var unlocked = State.unlockAll || MJ.furLadderIsUnlocked(c.id, State.furUnlockedList);
      var cost = MJ.furLadderCost(id);
      var info = MJ.furLadderInfo(id, State.furUnlockedList, State.bananas);
      var can = !unlocked && !State.unlockAll && info.canUnlock;
      var tip;
      if (unlocked) tip = c.name + (li === 0 ? ' — 무료 기본색' : ' — 해금됨');
      else if (State.unlockAll) tip = c.name + ' — 전체 해금 테스트';
      else if (!info.prevUnlocked) tip = c.name + ' — 이전 색 「' + MJ.furById(info.prevId).name + '」을 먼저 해금해야 열려요';
      else if (can) tip = c.name + ' — 바나나 ' + fmtNum(cost) + '개로 지금 해금하기!';
      else tip = c.name + ' — 바나나 ' + fmtNum(cost) + '개 필요 (' + fmtNum(info.needMore) + '개 더 모으세요)';
      var costCls = li === 0 ? 'free' : (unlocked ? 'done' : (can ? 'next' : ''));
      var costTxt = li === 0 ? '무료' : (unlocked ? '✓' : fmtNum(cost));
      html += '<div class="fur-lad-item" data-lad="' + li + '">' +
        '<button type="button" class="fur-swatch' + (on ? ' active' : '') + (unlocked ? '' : ' locked') + (can ? ' can' : '') + '" data-fur="' + c.id + '" data-locked="' + (unlocked ? '0' : '1') + '" data-need="' + cost + '" data-cost="' + cost + '" data-can="' + (can ? '1' : '0') + '" data-step="' + li + '" style="background:' + c.hex + '" title="' + tip + '" aria-label="' + tip + '" aria-checked="' + on + '" role="radio">' +
        (unlocked ? '' : '<span class="fur-lock" aria-hidden="true">' + (can ? '✨' : '🔒') + '</span>') + '</button>' +
        '<span class="fur-cost ' + costCls + '">' + costTxt + '</span></div>';
    }
    elFurPalette.innerHTML = v62Fix(html);
    var btns = elFurPalette.querySelectorAll('[data-fur]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener('click', function () { equipFur(this.getAttribute('data-fur')); });
    }
    if (elFurCurName) elFurCurName.textContent = furLabelFor(State.skinId, State.furId);
    /* 선택된 스와치가 레일 가운데 오도록 부드럽게 스크롤 */
    var act = elFurPalette.querySelector('.fur-swatch.active, .fur-chip.active');
    if (act && elSkinModal && !elSkinModal.classList.contains('hidden')) {
      var target = act.offsetLeft - (elFurPalette.clientWidth - act.offsetWidth) / 2;
      try { elFurPalette.scrollTo({ left: Math.max(0, target), behavior: 'smooth' }); } catch (e3) { elFurPalette.scrollLeft = Math.max(0, target); }
    }
  }
  /* v53: 털 색 선택 + 순차 사다리 해금(원클릭 해금 + 축하 이펙트) */
  function equipFur(id) {
    var nid = MJ.normFurId(id);
    var fid = furForSkinId(State.skinId, nid);
    if (fid !== 'auto' && !MJ.furUnlocked(fid, furCtx())) {
      if (State.unlockAll) return false;
      var finfo = MJ.furLadderInfo(fid, State.furUnlockedList, State.bananas);
      var fname = MJ.furById(fid).name;
      if (!finfo.prevUnlocked) {
        Audio.uiDenied ? Audio.uiDenied() : null;   // v61 (#28624): 인게임 "어이!" 대신 부드러운 UI 잠금음
        toast('🔒 이전 색 「' + MJ.furById(finfo.prevId).name + '」을 먼저 해금해야 「' + fname + '」이 열려요!', 'warn', 2600);
        return false;
      }
      if (finfo.needMore > 0) {
        Audio.uiDenied ? Audio.uiDenied() : null;   // v61 (#28624): 인게임 "어이!" 대신 부드러운 UI 잠금음
        toast('🍌 「' + fname + '」 해금까지 바나나 ' + fmtNum(finfo.needMore) + '개 더 필요해요! (' + fmtNum(finfo.cost) + '개 · 보유 ' + fmtNum(State.bananas) + '개)', 'warn', 2600);
        return false;
      }
      /* 원클릭 해금 */
      var res = MJ.unlockFurColor(fid, State.furUnlockedList, State.bananas);
      if (!res.ok) return false;
      State.furUnlockedList = res.unlocked;
      State.bananas = res.wallet;
      saveFurUnlocked(); saveBananas();
      State.furId = fid;
      try { localStorage.setItem('mj_fur_v30', fid); } catch (e) {}
      if (world && world.monkeys) {
        for (var mi = 0; mi < world.monkeys.length; mi++) {
          if (State.mode === 'online' && mi !== State.localIndex) continue;
          if (world.monkeys[mi]) world.monkeys[mi].furId = fid;
        }
      }
      if (Audio.unlock) Audio.unlock();
      Audio.click();
      toast('🎉 새 털 색 「' + fname + '」 해금! 🍌 -' + fmtNum(res.cost), 'gold', 2600);
      renderFurPalette(); renderSkinGrid(); updateLobbyHud();
      var nel = elFurPalette.querySelector('[data-fur="' + fid + '"]');
      if (nel) nel.classList.add('just-unlocked');
      return true;
    }
    if (State.furId === fid) { Audio.click(); return true; }
    State.furId = fid;
    try { localStorage.setItem('mj_fur_v30', fid); } catch (e) {}
    Audio.click();
    if (world && world.monkeys) {
      /* v37: 내가 조종하는 원숭이(들)에 즉시 적용 — 1인 모드는 P1·P2 둘 다 */
      for (var mi2 = 0; mi2 < world.monkeys.length; mi2++) {
        if (State.mode === 'online' && mi2 !== State.localIndex) continue;
        if (world.monkeys[mi2]) world.monkeys[mi2].furId = fid;
      }
    }
    renderFurPalette();
    renderSkinGrid();
    return true;
  }

  /* ======================================================================
   *  v54: 🎨 얼굴 색깔 8종 스와치 — 무제한 무료 미리보기 · 적용 시 변경권 1장
   * ==================================================================== */
  function faceToneName(id) { return MJ.faceToneById(id).name; }
  function renderFacePalette() {
    if (!elFacePalette) return;
    var applied = MJ.normFaceToneId(State.faceTone);
    var preview = currentFaceTone();
    var html = '';
    for (var i = 0; i < MJ.FACE_TONES.length; i++) {
      var t = MJ.FACE_TONES[i];
      var on = preview === t.id;
      var isApplied = applied === t.id;
      html += '<div class="face-item">' +
        '<button type="button" class="face-swatch' + (on ? ' active' : '') + (isApplied ? ' applied' : '') + (t.id === 'default' ? ' free' : '') + '" data-face="' + t.id + '" style="background:' + t.hex + '" title="' + t.name + (t.free ? ' — 무료 (언제든 무료 복귀)' : ' — 변경권 1장') + '" role="radio" aria-checked="' + on + '" aria-label="' + t.name + '">' +
        (t.free ? '<span class="face-free-badge">무료</span>' : '') + '</button>' +
        '<span class="face-name">' + t.short + '</span></div>';
    }
    elFacePalette.innerHTML = html;
    var btns = elFacePalette.querySelectorAll('[data-face]');
    for (var b = 0; b < btns.length; b++) btns[b].addEventListener('click', function () { previewFaceTone(this.getAttribute('data-face')); });
    updateFaceUI();
  }
  function updateFaceUI() {
    var applied = MJ.normFaceToneId(State.faceTone);
    var preview = currentFaceTone();
    var badge = State.faceTickets || 0;
    if (elFaceTicketBadge) elFaceTicketBadge.innerHTML = v62Fix('🎫 변경권 <b>' + badge + '</b>장');
    if (elFaceCurrentName) elFaceCurrentName.textContent = faceToneName(preview) + (preview !== applied ? ' (미리보기)' : '');
    var changed = preview !== applied;
    var needTicket = changed && preview !== 'default' && badge < 1 && !isV54StorageLocked();
    if (elBtnFaceApply) {
      elBtnFaceApply.disabled = !changed;
      elBtnFaceApply.textContent = !changed ? '적용됨' : (preview === 'default' ? '기본으로 무료 복귀' : '적용하기');
      elBtnFaceApply.classList.toggle('need-ticket', needTicket);
    }
    if (elFacePreviewNote) elFacePreviewNote.textContent = !changed
      ? '현재 적용 중 · 다른 색을 누르면 무료로 미리 볼 수 있어요'
      : (preview === 'default' ? '기본 복숭아로 무료 복귀 — 변경권 소모 0' : '무료 미리보기 중 — 적용 시 변경권 1장 사용 (기본 복귀는 무료)');
    if (elFaceZero) elFaceZero.classList.toggle('hidden', !needTicket);
    /* 스와치 active/applied 표시 갱신 */
    if (elFacePalette) {
      var sw = elFacePalette.querySelectorAll('.face-swatch');
      for (var i = 0; i < sw.length; i++) {
        var id = sw[i].getAttribute('data-face');
        sw[i].classList.toggle('active', id === preview);
        sw[i].classList.toggle('applied', id === applied);
        sw[i].setAttribute('aria-checked', String(id === preview));
      }
    }
  }
  function previewFaceTone(id) {
    var target = MJ.normFaceToneId(id);
    State.facePreview = (target === MJ.normFaceToneId(State.faceTone)) ? null : target;
    Audio.click();
    updateLocalMonkeyFace();
    renderFacePalette();
    renderSkinGrid();
    return currentFaceTone();
  }
  function applyFacePreview() {
    var applied = MJ.normFaceToneId(State.faceTone);
    var target = currentFaceTone();
    if (target === applied) return null;
    if (target === 'default') {
      var resFree = MJ.faceToneApply({ faceTone: applied, faceTickets: State.faceTickets }, 'default', { testMode: isV54StorageLocked() });
      State.faceTone = resFree.faceTone; State.facePreview = null;
      if (resFree.persisted) saveV54State();
      updateLocalMonkeyFace();
      Audio.click(); if (Audio.unlock) Audio.unlock();
      toast('기본 색상으로 무료 복귀했어요!', 'gold', 2200);
      renderFacePalette(); renderSkinGrid(); updateLobbyHud();
      return resFree;
    }
    if ((State.faceTickets || 0) < 1 && !isV54StorageLocked()) {
      updateFaceUI();
      toast('🎫 얼굴색 변경권이 없어요 — 상점(₩1,100) 또는 룰렛(1.0%) 도전으로 받아 보세요!', 'warn', 2600);
      return null;
    }
    openV54Confirm('face', target);
    return null;
  }
  function genderLabel(g) { g = MJ.normGender(g); return g === 'm' ? '남자' : '여자'; }
  function updateGenderPillUI() {
    if (!elSkinGenderRow) return;
    var cur = currentGender();
    var pills = elSkinGenderRow.querySelectorAll('.gender-pill');
    for (var i = 0; i < pills.length; i++) {
      var on = pills[i].getAttribute('data-gender') === cur;
      pills[i].classList.toggle('active', on);
      pills[i].setAttribute('aria-checked', String(on));
    }
  }
  function renderGenderUI() {
    var applied = MJ.normGender(State.spGender);
    var cur = currentGender();
    if (elGenderTicketBadge) elGenderTicketBadge.innerHTML = v62Fix('⚥ 변경권 <b>' + (State.genderTickets || 0) + '</b>장');
    var changed = cur !== applied;
    /* v63 (#28868): 최초 1회(genderChosen !== true)는 무료 확정 → 그 이후 남↔여 변경부터 변경권 1장 */
    var cost = changed ? MJ.genderChangeCostFor({ spGender: applied, genderChosen: State.genderChosen }, cur) : 0;
    if (elBtnGenderApply) {
      elBtnGenderApply.classList.toggle('hidden', !changed);
      elBtnGenderApply.disabled = !changed;
      elBtnGenderApply.textContent = changed ? (cost > 0 ? '변경권 ' + cost + '장 사용' : '무료로 확정') : '적용됨';
    }
    if (elGenderHint) {
      var zero = changed && cost > 0 && (State.genderTickets || 0) < 1 && !isV54StorageLocked();
      elGenderHint.classList.toggle('hidden', !zero);
      var ht = $('gender-hint-text');
      if (ht) ht.textContent = zero ? '성별 변경권이 없어요 — 미리보기 중 (' + genderLabel(cur) + ')' : '';
    }
    updateGenderPillUI();
  }
  function previewGender(g) {
    var target = MJ.normGender(g);
    State.genderPreview = (target === MJ.normGender(State.spGender)) ? null : target;
    Audio.click();
    updateGenderPillUI();
    renderGenderUI();
    renderSkinGrid();
    if (elSkinTabSpecial && State.skinTab === 'special') { updateSpAcquirePreviewGender(); }
    return currentGender();
  }
  function applyGenderPreview() {
    var target = currentGender();
    if (target === MJ.normGender(State.spGender)) return null;
    var cost = MJ.genderChangeCostFor({ spGender: State.spGender, genderChosen: State.genderChosen }, target);
    if (cost > 0 && (State.genderTickets || 0) < cost && !isV54StorageLocked()) {
      updateGenderUI();
      toast('성별 변경권이 없어요 — 상점에서 ₩600으로 구매할 수 있어요!', 'warn', 2600);
      return null;
    }
    openV54Confirm('gender', target);
    return null;
  }
  /* v54: 변경권 사용 확인 팝업 (얼굴색 · 성별 공용) */
  var V54CONFIRM = null;
  function openV54Confirm(kind, target) {
    if (!elV54Confirm) return;
    V54CONFIRM = { kind: kind, target: target };
    if (elV54ConfirmText) {
      if (kind === 'face') elV54ConfirmText.textContent = MJ.faceToneConfirmText(target);
      else if (kind === 'nick') elV54ConfirmText.textContent = MJ.nicknameChangeConfirmText(getSavedNick(), target);
      else {
        var freeFirst = !(State.genderChosen === true);
        elV54ConfirmText.textContent = freeFirst
          ? '성별을 ' + genderLabel(target) + '로 바꿀까요? 첫 1회 성별 변경은 무료로 확정돼요! (이후 남자 ↔ 여자 변경 시 성별 변경권 1장 소모)'
          : '변경권 1장을 사용해 ' + genderLabel(target) + '로 바꿀까요? (미리보기 무제한 · 변경 확정 시 1장 소모)';
      }
    }
    if (elBtnV54ConfirmOk) elBtnV54ConfirmOk.textContent = kind === 'face' ? '변경권 1장 사용' : (kind === 'nick' ? '변경권 1장 사용해 변경' : (kind === 'gender' && !(State.genderChosen === true) ? '무료로 확정' : '변경권 1장 사용해 적용'));
    elV54Confirm.classList.remove('hidden');
  }
  function closeV54Confirm() { V54CONFIRM = null; if (elV54Confirm) elV54Confirm.classList.add('hidden'); }
  function confirmV54() {
    if (!V54CONFIRM) return null;
    var kind = V54CONFIRM.kind, target = V54CONFIRM.target;
    var testMode = isV54StorageLocked();
    if (kind === 'face') {
      var res = MJ.faceToneApply({ faceTone: State.faceTone, faceTickets: State.faceTickets }, target, { testMode: testMode });
      closeV54Confirm();
      if (!res.ok) { toast('🎫 변경권이 부족해요', 'warn', 2200); updateFaceUI(); return res; }
      State.faceTone = res.faceTone; State.faceTickets = res.faceTickets; State.facePreview = null;
      if (res.persisted) saveV54State();
      updateLocalMonkeyFace();
      Audio.click(); if (Audio.unlock) Audio.unlock();
      toast('🎨 얼굴색을 「' + faceToneName(res.faceTone) + '」으로 바꿨어요!' + (res.consumed ? ' 🎫 변경권 -' + res.consumed + '장' : (res.reason === 'free-return' ? ' (무료 복귀)' : '')), 'gold', 2600);
      renderFacePalette(); renderSkinGrid(); updateLobbyHud();
      if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal();
      return res;
    }
    if (kind === 'nick') {
      var rn = MJ.nicknameChangeApply({ savedNick: State.savedNick || '', nickTickets: State.nickTickets }, target, { testMode: testMode });
      closeV54Confirm();
      if (!rn.ok) { toast('✏️ 닉네임 변경권이 부족해요', 'warn', 2200); if (NICK.open) renderNickModal(); return rn; }
      State.savedNick = rn.nextNick || State.savedNick;
      State.nickTickets = rn.nickTickets;
      if (elNick) elNick.value = State.savedNick;
      if (rn.persisted) saveNickState();
      renderNickChip(); updateLobbyUI();
      if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal();
      Audio.click(); if (Audio.unlock) Audio.unlock();
      if (rn.changed) toast('✏️ 닉네임을 「' + State.savedNick + '」로 바꿨어요! 🎫 변경권 -' + rn.consumed + '장 (남은 ' + State.nickTickets + '장)', 'gold', 2800);
      else toast('지금 쓰고 있는 닉네임이에요 — 변경권은 차감되지 않아요', 'warn', 2200);
      return rn;
    }
    if (kind === 'gender') {
      var rg = MJ.genderChangeApply({ spGender: State.spGender, genderTickets: State.genderTickets, genderChosen: State.genderChosen }, target, { testMode: testMode });
      closeV54Confirm();
      if (!rg.ok) { toast('성별 변경권이 부족해요', 'warn', 2200); updateGenderUI(); return rg; }
      State.spGender = rg.spGender; State.genderTickets = rg.genderTickets; State.genderPreview = null;
      if (typeof rg.genderChosen === 'boolean') State.genderChosen = rg.genderChosen;
      if (rg.persisted) { try { localStorage.setItem('mj_sp_gender_v34', State.spGender); } catch (e) {} saveV54State(); }
      updateGenderPillUI(); renderGenderUI(); renderSkinGrid(); updateLobbyHud(); updateLobbySkinTag();   /* v64 (#29062): 로비 스킨 태그도 ○○(남)/(여) 즉시 갱신 */
      updateRouletteGender(); updateReferralGenderThumbs(); paintLobbySkinFace();
      if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal();
      Audio.click(); if (Audio.unlock) Audio.unlock();
      toast('성별을 「' + genderLabel(rg.spGender) + '」로 바꿨어요!' + (rg.consumed ? ' 변경권 -' + rg.consumed + '장' : (rg.reason === 'first-free' ? ' (첫 1회 무료)' : '')), 'gold', 2600);
      return rg;
    }
    closeV54Confirm();
    return null;
  }
  function updateGenderUI() { renderGenderUI(); }

  /* ======================================================================
   *  v53: 가챠 룰렛 모달 (고정 확률 100.0% 공개 · 천장 없음 · 하루 광고 가챠권 2장)
   * ==================================================================== */
  var elRouletteModal = $('roulette-modal'), elRouletteWheel = $('roulette-wheel'), elRouletteTickets = $('roulette-tickets'),
      elRouletteResult = $('roulette-result'), elBtnRouletteSpin = $('btn-roulette-spin'),
      elBtnRouletteAd = $('btn-roulette-ad'), elRouletteAdLeft = $('roulette-ad-left'), elRouletteProbList = $('roulette-prob-list'),
      elRoulettePctTotal = $('roulette-pct-total');
  var elMissionModal = $('mission-modal'), elMissionList = $('mission-list'), elMissionClear = $('mission-clear'), elMissionReset = $('mission-reset');
  var elShopModal = $('shop-modal'), elShopList = $('shop-list'), elShopBananas = $('shop-bananas'), elShopTickets = $('shop-tickets'),
      elShopFaceTickets = $('shop-face-tickets'), elShopGenderTickets = $('shop-gender-tickets'), elShopNickTickets = $('shop-nick-tickets');
  /* v61: ✏️ 닉네임 모달 DOM */
  var elNickModal = $('nick-modal'), elNickModalTitle = $('nick-modal-title'), elNickCurrentRow = $('nick-current-row'),
      elNickCurrentName = $('nick-current-name'), elNickInput = $('nick-input'), elNickInputCount = $('nick-input-count'),
      elNickRule = $('nick-rule'), elNickTickets = $('nick-tickets'), elNickZero = $('nick-zero'),
      elBtnNickSubmit = $('btn-nick-submit'), elBtnNickGotoShop = $('btn-nick-goto-shop');
  /* v63: 첫 프로필 설정 모달 · 잠긴 스페셜 획득처 안내 팝업 DOM */
  var elFpModal = $('first-profile-modal'), elFpNickInput = $('fp-nick-input'), elFpNickCount = $('fp-nick-count'),
      elBtnFpStart = $('btn-fp-start'), elBtnFpClose = $('btn-fp-close');
  /* v71 (#30422 · #30427 · #30456): 📢 비공개 테스트 공지사항 팝업 · 로비 '공지' 다시보기 버튼 · 🚪 인게임 X(나가기) 확인 팝업 DOM */
  var elNoticeModal = $('notice-modal'), elNoticeLaunch = $('notice-launch-date'),
      elBtnNoticeOk = $('btn-notice-ok'), elBtnNoticeToday = $('btn-notice-today'), elBtnLobbyNotice = $('btn-notice');
  var elExitModal = $('exit-confirm-modal'), elBtnExitYes = $('btn-exit-yes'), elBtnExitNo = $('btn-exit-no');
  var elSpAcqModal = $('sp-acquire-modal'), elSpAcqPreview = $('sp-acq-preview'), elSpAcqCharM = $('sp-acq-char-m'), elSpAcqCharF = $('sp-acq-char-f'),
      elSpAcqName = $('sp-acq-name'), elSpAcqChannel = $('sp-acq-channel'),
      elSpAcqTitle = $('sp-acq-title'), elSpAcqDesc = $('sp-acq-desc'), elBtnSpAcqAction = $('btn-sp-acq-action'),
      elBtnSpAcqX = $('btn-sp-acq-x');
  var elRlHeroCharM = $('rl-hero-char-m'), elRlHeroCharF = $('rl-hero-char-f'),
      elInviteMsThumbM = $('invite-ms-thumb-m'), elInviteMsThumbF = $('invite-ms-thumb-f'),
      elInviteRewardSkinImgM = $('invite-reward-skin-m'), elInviteRewardSkinImgF = $('invite-reward-skin-f');
  var elFacePicker = $('face-picker'), elFacePalette = $('face-palette'), elFaceCurrentName = $('face-current-name'),
      elFaceTicketBadge = $('face-ticket-badge'), elFacePreviewNote = $('face-preview-note'), elBtnFaceApply = $('btn-face-apply'),
      elFaceZero = $('face-zero'), elBtnFaceShop = $('btn-face-goto-shop'), elBtnFaceRoulette = $('btn-face-goto-roulette'),
      elGenderTicketBadge = $('gender-ticket-badge'), elBtnGenderApply = $('btn-gender-apply'), elGenderHint = $('gender-hint'),
      elV54Confirm = $('v54-confirm'), elV54ConfirmText = $('v54-confirm-text'), elBtnV54ConfirmOk = $('btn-v54-confirm-ok'), elBtnV54ConfirmCancel = $('btn-v54-confirm-cancel');
  var elLobbyBananas = $('lobby-bananas'), elLobbyTickets = $('lobby-tickets'), elLobbyMissionCount = $('lobby-mission-count'),
      elLobbyMissionDot = $('mission-dot');
  var elBtnGoRevive = $('btn-go-revive'), elGoReviveCount = $('go-revive-count'), elGoReviveStatus = $('go-revive-status');   // v75 (#31273): 하단 문구 제거 → 1/1 배지 + 온라인 1줄 상태
  var elFurLadderHint = $('fur-ladder-hint');
  /* v55: 🎰 원형 회전판(Wheel of Fortune) 룰렛 — 9등분(40° 균등) · DPR Canvas · rAF 감속 회전 */
  var ROUL = {
    open: false, spinning: false, lastResult: null, highlight: -1,
    rot: 0, winIdx: -1, targetIdx: -1, startRot: 0, endRot: 0, spinStartTs: 0, spinDur: 4200,
    pointerKick: 0, lastPointerIdx: -1, lastTickSoundTs: 0, tickCount: 0,
    raf: 0, lastBulbTs: 0, bulbPhase: 0, dpr: 1, cssSize: 292, finishFn: null
  };
  /* v60: 🎡 럭키 룰렛 — 골든 쇼타임 무대 (시안 A)
   *   · 보석 톤 9색 글로시 슬라이스(루비·로열골드·사파이어·에메랄드·자수정·앰버·로즈핑크·터쿼이즈·샴페인골드)
   *   · 24K 골드 베벨 분할선 + 진주 리벳 핀 · 2중 광택 골드 림 · 18개 따뜻한 전구(교대 점멸 체이싱)
   *   · 12시 입체 루비·골드 포인터 플래퍼 · 3D 엠보스드 골드 메달리온(🍌 + SPIN) · 유리 광택 하이라이트 스윕
   *   · 라벨: 얇은 그림자만 얹은 정돈된 3줄(아이콘 · 짧은 이름 · 확률) — sp_royal 칸은 실제 로열 백작 미니 초상화
   *   · 회전각/포인터 정합(gachaWheelTargetRotation · gachaWheelSliceAtPointer)은 v55 그대로 불변 */
  var WHEEL_STYLES = {
    skin:        { inner: '#ffe9a8', mid: '#f2b93a', outer: '#8a5a0a', text: '#3a1e02', sub: '#5c3a08' },   // 0.1% 한정 스킨 — 루비·로열골드
    face_ticket: { inner: '#ffd9f2', mid: '#f07ac0', outer: '#8e2a6e', text: '#3a0a30', sub: '#6a1a56' },   // 1.0% 얼굴권 — 로즈핑크
    jackpot:     { inner: '#d8f4ff', mid: '#4fb8f0', outer: '#0f4f86', text: '#052040', sub: '#0b3a62' },   // 2.0% 1,000 — 사파이어
    banana_xxl:  { inner: '#fff3d2', mid: '#f5d68a', outer: '#9a7420', text: '#3a2904', sub: '#5f4608' },   // 4.5% 500 — 샴페인골드
    banana_xl:   { inner: '#ffd8c8', mid: '#f0684a', outer: '#8a1f18', text: '#3a0a06', sub: '#6a1a12' },   // 9.0% 200 — 루비
    ticket:      { inner: '#e6d8ff', mid: '#a678f0', outer: '#4a2a8a', text: '#1e0c3a', sub: '#3a2270' },   // 12.0% 가챠권 — 자수정
    banana_l:    { inner: '#ccfff4', mid: '#39c6b4', outer: '#0a5a5e', text: '#032a2c', sub: '#0a4448' },   // 18.0% 100 — 터쿼이즈
    banana_m:    { inner: '#d6ffd4', mid: '#4ec46a', outer: '#17602e', text: '#04240f', sub: '#0f4424' },   // 24.0% 50 — 에메랄드
    banana_s:    { inner: '#ffe9c0', mid: '#e8a83c', outer: '#7a4a0e', text: '#3a2004', sub: '#5a3408' }    // 29.4% 20 — 앰버
  };
  var WHEEL_BULBS = 18;
  /* v61 (#28519 #4): 🍌 황금 왕관 바나나 아이콘 — 룰렛 1,000 슬롯 · 확률표 소형 아이콘 공용 */
  var JACKPOT_ICO_SRC = 'assets/ui/ico_banana_jackpot.png?v=20270102v83';
  var JACKPOT_ICO = null, JACKPOT_ICO_OK = false;
  function loadJackpotIcon() {
    var im = new Image();
    im.onload = function () { JACKPOT_ICO = im; JACKPOT_ICO_OK = true; };
    im.onerror = function () { JACKPOT_ICO_OK = false; };
    im.src = JACKPOT_ICO_SRC;
    JACKPOT_ICO = im;
  }
  function jackpotIconReady() { return !!(JACKPOT_ICO_OK && JACKPOT_ICO && JACKPOT_ICO.complete && JACKPOT_ICO.naturalWidth > 0); }
  /* v62 (#28726): 룰렛 회전판 슬라이스·허브 — OS 이모티콘 대신 3D PNG 아이콘을 캔버스에 그린다 */
  var WHEEL_ICOS = { banana: { im: null, ok: false }, ticket: { im: null, ok: false }, skin: { im: null, ok: false } };
  function loadWheelIcons() {
    var m = { banana: 'ico_banana', ticket: 'ico_ticket', skin: 'ico_skin' };
    for (var k in m) {
      if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
      (function (key) {
        var im = new Image();
        im.onload = function () { WHEEL_ICOS[key].im = im; WHEEL_ICOS[key].ok = true; };
        im.onerror = function () { WHEEL_ICOS[key].ok = false; };
        im.src = 'assets/ui/' + m[key] + '.png?v=' + MJ62_VER;
        WHEEL_ICOS[key].im = im;
      })(k);
    }
  }
  function wheelSlotIco(slot) {
    var key = (slot.kind === 'ticket') ? 'ticket' : ((slot.kind === 'face_ticket') ? 'skin' : 'banana');
    var w = WHEEL_ICOS[key];
    return (w && w.ok && w.im && w.im.complete && w.im.naturalWidth > 0) ? w.im : null;
  }
  /* v61 (#28690): 미보유 0.1% 한정 스킨(sp_royal) 초상화 회색조 — grayscale(0.92) × brightness(0.84)
   *   · 오프스크린 캔버스 픽셀 변환으로 한 번 만들어 캐시(사파리/구형 WebView 의 ctx.filter 미지원 호환) */
  var ROYAL_GRAY = { srcImg: null, cv: null, failed: false };
  function royalPortraitGrayCanvas(img) {
    if (ROYAL_GRAY.srcImg === img && ROYAL_GRAY.cv) return ROYAL_GRAY.cv;
    if (ROYAL_GRAY.srcImg === img && ROYAL_GRAY.failed) return null;
    try {
      var cw = 150, ch = 150;
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var g = c.getContext('2d');
      g.drawImage(img, 62, 30, 150, 150, 0, 0, cw, ch);
      var id = g.getImageData(0, 0, cw, ch), d = id.data;
      for (var i = 0; i < d.length; i += 4) {
        var lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        var k = 0.08;   // grayscale(0.92)
        d[i]     = Math.max(0, Math.min(255, (lum + (d[i]     - lum) * k) * 0.84));
        d[i + 1] = Math.max(0, Math.min(255, (lum + (d[i + 1] - lum) * k) * 0.84));
        d[i + 2] = Math.max(0, Math.min(255, (lum + (d[i + 2] - lum) * k) * 0.84));
      }
      g.putImageData(id, 0, 0);
      ROYAL_GRAY = { srcImg: img, cv: c, failed: false };
      return c;
    } catch (e) { ROYAL_GRAY = { srcImg: img, cv: null, failed: true }; return null; }
  }

  function rouletteSlotIndex(slotId) {
    for (var i = 0; i < MJ.GACHA_POOL.length; i++) if (MJ.GACHA_POOL[i].id === slotId) return i;
    return 0;
  }
  function wheelCtx() {
    if (!elRouletteWheel || !elRouletteWheel.getContext) return null;
    var rect = elRouletteWheel.getBoundingClientRect();
    var cssSize = Math.round(rect && rect.width ? rect.width : 0);
    if (!cssSize || cssSize < 10) cssSize = (window.innerWidth <= 520 ? 260 : 292);
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    var px = Math.round(cssSize * dpr);
    if (elRouletteWheel.width !== px || elRouletteWheel.height !== px) { elRouletteWheel.width = px; elRouletteWheel.height = px; }
    ROUL.cssSize = cssSize; ROUL.dpr = dpr;
    var g = elRouletteWheel.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return g;
  }
  function drawRouletteWheelCanvas() {
    var g = wheelCtx();
    if (!g) return;
    var sz = ROUL.cssSize, cx0 = sz / 2, cy0 = sz / 2 + 2;
    var R_out = sz / 2 - 3;
    var R_rim = R_out - 17;
    g.clearRect(0, 0, sz, sz);
    var n = MJ.GACHA_POOL.length, Srad = (Math.PI * 2) / n;
    var rotRad = ROUL.rot * Math.PI / 180;

    /* 0) 무대 뒤 은은한 골드 광휘 */
    var halo = g.createRadialGradient(cx0, cy0, R_rim * 0.86, cx0, cy0, R_out + 8);
    halo.addColorStop(0, 'rgba(255,214,90,0.0)');
    halo.addColorStop(0.5, 'rgba(255,206,84,0.26)');
    halo.addColorStop(1, 'rgba(255,190,60,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(cx0, cy0, R_out + 8, 0, 6.283); g.fill();

    /* 1) 9등분 글로시 보석 슬라이스 */
    for (var i = 0; i < n; i++) {
      var slot = MJ.GACHA_POOL[i];
      var st = WHEEL_STYLES[slot.id] || WHEEL_STYLES.banana_s;
      var a0 = -Math.PI / 2 + i * Srad + rotRad;
      var a1 = a0 + Srad;
      g.beginPath(); g.moveTo(cx0, cy0); g.arc(cx0, cy0, R_rim, a0, a1); g.closePath();
      var grad = g.createRadialGradient(cx0, cy0, R_rim * 0.14, cx0, cy0, R_rim);
      grad.addColorStop(0, st.inner); grad.addColorStop(0.5, st.mid); grad.addColorStop(0.87, st.outer); grad.addColorStop(1, '#2c1a04');
      g.fillStyle = grad; g.fill();
      /* 유리 볼록면 광택 — 슬라이스 양 끝에 밝은/어두운 띠 */
      g.save(); g.clip();
      var e0x = cx0 + Math.cos(a0) * R_rim, e0y = cy0 + Math.sin(a0) * R_rim;
      var e1x = cx0 + Math.cos(a1) * R_rim, e1y = cy0 + Math.sin(a1) * R_rim;
      var ag = g.createLinearGradient(e0x, e0y, e1x, e1y);
      ag.addColorStop(0, 'rgba(255,255,255,0.25)'); ag.addColorStop(0.32, 'rgba(255,255,255,0.03)');
      ag.addColorStop(0.68, 'rgba(0,0,0,0.10)'); ag.addColorStop(1, 'rgba(0,0,0,0.22)');
      g.fillStyle = ag; g.fillRect(cx0 - R_rim, cy0 - R_rim, R_rim * 2, R_rim * 2);
      /* 바깥쪽 곡면 하이라이트 */
      g.beginPath(); g.arc(cx0, cy0, R_rim * 0.90, a0, a1);
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = Math.max(3, R_rim * 0.05); g.stroke();
      g.restore();
    }
    /* 2) 당첨 슬라이스 하이라이트 */
    if (ROUL.winIdx >= 0) {
      var wa0 = -Math.PI / 2 + ROUL.winIdx * Srad + rotRad;
      g.beginPath(); g.moveTo(cx0, cy0); g.arc(cx0, cy0, R_rim, wa0, wa0 + Srad); g.closePath();
      g.fillStyle = 'rgba(255,252,220,0.24)'; g.fill();
      g.strokeStyle = 'rgba(255,248,196,0.95)'; g.lineWidth = 3.4; g.stroke();
    }
    /* 3) 24K 골드 베벨 분할선 + 진주 리벳 핀 */
    var lwBase = Math.max(3.2, R_rim * 0.055);
    for (var di = 0; di < n; di++) {
      var da = -Math.PI / 2 + di * Srad + rotRad;
      var dx2 = Math.cos(da), dy2 = Math.sin(da);
      var x0d = cx0 + dx2 * R_rim * 0.28, y0d = cy0 + dy2 * R_rim * 0.28;
      var x1d = cx0 + dx2 * R_rim, y1d = cy0 + dy2 * R_rim;
      var lg = g.createLinearGradient(x0d, y0d, x1d, y1d);
      lg.addColorStop(0, '#7a4c0c'); lg.addColorStop(0.35, '#ffe79a'); lg.addColorStop(0.62, '#c18318'); lg.addColorStop(1, '#fff3c0');
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0d, y0d); g.lineTo(x1d, y1d); g.strokeStyle = 'rgba(46,26,2,0.62)'; g.lineWidth = lwBase + 2.4; g.stroke();
      g.beginPath(); g.moveTo(x0d, y0d); g.lineTo(x1d, y1d); g.strokeStyle = lg; g.lineWidth = lwBase; g.stroke();
      g.beginPath(); g.moveTo(x0d, y0d); g.lineTo(x1d, y1d); g.strokeStyle = 'rgba(255,253,230,0.72)'; g.lineWidth = 1.1; g.stroke();
      for (var rv = 0; rv < 2; rv++) {
        var rr = R_rim * (rv === 0 ? 0.905 : 0.80);
        var px = cx0 + dx2 * rr, py = cy0 + dy2 * rr;
        var pr = Math.max(2.6, R_rim * 0.032);
        g.beginPath(); g.arc(px, py, pr, 0, 6.283);
        var pg = g.createRadialGradient(px - pr * 0.35, py - pr * 0.4, 0.5, px, py, pr);
        pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.55, '#fff0c0'); pg.addColorStop(1, '#b4771a');
        g.fillStyle = pg; g.fill();
        g.strokeStyle = 'rgba(70,40,6,0.7)'; g.lineWidth = 1; g.stroke();
      }
    }
    /* 4) 슬라이스 라벨 — 정돈된 3줄(아이콘 · 짧은 이름 · 확률) · 얇은 그림자만 */
    var royalImg = (typeof diffBaseImg === 'function') ? diffBaseImg('sp_royal', 'm') : null;
    for (var li2 = 0; li2 < n; li2++) {
      var sl2 = MJ.GACHA_POOL[li2];
      var sty2 = WHEEL_STYLES[sl2.id] || WHEEL_STYLES.banana_s;
      var mid = -Math.PI / 2 + li2 * Srad + Srad / 2 + rotRad;
      var ta = mid + Math.PI / 2;
      if (Math.cos(ta) < 0) ta += Math.PI;
      var rx = Math.cos(mid), ry = Math.sin(mid);
      var ix = cx0 + rx * R_rim * 0.795, iy = cy0 + ry * R_rim * 0.795;
      if (sl2.id === 'skin' && royalImg && royalImg.naturalWidth > 0) {
        /* sp_royal 칸: 실제 로열 백작 미니 초상화 (원형 골드 프레임) · v61 (#28690) 미보유 시 회색조 */
        var ownedRoyal = !!State.gachaSkinOwned;
        var royalGray = ownedRoyal ? null : royalPortraitGrayCanvas(royalImg);
        g.save();
        g.translate(ix, iy); g.rotate(ta);
        var isz = Math.max(23, R_rim * 0.285);
        g.beginPath(); g.arc(0, 0, isz * 0.60, 0, 6.283);
        g.fillStyle = '#fff6d6'; g.fill();
        g.strokeStyle = '#8a5a10'; g.lineWidth = 2.2; g.stroke();
        g.beginPath(); g.arc(0, 0, isz * 0.56, 0, 6.283); g.clip();
        if (royalGray) g.drawImage(royalGray, 0, 0, 150, 150, -isz * 0.56, -isz * 0.64, isz * 1.12, isz * 1.12);
        else if (!ownedRoyal) {
          try { g.filter = 'grayscale(0.92) brightness(0.84)'; } catch (eF) {}
          g.drawImage(royalImg, 62, 30, 150, 150, -isz * 0.56, -isz * 0.64, isz * 1.12, isz * 1.12);
          try { g.filter = 'none'; } catch (eF2) {}
        } else g.drawImage(royalImg, 62, 30, 150, 150, -isz * 0.56, -isz * 0.64, isz * 1.12, isz * 1.12);
        g.restore();
      } else if (sl2.id === 'jackpot' && jackpotIconReady()) {
        /* v61 (#28519 #4): 1,000 칸 — 왕관 쓴 황금 바나나 송이 3D 아이콘 (크게 선명하게) */
        g.save();
        g.translate(ix, iy); g.rotate(ta);
        var jsz = Math.max(26, R_rim * 0.40);
        g.shadowColor = 'rgba(60,28,0,0.45)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
        g.drawImage(JACKPOT_ICO, -jsz * 0.5, -jsz * 0.5, jsz, jsz);
        g.restore();
      } else {
        /* v62 (#28726): 이모티콘 글자 대신 3D 아이콘 그림 */
        var wIco = wheelSlotIco(sl2);
        g.save();
        g.translate(ix, iy); g.rotate(ta);
        if (wIco) {
          var wsz = Math.max(24, R_rim * 0.36);
          g.shadowColor = 'rgba(40,20,0,0.42)'; g.shadowBlur = 4; g.shadowOffsetY = 1.6;
          g.drawImage(wIco, -wsz * 0.5, -wsz * 0.5, wsz, wsz);
        }
        g.restore();
      }
      var lines = [
        { txt: MJ.gachaWheelShortLabel(sl2), r: 0.555, font: '400 ' + Math.max(10, Math.round(R_rim * 0.068)) + 'px ' + FONT, color: sty2.text },
        { txt: sl2.pct.toFixed(1) + '%', r: 0.435, font: '400 ' + Math.max(9.5, Math.round(R_rim * 0.060)) + 'px ' + FONT, color: sty2.sub }
      ];
      for (var ln = 0; ln < lines.length; ln++) {
        var L = lines[ln];
        g.save();
        g.translate(cx0 + rx * R_rim * L.r, cy0 + ry * R_rim * L.r);
        g.rotate(ta);
        g.font = L.font; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.shadowColor = 'rgba(255,250,225,0.65)'; g.shadowBlur = 1.5; g.shadowOffsetY = 0.6;
        g.fillStyle = L.color; g.fillText(L.txt, 0, 0);
        g.restore();
      }
    }
    /* 5) 내부 링 + 2중 광택 골드 림 */
    g.beginPath(); g.arc(cx0, cy0, R_rim, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(58,32,4,0.95)'; g.lineWidth = 3.4; g.stroke();
    var rimGrad = g.createLinearGradient(0, 0, sz, sz);
    rimGrad.addColorStop(0, '#fff9d8'); rimGrad.addColorStop(0.22, '#f6c853'); rimGrad.addColorStop(0.5, '#a96c12'); rimGrad.addColorStop(0.74, '#ffe27a'); rimGrad.addColorStop(1, '#8a5a10');
    g.beginPath(); g.arc(cx0, cy0, R_out - 13, 0, Math.PI * 2);
    g.strokeStyle = rimGrad; g.lineWidth = 15; g.stroke();
    g.beginPath(); g.arc(cx0, cy0, R_out - 20.4, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(72,42,6,0.55)'; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.arc(cx0, cy0, R_out - 6.0, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,250,214,0.9)'; g.lineWidth = 1.8; g.stroke();
    g.beginPath(); g.arc(cx0, cy0, R_out - 1.6, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(56,32,4,0.65)'; g.lineWidth = 1.6; g.stroke();
    /* 6) 전구 림 점 18개 — 좌우 교대 점멸(체이싱) */
    var br = Math.max(3.4, sz * 0.0150);
    for (var bi = 0; bi < WHEEL_BULBS; bi++) {
      var bang = -Math.PI / 2 + (bi * Math.PI * 2) / WHEEL_BULBS;
      var bx = cx0 + Math.cos(bang) * (R_out - 13), by = cy0 + Math.sin(bang) * (R_out - 13);
      var on = (bi % 2 === 0) ? (ROUL.bulbPhase % 2 === 0) : (ROUL.bulbPhase % 2 === 1);
      g.beginPath(); g.arc(bx, by, br + 1.5, 0, 6.283); g.fillStyle = 'rgba(64,36,6,0.92)'; g.fill();
      var bg2 = g.createRadialGradient(bx - br * 0.3, by - br * 0.35, 0.4, bx, by, br);
      if (on) { bg2.addColorStop(0, '#ffffff'); bg2.addColorStop(0.42, '#fff4b0'); bg2.addColorStop(1, '#ff9d00'); }
      else { bg2.addColorStop(0, '#e8c47a'); bg2.addColorStop(0.55, '#a5731e'); bg2.addColorStop(1, '#5a3a08'); }
      g.beginPath(); g.arc(bx, by, br, 0, 6.283); g.fillStyle = bg2;
      if (on) { g.shadowColor = 'rgba(255,214,100,1)'; g.shadowBlur = sz * 0.05; }
      g.fill(); g.shadowBlur = 0;
    }
    /* 7) 3D 엠보스드 골드 메달리온 (🍌 + SPIN) */
    var hubR = Math.max(30, R_rim * 0.285);
    g.beginPath(); g.arc(cx0, cy0 + 1.6, hubR + 3.2, 0, Math.PI * 2); g.fillStyle = 'rgba(36,18,2,0.45)'; g.fill();
    var hubGrad = g.createRadialGradient(cx0 - hubR * 0.35, cy0 - hubR * 0.42, 2, cx0, cy0, hubR * 1.05);
    hubGrad.addColorStop(0, '#fffbe0'); hubGrad.addColorStop(0.35, '#ffd257'); hubGrad.addColorStop(0.72, '#cf8a1a'); hubGrad.addColorStop(1, '#8a5a10');
    g.beginPath(); g.arc(cx0, cy0, hubR, 0, Math.PI * 2); g.fillStyle = hubGrad; g.fill();
    g.strokeStyle = '#4a2a04'; g.lineWidth = 2.6; g.stroke();
    g.beginPath(); g.arc(cx0, cy0, hubR - 4.6, 0, Math.PI * 2); g.strokeStyle = 'rgba(96,58,8,0.78)'; g.lineWidth = 1.7; g.stroke();
    g.beginPath(); g.arc(cx0, cy0, hubR - 6.8, 0, Math.PI * 2); g.strokeStyle = 'rgba(255,250,214,0.82)'; g.lineWidth = 1.4; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    var bbFont = Math.round(hubR * 0.52), spFont = Math.round(hubR * 0.30);
    if (WHEEL_ICOS.banana.ok && WHEEL_ICOS.banana.im) {
      var hbSz = Math.max(22, hubR * 0.78);
      g.shadowColor = 'rgba(60,28,0,0.35)'; g.shadowBlur = 4; g.shadowOffsetY = 1.5;
      g.drawImage(WHEEL_ICOS.banana.im, cx0 - hbSz * 0.5, cy0 - hubR * 0.44 - hbSz * 0.5, hbSz, hbSz);
      g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    }
    g.font = '400 ' + spFont + 'px ' + FONT;
    g.fillStyle = 'rgba(255,244,190,0.85)'; g.fillText('SPIN', cx0 - 0.8, cy0 + hubR * 0.44 - 0.9);
    g.fillStyle = 'rgba(92,54,6,0.92)'; g.fillText('SPIN', cx0 + 0.6, cy0 + hubR * 0.44 + 1.3);
    g.fillStyle = '#3a1c02'; g.fillText('SPIN', cx0, cy0 + hubR * 0.44);
    /* 8) 유리 광택 하이라이트 스윕 (천천히 흐르는 사선 광택) */
    g.save();
    g.beginPath(); g.arc(cx0, cy0, R_rim - 3, 0, Math.PI * 2); g.clip();
    var sweep = ((ROUL.bulbPhase + (ROUL.spinning ? 9 : 0)) % 24) / 24;
    var swx = cx0 + (sweep * 2.4 - 1.2) * R_rim;
    var sg = g.createLinearGradient(swx - R_rim * 0.42, cy0 - R_rim, swx + R_rim * 0.42, cy0 + R_rim);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.16)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(cx0 - R_rim, cy0 - R_rim, R_rim * 2, R_rim * 2);
    g.restore();
    /* 9) 12시 고정 루비·골드 입체 포인터 플래퍼 (경계 통과 시 튕김) */
    var kick = ROUL.pointerKick;
    var py0 = cy0 - R_out + 1 + kick * 4.5;
    g.save();
    g.translate(cx0, py0); g.rotate(kick * 0.12);
    g.beginPath(); g.moveTo(0, 24); g.lineTo(-15, -12); g.lineTo(0, -19); g.lineTo(15, -12); g.closePath();
    var bez = g.createLinearGradient(0, -19, 0, 24);
    bez.addColorStop(0, '#fff7cf'); bez.addColorStop(0.45, '#f2bd45'); bez.addColorStop(1, '#8a5a10');
    g.fillStyle = bez; g.fill(); g.strokeStyle = '#4a2a04'; g.lineWidth = 2.0; g.stroke();
    g.beginPath(); g.moveTo(0, 16); g.lineTo(-9.5, -8); g.lineTo(0, -13.5); g.lineTo(9.5, -8); g.closePath();
    var rub = g.createLinearGradient(-6, -12, 6, 16);
    rub.addColorStop(0, '#ff8a9a'); rub.addColorStop(0.35, '#e21c40'); rub.addColorStop(0.75, '#9c0a24'); rub.addColorStop(1, '#5a0412');
    g.fillStyle = rub; g.fill(); g.strokeStyle = 'rgba(60,4,12,0.8)'; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(-3.2, -7); g.lineTo(0, -11.5); g.lineTo(3.2, -7); g.lineTo(0, 3); g.closePath();
    g.fillStyle = 'rgba(255,255,255,0.34)'; g.fill();
    g.beginPath(); g.moveTo(-5.8, -5.0); g.lineTo(-4.2, -7.6); g.lineTo(-2.2, -6.4); g.closePath();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
    g.restore();
  }
  function renderRouletteWheel() {
    if (!elRouletteWheel) return;
    if (ROUL.open) drawRouletteWheelCanvas();
  }
  function wheelHandleRotation(newRot) {
    var idx = MJ.gachaWheelSliceAtPointer(newRot);
    if (idx !== ROUL.lastPointerIdx) {
      ROUL.lastPointerIdx = idx;
      ROUL.pointerKick = 1;
      ROUL.tickCount++;
      var now = performance.now();
      if (now - ROUL.lastTickSoundTs > 42) {
        ROUL.lastTickSoundTs = now;
        if (Audio.wheelTick) Audio.wheelTick();
      }
    }
  }
  function wheelFrame(ts) {
    if (!ROUL.open) { ROUL.raf = 0; return; }
    ROUL.raf = requestAnimationFrame(wheelFrame);
    if (ts - ROUL.lastBulbTs > 110) { ROUL.lastBulbTs = ts; ROUL.bulbPhase++; }
    if (ROUL.pointerKick > 0) ROUL.pointerKick = Math.max(0, ROUL.pointerKick - 0.14);
    if (ROUL.spinning) {
      var p = Math.max(0, Math.min(1, (ts - ROUL.spinStartTs) / ROUL.spinDur));
      var e = MJ.gachaWheelEase(p);
      var nr = ROUL.startRot + (ROUL.endRot - ROUL.startRot) * e;
      ROUL.rot = nr;
      wheelHandleRotation(nr);
      if (p >= 1) {
        ROUL.rot = ROUL.endRot;
        ROUL.spinning = false;
        var fn = ROUL.finishFn; ROUL.finishFn = null;
        if (fn) fn();
      }
    }
    drawRouletteWheelCanvas();
  }
  function startWheelLoop() {
    if (ROUL.raf) return;
    ROUL.lastBulbTs = 0;
    ROUL.raf = requestAnimationFrame(wheelFrame);
  }
  function stopWheelLoop() {
    if (ROUL.raf) { try { cancelAnimationFrame(ROUL.raf); } catch (e) {} ROUL.raf = 0; }
  }
  function renderRouletteProbList() {
    if (!elRouletteProbList) return;
    var html = '';
    for (var i = 0; i < MJ.GACHA_POOL.length; i++) {
      var c = MJ.GACHA_POOL[i];
      /* v62 (#28726): OS 이모티콘 0개 — 확률표 아이콘도 3D PNG/카툰 SVG로 */
      var ico = (c.id === 'jackpot') ? '<img class="rl-prob-ico" src="' + JACKPOT_ICO_SRC + '" alt="" draggable="false">'
        : (c.kind === 'banana' ? '<img class="rl-prob-ico" src="assets/ui/ico_banana.png?v=' + MJ62_VER + '" alt="" draggable="false">'
          : (c.kind === 'ticket' ? '<img class="rl-prob-ico" src="assets/ui/ico_ticket.png?v=' + MJ62_VER + '" alt="" draggable="false">'
            : (c.kind === 'skin' ? '<img class="rl-prob-ico" src="assets/ui/ico_crown.png?v=' + MJ62_VER + '" alt="" draggable="false">' : v62Icon('skin'))));
      var lbl = c.id === 'skin' ? c.label : c.label;
      html += '<li data-slot="' + c.id + '"><span>' + ico + ' ' + v62Fix(escHtml(lbl)) + '</span><b>' + c.pct.toFixed(1) + '%</b></li>';
    }
    elRouletteProbList.innerHTML = v62Fix(html);
    if (elRoulettePctTotal) elRoulettePctTotal.textContent = MJ.gachaPctTotal().toFixed(1) + '%';
  }
  function rouletteResultHtml(res) {
    if (!res) return '<span>가챠권을 사용해 룰렛을 돌려 보세요!</span>';
    var extra = '';
    if (res.duplicate) extra = ' · 중복 → 🍌 ' + fmtNum(res.paybackBananas) + '개 페이백';
    else if (res.kind === 'skin') extra = ' · 🌟 한정 스킨 획득!';
    else if (res.kind === 'face_ticket') extra = ' · 🎨 얼굴색 변경권 1장 획득!';
    else if (res.kind === 'ticket') extra = ' · 🎟️ +1';
    else extra = ' · 🍌 +' + fmtNum(res.amount);
    return v62Fix('<b>' + res.emoji + ' ' + escHtml(res.label) + '</b><span>' + extra + '</span>');
  }
  function renderRoulette() {
    updateDailyRollover();
    if (!elRouletteModal) return;
    if (elRouletteTickets) elRouletteTickets.textContent = String(State.tickets || 0);
    var adSt = MJ.gachaDailyAdState(State.gachaAd, Date.now());
    if (elRouletteAdLeft) elRouletteAdLeft.textContent = '오늘 ' + adSt.remaining + '/' + adSt.limit;
    if (elBtnRouletteAd) elBtnRouletteAd.disabled = ROUL.spinning || State.adBusy || adSt.remaining <= 0;
    if (elBtnRouletteSpin) elBtnRouletteSpin.disabled = ROUL.spinning || (State.tickets || 0) <= 0;
    if (elRouletteResult) {
      if (ROUL.spinning) {
        elRouletteResult.innerHTML = v62Fix('<b>🎰 룰렛 회전 중…</b><span>잠시만 기다려 주세요!</span>');
        elRouletteResult.classList.remove('win');
      } else {
        elRouletteResult.innerHTML = rouletteResultHtml(ROUL.lastResult || null);
        elRouletteResult.classList.toggle('win', !!ROUL.lastResult);
      }
    }
    renderRouletteWheel();
    renderRouletteProbList();
    /* v61 (#28690): 0.1% 한정 스킨 쇼케이스 배너 — 미보유면 회색조(.rl-unowned) · 보유 시 풀컬러 */
    var hero = elRouletteModal.querySelector('.rl-hero');
    if (hero) { hero.classList.toggle('rl-unowned', !specialSkinOwned('sp_royal')); hero.classList.toggle('rl-owned', specialSkinOwned('sp_royal')); }
    updateRouletteGender();
  }
  function openRouletteModal() {
    Audio.init(); Audio.click();
    if (!elRouletteModal) return;
    if (!JACKPOT_ICO) loadJackpotIcon();
    if (!WHEEL_ICOS.banana.ok) loadWheelIcons();
    ROUL.open = true;
    updateDailyRollover();
    elRouletteModal.classList.remove('hidden');
    renderRoulette();
    startWheelLoop();
  }
  function closeRouletteModal() {
    ROUL.open = false;
    stopWheelLoop();
    if (elRouletteModal) elRouletteModal.classList.add('hidden');
  }

  /* 룰렛 1회전 — roll(0..999)을 주면 결정적(검수용), 없으면 Math.random
   *  v55: 원형 회전판 — 5~6바퀴 + 슬라이스 내 ±8° 오프셋, easeOutQuart 약 4.2초.
   *  테스트 세션(isV54StorageLocked)에서는 지갑·DB 미변경(연출만). */
  function gachaSpin(roll, opts) {
    opts = opts || {};
    if (ROUL.spinning) return null;
    var lockedSession = isV54StorageLocked();
    if ((State.tickets || 0) <= 0 && !lockedSession) {
      if (!opts.silent) { toast('🎟️ 가챠권이 없어요 — 광고를 보거나 미션 올클리어로 받아 보세요!', 'warn', 2400); renderRoulette(); }
      return null;
    }
    if (!lockedSession) { State.tickets = Math.max(0, State.tickets - 1); saveTickets(); }
    var useRoll = (typeof roll === 'number' && isFinite(roll)) ? roll : Math.floor(Math.random() * MJ.gachaWeightTotal());
    /* v53(#26661·#26686): 천장 없음 — 매 회전 고정 확률(GACHA_POOL) */
    var res = MJ.gachaResolve(useRoll, { ownedSkin: State.gachaSkinOwned });
    var targetIdx = rouletteSlotIndex(res.slotId);
    function finish() {
      ROUL.spinning = false;
      ROUL.lastResult = res;
      ROUL.highlight = targetIdx;
      ROUL.winIdx = targetIdx;
      if (lockedSession) {
        /* 테스트 세션: 보상·지갑·저장·DB 미변경 — 결과 연출만 */
        renderRoulette(); updateLobbyHud();
        if (ROUL.open) toast(res.emoji + ' ' + res.label + ' (테스트 세션 · 지급 없음)', 'gold', 2400);
        return;
      }
      if (res.kind === 'skin' && !res.duplicate) State.gachaSkinOwned = true;
      if (res.duplicate) addBananas(res.paybackBananas);
      else if (res.grant && res.grant.bananas) addBananas(res.grant.bananas);
      if (res.grant && res.grant.tickets) addTickets(res.grant.tickets);
      if (res.kind === 'face_ticket' || (res.grant && res.grant.faceTickets)) {
        State.faceTickets = Math.max(0, Math.floor(State.faceTickets || 0)) + (res.grant && res.grant.faceTickets ? res.grant.faceTickets : res.amount || 1);
        saveV54State(); renderFacePalette();
      }
      saveGachaState(); saveBananas(); saveTickets();
      if ((res.kind === 'skin' || res.kind === 'face_ticket') && Audio.unlock) Audio.unlock();
      renderRoulette(); updateLobbyHud();
      if (ROUL.open) {
        var extra = res.duplicate ? ' (중복 🍌 +' + res.paybackBananas + ')' : (res.kind === 'banana' ? ' (🍌 +' + res.amount + ')' : (res.kind === 'ticket' ? ' (🎟️ +1)' : (res.kind === 'face_ticket' ? ' (🎨 얼굴색 변경권 1장 획득!)' : '')));
        toast(res.emoji + ' ' + res.label + extra, (res.kind === 'skin' || res.kind === 'face_ticket') ? 'gold' : 'pink', 2600);
      }
    }
    var turns = 5 + Math.floor(Math.random() * 2);            // 5~6바퀴
    var offset = Math.random() * 16 - 8;                      // 슬라이스 내 ±8° 자연 오프셋
    var span = MJ.gachaWheelTargetRotation(ROUL.rot, targetIdx, offset, turns);
    ROUL.finishFn = finish;
    ROUL.targetIdx = targetIdx;
    ROUL.winIdx = -1;
    ROUL.lastResult = null;
    if (opts.instant) {
      ROUL.rot = span.endRot;
      ROUL.lastPointerIdx = MJ.gachaWheelSliceAtPointer(ROUL.rot);
      finish();
      return res;
    }
    ROUL.spinning = true;
    ROUL.startRot = ROUL.rot;
    ROUL.endRot = span.endRot;
    ROUL.spinStartTs = performance.now();
    ROUL.spinDur = opts.duration || 4200;                       // easeOutQuart 4.2초
    ROUL.lastPointerIdx = MJ.gachaWheelSliceAtPointer(ROUL.rot);
    ROUL.lastTickSoundTs = 0;
    if (elBtnRouletteSpin) elBtnRouletteSpin.disabled = true;
    if (elBtnRouletteAd) elBtnRouletteAd.disabled = true;
    renderRoulette();
    startWheelLoop();
    return res;
  }
  /* 보상형 광고 → 가챠권 1장 (하루 최대 2장 · KST 00:00 리셋 · 구매자 포함 누구나) */
  function rouletteAdTicket() {
    if (State.adBusy || ROUL.spinning) return;
    updateDailyRollover();
    var cur = MJ.gachaDailyAdState(State.gachaAd, Date.now());
    if (cur.remaining <= 0) { toast('📺 오늘 광고 가챠권을 모두 받았어요 (하루 2장 · 00:00 KST 초기화)', 'warn', 2400); renderRoulette(); return; }
    State.adBusy = true; if (elBtnRouletteAd) elBtnRouletteAd.disabled = true;
    var bridge = (typeof window !== 'undefined' && window.AdBridge) ? window.AdBridge : null;
    var pr = bridge ? bridge.rewarded({ placement: 'gacha_ticket' }) : Promise.resolve({ ok: true, rewarded: true, mock: true });
    pr.then(function (res) {
      State.adBusy = false;
      if (!res || !res.ok || !res.rewarded) { toast('광고 시청이 완료되지 않았어요', 'warn', 2000); renderRoulette(); return; }
      var g = MJ.gachaAdGrant(State.gachaAd, Date.now());
      if (!g.ok) { renderRoulette(); return; }
      State.gachaAd = g.state; saveGachaAd();
      addTickets(g.tickets);
      toast('🎟️ 광고 보상으로 가챠권 1장을 받았어요! (오늘 ' + (g.state.adsUsed) + '/' + MJ.GACHA_AD_DAILY_LIMIT + ')', 'gold', 2200);
      renderRoulette(); updateLobbyHud();
    }, function () { State.adBusy = false; toast('광고를 불러오지 못했어요', 'warn', 2000); renderRoulette(); });
  }

  /* ======================================================================
   *  v53: 일일 미션 모달 (매일 00:00 KST 리셋 · 3종 + 올클리어 가챠권 1장)
   * ==================================================================== */
  function openMissionModal() {
    Audio.init(); Audio.click();
    if (!elMissionModal) return;
    updateDailyRollover();
    elMissionModal.classList.remove('hidden');
    renderMissionModal();
  }
  function closeMissionModal() { if (elMissionModal) elMissionModal.classList.add('hidden'); }
  function renderMissionModal() {
    updateDailyRollover();
    if (!elMissionModal) return;
    var now = Date.now();
    var list = MJ.missionStatus(State.missions, now);
    var html = '', doneN = 0;
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.done) doneN++;
      var pct = Math.round(Math.min(1, m.value / m.goal) * 100);
      var btn;
      if (m.claimed) btn = '<button type="button" class="ms-btn" disabled>✓ 수령됨</button>';
      else if (m.done) btn = '<button type="button" class="ms-btn claim" data-mid="' + m.id + '">받기 🍌' + m.rewardBananas + '</button>';
      else btn = '<button type="button" class="ms-btn" disabled>진행 중</button>';
      var mIco = m.id === 'play2' ? 'gamepad' : (m.id === 'collect15' ? 'banana' : 'flag');   /* v62 (#28726): 미션 전용 아이콘 — 게임패드/바나나/체크기 */
      html += '<div class="ms-item' + (m.done ? ' done' : '') + '" data-mid="' + m.id + '">' +
        '<div class="ms-emo">' + v62Icon(mIco, 30) + '</div>' +
        '<div class="ms-info"><b>' + m.title + '</b>' +
        '<div class="ms-bar"><i style="width:' + pct + '%"></i></div>' +
        '<small>' + fmtNum(m.value) + ' / ' + fmtNum(m.goal) + m.unit + ' · 보상 🍌 ' + m.rewardBananas + '개</small></div>' + btn + '</div>';
    }
    elMissionList.innerHTML = v62Fix(html);
    var btns = elMissionList.querySelectorAll('[data-mid]');
    for (var b = 0; b < btns.length; b++) {
      if (btns[b].tagName === 'BUTTON') btns[b].addEventListener('click', function () { claimMission(this.getAttribute('data-mid')); });
    }
    if (elMissionClear) {
      var allDone = MJ.missionAllDone(State.missions, now);
      var cleared = !!(State.missions && State.missions.allClearClaimed);
      var cbtn;
      if (cleared) cbtn = '<button type="button" class="ms-btn" disabled>✓ 수령됨</button>';
      else if (allDone) cbtn = '<button type="button" class="ms-btn claim" id="btn-mission-clear-claim">가챠권 받기 🎟️</button>';
      else cbtn = '<button type="button" class="ms-btn" disabled>3/3 달성 시</button>';
      elMissionClear.className = 'ms-clear' + (allDone ? ' done' : '');
      elMissionClear.innerHTML = v62Fix('<b>🏆 올클리어 보너스 · 가챠권 ' + MJ.DAILY_ALL_CLEAR_TICKETS + '장 <span class="ms-cticket">(' + doneN + '/3)</span></b>' + cbtn);
      var cb = $('btn-mission-clear-claim');
      if (cb) cb.addEventListener('click', function () { claimMissionAllClear(); });
    }
    if (elMissionReset) elMissionReset.textContent = '오늘 미션 · 초기화까지 ' + dailyResetLeftText();
  }
  function claimMission(id) {
    var res = MJ.missionClaim(State.missions, Date.now(), id);
    if (!res.ok) return;
    State.missions = res.state; saveMissions();
    addBananas(res.bananas);
    Audio.click(); if (Audio.unlock) Audio.unlock();
    toast('🎯 미션 완료! 🍌 ' + res.bananas + '개 받았어요', 'gold', 2200);
    renderMissionModal(); updateLobbyHud();
  }
  function claimMissionAllClear() {
    var res = MJ.missionClaimAllClear(State.missions, Date.now());
    if (!res.ok) return;
    State.missions = res.state; saveMissions();
    addTickets(res.tickets);
    Audio.click(); if (Audio.unlock) Audio.unlock();
    toast('🏆 오늘의 미션 올클리어! 🎟️ 가챠권 ' + res.tickets + '장을 받았어요', 'gold', 2600);
    renderMissionModal(); updateLobbyHud();
  }
  /* 판 종료 기록(비테스트): ① 바나나 지갑(증분) ② 일일 미션 ③ 전면광고 빈도(판 수) */
  function bankRunAndProgress() {
    if (!world || isTestStartSession() || State.rankDemo || State.unlockAll) return;
    var s = MJ.getStats(world);
    var delta = Math.max(0, Math.floor((s.bananas || 0) - (State.runBanked || 0)));
    if (delta > 0) {
      State.runBanked = s.bananas;
      addBananas(delta);
    }
    var now = Date.now();
    if (!State.runCounted) {
      State.runCounted = true;
      State.missions = MJ.missionRecordRun(State.missions, now, { score: s.finalScore, bananas: Math.max(0, Math.floor(s.bananas || 0)) });
      saveMissions();
      maybeShowInterstitialAfterRun();
    } else if (delta > 0 || (s.finalScore || 0) > ((State.missions && State.missions.bestScore) || 0)) {
      var ms = MJ.normMissionState(State.missions, now);
      ms.bananas += delta;
      ms.bestScore = Math.max(ms.bestScore, Math.max(0, Math.floor(s.finalScore || 0)));
      State.missions = ms; saveMissions();
    }
    if (elMissionModal && !elMissionModal.classList.contains('hidden')) renderMissionModal();
    updateLobbyHud();
  }
  function bankRunOnLeave() {
    if (!world || isTestStartSession() || State.rankDemo || State.unlockAll) return;
    var s = MJ.getStats(world);
    var delta = Math.max(0, Math.floor((s.bananas || 0) - (State.runBanked || 0)));
    if (delta > 0) {
      State.runBanked = s.bananas;
      addBananas(delta);
    }
  }

  /* ======================================================================
   *  v53: 전면광고 규칙 (앱 시작/로딩 금지 · 첫 1판 스킵 · 이후 3판당 1회 · ₩4,900 영구 0회)
   *  게임오버 → 결과 전환 시점에만 호출한다.
   * ==================================================================== */
  function maybeShowInterstitialAfterRun() {
    if (isTestStartSession() || State.rankDemo) return null;
    var dec = MJ.adInterstitialAfterRun({
      runsCompleted: State.adState.runsCompleted, runsSinceAd: State.adState.runsSinceAd,
      ownedRemoveAds: !!State.shop.starterPurchased
    });
    State.adState = dec.state; saveAdState();
    RANK.lastAdDecision = dec;
    if (!dec.show) return dec;
    /* v53 온라인 2인: 전면광고 차례면 '다시하기'를 눌렀을 때 상대와 동시 대기 배리어 안에서 시청한다
     *  (광고제거 구매자 ↔ 일반 유저가 섞여도 한쪽이 먼저 출발하지 않도록) */
    if (State.mode === 'online') { net.pendingInterstitial = true; return dec; }
    if (State.adBusy || State.interstitialBusy) return dec;
    var bridge = (typeof window !== 'undefined' && window.AdBridge) ? window.AdBridge : null;
    if (!bridge) return dec;
    /* v74 (#31029): 전면광고 락은 전용 인터스티셜 락(State.interstitialBusy)으로 분리하고, 성공·실패·거부·예외·무응답까지
     *  모든 종료 경로에서 즉시 락을 풀고 updateGameOverReviveUI() 를 다시 계산한다.
     *  v73은 콜백에서 State.adBusy=false 만 하고 버튼 상태를 갱신하지 않아 1인 모드에서 '광고 보고 이어하기'가
     *  영구 비활성(disabled)으로 고착됐다(2인은 0.5초 타이머가 간신히 풀어 줬다). */
    State.interstitialBusy = true;
    var settled = false, safeTimer = null;
    var releaseInterstitial = function () {
      if (settled) return;
      settled = true;
      if (safeTimer) clearTimeout(safeTimer);
      State.interstitialBusy = false;
      updateGameOverReviveUI();
    };
    safeTimer = setTimeout(releaseInterstitial, INTERSTITIAL_SAFE_TIMEOUT_MS);
    try {
      var ipr = bridge.interstitial({ placement: 'gameover_result' });
      if (ipr && typeof ipr.then === 'function') ipr.then(releaseInterstitial, releaseInterstitial);
      else releaseInterstitial();
    } catch (err) { releaseInterstitial(); }
    return dec;
  }

  /* ======================================================================
   *  v53: 보상형 광고 부활 — 판당 1회, 직전 안전 발판(체크포인트)에서 하트 3개(전체)로 (v75 #31333)
   * ==================================================================== */
  function updateGameOverReviveUI() {
    if (!elBtnGoRevive) return;
    var testS = isTestStartSession() || State.rankDemo;
    var av = MJ.reviveAvailable({ reviveUsed: State.reviveUsed }, testS);
    var show = av.available && !!world && !!world.gameOver;
    elBtnGoRevive.classList.toggle('hidden', !show);
    elBtnGoRevive.disabled = !show || State.adBusy || State.interstitialBusy;
    var main = '📺 광고 보고 이어하기', note = '';
    if (show) {
      if (State.mode === 'online') {
        var b = evalCoopBarrier();
        var myWant = net.adLocal.want, rWant = net.adRemote.want;
        if (myWant === 'revive') {
          if (b && b.phase === 'both-ready') { main = '❤️ 함께 부활!'; note = '둘 다 준비 완료 — 잠시 후 함께 부활해요…'; }
          else if (b && b.phase === 'disconnected') { main = '📺 혼자 이어하기 (AI 대타)'; note = '📡 상대 연결 끊김 · 혼자 진행할 수 있어요'; }
          else if (b && b.phase === 'local-ad') { main = '📺 광고 시청 중…'; note = '광고가 끝나면 상대와 함께 부활해요'; }
          else { main = '❤️ 함께 이어하기 대기 중…'; note = (b && b.label) || '상대 확인 대기 중…'; }
        } else if (rWant === 'revive') {
          main = '📺 광고 보고 함께 이어하기';
          note = net.adRemote.adWatching ? '📺 상대 광고 시청 중…' : '🙋 상대가 이어하기를 요청했어요 — 눌러서 함께 부활해요';
        } else {
          note = '둘 다 준비되면 함께 부활해요';
        }
      }
    }
    /* v75 (#31273): 버튼 안 — 라벨 + 남은/총 횟수 알약 배지(1/1). 하단 보조 문구(go-revive-note) 제거.
     *   온라인 배리어 상태 문구는 버튼 아래 1줄 상태 텍스트(#go-revive-status)로 분리해 온라인 UX 유지. */
    var total = Math.max(1, Math.floor(Number(MJ.AD_RULES && MJ.AD_RULES.revivePerRun) || 1));
    var left = Math.max(0, total - Math.max(0, Math.floor(Number(State.reviveUsed) || 0)));
    elBtnGoRevive.innerHTML = v62Fix('<span class="go-revive-label">' + main + '</span><span class="go-revive-count" id="go-revive-count">' + left + '/' + total + '</span>');
    elGoReviveCount = $('go-revive-count');
    if (elGoReviveStatus) {
      /* v75 (#31273): 상태 문구도 v62Fix 로 이모지→아이콘 치환(OS 이모지 0) */
      elGoReviveStatus.innerHTML = note ? v62Fix(note) : '';
      elGoReviveStatus.classList.toggle('hidden', !note);
    }
    if (!show) {
      if (av.reason === 'limit' && elGoRematch && State.screen === 'gameover' && State.mode !== 'online') elGoRematch.innerHTML = v62Fix('📺 이번 판 부활을 이미 사용했어요 (판당 1회)');
    }
  }
  function doAdRevive() {
    if (!world || State.screen !== 'gameover' || !world.gameOver) return;
    if (isTestStartSession() || State.rankDemo) return;
    var av0 = MJ.reviveAvailable({ reviveUsed: State.reviveUsed }, false);
    if (!av0.available) { toast('이번 판 부활은 이미 사용했어요 (판당 1회)', 'warn', 2200); updateGameOverReviveUI(); return; }
    /* v53: 온라인 2인 — 양쪽 광고 완료를 기다리는 동시 대기 배리어로 진입 */
    if (State.mode === 'online') {
      var bb = evalCoopBarrier();
      if (net.adLocal.want === 'revive' && bb && bb.phase === 'disconnected') { doSoloProceedOnline('revive'); return; }
      startOnlineAdBarrier('revive');
      return;
    }
    if (State.adBusy) return;
    if (State.interstitialBusy) { toast('광고가 끝나면 바로 이어할 수 있어요', 'warn', 1600); return; }
    State.adBusy = true; if (elBtnGoRevive) elBtnGoRevive.disabled = true;
    var bridge = (typeof window !== 'undefined' && window.AdBridge) ? window.AdBridge : null;
    var pr = bridge ? bridge.rewarded({ placement: 'revive' }) : Promise.resolve({ ok: true, rewarded: true, mock: true });
    pr.then(function (res) {
      State.adBusy = false;
      if (!res || !res.ok || !res.rewarded) { toast('광고 시청이 완료되지 않았어요', 'warn', 2000); updateGameOverReviveUI(); return; }
      var r = MJ.applyAdRevive(world, { reviveUsed: State.reviveUsed });
      if (!r.ok) { toast('부활할 수 없어요 (' + r.reason + ')', 'warn', 2000); updateGameOverReviveUI(); return; }
      State.reviveUsed = r.runState.reviveUsed;
      State.gameOverShown = false; State.gameOverReason = '';
      State.scoreSubmitted = false; State.gameOverRankMsg = ''; if (elGoRank) elGoRank.textContent = '';
      State.screen = 'game'; State.resultShown = false;
      if (elGameOver) elGameOver.classList.add('hidden');
      State.hpShown = null; State.heartHealUntil = performance.now() + 520;
      State.keyHold = false; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
      State.lastTime = performance.now();
      resetTrails(); updateCamera(0, true); updateHud(); updateGameOverReviveUI();
      respawnFx({ noCostToast: true });
      toast('📺 광고 보고 이어하기! ❤️ 하트 3개로 부활 (이번 판 부활 사용)', 'gold', 2400);
      if (State.mode === 'online' && net.role === 'host') { sendSnapshotNow(); sendEvt({ type: 'adRevive', hp: world.hp }); }
    }, function () { State.adBusy = false; updateGameOverReviveUI(); });
  }

  /* ======================================================================
   *  v53: 상점 모달 (스타터 번들 ₩4,900 1회 · 스페셜 스킨 단품 ₩3,300 — 웹 모의 체험)
   * ==================================================================== */
  function shopSkinName(skinId) {   /* v62 (#28745): 스킨명 앞 이모티콘 제거 · v64 (#29062): 스페셜은 ☆ Set 표기 */
    if (MJ.isSpecialSkin(skinId)) return MJ.specialSkinSetName(skinId, false);
    return MJ.skinById(skinId).name;
  }
  /* v63 (#28967): 스페셜 스킨 단품 선택 구매 — 드라큘라 · 신사·숙녀 (판매 예정/선택 구매 안내) */
  function shopSingleChoices() { return MJ.SKIN_SINGLE_CHOICES || ['sp_dracula']; }
  function shopSingleSkinId() {
    var ch = shopSingleChoices();
    var cur = State.shop && State.shop.singleSkinId;
    return (cur && ch.indexOf(cur) >= 0) ? cur : ch[0];
  }
  function openShopModal() {
    Audio.init(); Audio.click();
    if (!elShopModal) return;
    elShopModal.classList.remove('hidden');
    renderShopModal();
  }
  function closeShopModal() { if (elShopModal) elShopModal.classList.add('hidden'); }
  function renderShopModal() {
    if (!elShopModal) return;
    if (elShopBananas) elShopBananas.textContent = fmtNum(State.bananas || 0);
    if (elShopTickets) elShopTickets.textContent = String(State.tickets || 0);
    if (elShopFaceTickets) elShopFaceTickets.textContent = String(State.faceTickets || 0);
    if (elShopGenderTickets) elShopGenderTickets.textContent = String(State.genderTickets || 0);
    if (elShopNickTickets) elShopNickTickets.textContent = String(State.nickTickets || 0);
    if (!elShopList) return;
    var html = '';
    var prod = MJ.SHOP_STARTER;
    var starterOwned = !!State.shop.starterPurchased;
    /* v64 (#29062): 스타터 번들 썸네일 = 남+여 2마리 나란히 Set 프리뷰 · 문구에 명확한 Set 배지 */
    html += '<div class="shop-item starter' + (starterOwned ? ' owned' : '') + '" data-product="' + prod.id + '">' +
      '<div class="shop-ico set-ico"><canvas class="sh-m" width="72" height="72" data-shop-skin="' + prod.skinId + '" data-shop-g="m" aria-hidden="true"></canvas><canvas class="sh-f" width="72" height="72" data-shop-skin="' + prod.skinId + '" data-shop-g="f" aria-hidden="true"></canvas></div>' +
      '<div class="shop-info"><b>' + prod.title + ' <span class="shop-price">' + prod.priceLabel + '</span> <span class="v64-set-badge">Set</span> <small class="v64-once">1회 구매</small></b>' +
      '<small><strong class="v64-set-name">' + shopSkinName(prod.skinId) + '</strong> · 영구 전면광고 제거 + 남·여 Set + 보너스 가챠권 ' + prod.tickets + '장</small></div>' +
      '<button type="button" class="shop-buy' + (starterOwned ? ' owned' : '') + '" data-buy="' + prod.id + '"' + (starterOwned ? ' disabled' : '') + '>' + (starterOwned ? '✓ 구매 완료' : prod.priceLabel + ' 구매') + '</button></div>';
    var sp = MJ.SHOP_SKIN_SINGLE;
    var choiceIds = shopSingleChoices();
    var selSingle = shopSingleSkinId();
    var singleOwned = specialSkinOwned(selSingle) || (State.shop.ownedSkins.indexOf(selSingle) >= 0);
    var chipsHtml = '';
    for (var sc = 0; sc < choiceIds.length; sc++) {
      var cid = choiceIds[sc];
      if (!MJ.specialSkinById(cid)) continue;
      var cOwned = specialSkinOwned(cid) || (State.shop.ownedSkins.indexOf(cid) >= 0);
      chipsHtml += '<button type="button" class="shop-skin-chip' + (cid === selSingle ? ' active' : '') + '" data-single-skin="' + cid + '">' + shopSkinName(cid) + (cOwned ? ' · 보유' : '') + '</button>';
    }
    /* v64 (#29062): 스페셜 스킨 Set ₩3,300 — 선택 칸에 따라 썸네일도 해당 Set 남+여 2마리로 바뀜 */
    html += '<div class="shop-item shop-single-item' + (singleOwned ? ' owned' : '') + '" data-product="' + sp.id + '" data-single-skin-id="' + selSingle + '">' +
      '<div class="shop-ico set-ico"><canvas class="sh-m" width="72" height="72" data-shop-skin="' + selSingle + '" data-shop-g="m" aria-hidden="true"></canvas><canvas class="sh-f" width="72" height="72" data-shop-skin="' + selSingle + '" data-shop-g="f" aria-hidden="true"></canvas></div>' +
      '<div class="shop-info"><b>' + sp.title + ' <span class="shop-price">' + sp.priceLabel + '</span> <span class="v64-set-badge">Set</span></b>' +
      '<div class="shop-single-choices" role="group" aria-label="스페셜 스킨 Set 선택">' + chipsHtml + '</div>' +
      '<small>남·여 Set 포함 · 성별 변경 시 반대 성별 자동 해금 · 선택 구매</small></div>' +
      '<button type="button" class="shop-buy' + (singleOwned ? ' owned' : '') + '" data-buy="' + sp.id + '"' + (singleOwned ? ' disabled' : '') + '>' + (singleOwned ? '✓ 보유 중' : sp.priceLabel + ' 구매') + '</button></div>';
    /* v54: 소모형 변경권 2종 — 얼굴색 변경권 ₩1,100 · 성별 변경권 ₩600 (재구매 가능 · 보유 장수 배지) */
    var fprod = MJ.SHOP_FACE_TICKET;
    html += '<div class="shop-item consumable face-ticket-item" data-product="' + fprod.id + '">' +
      '<div class="shop-ico face-ico">🎨</div>' +
      '<div class="shop-info"><b>' + fprod.title + ' <span class="shop-price">' + fprod.priceLabel + '</span> <span class="shop-own-badge" id="shop-face-own">보유 ' + (State.faceTickets || 0) + '장</span></b>' +
      '<small>소모형 · 재구매 가능 — 얼굴 색깔 8종 중 새 색으로 변경 (무료 미리보기 · 기본 복귀는 무료)</small></div>' +
      '<button type="button" class="shop-buy" data-buy="' + fprod.id + '">' + fprod.priceLabel + ' 구매</button></div>';
    var gprod = MJ.SHOP_GENDER_TICKET;
    html += '<div class="shop-item consumable gender-ticket-item" data-product="' + gprod.id + '">' +
      '<div class="shop-ico gender-ico">⚥</div>' +
      '<div class="shop-info"><b>' + gprod.title + ' <span class="shop-price">' + gprod.priceLabel + '</span> <span class="shop-own-badge" id="shop-gender-own">보유 ' + (State.genderTickets || 0) + '장</span></b>' +
      '<small>소모형 · 재구매 가능 — 스페셜 스킨 성별(남자 ↔ 여자) 변경 (확정 시 1장 소모)</small></div>' +
      '<button type="button" class="shop-buy" data-buy="' + gprod.id + '">' + gprod.priceLabel + ' 구매</button></div>';
    /* v61 (#28519 #3): 5번째 상품 — 닉네임 변경권 ₩600 */
    var nprod = MJ.SHOP_NICK_TICKET;
    html += '<div class="shop-item consumable nick-ticket-item" data-product="' + nprod.id + '">' +
      '<div class="shop-ico nick-ico"><img src="assets/ui/ico_nick_ticket.png?v=' + MJ62_VER + '" alt="" draggable="false"></div>' +
      '<div class="shop-info"><b>' + nprod.title + ' <span class="shop-price">' + nprod.priceLabel + '</span> <span class="shop-own-badge" id="shop-nick-own">보유 ' + (State.nickTickets || 0) + '장</span></b>' +
      '<small>소모형 · 재구매 가능 — 저장된 닉네임을 새 이름으로 변경 (최초 1회 설정은 무료)</small></div>' +
      '<button type="button" class="shop-buy" data-buy="' + nprod.id + '">' + nprod.priceLabel + ' 구매</button></div>';
    elShopList.innerHTML = v62Fix(html);
    var buyBtns = elShopList.querySelectorAll('[data-buy]');
    for (var b = 0; b < buyBtns.length; b++) buyBtns[b].addEventListener('click', function () { buyShopProduct(this.getAttribute('data-buy')); });
    var chipBtns = elShopList.querySelectorAll('[data-single-skin]');
    for (var sb = 0; sb < chipBtns.length; sb++) {
      chipBtns[sb].addEventListener('click', function () {
        State.shop.singleSkinId = this.getAttribute('data-single-skin');
        Audio.click(); saveShop(); renderShopModal();
      });
    }
    var cvs = elShopList.querySelectorAll('canvas[data-shop-skin]');
    for (var c = 0; c < cvs.length; c++) {
      (function (cv) {
        var sid = cv.getAttribute('data-shop-skin');
        var gd = cv.getAttribute('data-shop-g') === 'f' ? 'f' : 'm';
        var img = specialImgForFur(sid, gd, 'auto', { all: true }) || specialImgFor(sid, gd);
        if (img) { var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {} g.drawImage(img, 0, 0, cv.width, cv.height); }
        if (sid === 'sp_rudolph') { try { g.save(); g.translate(cv.width / 2, cv.height / 2); drawRudolphNose(g, gd, cv.width, 0.21, false); g.restore(); } catch (e2) {} }
      })(cvs[c]);
    }
  }
  function buyShopProduct(id) {
    if (State.adBusy) return;
    var prod = MJ.shopProductById(id);
    if (!prod) return;
    if (prod.id === 'starter_bundle' && State.shop.starterPurchased) { toast('이미 구매한 1회 한정 번들이에요', 'warn', 2000); return; }
    var singleId = (prod.id === 'skin_single') ? shopSingleSkinId() : prod.skinId;
    if (prod.id === 'skin_single' && State.shop.ownedSkins.indexOf(singleId) >= 0) { toast('이미 보유한 스킨이에요', 'warn', 2000); return; }
    State.adBusy = true;
    var bridge = (typeof window !== 'undefined' && window.StoreBridge) ? window.StoreBridge : null;
    var pr = bridge ? bridge.purchase(prod.id) : Promise.resolve({ ok: true, productId: prod.id, mock: true });
    pr.then(function (res) {
      State.adBusy = false;
      if (!res || !res.ok) { toast('결제가 완료되지 않았어요 (모의 체험)', 'warn', 2200); renderShopModal(); return; }
      if (prod.id === 'starter_bundle') {
        State.shop.starterPurchased = true;
        if (State.shop.ownedSkins.indexOf(prod.skinId) < 0) State.shop.ownedSkins.push(prod.skinId);
        if (prod.tickets) addTickets(prod.tickets);
        saveShop();
        if (Audio.unlock) Audio.unlock();
        toast('🎉 스타터 번들 구매 완료(모의)! 전면광고 영구 제거 · 스페셜 스킨 · 가챠권 ' + prod.tickets + '장', 'gold', 2800);
      } else if (prod.id === 'face_color_ticket') {
        State.faceTickets = Math.max(0, Math.floor(State.faceTickets || 0)) + (prod.grantFaceTickets || 1);
        saveV54State();
        if (Audio.unlock) Audio.unlock();
        toast('🎨 얼굴색 변경권 1장 구매 완료(모의)! 보유 ' + State.faceTickets + '장', 'gold', 2400);
        renderFacePalette(); renderGenderUI();
      } else if (prod.id === 'gender_change_ticket') {
        State.genderTickets = Math.max(0, Math.floor(State.genderTickets || 0)) + (prod.grantGenderTickets || 1);
        saveV54State();
        if (Audio.unlock) Audio.unlock();
        toast('⚥ 성별 변경권 1장 구매 완료(모의)! 보유 ' + State.genderTickets + '장', 'gold', 2400);
        renderGenderUI();
      } else if (prod.id === 'nick_change_ticket') {
        State.nickTickets = Math.max(0, Math.floor(State.nickTickets || 0)) + (prod.grantNickTickets || 1);
        saveNickState();
        if (Audio.unlock) Audio.unlock();
        toast('✏️ 닉네임 변경권 1장 구매 완료(모의)! 보유 ' + State.nickTickets + '장', 'gold', 2400);
        renderNickChip();
        if (NICK.open) renderNickModal();
      } else {
        if (State.shop.ownedSkins.indexOf(singleId) < 0) State.shop.ownedSkins.push(singleId);
        saveShop();
        if (Audio.unlock) Audio.unlock();
        toast('🎉 ' + shopSkinName(singleId) + ' 단품 구매 완료(모의)!', 'gold', 2200);
      }
      renderShopModal(); updateLobbyHud();
    }, function () { State.adBusy = false; toast('결제를 불러오지 못했어요', 'warn', 2000); renderShopModal(); });
  }

  /* ======================================================================
   *  v55 — 🎟️ 쿠폰 / 선물 코드 (상점 하단 입력 · Supabase RPC · ?v55demo=1 모의 체험)
   *   · 일반 세션: redeem_monkey_coupon RPC → 실제 지갑/보유 스킨 영속 반영
   *   · ?v55demo=1: DEMO-BANANA · DEMO-SKIN · DEMO-VIP 를 메모리에서만 체험 (저장·RPC 0)
   *   · ?start=·?v53demo=1·?v54demo=1 등 테스트 세션: 저장·RPC 차단
   *   · ⚠️ 스토어 심사 메모: 웹·테스트·친구 선물용. 정식 iOS/Android 출시 후 유료 인앱
   *     상품 프로모션은 Google Play / App Store 공식 프로모션 코드 사용 권장.
   * ==================================================================== */
  var K_DEVICE_ID_V55 = 'mj_device_id_v55', K_COUPON_REDEEMED_V55 = 'mj_coupons_redeemed_v55', K_OWNED_SKINS_V55 = 'mj_owned_skins_v55';
  var elCouponInput = $('coupon-input'), elBtnCouponRedeem = $('btn-coupon-redeem'), elCouponMsg = $('coupon-msg'),
      elCouponReward = $('coupon-reward-modal'), elCouponRewardIco = $('coupon-reward-ico'), elCouponRewardTitle = $('coupon-reward-title'),
      elCouponRewardBody = $('coupon-reward-body'), elCouponRewardBadge = $('coupon-reward-badge'), elBtnCouponRewardOk = $('btn-coupon-reward-ok');
  var COUPON = { deviceId: null, redeemed: null, busy: false, lastReward: null, msg: '' };
  function couponStorageLocked() { return isV54StorageLocked(); }
  function couponDeviceId() {
    if (COUPON.deviceId) return COUPON.deviceId;
    var id = '';
    try { id = localStorage.getItem(K_DEVICE_ID_V55) || ''; } catch (e) {}
    if (!id) {
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') id = 'd-' + window.crypto.randomUUID();
        else if (window.crypto && window.crypto.getRandomValues) {
          var arr = new Uint8Array(16); window.crypto.getRandomValues(arr);
          var hex = ''; for (var i = 0; i < arr.length; i++) hex += ('0' + arr[i].toString(16)).slice(-2);
          id = 'd-' + hex;
        } else id = 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      } catch (e2) { id = 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12); }
      try { if (!couponStorageLocked()) localStorage.setItem(K_DEVICE_ID_V55, id); } catch (e3) {}
    }
    COUPON.deviceId = id;
    return id;
  }
  function couponLoadState() {
    COUPON.redeemed = [];
    try {
      var raw = localStorage.getItem(K_COUPON_REDEEMED_V55);
      var arr = raw ? JSON.parse(raw) : [];
      if (Object.prototype.toString.call(arr) === '[object Array]') COUPON.redeemed = arr.filter(function (x) { return typeof x === 'string'; });
    } catch (e) {}
    /* v55: 쿠폰으로 해금한 스킨 목록(mj_owned_skins_v55)을 기존 상점 보유 목록(State.shop.ownedSkins)에 합쳐 연동 */
    try {
      var oraw = localStorage.getItem(K_OWNED_SKINS_V55);
      var oarr = oraw ? JSON.parse(oraw) : [];
      if (Object.prototype.toString.call(oarr) === '[object Array]') {
        for (var i = 0; i < oarr.length; i++) {
          if (typeof oarr[i] === 'string' && MJ.specialSkinById(oarr[i]) && State.shop.ownedSkins.indexOf(oarr[i]) < 0) State.shop.ownedSkins.push(oarr[i]);
        }
      }
    } catch (e2) {}
  }
  function couponSaveOwnedSkins() { try { if (!couponStorageLocked()) localStorage.setItem(K_OWNED_SKINS_V55, JSON.stringify(State.shop.ownedSkins || [])); } catch (e) {} }
  function couponSaveRedeemed() { try { if (!couponStorageLocked()) localStorage.setItem(K_COUPON_REDEEMED_V55, JSON.stringify(COUPON.redeemed || [])); } catch (e) {} }
  function couponSetMsg(text, kind) {
    COUPON.msg = text || '';
    if (elCouponMsg) { elCouponMsg.innerHTML = v62Fix(escHtml(COUPON.msg)); elCouponMsg.className = 'coupon-msg' + (kind ? ' ' + kind : ''); }
  }
  function couponSnapshot() {
    return { bananas: State.bananas || 0, tickets: State.tickets || 0, faceTickets: State.faceTickets || 0,
      genderTickets: State.genderTickets || 0, nickTickets: State.nickTickets || 0, ownedSkins: (State.shop.ownedSkins || []).slice(), starterPurchased: !!State.shop.starterPurchased };
  }
  function couponGrantReward(type, payload, demo) {
    var res = MJ.couponApplyReward(couponSnapshot(), type, payload);
    if (!res.ok) return res;
    var st = res.state;
    if (demo) {
      /* ?v55demo=1 — 메모리에서만 반영, localStorage 저장 0 */
      State.bananas = st.bananas; State.tickets = st.tickets; State.faceTickets = st.faceTickets;
      State.genderTickets = st.genderTickets; State.nickTickets = st.nickTickets; State.shop.ownedSkins = st.ownedSkins; State.shop.starterPurchased = st.starterPurchased;
    } else {
      if (st.bananas !== (State.bananas || 0)) addBananas(st.bananas - (State.bananas || 0));
      if (st.tickets !== (State.tickets || 0)) addTickets(st.tickets - (State.tickets || 0));
      if (st.faceTickets !== (State.faceTickets || 0)) addFaceTickets(st.faceTickets - (State.faceTickets || 0));
      if (st.genderTickets !== (State.genderTickets || 0)) addGenderTickets(st.genderTickets - (State.genderTickets || 0));
      if (st.nickTickets !== (State.nickTickets || 0)) addNickTickets(st.nickTickets - (State.nickTickets || 0));
      State.shop.ownedSkins = st.ownedSkins; State.shop.starterPurchased = st.starterPurchased;
      saveShop(); couponSaveOwnedSkins();
    }
    updateLobbyHud(); renderShopModal();
    if (elSkinModal && !elSkinModal.classList.contains('hidden')) { renderFacePalette(); renderGenderUI(); renderSkinGrid(); }
    return res;
  }
  function showCouponRewardPopup(res, code, demo) {
    COUPON.lastReward = { code: code, reward_type: res.reward_type, reward_payload: res.reward_payload, granted: res.granted,
      paybackBananas: res.paybackBananas, duplicate: res.duplicate, demo: !!demo, label: res.label };
    if (!elCouponReward) { toast(res.label, 'gold', 2600); return; }
    if (elCouponRewardBadge) {
      elCouponRewardBadge.innerHTML = v62Fix(demo ? '🧪 DEMO 체험 · 저장 안 됨' : '🎉 쿠폰 수령 완료');
      elCouponRewardBadge.className = 'coupon-reward-badge' + (demo ? ' demo' : '');
    }
    if (elCouponRewardIco) {
      var cIco = res.reward_type === 'skin' ? 'star' : (res.reward_type === 'starter_bundle' ? 'gift' :
        (res.reward_type === 'bananas' ? 'banana' : (res.reward_type === 'gacha_tickets' ? 'ticket' : (res.reward_type === 'face_tickets' ? 'skin' : (res.reward_type === 'nick_tickets' ? 'nick_ticket' : 'gender_both')))));
      elCouponRewardIco.innerHTML = v62Icon(cIco, 58);
    }
    if (elCouponRewardTitle) elCouponRewardTitle.innerHTML = v62Fix(escHtml(res.label));
    var lines = ['코드: ' + code];
    if (res.reward_type === 'bananas') lines.push('🍌 바나나 +' + res.granted.bananas + '개');
    else if (res.reward_type === 'gacha_tickets') lines.push('🎟️ 가챠권 +' + res.granted.tickets + '장');
    else if (res.reward_type === 'face_tickets') lines.push('🎨 얼굴색 변경권 +' + res.granted.faceTickets + '장');
    else if (res.reward_type === 'gender_tickets') lines.push('⚥ 성별 변경권 +' + res.granted.genderTickets + '장');
    else if (res.reward_type === 'nick_tickets') lines.push('✏️ 닉네임 변경권 +' + res.granted.nickTickets + '장');
    else if (res.reward_type === 'skin') {
      if (res.duplicate) lines.push('이미 보유한 스킨이에요 → 🍌 바나나 ' + res.paybackBananas + '개 환급!');
      else lines.push('✨ ' + MJ.specialSkinById(res.granted.skinId).name + ' 해금 완료!');
    } else if (res.reward_type === 'starter_bundle') {
      lines.push('📺 전면광고 영구 제거' + (res.duplicate ? ' (스킨 이미 보유 → 🍌 ' + res.paybackBananas + '개 환급)' : ' + ' + MJ.specialSkinById(res.granted.skinId).name + ' 해금'));
      if (res.granted.tickets) lines.push('🎟️ 가챠권 +' + res.granted.tickets + '장');
    }
    if (demo) lines.push('모의 체험 모드 — 실제 저장·서버 호출 없이 화면에서만 반영돼요.');
    if (elCouponRewardBody) {
      var bh = '';
      for (var li = 0; li < lines.length; li++) bh += '<div>' + escHtml(lines[li]) + '</div>';
      elCouponRewardBody.innerHTML = v62Fix(bh);
    }
    elCouponReward.classList.remove('hidden');
  }
  function closeCouponReward() { if (elCouponReward) elCouponReward.classList.add('hidden'); }
  function couponRedeem(rawCode) {
    var code = MJ.normalizeCouponCode(rawCode);
    if (COUPON.busy) return null;
    if (!MJ.isCouponCodeValid(code)) {
      couponSetMsg('코드 형식을 확인해 주세요 (영문·숫자·하이픈 4~32자)', 'err');
      toast('쿠폰 코드를 확인해 주세요', 'warn', 2200);
      return null;
    }
    var mode = MJ.couponSessionMode({ v55Demo: State.v55Demo, v56Demo: State.v56Demo, testStart: State.testStart, rankDemo: State.rankDemo, unlockAll: State.unlockAll,
      v54Demo: State.v54Demo, coopDemo: State.coopDemo, colorDemo: State.colorDemo, catDemo: State.catDemo, twinDemo: State.twinDemo, syncDemo: State.syncDemo, elevDemo: State.elevDemo });
    if (mode === 'demo') {
      var dr = MJ.couponDemoReward(code);
      if (!dr.ok) {
        couponSetMsg('데모 모드예요 — DEMO-BANANA · DEMO-SKIN · DEMO-VIP 코드를 입력해 보세요', 'warn');
        toast('데모 코드를 입력해 주세요', 'warn', 2400);
        return null;
      }
      var ga = couponGrantReward(dr.reward_type, dr.reward_payload, true);
      if (!ga.ok) { couponSetMsg(MJ.couponErrorText(ga.error), 'err'); return null; }
      couponSetMsg('🧪 ' + ga.label + ' (데모 체험 지급 완료)', 'ok');
      showCouponRewardPopup(ga, code, true);
      if (elCouponInput) elCouponInput.value = '';
      if (Audio.unlock) Audio.unlock();
      return ga;
    }
    if (mode === 'blocked') {
      couponSetMsg('🧪 테스트 모드에서는 쿠폰을 사용할 수 없어요 (저장·서버 호출 차단)', 'warn');
      toast('테스트 모드에서는 쿠폰을 사용할 수 없어요', 'warn', 2400);
      return null;
    }
    if ((COUPON.redeemed || []).indexOf(code) >= 0) {
      couponSetMsg(MJ.couponErrorText('already_redeemed'), 'warn');
      toast('이미 사용한 쿠폰이에요', 'warn', 2200);
      return null;
    }
    COUPON.busy = true; if (elBtnCouponRedeem) elBtnCouponRedeem.disabled = true;
    couponSetMsg('쿠폰 확인 중…', '');
    var finish = function (res) { COUPON.busy = false; if (elBtnCouponRedeem) elBtnCouponRedeem.disabled = false; return res; };
    var onResult = function (parsed) {
      if (!parsed.ok) {
        var msg = MJ.couponErrorText(parsed.error);
        couponSetMsg('❌ ' + msg, 'err');
        toast(msg, 'warn', 2600);
        return finish(parsed);
      }
      var ga = couponGrantReward(parsed.reward_type, parsed.reward_payload, false);
      if (!ga.ok) { couponSetMsg('❌ ' + MJ.couponErrorText(ga.error), 'err'); return finish(ga); }
      COUPON.redeemed = COUPON.redeemed || [];
      if (COUPON.redeemed.indexOf(code) < 0) COUPON.redeemed.push(code);
      couponSaveRedeemed();
      couponSetMsg('🎉 ' + ga.label + ' 수령 완료!', 'ok');
      showCouponRewardPopup(ga, code, false);
      if (elCouponInput) elCouponInput.value = '';
      if (Audio.unlock) Audio.unlock();
      return finish(ga);
    };
    var client;
    try { client = sb(); } catch (e) { return onResult({ ok: false, error: 'server_not_ready' }); }
    return client.rpc('redeem_monkey_coupon', { p_code: code, p_device_id: couponDeviceId(), p_nickname: (State.gameNick || '').slice(0, 20) })
      .then(function (r) { return onResult(MJ.couponParseRpcResult(r && r.data, r && r.error)); },
            function (err) { return onResult(MJ.couponParseRpcResult(null, { message: String((err && err.message) || err || 'network') })); });
  }
  function couponRenderWallet() { if (elShopModal && !elShopModal.classList.contains('hidden')) renderShopModal(); else updateLobbyHud(); }

  /* ======================================================================
   *  v56 — 🤝 친구 초대 리워드 (초대 링크 ?ref= · Supabase RPC 4종 · ?v56demo=1 모의 체험)
   *   · 초대 링크: https://jinsoo-ai.github.io/monkey-jump/?ref=내코드
   *   · 기기 ID 는 v55 쿠폰과 같은 익명 ID(mj_device_id_v55)를 재사용한다.
   *   · 친구가 ?ref=코드 링크(또는 코드 직접 입력) → 첫 1판 완료 시 complete_monkey_referral
   *     → 친구에게 🎟️ 가챠권 +1장 · 초대자는 대기 가챠권/3명 마일스톤을 claim_monkey_referral_rewards 로 수령
   *   · ?v56demo=1: 진행도 2/3명 · 대기 가챠권 1장 상태를 메모리에서만 체험(저장·RPC 0)
   *   · 테스트 세션(?start=·?v55demo=1 등)에서는 저장·RPC 를 일지 차단한다.
   * ==================================================================== */
  var K_PENDING_REF_V56 = 'mj_pending_ref_v56', K_MY_REF_CODE_V56 = 'mj_my_ref_code_v56',
      K_REF_PROFILE_V56 = 'mj_ref_profile_v56', K_REF_REFERRED_V56 = 'mj_ref_referred_v56';
  var elInviteModal = $('invite-modal'), elBtnInvite = $('btn-invite'), elInviteDot = $('invite-dot');
  var elInviteClaim = $('btn-invite-claim'), elInviteMsg = $('invite-msg'), elInviteProgressText = $('invite-progress-text'),
      elInviteProgressBar = $('invite-progress-bar'), elInviteMyCode = $('invite-my-code'), elInviteLinkText = $('invite-link-text'),
      elInviteCodeStatus = $('invite-code-status'), elInviteSharePreview = $('invite-share-preview'),
      elInviteRefInput = $('invite-ref-input'), elBtnInviteRefApply = $('btn-invite-ref-apply'), elInviteRefMsg = $('invite-ref-msg'),
      elInviteDemoBadge = $('invite-demo-badge'), elBtnInviteDemoComplete = $('btn-invite-demo-complete'),
      elInviteRewardModal = $('invite-reward-modal'), elInviteRewardIco = $('invite-reward-ico'), elInviteRewardTitle = $('invite-reward-title'),
      elInviteRewardBody = $('invite-reward-body'), elInviteRewardBadge = $('invite-reward-badge'), elInviteRewardThumbs = $('invite-reward-thumbs'),
      elGoInviteBanner = $('go-invite-banner');
  var REF = {
    profile: null,        // 정규화된 내 초대 상태(MJ.normReferralStatus)
    demoData: null,       // ?v56demo=1 모의 서버 상태
    pendingCode: null,    // 친구 코드 적용 후 첫 1판 대기 중인 코드
    referred: false,      // 이 기기는 이미 추천 완료(기기당 1회)
    loading: false, busy: false, completing: false,
    msg: '', msgKind: '', refMsg: '', refMsgKind: '',
    lastClaim: null, lastReferee: null, serverError: '',
    modalOpen: false, copyDone: false, lastShare: null
  };
  function refSessionMode() {
    return MJ.referralSessionMode({ v56Demo: State.v56Demo, testStart: State.testStart, rankDemo: State.rankDemo, unlockAll: State.unlockAll,
      v54Demo: State.v54Demo, v55Demo: State.v55Demo, coopDemo: State.coopDemo, colorDemo: State.colorDemo, catDemo: State.catDemo,
      twinDemo: State.twinDemo, syncDemo: State.syncDemo, elevDemo: State.elevDemo });
  }
  function refStorageLocked() { return isV54StorageLocked(); }
  function referralDeviceId() { return couponDeviceId(); }   // v55 익명 기기 ID 재사용
  function referralNick() {
    try { return String(State.gameNick || (elNick && elNick.value) || '').trim().slice(0, 20); } catch (e) { return ''; }
  }
  function referralLoadState() {
    REF.pendingCode = null; REF.referred = false; REF.profile = null;
    try {
      var pc = MJ.normalizeRefCode(localStorage.getItem(K_PENDING_REF_V56) || '');
      if (MJ.isRefCodeValid(pc)) REF.pendingCode = pc;
      REF.referred = localStorage.getItem(K_REF_REFERRED_V56) === '1';
      var raw = localStorage.getItem(K_REF_PROFILE_V56);
      if (raw) { var p = JSON.parse(raw); if (p && typeof p === 'object') REF.profile = MJ.normReferralStatus(p); }
    } catch (e) {}
    referralUpdateDot();
  }
  function referralInitDemo() {
    if (!REF.demoData) REF.demoData = MJ.referralDemoStatus();
    REF.profile = MJ.normReferralStatus(REF.demoData);
    referralUpdateDot();
  }
  function referralPersist() {
    if (refStorageLocked()) return;
    try {
      if (REF.profile && REF.profile.ref_code) {
        localStorage.setItem(K_MY_REF_CODE_V56, REF.profile.ref_code);
        localStorage.setItem(K_REF_PROFILE_V56, JSON.stringify(REF.profile));
      }
      if (REF.pendingCode) localStorage.setItem(K_PENDING_REF_V56, REF.pendingCode); else localStorage.removeItem(K_PENDING_REF_V56);
      if (REF.referred) localStorage.setItem(K_REF_REFERRED_V56, '1');
    } catch (e) {}
  }
  function referralSetMsg(text, kind) {
    REF.msg = text || ''; REF.msgKind = kind || '';
    if (elInviteMsg) { elInviteMsg.innerHTML = v62Fix(escHtml(REF.msg)); elInviteMsg.className = 'invite-msg' + (REF.msgKind ? ' ' + REF.msgKind : ''); }
  }
  function referralUpdateDot() {
    var p = REF.profile;
    var show = !!(p && p.has_reward);
    if (elInviteDot) elInviteDot.classList.toggle('hidden', !show);
    return show;
  }
  function referralRender() {
    var mode = refSessionMode();
    var demo = mode === 'demo';
    updateReferralGenderThumbs();
    if (elInviteDemoBadge) elInviteDemoBadge.classList.toggle('hidden', !demo);
    if (elBtnInviteDemoComplete) elBtnInviteDemoComplete.classList.toggle('hidden', !demo);
    var p = REF.profile || MJ.normReferralStatus({});
    var done = Math.min(p.completed_count, MJ.REFERRAL_MILESTONE);
    if (elInviteProgressText) elInviteProgressText.textContent = done + ' / ' + MJ.REFERRAL_MILESTONE + '명';
    if (elInviteProgressBar) elInviteProgressBar.style.width = Math.round(done / MJ.REFERRAL_MILESTONE * 100) + '%';
    try {
      var stamps = document.querySelectorAll('#invite-stamps .invite-stamp');
      for (var i = 0; i < stamps.length; i++) {
        var step = parseInt(stamps[i].getAttribute('data-step'), 10) || (i + 1);
        stamps[i].classList.toggle('done', p.completed_count >= step);
        stamps[i].classList.toggle('current', p.completed_count < step && p.completed_count + 1 === step);
      }
    } catch (e) {}
    if (elInviteClaim) {
      elInviteClaim.innerHTML = v62Fix(escHtml(REF.busy ? '보상 확인 중…' : MJ.referralClaimLabel(p)));
      elInviteClaim.disabled = REF.busy || !p.has_reward || mode === 'blocked';
    }
    if (elBtnInviteDemoComplete) {
      elBtnInviteDemoComplete.disabled = REF.busy || p.completed_count >= MJ.REFERRAL_MILESTONE;
      elBtnInviteDemoComplete.innerHTML = v62Fix(p.completed_count >= MJ.REFERRAL_MILESTONE ? '🧪 데모 3명 달성!' : '🧪 3번째 친구 완료 시뮬레이션 (데모)');
    }
    var code = p.ref_code || '';
    if (elInviteMyCode) elInviteMyCode.textContent = code || '------';
    if (elInviteLinkText) elInviteLinkText.textContent = code ? MJ.referralLink(code) : (MJ.REFERRAL_LINK_BASE + '?ref=...');
    if (elInviteCodeStatus) elInviteCodeStatus.innerHTML = code ? (demo ? v62Fix('🧪 데모 코드') : (REF.loading ? '불러오는 중…' : '내 코드')) : (REF.loading ? '불러오는 중…' : '서버 대기 중');
    var btnCopy = $('btn-invite-copy'), btnShare = $('btn-invite-share');
    if (btnCopy) { btnCopy.innerHTML = v62Fix(REF.copyDone ? '✅ 복사됨!' : '📋 링크 복사'); btnCopy.disabled = !code; }
    if (btnShare) btnShare.disabled = !code;
    if (elInviteSharePreview) {
      if (code) {
        elInviteSharePreview.innerHTML = v62Fix('<b>📤 카톡 복붙 문구</b><br>' + escHtml(stripEmoji(MJ.referralShareText(code))));
        elInviteSharePreview.classList.add('show');
      } else { elInviteSharePreview.innerHTML = ''; elInviteSharePreview.classList.remove('show'); }
    }
    if (elInviteMsg) { elInviteMsg.innerHTML = v62Fix(escHtml(REF.msg || '')); elInviteMsg.className = 'invite-msg' + (REF.msgKind ? ' ' + REF.msgKind : ''); }
    if (elInviteRefInput) elInviteRefInput.disabled = REF.referred || mode === 'blocked';
    if (elBtnInviteRefApply) elBtnInviteRefApply.disabled = REF.busy || REF.referred || mode === 'blocked';
    if (elInviteRefMsg) {
      var rmsg = REF.refMsg, rkind = REF.refMsgKind;
      if (!rmsg) {
        if (REF.referred) { rmsg = '✅ 이 기기는 이미 친구 초대를 받았어요 (기기당 1회)'; rkind = 'ok'; }
        else if (REF.pendingCode) { rmsg = '🤝 초대 코드 ' + REF.pendingCode + ' 적용됨 — 첫 1판을 완료하면 🎟️ 가챠권 1장!'; rkind = 'ok'; }
      }
      elInviteRefMsg.innerHTML = v62Fix(escHtml(rmsg || ''));
      elInviteRefMsg.className = 'coupon-msg' + (rkind ? ' ' + rkind : '');
    }
    referralUpdateDot();
  }
  function openInviteModal() {
    Audio.init(); Audio.click();
    if (!elInviteModal) return null;
    REF.modalOpen = true; REF.msg = ''; REF.msgKind = ''; REF.refMsg = ''; REF.refMsgKind = ''; REF.copyDone = false;
    elInviteModal.classList.remove('hidden');
    var mode = refSessionMode();
    if (mode === 'demo') { referralInitDemo(); referralRender(); return null; }
    if (mode === 'blocked') {
      if (!REF.profile) REF.profile = MJ.normReferralStatus({});
      referralSetMsg('🧪 테스트 모드에서는 초대 보상을 받을 수 없어요 (저장·서버 호출 차단)', 'warn');
      referralRender();
      return null;
    }
    referralRender();
    return referralFetchProfile();
  }
  function closeInviteModal() { REF.modalOpen = false; if (elInviteModal) elInviteModal.classList.add('hidden'); }
  function referralFetchProfile() {
    if (refSessionMode() !== 'normal') return null;
    REF.loading = true; referralRender();
    var finish = function (parsed) {
      REF.loading = false;
      if (!parsed.ok) {
        REF.serverError = parsed.error;
        referralSetMsg('⚠️ ' + MJ.referralErrorText(parsed.error), 'warn');
        if (!REF.profile) REF.profile = MJ.normReferralStatus({});
      } else {
        REF.serverError = '';
        REF.profile = MJ.normReferralStatus(parsed.data);
        if (REF.profile.ref_code) referralPersist();
      }
      referralRender();
      return parsed;
    };
    var client;
    try { client = sb(); } catch (e) { return finish({ ok: false, error: 'server_not_ready', data: null }); }
    return client.rpc('get_or_create_monkey_referral', { p_device_id: referralDeviceId(), p_nickname: referralNick() })
      .then(function (r) { return finish(MJ.referralParseRpcResult(r && r.data, r && r.error)); },
            function (err) { return finish(MJ.referralParseRpcResult(null, { message: String((err && err.message) || err || 'network') })); });
  }
  function referralRefreshStatus() {
    if (refSessionMode() !== 'normal') return null;
    var client;
    try { client = sb(); } catch (e) { return null; }
    return client.rpc('get_monkey_referral_status', { p_device_id: referralDeviceId() })
      .then(function (r) {
        var parsed = MJ.referralParseRpcResult(r && r.data, r && r.error);
        if (parsed.ok && parsed.data) {
          if (parsed.data.exists || REF.profile) { REF.profile = MJ.normReferralStatus(parsed.data); if (REF.profile.ref_code) referralPersist(); }
          referralUpdateDot();
          if (REF.modalOpen) referralRender();
        }
        return parsed;
      }, function (err) { return MJ.referralParseRpcResult(null, { message: String((err && err.message) || err || 'network') }); });
  }
  function referralApplyClaimResult(payload, demo) {
    var d = payload || {};
    var claim = { claimed_tickets: Math.max(0, Math.floor(Number(d.claimed_tickets != null ? d.claimed_tickets : d.ticket) || 0)),
      skin_granted: !!d.skin_granted, skin_id: d.skin_id || null };
    var snap = couponSnapshot();
    var res = MJ.referralApplyClaim({ tickets: snap.tickets, bananas: snap.bananas, ownedSkins: snap.ownedSkins }, claim);
    if (res.granted.tickets > 0) addTickets(res.granted.tickets);
    if (res.granted.bananas > 0) addBananas(res.granted.bananas);
    if (res.granted.skinId) {
      State.shop.ownedSkins = res.state.ownedSkins;
      if (!demo) { saveShop(); couponSaveOwnedSkins(); }
    }
    REF.lastClaim = { label: res.label, granted: res.granted, duplicate: res.duplicate, paybackBananas: res.paybackBananas,
      demo: !!demo, skinId: res.granted.skinId, claimedTickets: res.granted.tickets };
    updateLobbyHud(); renderShopModal();
    if (elSkinModal && !elSkinModal.classList.contains('hidden')) { renderFacePalette(); renderGenderUI(); renderSkinGrid(); }
    showInviteRewardPopup(res, demo);
    return res;
  }
  function showInviteRewardPopup(res, demo) {
    if (!elInviteRewardModal) { toast(res.label, 'gold', 2600); return; }
    var hasSkin = !!res.granted.skinId || !!res.duplicate;
    if (elInviteRewardIco) elInviteRewardIco.innerHTML = v62Icon(hasSkin ? 'skin' : 'ticket', 58);
    if (elInviteRewardBadge) {
      elInviteRewardBadge.innerHTML = v62Fix(demo ? '🧪 DEMO 체험 · 저장 안 됨' : '🎉 보상 수령 완료');
      elInviteRewardBadge.className = 'coupon-reward-badge' + (demo ? ' demo' : '');
    }
    if (elInviteRewardThumbs) elInviteRewardThumbs.classList.toggle('hidden', !hasSkin);
    if (elInviteRewardTitle) elInviteRewardTitle.innerHTML = v62Fix(escHtml(res.label));
    var lines = [];
    if (res.granted.tickets > 0) lines.push('🎟️ 가챠권 +' + res.granted.tickets + '장');
    if (res.granted.skinId) lines.push('🎎 한복 Set 영구 해금! (🎨 스킨 선택에서 장착하세요)');
    if (res.duplicate) lines.push('이미 보유한 🎎 한복 Set → 🍌 바나나 ' + res.paybackBananas + '개 환급!');
    var p = REF.profile || MJ.normReferralStatus({});
    lines.push('누적 ' + p.completed_count + '명 초대 · 이번 달 ' + p.month_count + '/' + MJ.REFERRAL_MONTH_LIMIT + '명');
    if (demo) lines.push('데모 체험 모드 — 실제 저장·서버 호출 없이 화면에서만 반영돼요.');
    if (elInviteRewardBody) {
      var bh = '';
      for (var i = 0; i < lines.length; i++) bh += '<div>' + escHtml(lines[i]) + '</div>';
      elInviteRewardBody.innerHTML = v62Fix(bh);
    }
    elInviteRewardModal.classList.remove('hidden');
  }
  function closeInviteReward() { if (elInviteRewardModal) elInviteRewardModal.classList.add('hidden'); }
  function referralClaim() {
    if (REF.busy) return null;
    var mode = refSessionMode();
    var p = REF.profile || MJ.normReferralStatus({});
    if (!p.has_reward) return null;
    if (mode === 'blocked') { referralSetMsg('🧪 테스트 모드에서는 보상을 받을 수 없어요', 'warn'); referralRender(); return null; }
    if (mode === 'demo') {
      if (!REF.demoData) REF.demoData = MJ.referralDemoStatus();
      var dr = MJ.referralDemoClaim(REF.demoData);
      if (!dr.ok) {
        referralSetMsg('❌ ' + MJ.referralErrorText(dr.error), 'warn');
        if (dr.data) { REF.demoData = dr.data; REF.profile = MJ.normReferralStatus(dr.data); }
        referralRender();
        return dr;
      }
      REF.demoData = dr.data;
      REF.profile = MJ.normReferralStatus(REF.demoData);
      var dres = referralApplyClaimResult({ claimed_tickets: dr.claimed_tickets, skin_granted: dr.skin_granted, skin_id: dr.skin_id }, true);
      REF.msg = '🎉 ' + dres.label + ' 수령 완료! (데모)'; REF.msgKind = 'ok';
      referralRender();
      return dres;
    }
    REF.busy = true; REF.msg = '🎁 보상 확인 중…'; REF.msgKind = ''; referralRender();
    var finish = function (parsed) {
      REF.busy = false;
      if (!parsed.ok) {
        if (parsed.data && parsed.data.profile) { REF.profile = MJ.normReferralStatus(parsed.data.profile); referralPersist(); }
        referralSetMsg('❌ ' + MJ.referralErrorText(parsed.error), parsed.error === 'nothing_to_claim' ? 'warn' : 'err');
        referralRender();
        return parsed;
      }
      if (parsed.data && parsed.data.profile) { REF.profile = MJ.normReferralStatus(parsed.data.profile); referralPersist(); }
      var res = referralApplyClaimResult(parsed.data || {}, false);
      REF.msg = '🎉 ' + res.label + ' 수령 완료!'; REF.msgKind = 'ok';
      if (Audio.unlock) Audio.unlock();
      referralRender();
      return res;
    };
    var client;
    try { client = sb(); } catch (e) { REF.busy = false; referralSetMsg('⚠️ 초대 서버가 아직 준비 중이에요', 'warn'); referralRender(); return null; }
    return client.rpc('claim_monkey_referral_rewards', { p_device_id: referralDeviceId() })
      .then(function (r) { return finish(MJ.referralParseRpcResult(r && r.data, r && r.error)); },
            function (err) { return finish(MJ.referralParseRpcResult(null, { message: String((err && err.message) || err || 'network') })); });
  }
  /* ?v56demo=1 — 3번째 친구 완료 시뮬레이션(모의 서버 상태만 갱신 · 저장·RPC 0) */
  function referralDemoCompleteStep() {
    if (!State.v56Demo) return null;
    if (!REF.demoData) REF.demoData = MJ.referralDemoStatus();
    var dr = MJ.referralDemoComplete(REF.demoData);
    if (!dr.ok) { referralSetMsg('❌ ' + MJ.referralErrorText(dr.error), 'warn'); referralRender(); return dr; }
    REF.demoData = dr.data;
    REF.profile = MJ.normReferralStatus(REF.demoData);
    REF.msg = '🧪 3번째 친구 완료! 이제 🎁 보상 받기로 🎟️ 가챠권 1장 + 🎎 한복 Set을 받아 보세요!'; REF.msgKind = 'ok';
    referralRender();
    return dr;
  }
  function referralApplyRefCode(rawCode) {
    var mode = refSessionMode();
    if (mode === 'blocked') {
      REF.refMsg = '🧪 테스트 모드에서는 초대 코드를 적용할 수 없어요 (저장·서버 호출 차단)'; REF.refMsgKind = 'warn';
      referralRender(); return { ok: false, error: 'blocked' };
    }
    var chk = MJ.referralLocalCheck(rawCode, { myCode: (REF.profile && REF.profile.ref_code) || '', alreadyReferred: REF.referred });
    if (!chk.ok) { REF.refMsg = '❌ ' + MJ.referralErrorText(chk.error); REF.refMsgKind = 'err'; referralRender(); return chk; }
    REF.pendingCode = chk.code;
    REF.refMsg = '🤝 초대 코드 ' + chk.code + ' 적용! 첫 1판 완료 시 🎟️ 가챠권 1장을 받아요!';
    REF.refMsgKind = 'ok';
    if (mode !== 'demo') referralPersist();
    if (elInviteRefInput) elInviteRefInput.value = '';
    toast('🤝 친구 초대 코드 적용! 첫 1판 완료 시 가챠권 1장!', 'gold', 2800);
    referralRender();
    return { ok: true, code: chk.code };
  }
  /* ?ref=코드 링크 진입 감지 — 일반 세션에서만 mj_pending_ref_v56 에 저장 */
  function referralCaptureUrlRef() {
    var code = MJ.parseRefFromSearch(location.search);
    if (!code) return null;
    if (refSessionMode() !== 'normal') return null;
    var chk = MJ.referralLocalCheck(code, { myCode: (REF.profile && REF.profile.ref_code) || '', alreadyReferred: REF.referred });
    if (!chk.ok) { REF.refMsg = MJ.referralErrorText(chk.error); REF.refMsgKind = 'warn'; return null; }
    REF.pendingCode = chk.code;
    REF.refMsg = '🤝 초대 코드 ' + chk.code + ' 적용! 첫 1판 완료 시 🎟️ 가챠권 1장을 받아요!';
    REF.refMsgKind = 'ok';
    referralPersist();
    referralRender();
    toast('🤝 친구 초대 코드 적용! 첫 1판 완료 시 가챠권 1장 지급!', 'gold', 3200);
    return chk.code;
  }
  /* 게임오버(첫 1판 완료) — 대기 중인 초대 코드가 있으면 complete_monkey_referral 자동 정산 */
  function referralOnRunComplete() {
    if (REF.completing || REF.referred) return null;
    var code = REF.pendingCode;
    if (!code) return null;
    if (refSessionMode() !== 'normal') return null;
    REF.completing = true;
    var finish = function (parsed) {
      REF.completing = false;
      if (parsed.ok) {
        var res = MJ.referralApplyRefereeTicket({ tickets: State.tickets || 0 }, parsed.data);
        if (res.granted.tickets > 0) addTickets(res.granted.tickets);
        REF.pendingCode = null; REF.referred = true;
        REF.lastReferee = { ok: true, code: code, ticket: res.granted.tickets, label: res.label };
        REF.refMsg = '🎉 친구 초대 성공! 🎟️ 가챠권 ' + res.granted.tickets + '장을 받았어요!';
        REF.refMsgKind = 'ok';
        referralPersist(); referralRender(); updateLobbyHud();
        var banner = '🤝 친구 초대 성공! 🎟️ 가챠권 ' + res.granted.tickets + '장을 받았어요!';
        toast(banner, 'gold', 3600);
        if (Audio.unlock) Audio.unlock();
        if (elGoInviteBanner) { elGoInviteBanner.textContent = banner; elGoInviteBanner.classList.remove('hidden'); }
        REF.msg = '🎉 ' + res.label + ' 지급 완료!'; REF.msgKind = 'ok';
        return res;
      }
      var err = parsed.error;
      REF.lastReferee = { ok: false, error: err, code: code };
      if (err === 'already_referred' || err === 'self_referral' || err === 'not_found' || err === 'invalid_input' || err === 'month_limit') {
        REF.pendingCode = null; if (err === 'already_referred') REF.referred = true;
        REF.refMsg = MJ.referralErrorText(err); REF.refMsgKind = 'warn';
        referralPersist(); referralRender();
        if (err === 'month_limit' || err === 'not_found' || err === 'self_referral') toast('🤝 ' + MJ.referralErrorText(err), 'warn', 3000);
      } else {
        REF.refMsg = MJ.referralErrorText(err); REF.refMsgKind = 'warn'; referralRender();
        if (err === 'server_not_ready' || err === 'network') toast('🤝 ' + MJ.referralErrorText(err), 'warn', 2800);
      }
      return parsed;
    };
    var client;
    try { client = sb(); } catch (e) { REF.completing = false; finish({ ok: false, error: 'server_not_ready', data: null }); return null; }
    return client.rpc('complete_monkey_referral', { p_ref_code: code, p_referee_device_id: referralDeviceId(), p_nickname: referralNick() })
      .then(function (r) { return finish(MJ.referralParseRpcResult(r && r.data, r && r.error)); },
            function (err) { return finish(MJ.referralParseRpcResult(null, { message: String((err && err.message) || err || 'network') })); });
  }
  function referralFallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    } catch (e2) { return false; }
  }
  function referralCopyLink() {
    var p = REF.profile || MJ.normReferralStatus({});
    if (!p.ref_code) return null;
    var link = MJ.referralLink(p.ref_code);
    var done = function (ok) {
      REF.copyDone = !!ok;
      REF.msg = ok ? '📋 초대 링크를 복사했어요! 카톡에 붙여넣어 보내 보세요.' : '❌ 복사하지 못했어요 — 링크를 길게 눌러 직접 복사해 주세요.';
      REF.msgKind = ok ? 'ok' : 'warn';
      referralRender();
      toast(REF.msg, ok ? 'gold' : 'warn', 2400);
      REF.lastShare = { type: 'copy', ok: !!ok, text: link };
      return { ok: !!ok, text: link };
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(link).then(function () { return done(true); }, function () { return done(referralFallbackCopy(link)); });
    }
    return done(referralFallbackCopy(link));
  }
  function referralShareLink() {
    var p = REF.profile || MJ.normReferralStatus({});
    if (!p.ref_code) return null;
    var text = MJ.referralShareText(p.ref_code);
    if (navigator.share) {
      return navigator.share({ title: '몽키 점프 친구 초대', text: text }).then(function () {
        REF.msg = '📤 공유 창을 열었어요!'; REF.msgKind = 'ok'; referralRender();
        REF.lastShare = { type: 'share', ok: true, text: text };
        return { ok: true, method: 'share' };
      }, function (err) {
        if (err && err.name === 'AbortError') return { ok: false, method: 'share-abort' };
        // 공유 미지원/실패 → 클립보드 폴백
        var copied = referralFallbackCopy(text);
        if (!copied && navigator.clipboard && navigator.clipboard.writeText) { try { navigator.clipboard.writeText(text); copied = true; } catch (e) {} }
        REF.msg = copied ? '📋 공유 문구를 복사했어요! 카톡에 붙여넣어 보내 보세요.' : '공유하지 못했어요 — 초대 링크를 복사해 보내 주세요.';
        REF.msgKind = copied ? 'ok' : 'warn'; REF.copyDone = copied; referralRender();
        REF.lastShare = { type: 'share-fallback', ok: copied, text: text };
        return { ok: copied, method: 'fallback' };
      });
    }
    var ok = referralFallbackCopy(text);
    REF.copyDone = ok;
    REF.msg = ok ? '📋 공유 문구를 복사했어요! 카톡에 붙여넣어 보내 보세요.' : '공유하지 못했어요 — 초대 링크를 복사해 보내 주세요.';
    REF.msgKind = ok ? 'ok' : 'warn'; referralRender();
    REF.lastShare = { type: 'copy-fallback', ok: ok, text: text };
    return { ok: ok, method: 'fallback' };
  }

  /* ======================================================================
   *  v63 (#28919·#28967): 잠긴 스페셜 스킨 획득처 안내 팝업 · 테마 배경 유틸
   * ==================================================================== */
  function spBgKey(id) { return String(id || '').replace(/_sp$/, ''); }
  function spThemeBgUrl(id) { return 'assets/ui/card_bg/bg_' + spBgKey(id) + '_360.jpg?v=' + MJ62_VER; }
  function spThemeCardBgCss(id) { return 'url("' + spThemeBgUrl(id) + '")'; }
  function spCharUrl(id, g) {
    /* v70 (#29826): 최신 원화(assets/diff/{prefix}_{m|f}_base.png, 투명 RGBA) 를 그대로 추출한
     *  assets/ui/sp_preview/{prefix}_{m|f}.png 를 사용한다(6테마 × 남·여 12장).
     *  우주비행사(sp_astro_sp)도 최신 sp_astro_{m|f}_base.png 그대로 — 여자 헤어 A안 유지(#29908). */
    var sp = MJ.specialSkinById(id);
    var pre = (MJ.diffColorPrefix && MJ.diffColorPrefix(id)) || (sp && sp.spriteBase) || id;
    return 'assets/ui/sp_preview/' + pre + '_' + (g === 'f' ? 'f' : 'm') + '.png?v=' + MJ62_VER;
  }
  var SPACQ = { id: null };
  /* v64 (#29062): 명패 빛 모션 장식 — 왼쪽 아래 → 오른쪽 위 두 갈래 테두리 빛 이동 + 오른쪽 위 모서리 4각 별 반짝임
     v65 (#29181): 지연(--v64-d)은 v64PlateDelaySec 한 곳에서만 계산 — 글씨 스윕(v64TextSweep)·테두리 2갈래·모서리 별(v64Star)이 정확히 같은 리듬을 공유.
     v66 (#29252): 두 갈래 빛이 '동시에' 운반되도록 CSS 빔(세그먼트 4개)으로 교체 —
       · a(반시계): 아래변 왼→오른(0~30%) → 오른변 아래→위(16~42%)   · b(시계): 왼변 아래→위(0~30%) → 위변 왼→오른(16~42%)
       · 기존 SVG stroke-dasharray+pathLength 는 non-uniform viewBox(93×30 등) + vector-effect:non-scaling-stroke 에서
         대시 길이/오프셋이 서로 다른 단위로 계산돼 첫 번째 수직 변(왼쪽)이 그려지지 않고 한 갈래만 보였다.
       · 42%에 두 갈래가 오른쪽 위 모서리에서 만나고 44%에 별이 피크 → 48% 페이드. 스페셜 카드 6장·랭킹 1·2·3위·획득처 팝업 모두 동일. */
  function v64PlateDelaySec(idx) { return ((Number(idx) || 0) % 6) * -0.46; }
  /* v67 (#29458): 단일 줄기 혜성 테두리 빛 — 실제 픽셀 크기(W×H) viewBox 의 SVG 경로 2개(a 반시계 · b 시계).
     v68 (#29506): "빛줄기가 양끝단 그라데이션식으로 되었으면 좋겠는데 어때??" —
       · 같은 d 경로 위에 동심 5층 dash 스택(V68_LAYERS: l1 30px 0.14 → l5 5px 1.0 · 순백/크림 코어)을 겹쳐
         양끝이 스르르 페이드인/아웃하고 가운데만 밝은 하나의 혜성이 된다. 단일 경로라 두 조각으로 안 쪼개진다.
       · 각 층 Ci 의 중심이 최대층 Cmax 와 정확히 같도록 offset_i = (Cmax+Ci)/2 − t·L (t: 0→1) — 즉 v67 대비 (Cmax−Ci)/2 만큼 보정.
         0→42% 이동해 42% 최대층 머리가 TR 호 중점에 닿고 44% 별 피크까지 유지 → 48% 페이드(v64TextSweep·v64Star 와 같은 3.2s·--v64-d).
       · 모서리는 명패 실제 border-radius(보더 안쪽 보정 r = br − borderWidth)를 clamp(r, W/2, H/2) 해 A(arc) 둥근 경로로 맞춘다.
         경로 a: BL 호 중점 → BL 45° 호 → 아래변 → BR 90° 호 → 오른변 → TR 45° 호 중점.
         경로 b: BL 호 중점 → BL 45° 호 → 왼변 → TL 90° 호 → 위변 → TR 45° 호 중점 — 두 경로가 BL·TR 호 중점을 공유한다.
         경로 길이 L = W + H − 4r + πr (r=0 이면 직각 경로 M0 H L W H L W 0 / M0 H L0 0 L W 0).
       · SVG 좌표는 svg 자신의 픽셀 박스(랭킹 명판은 1px 보더 안쪽 패딩 박스) 1:1 실측. 스페셜 카드 6장·획득처 팝업·랭킹 1·2·3위 전부. */
  var V68_COMET_PX = 30;
  var V68_LAYERS = [
    { c: 30, w: 3.4, o: 0.24 },
    { c: 23, w: 2.6, o: 0.40 },
    { c: 17, w: 2.1, o: 0.62 },
    { c: 11, w: 1.7, o: 0.84 },
    { c: 5, w: 1.4, o: 1.00 }
  ];
  var V68_TRACE_RO = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) v68LayoutPlateTrace(entries[i].target);
  }) : null;
  /* 둥근 모서리 경로 — 반지름 rr(클램프 완료) 기준 두 경로 d 문자열과 정확한 경로 길이 L */
  function v68RoundPath(w, h, r) {
    var rr = Math.max(0, Math.min(Number(r) || 0, w / 2, h / 2));
    var f = function (v) { return Math.round(v * 100) / 100; };
    if (!(rr >= 0.5)) {
      return { a: 'M0 ' + h + ' L' + w + ' ' + h + ' L' + w + ' 0', b: 'M0 ' + h + ' L0 0 L' + w + ' 0', r: 0, L: w + h };
    }
    var k = 0.29289322 * rr;              // (1 − cos45°)·rr — 모서리 45° 호 중점 오프셋
    var ax = rr - k, ay = h - rr + k;     // BL 호 중점 (두 경로 공통 출발)
    var bx = w - k, by = k;               // TR 호 중점 (두 경로 공통 도착)
    var A = ' A' + f(rr) + ' ' + f(rr) + ' ';
    var a = 'M' + f(ax) + ' ' + f(ay) + A + '0 0 0 ' + f(rr) + ' ' + f(h) +
            ' L' + f(w - rr) + ' ' + f(h) + A + '0 0 0 ' + f(w) + ' ' + f(h - rr) +
            ' L' + f(w) + ' ' + f(rr) + A + '0 0 0 ' + f(bx) + ' ' + f(by);
    var b = 'M' + f(ax) + ' ' + f(ay) + A + '0 0 1 0 ' + f(h - rr) +
            ' L0 ' + f(rr) + A + '0 0 1 ' + f(rr) + ' 0' +
            ' L' + f(w - rr) + ' 0' + A + '0 0 1 ' + f(bx) + ' ' + f(by);
    var L = w + h - 4 * rr + Math.PI * rr;
    return { a: a, b: b, r: rr, L: L };
  }
  function v68LayoutPlateTrace(svg) {
    if (!svg || !svg.parentElement) return false;
    var sr = svg.getBoundingClientRect();
    var pr = svg.parentElement.getBoundingClientRect();
    var w = Math.round(sr.width * 100) / 100, h = Math.round(sr.height * 100) / 100;
    if (!(w >= 4 && h >= 4)) {
      w = Math.round(pr.width * 100) / 100; h = Math.round(pr.height * 100) / 100;
      if (!(w >= 4 && h >= 4)) return false;
    }
    var aPaths = svg.querySelectorAll('path.v68-path.a'), bPaths = svg.querySelectorAll('path.v68-path.b');
    if (!aPaths.length || aPaths.length !== bPaths.length) return false;
    var br = 0, bx = 0, by = 0;
    try {
      var cs = getComputedStyle(svg.parentElement);
      br = parseFloat(cs.borderTopLeftRadius) || 0;
      bx = Math.max(0, sr.left - pr.left);
      by = Math.max(0, sr.top - pr.top);
    } catch (e) {}
    var geo = v68RoundPath(w, h, Math.max(0, br - Math.max(bx, by)));
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var L = geo.L;
    var Cmax = Math.max(7, Math.min(V68_COMET_PX, Math.round(L * 0.24)));
    for (var j = 0; j < aPaths.length; j++) {
      var spec = V68_LAYERS[Math.min(j, V68_LAYERS.length - 1)];
      var Ci = (j === 0) ? Cmax : Math.max(2, Math.round(Cmax * spec.c / V68_COMET_PX));
      var off0 = (Cmax + Ci) / 2;                       // (Cmax−Ci)/2 보정 = 최대층과 중심 일치
      var dash = Ci + ' ' + (L + Ci);
      var st = '--v68-s:' + off0.toFixed(2) + 'px;--v68-e:' + (off0 - L).toFixed(2) + 'px;';
      var pa = aPaths[j], pb = bPaths[j];
      pa.setAttribute('d', geo.a); pa.setAttribute('stroke-dasharray', dash); pa.setAttribute('style', st);
      pb.setAttribute('d', geo.b); pb.setAttribute('stroke-dasharray', dash); pb.setAttribute('style', st);
      pa.setAttribute('data-v68-c', String(Ci)); pb.setAttribute('data-v68-c', String(Ci));
    }
    svg.setAttribute('data-v68-w', String(w)); svg.setAttribute('data-v68-h', String(h));
    svg.setAttribute('data-v68-r', String(Math.round(geo.r * 100) / 100));
    svg.setAttribute('data-v68-len', String(Math.round(L * 100) / 100));
    svg.setAttribute('data-v68-cmax', String(Cmax));
    return true;
  }
  function v68InitPlateTraces(root) {
    if (!root || !root.querySelectorAll) return 0;
    var list = root.querySelectorAll('.v64-plate-trace');
    var n = 0;
    for (var i = 0; i < list.length; i++) {
      var svg = list[i];
      if (!svg.__v68Obs) { svg.__v68Obs = true; if (V68_TRACE_RO) V68_TRACE_RO.observe(svg); }
      v68LayoutPlateTrace(svg); n++;
    }
    return n;
  }
  function v64PlateDecoAt(delaySec) {
    var st = '--v64-d:' + (Number(delaySec) || 0).toFixed(2) + 's';
    var paths = '';
    for (var i = 0; i < V68_LAYERS.length; i++) {
      var ln = 'l' + (i + 1);
      paths += '<path class="v68-path a ' + ln + '" fill="none" d="M0 30 L96 30 L96 0"/>' +
               '<path class="v68-path b ' + ln + '" fill="none" d="M0 30 L0 0 L96 0"/>';
    }
    return '<svg class="v64-plate-trace v68-trace" aria-hidden="true" focusable="false" style="' + st + '" viewBox="0 0 96 30">' + paths +
      '</svg>' +
      '<span class="v64-plate-star" aria-hidden="true" style="' + st + '"><span class="v64-star-core"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"/></svg></span></span>';
  }
  function v64PlateNameHtml(name, delaySec) {
    return v62Fix(String(name == null ? '' : name), { dark: true }) + v64PlateDecoAt(delaySec);
  }
  function openSpAcquireModal(id) {
    var sp = MJ.specialSkinById(id);
    if (!sp || !elSpAcqModal) return null;
    var acq = sp.acquireInfo || {};
    SPACQ.id = id;
    Audio.init(); Audio.click();
    if (elSpAcqPreview) elSpAcqPreview.style.backgroundImage = spThemeCardBgCss(id);
    /* v64 (#29075): 남자/여자 배지 삭제 · 테마 배경 안에 남(m)+여(f) 두 캐릭터 나란히 */
    if (elSpAcqCharM) { elSpAcqCharM.src = spCharUrl(id, 'm'); elSpAcqCharM.alt = (sp.variants && sp.variants.m && sp.variants.m.name) || MJ.specialSkinDisplayName(id, 'm'); }
    if (elSpAcqCharF) { elSpAcqCharF.src = spCharUrl(id, 'f'); elSpAcqCharF.alt = (sp.variants && sp.variants.f && sp.variants.f.name) || MJ.specialSkinDisplayName(id, 'f'); }
    if (elSpAcqName) {
      var acqDelay = v64PlateDelaySec(MJ.SPECIAL_SKINS.indexOf(sp) + 3);
      elSpAcqName.style.setProperty('--v64-d', acqDelay.toFixed(2) + 's');
      elSpAcqName.innerHTML = v64PlateNameHtml(MJ.specialSkinSetName(id, true), acqDelay);
      v68InitPlateTraces(elSpAcqName);
    }
    if (elSpAcqChannel) elSpAcqChannel.textContent = acq.channel || '획득처';
    if (elSpAcqTitle) elSpAcqTitle.textContent = acq.title || MJ.specialSkinSetName(id, false);
    if (elSpAcqDesc) elSpAcqDesc.textContent = acq.desc || '';
    if (elBtnSpAcqAction) elBtnSpAcqAction.textContent = acq.button || '확인';
    elSpAcqModal.classList.remove('hidden');
    return SPACQ.id;
  }
  function closeSpAcquireModal() { SPACQ.id = null; if (elSpAcqModal) elSpAcqModal.classList.add('hidden'); }
  function updateSpAcquirePreviewGender() { /* v64 (#29075): 획득처 팝업은 성별 배지 없이 남·여 Set 두 캐릭터 동시 노출 — 갱신 불필요 */ }
  function spAcquireAction() {
    var id = SPACQ.id;
    var sp = MJ.specialSkinById(id);
    var act = (sp && sp.acquireInfo && sp.acquireInfo.action) || 'close';
    closeSpAcquireModal();
    if (act === 'shop') { closeSkinModal(); openShopModal(); }
    else if (act === 'invite') { closeSkinModal(); openInviteModal(); }
    else if (act === 'roulette') { closeSkinModal(); openRouletteModal(); }
    return act;
  }
  /* v64 (#29075): 룰렛 0.1% 쇼케이스 · 친구 초대 한복 달성 썸네일 — 남·여 Set 두 캐릭터 동시 노출 (성별 무관) */
  function updateRouletteGender() {
    /* v70 (#29826): 룰렛 0.1% 로열 백작도 spCharUrl 공용 최신 원화(sp_preview)로 표시 */
    if (elRlHeroCharM) elRlHeroCharM.src = spCharUrl('sp_royal', 'm');
    if (elRlHeroCharF) elRlHeroCharF.src = spCharUrl('sp_royal', 'f');
  }
  function updateReferralGenderThumbs() {
    /* v70 (#29826): 초대 보상 한복 Set 썸네일도 spCharUrl 공용 최신 원화(sp_preview)로 표시 */
    if (elInviteMsThumbM) elInviteMsThumbM.src = spCharUrl('sp_hanbok', 'm');
    if (elInviteMsThumbF) elInviteMsThumbF.src = spCharUrl('sp_hanbok', 'f');
    if (elInviteRewardSkinImgM) elInviteRewardSkinImgM.src = spCharUrl('sp_hanbok', 'm');
    if (elInviteRewardSkinImgF) elInviteRewardSkinImgF.src = spCharUrl('sp_hanbok', 'f');
  }

  /* ======================================================================
   *  v63 (#28977·#28986·#28995): 첫 접속 프로필 설정 팝업 — 닉네임 + 성별(남자/여자) 첫 1회 무료
   * ==================================================================== */
  var FP = { open: false, gender: null, pendingAction: '' };
  /* ======================================================================
   *  v71 (#30422 · #30427): 📢 비공개 테스트 공지사항 팝업 — 기존 유저 로비 진입 1회 · 신규 유저 프로필 설정 직후
   *   · '오늘 하루 보지 않기' → localStorage mj_notice_dismiss_v71 에 KST 기준 YYYY-MM-DD 저장 → 그날은 자동 미노출
   *   · '확인' → 그냥 닫기(저장 안 함) · 로비 '공지' 버튼은 언제든 다시 열기(오늘 하루 보지 않기와 무관)
   * ==================================================================== */
  var K_NOTICE_DISMISS_V71 = 'mj_notice_dismiss_v71';
  var NOTICE = { open: false };
  function kstDateKeyV71(nowMs) {
    return new Date((nowMs == null ? Date.now() : nowMs) + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function noticeEnabledNow() { return !!TEST_NOTICE_ENABLED && !State.noNotice; }
  function noticeDismissDateV71() { try { return localStorage.getItem(K_NOTICE_DISMISS_V71) || ''; } catch (eN0) { return ''; } }
  function noticeDismissedToday() { return noticeDismissDateV71() === kstDateKeyV71(Date.now()); }
  function noticeVisibleNow() { return !!(elNoticeModal && !elNoticeModal.classList.contains('hidden')); }
  function noticeProfileOpen() { return !!(FP.open || (elFpModal && !elFpModal.classList.contains('hidden'))); }
  function openNotice() {
    if (!noticeEnabledNow() || !elNoticeModal) return false;
    if (noticeVisibleNow()) return true;
    if (noticeProfileOpen()) return false;   // 첫 프로필 설정 팝업과 절대 겹치지 않는다
    NOTICE.open = true;
    if (elNoticeLaunch) elNoticeLaunch.textContent = LAUNCH_DATE_TEXT;
    elNoticeModal.classList.remove('hidden');
    try { Audio.click(); } catch (eN1) {}
    return true;
  }
  function closeNotice() {
    NOTICE.open = false;
    if (elNoticeModal) elNoticeModal.classList.add('hidden');
    return true;
  }
  function dismissNoticeToday() {
    var key = kstDateKeyV71(Date.now());
    try { localStorage.setItem(K_NOTICE_DISMISS_V71, key); } catch (eN2) {}
    closeNotice();
    return key;
  }
  function maybeAutoShowNotice() {
    if (!noticeEnabledNow() || noticeVisibleNow() || noticeDismissedToday()) return false;
    if (noticeProfileOpen()) return false;            // 프로필 설정 팝업과 겹침 0
    if (State.screen !== 'lobby') return false;
    if (isV54StorageLocked()) return false;           // 데모·검증 세션(?unlock=1 · ?start=… · ?v53demo=1 등) 제외
    return openNotice();
  }
  function fpSkipFirstProfile() {
    if (isV54StorageLocked()) return true;   // ?v53demo/v54demo/v55demo/v56demo/unlock/sync/start 등 데모·검증 세션
    try { var q = new URLSearchParams(location.search); if ((q.get('ref') || '').trim()) return true; } catch (e) {}
    return false;
  }
  function paintFpFaces() {
    var cvs = document.querySelectorAll('#first-profile-modal canvas[data-fp-face]');
    var ft = currentFaceTone();
    for (var i = 0; i < cvs.length; i++) {
      (function (cv) {
        var g = cv.getAttribute('data-fp-face') === 'f' ? 1 : 0;
        var img = skinImgForFur('explorer', g, State.furId, furCtx(), ft);
        if (!img) return;
        var cg = cv.getContext('2d'); if (!cg) return;
        cg.clearRect(0, 0, cv.width, cv.height);
        cg.imageSmoothingEnabled = true; try { cg.imageSmoothingQuality = 'high'; } catch (e2) {}
        cg.drawImage(img, 0, 0, cv.width, cv.height);
      })(cvs[i]);
    }
  }
  function updateFpUI() {
    if (elFpNickInput && elFpNickCount) elFpNickCount.textContent = String(elFpNickInput.value || '').length + '/10';
    var cards = document.querySelectorAll('#first-profile-modal .fp-gender-card');
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-gender') === FP.gender;
      cards[i].classList.toggle('active', on);
      cards[i].setAttribute('aria-checked', String(on));
    }
    var v = MJ.nicknameValidate(elFpNickInput ? elFpNickInput.value : '');
    if (elBtnFpStart) elBtnFpStart.disabled = !(v.ok && (FP.gender === 'm' || FP.gender === 'f'));
  }
  function openFirstProfileModal(pendingAction) {
    if (!elFpModal) return null;
    Audio.init(); Audio.click();
    FP.open = true; FP.gender = null; FP.pendingAction = pendingAction || '';
    if (elFpNickInput) elFpNickInput.value = getSavedNick();
    elFpModal.classList.remove('hidden');
    paintFpFaces(); updateFpUI();
    try { if (elFpNickInput) elFpNickInput.focus(); } catch (e) {}
    return true;
  }
  function closeFirstProfile() {
    FP.open = false; FP.pendingAction = '';
    if (elFpModal) elFpModal.classList.add('hidden');
  }
  function submitFirstProfile() {
    if (!FP.open) return null;
    var v = MJ.nicknameValidate(elFpNickInput ? elFpNickInput.value : '');
    if (!v.ok) { toast(v.reason === 'empty' ? '닉네임을 입력해 주세요!' : (v.reason === 'too_long' ? '닉네임은 10자 이하로 입력해 주세요!' : '사용할 수 없는 문자가 들어 있어요!'), 'warn', 2200); return null; }
    if (FP.gender !== 'm' && FP.gender !== 'f') { toast('성별을 선택해 주세요!', 'warn', 2000); return null; }
    var locked = isV54StorageLocked();
    State.savedNick = v.nickname;
    State.spGender = FP.gender;
    State.genderPreview = null;
    State.genderChosen = true;    // 첫 성별 확정 — 이후 남↔여 변경은 성별 변경권 1장
    if (elNick) elNick.value = State.savedNick;
    if (!locked) { try { localStorage.setItem('mj_sp_gender_v34', State.spGender); } catch (e) {} }
    saveNickState();
    saveV54State();
    var pa = FP.pendingAction; FP.pendingAction = '';
    FP.open = false;
    if (elFpModal) elFpModal.classList.add('hidden');
    renderNickChip(); updateLobbyUI(); updateGenderPillUI(); renderGenderUI(); renderSkinGrid();
    updateRouletteGender(); updateReferralGenderThumbs(); paintLobbySkinFace();
    Audio.click(); if (Audio.unlock) Audio.unlock();
    toast('프로필이 설정되었어요 — 「' + State.savedNick + '」 · ' + genderLabel(State.spGender) + ' (첫 1회 무료)', 'gold', 2600);
    if (pa === 'quick') setTimeout(function () { startQuickMatch(); }, 0);
    else if (pa === 'create') setTimeout(function () { createRoom(); }, 0);
    /* v71 (#30422 · #30427): 신규 유저 — 프로필 설정을 완료(시작하기)한 직후 로비에서 공지사항 노출 (프로필 팝업과 겹침 0) */
    else setTimeout(function () { maybeAutoShowNotice(); }, 260);
    return { savedNick: State.savedNick, spGender: State.spGender, genderChosen: true };
  }

  /* 스킨 선택 모달 — v34: 기본(10종) | ✨ 스페셜(6종) 탭 + 성별 선택 (v63: 남자 | 여자 단독 · 1마리 썸네일) */
  function renderSkinGrid() {
    if (!elSkinGrid) return;
    var html = '';
    var specialTab = State.skinTab === 'special';
    var sg = currentGender();
    function skinCardHtml(sk) {
      var unlocked = MJ.skinUnlocked(sk.id, State.bestScore);
      var equipped = State.skinId === sk.id;
      var prog = Math.round(MJ.skinProgress(sk.id, State.bestScore) * 100);
      /* v61 (#28671·#28678): 잠긴 기본 스킨은 검정 실루엣 + "???" — 이름·이모지·태그라인 스포일러 0 */
      var lockTip = '잠긴 스킨 · ' + fmtNum(sk.unlock) + '점 달성 시 해금';
      var tip = unlocked ? (sk.name + ' — ' + sk.tagline) : lockTip;
      var aria = unlocked ? (sk.name + ' 스킨' + (equipped ? ' (장착 중)' : '')) : lockTip;
      return '<button type="button" class="skin-item basic' + (equipped ? ' equipped' : '') + (unlocked ? '' : ' locked') + '" data-skin="' + sk.id + '" title="' + tip + '" aria-label="' + aria + '">' +
        '<div class="skin-thumb">' +
        '<canvas class="sp1" width="128" height="128" aria-hidden="true"></canvas>' +
        '<canvas class="sp2" width="128" height="128" aria-hidden="true"></canvas>' +
        '</div>' +
        '<div class="skin-info"><b><span class="skin-name">' + (unlocked ? sk.name : '???') + '</span></b>' +
        (unlocked ? '<small>' + sk.tagline + '</small>' : '') +
        (unlocked ? '' : '<div class="skin-progress"><i style="width:' + prog + '%"></i></div>') +
        '</div>' +
        '<div class="skin-state ' + (equipped ? 'on' : (unlocked ? '' : 'off')) + '">' +
        (equipped ? '✓ 장착 중' : (unlocked ? '장착하기' : '<span class="skin-lock">🔒</span>' + fmtNum(sk.unlock) + '점')) +
        (unlocked ? '' : '<small>내 최고 ' + fmtNum(State.bestScore) + '점</small>') +
        '</div></button>';
    }
    function specialCardHtml(sp, spIdx) {
      var equipped = State.skinId === sp.id;
      var unlocked = specialSkinUnlockedGame(sp.id);
      var acq = sp.acquireInfo || {};
      /* v64 (#29062): 선택 성별 1마리 단독 + `○○(남)` / `○○(여)` 1줄 명패 + 빛 모션(글씨 왼→오른 · 테두리 BL→TR · 모서리 벌) */
      var dn = MJ.specialSkinDisplayName(sp.id, sg);
      var stateHtml = equipped ? '✓ 장착 중' : (unlocked ? '장착하기' : '<span class="sp-acq-short">' + escHtml(acq.short || '') + '</span>');
      var plateDelay = v64PlateDelaySec(spIdx);
      return '<button type="button" class="skin-item special-item special' + (equipped ? ' equipped' : '') + (unlocked ? '' : ' locked') + '" data-skin="' + sp.id + '" data-gender="' + sg + '" title="' + escHtml(dn) + ' — ' + escHtml(sp.tagline) + '" aria-label="' + escHtml(dn) + ' 스페셜 스킨' + (unlocked ? '' : ' (잠김 · 획득처 보기)') + '">' +
        '<div class="skin-thumb sp-thumb">' +
        '<canvas class="sp1" width="128" height="128" aria-hidden="true"></canvas>' +
        (unlocked ? '' : '<span class="sp-lock-badge" aria-hidden="true">' + v62Icon('lock', 13) + '</span>') +
        (equipped ? '<span class="sp-check-badge" aria-hidden="true">' + v62Icon('check', 16) + '</span>' : '') +
        '</div>' +
        '<div class="skin-info sp-nameplate" style="--v64-d:' + plateDelay.toFixed(2) + 's"><b><span class="skin-name">' + escHtml(dn) + '</span></b>' + v64PlateDecoAt(plateDelay) + '</div>' +
        '<div class="skin-state ' + (equipped ? 'on' : (unlocked ? '' : 'off sp-state-locked')) + '">' + stateHtml + '</div>' +
        '</button>';
    }
    if (specialTab) {
      for (var s2 = 0; s2 < MJ.SPECIAL_SKINS.length; s2++) html += specialCardHtml(MJ.SPECIAL_SKINS[s2], s2);
    } else {
      /* v29: 2줄 그리드(column flow)에서 윗줄 = 1~5번째, 아랫줄 = 6~10번째 */
      var cols = Math.ceil(MJ.SKINS.length / 2);
      for (var ci = 0; ci < cols; ci++) {
        for (var ri = 0; ri < 2; ri++) {
          var si = ri * cols + ci;
          if (si < MJ.SKINS.length) html += skinCardHtml(MJ.SKINS[si]);
        }
      }
    }
    elSkinGrid.classList.toggle('special-grid', specialTab);
    elSkinGrid.innerHTML = v62Fix(html, { dark: specialTab });
    v68InitPlateTraces(elSkinGrid);
    if (elSkinModalBest) elSkinModalBest.textContent = '내 최고 기록 ' + fmtNum(State.bestScore) + '점';
    var items = elSkinGrid.querySelectorAll('.skin-item');
    for (var k = 0; k < items.length; k++) {
      (function (item) {
        var sid = item.getAttribute('data-skin');
        var c1 = item.querySelector('canvas.sp1'), c2 = item.querySelector('canvas.sp2');
        var im1, im2;
        var ftPrev = currentFaceTone();
        if (MJ.isSpecialSkin(sid)) { im1 = specialImgForFur(sid, sg, State.furId, furCtx(), ftPrev); }
        else { im1 = skinImgForFur(sid, 0, State.furId, furCtx(), ftPrev); im2 = skinImgForFur(sid, 1, State.furId, furCtx(), ftPrev); }
        function paint(cv, src, gd) {
          if (!cv || !src) return;
          var cg = cv.getContext('2d');
          cg.clearRect(0, 0, 128, 128);
          cg.imageSmoothingEnabled = true; try { cg.imageSmoothingQuality = 'high'; } catch (e) {}
          cg.drawImage(src, 0, 0, 128, 128);
          /* v37: 루돌프 커플 썸네일에도 반짝이는 빨간 코 (글린트가 보이는 시점으로 고정) */
          if (sid === 'sp_rudolph') {
            cg.save(); cg.translate(64, 64);
            drawRudolphNose(cg, gd === 'f' ? 'f' : 'm', 128, 0.21, false);
            cg.restore();
          }
        }
        if (MJ.isSpecialSkin(sid)) { paint(c1, im1, sg); }
        else { paint(c1, im1, 'm'); paint(c2, im2, 'f'); }
        item.addEventListener('click', function () {
          /* v63 (#28919): 잠긴 스페셜 카드는 장착 대신 획득처 안내 팝업 */
          if (MJ.isSpecialSkin(sid) && !specialSkinUnlockedGame(sid)) { openSpAcquireModal(sid); return; }
          var ok = equipSkin(sid);
          if (!ok) {
            item.classList.remove('shake'); void item.offsetWidth; item.classList.add('shake');
            setTimeout(function () { item.classList.remove('shake'); }, 360);
          }
        });
      })(items[k]);
    }
  }
  function setSkinTab(tab) {
    State.skinTab = (tab === 'special') ? 'special' : 'basic';
    var sp = State.skinTab === 'special';
    if (elSkinTabBasic) { elSkinTabBasic.classList.toggle('active', !sp); elSkinTabBasic.setAttribute('aria-selected', String(!sp)); }
    if (elSkinTabSpecial) { elSkinTabSpecial.classList.toggle('active', sp); elSkinTabSpecial.setAttribute('aria-selected', String(sp)); }
    if (elSkinGenderRow) elSkinGenderRow.classList.toggle('hidden', !sp);
    renderGenderUI();
    if (elFurPicker) elFurPicker.classList.remove('hidden');   // v37: 스페셜 스킨도 털 색 팔레트 사용 가능
    if (elSkinModalSub) {
      elSkinModalSub.innerHTML = sp
        ? '스페셜 스킨 6종 — 카드를 눌러 획득처를 확인해 보세요! 아래에서 성별·털 색도 바꿔 보세요 · <span id="skin-modal-best"></span>'
        : '오리지널 스킨 10종 · 최고 기록을 세워 해금하세요! <span id="skin-modal-best"></span>';
      elSkinModalBest = $('skin-modal-best');
    }
    renderSkinGrid();
  }
  /* v54: 직접 적용 setter(검수 훅/호환용) — UI 성별 알약은 previewGender → 변경권 확정(confirmV54) 흐름 */
  function setSpGender(g) {
    State.spGender = MJ.normGender(g);
    State.genderPreview = null;
    if (!isV54StorageLocked()) { try { localStorage.setItem('mj_sp_gender_v34', State.spGender); } catch (e) {} }
    updateGenderPillUI(); renderGenderUI(); renderSkinGrid(); updateLobbySkinTag();
    Audio.click();
    return State.spGender;
  }
  function openSkinModal() {
    Audio.init(); Audio.click();
    if (!elSkinModal) return;
    elSkinModal.classList.remove('hidden');
    updateGenderPillUI();
    renderFacePalette();
    renderGenderUI();
    renderFurPalette();
    setSkinTab(State.skinTab);
  }
  function closeSkinModal() {
    if (elSkinModal) elSkinModal.classList.add('hidden');
    /* v54: 미리보기만 하고 닫으면 적용값으로 되돌린다 (저장·소모 0) */
    if (State.facePreview != null || State.genderPreview != null) {
      State.facePreview = null; State.genderPreview = null;
      updateLocalMonkeyFace(); updateGenderPillUI(); renderFacePalette(); renderGenderUI();
    }
  }

  /* ---------- 로비 라이브 프리뷰 (캔버스) — 고른 스킨의 P1·P2가 나무에 매달려 살랑살랑 ---------- */
  function leafShape(g, x, y, r, rot, col) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, r, r * 0.5, 0, 0, 6.283); g.fill();
    g.restore();
  }
  /* v69 (#29570 #3 · #29668): 모바일 로비 배경(assets/ui/lobby_bg_sunny.jpg 720×1280) — 나무 다리 판자 윗면(발이 딛는 곳)은 이미지 y=752(58.75%).
     CSS background-size: cover + background-position var(--lb69-bg-x/y) 를 JS 가 픽셀 단위로 계산해
     360×740 · 390×844 · 412×915 어느 비율에서도 원숭이 발바닥·그림자가 판자 위 화면 58.75% 에 정확히 닿는다.
     가로(데스크톱 1280×720)에서는 다리를 66% 지점에 두어 다리·원숭이·UI 가 겹치지 않게 한다. */
  var LB69_BG_W = 720, LB69_BG_H = 1280, LB69_DECK_SRC_Y = 752;
  var LB69_FEET_FRAC = 0.5875, LB69_FEET_FRAC_LAND = 0.66, LB69_MONKEY_SCALE = 1.27;
  var LB69_LAST = null;
  function lobby69Geom(vw, vh) {
    var scale = Math.max(vw / LB69_BG_W, vh / LB69_BG_H);
    var imgW = LB69_BG_W * scale, imgH = LB69_BG_H * scale;
    var ox = (vw - imgW) / 2;                                         // 가로 중앙
    var land = vw > vh * 1.05;                                        // 가로 화면(데스크톱·태블릿)
    var frac = land ? LB69_FEET_FRAC_LAND : LB69_FEET_FRAC;
    var oy = vh * frac - LB69_DECK_SRC_Y * scale;                     // 발이 화면 frac 지점에 오도록 세로 오프셋
    var minOy = vh - imgH;
    if (oy > 0) oy = 0; else if (oy < minOy) oy = minOy;
    var feetY = LB69_DECK_SRC_Y * scale + oy;
    return { vw: vw, vh: vh, scale: scale, x: Math.round(ox * 100) / 100, y: Math.round(oy * 100) / 100,
             feetY: Math.round(feetY * 100) / 100, frac: frac, land: land };
  }
  function drawLobbyPreview(t) {
    if (!elLobbyPreview) return;
    var cv = elLobbyPreview, g = cv.getContext('2d');
    if (!g) return;
    /* v69: 새 다리 배경 — cover 지오메트리를 계산해 배경 위치(px)와 캔버스(무대) 높이를 함께 맞춘다.
       캔버스 아래 끝 = 나무 다리 판자 윗면(--lb-deck-y) → 두 원숭이 발이 판자 위에 1px 도 어긋남 없이 닿는다. */
    var landScr = false;
    if (elLobby) {
      var lr = elLobby.getBoundingClientRect();
      var lw = lr.width || window.innerWidth, lh = lr.height || window.innerHeight;
      var geo = lobby69Geom(lw, lh);
      LB69_LAST = geo; landScr = geo.land;
      var deckY = Math.round(geo.feetY);
      var bxS = geo.x + 'px', byS = geo.y + 'px';
      if (deckY > 0 && elLobby.style.getPropertyValue('--lb-deck-y') !== deckY + 'px') elLobby.style.setProperty('--lb-deck-y', deckY + 'px');
      if (elLobby.style.getPropertyValue('--lb69-bg-x') !== bxS) elLobby.style.setProperty('--lb69-bg-x', bxS);
      if (elLobby.style.getPropertyValue('--lb69-bg-y') !== byS) elLobby.style.setProperty('--lb69-bg-y', byS);
    }
    var cw = cv.clientWidth, ch = cv.clientHeight;
    if (!cw || !ch) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var tw = Math.round(cw * dpr), th = Math.round(ch * dpr);
    if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* v32: 풀스크린 타이틀 화면 — 캔버스는 투명하고 배경은 로비 CSS가 전체 화면으로 그린다.
       v60: 캔버스 아래 끝 = 나무 다리 윗면(deck) — 두 원숭이 발이 다리에 닿는다. */
    g.clearRect(0, 0, cw, ch);

    var sk = MJ.skinById(State.skinId);
    var lgPrev = MJ.soloGenders(currentGender());
    var ftLob = currentFaceTone();
    var im1, im2;
    if (sk.isSpecial) {
      im1 = specialImgForFur(sk.id, lgPrev[0], State.furId, furCtx(), ftLob); im2 = specialImgForFur(sk.id, lgPrev[1], State.furId, furCtx(), ftLob);
    } else {
      im1 = skinImgForFur(sk.id, 0, State.furId, furCtx(), ftLob); im2 = skinImgForFur(sk.id, 1, State.furId, furCtx(), ftLob);
    }

    /* v69: 원숭이 크기 ×1.27 (v68 190→240·390px 폭 179→228) — 다리 위에서 더 크게 */
    var mSize = Math.max(96, Math.min(ch * 0.88, cw * 0.585, landScr ? 222 : 240));
    var groundY = ch - 2;                                  // v69: 캔버스 아래 끝 = 새 나무 다리 판자 윗면
    var cx = cw / 2;
    var gap = Math.min(cw * 0.215, mSize * 0.60);         // 두 원숭이 중심 사이 반거리 (커진 만큼 살짝 벌려 겹침 방지)
    /* 번갈아 통통 뛰기 — P1이 먼저, P2가 이어서 (부드러운 |sin| 바운스 + 착지 스쿼시) */
    var ph = t * 3.9;
    var b1 = Math.max(0, Math.sin(ph));
    var b2 = Math.max(0, Math.sin(ph + Math.PI));
    var h1 = b1 * b1, h2 = b2 * b2;
    var jump1 = h1 * Math.min(ch * 0.085, mSize * 0.30), jump2 = h2 * Math.min(ch * 0.085, mSize * 0.30);
    var sway = Math.sin(t * 1.9) * 0.05;
    var tilt1 = -0.04 + sway + Math.sin(ph) * 0.035;
    var tilt2 = 0.04 - sway - Math.sin(ph) * 0.035;
    var p1x = cx - gap, p2x = cx + gap;
    var footOff = 0.955;                                  // 스프라이트 안 발바닥 y 비율
    var p1Top = groundY - mSize * footOff - jump1;
    var p2Top = groundY - mSize * footOff - jump2;

    /* 부드러운 바닥 그림자 (점프할수록 작아지고 옅어진다) */
    function shadow(sx, h) {
      var k = 1 - h * 0.42;
      g.save();
      g.fillStyle = 'rgba(8, 30, 16, ' + (0.26 * k).toFixed(3) + ')';
      g.beginPath();
      g.ellipse(sx, groundY + mSize * 0.015, mSize * 0.27 * k, mSize * 0.052 * k, 0, 0, 6.2832);
      g.fill();
      g.restore();
    }
    shadow(p1x, h1); shadow(p2x, h2);

    /* 두 원숭이를 잇는 탄성 고무줄 — 손 위치에서 처지는 호, 뛸 때 출렁인다 */
    var hx1 = p1x + (0.665 - 0.5) * mSize, hy1 = p1Top + 0.775 * mSize;
    var hx2 = p2x + (1 - 0.415 - 0.5) * mSize, hy2 = p2Top + 0.775 * mSize;
    var midX = (hx1 + hx2) / 2 + Math.sin(t * 2.1) * mSize * 0.03;
    var midY = (hy1 + hy2) / 2 + mSize * (0.25 + Math.max(0, Math.sin(ph * 0.5)) * 0.05) + Math.sin(t * 3.1) * 2.4;
    function ropeLine() {
      g.beginPath();
      g.moveTo(hx1, hy1);
      g.quadraticCurveTo(midX, midY, hx2, hy2);
      g.stroke();
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#4a2c14'; g.lineWidth = Math.max(4, mSize * 0.036); ropeLine();
    g.strokeStyle = '#ff8a55'; g.lineWidth = Math.max(2.2, mSize * 0.020); ropeLine();
    g.strokeStyle = 'rgba(255, 226, 170, 0.55)'; g.lineWidth = Math.max(1, mSize * 0.007); ropeLine();
    g.fillStyle = '#4a2c14';
    g.beginPath(); g.arc(hx1, hy1, mSize * 0.026, 0, 6.2832); g.fill();
    g.beginPath(); g.arc(hx2, hy2, mSize * 0.026, 0, 6.2832); g.fill();

    function drawPrevMonkey(im, emoji, mx, top, ang, hop, flip, noseGd, noseT) {
      g.save();
      g.translate(mx, top + mSize * 0.5);
      g.rotate(ang);
      /* 착지 순간 살짝 납작해지는 스쿼시, 공중에서 살짝 길쭉 */
      var sy = 1 + (0.5 - hop) * 0.045;
      var sx = 1 / sy;
      g.scale(sx, sy);
      if (im) {
        g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {}
        if (flip) g.scale(-1, 1);
        g.drawImage(im, -mSize * 0.5, -mSize * 0.5, mSize, mSize);
        /* v37: 루돌프 커플 — 반짝이는 빨간 코. v45: g.scale(-1,1) 이 이미 켜져 있으므로 flip 인자는 항상 false
         *      (flip=true 를 또 넘겨 이중 반전 → 여자 루돌프 코가 오른쪽 볼·귀에 붙던 버그 수정) */
        if (noseGd) drawRudolphNose(g, noseGd, mSize, noseT || t, false);
      } else {
        g.font = Math.round(mSize * 0.55) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(emoji || '🐵', 0, 0);
      }
      g.restore();
    }
    /* v34: 스페셜 스킨이면 두 원숭이 뒤에 성별 맞춤 오라·점프 궤적 VFX
     * v54 (#27097): 로비 홉은 수직 속도(vy=-h*600)만 있어 궤적 리본이 드레스 아래로 곧장 뻗어
     *  캔버스 하단에 잘린 붉은 사각 패치처럼 보이던 문제 수정 → 좌우 뒤쪽으로 짧은 수평 스웨시. */
    if (sk.isSpecial) {
      var airL1 = h1 > 0.12 ? Math.min(0.45, (h1 + 0.25) * 0.5) : 0;
      var airL2 = h2 > 0.12 ? Math.min(0.45, (h2 + 0.25) * 0.5) : 0;
      drawSpecialVfx(g, sk.id, lgPrev[0], p1x, p1Top + mSize * 0.50, mSize, t, airL1, 1, 520, -60);
      drawSpecialVfx(g, sk.id, lgPrev[1], p2x, p2Top + mSize * 0.50, mSize, t + 2.3, airL2, -1, -520, -60);
    }
    drawPrevMonkey(im1, '🐵', p1x, p1Top, tilt1, h1, false, sk.id === 'sp_rudolph' ? lgPrev[0] : null, t);
    drawPrevMonkey(im2, '🙈', p2x, p2Top, tilt2, h2, true, sk.id === 'sp_rudolph' ? lgPrev[1] : null, t + 2.3);

    /* 햇살 속 반짝이 · 떠다니는 잎 */
    for (var si = 0; si < 5; si++) {
      var phs = (t * 0.10 + si * 0.23) % 1;
      var lx = cw * (0.10 + si * 0.21) + Math.sin(t * 0.9 + si * 1.7) * 14;
      var ly = ch * (1.02 - phs * 0.92);
      leafShape(g, lx, ly, 4 + (si % 2) * 1.6, t * 0.7 + si, si % 3 === 0 ? '#ffd85a' : (si % 3 === 1 ? '#8fe08a' : '#fff2b0'));
    }
  }

  /* ---------- 월간 시즌 랭킹 (Supabase RPC + 로컬 폴백) ---------- */
  var RANK = { open: false, mode: 'all', loading: false, rows: [], serverOk: null, weeklyOk: null, serverCheckedAt: 0, seq: 0, prevBadges: {}, season: '', prevSeason: '', lastAdDecision: null, weeklyHasGender: null };   /* v81: 서버 gender 인자 지원 여부 캐시(null=미확인 · true=10인자 지원 · false=미지원 → 9인자 폴백) */
  var LOCAL_SCORES_KEY = 'mj_local_scores_v18';
  function sbHeaders() { return { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }; }
  function fetchWithTimeout(url, opts, ms) {
    return new Promise(function (resolve, reject) {
      var done = false, ctrl = null, timer = null;
      opts = opts || {};
      try { if (typeof AbortController !== 'undefined') { ctrl = new AbortController(); opts.signal = ctrl.signal; } } catch (e) {}
      timer = setTimeout(function () {
        if (done) return; done = true;
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        reject(new Error('timeout'));
      }, ms || 6000);
      try {
        fetch(url, opts).then(function (res) {
          if (done) return; done = true; clearTimeout(timer); resolve(res);
        }, function (err) { if (done) return; done = true; clearTimeout(timer); reject(err); });
      } catch (err) { if (done) return; done = true; clearTimeout(timer); reject(err); }
    });
  }
  /* v18: Supabase REST 요청은 백그라운드 Worker에서 보낸다.
   *  - 랭킹 SQL이 아직 실행되지 않은 초기에는 테이블/함수가 없어 HTTP 404(PGRST205/PGRST202)가 돌아오는데,
   *    메인 창의 fetch로 보내면 브라우저가 "Failed to load resource: 404" 콘솔 에러를 찍는다.
   *  - Worker에서 보내면 응답 상태를 그대로 받아 조용히 로컬 기록으로 폴백하고, 페이지 콘솔은 깨끗하게 유지된다.
   *    (SQL이 실행되면 같은 요청이 200으로 성공해 즉시 실시간 랭킹이 된다) */
  var LB_WORKER_SRC = [
    'self.onmessage = function (e) {',
    '  var d = e.data || {};',
    '  try {',
    '    fetch(d.url, d.opts || {}).then(function (res) {',
    '      return res.text().then(function (txt) { self.postMessage({ id: d.id, ok: res.ok, status: res.status, text: txt }); });',
    '    }, function (err) { self.postMessage({ id: d.id, ok: false, status: 0, text: String((err && err.message) || err) }); });',
    '  } catch (err) { self.postMessage({ id: d.id, ok: false, status: 0, text: String((err && err.message) || err) }); }',
    '};'
  ].join('\n');
  var lbWorker = null, lbWorkerSeq = 0, lbPending = {};
  function getLbWorker() {
    if (lbWorker) return lbWorker;
    try {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
      var blob = new Blob([LB_WORKER_SRC], { type: 'application/javascript' });
      lbWorker = new Worker(URL.createObjectURL(blob));
      lbWorker.onmessage = function (ev) {
        var d = ev.data || {};
        var cb = lbPending[d.id]; if (!cb) return;
        delete lbPending[d.id];
        cb({ ok: !!d.ok, status: d.status || 0, text: d.text || '' });
      };
      lbWorker.onerror = function () { lbWorker = null; };
    } catch (e) { lbWorker = null; }
    return lbWorker;
  }
  /* 통합 요청: Worker가 있으면 Worker로(콘솔 404 없음), 없으면 일반 fetch로 폴백 */
  function lbRequest(url, opts, ms) {
    return new Promise(function (resolve, reject) {
      var w = getLbWorker();
      if (!w) {
        fetchWithTimeout(url, opts, ms).then(function (res) {
          return res.text().then(function (txt) { resolve({ ok: res.ok, status: res.status, text: txt }); });
        }, reject);
        return;
      }
      var id = ++lbWorkerSeq, done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true; delete lbPending[id]; reject(new Error('timeout'));
      }, ms || 6000);
      lbPending[id] = function (r) { if (done) return; done = true; clearTimeout(timer); resolve(r); };
      try { w.postMessage({ id: id, url: url, opts: opts }); }
      catch (err) { if (done) return; done = true; clearTimeout(timer); delete lbPending[id]; reject(err); }
    });
  }
  function checkRankingServer(force) {
    var now = Date.now();
    if (!force && RANK.serverOk != null && now - RANK.serverCheckedAt < 30000) return Promise.resolve(RANK.serverOk);
    return lbRequest(SB_URL + '/rest/v1/monkey_jump_scores?select=id&limit=1', { method: 'GET', headers: sbHeaders() }, 5000)
      .then(function (r) {
        RANK.serverOk = !!r.ok;
        RANK.serverCheckedAt = Date.now();
        return RANK.serverOk;
      }, function () {
        RANK.serverOk = false; RANK.serverCheckedAt = Date.now();
        return false;
      });
  }
  function loadLocalScores() {
    try {
      var raw = localStorage.getItem(LOCAL_SCORES_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Object.prototype.toString.call(arr) === '[object Array]' ? arr : [];
    } catch (e) { return []; }
  }
  function saveLocalScore(rec) {
    try {
      var arr = loadLocalScores();
      var found = null;
      for (var i = 0; i < arr.length; i++) {
        var r = arr[i];
        if (r.season === rec.season && r.mode === rec.mode && String(r.nickname).toLowerCase() === String(rec.nickname).toLowerCase()) { found = r; break; }
      }
      if (found) {
        if (rec.score >= found.score) {
          found.score = rec.score; found.tier = rec.tier; found.bananas = rec.bananas; found.skin_id = rec.skin_id; found.updated_at = rec.updated_at;
        }
      } else arr.push(rec);
      arr.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      if (arr.length > 300) arr = arr.slice(0, 300);
      localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(arr));
    } catch (e) {}
  }
  var elRankPodium = $('rank-podium');
  /* v53: 주간 랭킹 로컬 기록 (프로덕션 주간 테이블이 아직 없어도 안전 폴백) */
  function loadLocalWeeklyScores() {
    try {
      var arr = readJSONKey(K_WEEKLY_LOCAL, []);
      return Object.prototype.toString.call(arr) === '[object Array]' ? arr : [];
    } catch (e) { return []; }
  }
  function saveLocalWeeklyScore(rec) {
    try {
      var arr = loadLocalWeeklyScores();
      var found = null;
      for (var i = 0; i < arr.length; i++) {
        var r = arr[i];
        if (r.season === rec.season && r.mode === rec.mode && String(r.nickname).toLowerCase() === String(rec.nickname).toLowerCase()) { found = r; break; }
      }
      var recG = (rec.gender === 'm' || rec.gender === 'f') ? rec.gender : null;   /* v81: 실제 플레이 성별 */
      if (found) {
        if (rec.score >= found.score) {
          found.score = rec.score; found.tier = rec.tier; found.bananas = rec.bananas; found.skin_id = rec.skin_id; found.fur_id = rec.fur_id; found.face_tone = rec.face_tone || 'default'; found.updated_at = rec.updated_at;
          if (rec.account_level != null) found.account_level = rec.account_level;
          if (recG) found.gender = recG;
        } else if (found.gender == null && recG) {
          found.gender = recG;   /* v81: 점수 갱신이 아니어도 기존 행에 gender 가 없으면 보충 */
        }
      } else arr.push(rec);
      arr.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
      if (arr.length > 400) arr = arr.slice(0, 400);
      writeJSONKey(K_WEEKLY_LOCAL, arr);
    } catch (e) {}
  }
  /* v53 주간 테이블/ RPC 존재 확인 — 없으면(404) 조용히 로컬 폴백 */
  function checkWeeklyServer(force) {
    var now = Date.now();
    if (!force && RANK.weeklyOk != null && now - RANK.serverCheckedAt < 30000) return Promise.resolve(RANK.weeklyOk);
    return lbRequest(SB_URL + '/rest/v1/monkey_weekly_scores?select=id&limit=1', { method: 'GET', headers: sbHeaders() }, 5000)
      .then(function (r) { RANK.weeklyOk = !!r.ok; RANK.serverCheckedAt = Date.now(); return RANK.weeklyOk; },
            function () { RANK.weeklyOk = false; RANK.serverCheckedAt = Date.now(); return false; });
  }
  /* v67 (#29458): 주간 점수 제출 9번째 인자 p_account_level — rec 에 담긴 레벨 우선, 없으면 현재 계정 레벨. 정수 1~9999 */
  function weeklySubmitAccountLevel(rec) {
    var lvl = (rec && rec.account_level != null) ? rec.account_level
      : ((State && State.accountLevel != null) ? State.accountLevel : accountLevelNow().level);
    return MJ.clampAccountLevel(lvl);
  }
  /* v81: 주간 점수 제출 — 10인자(p_gender) 우선, 서버 SQL 미적용(404/400)이면 즉시 기존 9인자로 자동 폴백 */
  function submitWeeklyRecord(rec) {
    saveLocalWeeklyScore(rec);
    checkWeeklyServer().then(function (ok) {
      if (!ok) return;
      var g = (rec && (rec.gender === 'm' || rec.gender === 'f')) ? rec.gender : null;
      function postWeekly(withGender) {
        var payload = { p_season: rec.season, p_mode: rec.mode, p_nickname: rec.nickname, p_skin_id: rec.skin_id, p_fur_id: rec.fur_id, p_score: rec.score, p_tier: rec.tier, p_bananas: rec.bananas, p_account_level: weeklySubmitAccountLevel(rec) };
        if (withGender) payload.p_gender = g;
        return lbRequest(SB_URL + '/rest/v1/rpc/submit_monkey_weekly_score', {
          method: 'POST', headers: sbHeaders(), body: JSON.stringify(payload)
        }, 6000);
      }
      function done(r) { RANK.weeklyOk = !!r.ok; RANK.serverCheckedAt = Date.now(); }
      function fail() { RANK.weeklyOk = false; RANK.serverCheckedAt = Date.now(); }
      if (RANK.weeklyHasGender === false) {
        postWeekly(false).then(done, fail);
        return;
      }
      postWeekly(true).then(function (r) {
        if (!r.ok && (r.status === 404 || r.status === 400)) {
          RANK.weeklyHasGender = false;   /* 아직 v81 SQL 미적용 — 이후 제출은 9인자로 바로 보낸다 */
          return postWeekly(false).then(done, fail);
        }
        if (r.ok && RANK.weeklyHasGender == null) RANK.weeklyHasGender = true;
        done(r);
      }, fail);
    });
  }
  /* 서버 제출 — Supabase RPC submit_monkey_score (기존 월간 테이블 호환 유지). 실패(테이블 없음 포함)해도 조용히 로컬 기록만 남긴다 */
  function submitScoreRecord(rec) {
    saveLocalScore(rec);
    lbRequest(SB_URL + '/rest/v1/rpc/submit_monkey_score', {
      method: 'POST', headers: sbHeaders(),
      body: JSON.stringify({ p_season: rec.season, p_mode: rec.mode, p_nickname: rec.nickname, p_skin_id: rec.skin_id, p_score: rec.score, p_tier: rec.tier, p_bananas: rec.bananas })
    }, 6000).then(function (r) {
      RANK.serverOk = !!r.ok; RANK.serverCheckedAt = Date.now();
    }, function () {
      RANK.serverOk = false; RANK.serverCheckedAt = Date.now();
    });
  }
  /* 게임 오버 시 현재 주간 시즌 랭킹에 자동 등록 (동일 닉네임·모드·시즌은 최고 점수만 갱신)
   *  v53: 주간 시즌 키 'YYYY-Www' 로 주간 테이블/RPC에 제출 + 기존 월간 RPC에도 호환 제출. */
  function submitGameOverScore() {
    if (State.scoreSubmitted || !world) return;
    /* v37: 테스트 시작 모드 — 시즌 랭킹 submit_monkey_score RPC · 로컬 랭킹 기록 모두 건너뛴다 */
    if (isTestStartSession()) {
      State.scoreSubmitted = true;
      State.gameOverRankMsg = '🧪 테스트 시작 모드 — 랭킹에는 등록하지 않아요';
      if (elGoRank) elGoRank.innerHTML = v62Fix(State.gameOverRankMsg);
      return;
    }
    var mode = State.mode === 'solo' ? 'solo' : 'coop';
    var nick = State.mode === 'solo' ? String(State.gameNick || '').trim() : String(net.nick || '').trim();
    if (!nick) { if (elGoRank) elGoRank.textContent = '닉네임을 설정하면 주간 랭킹에 기록돼요!'; return; }
    var s = MJ.getStats(world);
    if (s.finalScore <= 0) return;
    var now = Date.now();
    var weekKey = MJ.weeklySeasonKey(now);
    var lvlInfo = accountLevelNow();   /* v67: 게임오버 EXP 적립(grantAccountXpForRun) 이후의 계정 레벨을 전송 */
    var wrec = {
      season: weekKey, mode: mode, nickname: nick.slice(0, 10),
      skin_id: monkeySkinId(State.localIndex), fur_id: MJ.normFurId(State.furId), face_tone: MJ.normFaceToneId(State.faceTone), score: s.finalScore, tier: s.tier || 1, bananas: s.bananas || 0,
      account_level: lvlInfo.level,
      gender: (State.mode === 'solo' ? MJ.normGender(State.spGender) : monkeyGender(State.localIndex)),   /* v81: 실제 플레이 캐릭터 성별 */
      updated_at: new Date().toISOString()
    };
    State.scoreSubmitted = true;
    submitWeeklyRecord(wrec);
    var mrec = {
      season: MJ.seasonKey(now), mode: mode, nickname: nick.slice(0, 10),
      skin_id: monkeySkinId(State.localIndex), score: s.finalScore, tier: s.tier || 1, bananas: s.bananas || 0,
      updated_at: new Date().toISOString()
    };
    submitScoreRecord(mrec);
    State.gameOverRankMsg = '🏆 ' + weekKey + ' 주간 랭킹에 등록했어요! (' + (mode === 'solo' ? '1인' : '2인 협동 최종 2×') + ' · ' + fmtNum(s.finalScore) + '점)';
    if (elGoRank) elGoRank.innerHTML = v62Fix(State.gameOverRankMsg);
  }
  function myNickNow() {
    var n = getSavedNick();
    if (State.mode === 'online' && net.nick) n = net.nick;
    return n.slice(0, 10);
  }
  function rankSkin(skinId) { return MJ.skinById(skinId); }
  function rankNormSkinId(skinId) { var sk = MJ.skinById(String(skinId || '')); return sk ? sk.id : 'explorer'; }
  /* 랭킹 행의 실제 스킨+털색+얼굴색 캐릭터 (남의 색은 내 해금 목록과 무관하게 전부 허용 → {all:true}) */
  function rankRowFaceTone(row) {
    if (!row) return 'default';
    var raw = row.face_tone != null ? row.face_tone : row.faceTone;
    return MJ.normFaceToneId(raw);
  }
  function rankCharImage(skinId, furId, gender, faceTone) {
    var sid = rankNormSkinId(skinId);
    var fid = MJ.normFurId(furId || 'auto');
    var ctxAll = { all: true };
    var gd = gender === 'f' ? 'f' : 'm';
    var ft = MJ.normFaceToneId(faceTone);
    if (MJ.isSpecialSkin(sid)) return specialImgForFur(sid, gd, fid, ctxAll, ft) || specialImgFor(sid, gd);
    return skinImgForFur(sid, 0, fid, ctxAll, ft) || skinImgFor(sid, 0);
  }
  /* v81: 랭킹 행의 실제 캐릭터 성별 — row.gender('f'/'m') 우선 · 없으면 내 행은 내 성별(spGender) · 남의 행은 'm' 폴백
   *  (예전 mode==='coop' → 무조건 여캐 / solo → 무조건 남캐 하드코딩을 완전히 제거) */
  function rankRowGender(row, isMe) {
    var rg = row && typeof row.gender === 'string' ? row.gender.toLowerCase() : '';
    if (rg === 'f' || rg === 'm') return rg;
    if (isMe) return MJ.normGender(State.spGender);
    return 'm';
  }
  function paintRankChar(cv, row) {
    if (!cv || !row) return;
    var cg = cv.getContext('2d'); if (!cg) return;
    cg.clearRect(0, 0, cv.width, cv.height);
    var sid = rankNormSkinId(row.skin_id);
    var myNick = myNickNow().toLowerCase();
    var isMe = !!myNick && String(row.nickname || '').toLowerCase() === myNick;
    var gd = rankRowGender(row, isMe);
    var img = rankCharImage(sid, row.fur_id, gd, rankRowFaceTone(row));
    if (img) {
      cg.imageSmoothingEnabled = true; try { cg.imageSmoothingQuality = 'high'; } catch (e) {}
      cg.drawImage(img, 0, 0, cv.width, cv.height);
    }
    if (sid === 'sp_rudolph') { cg.save(); cg.translate(cv.width / 2, cv.height / 2); drawRudolphNose(cg, gd, cv.width, 0.21, false); cg.restore(); }
  }
  function prevBadgeFor(nickname) {
    var key = String(nickname || '').trim().toLowerCase();
    var pb = RANK.prevBadges && RANK.prevBadges[key];
    if (!pb) return '';
    return '<span class="prev-badge p' + pb.rank + '" title="지난 주 ' + pb.rank + '위">' + MJ.prevBadgeLabel(pb.rank) + '</span>';
  }
  function filterRankRows(rows, mode) {
    var out = [];
    for (var i = 0; i < (rows || []).length; i++) {
      var r = rows[i];
      if (!r) continue;
      if (mode && mode !== 'all' && r.mode !== mode) continue;
      var cp = {};
      for (var k in r) if (Object.prototype.hasOwnProperty.call(r, k)) cp[k] = r[k];
      cp.rank = out.length + 1;
      out.push(cp);
    }
    return out;
  }
  /* 금·은·동 3단 단상 — 2위·1위·3위 순서로 배치
   * v54(#27201): 라이브 rAF 애니메이션 — 호흡 바운스·살짝 들썩임·미세 기울임(1위는 더 신나게)
   *  + 스페셜 스킨 시그니처 VFX(일반 스킨은 경량 반짝이) · 모달 닫히면 rAF 즉시 정지. */
  var PODIUM_ANIM = { raf: 0, last: 0, t: 0, slots: [] };
  function stopPodiumAnim() {
    if (PODIUM_ANIM.raf) { try { cancelAnimationFrame(PODIUM_ANIM.raf); } catch (e) {} PODIUM_ANIM.raf = 0; }
    PODIUM_ANIM.slots = [];
  }
  function startPodiumAnim() {
    if (PODIUM_ANIM.raf || !RANK.open) return;
    if (!elRankModal || elRankModal.classList.contains('hidden')) return;
    PODIUM_ANIM.last = performance.now();
    function tick(now) {
      if (!RANK.open || !elRankModal || elRankModal.classList.contains('hidden')) { PODIUM_ANIM.raf = 0; return; }
      var dt = Math.min(0.05, Math.max(0, (now - PODIUM_ANIM.last) / 1000));
      PODIUM_ANIM.last = now; PODIUM_ANIM.t += dt;
      drawPodiumLive(PODIUM_ANIM.t);
      PODIUM_ANIM.raf = requestAnimationFrame(tick);
    }
    PODIUM_ANIM.raf = requestAnimationFrame(tick);
  }
  function podiumVfxSparkles(g, W, cx, cy, r, t, p, col) {
    for (var i = 0; i < 5; i++) {
      var ph = t * (1.3 + i * 0.17) + i * 1.9 + (p || 0);
      var rx = cx + Math.sin(ph) * r * (0.72 + 0.14 * i);
      var ry = cy - r * 0.26 + Math.cos(ph * 1.31 + i) * r * 0.9;
      var a = 0.32 + 0.58 * Math.abs(Math.sin(ph * 1.7 + i));
      var sr = W * (0.020 + 0.012 * (i % 2));
      g.save(); g.globalAlpha = a; g.fillStyle = col;
      g.translate(rx, ry); g.rotate(ph * 0.7);
      g.beginPath();
      g.moveTo(0, -sr); g.quadraticCurveTo(sr * 0.16, -sr * 0.16, sr, 0); g.quadraticCurveTo(sr * 0.16, sr * 0.16, 0, sr);
      g.quadraticCurveTo(-sr * 0.16, sr * 0.16, -sr, 0); g.quadraticCurveTo(-sr * 0.16, -sr * 0.16, 0, -sr);
      g.fill(); g.restore();
    }
  }
  function drawPodiumLive(t) {
    var slots = PODIUM_ANIM.slots;
    if (!slots || !slots.length) return;
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i], cv = sl.cv, row = sl.row;
      if (!cv || !row) continue;
      var g = cv.getContext('2d'); if (!g) continue;
      var W = cv.width, H = cv.height;
      g.clearRect(0, 0, W, H);
      var pos = sl.pos;
      var sid = rankNormSkinId(row.skin_id);
      var gd = rankRowGender(row, sl.isMe);
      var img = rankCharImage(sid, row.fur_id, gd, rankRowFaceTone(row));
      if (!img) continue;
      var is1 = pos === 1;
      var ph = t * (is1 ? 3.4 : 2.7) + (pos === 2 ? 0.9 : (pos === 3 ? 2.1 : 0));
      var b = Math.abs(Math.sin(ph));
      var hop = b * b * (is1 ? 0.10 : 0.055) * H;
      var tilt = Math.sin(ph * 0.63 + pos) * (is1 ? 0.10 : 0.055) + Math.sin(t * 1.3 + pos) * 0.02;
      var sy = (is1 ? 1 + 0.03 * Math.sin(ph * 2) : 1 + 0.022 * Math.sin(ph * 2));
      var sx = 1 / sy;
      var size = W * (is1 ? 0.86 : 0.80);
      var cx = W * 0.5, baseY = H * 0.95;
      g.save();
      g.imageSmoothingEnabled = true; try { g.imageSmoothingQuality = 'high'; } catch (e) {}
      if (MJ.isSpecialSkin(sid)) {
        var airK = is1 ? Math.min(1, 0.25 + b * 0.85) : Math.min(1, 0.15 + b * 0.7);
        drawSpecialVfx(g, sid, gd, cx, baseY - hop - size * 0.50, size, t + pos, airK, pos === 2 ? 1 : -1, 0, 0);
      } else {
        podiumVfxSparkles(g, W, cx, baseY - size * 0.55 - hop, size * 0.72, t, pos, pos === 1 ? 'rgba(255,226,120,0.95)' : (pos === 2 ? 'rgba(220,235,255,0.9)' : 'rgba(255,190,130,0.9)'));
      }
      g.translate(cx, baseY - hop);
      g.rotate(tilt);
      g.scale(sx, sy);
      g.drawImage(img, -size * 0.5, -size, size, size);
      if (sid === 'sp_rudolph') { g.translate(0, -size * 0.5); drawRudolphNose(g, gd, size, t, false); }
      g.restore();
    }
  }
  /* v61 눈 검수 (#28767 후속): 대리석 명판 닉네임 5~6글자가 말줄임 없이 들어가도록 폰트 자동 축소 */
  function fitPodiumNames() {
    if (!elRankPodium || elRankModal && elRankModal.classList.contains('hidden')) return;
    var nicks = elRankPodium.querySelectorAll('.podium-ped .podium-nick');
    for (var i = 0; i < nicks.length; i++) {
      var el = nicks[i];
      if (!el.clientWidth) continue;
      el.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(el).fontSize) || 9;
      var guard = 0;
      while (el.scrollWidth > el.clientWidth + 0.5 && fs > 5.4 && guard < 40) {
        fs -= 0.3; guard++;
        el.style.fontSize = fs.toFixed(2) + 'px';
      }
    }
  }
  function renderRankPodium(rows) {
    if (!elRankPodium) return;
    var myNick = myNickNow().toLowerCase();
    var medals = ['🥇', '🥈', '🥉'];
    var order = [2, 1, 3];
    var html = '';
    PODIUM_ANIM.slots = [];
    for (var oi = 0; oi < order.length; oi++) {
      var pos = order[oi];
      var r = rows[pos - 1];
      /* v61 (#28519 #1): 메달+순위 리본은 머리 위 플로팅 배지 · 명판에는 닉네임과 점수만 */
      /* v77 (#37137): 전 시즌 배지는 순위 리본 바로 아래(세로 정렬) — prev-badge 가 있을 때만 .has-prev 로 간격 확보 */
      var rankBadgeInner = '<span class="podium-rank-badge p' + pos + '"><span class="podium-medal">' + medals[pos - 1] + '</span><span class="podium-num">' + pos + '위</span></span>';
      if (!r) {
        html += '<div class="podium-slot p' + pos + ' empty" data-rank="' + pos + '">' +
          '<div class="podium-badge">' + rankBadgeInner + '</div>' +
          '<div class="podium-stage p' + pos + '"><div class="podium-char"></div></div>' +
          '<div class="podium-ped"><div class="podium-nick">—</div></div></div>';
        continue;
      }
      var nm = String(r.nickname || '플레이어');
      var prevBadge = prevBadgeFor(nm);
      var rankBadge = '<div class="podium-badge' + (prevBadge ? ' has-prev' : '') + '">' + rankBadgeInner;   // </div>는 prevBadgeFor 뒤 슬롯 안에서 닫는다
      var isMe = myNick && nm.toLowerCase() === myNick;
      var nickTxt = nm + (isMe ? ' · 나' : '');
      var sparkles = '';
      for (var spi = 0; spi < 6; spi++) sparkles += '<i></i>';
      /* v65 (#29181): 1·2·3위 명판 — 글씨 스윕(--v64-d 상속)과 테두리/별 데코가 같은 지연(v64PlateDelaySec)을 공유 */
      var pedDelay = v64PlateDelaySec(pos);
      html += '<div class="podium-slot p' + pos + (isMe ? ' me' : '') + '" data-rank="' + pos + '" data-nick="' + escHtml(nm) + '" data-face-tone="' + rankRowFaceTone(r) + '">' +
        rankBadge + prevBadge + '</div>' +
        '<div class="podium-stage p' + pos + '">' +
        (pos === 1 ? '<div class="podium-rays" aria-hidden="true"></div>' : '') +
        '<div class="podium-sparkles p' + pos + '" aria-hidden="true">' + sparkles + '</div>' +
        '<div class="podium-char"><canvas width="144" height="144" aria-hidden="true"></canvas></div>' +
        '</div>' +
        '<div class="podium-ped has-plate p' + pos + '" style="--v64-d:' + pedDelay.toFixed(2) + 's">' + v64PlateDecoAt(pedDelay) + '<div class="podium-nick" data-text="' + escHtml(nickTxt) + '">' + escHtml(nickTxt) + '</div>' +
        '<div class="podium-pts">' + fmtNum(r.score) + '점</div></div></div>';
    }
    elRankPodium.innerHTML = v62Fix(html);
    fitPodiumNames();
    v68InitPlateTraces(elRankPodium);
    var slots = elRankPodium.querySelectorAll('.podium-slot');
    for (var i = 0; i < slots.length; i++) {
      var posN = parseInt(slots[i].getAttribute('data-rank'), 10);
      var row = rows[posN - 1];
      var cv = slots[i].querySelector('canvas');
      if (row && cv) {
        var slotIsMe = !!myNick && String(row.nickname || '').toLowerCase() === myNick;
        PODIUM_ANIM.slots.push({ pos: posN, cv: cv, row: row, isMe: slotIsMe });
      }
    }
    if (PODIUM_ANIM.slots.length) {
      drawPodiumLive(0.42);            // 첫 프레임(정지 상태에서도 캐릭터가 보이게)
      if (RANK.open) startPodiumAnim();
    }
  }
  /* v66 (#29236): 주간 랭킹 레벨 표기 — 내 행은 내 누적 계정 Lv., 다른 유저는 서버가 account_level을 주면 그 값,
     없으면(기존 프로덕션 RPC 그대로) 기존 tier를 '구간 N'으로 정직하게 표시 */
  function rankAccountLevelOf(r) {
    if (!r) return 0;
    var v = (r.account_level != null) ? r.account_level : r.accountLevel;
    var n = Math.floor(Number(v) || 0);
    return (isFinite(n) && n >= 1) ? n : 0;
  }
  function rankLevelLabel(r, isMe) {
    if (isMe) return 'Lv.' + accountLevelNow().level;
    var al = rankAccountLevelOf(r);
    if (al) return 'Lv.' + al;
    return '구간 ' + ((r && r.tier) || 1);
  }
  /* v53: 상단 3단 단상 + 하단 4~50위 스크롤 리스트 (내 순위 강조 · 전 시즌 1~3위 배지) */
  function renderRankRows(rows, serverAvail) {
    RANK.rows = rows || [];
    var myNick = myNickNow().toLowerCase();
    renderRankPodium(RANK.rows);
    if (!elRankList) { updateRankMe(); return; }
    if (!RANK.rows.length) {
      elRankList.innerHTML = v62Fix('<div class="rank-empty"><b>🐒</b>' + (RANK.season || '') + ' 주간의 첫 기록을 남겨 보세요!<br>닉네임을 설정하고 게임 오버하면 자동으로 등록됩니다.</div>');
    } else {
      var html = '';
      var medals = ['🥇', '🥈', '🥉'];
      for (var i = 0; i < RANK.rows.length; i++) {
        if (i < 3) continue;   // 1~3위는 단상(포디움)에 표시
        var r = RANK.rows[i] || {};
        var nm = String(r.nickname || '플레이어');
        var isMe = myNick && nm.toLowerCase() === myNick;
        var rankNo = r.rank || (i + 1);
        var topCls = rankNo <= 3 ? ' top' + rankNo : '';
        /* v61 (#28519 #2): 원형 얼굴 아이콘 유지 · 스킨명+모드 글씨(<small>) 제거 → 닉네임 한 줄 + 수직 중앙 정렬 */
        html += '<div class="rank-row' + topCls + (isMe ? ' me' : '') + '" data-rank="' + rankNo + '" data-nick="' + escHtml(nm) + '">' +
          '<div class="rank-no' + (rankNo <= 3 ? ' medal' : '') + '">' + (rankNo <= 3 ? medals[rankNo - 1] : rankNo) + '</div>' +
          '<div class="rank-ava"><canvas width="72" height="72" aria-hidden="true"></canvas></div>' +
          '<div class="rank-who"><b>' + escHtml(nm) + prevBadgeFor(nm) + (isMe ? ' · 나' : '') + '</b></div>' +
          '<div class="rank-pts"><b>' + fmtNum(r.score) + '점</b><small>' + rankLevelLabel(r, isMe) + '</small></div>' +
          '</div>';
      }
      elRankList.innerHTML = v62Fix(html || '<div class="rank-empty"><b>🐒</b>4위 이하 기록이 아직 없어요!</div>');
      var cvs = elRankList.querySelectorAll('canvas');
      for (var c = 0; c < cvs.length; c++) {
        var rowEl = cvs[c].parentNode.parentNode;
        var rowIdx = parseInt(rowEl.getAttribute('data-rank'), 10) - 1;
        paintRankChar(cvs[c], RANK.rows[rowIdx]);
      }
    }
    updateRankMe();
  }
  function updateRankMe() {
    if (!elRankMe) return;
    var season = RANK.season || MJ.weeklySeasonKey(Date.now());
    var mode = RANK.mode;
    var nick = myNickNow();
    if (!nick) { elRankMe.innerHTML = '닉네임을 설정하면 이번 주 내 순위가 여기에 표시돼요.'; return; }
    var best = null;
    var src = loadLocalWeeklyScores();
    var pool = src.concat(RANK.rows || []);
    for (var i = 0; i < pool.length; i++) {
      var r = pool[i];
      if (!r || r.season !== season) continue;
      if (mode && mode !== 'all' && r.mode !== mode) continue;
      if (String(r.nickname || '').toLowerCase() !== nick.toLowerCase()) continue;
      if (!best || (r.score || 0) > (best.score || 0)) best = r;
    }
    var myRank = 0;
    for (var j = 0; j < (RANK.rows || []).length; j++) {
      if (String(RANK.rows[j].nickname || '').toLowerCase() === nick.toLowerCase()) { myRank = j + 1; break; }
    }
    if (best) elRankMe.innerHTML = '이번 주 내 기록 <b>' + fmtNum(best.score) + '점</b>' + (myRank ? ' · <b>' + myRank + '위</b>' : '') + ' · ' + rankLevelLabel(best, true) + ' <span>(' + escHtml(nick) + ')</span>';
    else elRankMe.innerHTML = '아직 이번 주 기록이 없어요 — <b>' + escHtml(nick) + '</b> 님의 첫 기록을 남겨 보세요!';
  }
  function showLocalRanking(season, prevSeason, mode, seq) {
    if (seq !== RANK.seq) return;
    var arr = loadLocalWeeklyScores();
    var rows = [];
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (!r || r.season !== season) continue;
      if (mode && mode !== 'all' && r.mode !== mode) continue;
      rows.push(r);
    }
    rows.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    var top = rows.slice(0, 50);
    for (var k = 0; k < top.length; k++) {
      var cp = {}; for (var key in top[k]) if (Object.prototype.hasOwnProperty.call(top[k], key)) cp[key] = top[k][key];
      cp.rank = k + 1; top[k] = cp;
    }
    var prevArr = [];
    for (var j = 0; j < arr.length; j++) if (arr[j] && arr[j].season === prevSeason) prevArr.push(arr[j]);
    prevArr.sort(function (a, b) { return (b.score || 0) - (a.score || 0); });
    RANK.loading = false;
    RANK.prevBadges = MJ.prevSeasonBadges(prevArr.slice(0, 3));
    renderRankRows(top, false);
    if (elRankStatus) {
      elRankStatus.className = 'rank-status';
      elRankStatus.innerHTML = v62Fix('⏳ 주간 서버 랭킹 동기화 대기 중 — 이 기기에 저장된 기록을 보여드려요. (Supabase v53 주간 SQL이 실행되면 모두의 순위가 실시간으로 표시됩니다)');
    }
  }
  function loadRanking(mode) {
    var season = MJ.weeklySeasonKey(Date.now());
    var prevSeason = MJ.weeklyPrevSeasonKey(Date.now());
    var seq = ++RANK.seq;
    RANK.loading = true;
    RANK.season = season; RANK.prevSeason = prevSeason;
    RANK.rows = []; RANK.prevBadges = {};
    stopPodiumAnim();
    if (elRankPodium) elRankPodium.innerHTML = '';
    if (elRankList) elRankList.innerHTML = v62Fix('<div class="rank-empty"><b>⏳</b>이번 주 랭킹을 불러오는 중…</div>');
    if (elRankStatus) { elRankStatus.className = 'rank-status'; elRankStatus.textContent = ''; }
    updateRankMe();
    /* ?v53demo=1 — 가득 찬 50위 + 1~3위 스킨 단상 + 전 시즌 배지 시각 검수(프로덕션 쓰기·네트워크 0) */
    if (State.rankDemo) {
      RANK.loading = false;
      RANK.prevBadges = MJ.prevSeasonBadges(MJ.demoPrevRows());
      var dRows = filterRankRows(MJ.demoWeeklyRows(), mode);
      for (var di = 0; di < dRows.length; di++) dRows[di].season = season;
      renderRankRows(dRows, true);
      if (elRankStatus) {
        elRankStatus.className = 'rank-status ok';
        elRankStatus.innerHTML = v62Fix('🧪 v53demo=1 · 데모 데이터 — 주간 TOP50 · 금·은·동 단상(실제 스킨+털색) · 전 시즌 1~3위 배지 · 프로덕션 쓰기 0');
      }
      return;
    }
    checkWeeklyServer().then(function (ok) {
      if (seq !== RANK.seq) return;
      if (!ok) { showLocalRanking(season, prevSeason, mode, seq); return; }
      lbRequest(SB_URL + '/rest/v1/rpc/get_monkey_weekly_leaderboard', {
        method: 'POST', headers: sbHeaders(),
        body: JSON.stringify({ p_season: season, p_mode: mode === 'all' ? null : mode, p_limit: 50 })
      }, 6000).then(function (r) {
        if (!r.ok) throw new Error('rpc');
        var data = [];
        try { data = JSON.parse(r.text); } catch (e) { data = []; }
        if (seq !== RANK.seq) return;
        /* 지난 주 1~3위(전 시즌 배지) 조회 — 실패해도 배지만 비우고 랭킹은 표시 */
        return lbRequest(SB_URL + '/rest/v1/rpc/get_monkey_weekly_leaderboard', {
          method: 'POST', headers: sbHeaders(),
          body: JSON.stringify({ p_season: prevSeason, p_mode: null, p_limit: 3 })
        }, 6000).then(function (r2) {
          if (seq !== RANK.seq) return;
          var prev = [];
          try { prev = r2.ok ? JSON.parse(r2.text) : []; } catch (e2) { prev = []; }
          RANK.loading = false;
          RANK.prevBadges = MJ.prevSeasonBadges(prev);
          renderRankRows(Object.prototype.toString.call(data) === '[object Array]' ? data : [], true);
          if (elRankStatus) {
            elRankStatus.className = 'rank-status ok';
            elRankStatus.innerHTML = v62Fix('🌐 실시간 주간 랭킹 · ' + season + ' (' + MJ.weeklyRangeLabel(Date.now()) + ') · 매주 월요일 00:00(KST) 새 시즌');
          }
        });
      }).catch(function () {
        RANK.weeklyOk = false; RANK.serverCheckedAt = Date.now();
        showLocalRanking(season, prevSeason, mode, seq);
      });
    });
  }
  function openRankModal(mode) {
    Audio.init(); Audio.click();
    if (!elRankModal) return;
    RANK.open = true;
    elRankModal.classList.remove('hidden');
    updateLobbySeason();
    try { fitPodiumNames(); } catch (eFit) {}
    setRankTab(mode || RANK.mode);
  }
  function closeRankModal() { RANK.open = false; stopPodiumAnim(); if (elRankModal) elRankModal.classList.add('hidden'); }
  function setRankTab(mode) {
    RANK.mode = MJ.normMode(mode) || 'all';
    var tabs = document.querySelectorAll('.rank-tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].getAttribute('data-mode') === RANK.mode);
    loadRanking(RANK.mode);
  }

  /* ======================================================================
   *  게임 흐름
   * ==================================================================== */
  function getNick(required, pendingAction) {
    var v = getSavedNick();
    if (!v) {
      if (required) {
        /* v63 (#28977): 닉네임이 없으면 첫 프로필 설정 팝업(닉네임 + 성별 · 첫 1회 무료)을 다시 띄운다 */
        lobbyMsg('프로필을 먼저 설정해 주세요 (첫 1회 무료)!');
        openFirstProfileModal(pendingAction || '');
        return '';
      }
      return '플레이어';
    }
    return v;
  }
  function lobbyMsg(t) { elLobbyMsg.innerHTML = v62Fix(escHtml(t || '')); }

  function enterGame() {
    State.screen = 'game';
    Audio.setTrack('main');   // v70 (#29826): 인게임 전용 BGM(bgm_main.mp3) 으로 0.5초 크로스페이드
    State.resultShown = false;
    State.gameOverShown = false;
    State.scoreSubmitted = false;
    State.gameOverRankMsg = '';
    State.reviveUsed = 0; State.runBanked = 0; State.runCounted = false;   // v53: 새 판 — 부활 1회·바나나 누적·판 카운트 초기화
    State.runXpBanked = 0; State.lastAccountGrant = null;                 // v66: 새 판 — 계정 EXP 적립 초기화
    if (elGoRank) elGoRank.textContent = '';
    if (elBtnGoRevive) elBtnGoRevive.classList.add('hidden');
    State.hpShown = null;
    State.heartHealUntil = 0;
    State.acc = 0;
    State.keyHold = false; State.keyDir = 0; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    State.soloOwner = -1; State.soloDown = false;
    State.eoiBubbles.length = 0;
    State.squash = [0, 0]; State.wasGround = [true, true];
    State.stageBanner = null;
    State.mushAnim = {}; State.crumbleSoundAt = {}; State.crumbleClaimAt = {};
    State.tierBadge = null; State.lastTierShown = 1;
    State.lastBiome = '';
    resetTrails();
    particles.length = 0; floatTexts.length = 0; ripples.length = 0; fxRings.length = 0;
    elLobby.classList.add('hidden');
    elWaiting.classList.add('hidden');
    if (elMatchmaking) elMatchmaking.classList.add('hidden');
    elResult.classList.add('hidden');
    if (elGameOver) elGameOver.classList.add('hidden');
    elHud.classList.remove('hidden');
    if (elHelpPop) elHelpPop.classList.add('hidden');
    net.rematch = { my: false, their: false };   // v19: 새 판은 항상 투표 초기화
    updateRematchUI();
    updateCamera(0, true);
    updateHud();
    State.lastTime = performance.now();
  }

  /* v10: 1인 플레이 — AI 없이 혼자서 P1·P2 두 마리를 번갈아 직접 조작한다.
   *  화면을 누르면 '지금 차례인 원숭이'가 점프하고, 손을 떼면 턴이 즉시 다음 원숭이에게 넘어간다. */
  function startSolo() {
    Audio.init(); Audio.click();
    leaveNet(true);
    State.mode = 'solo'; State.localIndex = 0;
    var rawNick = getSavedNick();
    State.gameNick = rawNick;                    // v18: 게임 오버 시 시즌 랭킹 자동 등록용 (빈 값이면 미등록)
    var nick = getNick(false);
    try { localStorage.setItem('mj_skin_v18', State.skinId); } catch (e) {}
    // v18: 선택한 스킨을 P1(황금)·P2(코코아) 모두에게 적용 · v34: 스페셜 스킨 성별(커플 → P1 남·P2 여)
    var sg0 = MJ.soloGenders(State.spGender);
    world = MJ.createWorld({ mode: 'solo', localIndex: 0, name0: nick, name1: 'P2', seed: ((Math.random() * 0xFFFFFFFF) >>> 0), skin0: State.skinId, skin1: State.skinId, fur0: State.furId, fur1: State.furId, g0: sg0[0], g1: sg0[1], face0: currentFaceTone(), face1: currentFaceTone(), startScore: State.testStart || 0, coopDemo: !!State.coopDemo, colorDemo: State.colorDemo || null, catDemo: !!State.catDemo, twinDemo: !!State.twinDemo, twinRockSide: State.twinRockSide || null, syncDemo: !!State.syncDemo, elevDemo: !!State.elevDemo });
    enterGame();
    // v11: 게임 시작 시 상단 가이드 토스트 없음 — 도움말은 ? 버튼을 눌렀을 때만
  }

  function goHome() {
    flushBestScore();   // v83: 로비 복귀 시 최고 기록 즉시 기록(보류된 최고 기록 포함)
    bankRunOnLeave();   // v53: 게임 도중 나가도 그때까지 모은 바나나는 지갑에 넣는다(테스트 모드 제외)
    EXITC.open = false; if (elExitModal) elExitModal.classList.add('hidden');   // v71 (#30456): 나가기 확인 팝업 정리
    leaveNet();
    leaveMM();
    world = null; State.mode = null; State.screen = 'lobby';
    Audio.setTrack('lobby');   // v70 (#29826): 로비 복귀 → 로비 BGM(bgm_lobby.mp3) 으로 전환
    State.resultShown = false; State.gameOverShown = false; State.scoreSubmitted = false; State.gameOverRankMsg = '';
    State.reviveUsed = 0; State.runBanked = 0; State.runCounted = false;
    State.runXpBanked = 0; State.lastAccountGrant = null;   // v66: 새 판
    if (elBtnGoRevive) elBtnGoRevive.classList.add('hidden');
    if (elGoRank) elGoRank.textContent = '';
    State.hpShown = null; State.heartHealUntil = 0;
    State.keyHold = false; State.keyDir = 0; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    State.soloOwner = -1; State.soloDown = false;
    State.eoiBubbles.length = 0;
    State.squash = [0, 0]; State.wasGround = [true, true];
    State.stageBanner = null;
    State.mushAnim = {}; State.crumbleSoundAt = {}; State.crumbleClaimAt = {};
    State.tierBadge = null; State.lastTierShown = 1;
    resetTrails();
    elHud.classList.add('hidden');
    if (elHelpPop) elHelpPop.classList.add('hidden');
    elResult.classList.add('hidden');
    if (elGameOver) elGameOver.classList.add('hidden');
    elWaiting.classList.add('hidden');
    if (elMatchmaking) elMatchmaking.classList.add('hidden');
    elLobby.classList.remove('hidden');
    particles.length = 0; floatTexts.length = 0; ripples.length = 0; fxRings.length = 0;
    lobbyMsg('');
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    updateRematchUI();
    updateLobbyUI();
  }

  /* ======================================================================
   *  v71 (#30456 · #30513): 🚪 인게임 X(나가기) 확인 팝업
   *   · 1인 모드: 팝업이 떠 있는 동안 게임 물리(dt)를 멈춘다 — 결정하는 사이에 원숭이가 추락하지 않게
   *     '아니오' → 팝업을 닫고 그대로 계속 플레이(일시정지 해제 · 진행 중이던 터치/홀드 입력은 열 때 이미 해제)
   *   · 2인 협동: 팝업만 띄우고 '네'를 눌렀을 때만 기존 퇴장/로비 복귀 로직 실행 (실수로 방이 깨지지 않게)
   *   · '네' → 점수 제출 없이 goHome() (로비 복귀 + bgm_lobby.mp3 전환)
   * ==================================================================== */
  var EXITC = { open: false };
  function exitConfirmOpen() { return !!EXITC.open && !!(elExitModal && !elExitModal.classList.contains('hidden')); }
  function exitConfirmPaused() { return !!EXITC.open && State.screen === 'game' && State.mode !== 'online'; }
  function clearGameHoldInput() {
    State.keyHold = false; State.keyDir = 0; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    State.soloOwner = -1; State.soloDown = false;
  }
  function openExitConfirm() {
    if (!elExitModal) return false;
    if (State.screen !== 'game' || !world) return false;
    if (EXITC.open) return true;
    EXITC.open = true;
    clearGameHoldInput();   // 팝업을 여는 손가락/키가 점프·홀드로 이어지지 않게 안전하게 해제
    if (elHelpPop) elHelpPop.classList.add('hidden');
    closeSoundPanel();
    elExitModal.classList.remove('hidden');
    try { Audio.click(); } catch (eX1) {}
    return true;
  }
  function cancelExitConfirm() {
    if (!EXITC.open) return false;
    EXITC.open = false;
    if (elExitModal) elExitModal.classList.add('hidden');
    clearGameHoldInput();
    State.acc = 0; State.lastTime = performance.now();   // 일시정지 해제 — 끊긴 시간만큼 dt가 튀지 않게
    return true;
  }
  function confirmExitGame() {
    if (!EXITC.open) return false;
    EXITC.open = false;
    if (elExitModal) elExitModal.classList.add('hidden');
    clearGameHoldInput();
    goHome();   // 점수 제출 없이 로비 복귀 (+ bgm_lobby.mp3 전환)
    return true;
  }

  function showStageBanner(text, sub, life, key) {
    if (State.stageBanner && key && State.stageBanner.key === key && State.stageBanner.life > 0) return;
    State.stageBanner = { text: text, sub: sub || '', life: life || 1.6, max: life || 1.6, key: key || '' };
  }
  /* v17: 난이도 구간 돌파 배지 — 예) 1,000점 돌파 · 구간 2 (v66: 인게임 난이도는 계정 Lv.와 헷갈리지 않게 '구간' 표기) */
  function showTierBadge(tier, boundaryScore) {
    if (!tier) return;
    State.tierBadge = {
      tier: tier, score: boundaryScore != null ? boundaryScore : MJ.tierStartScore(tier),
      text: fmtNum(boundaryScore != null ? boundaryScore : MJ.tierStartScore(tier)) + '점 돌파 · 구간 ' + tier,
      life: 2.1, max: 2.1
    };
    State.lastTierShown = tier;
  }
  function drawTierBadge() {
    var b = State.tierBadge;
    if (!b || b.life <= 0) return;
    var g = ctx, dpr = view.dpr || 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = view.cssW, H = view.cssH;
    var age = b.max - b.life;
    var alpha = b.life < 0.35 ? clamp(b.life / 0.35, 0, 1) : (age < 0.16 ? age / 0.16 : 1);
    var sc = age < 0.16 ? 0.82 + (age / 0.16) * 0.22 : 1 + Math.max(0, 0.08 - age * 0.5);
    var fs = Math.round(clamp(W * 0.036, 12.5, 17));
    g.save();
    g.globalAlpha = alpha;
    g.font = '400 ' + fs + 'px ' + FONT;
    var tw = g.measureText(b.text).width;
    var bw = Math.min(W * 0.92, tw + fs * 2.1), bh = fs + 16;
    var cx = W / 2, cy = Math.max(122, H * 0.155);
    g.translate(cx, cy); g.scale(sc, sc);
    g.fillStyle = 'rgba(26,14,34,0.72)';
    rr(g, -bw / 2, -bh / 2, bw, bh, bh / 2); g.fill();
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,208,110,0.92)'; g.stroke();
    var grad = g.createLinearGradient(0, -bh / 2, 0, bh / 2);
    grad.addColorStop(0, '#fffbe4'); grad.addColorStop(0.55, '#ffd55a'); grad.addColorStop(1, '#ff9d3a');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 4; g.strokeStyle = 'rgba(42,18,8,0.9)';
    g.strokeText(b.text, 0, 0.5);
    g.fillStyle = grad;
    g.fillText(b.text, 0, 0.5);
    g.restore();
  }

  function showResult() {
    if (!world || State.resultShown) return;
    State.resultShown = true;
    State.screen = 'result';
    flushBestScore();   // v83: 결과 화면 진입 시 최고 기록 즉시 기록
    var s = MJ.getStats(world);
    $('result-time').textContent = fmtTime(s.time, true);
    $('result-bananas').textContent = s.totalBananas ? (s.bananas + ' / ' + s.totalBananas) : String(s.bananas);
    $('result-rescues').textContent = s.rescues + '회';
    $('result-falls').textContent = s.falls + '회';
    var ranks = [];
    if (s.totalBananas && s.bananas >= s.totalBananas) ranks.push('🍌 바나나 마스터');
    else if (s.totalBananas && s.bananas >= s.totalBananas * 0.65) ranks.push('🍌 바나나 수집가');
    if (s.falls === 0) ranks.push('🤝 완벽한 호흡');
    if (s.rescues >= 1) ranks.push('🦸 서로의 구원투수');
    if (s.time <= 240) ranks.push('⚡ 번개 같은 질주');
    ranks.push('🌴 정글 정복 완료');
    $('result-rank').innerHTML = v62Fix(ranks.map(function (r) { return '<span>' + r + '</span>'; }).join(''));
    var subTxt = s.rescues > 0 ? '고무줄 탄성으로 서로를 구해내며 끝까지 도착했어요!' : (s.falls === 0 ? '한 번도 떨어지지 않은 완벽한 호흡!' : '둘의 호흡이 빛났어요!');
    if (MJ.STAGES.length === 1) subTxt = '가을·노을·청록·밤·황금 — 다섯 빛깔 구간을 하나로 이어 완주! ' + subTxt;
    else if (world.startStage === 1) subTxt = 'Stage 1 ~ Stage ' + s.totalStages + ' 모든 스테이지를 완주! ' + subTxt;
    $('result-sub').textContent = subTxt;
    // v14: 단일 통합 Stage 1 — 결과 화면은 '🔁 다시 도전' / '🏠 로비로' 두 버튼으로 정리 (index.html)
    elResult.classList.remove('hidden');
    updateRematchUI();   // v19: 2인 온라인은 상대와 둘 다 눌러야 다시 시작
    referralOnRunComplete();   // v56: 친구 초대 코드가 대기 중이면 첫 1판 완료로 정산
    Audio.clear();
    spawnConfetti();
  }

  function normStageNum(n) {
    var total = MJ.STAGES.length;
    n = Math.floor(n || 1);
    if (n < 1) n = 1;
    if (n > total) n = total;
    return n;
  }

  /* v15: 생명력이 다했을 때 게임 오버 화면 — 생명력이 다했어요! + 진행도·바나나·시간 + 다시 도전 / 로비로 */
  function showGameOver(reason) {
    if (!world || State.gameOverShown) return;
    State.gameOverShown = true;
    State.gameOverReason = reason || 'fell';
    State.screen = 'gameover';
    State.keyHold = false; State.keyDir = 0; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    var s = MJ.getStats(world);
    // v17: 무한 모드 게임 오버 — 최종 거리 점수 · 최고 기록 · 달성 난이도 · 바나나 · 생존 시간
    // v53 (#27014): 표시·기록·제출 모두 finalScore 기준(2인 협동 = raw × 2) · 산식 한 줄 안내
    saveBestScore(s.finalScore);
    flushBestScore();   // v83: 게임오버 즉시 최고 기록 기록
    var elSc = $('gameover-score'), elBest = $('gameover-best'), elTr = $('gameover-tier');
    var elB = $('gameover-bananas'), elT = $('gameover-time'), elF = $('gameover-falls'), elSub = $('gameover-sub'), elMult = $('gameover-mult');
    if (elSc) elSc.textContent = fmtNum(s.finalScore) + '점';
    if (elBest) elBest.textContent = fmtNum(State.bestScore) + '점';
    if (elMult) {
      var coopFx = s.finalScoreMult > 1;
      elMult.classList.toggle('hidden', !coopFx);
      elMult.innerHTML = coopFx ? v62Fix('🤝 ' + fmtNum(s.rawScore) + ' × ' + s.finalScoreMult + ' = ' + fmtNum(s.finalScore) + '점 (협동 보너스)') : '';
    }
    if (elTr) {
      /* v75 (#31273): 달성 난이도 타일 — 돌파 점수 안내는 둘째 줄 작은 글씨로 분리(제목 줄바꿈 '돌파' 고아 줄 방지) */
      if ((s.tier || 1) <= 1) elTr.textContent = '구간 1';
      else if (s.score >= MJ.tierStartScore(s.tier)) elTr.innerHTML = v62Fix('구간 ' + s.tier + ' <small class="go-tier-pass">· ' + fmtNum(MJ.tierStartScore(s.tier)) + '점 돌파</small>');
      else elTr.textContent = '구간 ' + s.tier;
    }
    if (elB) elB.innerHTML = v62Fix('🍌 ' + fmtNum(s.bananas) + '개');
    if (elT) elT.textContent = fmtTime(s.time);
    if (elF) elF.textContent = s.falls + '회';
    if (elSub) {
      elSub.textContent = reason === 'drain'
        ? '시간이 흐를수록 생명력이 점점 빨리 줄고, 바나나 회복량은 점점 적어져요. 바나나를 아껴 먹으며 다시 도전해 보세요!'
        : '부활할 하트가 남아 있지 않았어요. 바나나로 하트를 채우며 다시 도전해 보세요!';
    }
    /* v66 (#29236): 그 판의 최종 기록 점수를 계정 EXP로 적립(1판 1회·부활 후 델타) + 레벨업 연출 */
    var xpGrant = grantAccountXpForRun(s.finalScore);
    renderGameOverAccountXp(xpGrant);
    if (elGameOver) elGameOver.classList.remove('hidden');
    Audio.gameOver();
    State.camShake = Math.max(State.camShake, 14);
    /* v53: 판 종료 — ① 바나나 지갑 누적(증분) ② 일일 미션 기록 ③ 전면광고 빈도(첫 1판 스킵·3판당 1회) */
    bankRunAndProgress();
    /* v56: 친구 초대 코드가 대기 중이면 첫 1판 완료(게임오버)로 자동 정산 → 친구 가챠권 +1 */
    if (elGoInviteBanner) elGoInviteBanner.classList.add('hidden');
    referralOnRunComplete();
    // v18: 게임 오버 → 닉네임이 있으면 현재 시즌 랭킹에 자동 등록 (동일 닉네임·모드·시즌은 최고 점수 갱신)
    submitGameOverScore();
    updateGameOverReviveUI();
    updateLobbyUI();
    updateRematchUI();   // v19: 2인 온라인은 상대와 둘 다 눌러야 다시 시작
  }

  /* ======================================================================
   *  v19: 2인 온라인 상호 동의 다시하기(rematch)
   *   - 한쪽이 다시하기를 눌러도 즉시 리셋하지 않는다. '나 준비됨' 투표만 보내고 버튼이 대기 상태가 된다.
   *   - 호스트가 투표 현황을 게스트에게 알려주고(rematchState), 두 사람 모두 투표했을 때만
   *     호스트가 새 seed로 월드를 리셋해 양쪽이 동시에 같은 맵에서 다시 시작한다(rematchStart + 스냅샷).
   *   - 1인 모드는 기존처럼 즉시 다시 도전.
   * ==================================================================== */
  function applyRestartUI() {
    elResult.classList.add('hidden');
    if (elGameOver) elGameOver.classList.add('hidden');
    State.squash = [0, 0]; State.wasGround = [true, true];
    State.stageBanner = null; State.tierBadge = null; State.lastTierShown = 1;
    State.lastBiome = '';
    State.screen = 'game'; State.resultShown = false; State.gameOverShown = false; State.gameOverReason = '';
    Audio.setTrack('main');   // v70 (#29826): 재시작 → 인게임 BGM
    State.scoreSubmitted = false; State.gameOverRankMsg = ''; if (elGoRank) elGoRank.textContent = '';
    State.reviveUsed = 0; State.runBanked = 0; State.runCounted = false;   // v53: 새 판
    State.runXpBanked = 0; State.lastAccountGrant = null;                  // v66: 새 판
    if (elBtnGoRevive) elBtnGoRevive.classList.add('hidden');
    State.hpShown = null; State.heartHealUntil = 0;
    State.mushAnim = {}; State.crumbleSoundAt = {}; State.crumbleClaimAt = {};
    State.eoiBubbles.length = 0;
    State.keyHold = false; State.keyDir = 0; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    State.soloOwner = -1; State.soloDown = false;
    updateRematchUI();
  }
  function updateRematchUI() {
    var online = State.mode === 'online';
    var r = net.rematch || { my: false, their: false };
    var both = !!(r.my && r.their);
    var label = '🔁 다시 도전', disabled = false, cls = '';
    var note = '';
    if (online) {
      var b = evalCoopBarrier();
      var myWant = net.adLocal.want, rWant = net.adRemote.want;
      if (myWant === 'retry') {
        if (b && b.phase === 'both-ready') { label = '🚀 함께 다시 시작!'; disabled = true; cls = 'wait'; }
        else if (b && b.phase === 'disconnected') { label = '🔁 혼자 다시 도전 (AI 대타)'; disabled = false; cls = 'ready'; }
        else if (b && b.phase === 'local-ad') { label = '📺 광고 시청 중…'; disabled = true; cls = 'wait'; }
        else { label = '⏳ ' + ((b && b.label) || '상대 확인 대기 중…'); disabled = true; cls = 'wait'; }
      } else if (rWant === 'retry') {
        label = '✅ 함께 다시하기'; disabled = false; cls = 'ready';
      }
      if (b && b.phase !== 'idle') {
        if (b.phase === 'both-ready') note = '🤝 둘 다 준비 완료! 함께 시작해요…';
        else if (b.phase === 'disconnected') note = '📡 상대 연결 끊김 — 혼자 진행하거나 🏠 로비로 돌아갈 수 있어요';
        else if (myWant === 'retry') note = (b.phase === 'local-ad' ? '📺 광고 시청 중…' : ('⏳ ' + b.label));
        else if (rWant === 'retry') note = (net.adRemote.adWatching ? '📺 상대 광고 시청 중…' : '🙋 상대가 다시하기를 요청했어요 — 다시하기를 눌러 함께 시작해요!');
        else note = b.label;
      } else if (rWant === 'revive') {
        /* v75 (#31273): 부활 요청·상대 광고 시청 상태 문구는 버튼 아래 1줄 상태 텍스트(#go-revive-status · updateGameOverReviveUI)가 전담 — 중복 표시 0 */
        note = '';
      } else if (rWant && rWant !== 'retry' && rWant !== 'revive') {
        note = '';
      } else {
        note = '🤝 2인 협동은 두 사람 모두 준비되면 함께 시작돼요';
      }
      /* v75 (#31273): 부활(revive) 배리어 중 상태 문구는 버튼 아래 1줄 상태 텍스트(#go-revive-status · updateGameOverReviveUI)가 전담 — rematch-note 중복 표시 0 */
      if ((myWant === 'revive' || rWant === 'revive') && myWant !== 'retry' && rWant !== 'retry') note = '';
    }
    var btns = [$('btn-retry'), $('btn-go-retry')];
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i]; if (!btn) continue;
      if (btn.getAttribute('data-lbl') !== label) { btn.innerHTML = v62Fix(escHtml(label)); btn.setAttribute('data-lbl', label); }
      if (btn.disabled !== disabled) btn.disabled = disabled;
      btn.classList.toggle('wait', cls === 'wait');
      btn.classList.toggle('ready', cls === 'ready');
      btn.setAttribute('data-rematch', online ? (both ? '2/2' : (net.adLocal.want === 'retry' ? 'my-wait' : (net.adRemote.want === 'retry' ? 'their-wait' : 'none'))) : 'solo');
    }
    var notes = [elResultRematch, elGoRematch];
    for (var j = 0; j < notes.length; j++) {
      var n = notes[j]; if (!n) continue;
      if (n.getAttribute('data-lbl') !== note) { n.innerHTML = v62Fix(escHtml(note)); n.setAttribute('data-lbl', note); }
      n.classList.toggle('hot', online && !!note && note.indexOf('요청') >= 0);
    }
  }
  /* ======================================================================
   *  v53 (#26624): 온라인 2P 광고·다시하기/부활 동시 대기 배리어 + 상대 끊김 AI 대타
   *  · 광고제거 구매자(₩4,900) ↔ 일반 유저가 섞여도 한쪽이 먼저 출발하지 않는다.
   *  · 광고 시청 중이면 상대 화면에 '상대 광고 시청 중…' / 준비 완료 쪽은
   *    '상대 광고 끝나는 대로 함께 시작해요…' 로 대기 → 둘 다 ready 되는 순간 동시 전환.
   *  · 45초 무응답·연결 끊김이면 '상대 연결 끊김' 안내 + 혼자 진행/로비 복귀 선택.
   * ==================================================================== */
  var COOP_AD_TIMEOUT_MS = 45000;
  var INTERSTITIAL_SAFE_TIMEOUT_MS = 15000;   // v74 (#31029): 전면광고 promise 무응답 시 락 강제 해제(고착 0) — 정상 모의 지연 260ms
  var PEER_SILENT_MS = 4500;   // 상태 메시지는 50ms마다 오므로 4.5초 무소식이면 끊김으로 본다
  function adStatePayload() {
    return { want: net.adLocal.want, adWatching: !!net.adLocal.adWatching, ready: !!net.adLocal.ready, ts: net.adLocal.ts || Date.now() };
  }
  function sendAdStateNow() {
    if (!net.channel) return;
    net.adLocal.ts = Date.now();
    send('ad', { i: State.localIndex, adState: adStatePayload() });
  }
  function storeRemoteAdState(a) {
    net.adRemote = {
      want: (a.want === 'retry' || a.want === 'revive') ? a.want : null,
      adWatching: !!a.adWatching, ready: !!a.ready,
      ts: (typeof a.ts === 'number' && a.ts > 0) ? a.ts : Date.now()
    };
    net.adRemoteAt = Date.now();
  }
  function onRemoteAdState(p) {
    net.lastPeerMsgAt = Date.now();
    storeRemoteAdState(p.adState || p || {});
    if (net.aiSub) exitAiSubstitute('ad');
    updateCoopAdBarrierUI();
  }
  function clearAdLocal() {
    net.adLocal = { want: null, adWatching: false, ready: false, ts: Date.now() };
    net.adRemote = { want: null, adWatching: false, ready: false, ts: 0 };
    net.adRemoteAt = 0;
    net.rematch = { my: false, their: false };
    sendAdStateNow();
  }
  function barrierSelf() {
    return { want: net.adLocal.want, adWatching: !!net.adLocal.adWatching, ready: !!net.adLocal.ready, ts: net.adLocal.ts || Date.now() };
  }
  function evalCoopBarrier() {
    if (State.mode !== 'online') return null;
    var connected = !!(net.channel && net.peer) && !net.aiSub;
    return MJ.coopAdBarrier(barrierSelf(), net.adRemote, { now: Date.now(), timeoutMs: COOP_AD_TIMEOUT_MS, connected: connected, remoteSeenAt: net.lastPeerMsgAt || 0 });
  }
  /* ── 상대 끊김 → AI 대타 ── */
  function updatePeerBadgeUI() {
    var el = $('hud-peer-ai');
    if (el) el.classList.toggle('hidden', !(net.aiSub && State.mode === 'online'));
  }
  function enterAiSubstitute(reason) {
    if (!world || State.mode !== 'online' || net.aiSub) return;
    var ridx = 1 - State.localIndex;
    if (!MJ.setAiSubstitute(world, ridx, true)) return;
    net.aiSub = true; net.aiSubIdx = ridx; net.aiSubAt = Date.now();
    net.remote = null;
    toast('📡 상대 연결이 끊겼어요 — AI가 대신 뛰어요!', 'warn', 2600);
    updatePeerBadgeUI();
    updateCoopAdBarrierUI();
  }
  function exitAiSubstitute(reason) {
    if (!net.aiSub) return;
    var ridx = net.aiSubIdx;
    if (world) MJ.setAiSubstitute(world, ridx, false);
    net.aiSub = false; net.aiSubIdx = -1;
    net.remote = null; net.lastPeerMsgAt = Date.now();
    toast('📡 상대가 다시 연결됐어요! 이제 함께 뛰어요', 'gold', 2200);
    updatePeerBadgeUI();
    if (net.role === 'host' && world && State.mode === 'online') { sendStart(); sendSnapshotNow(); }
  }
  function onlinePeerWatch(dt) {
    if (State.mode !== 'online' || !world) return;
    if (State.screen !== 'game' && State.screen !== 'gameover' && State.screen !== 'result') return;
    var now = Date.now();
    if (!net.aiSub && State.screen === 'game' && net.lastPeerMsgAt && (now - net.lastPeerMsgAt) > PEER_SILENT_MS) enterAiSubstitute('timeout');
  }
  /* v53: 온라인 주기 동기화 — 250ms 광고 신호 / 500ms 대기 UI 갱신 */
  function onlineCoopAdTick(dt) {
    if (State.mode !== 'online' || !net.channel) return;
    net.adSendAcc += dt;
    if (net.adSendAcc >= 0.25) { net.adSendAcc = 0; sendAdStateNow(); }
    net.adUiAcc += dt;
    if (net.adUiAcc >= 0.5) { net.adUiAcc = 0; if (State.screen === 'gameover' || State.screen === 'result') { updateRematchUI(); updateGameOverReviveUI(); } }
    onlinePeerWatch(dt);
  }
  /* ── 다시하기/부활 요청 + 내 광고 시청 ── */
  function startOnlineAdBarrier(want) {
    if (State.mode !== 'online' || !world) return;
    if (net.adLocal.want === want) return;
    Audio.click();
    net.rematch.my = true;
    net.adLocal.want = want; net.adLocal.ready = false; net.adLocal.adWatching = false; net.adLocal.ts = Date.now();
    sendAdStateNow();
    var needAd = (want === 'revive') ? true : !!net.pendingInterstitial;   // 부활=보상형 광고 / 다시하기=전면광고 차례면 시청
    if (!needAd) {
      net.adLocal.ready = true; net.adLocal.ts = Date.now(); sendAdStateNow();
      updateCoopAdBarrierUI();
      return;
    }
    net.adLocal.adWatching = true; net.adLocal.ts = Date.now(); sendAdStateNow();
    updateCoopAdBarrierUI();
    var bridge = (typeof window !== 'undefined' && window.AdBridge) ? window.AdBridge : null;
    var pr = bridge
      ? (want === 'revive' ? bridge.rewarded({ placement: 'revive' }) : bridge.interstitial({ placement: 'gameover_result' }))
      : Promise.resolve({ ok: true, rewarded: true, shown: true, mock: true });
    pr.then(function (res) {
      net.adLocal.adWatching = false;
      if (res && res.ok) {
        net.adLocal.ready = true; if (want === 'retry') net.pendingInterstitial = false;
        net.adLocal.ts = Date.now();
        sendAdStateNow();
        updateCoopAdBarrierUI();
      } else {
        /* v74 (#31029): 온라인 광고가 실패({ok:false})하면 요청을 되돌려 다시 누를 수 있게 한다(배리어 고착 방지) */
        if (net.adLocal.want === want && !net.adLocal.ready) { net.adLocal.want = null; net.rematch.my = false; }
        net.adLocal.ts = Date.now();
        sendAdStateNow();
        updateCoopAdBarrierUI();
        toast('광고를 불러오지 못했어요', 'warn', 2000);
      }
    }, function () {
      net.adLocal.adWatching = false;
      /* v74 (#31029): 거부·예외도 같은 롤백 — '광고 시청 중…' 에 영구 고착되지 않는다. */
      if (net.adLocal.want === want && !net.adLocal.ready) { net.adLocal.want = null; net.rematch.my = false; }
      net.adLocal.ts = Date.now();
      sendAdStateNow();
      updateCoopAdBarrierUI();
      toast('광고를 불러오지 못했어요', 'warn', 2000);
    });
  }
  function updateCoopAdBarrierUI() {
    if (State.mode !== 'online') return;
    updateRematchUI();
    updateGameOverReviveUI();
    evaluateCoopBarrierStart();
  }
  function evaluateCoopBarrierStart() {
    if (State.mode !== 'online' || !world) return;
    if (State.screen !== 'gameover' && State.screen !== 'result') return;
    if (!net.adLocal.want || net.adLocal.want !== net.adRemote.want) return;
    var b = evalCoopBarrier();
    if (!b || b.phase !== 'both-ready' || !b.start) return;
    var want = net.adLocal.want;
    if (want === 'retry') {
      if (net.role === 'host') {
        broadcastRematchState();   // 기존 rematchState 이벤트 호환
        startRematch();
      }
      /* 게스트: 호스트의 rematchStart 이벤트·스냅샷 도착 시 함께 전환 */
    } else if (want === 'revive') {
      if (net.role === 'host') performOnlineRevive(true);
      /* 게스트: 호스트의 adRevive 이벤트·스냅샷으로 함께 부활 */
    }
  }
  /* 호스트: 온라인 동시 부활 적용 → 스냅샷·이벤트 전파 (withPeer=false 면 혼자 진행) */
  function performOnlineRevive(withPeer) {
    if (!world || !world.gameOver) return false;
    var r = MJ.applyAdRevive(world, { reviveUsed: State.reviveUsed });
    if (!r.ok) return false;
    State.reviveUsed = r.runState.reviveUsed;
    State.gameOverShown = false; State.gameOverReason = '';
    State.scoreSubmitted = false; State.gameOverRankMsg = ''; if (elGoRank) elGoRank.textContent = '';
    State.screen = 'game'; State.resultShown = false;
    if (elGameOver) elGameOver.classList.add('hidden');
    State.hpShown = null; State.heartHealUntil = performance.now() + 520;
    State.keyHold = false; State.pointerHold = false; State.holdHeld = false; State.pressLatch = false; State.pointerId = null;
    State.lastTime = performance.now();
    clearAdLocal();
    resetTrails(); updateCamera(0, true); updateHud(); updateGameOverReviveUI();
    respawnFx({ noCostToast: true });
    toast(withPeer ? '📺 광고 보고 함께 이어하기! ❤️ 하트 3개로 부활' : '📺 광고 보고 이어하기! ❤️ 하트 3개로 부활 (AI 대타)', 'gold', 2400);
    if (withPeer && net.role === 'host') { sendSnapshotNow(); sendEvt({ type: 'adRevive', hp: world.hp, by: 0 }); }
    return true;
  }
  /* 게스트: 연결 끊김 상태에서 혼자 부활(로컬) */
  function performGuestLocalRevive() {
    if (!world || !world.gameOver) return false;
    var r = MJ.applyAdRevive(world, { reviveUsed: State.reviveUsed });
    if (!r.ok) return false;
    State.reviveUsed = r.runState.reviveUsed;
    State.gameOverShown = false; State.gameOverReason = '';
    State.scoreSubmitted = false; State.gameOverRankMsg = ''; if (elGoRank) elGoRank.textContent = '';
    State.screen = 'game'; State.resultShown = false;
    if (elGameOver) elGameOver.classList.add('hidden');
    State.hpShown = null; State.heartHealUntil = performance.now() + 520;
    State.lastTime = performance.now();
    clearAdLocal();
    resetTrails(); updateCamera(0, true); updateHud(); updateGameOverReviveUI();
    respawnFx({ noCostToast: true });
    toast('📺 광고 보고 이어하기! ❤️ 하트 3개로 부활 (AI 대타)', 'gold', 2400);
    return true;
  }
  /* 상대 연결 끊김 시 '혼자 진행' — AI 대타와 함께 다시 시작/부활 */
  function doSoloProceedOnline(want) {
    if (!world || State.mode !== 'online') return false;
    if (!net.aiSub) enterAiSubstitute('solo-proceed');
    if (want === 'revive') {
      if (net.role === 'host') return performOnlineRevive(false);
      return performGuestLocalRevive();
    }
    if (want === 'retry') {
      var newSeed = ((Math.random() * 0xFFFFFFFF) >>> 0);
      if (newSeed === (world.seed >>> 0)) newSeed = (newSeed + 1) >>> 0;
      net.remote = null;
      clearAdLocal();
      applyRestartUI();
      MJ.resetRun(world, { stage: 1, seed: newSeed });
      if (net.aiSub && (world.aiSubIdx === 0 || world.aiSubIdx === 1)) world.monkeys[world.aiSubIdx].kinematic = false;
      State.lastTime = performance.now();
      resetTrails(); updateCamera(0, true); updateHud();
      if (net.role === 'host') { sendSnapshotNow(); sendEvt({ type: 'rematchStart', seed: newSeed, rs: world.runSerial || 0, ep: world.epoch }); }
      toast('📡 상대 연결 끊김 — AI와 함께 혼자 다시 도전!', 'warn', 2400);
      return true;
    }
    return false;
  }

  function requestRematch() {
    if (!world) return;
    if (State.mode !== 'online') { doRetry(1); return; }
    if (State.screen !== 'gameover' && State.screen !== 'result') return;
    Audio.init();
    if (net.adLocal.want === 'retry') {
      /* 이미 요청함 — 연결 끊김 상태라면 '혼자 다시 도전' */
      var bb = evalCoopBarrier();
      if (bb && bb.phase === 'disconnected') doSoloProceedOnline('retry');
      return;
    }
    startOnlineAdBarrier('retry');
  }
  function broadcastRematchState() {
    send('evt', { type: 'rematchState', v: [!!net.rematch.my, !!net.rematch.their], rs: world ? (world.runSerial || 0) : 0 });
    updateRematchUI();
  }
  function tryStartRematch() {
    if (State.mode !== 'online' || net.role !== 'host') return;
    if (!(net.rematch.my && net.rematch.their)) return;
    startRematch();
  }
  function startRematch() {
    if (!world || State.mode !== 'online' || net.role !== 'host') return;
    if (State.screen !== 'gameover' && State.screen !== 'result') return;
    var newSeed = ((Math.random() * 0xFFFFFFFF) >>> 0);
    if (newSeed === (world.seed >>> 0)) newSeed = (newSeed + 1) >>> 0;
    net.rematch = { my: false, their: false };
    net.remote = null;
    applyRestartUI();
    MJ.resetRun(world, { stage: 1, seed: newSeed });
    State.lastTime = performance.now();
    resetTrails();
    updateCamera(0, true);
    updateHud();
    sendSnapshotNow();
    sendEvt({ type: 'rematchStart', seed: newSeed, rs: world.runSerial || 0, ep: world.epoch });
    toast('🔁 다시 도전! 둘 다 준비 완료!', 'gold', 1500);
  }
  function doRetry(startStage) {
    if (!world) return;
    var stage = normStageNum(startStage);
    if (State.mode === 'online') { requestRematch(); return; }
    Audio.init(); Audio.click();
    MJ.resetRun(world, { stage: stage });
    applyRestartUI();
    State.lastTime = performance.now();
    resetTrails();
    updateCamera(0, true);
    updateHud();
    toast('🔁 다시 도전!', 'gold', 1400);
  }

  /* ======================================================================
   *  이벤트 처리 (엔진 → 사운드/파티클/네트워크)
   * ==================================================================== */
  /* v17b: 부활 피드백(소리·흔들림·토스트·카메라 스냅)은 한 곳에서만, 짧은 중복 방지 창과 함께 낸다.
   *  - 1인: applyRespawn의 'respawn' 이벤트 1건만 들어온다.
   *  - 온라인 호스트: 'respawn' 이벤트 1건. 게스트: 원격 'respawn' 이벤트와 스냅샷 epoch 변화(authRespawn)가
   *    거의 동시에 도착할 수 있어 550ms 안의 중복 부활 피드백은 무시한다(정상 부활 간격은 0.6초 이상). */
  var RESPAWN_FX_GAP_MS = 550;
  var lastRespawnFxAt = -1e9;
  function respawnFx(opts) {
    var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (now - lastRespawnFxAt < RESPAWN_FX_GAP_MS) return;
    lastRespawnFxAt = now;
    Audio.respawn(); State.camShake = 10;
    resetTrails();
    updateCamera(0, true);
    /* v75 (#31333): 보상형 광고 부활(하트 3개 전체 회복)은 하트 소모가 아니므로 '하트 1개 소모!' 안내를 띄우지 않는다 */
    if (!(opts && opts.noCostToast)) toast('💔 하트 1개 소모! 체크포인트에서 다시 시작', 'warn', 1900);
  }

  /* v17b: 이번 틱에 들어온 이벤트만 처리한다(처리 중 새로 쌓인 이벤트 — 예: applyRespawn의 'respawn' —
   *  는 다음 틱에 한 번만 처리). 같은 틱에 bothFell이 두 번 들어와도 부활·하트 차감·토스트가 중복되지 않는다. */
  function handleEvents() {
    var evs = world.events;
    if (!evs.length) return;
    var list = evs.slice();
    evs.length = 0;
    for (var i = 0; i < list.length; i++) processEvent(list[i]);
  }

  /* v17b: 부활은 여기서 1회만 실행하고, 소리·흔들림·토스트 같은 피드백은 applyRespawn이 남긴 'respawn'
   *  이벤트(1인·온라인 호스트) 또는 게스트의 원격 'respawn' 이벤트 한 곳에서만 낸다 → 토스트 중복 없음. */
  function trySoloRespawn() {
    if (!world || world.respawnCooldown > 0 || world.gameOver) return;
    world.respawnCooldown = 0.6;
    MJ.applyRespawn(world, true);
    if (world.gameOver) return;   // v15: 하트가 1개 미만 → 'gameOver' 이벤트가 게임 오버 화면을 띄운다
    resetTrails();
    updateCamera(0, true);        // 부활 즉시 체크포인트 기준으로 카메라 스냅(한 프레임 깜빡임 방지)
  }
  function tryHostRespawn() {
    if (!world || world.respawnCooldown > 0 || world.gameOver) return;
    world.respawnCooldown = 0.6;
    MJ.applyRespawn(world, true);
    if (world.gameOver) { sendSnapshotNow(); sendEvt({ type: 'gameOver', reason: 'fell' }); return; }
    /* v20: 부활 직후 호스트의 원격 위치 보간을 비운다 — 게스트의 옛(부활 전) 추락 위치가 남아 있으면
     *  고무줄이 체크포인트 위 원숭이를 그 위치(구덩이)로 다시 끌어당겨 연속 추락·게임오버가 된다. */
    net.remote = null;
    resetTrails();
    updateCamera(0, true);
    sendSnapshotNow();
    sendEvt({ type: 'respawn', hp: world.hp });
  }
  function requestGuestRespawn() {
    var now = performance.now();
    if (net.lastFellSent && now - net.lastFellSent < 600) return;
    net.lastFellSent = now;
    sendClaim({ kind: 'fell' });
  }

  /* "어이!!" 말풍선 + 실제 소리 (TTS 우선, Web Audio 폴백) — v73(#30941): 외치는 원숭이의 성별로 eoi_f.mp3 / eoi.mp3 라우팅 */
  function showEoi(idx) {
    if (!world) return;
    State.eoiBubbles.push({ idx: idx, life: 1.3, max: 1.3 });
    if (State.eoiBubbles.length > 4) State.eoiBubbles.shift();
    State.eoiCount++;
    var eg = monkeyGender(idx);
    Audio.eoi(eg);
    State.lastEoi = { idx: idx, gender: eg, src: Audio.lastEoiSrc, via: Audio.lastEoiVia, at: performance.now() };
    State.camShake = Math.max(State.camShake, 5);
    var m = world.monkeys[idx];
    if (m) spawnBurst(m.x, m.y - 30, 6, '#ffd84d');
  }

  /* v59 (#28087): 화면(시야) 밖 기믹 사운드 컬링 — world 좌표 (x, y)가 현재 카메라 뷰포트
   *  [cam.x, cam.x+view.w] × [cam.y, cam.y+view.h] (world 단위 · render 의 setWorldTransform(c.x, c.y) 와 동일 좌표계)와
   *  여유 pad 안에서 겹치는지. view.w/h 는 applyViewZoom 이 zoomK 를 반영해 갱신하므로 zoom 도 함께 반영된다.
   *  화면 밖 간헐천·박자 발판·낙석·사라지는 발판은 효과음·파티클·camShake 를 모두 건너뛴다.
   *  위치가 없는 이벤트나 월드 밖(로비)에서는 기존처럼 true. */
  var SFX_VIEW_PAD_X = 80, SFX_VIEW_PAD_Y = 80;
  function isSfxVisible(x, y, padX, padY) {
    if (!world) return true;
    return MJ.sfxVisibleInView(x, y, cam.x, cam.y, view.w, view.h,
      padX == null ? SFX_VIEW_PAD_X : padX, padY == null ? SFX_VIEW_PAD_Y : padY);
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
        /* v35: 스페셜 스킨이면 이륙 순간 테마 확산 링 + 방사 버스트 */
        (function () { var bm = world.monkeys[e.idx]; if (bm) spawnSpecialBurst(e.idx, bm.x, bm.y - 4, 'jump'); })();
        if (e.fromWater) {
          // v24/v35: 물속 탈출 점프 — 동심원 물결이 퍼지며 물보라가 튀어 오른다
          var wj = world.monkeys[e.idx];
          if (wj && wj.waterY != null) {
            spawnRing(wj.x, wj.waterY + 2, 'rgba(205,242,255,0.92)');
            spawnRipple(wj.x, wj.waterY + 2, 'rgba(230,250,255,0.95)', 46, 0.62, 0, 2.6);
            spawnRipple(wj.x, wj.waterY + 2, 'rgba(165,225,250,0.7)', 72, 0.86, 0.07, 2.2);
            for (var wj2 = 0; wj2 < vfxCount(18); wj2++) {
              spawnParticle(wj.x + (Math.random() - 0.5) * 28, wj.waterY - 2, (Math.random() - 0.5) * 170, -100 - Math.random() * 210, 0.32 + Math.random() * 0.34, wj2 % 3 === 0 ? '#f4fdff' : (wj2 % 3 === 1 ? '#dff7ff' : '#6fc6f0'), 2.2 + Math.random() * 2.4, 900, 'circle');
            }
          }
        }
        if (online && isLocal) sendEvt({ type: 'jump', idx: e.idx, mult: e.mult, jc: e.jc, vy: e.vy, fw: e.fromWater ? 1 : 0, vx: Math.round(e.vx != null ? e.vx : MJ.CFG.JUMP_VX) });
        break;
      case 'holdEnd':
        // v9: 손 떼는 순간 가벼운 '휘익' (공기 빠지는 소리) — 상대 홀드 종료도 함께
        Audio.release();
        if (online && isLocal) sendEvt({ type: 'holdEnd', idx: e.idx, hold: e.hold });
        break;
      case 'zipGrab':
        // v40: 짚라인을 잡는 순간의 '찌걱' + 작은 스파크
        Audio.zipCatch();
        spawnBurst(e.x, e.y - 16, 6, '#ffe9a8');
        break;
      case 'zipEnd':
        // v40: 끝단·중간 발사 — '쉬익-' + 밝은 먼지
        Audio.zipLaunch();
        spawnBurst(e.x, e.y - 10, 10, '#fff1c0');
        if (online && isLocal) sendEvt({ type: 'zipEnd', idx: e.idx });
        break;
      case 'beatOff':
        if (!isSfxVisible(e.x, e.y, 80, 60)) break;   // v59 (#28087): 화면 밖 박자 발판 소리 차단
        Audio.beatOff();
        break;
      case 'beatOn':
        if (!isSfxVisible(e.x, e.y, 80, 60)) break;
        Audio.beatOn();
        break;
      case 'twang':
        // v9: 고무줄이 팽팽해지는 순간 장력에 따라 피치가 오르는 탄성음 '띠용~'
        Audio.twang(e.tension == null ? 0.4 : e.tension);
        break;
      case 'eoi':
        showEoi(e.idx);
        if (online) sendEvt({ type: 'eoi', idx: e.idx });
        break;
      case 'land':
        var lmk = world.monkeys[e.idx];
        if (e.vy > 480) {
          var lpl = lmk && lmk.standingPlat >= 0 ? curLevel().platforms[lmk.standingPlat] : null;
          var lstyle = lpl ? (lpl.style || (lpl.kind === 'ground' ? 'ground' : (lpl.kind === 'stone' ? 'plank' : 'blue'))) : 'ground';
          Audio.land(e.hard, lstyle);
          spawnDust(lmk.x, lmk.y + lmk.halfH, e.hard ? 12 : 7);
        } else if (e.vy > 220 && lmk) {
          /* v35: 중간 높이 착지도 스프링 먼지 퍼프 — 착지 스쿼시(0.16초)와 짝을 이룬다 */
          spawnDust(lmk.x, lmk.y + lmk.halfH, 6);
        }
        /* v35: 스페셜 스킨 착지 시그니처 버스트 */
        if (lmk) spawnSpecialBurst(e.idx, lmk.x, lmk.y + lmk.halfH, 'land');
        break;
      case 'banana':
        /* v34: 주운 바나나를 누적 집계(1인은 둘 다, 온라인은 각자 자기 바나나만 로컬 이벤트) — 털 색 20색 해금 진행 */
        if (!isTestStartSession()) addTotalBananas(1);   // v37: 테스트 시작 모드에서는 누적 바나나 저장 안 함
        if (e.golden) {
          /* v31: ✨ 황금 바나나 — 화려한 금빛 버스트 + +50점 팝업 + 피버 시작 */
          Audio.banana();
          spawnBurst(e.x, e.y, 22, '#ffe680'); spawnBurst(e.x, e.y, 10, '#fff6c4');
          spawnRing(e.x, e.y, 'rgba(255,226,110,0.95)');
          addFloatText(e.x, e.y - 20, '황금 바나나!', '#ffe066');
          addFloatText(e.x, e.y - 44, '+' + (e.bonus || 50) + '점', '#fff3b0');
          State.camShake = Math.max(State.camShake, 3);
          toast('✨ 로프 피버! 5초간 +50점', 'gold', 1600);
        } else {
          /* v64 (#29087): 일반 바나나 획득 플로팅 텍스트 제거 — 효과음·파티클·카운터는 유지 */
          Audio.banana();        spawnBurst(e.x, e.y, 10, '#ffe14d');
        }
        // v15: 바나나 회복 피드백 — 하트가 반짝이며 차오른다 (회복이 1% 미만으로 미미하면 문구는 생략)
        if (e.heal > 0) {
          State.heartHealUntil = performance.now() + 520;
          if (e.heal >= 0.01) addFloatText(e.x, e.y - (e.golden ? 68 : 40), '체력 +' + Math.round(e.heal * 100) + '%', '#ff8fa3');
        }
        if (online) {
          if (net.role === 'guest') sendClaim({ kind: 'banana', id: e.id, by: State.localIndex, sg: world.stage });
          else sendEvt({ type: 'banana', id: e.id, x: e.x, y: e.y, by: State.localIndex, sg: world.stage, heal: e.heal, golden: e.golden || undefined, bonus: e.bonus || undefined });
        }
        break;
      case 'hang':
        Audio.hang();
        // v11: 상단 배너 없이 캔버스의 "구해줘!!" 말풍선 연출만 유지
        if (online && isLocal) sendEvt({ type: 'hang', idx: e.idx });
        break;
      case 'mushroom':
        // v16: 점프 버섯 — 통통~! 튕김 소리 + 찌그러졌다 펴지는 애니메이션 + 포인트
        Audio.playMushroomBounce();
        State.mushAnim[e.plat] = (State.lastTime || 0) / 1000;
        spawnBurst(e.x, e.y - 2, 9, '#ffb347');
        spawnRing(e.x, e.y - 8, 'rgba(255,190,90,0.9)');
        State.camShake = Math.max(State.camShake, 3);
        break;
      case 'crumbleShake':
        /* v80: 2인 온라인 돌다리 동기화 — 게스트가 밟으면 호스트로 클레임(시야 밖이어도 전송·0.15초 스로틀),
         *      호스트는 즉시 evt 로 알려(다음 스냅샷을 기다리지 않고) 상대 화면도 바로 흔들리게 한다. */
        if (online) {
          if (net.role === 'guest' && e.idx === State.localIndex) {
            if (!State.crumbleClaimAt) State.crumbleClaimAt = {};
            if (State.crumbleClaimAt[e.id] == null || world.time - State.crumbleClaimAt[e.id] > 0.15) {
              State.crumbleClaimAt[e.id] = world.time;
              sendClaim({ kind: 'crumble', id: e.id, sg: world.stage });
            }
          } else if (net.role === 'host') {
            sendEvt({ type: 'crumbleShake', id: e.id, idx: e.idx, x: e.x, y: e.y, x0: e.x0, w: e.w });
            hostRequestImmediateSnapshot('cr:' + e.id + ':shake');   // v83: 다음 주기 스냅샷을 기다리지 않고 즉시 전송
          }
        }
        if (!isSfxVisible(e.x, e.y, 90, 60)) break;   // v59 (#28087): 화면 밖 사라지는 발판 소리·연출 차단
        // v16: 사라지는 발판 착지 — 드르륵 흔들림 (같은 발판 소리는 0.22초 간격으로 조절)
        var nowSh = (State.lastTime || 0) / 1000;
        if (!State.crumbleSoundAt[e.id] || nowSh - State.crumbleSoundAt[e.id] > 0.22) {
          State.crumbleSoundAt[e.id] = nowSh;
          Audio.crumbleShake();
        }
        spawnDust(e.x, e.y, 3, 'rgba(205,176,140,0.9)');
        break;
      case 'crumbleBreak':
        /* v80: 호스트가 부서짐을 확정하면 즉시 evt — 게스트도 같은 순간 부수어 떨어진다 */
        if (online && net.role === 'host') { sendEvt({ type: 'crumbleBreak', id: e.id, x: e.x, y: e.y, w: e.w }); hostRequestImmediateSnapshot('cr:' + e.id + ':break'); }
        if (!isSfxVisible(e.x, e.y, 90, 60)) break;   // v59 (#28087)
        // v16: 발판이 아래로 부서지며 사라짐 — 나무 부스러기 파티클
        Audio.crumbleBreak();
        for (var cb = 0; cb < vfxCount(10); cb++) {
          spawnParticle(e.x + (Math.random() - 0.5) * (e.w || 115), e.y + 6 + Math.random() * 8, (Math.random() - 0.5) * 160, -40 - Math.random() * 120, 0.55 + Math.random() * 0.35, cb % 2 ? '#a5845f' : '#6f5639', 3 + Math.random() * 3, 900, 'rect');
        }
        State.camShake = Math.max(State.camShake, 4);
        break;
      case 'crumbleRevive':
        if (online && net.role === 'host') { sendEvt({ type: 'crumbleRevive', id: e.id, x: e.x, y: e.y }); hostRequestImmediateSnapshot('cr:' + e.id + ':revive'); }
        if (!isSfxVisible(e.x, e.y, 90, 60)) break;   // v59 (#28087)
        Audio.crumbleRevive();
        break;
      case 'rockWobble':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('rk:' + e.id + ':wobble');   // v83: 이산 전이 즉시 스냅샷
        if (!isSfxVisible(e.x, e.y, 80, 80)) break;   // v59 (#28087): 화면 밖 낙석 소리·파티클 차단
        // v23: 낙석이 흔들리기 시작 — 낮은 울림 + v41: 돌 밑에서 떨어지는 첫 먼지·부스러기(이후 흔들리는 동안 emitRockDebris 가 계속 쏟아낸다)
        Audio.rockWobble();
        for (var rw = 0; rw < vfxCount(8); rw++) spawnParticle(e.x + (Math.random() - 0.5) * 44, e.y + CFG.ROCK_H * 0.42 + Math.random() * 6, (Math.random() - 0.5) * 36, 24 + Math.random() * 64, 0.6 + Math.random() * 0.4, rw % 2 ? '#b8b0a4' : '#8f877e', 1.8 + Math.random() * 2.2, 520, rw % 3 === 0 ? 'rect' : 'circle');
        break;
      case 'rockFall':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('rk:' + e.id + ':fall');   // v83
        if (!isSfxVisible(e.x, e.y, 80, 80)) break;   // v59 (#28087)
        Audio.release();
        break;
      case 'rockShatter':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('rk:' + e.id + ':gone');   // v83
        if (!isSfxVisible(e.x, (e.ground != null ? e.ground : e.y), 80, 80)) break;   // v59 (#28087): 화면 밖 부서짐 소리·camShake 차단
        // v23: 낙석이 바닥·용암에 부딪혀 부서짐 — v41: 실제 부딪힌 지점(e.ground)에서만 짧게 튀는 돌 조각 + 먼지
        Audio.rockShatter();
        (function () {
          var gy = (e.ground != null) ? e.ground : (e.y + CFG.ROCK_H * 0.5);
          for (var rs = 0; rs < vfxCount(12); rs++) {
            spawnParticle(e.x + (Math.random() - 0.5) * 38, gy - 4 + Math.random() * 6, (Math.random() - 0.5) * 190, -70 - Math.random() * 130, 0.36 + Math.random() * 0.30, rs % 2 ? '#a8a198' : '#6e6862', 2.4 + Math.random() * 3.2, 900, 'rect');
          }
          spawnDust(e.x, gy, 8, 'rgba(190,182,170,0.9)');
        })();
        State.camShake = Math.max(State.camShake, 4);
        break;
      case 'rockRespawn':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('rk:' + e.id + ':idle');   // v83
        spawnRing(e.x, e.y, 'rgba(210,205,195,0.7)');
        break;
      case 'fireWarn':
        // v23: 용암 간헐천이 부글거리기 시작
        if (!isSfxVisible(e.x, e.y, 80, 80)) break;   // v59 (#28087): 화면 밖 간헐천은 소리·연출 생략
        Audio.fireWarn();
        break;
      case 'fireLaunch':
        // v23: 불덩이 발사
        // v59 (#28087): 불덩이는 용암면(e.y)에서 최대 261px 위까지 솟는다 → 상승 구간 중앙(e.y-130)을 여유 150px 로 판정
        if (!isSfxVisible(e.x, (e.y != null ? e.y - 130 : e.y), 80, 150)) break;
        Audio.fireLaunch();
        spawnBurst(e.x, e.y - 4, 10, '#ffb347');
        State.camShake = Math.max(State.camShake, 2.5);
        break;
      case 'fireSplash':
        if (!isSfxVisible(e.x, e.y, 80, 80)) break;   // v59 (#28087)
        Audio.hazardBurn();
        for (var fsp = 0; fsp < vfxCount(10); fsp++) spawnParticle(e.x + (Math.random() - 0.5) * 26, e.y + 2, (Math.random() - 0.5) * 140, -80 - Math.random() * 150, 0.3 + Math.random() * 0.25, fsp % 2 ? '#ffb347' : '#ff6a2a', 2.5 + Math.random() * 2.5, 700, 'circle');
        break;
      case 'waterSplash':
        // v24/v35: 물 웅덩이에 '퐁당' — 사망 아님(수영·부력으로 안전). 흰-청 물방울 버스트 + 동심원 물결 + 퐁당! 글씨
        Audio.hazardSplash();
        (function () {
          var impact = clamp((e.vy || 0) / 900, 0.5, 1.5);
          var nSp = vfxCount(Math.round(22 + impact * 14));
          for (var ws = 0; ws < nSp; ws++) {
            var ang = Math.random() * 6.283;
            var spd = (60 + Math.random() * 230) * impact;
            spawnParticle(e.x + (Math.random() - 0.5) * 30, e.y - 4, Math.cos(ang) * spd * 0.8, -120 - Math.random() * 270 * impact, 0.40 + Math.random() * 0.42, ws % 4 === 0 ? '#ffffff' : (ws % 4 === 1 ? '#eafcff' : (ws % 4 === 2 ? '#8fd8f6' : '#5fb8e8')), 2.2 + Math.random() * 2.8, 980, 'circle');
          }
          // 작고 촘촘한 흰 물방울(포말)
          for (var wf = 0; wf < vfxCount(10); wf++) spawnParticle(e.x + (Math.random() - 0.5) * 42, e.y - 2, (Math.random() - 0.5) * 190, -80 - Math.random() * 150, 0.28 + Math.random() * 0.24, 'rgba(255,255,255,0.95)', 1.6 + Math.random() * 1.8, 820, 'circle');
          spawnRipple(e.x, e.y + 2, 'rgba(236,251,255,0.95)', 40 + 26 * impact, 0.62, 0, 2.8);
          spawnRipple(e.x, e.y + 2, 'rgba(190,238,255,0.8)', 64 + 34 * impact, 0.86, 0.08, 2.4);
          spawnRipple(e.x, e.y + 2, 'rgba(150,220,250,0.55)', 86 + 46 * impact, 1.10, 0.17, 2.0);
          addFloatText(e.x, e.y - 32, '퐁당!', '#e9fbff');
          State.camShake = Math.max(State.camShake, 2.5);
        })();
        break;
      case 'hazardHit':
        // v23: 위험 지형 피격 — 원인별 파티클/소리 (하트 차감·부활은 뒤따르는 bothFell 이 처리). v24: 물은 사망하지 않음
        if (e.cause === 'lava' || e.cause === 'fireball') {
          Audio.hazardBurn();
          for (var hb = 0; hb < vfxCount(16); hb++) spawnParticle(e.x + (Math.random() - 0.5) * 28, e.y + (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 180, -100 - Math.random() * 220, 0.4 + Math.random() * 0.35, hb % 2 ? '#ffb347' : '#ff5a22', 3 + Math.random() * 3, 600, 'circle');
        } else if (e.cause === 'patrol') {
          // v26: 기둥 위 지상 패트롤(가시 밤송이) 피격 — 갈색 가시 조각이 튄다
          Audio.rockShatter();
          for (var hpz = 0; hpz < vfxCount(12); hpz++) spawnParticle(e.x + (Math.random() - 0.5) * 26, e.y + (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 190, -80 - Math.random() * 170, 0.38 + Math.random() * 0.3, hpz % 2 ? '#c46a34' : '#6e3018', 2.8 + Math.random() * 2.6, 800, 'circle');
        } else if (e.cause === 'swimmer') {
          // v26: 물속 헤엄 방해물 피격 — 물보라 + 주황 가시 조각
          Audio.hazardSplash();
          for (var hsw = 0; hsw < vfxCount(16); hsw++) spawnParticle(e.x + (Math.random() - 0.5) * 30, e.y - 4, (Math.random() - 0.5) * 200, -100 - Math.random() * 210, 0.36 + Math.random() * 0.3, hsw % 2 ? '#ffb347' : '#8fd8f6', 2.6 + Math.random() * 2.4, 900, 'circle');
        } else if (e.cause === 'floater') {
          // v26: 공중 부유 방해물(도깨비불 램프) 피격 — 푸른 유령불 불티
          Audio.hazardBurn();
          for (var hfl = 0; hfl < vfxCount(16); hfl++) spawnParticle(e.x + (Math.random() - 0.5) * 26, e.y + (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 170, -70 - Math.random() * 170, 0.4 + Math.random() * 0.32, hfl % 2 ? '#d7f6ff' : '#a48cff', 2.6 + Math.random() * 2.6, -60, 'circle');
        } else {
          Audio.rockShatter();
          for (var hr = 0; hr < vfxCount(12); hr++) spawnParticle(e.x + (Math.random() - 0.5) * 30, e.y - 6, (Math.random() - 0.5) * 200, -80 - Math.random() * 160, 0.4 + Math.random() * 0.3, hr % 2 ? '#b8b0a4' : '#7a736c', 3 + Math.random() * 3, 900, 'rect');
        }
        State.camShake = Math.max(State.camShake, 6);
        break;
      case 'rescue':
        Audio.rescue();
        var v = world.monkeys[e.victim];
        spawnBurst(v.x, v.y - 10, 24, '#ff9ad2');
        addFloatText(v.x, v.y - 64, '구출!', '#ffd84d');
        /* v72 (#30644): 구출 토스트('한 원숭이가 다른 원숭이를 구출했어요!') 제거 — 구출! 플로팅 텍스트 · 분홍 버스트 · 효과음 · 물리는 그대로 */
        if (online) {
          if (net.role === 'guest') sendClaim({ kind: 'rescue', by: State.localIndex });
          else sendEvt({ type: 'rescue', by: e.by, victim: e.victim });
        }
        break;
      case 'checkpoint':
        // v13: 체크포인트 도달은 조용히 저장만 한다 (토스트·소리·파티클 없음 — 깃발도 화면에 없음)
        if (isHost) {
          if (online) { sendEvt({ type: 'checkpoint', index: e.index }); sendSnapshotNow(); }
        }
        break;
      case 'bothFell':
        if (online) {
          if (net.role === 'host') tryHostRespawn();
          else requestGuestRespawn();
        } else trySoloRespawn();
        break;
      case 'stageClear':
        // v13: Stage N 클리어 — "STAGE N CLEAR!" 배너 연출 후 엔진이 자동으로 다음 Stage로 전환
        Audio.stageClear();
        showStageBanner('STAGE ' + e.stage + ' CLEAR!', '잠시 후 Stage ' + (e.stage + 1) + ' 시작', 1.6, 'clear' + e.stage);
        spawnConfetti();
        if (isHost && online) { sendEvt({ type: 'stageClear', stage: e.stage }); sendSnapshotNow(); }
        break;
      case 'stageStart':
        // 다음 Stage 진입(자동) — 새 맵·새 배경, 카메라·궤적 초기화, HUD 숫자 갱신
        State.stageBanner = null;
        State.squash = [0, 0]; State.wasGround = [true, true];
        resetTrails();
        updateCamera(0, true);
        showStageBanner('STAGE ' + e.stage, curLevel().name || '', 1.4, 'start' + e.stage);
        if (isHost && online) { sendEvt({ type: 'stageStart', stage: e.stage }); sendSnapshotNow(); }
        break;
      case 'stageSync':
        // 게스트: 호스트 스냅샷으로 Stage가 바뀜
        State.stageBanner = null;
        State.squash = [0, 0]; State.wasGround = [true, true];
        resetTrails();
        updateCamera(0, true);
        showStageBanner('STAGE ' + e.stage, curLevel().name || '', 1.4, 'start' + e.stage);
        break;
      case 'clear':
        if (isHost) {
          if (online) { sendSnapshotNow(); sendEvt({ type: 'clear' }); }
          showResult();
        }
        break;
      case 'gameOver':
        // v15: 생명력 소진(시간 감소 또는 부활 불가 추락) → 게임 오버 화면
        showGameOver(e.reason || 'fell');
        if (isHost && online) { sendSnapshotNow(); sendEvt({ type: 'gameOver', reason: e.reason || 'fell' }); }
        break;
      case 'start':
        if (online && net.role === 'guest') sendClaim({ kind: 'start' });
        break;
      case 'authRespawn':
        respawnFx();
        break;
      case 'waterReset':
        /* v52 (#26329): 둘 다 물에 빠짐 — 목숨 1개 차감 + 직전 안전 발판(체크포인트) 부활 */
        Audio.hazardSplash();
        resetTrails();
        State.squash = [0, 0]; State.wasGround = [true, true];
        updateCamera(0, true);
        respawnFx();
        toast('💦 둘 다 물에 빠졌어요! ❤️ -1 · 체크포인트 부활', 'gold', 1900);
        if (online && net.role === 'host') sendSnapshotNow();
        break;
      case 'respawn':
        respawnFx();
        break;
      case 'reset':
        resetTrails();
        State.stageBanner = null;
        if (e.stage) { State.squash = [0, 0]; State.wasGround = [true, true]; updateCamera(0, true); }
        break;
      case 'tierUp':
        // v17: 난이도 구간 돌파 — 가벼운 알림 배지 + 팡파르 (플레이를 가리지 않음)
        showTierBadge(e.tier, e.boundary != null ? e.boundary : MJ.tierStartScore(e.tier));
        Audio.tierUp();
        State.camShake = Math.max(State.camShake, 2.5);
        break;
      case 'hangSnap':
        // v17: 매달린 친구가 고무줄 슬링샷으로 튕겨 오를 때
        Audio.sling();
        break;
      /* v43/v45: 협동·구출 이벤트 연출 — 초대형 스프링·슬링샷 런치 */
      case 'bungeeLaunch':
        if (e.lever) Audio.boing(); else Audio.sling();
        spawnBurst(e.x, e.y - 10, 18, '#ffe9a8');
        spawnRing(e.x, e.y - 6, 'rgba(255,220,120,0.9)');
        State.camShake = Math.max(State.camShake, e.lever ? 4 : 6);
        break;
      case 'slingLaunch':
        if (e.release) Audio.boing(); else Audio.sling();
        spawnBurst(e.x, e.y - 10, 20, '#ffd66b');
        spawnRing(e.x, e.y - 6, 'rgba(255,214,107,0.9)');
        State.camShake = Math.max(State.camShake, e.release ? 4 : 6);
        break;
      case 'bridgeLaunch':
        Audio.boing();
        spawnBurst(e.x, e.y - 10, 14, '#8fe3ff');
        spawnRing(e.x, e.y - 6, 'rgba(143,227,255,0.9)');
        State.camShake = Math.max(State.camShake, 3);
        break;
      case 'anchorLock':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('anchor:' + e.id + ':lock');   // v83
        Audio.beatOn();
        spawnBurst(e.x, e.y - 14, 10, '#ffd66b');
        spawnRing(e.x, e.y - 8, 'rgba(255,214,107,0.9)');
        break;
      case 'anchorRelease':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('anchor:' + e.id + ':release');   // v83
        Audio.release();
        break;
      case 'bridgeUp':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('bridge:' + e.id + ':up');   // v83
        Audio.beatOn();
        spawnBurst(e.x, e.y - 6, 8, '#8fe3ff');
        break;
      case 'bridgeDown':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('bridge:' + e.id + ':down');   // v83
        Audio.release();
        break;
      case 'chargeCancel':
        break;
      /* v47: 🌋 투석기 협동 발사 이벤트 — THWACK! · 줄 반동 TWANG! */
      case 'catUnlock':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:unlock:' + e.id);   // v83
        /* v52 (#26350): 공중의 반짝이 열쇠 버튼을 밟아 투석기 해금 — 금빛 버스트 + 연결 반짝임 */
        if (Audio.unlock) Audio.unlock();
        if (e.x != null && e.y != null) {
          spawnFxRing(e.x, e.y, 'rgba(255,236,160,0.92)', 52, 0.38, 3.4, 0);
          spawnFxRing(e.x, e.y, 'rgba(255,214,96,0.75)', 32, 0.30, 2.4, 0.04);
          spawnBurst(e.x, e.y, 18, '#ffe680');
          spawnBurst(e.x, e.y, 8, '#fff6c4');
          spawnDust(e.x, e.y, 6, 'rgba(255,240,200,0.92)');
          addFloatText(e.x, e.y - 26, '열쇠!', '#ffe066');
        }
        State.camShake = Math.max(State.camShake, 2.5);
        break;
      case 'catLoad':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:load:' + e.id);   // v83
        Audio.beatOn();
        if (e.x != null && e.y != null) spawnBurst(e.x, e.y - 22, 7, '#ffe9a0');
        break;
      case 'catFire':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:fire:' + e.id);   // v83
        Audio.thwack();
        State.camShake = Math.max(State.camShake, 13);
        if (e.x != null && e.y != null) {
          spawnDust(e.x - 44, e.y - 4, 14, 'rgba(196,150,96,0.95)');
          spawnRing(e.x, e.y - 10, 'rgba(255,214,92,0.95)');
          spawnBurst(e.x, e.y - 12, 22, '#ffe28a');
          spawnFxRing(e.x, e.y - 10, 'rgba(255,220,116,0.85)', 52, 0.36, 3.4, 0);
        }
        break;
      case 'catLaunch':
        if (e.x != null && e.y != null) spawnDust(e.x, e.y + 16, 6, 'rgba(210,168,110,0.9)');
        break;
      case 'catSnap':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:yank:' + e.id);   // v83
        /* 줄이 팽팽해지며 버튼 위 B가 쓩! — 반짝 고리 플래시 + TWANG */
        Audio.twang(1);
        Audio.sling();
        State.camShake = Math.max(State.camShake, 8);
        if (e.x != null && e.y != null) {
          spawnRing(e.x, e.y - 10, 'rgba(255,246,200,0.95)');
          spawnFxRing(e.x, e.y - 10, 'rgba(255,224,120,0.9)', 46, 0.34, 3.2, 0);
          spawnBurst(e.x, e.y - 10, 16, '#fff3b0');
        }
        break;
      case 'catYank':
        break;
      case 'catRelease':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:release:' + e.id);   // v83
        Audio.release();
        break;
      /* v83: 이산 기믹 전이 — 호스트가 다음 주기 스냅샷(최대 100ms)을 기다리지 않고 즉시 스냅샷을 보낸다 */
      case 'catDone':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cat:done:' + e.id);
        break;
      case 'colorPad':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('cg:' + e.id + ':' + (e.active || 'none'));
        break;
      case 'padPress':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('pad:' + e.id + ':down');
        break;
      case 'padRelease':
        if (online && net.role === 'host') hostRequestImmediateSnapshot('pad:' + e.id + ':up');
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
      lobbyMsg('온라인 연결 라이브러리를 불러오지 못했어요. 잠시 후 다시 시도하거나 🐵 1인 플레이를 즐겨 주세요!');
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
    joinTimer: null,   // v19: 자동매칭으로 방에 들어간 뒤 호스트 응답을 기다리는 타이머
    sendAcc: 0, snapAcc: 0,
    lastFellSent: 0,
    remote: null,
    /* v79: 경량 state 패킷(정적 메타·짚라인·adState 생략) + 바나나 델타(bd) 동기화 상태 */
    ls: { epoch: -1, metaAt: -1e9, metaSig: '', zipOn: false, adSig: '' },
    bananaSent: null, bananaFullAcc: 0,
    seed: 0,          // v17: 방 시드 — 호스트가 만들고 게스트와 공유해 같은 무한 맵을 만든다
    auto: false,      // v19: 자동매칭으로 연결된 판인지
    rematch: { my: false, their: false },   // v19: 상호 동의 다시하기 투표 (내 투표 / 상대 투표)
    /* v53: 온라인 2P 광고/다시하기·부활 동시 대기 배리어 + 상대 끊김 AI 대타 */
    adLocal: { want: null, adWatching: false, ready: false, ts: 0 },
    adRemote: { want: null, adWatching: false, ready: false, ts: 0 },
    adRemoteAt: 0, adSendAcc: 0, adUiAcc: 0,
    lastPeerMsgAt: 0,
    aiSub: false, aiSubIdx: -1, aiSubAt: 0,
    pendingInterstitial: false,
    /* v83: WebRTC P2P 직통 · RTT 시계 동기 · 이산 기믹 전이 즉시 스냅샷 상태 */
    rtc: { pc: null, pos: null, rel: null, sessionId: 0, peerId: null, connected: false, connecting: false, allowRtcSend: false,
      retries: 0, connectTimer: null, retryTimer: null, disconnectTimer: null, pendingRemote: [], lastError: '', openedAt: 0 },
    clock: { samples: [], offset: 0, rttMs: 0, bestRttMs: 0, locked: false, seq: 0, lastPingAt: 0, lastPongAt: 0, burstLeft: 0, pings: 0, pongs: 0 },
    immAt: {}, immSnaps: 0,
    rtcSent: 0, rtcRecv: 0, rtcSentPos: 0, rtcSentRel: 0, rtcRecvPos: 0, rtcRecvRel: 0, sbSent: 0, sbRtcSignals: 0
  };

  function genCode() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return s;
  }
  /* ======================================================================
   *  v83: 전송 라우팅 — WebRTC DataChannel P2P 직통 + Supabase Realtime 자동 폴백
   *   · pos (ordered:false, maxRetransmits:0): 'state' 30Hz · 'ping' · 'pong' — HOL 블로킹 없음
   *   · rel (ordered:true): 'world' · 'evt' · 'claim' · 'start' · 'ad' · 'hello'
   *   · 대상 DataChannel 이 open 이 아니면 즉시 기존 Supabase broadcast 로 폴백(게임 흐름 무중단)
   *   · 'rtc' 시그널링은 항상 Supabase 채널로만 보낸다(구버전 v82 클라이언트는 미지 이벤트로 무시)
   * ==================================================================== */
  function netNowMs() {
    return (typeof performance !== 'undefined' && performance && performance.now) ? performance.now() : Date.now();
  }
  function webrtcChannelFor(event) {
    var rt = net.rtc;
    if (!rt || rt.allowRtcSend === false || !rt.connected) return null;
    var ch = (event === 'state' || event === 'ping' || event === 'pong') ? rt.pos : rt.rel;
    return (ch && ch.readyState === 'open') ? ch : null;
  }
  function webrtcSend(event, payload) {
    if (event === 'rtc') return false;   // 시그널링은 항상 Supabase 채널로
    var ch = webrtcChannelFor(event);
    if (!ch) return false;
    try {
      ch.send(JSON.stringify({ e: event, p: payload }));
      net.rtcSent = (net.rtcSent || 0) + 1;
      if (event === 'state' || event === 'ping' || event === 'pong') net.rtcSentPos = (net.rtcSentPos || 0) + 1;
      else net.rtcSentRel = (net.rtcSentRel || 0) + 1;
      return true;
    } catch (e) { return false; }
  }
  function send(event, payload) {
    if (webrtcSend(event, payload)) return;
    if (!net.channel) return;
    try {
      net.channel.send({ type: 'broadcast', event: event, payload: payload });
      net.sbSent = (net.sbSent || 0) + 1;
    } catch (e) {}
  }
  function sendEvt(e) { send('evt', e); }

  /* ---------- v83: NTP식 RTT 시계 동기 (ping/pong) ----------
   *  게스트가 ping { id, st: performance.now() } → 호스트가 자기 world.time(ht)을 pong 으로 즉시 회신.
   *  게스트는 최근 8표본 중 RTT 가 가장 낮은 3개만 평균해 offset = ht - (st + now)/2 (초) 를 추정한다.
   *  offset 은 "hostWorldTime ≈ localPerfSec + offset" 관계 — engine.applySnapshot 이 이 값으로
   *  guest world.time 을 부드럽게 추적한다(뒤로 점프 0). 표본이 없으면 snap.t 로 폴백. */
  var CLOCK_BURST_N = 5, CLOCK_BURST_GAP_MS = 250, CLOCK_PING_GAP_MS = 1200, CLOCK_WINDOW = 8, CLOCK_BEST = 3;
  function clockResetState(full) {
    var ck = net.clock;
    ck.samples.length = 0; ck.locked = false; ck.offset = 0; ck.rttMs = 0; ck.bestRttMs = 0; ck.burstLeft = 0; ck.lastPingAt = 0;
    if (full) { ck.seq = 0; ck.pings = 0; ck.pongs = 0; ck.lastPongAt = 0; }
  }
  function clockApplyToWorld() {
    if (!world || State.mode !== 'online' || net.role !== 'guest') return;
    world._netClock = { locked: !!net.clock.locked, offset: net.clock.offset, rttMs: net.clock.rttMs };
  }
  function clockSendPing(nowMs) {
    var ck = net.clock;
    ck.seq = (ck.seq || 0) + 1; ck.lastPingAt = nowMs; ck.pings = (ck.pings || 0) + 1;
    send('ping', { id: ck.seq, st: nowMs });
  }
  function clockBurst(n) {
    if (net.role !== 'guest') return;
    net.clock.samples.length = 0;
    net.clock.burstLeft = n || CLOCK_BURST_N;
    net.clock.lastPingAt = 0;
  }
  function clockTick(nowMs) {
    if (State.mode !== 'online' || net.role !== 'guest' || !net.channel) return;
    var ck = net.clock;
    if (ck.burstLeft > 0) {
      if (nowMs - ck.lastPingAt >= CLOCK_BURST_GAP_MS) { clockSendPing(nowMs); ck.burstLeft--; }
    } else if (nowMs - ck.lastPingAt >= CLOCK_PING_GAP_MS) {
      clockSendPing(nowMs);
    }
  }
  function onClockPing(p) {
    if (!p || p.id == null) return;
    net.lastPeerMsgAt = Date.now();
    if (net.role !== 'host' || !world) return;
    send('pong', { id: p.id, st: p.st, ht: world.time });
  }
  function onClockPong(p) {
    net.lastPeerMsgAt = Date.now();
    if (!p || net.role !== 'guest' || !world) return;
    var nowMs = netNowMs();
    if (typeof p.st !== 'number' || typeof p.ht !== 'number' || !isFinite(p.st) || !isFinite(p.ht)) return;
    var rtt = nowMs - p.st;
    if (rtt < 0 || rtt > 5000) return;
    var off = p.ht - (p.st + nowMs) / 2000;   // hostWorldTime ≈ localPerfSec + offset
    var ck = net.clock;
    ck.samples.push({ rtt: rtt, off: off, at: nowMs });
    if (ck.samples.length > CLOCK_WINDOW) ck.samples.shift();
    var sorted = ck.samples.slice().sort(function (a, b) { return a.rtt - b.rtt; });
    var n = Math.min(CLOCK_BEST, sorted.length), so = 0, sr = 0;
    for (var i = 0; i < n; i++) { so += sorted[i].off; sr += sorted[i].rtt; }
    ck.offset = so / n; ck.rttMs = sr / n; ck.bestRttMs = sorted[0].rtt; ck.locked = true;
    ck.pongs = (ck.pongs || 0) + 1; ck.lastPongAt = nowMs;
    clockApplyToWorld();
  }

  /* ---------- v83: WebRTC DataChannel P2P 직통 + 자동 폴백 ----------
   *  호스트가 RTCPeerConnection/offer 를 만들고 게스트가 answer. 공용 STUN 2곳만 사용(유료 TURN 없음).
   *  연결 실패·타임아웃(6초)·끊김 시 재시도(ICE restart 또는 새 PC) 최대 2회, 백오프 0.9/1.8초.
   *  그동안과 실패 후에는 항상 Supabase Realtime 경로로 끊김 없이 플레이한다. */
  var RTC_STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  var RTC_CONNECT_TIMEOUT_MS = 6000;
  var RTC_MAX_RETRIES = 2;
  var RTC_RETRY_BACKOFF_MS = 900;
  var RTC_DISCONNECT_GRACE_MS = 1800;
  function rtcSupported() {
    try { return typeof window !== 'undefined' && typeof window.RTCPeerConnection === 'function'; } catch (e) { return false; }
  }
  function rtcPosOpen() { var rt = net.rtc; return !!(rt && rt.pos && rt.pos.readyState === 'open'); }
  function rtcRelOpen() { var rt = net.rtc; return !!(rt && rt.rel && rt.rel.readyState === 'open'); }
  function rtcMode() { return (rtcPosOpen() && rtcRelOpen() && net.rtc.connected) ? 'webrtc' : 'supabase'; }
  function rtcClearTimers() {
    var rt = net.rtc;
    if (rt.connectTimer) { clearTimeout(rt.connectTimer); rt.connectTimer = null; }
    if (rt.disconnectTimer) { clearTimeout(rt.disconnectTimer); rt.disconnectTimer = null; }
  }
  function rtcCloseInner() {
    var rt = net.rtc;
    if (!rt) return;
    rtcClearTimers();
    try { if (rt.pos) { rt.pos.onopen = rt.pos.onmessage = rt.pos.onclose = rt.pos.onerror = null; try { rt.pos.close(); } catch (e1) {} } } catch (e2) {}
    try { if (rt.rel) { rt.rel.onopen = rt.rel.onmessage = rt.rel.onclose = rt.rel.onerror = null; try { rt.rel.close(); } catch (e3) {} } } catch (e4) {}
    try { if (rt.pc) { rt.pc.onicecandidate = rt.pc.onconnectionstatechange = rt.pc.oniceconnectionstatechange = rt.pc.ondatachannel = null; try { rt.pc.close(); } catch (e5) {} } } catch (e6) {}
    rt.pos = null; rt.rel = null; rt.pc = null; rt.connected = false; rt.connecting = false; rt.allowRtcSend = false;
    rt.pendingRemote = [];
  }
  function rtcClose() {
    var rt = net.rtc;
    if (!rt) return;
    if (rt.retryTimer) { clearTimeout(rt.retryTimer); rt.retryTimer = null; }
    rtcCloseInner();
    rt.retries = 0; rt.sessionId = (rt.sessionId || 0) + 1; rt.peerId = null; rt.lastError = '';
  }
  function rtcSendSignal(kind, extra) {
    if (!net.channel) return false;
    var rt = net.rtc;
    var payload = { kind: kind, from: net.myId, to: rt.peerId || (net.peer && net.peer.id) || null, sid: rt.sessionId };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
    try { net.channel.send({ type: 'broadcast', event: 'rtc', payload: payload }); net.sbRtcSignals = (net.sbRtcSignals || 0) + 1; return true; } catch (e) { return false; }
  }
  function rtcArmConnectTimer() {
    var rt = net.rtc;
    if (rt.connectTimer) { clearTimeout(rt.connectTimer); rt.connectTimer = null; }
    var sid = rt.sessionId;
    rt.connectTimer = setTimeout(function () {
      rt.connectTimer = null;
      if (rt.sessionId !== sid) return;
      if (rt.connected && rtcPosOpen() && rtcRelOpen()) return;
      rtcOnFailure('timeout');
    }, RTC_CONNECT_TIMEOUT_MS);
  }
  function rtcFlushPendingRemote(pc) {
    var rt = net.rtc;
    if (!pc || !pc.remoteDescription) return;
    var q = rt.pendingRemote.slice(); rt.pendingRemote.length = 0;
    for (var i = 0; i < q.length; i++) { try { pc.addIceCandidate(q[i]).catch(function () {}); } catch (e) {} }
  }
  function rtcAttachChannel(dc, label, pc) {
    var rt = net.rtc;
    if (!rt || !dc) return;
    var isPos = label === 'pos';
    if (isPos) rt.pos = dc; else rt.rel = dc;
    dc.onopen = function () {
      if (rt.pc !== pc) return;
      if (isPos) rt.pos = dc; else rt.rel = dc;
      rtcCheckReady();
    };
    dc.onclose = function () {
      if (rt.pc !== pc) return;
      if ((isPos && rt.pos === dc) || (!isPos && rt.rel === dc)) rtcOnFailure('dc-closed-' + label);
    };
    dc.onerror = function () {
      if (rt.pc !== pc) return;
      rt.lastError = 'dc-error-' + label;
    };
    dc.onmessage = function (ev) {
      if (rt.pc !== pc) return;
      net.rtcRecv = (net.rtcRecv || 0) + 1;
      if (isPos) net.rtcRecvPos = (net.rtcRecvPos || 0) + 1; else net.rtcRecvRel = (net.rtcRecvRel || 0) + 1;
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || typeof m.e !== 'string') return;
      net.lastPeerMsgAt = Date.now();
      try { rtcDispatch(m.e, m.p || {}); } catch (e2) { net.rtcLastDispatchError = String(e2 && e2.message || e2); }
    };
  }
  function rtcDispatch(event, payload) {
    switch (event) {
      case 'state': onRemoteState(payload); break;
      case 'world': onWorldSnapshot(payload); break;
      case 'evt': onRemoteEvent(payload); break;
      case 'claim': onClaim(payload); break;
      case 'start': onStart(payload); break;
      case 'ad': onRemoteAdState(payload); break;
      case 'hello': onHello(payload); break;
      case 'ping': onClockPing(payload); break;
      case 'pong': onClockPong(payload); break;
      default: break;
    }
  }
  function rtcCheckReady() {
    var rt = net.rtc;
    if (!rt || rt.connected) return false;
    if (!(rt.pc && rt.pc.connectionState === 'connected' && rtcPosOpen() && rtcRelOpen())) return false;
    rt.connected = true; rt.connecting = false; rt.allowRtcSend = true; rt.openedAt = Date.now(); rt.retries = 0; rt.lastError = '';
    if (rt.connectTimer) { clearTimeout(rt.connectTimer); rt.connectTimer = null; }
    if (rt.disconnectTimer) { clearTimeout(rt.disconnectTimer); rt.disconnectTimer = null; }
    if (net.role === 'guest') clockBurst(3);   // P2P 저RTT 표본으로 시계를 빠르게 재수렴
    return true;
  }
  function rtcOnConnState(pc) {
    var rt = net.rtc;
    if (!rt || rt.pc !== pc) return;
    var st = pc.connectionState;
    if (st === 'connected') {
      if (rt.disconnectTimer) { clearTimeout(rt.disconnectTimer); rt.disconnectTimer = null; }
      rtcCheckReady();
    } else if (st === 'failed' || st === 'closed') {
      rtcOnFailure('pc-' + st);
    } else if (st === 'disconnected') {
      if (!rt.disconnectTimer) rt.disconnectTimer = setTimeout(function () {
        rt.disconnectTimer = null;
        if (rt.pc === pc && pc.connectionState !== 'connected') rtcOnFailure('pc-disconnected');
      }, RTC_DISCONNECT_GRACE_MS);
    }
  }
  function rtcOnFailure(reason) {
    var rt = net.rtc;
    if (!net.channel || !net.role) return;
    var wasConnected = !!rt.connected;
    rt.lastError = reason;
    rt.connected = false; rt.connecting = false; rt.allowRtcSend = false;
    if (rt.connectTimer) { clearTimeout(rt.connectTimer); rt.connectTimer = null; }
    if (rt.disconnectTimer) { clearTimeout(rt.disconnectTimer); rt.disconnectTimer = null; }
    if (net.role !== 'host') {
      /* 게스트: 호스트의 재시도 offer 를 기다리며 그동안 Supabase 경로로 계속 플레이 */
      rtcCloseInner();
      return;
    }
    if (rt.retries < RTC_MAX_RETRIES) {
      rt.retries += 1;
      var delay = RTC_RETRY_BACKOFF_MS * rt.retries;
      var canIceRestart = wasConnected && rt.pc && rt.pc.signalingState === 'stable' && rt.pc.connectionState !== 'failed' && rt.pc.connectionState !== 'closed';
      if (!canIceRestart) rtcCloseInner();
      if (rt.retryTimer) clearTimeout(rt.retryTimer);
      rt.retryTimer = setTimeout(function () {
        rt.retryTimer = null;
        if (!net.channel || net.role !== 'host') return;
        if (canIceRestart && rt.pc && rt.pc.signalingState === 'stable') rtcHostIceRestart();
        else rtcHostCreate();
      }, delay);
    } else {
      rtcCloseInner();
      rt.lastError = reason + ':supabase-fallback';
    }
  }
  function rtcHostCreate() {
    var rt = net.rtc;
    if (!rtcSupported() || !net.channel || net.role !== 'host') return false;
    var peerId = (net.peer && net.peer.id) || rt.peerId;
    if (!peerId) return false;
    rtcCloseInner();
    rt.peerId = peerId;
    rt.sessionId = (rt.sessionId || 0) + 1;
    rt.connecting = true;
    var pc;
    try { pc = new window.RTCPeerConnection({ iceServers: RTC_STUN }); } catch (e) { rt.lastError = 'pc-create:' + (e && e.message || e); rt.connecting = false; return false; }
    rt.pc = pc;
    var sid = rt.sessionId;
    pc.onicecandidate = function (ev) {
      if (rt.pc !== pc) return;
      if (ev && ev.candidate && ev.candidate.candidate) {
        try { rtcSendSignal('ice', { cand: ev.candidate.toJSON ? ev.candidate.toJSON() : { candidate: ev.candidate.candidate } }); } catch (e) {}
      }
    };
    pc.onconnectionstatechange = function () { rtcOnConnState(pc); };
    pc.oniceconnectionstatechange = function () { if (rt.pc === pc && pc.iceConnectionState === 'failed') rtcOnConnState(pc); };
    var pos, rel;
    try {
      pos = pc.createDataChannel('pos', { ordered: false, maxRetransmits: 0 });
      rel = pc.createDataChannel('rel', { ordered: true });
    } catch (e2) { rt.lastError = 'dc-create:' + (e2 && e2.message || e2); rtcCloseInner(); return false; }
    rtcAttachChannel(pos, 'pos', pc);
    rtcAttachChannel(rel, 'rel', pc);
    pc.createOffer().then(function (offer) {
      if (rt.pc !== pc || rt.sessionId !== sid) return null;
      return pc.setLocalDescription(offer);
    }).then(function () {
      if (rt.pc !== pc || rt.sessionId !== sid || !pc.localDescription) return;
      rtcSendSignal('offer', { sdp: pc.localDescription.sdp, sid: sid });
      rtcArmConnectTimer();
    }).catch(function (e3) {
      if (rt.pc !== pc) return;
      rt.lastError = 'offer:' + (e3 && e3.message || e3);
      rtcOnFailure('offer-failed');
    });
    return true;
  }
  function rtcHostIceRestart() {
    var rt = net.rtc;
    var pc = rt.pc;
    if (!pc || !rtcSupported() || pc.signalingState !== 'stable') { rtcHostCreate(); return; }
    rt.connecting = true; rt.connected = false; rt.allowRtcSend = false;
    var sid = rt.sessionId;
    pc.createOffer({ iceRestart: true }).then(function (offer) {
      if (rt.pc !== pc || rt.sessionId !== sid) return null;
      return pc.setLocalDescription(offer);
    }).then(function () {
      if (rt.pc !== pc || rt.sessionId !== sid || !pc.localDescription) return;
      rtcSendSignal('offer', { sdp: pc.localDescription.sdp, sid: sid, restart: true });
      rtcArmConnectTimer();
    }).catch(function (e) {
      rt.lastError = 'ice-restart:' + (e && e.message || e);
      rtcOnFailure('ice-restart-failed');
    });
  }
  function rtcHostOnAnswer(p) {
    var rt = net.rtc, pc = rt.pc;
    if (!pc || !p || typeof p.sdp !== 'string') return;
    if (p.sid != null && p.sid !== rt.sessionId) return;
    if (pc.signalingState !== 'have-local-offer') return;
    pc.setRemoteDescription({ type: 'answer', sdp: p.sdp }).then(function () {
      if (rt.pc !== pc) return;
      rtcFlushPendingRemote(pc);
    }).catch(function (e) { rt.lastError = 'answer:' + (e && e.message || e); rtcOnFailure('answer-failed'); });
  }
  function rtcGuestOnOffer(p) {
    var rt = net.rtc;
    if (net.role !== 'guest' || !p || typeof p.sdp !== 'string') return;
    rt.peerId = p.from || rt.peerId;
    var needNew = !rt.pc || (p.sid != null && p.sid !== rt.sessionId) || rt.pc.signalingState !== 'stable' || rt.pc.connectionState === 'failed' || rt.pc.connectionState === 'closed';
    if (needNew) {
      rtcCloseInner();
      rt.sessionId = (p.sid != null) ? p.sid : ((rt.sessionId || 0) + 1);
      rt.connecting = true;
      var pc;
      try { pc = new window.RTCPeerConnection({ iceServers: RTC_STUN }); } catch (e) { rt.lastError = 'pc-create:' + (e && e.message || e); rt.connecting = false; return; }
      rt.pc = pc;
      pc.onicecandidate = function (ev) {
        if (rt.pc !== pc) return;
        if (ev && ev.candidate && ev.candidate.candidate) {
          try { rtcSendSignal('ice', { cand: ev.candidate.toJSON ? ev.candidate.toJSON() : { candidate: ev.candidate.candidate } }); } catch (e) {}
        }
      };
      pc.onconnectionstatechange = function () { rtcOnConnState(pc); };
      pc.oniceconnectionstatechange = function () { if (rt.pc === pc && pc.iceConnectionState === 'failed') rtcOnConnState(pc); };
      pc.ondatachannel = function (ev) { if (rt.pc === pc && ev && ev.channel) rtcAttachChannel(ev.channel, ev.channel.label, pc); };
    }
    var pc2 = rt.pc;
    if (!pc2) return;
    pc2.setRemoteDescription({ type: 'offer', sdp: p.sdp }).then(function () {
      if (rt.pc !== pc2) return;
      rtcFlushPendingRemote(pc2);
      return pc2.createAnswer();
    }).then(function (answer) {
      if (rt.pc !== pc2 || !answer) return null;
      return pc2.setLocalDescription(answer);
    }).then(function () {
      if (rt.pc !== pc2 || !pc2.localDescription) return;
      rtcSendSignal('answer', { sdp: pc2.localDescription.sdp, sid: rt.sessionId });
      rtcArmConnectTimer();
    }).catch(function (e2) { rt.lastError = 'guest-answer:' + (e2 && e2.message || e2); });
  }
  function rtcEnsureStart() {
    if (net.role !== 'host' || !net.channel || !rtcSupported()) return false;
    var rt = net.rtc;
    var peerId = net.peer && net.peer.id;
    if (!peerId) return false;
    if (rt.peerId && rt.peerId !== peerId) rtcClose();
    rt.peerId = peerId;
    if (rt.pc && (rt.connected || rt.connecting)) return false;
    if (rt.retryTimer) return false;
    if (rt.lastError && rt.lastError.indexOf('fallback') >= 0) return false;   // 재시도 상한 소진 후에는 ready 가 반복돼도 재시도 안 함
    return rtcHostCreate();
  }
  function rtcGuestReady() {
    if (net.role !== 'guest' || !rtcSupported() || !net.channel) return;
    rtcSendSignal('ready', {});
  }
  function rtcOnReady(p) {
    if (net.role !== 'host' || !net.channel || !rtcSupported()) return;
    var rt = net.rtc;
    var from = p && p.from ? p.from : ((net.peer && net.peer.id) || null);
    if (rt.peerId && from && rt.peerId !== from) rtcClose();
    if (from) rt.peerId = from;
    if (!rt.peerId) return;
    if (rt.pc && (rt.connected || rt.connecting)) return;
    if (rt.retryTimer) return;
    if (rt.lastError && rt.lastError.indexOf('fallback') >= 0) return;
    rtcHostCreate();
  }
  function onRtcSignal(p) {
    if (!p || typeof p.kind !== 'string') return;
    if (p.from && p.from === net.myId) return;
    if (p.to && p.to !== net.myId) return;
    net.lastPeerMsgAt = Date.now();
    if (!rtcSupported()) return;
    var rt = net.rtc;
    if (net.role === 'guest') {
      if (p.kind === 'offer') rtcGuestOnOffer(p);
      else if (p.kind === 'ice' && p.cand) {
        if (rt.pc && rt.pc.remoteDescription) { try { rt.pc.addIceCandidate(p.cand).catch(function () {}); } catch (e) {} }
        else rt.pendingRemote.push(p.cand);
      }
    } else if (net.role === 'host') {
      if (p.kind === 'answer') rtcHostOnAnswer(p);
      else if (p.kind === 'ice' && p.cand) {
        if (rt.pc && rt.pc.remoteDescription) { try { rt.pc.addIceCandidate(p.cand).catch(function () {}); } catch (e) {} }
        else rt.pendingRemote.push(p.cand);
      } else if (p.kind === 'ready') rtcOnReady(p);
    }
  }
  function netDebugState() {
    var rt = net.rtc || {};
    var ck = net.clock || {};
    return {
      version: MJ.VERSION,
      mode: rtcMode(),
      webrtcSupported: rtcSupported(),
      rtc: {
        pcState: rt.pc ? rt.pc.connectionState : null, signaling: rt.pc ? rt.pc.signalingState : null,
        pos: rt.pos ? rt.pos.readyState : null, rel: rt.rel ? rt.rel.readyState : null,
        connected: !!rt.connected, connecting: !!rt.connecting, retries: rt.retries || 0,
        lastError: rt.lastError || '', signals: net.sbRtcSignals || 0,
        sent: net.rtcSent || 0, recv: net.rtcRecv || 0,
        sentPos: net.rtcSentPos || 0, sentRel: net.rtcSentRel || 0,
        recvPos: net.rtcRecvPos || 0, recvRel: net.rtcRecvRel || 0
      },
      supabase: { sent: net.sbSent || 0 },
      rttMs: Math.round((ck.rttMs || 0) * 100) / 100,
      bestRttMs: Math.round((ck.bestRttMs || 0) * 100) / 100,
      clockOffsetMs: Math.round((ck.offset || 0) * 1000),
      clockLocked: !!ck.locked,
      clockSamples: ck.samples ? ck.samples.length : 0,
      clockPings: ck.pings || 0, clockPongs: ck.pongs || 0,
      lastPeerMsgAgoMs: net.lastPeerMsgAt ? (Date.now() - net.lastPeerMsgAt) : null,
      aiSub: !!net.aiSub,
      immSnaps: net.immSnaps || 0
    };
  }
  /* v83: 이산 기믹 전이 즉시 스냅샷 — 같은 전이 키는 0.05초 안에 중복 전송하지 않는다(폭주 방지) */
  function hostRequestImmediateSnapshot(key) {
    if (State.mode !== 'online' || net.role !== 'host' || !world || !net.channel) return false;
    var t = world.time || 0;
    if (!net.immAt) net.immAt = {};
    var last = net.immAt[key];
    if (last != null && t >= last && (t - last) < 0.05) return false;
    net.immAt[key] = t;
    net.immSnaps = (net.immSnaps || 0) + 1;
    sendPeriodicSnapshot();
    return true;
  }
  try { if (typeof Object.defineProperty === 'function') Object.defineProperty(window, '__MJ_NET_DEBUG', { get: function () { return netDebugState(); }, configurable: true }); } catch (eNd) {}
  function sendClaim(c) {
    /* v20: 클레임에 내 월드 epoch 를 실어 보낸다 — 호스트가 부활한 뒤 늦게 도착한 옛 epoch 의 'fell' 클레임이
     *  또 한 번 부활(하트 추가 소모)을 일으키지 않게 한다. */
    if (c && world && typeof c.ep !== 'number') c.ep = world.epoch || 0;
    send('claim', c);
  }
  /* v79: 2인 협동 렉 줄이기 1단계 — 스냅샷·상태 패킷 경량화 상수 */
  var STATE_META_HEARTBEAT_MS = 2000;   // 정적 메타(닉·스킨·털·성별·얼굴색) 하트비트 주기
  var BANANA_FULL_SYNC_SEC = 2.5;       // 전체 바나나 목록(b) 저주기 안전 동기화 주기
  function markBananaSynced() {
    net.bananaSent = world ? new Set(world.bananaSet) : new Set();
    net.bananaFullAcc = 0;
  }
  /* 전체 스냅샷(b 포함) — 체크포인트·스테이지 전환·부활·게임오버·리매치 시작·첫 접속 */
  function sendSnapshotNow() {
    if (!world || net.role !== 'host') return;
    send('world', MJ.makeSnapshot(world));
    markBananaSynced();
  }
  /* v79: 10Hz 주기 스냅샷 — 전체 바나나 목록 b 는 생략하고 새로 먹은 것만 bd 델타로 싣는다.
   *      2.5초마다 1회는 전체(b) 스냅샷으로 안전 동기화한다(evt: 'banana' 와 이중 보장). */
  function sendPeriodicSnapshot() {
    if (!world || net.role !== 'host') return;
    if (!net.bananaSent || net.bananaFullAcc >= BANANA_FULL_SYNC_SEC) { sendSnapshotNow(); return; }
    var bd = [];
    world.bananaSet.forEach(function (k) { if (!net.bananaSent.has(k)) bd.push(k); });
    send('world', MJ.makeSnapshot(world, { omitBananas: true, bd: bd }));
    for (var i = 0; i < bd.length; i++) net.bananaSent.add(bd[i]);
  }
  function sendStart() {
    if (!world) return;
    send('start', { hostNick: world.monkeys[0].name, guestNick: world.monkeys[1].name, at: Date.now(), seed: world.seed != null ? world.seed : net.seed, hostSkin: world.monkeys[0].skinId || 'explorer', guestSkin: world.monkeys[1].skinId || 'explorer', hostFur: MJ.normFurId(world.monkeys[0].furId), guestFur: MJ.normFurId(world.monkeys[1].furId), hostGender: world.monkeys[0].gender || 'm', guestGender: world.monkeys[1].gender || 'f', hostFaceTone: MJ.normFaceToneId(world.monkeys[0].faceTone), guestFaceTone: MJ.normFaceToneId(world.monkeys[1].faceTone) });
  }
  /* v79: 20Hz state 패킷 경량화 — 매 패킷엔 최소 숫자만 싣고, 정적 메타(n·sk·fu·gd·faceTone)는
   *      입장/재시작 후 첫 패킷 · 값이 바뀐 순간 · 2.0초 하트비트에만, 짚라인 z는 탑승 중과 해제 1회(z:0)에만,
   *      adState 는 광고 대기 중이거나 상태가 바뀐 순간에만 싣는다. 상대 onRemoteState 는 빠진 필드를 기존 값으로 유지한다. */
  function sendLocalState() {
    if (!world) return;
    var m = world.monkeys[State.localIndex];
    var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    var ls = net.ls;
    var ep = world.epoch || 0;
    var p = {
      i: State.localIndex, x: +m.x.toFixed(1), y: +m.y.toFixed(1),
      vx: Math.round(m.vx), vy: Math.round(m.vy), f: m.facing,
      g: m.onGround ? 1 : 0, h: m.hanging ? 1 : 0, sq: m.jumpSeq,
      p: m.propelling ? 1 : 0, ht: Math.round((m.holdTime || 0) * 100),
      sp: m.standingPlat,                              // v49: 서 있는 발판 id — 호스트가 원격 원숭이의 쌍둥이 기둥 낙석 트리거(점프 이륙·끝단)를 판정
      ep: ep                                           // v19: 내 월드의 epoch — 상대가 옛 epoch의 위치를 반영하지 않도록
    };
    /* 정적 메타(닉네임·스킨·털·성별·얼굴색) — 첫 패킷/값 변경/2.0초 하트비트 */
    var skId = MJ.skinById(m.skinId || State.skinId).id;   // v18: 내가 고른 스킨을 상대 화면에도 보여준다
    var fuId = MJ.normFurId(m.furId || State.furId);        // v30: 내 털 색도 상대 화면에 보여준다
    var gd = m.gender === 'f' ? 'f' : 'm';                 // v34: 스페셜 스킨 성별도 상대 화면에 보여준다
    var faceTone = MJ.normFaceToneId(m.faceTone || State.faceTone);   // v54: 내 얼굴색도 상대 화면에 보여준다(없으면 'default' 폴백)
    var metaSig = net.nick + '|' + skId + '|' + fuId + '|' + gd + '|' + faceTone;
    if (ls.epoch !== ep || metaSig !== ls.metaSig || nowMs - ls.metaAt >= STATE_META_HEARTBEAT_MS) {
      p.n = net.nick; p.sk = skId; p.fu = fuId; p.gd = gd; p.faceTone = faceTone;
      ls.metaSig = metaSig; ls.metaAt = nowMs; ls.epoch = ep;
    }
    /* 짚라인(z·zd·zs) — 탑승 중이거나 해제 직후 1회(z:0)에만 */
    if (m.zip) {
      p.z = m.zip.id + 1; p.zd = Math.round(m.zip.dist); p.zs = Math.round(m.zip.speed);   // v40: 짚라인 탑승(0=미탑승, id+1)
      ls.zipOn = true;
    } else if (ls.zipOn) {
      p.z = 0; p.zd = 0; p.zs = 0;
      ls.zipOn = false;
    }
    /* adState(v53 경량 광고 대기 신호) — 대기 중이거나 직전 상태에서 바뀐 순간에만 */
    var adWant = net.adLocal.want, adWatch = !!net.adLocal.adWatching, adReady = !!net.adLocal.ready;
    var adSig = (adWant || '') + '|' + (adWatch ? 1 : 0) + '|' + (adReady ? 1 : 0);
    if (adWant || adWatch || adReady || adSig !== ls.adSig) {
      p.adState = { want: adWant, adWatching: adWatch, ready: adReady, ts: net.adLocal.ts || Date.now() };
      ls.adSig = adSig;
    }
    send('state', p);
  }

  /* v79: state 패킷 경량화·바나나 델타 동기화 상태 초기화(새 연결마다 첫 패킷은 메타·adState 를 다시 싣는다) */
  function resetNetWireState() {
    net.ls = { epoch: -1, metaAt: -1e9, metaSig: '', zipOn: false, adSig: '' };
    net.bananaSent = null; net.bananaFullAcc = 0;
    net.immAt = {};   // v83: 이산 전이 즉시 스냅샷 스로틀 맵 초기화
  }

  function leaveNet(silent) {
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    if (net.joinTimer) { clearTimeout(net.joinTimer); net.joinTimer = null; }
    try { rtcClose(); } catch (eV83R) {}
    try { clockResetState(true); } catch (eV83C) {}
    if (net.channel) {
      var ch = net.channel;
      net.channel = null;
      try { ch.untrack(); } catch (e) {}
      try { ch.unsubscribe(); } catch (e) {}
    }
    net.role = null; net.code = null; net.peer = null; net.started = false; net.connected = false; net.remote = null;
    net.auto = false;
    net.rematch = { my: false, their: false };
    net.sendAcc = 0; net.snapAcc = 0;
    resetNetWireState();
    net.adLocal = { want: null, adWatching: false, ready: false, ts: 0 };
    net.adRemote = { want: null, adWatching: false, ready: false, ts: 0 };
    net.adRemoteAt = 0; net.adSendAcc = 0; net.adUiAcc = 0; net.lastPeerMsgAt = 0;
    net.aiSub = false; net.aiSubIdx = -1; net.aiSubAt = 0; net.pendingInterstitial = false;
    updatePeerBadgeUI();
  }

  function bindChannel(ch) {
    ch.on('broadcast', { event: 'state' }, function (msg) { onRemoteState(msg.payload || {}); });
    ch.on('broadcast', { event: 'world' }, function (msg) { onWorldSnapshot(msg.payload || {}); });
    ch.on('broadcast', { event: 'evt' }, function (msg) { onRemoteEvent(msg.payload || {}); });
    ch.on('broadcast', { event: 'claim' }, function (msg) { onClaim(msg.payload || {}); });
    ch.on('broadcast', { event: 'start' }, function (msg) { onStart(msg.payload || {}); });
    ch.on('broadcast', { event: 'ad' }, function (msg) { onRemoteAdState(msg.payload || {}); });   // v53: 광고·다시하기/부활 동시 대기 신호
    ch.on('broadcast', { event: 'hello' }, function (msg) { onHello(msg.payload || {}); });
    ch.on('broadcast', { event: 'rtc' }, function (msg) { onRtcSignal(msg.payload || {}); });   // v83: WebRTC 시그널링(v82 클라이언트는 무시)
    ch.on('broadcast', { event: 'ping' }, function (msg) { onClockPing(msg.payload || {}); });   // v83: RTT 시계 동기(폴백 경로)
    ch.on('broadcast', { event: 'pong' }, function (msg) { onClockPong(msg.payload || {}); });
    ch.on('presence', { event: 'sync' }, function () { onPresence(); });
  }

  function createRoom() {
    var nick = getNick(true, 'create');
    if (!nick) return;
    if (!ensureSupabase()) return;
    Audio.init(); Audio.click();
    leaveNet(); leaveMM();
    var code = genCode();
    net.role = 'host'; net.code = code; net.nick = nick; net.peer = null; net.started = false; net.remote = null; net.auto = false;
    net.seed = ((Math.random() * 0xFFFFFFFF) >>> 0);   // v17: 이 방의 무한 맵 시드 (게스트와 공유)
    openRoomChannel('host', code, net.seed);
    showWaiting(code);
  }

  /* v19: 방 채널 입장 공통 처리 (수동 방 만들기/참여 · 자동매칭 모두 사용) */
  function openRoomChannel(role, code, seed) {
    var ch = sb().channel('mj-room-' + code, { config: { broadcast: { self: false, ack: false }, presence: { key: net.myId } } });
    net.channel = ch;
    bindChannel(ch);
    ch.subscribe(function (status) {
      if (net.channel !== ch) return;
      if (status === 'SUBSCRIBED') {
        net.connected = true;
        if (role === 'host') {
          try { ch.track({ id: net.myId, nick: net.nick, role: 'host', at: Date.now(), seed: seed != null ? seed : net.seed, skin: MJ.skinById(State.skinId).id, fur: MJ.normFurId(State.furId), gd: MJ.onlineGenderFor(State.spGender, 0), faceTone: MJ.normFaceToneId(State.faceTone) }); } catch (e) {}
        } else {
          try { ch.track({ id: net.myId, nick: net.nick, role: 'guest', at: Date.now(), skin: MJ.skinById(State.skinId).id, fur: MJ.normFurId(State.furId), gd: MJ.onlineGenderFor(State.spGender, 1), faceTone: MJ.normFaceToneId(State.faceTone) }); } catch (e) {}
          send('hello', { id: net.myId, nick: net.nick, skin: MJ.skinById(State.skinId).id, fur: MJ.normFurId(State.furId), gd: MJ.onlineGenderFor(State.spGender, 1), faceTone: MJ.normFaceToneId(State.faceTone) });
        }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        if (net.auto && mm.active) { mmAbortToSearch(); return; }
        if (State.screen === 'waiting') {
          elWaiting.classList.add('hidden'); elLobby.classList.remove('hidden'); State.screen = 'lobby';
          Audio.setTrack('lobby');   // v70: 대기 화면에서 로비로 복귀
          lobbyMsg(role === 'host' ? '방 연결에 실패했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.' : '방 연결에 실패했어요. 코드와 인터넷 연결을 확인해 주세요.');
        }
      }
    });
    return ch;
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  function showWaiting(code, opts) {
    opts = opts || {};
    elRoomCode.textContent = code;
    elInviteLink.value = location.origin + location.pathname + '?room=' + code;
    if (elWaitTitle) elWaitTitle.innerHTML = v62Fix(opts.match ? '⚡ 상대를 찾았어요!' : '친구를 기다리는 중…');
    if (elWaitSub) elWaitSub.innerHTML = opts.match
      ? (opts.nick ? '<b>' + escHtml(opts.nick) + '</b> 님과 연결 중…<br>곧 게임이 시작돼요!' : '상대와 연결 중…<br>곧 게임이 시작돼요!')
      : '방 코드를 알려주거나, 아래 초대 링크를 복사해 보내세요.<br>친구가 들어오면 바로 게임이 시작돼요!';
    if (elBtnCancelWait) elBtnCancelWait.textContent = opts.match ? '매칭 취소' : '취소';
    elLobby.classList.add('hidden');
    if (elMatchmaking) elMatchmaking.classList.add('hidden');
    elWaiting.classList.remove('hidden');
    State.screen = 'waiting';
  }

  function joinRoom(codeRaw) {
    var nick = getNick(true, 'join');
    if (!nick) return;
    var code = ((codeRaw || '').trim() || elJoinCode.value || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) { lobbyMsg('방 코드 4자리를 입력해 주세요.'); return; }
    if (!ensureSupabase()) return;
    Audio.init(); Audio.click();
    leaveNet();
    joinRoomFlow(code, { auto: false });
  }

  function joinRoomFlow(code, opts) {
    opts = opts || {};
    var auto = !!opts.auto;
    var nick = auto ? (net.nick || getNick(true)) : getNick(true, 'join');
    if (!nick) return;
    if (auto && !ensureSupabase()) return;
    if (!auto) leaveNet();
    net.role = 'guest'; net.code = code; net.nick = nick; net.peer = null; net.started = false; net.remote = null; net.auto = auto;
    openRoomChannel('guest', code, null);
    if (!auto) lobbyMsg('방 ' + code + '에 연결하는 중…');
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
    if (auto) {
      net.joinTimer = setTimeout(function () {
        net.joinTimer = null;
        if (net.auto && mm.active && net.role === 'guest' && !net.started) mmAbortToSearch();
      }, 5500);
    }
  }

  /* ======================================================================
   *  v19: 자동매칭 (빠른 매칭) — Supabase Realtime Presence 대기열
   *   - 전역 대기열 채널(mj-matchmaking-v1)에 참가자가 자기 상태를 presence 로 올린다.
   *     kind:'search'  → 상대를 찾는 중
   *     kind:'host'    → 상대를 지목해 방을 열었다 (code, target)
   *     kind:'joining' → 호스트 방으로 들어가는 중 (code, target)
   *   - 검색 중인 참가자 중 id 가 가장 작은 사람이 호스트가 되어 다음 사람을 지목한다(결정적 → 둘 다 호스트가 되는 경쟁 없음).
   *   - 호스트는 방 채널을 먼저 열고, 대기열 채널에 invite 브로드캐스트 + presence(kind:'host', target) 로 알린다.
   *   - 지목된 참가자는 방 코드로 입장(hello) → 기존 방 채널의 onHello/onPresence 가 게임을 시작한다.
   *   - 게임이 시작되면 양쪽 모두 대기열 채널을 떠난다(leaveMM).
   * ==================================================================== */
  var MM_CHANNEL = 'mj-matchmaking-v1';
  var mm = {
    channel: null, active: false, phase: 'idle',   // idle | searching | hosting | joining
    code: null, targetId: null, phaseAt: 0, lastSeenTarget: 0,
    inviteTimer: null, watchTimer: null
  };

  function mmPayload(kind, extra) {
    var p = { id: net.myId, nick: net.nick, skin: MJ.skinById(State.skinId).id, fur: MJ.normFurId(State.furId), gd: MJ.onlineGenderFor(State.spGender, 0), faceTone: MJ.normFaceToneId(State.faceTone), kind: kind || 'search', at: Date.now() };
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  function leaveMM() {
    if (mm.inviteTimer) { clearInterval(mm.inviteTimer); mm.inviteTimer = null; }
    if (mm.watchTimer) { clearInterval(mm.watchTimer); mm.watchTimer = null; }
    if (mm.channel) {
      var ch = mm.channel; mm.channel = null;
      try { ch.untrack(); } catch (e) {}
      try { ch.unsubscribe(); } catch (e) {}
    }
    mm.active = false; mm.phase = 'idle'; mm.code = null; mm.targetId = null; mm.lastSeenTarget = 0;
  }
  function showMatchmaking(msg) {
    elLobby.classList.add('hidden');
    elWaiting.classList.add('hidden');
    elResult.classList.add('hidden');
    if (elGameOver) elGameOver.classList.add('hidden');
    if (elMatchmaking) elMatchmaking.classList.remove('hidden');
    if (elMmMsg && msg != null) elMmMsg.textContent = msg;
    State.screen = 'matchmaking';
  }
  function startQuickMatch() {
    var nick = getNick(true, 'quick');
    if (!nick) return;
    if (!ensureSupabase()) return;
    Audio.init(); Audio.click();
    leaveNet();
    leaveMM();
    net.nick = nick;
    mm.active = true; mm.phase = 'searching'; mm.code = null; mm.targetId = null; mm.phaseAt = Date.now(); mm.lastSeenTarget = 0;
    mm.channel = sb().channel(MM_CHANNEL, { config: { broadcast: { self: false, ack: false }, presence: { key: net.myId } } });
    mm.channel.on('presence', { event: 'sync' }, function () { onMMPresence(); });
    mm.channel.on('broadcast', { event: 'invite' }, function (msg) { onMMInvite(msg.payload || {}); });
    mm.channel.subscribe(function (status) {
      if (!mm.channel) return;
      if (status === 'SUBSCRIBED') {
        if (!mm.active) return;
        try { mm.channel.track(mmPayload('search')); } catch (e) {}
        onMMPresence();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        if (mm.active && mm.phase === 'searching' && State.screen === 'matchmaking') {
          leaveMM(); goHome();
          lobbyMsg('자동매칭 연결에 실패했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.');
        }
      }
    });
    if (mm.watchTimer) clearInterval(mm.watchTimer);
    mm.watchTimer = setInterval(mmWatch, 400);
    showMatchmaking('상대를 찾는 중…');
  }
  function mmOthers() {
    var out = [];
    if (!mm.channel) return out;
    try {
      var st = mm.channel.presenceState();
      for (var k in st) for (var j = 0; j < st[k].length; j++) { var p = st[k][j]; if (p && p.id !== net.myId) out.push(p); }
    } catch (e) {}
    return out;
  }
  function onMMPresence() {
    if (!mm.channel || !mm.active) return;
    var others = mmOthers();
    if (mm.phase === 'searching') {
      // 1) 누군가 나를 지목해 방을 열었으면 바로 입장
      for (var i = 0; i < others.length; i++) {
        var p = others[i];
        if (p.kind === 'host' && p.target === net.myId && p.code) { mmJoinHost(p.code, p.id, p.nick); return; }
      }
      // 2) 검색 중인 사람들 중 id 가 가장 작은 내가 다음 사람을 지목해 호스트가 된다
      var pool = [];
      for (var j = 0; j < others.length; j++) if (others[j].kind === 'search') pool.push(others[j]);
      pool.push({ id: net.myId, nick: net.nick });
      pool.sort(function (a, b) { return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0); });
      if (pool.length >= 2 && pool[0].id === net.myId) {
        mmBecomeHost(pool[1].id, pool[1].nick);
      }
    } else if (mm.phase === 'hosting' && mm.targetId) {
      for (var k = 0; k < others.length; k++) if (others[k].id === mm.targetId) { mm.lastSeenTarget = Date.now(); break; }
    }
  }
  function mmBecomeHost(targetId, targetNick) {
    if (!mm.channel || !mm.active || mm.phase !== 'searching') return;
    mm.phase = 'hosting'; mm.phaseAt = Date.now(); mm.targetId = targetId; mm.lastSeenTarget = Date.now();
    mm.code = genCode();
    net.role = 'host'; net.code = mm.code; net.peer = null; net.started = false; net.remote = null; net.auto = true;
    if (!net.nick) net.nick = getNick(false);
    net.seed = ((Math.random() * 0xFFFFFFFF) >>> 0);
    openRoomChannel('host', mm.code, net.seed);
    try { mm.channel.track(mmPayload('host', { code: mm.code, target: targetId })); } catch (e) {}
    var nick = net.nick, skin = MJ.skinById(State.skinId).id;
    var hostFurSel = MJ.normFurId(State.furId);
    var hostGdSel = MJ.onlineGenderFor(State.spGender, 0);
    function invite() {
      if (!mm.channel || !mm.active || mm.phase !== 'hosting') return;
      try {
        mm.channel.send({ type: 'broadcast', event: 'invite', payload: { code: mm.code, hostId: net.myId, target: targetId, hostNick: nick, hostSkin: skin, hostFur: hostFurSel, hostGender: hostGdSel, seed: net.seed } });
      } catch (e) {}
    }
    invite();
    if (mm.inviteTimer) clearInterval(mm.inviteTimer);
    mm.inviteTimer = setInterval(invite, 550);
    showWaiting(mm.code, { match: true, nick: targetNick });
  }
  function mmJoinHost(code, hostId, hostNick) {
    if (!mm.active || mm.phase !== 'searching') return;
    mm.phase = 'joining'; mm.phaseAt = Date.now(); mm.code = code; mm.targetId = hostId;
    try { if (mm.channel) mm.channel.track(mmPayload('joining', { code: code, target: hostId })); } catch (e) {}
    showWaiting(code, { match: true, nick: hostNick });
    joinRoomFlow(code, { auto: true });
  }
  function onMMInvite(p) {
    if (!mm.channel || !mm.active || mm.phase !== 'searching') return;
    if (!p || p.target !== net.myId || !p.code) return;
    mmJoinHost(p.code, p.hostId, p.hostNick);
  }
  function mmWatch() {
    if (!mm.active) return;
    if (mm.phase === 'searching') { onMMPresence(); return; }
    if (net.started || State.screen === 'game') { leaveMM(); return; }
    var now = Date.now();
    // 호스트: 지목한 상대가 대기열에서 사라졌으면(탭을 닫음) 바로 다시 검색
    if (mm.phase === 'hosting' && mm.targetId && now - mm.lastSeenTarget > 2600 && now - mm.phaseAt > 900) { mmAbortToSearch(); return; }
    // 호스트·게스트 모두: 연결이 오래 걸리면 처음부터 다시
    if (now - mm.phaseAt > 6500) { mmAbortToSearch(); return; }
  }
  function mmAbortToSearch() {
    if (!mm.active || !mm.channel) return;
    if (net.channel && !net.started) {
      try { rtcClose(); } catch (eV83M) {}
      var ch = net.channel; net.channel = null;
      try { ch.untrack(); } catch (e) {}
      try { ch.unsubscribe(); } catch (e) {}
    }
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    if (net.joinTimer) { clearTimeout(net.joinTimer); net.joinTimer = null; }
    if (mm.inviteTimer) { clearInterval(mm.inviteTimer); mm.inviteTimer = null; }
    net.role = null; net.code = null; net.peer = null; net.started = false; net.connected = false; net.remote = null; net.auto = false;
    net.rematch = { my: false, their: false };
    mm.phase = 'searching'; mm.code = null; mm.targetId = null; mm.phaseAt = Date.now(); mm.lastSeenTarget = 0;
    try { mm.channel.track(mmPayload('search')); } catch (e) {}
    showMatchmaking('상대를 찾는 중…');
    onMMPresence();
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
      if (net.aiSub) exitAiSubstitute('presence');   // v53: 재연결 → AI 대타 즉시 해제
      if (net.role === 'host') {
        if (!net.started) startOnlineMatch();
        else if (State.screen === 'game' && prevId !== net.peer.id) { sendStart(); sendSnapshotNow(); rtcEnsureStart(); }
      } else if (net.role === 'guest') {
        if (!net.started || net.aiSub || State.mode === 'online') send('hello', { id: net.myId, nick: net.nick, skin: MJ.skinById(State.skinId).id, fur: MJ.normFurId(State.furId), gd: MJ.onlineGenderFor(State.spGender, 1), faceTone: MJ.normFaceToneId(State.faceTone) });
      }
    } else if (net.peer) {
      net.peer = null;
      try { rtcClose(); } catch (eV83RtcLeft) {}   // v83: 상대 퇴장 → P2P 연결·타이머 정리(다음 입장 시 새 offer)
      /* v53: 상대가 방을 떠남 → 온라인 게임 중이면 즉시 AI 대타로 전환 + 배리어 연결 끊김 안내 */
      if (State.mode === 'online' && world && (State.screen === 'game' || State.screen === 'gameover' || State.screen === 'result')) {
        enterAiSubstitute('left');
        updateCoopAdBarrierUI();
      }
    }
  }

  function startOnlineMatch() {
    if (net.role !== 'host' || net.started) return;
    net.started = true;
    var guestNick = (net.peer && net.peer.nick) || '친구';
    var guestSkin = MJ.skinById((net.peer && net.peer.skin) || 'explorer').id;
    var guestFur = MJ.normFurId(net.peer && net.peer.fur);   // v30: 상대 털 색(미지·구버전 undefined → 'auto')
    var guestGd = (net.peer && net.peer.gd === 'm') ? 'm' : 'f';   // v34: 게스트 성별(구버전 undefined → 'f')
    var hostGd = MJ.onlineGenderFor(State.spGender, 0);
    var guestFace = MJ.normFaceToneId(net.peer && net.peer.faceTone);   // v54: 게스트 얼굴색(구버전 undefined → 'default')
    State.mode = 'online'; State.localIndex = 0;
    // v18: 호스트 스킨은 내가 고른 스킨, 게스트 스킨은 hello/presence로 받은 상대 스킨 · v30: 털 색도 함께 · v34: 성별 · v54: 얼굴색
    world = MJ.createWorld({ mode: 'host', localIndex: 0, name0: net.nick, name1: guestNick, seed: net.seed, skin0: State.skinId, skin1: guestSkin, fur0: State.furId, fur1: guestFur, g0: hostGd, g1: guestGd, face0: State.faceTone, face1: guestFace });
    net.remote = null;
    leaveMM();   // v19: 자동매칭 대기열 채널 정리 (방 채널은 유지)
    enterGame();
    sendStart();
    sendSnapshotNow();
    rtcEnsureStart();   // v83: 호스트가 WebRTC offer 개시(실패해도 Supabase 경로 유지)
    toast('🎮 ' + guestNick + ' 님이 입장했어요! 함께 출발!', 'gold', 2400);
  }

  function onHello(p) {
    if (net.role !== 'host') return;
    if (p && p.id && (!net.peer || net.peer.id !== p.id)) {
      net.peer = { id: p.id, nick: p.nick || (net.peer && net.peer.nick) || '친구', role: 'guest', seed: p.seed, skin: MJ.skinById(p.skin || (net.peer && net.peer.skin) || 'explorer').id, fur: MJ.normFurId(p.fur != null ? p.fur : (net.peer && net.peer.fur)), gd: (p.gd === 'm' || p.gd === 'f') ? p.gd : ((net.peer && net.peer.gd) || 'f'), faceTone: MJ.normFaceToneId(p.faceTone != null ? p.faceTone : (net.peer && net.peer.faceTone)) };
    } else if (p && net.peer && p.skin) {
      net.peer.skin = MJ.skinById(p.skin).id;
      if (p.fur != null) net.peer.fur = MJ.normFurId(p.fur);
      if (p.gd === 'm' || p.gd === 'f') net.peer.gd = p.gd;
      if (p.faceTone != null) net.peer.faceTone = MJ.normFaceToneId(p.faceTone);
    }
    if (p && p.skin && world) world.monkeys[1].skinId = MJ.skinById(p.skin).id;   // v18: 게스트 스킨 동기화
    if (p && p.fur != null && world) world.monkeys[1].furId = MJ.normFurId(p.fur);   // v30: 게스트 털 색 동기화
    if (p && (p.gd === 'm' || p.gd === 'f') && world) world.monkeys[1].gender = p.gd;   // v34: 게스트 성별 동기화
    if (p && p.faceTone != null && world) world.monkeys[1].faceTone = MJ.normFaceToneId(p.faceTone);   // v54: 게스트 얼굴색 동기화
    if (!net.started) { startOnlineMatch(); return; }
    if (p && p.nick && world) {
      world.monkeys[1].name = p.nick;
    }
    sendStart();
    sendSnapshotNow();
    rtcEnsureStart();   // v83: 재접속·재입장 게스트와 P2P 재연결 시도
  }

  function onStart(p) {
    if (net.role !== 'guest') return;
    if (State.screen === 'game') return;
    if (net.findTimer) { clearTimeout(net.findTimer); net.findTimer = null; }
    if (net.joinTimer) { clearTimeout(net.joinTimer); net.joinTimer = null; }
    net.started = true;
    var hostNick = p.hostNick || (net.peer && net.peer.nick) || '호스트';
    var guestNick = net.nick || p.guestNick || '게스트';
    State.mode = 'online'; State.localIndex = 1;
    var seedIn = (typeof p.seed === 'number' && isFinite(p.seed)) ? (p.seed >>> 0) : ((net.peer && typeof net.peer.seed === 'number') ? (net.peer.seed >>> 0) : 0);
    // v18: 호스트 스킨은 start 메시지(또는 presence)에서, 내 스킨은 내가 고른 스킨 · v30: 털 색도 함께
    var hostSkin = MJ.skinById(p.hostSkin || (net.peer && net.peer.skin) || 'explorer').id;
    var hostFur = MJ.normFurId(p.hostFur != null ? p.hostFur : (net.peer && net.peer.fur));
    var hostGd = (p.hostGender === 'm' || p.hostGender === 'f') ? p.hostGender : ((net.peer && (net.peer.gd === 'm' || net.peer.gd === 'f')) ? net.peer.gd : 'm');
    var myGd = MJ.onlineGenderFor(State.spGender, 1);
    var hostFace = MJ.normFaceToneId(p.hostFaceTone != null ? p.hostFaceTone : (net.peer && net.peer.faceTone));   // v54: 호스트 얼굴색(구버전 → 'default')
    world = MJ.createWorld({ mode: 'guest', localIndex: 1, name0: hostNick, name1: guestNick, seed: seedIn, skin0: hostSkin, skin1: State.skinId, fur0: hostFur, fur1: State.furId, g0: hostGd, g1: myGd, face0: hostFace, face1: State.faceTone });
    net.remote = null;
    leaveMM();   // v19: 자동매칭 대기열 채널 정리 (방 채널은 유지)
    lobbyMsg('');
    enterGame();
    /* v83: 게스트 RTT 시계 초기화·버스트 ping 시작 + WebRTC ready 신호 */
    clockResetState(false);
    clockApplyToWorld();
    clockBurst(CLOCK_BURST_N);
    rtcGuestReady();
    toast('🎮 ' + hostNick + ' 님의 방에 입장! 함께 출발!', 'gold', 2400);
  }

  function onRemoteState(p) {
    if (!world || State.mode !== 'online') return;
    if (p.i === State.localIndex) return;
    net.lastPeerMsgAt = Date.now();
    if (p.adState) storeRemoteAdState(p.adState);
    /* v53: AI 대타 중에 상대가 다시 말을 걸어오면 즉시 재연결 해제 */
    if (net.aiSub) exitAiSubstitute('state');
    /* v19: 상대가 보낸 위치가 지금 내 월드와 다른 epoch(부활·재시작 직전)의 것이면 무시한다 —
     *  재시작 직후 옛 위치로 끌려가는(공중에 뜨는) 현상을 막는다. */
    if (typeof p.ep === 'number' && p.ep !== world.epoch) return;
    var _nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (!net.remote) net.remote = { x: p.x, y: p.y, tx: p.x, ty: p.y, has: false, facing: 1, onGround: 0, hanging: 0, jumpSeq: 0, propelling: false, holdTime: 0, zip: null, standingPlat: -1, tvx: 0, tvy: 0, pktAt: _nowMs };
    var r = net.remote;
    var prevOg = r.onGround, prevSp = r.standingPlat;   // v80: 게스트가 돌다리에 '새로' 착지했는지 판정용
    if (typeof p.x !== 'number' || typeof p.y !== 'number') return;
    if (!r.has || Math.abs(p.x - r.tx) > 420 || Math.abs(p.y - r.ty) > 420) { r.x = p.x; r.y = p.y; }
    r.tx = p.x; r.ty = p.y; r.has = true;
    /* v79: 속도 기반 짧은 예측용 — 서버가 보낸 vx·vy(합리 범위 [-900,900] 클램프)와 수신 시각 */
    if (typeof p.vx === 'number' && isFinite(p.vx)) r.tvx = clamp(p.vx, -900, 900);
    if (typeof p.vy === 'number' && isFinite(p.vy)) r.tvy = clamp(p.vy, -900, 900);
    r.pktAt = _nowMs;
    r.facing = p.f || 1; r.onGround = p.g ? 1 : 0; r.hanging = p.h ? 1 : 0; r.jumpSeq = p.sq || 0;
    r.standingPlat = (typeof p.sp === 'number') ? p.sp : -1;   // v49: 원격 원숭이가 서 있는 발판 id(낙석 트리거용)
    /* v80: 호스트 폴백 — 게스트가 홀로 돌다리(사라지는 발판)에 새로 착지하면 claim 패킷이 사라져도
     *      호스트 권위 월드에서 카운트다운을 시작하고 즉시 스냅샷을 보낸다. (서 있는 동안은 재발동 안 함) */
    if (net.role === 'host' && r.onGround && r.standingPlat >= 0 && (!prevOg || prevSp !== r.standingPlat)) {
      var fpl = MJ.platById ? MJ.platById(world.level, r.standingPlat) : null;
      if (fpl && fpl.type === 'crumble' && fpl.crumble && fpl.crumble.s !== 'gone') hostTouchCrumbleFromGuest(fpl, 1);
    }
    // 상대 홀드(추진) 상태 — 턴 판정·"어이!" 동기화
    r.propelling = !!p.p;
    r.holdTime = (p.ht || 0) / 100;
    var rm = world.monkeys[1 - State.localIndex];
    rm.propelling = r.propelling;
    rm.holdTime = r.holdTime;
    // v18: 상대 스킨 동기화 (상대 화면에도 내가 고른 스킨이 보인다)
    if (p.sk && MJ.skinById(p.sk).id === p.sk) rm.skinId = p.sk;
    if (p.fu != null) rm.furId = MJ.normFurId(p.fu);   // v30: 상대 털 색 동기화
    if (p.gd === 'm' || p.gd === 'f') { rm.gender = p.gd; State.remoteGender = p.gd; }   // v34: 상대 성별 동기화
    if (p.faceTone != null) rm.faceTone = MJ.normFaceToneId(p.faceTone);   // v54: 상대 얼굴색 동기화(없으면 그대로)
    if (p.n && net.role === 'host' && p.n !== world.monkeys[1].name) { world.monkeys[1].name = p.n; }
    if (p.n && net.role === 'guest' && p.n !== world.monkeys[0].name) { world.monkeys[0].name = p.n; }
    // v40: 상대 짚라인 탑승 상태(호스트 권위 아님 — 상대 본인 위치 동기화용)
    // v79: z 가 빠진 경량 패킷(미탑승 구간)에서는 기존 r.zip 을 그대로 유지한다(z:0 이 오면 해제)
    if (typeof p.z === 'number') r.zip = p.z ? { id: p.z - 1, dist: p.zd || 0, speed: p.zs || 0 } : null;
    r.lastSeen = _nowMs;
  }

  /* ══════════════════════════════════════════════════════════════════════
   *  v80: 원격 원숭이 '땅박힘' 수정 — 예측·보간이 고체 발판(땅·기둥) 속으로 파고들지 않게 보정
   *   · v79 의 속도 예측(최대 90ms)이 고속 낙하 중 발판 윗면을 50~90px 뚫고 들어갔다가
   *     다음 패킷이 오면 위로 튀어나오는 현상이 있었다(영상 14.4s·33.3s).
   *   · 아래 방향 Y 예측은 45ms 로 제한하고, 예측 목표와 보간 결과 모두에서
   *     윗면(바닥) 클램프 + 고체 옆벽 밀어내기를 적용한다.
   *   · 매달림(hanging) · 물(inWater) · 짚라인(zip) · 투석기(inCatapult/catFly) 중에는 건드리지 않는다.
   * ════════════════════════════════════════════════════════════════════ */
  var REMOTE_PRED_Y_MAX = 0.045;   // v80: 아래로 떨어지는 원격 원숭이의 Y 예측 상한(초)
  function remotePlatBlocks(p) {
    if (!p) return false;
    if (MJ.crGone && MJ.crGone(p)) return false;          // crumble gone · beat off · 꺼진 색 게이트
    if (p.type === 'seesaw' || p.type === 'ramp') return false;   // 일방통행 경사면
    if (MJ.isRaftPlat && MJ.isRaftPlat(p)) return false;  // 일방통행 뗏목
    return true;
  }
  function remotePlatTop(p, x) {
    if (p.type === 'seesaw' && p.seesaw && MJ.seesawSurfaceY) return MJ.seesawSurfaceY(p, x);
    if (p.type === 'ramp' && p.ramp && MJ.rampSurfaceY) return MJ.rampSurfaceY(p, x);
    return p.y;
  }
  /* 예측 목표(ex, ey)의 Y 클램프 — 고체 발판 윗면을 넘지 않게 */
  function remoteClampPredictY(world, rm, r, ex, ey) {
    var lv = world && world.level, plats = lv && lv.platforms;
    if (!plats) return ey;
    var hw = rm.halfW, hh = rm.halfH;
    /* 1) 지면에 서 있다고 보고되면 아래쪽 오버슈트 금지 */
    if (r.onGround && r.standingPlat >= 0) {
      var sp = MJ.platById ? MJ.platById(lv, r.standingPlat) : null;
      if (sp && !(MJ.crGone && MJ.crGone(sp)) && ex + hw > sp.x - 2 && ex - hw < sp.x + sp.w + 2) {
        var topS = remotePlatTop(sp, ex);
        if (ey > topS - hh) ey = topS - hh;
      }
    }
    /* 2) 공중 하강 중: 직전/현재 발높이가 윗면 근처였고 예측 발이 윗면을 넘으면 윗면에 클램프 */
    if (!r.onGround && (r.tvy || 0) > 0 && !r.hanging && !r.zip) {
      var feetPrev = Math.min(r.ty, r.y) + hh;
      for (var i = 0; i < plats.length; i++) {
        var p = plats[i];
        if (!remotePlatBlocks(p)) continue;
        if (ex + hw <= p.x + 0.5 || ex - hw >= p.x + p.w - 0.5) continue;
        var topP = remotePlatTop(p, ex);
        if (feetPrev <= topP + 8 && ey + hh > topP) ey = topP - hh;
      }
    }
    return ey;
  }
  /* 보간 결과(rm) 안전 클램프 — 바닥 가드 + 고체 옆벽 가드 */
  function remoteClampSolidBody(world, rm, r) {
    if (!world || !rm || !r) return;
    if (r.hanging || r.zip || r.inWater || rm.inWater || rm.inCatapult != null || (rm.catFly || 0) > 0) return;
    var lv = world.level, plats = lv && lv.platforms;
    if (!plats) return;
    var hw = rm.halfW, hh = rm.halfH;
    /* 1) 바닥 가드: 서 있다고 보고된 고체 발판 윗면 아래로 내려가지 않게 (시소·그네 제외) */
    if (r.onGround && r.standingPlat >= 0) {
      var sp = MJ.platById ? MJ.platById(lv, r.standingPlat) : null;
      if (sp && !(MJ.crGone && MJ.crGone(sp)) && sp.type !== 'seesaw' && !sp.pend) {
        if (rm.x + hw > sp.x && rm.x - hw < sp.x + sp.w) {
          var topS = remotePlatTop(sp, rm.x);
          if (rm.y > topS - hh) rm.y = topS - hh;
        }
      }
    }
    /* 2) 고체 옆벽 가드 (resolveMonkeyWalls 와 같은 규칙 — kinematic 이라 엔진 보정을 건너뛰던 원격 몸에 적용) */
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (!remotePlatBlocks(p)) continue;
      var eh = MJ.platEffH ? MJ.platEffH(p) : (p.h || 0);
      if (!(rm.x + hw > p.x + 0.5 && rm.x - hw < p.x + p.w - 0.5 && rm.y + hh > p.y + 1.5 && rm.y - hh < p.y + eh)) continue;
      var penTop = (rm.y + hh) - p.y;
      /* 위에서 살짝 파고든 경우(<=18px)이고 직전 목표 발높이가 윗면 근처면 윗면으로 올려놓는다 */
      if (penTop <= 18 && (r.ty + hh) <= p.y + 6) { rm.y = p.y - hh; continue; }
      /* 옆벽: 더 가까운 바깥쪽으로 밀어낸다 */
      var penL = (rm.x + hw) - p.x;
      var penR = (p.x + p.w) - (rm.x - hw);
      if (penL <= penR) rm.x = p.x - hw;
      else rm.x = p.x + p.w + hw;
    }
  }
  /* v80: 돌다리(사라지는 발판) 2인 동기화 — 호스트 권위 월드에서 카운트다운 시작 + 즉시 스냅샷.
   *      같은 발판이 0.12초 안에 중복으로 breakAt 을 되돌리지 않게 가드(claim 과 상태 패킷 폴백이 겹쳐도 1회). */
  function hostTouchCrumbleFromGuest(pl, idx) {
    if (!pl || pl.type !== 'crumble' || !pl.crumble || pl.crumble.s === 'gone') return false;
    if (pl.crumble.s === 'shake' && world.time - pl.crumble.shakeAt < 0.12) return false;
    MJ.touchCrumble(world, pl, world.monkeys[idx == null ? 1 : idx]);
    sendSnapshotNow();
    return true;
  }
  function applyRemote(dt) {
    var r = net.remote;
    var rm = world.monkeys[1 - State.localIndex];
    if (!r || !r.has) return;
    dt = Math.max(dt, 0.001);
    var k = 1 - Math.exp(-dt * 20);
    /* v79: 패킷 수신 경과를 최대 90ms까지만 속도로 짧게 예측(과도한 오버슈트·배 뚫기 방지).
     *      지면 정지·매달림·짚라인 중엔 예측 생략 — 기존 텔레포트 스냅·벽 보정·epoch 가드는 그대로. */
    var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    var age = clamp((nowMs - (r.pktAt || nowMs)) / 1000, 0, 0.09);
    var predict = !(r.hanging || r.zip || (r.onGround && Math.abs(r.tvx || 0) < 10 && Math.abs(r.tvy || 0) < 10));
    /* v80: 아래로 떨어지는 중(tvy>0)의 Y 예측은 45ms 로 제한 — 90ms 예측이 착지 직전 윗면을 뚫던 문제.
     *      상승·수평 예측은 기존 90ms 유지. */
    var ageY = ((r.tvy || 0) > 0) ? Math.min(age, REMOTE_PRED_Y_MAX) : age;
    var ex = r.tx + (predict ? (r.tvx || 0) * age : 0);
    var ey = r.ty + (predict ? (r.tvy || 0) * ageY : 0);
    ey = remoteClampPredictY(world, rm, r, ex, ey);   // v80: 예측 목표도 고체 윗면 안으로
    var ox = r.x, oy = r.y;
    r.x += (ex - r.x) * k;
    r.y += (ey - r.y) * k;
    rm.x = r.x; rm.y = r.y;
    rm.vx = clamp((r.x - ox) / dt, -900, 900);
    rm.vy = clamp((r.y - oy) / dt, -900, 900);
    rm.facing = r.facing || 1;
    rm.onGround = !!r.onGround;
    rm.hanging = !!r.hanging;
    rm.jumpSeq = r.jumpSeq || 0;
    rm.standingPlat = (typeof r.standingPlat === 'number') ? r.standingPlat : -1;   // v49: 쌍둥이 기둥 낙석 트리거 판정용
    rm.propelling = !!r.propelling;
    rm.holdTime = r.holdTime || 0;
    rm.respawnInvuln = 0;
    // v40: 상대가 짚라인에 매달려 있으면 케이블 위 위치로 스냅 표시
    if (r.zip) {
      var rz = MJ.ziplineById ? MJ.ziplineById(world.level, r.zip.id) : null;
      if (rz) {
        rm.zip = { id: r.zip.id, dist: r.zip.dist || 0, speed: r.zip.speed || 0 };
        rm.x = rz.x0 + rz.ux * rm.zip.dist; rm.y = rz.y0 + rz.uy * rm.zip.dist + MJ.CFG.ZIP_HANG;
        rm.onGround = false; rm.hanging = false; rm.propelling = false;
        r.x = rm.x; r.y = rm.y;
      } else { rm.zip = null; }
    } else if (rm.zip) { rm.zip = null; }
    /* v80: 보간 결과도 고체 발판(땅·기둥) 속으로 파고들지 않게 안전 보정 — 매달림·물·짚라인·투석기 제외 */
    remoteClampSolidBody(world, rm, r);
    r.x = rm.x; r.y = rm.y;   // 클램프 결과를 보간 상태와 일치시켜 다음 프레임에 스스로 싸우지 않게
    if (MJ.resolveMonkeyWalls) MJ.resolveMonkeyWalls(world, rm);   // v17: 원격 원숭이도 기둥·발판 벽 안으로 들어가지 않게
    if (MJ.resolveMonkeyWalls) MJ.resolveMonkeyWalls(world, world.monkeys[State.localIndex]);
  }

  function onWorldSnapshot(snap) {
    if (!world || State.mode !== 'online' || net.role !== 'guest') return;
    net.lastPeerMsgAt = Date.now();
    var prevEp = world.epoch, prevRun = world.runSerial || 0, prevSeed = world.seed;
    MJ.applySnapshot(world, snap);
    var runChanged = (world.runSerial || 0) !== prevRun;
    if (world.epoch !== prevEp) {
      if (net.remote) net.remote = null;   // v19: 부활·재시작 뒤 옛 위치 보간 제거
      net.lastFellSent = 0;                // v20: 부활 뒤 다음 추락은 바로 요청할 수 있게
      if (runChanged) {
        /* v19: 호스트가 새 판(새 시드)으로 다시 시작했다 — 게스트도 같은 시드로 같은 월드를 만들고
         *  화면을 게임으로 되돌린다(『rematchStart』 이벤트가 먼저 오면 이미 처리돼 있어도 안전). */
        net.rematch = { my: false, their: false };
        applyRestartUI();
        State.hpShown = null;
        State.lastTime = performance.now();
        resetTrails();
        toast('🔁 다시 도전! 둘 다 준비 완료!', 'gold', 1500);
      }
      updateCamera(0, true);
    }
    // v14: 게스트는 호스트 권위 스냅샷의 cleared를 기준으로 결과 화면을 띄운다.
    //  (게스트 로컬 시뮬레이션이 먼저 cleared를 켜 버려도 호스트 스냅샷이 도착하면 반드시 결과 화면 표시)
    if (world.cleared && State.screen === 'game' && !State.resultShown) showResult();
    if (!world.cleared && State.screen === 'result') {
      elResult.classList.add('hidden');
      State.screen = 'game'; State.resultShown = false;
      State.lastTime = performance.now();
      updateCamera(0, true);
    }
    // v15: 게스트 게임 오버 — 호스트 권위 스냅샷의 gameOver(go)를 따라 화면을 띄우고, 해제 시 되돌린다
    if (world.gameOver && State.screen === 'game' && !State.gameOverShown) {
      showGameOver(snap.gr || State.gameOverReason || 'fell');
    }
    if (!world.gameOver && State.screen === 'gameover' && !runChanged) {
      /* v53: 온라인 동시 부활 — reviveUsed 유지 + 배리어 신호 초기화 */
      var keepRev = Math.max(State.reviveUsed || 0, (net.adLocal.want === 'revive' || net.adRemote.want === 'revive') ? 1 : 0);
      var wasRevive = keepRev > 0;
      applyRestartUI();
      State.reviveUsed = keepRev;
      State.lastTime = performance.now();
      updateCamera(0, true);
      clearAdLocal();
      if (wasRevive) respawnFx({ noCostToast: true });
    }
  }

  function onClaim(p) {
    if (net.role !== 'host' || !world) return;
    net.lastPeerMsgAt = Date.now();
    if (p.kind === 'banana') {
      if (p.sg != null && p.sg !== world.stage) return;   // v11: 다른 스테이지의 바나나 주장은 무시
      var bn = MJ.bananaById ? MJ.bananaById(world, p.id) : world.bananas[p.id];
      if (bn && !bn.taken) {
        bn.taken = true;
        var _bk = world.stage + ':' + bn.id;
        if (!world.bananaSet.has(_bk)) world.bananasCollected = (world.bananasCollected || 0) + 1;
        world.bananaSet.add(_bk);
        /* v15: 게스트가 주운 바나나도 호스트 월드 생명력을 회복
         * v31: 황금 바나나면 회복 3배 + 피버 5초 + +50점 — 게스트에게도 결과를 전송 */
        var gold = MJ.isGoldenBanana ? MJ.isGoldenBanana(bn) : !!bn.golden;
        var heal = MJ.bananaHeal(world, gold ? MJ.CFG.GOLDEN_HEAL_MULT : 1);
        var bonus = gold ? MJ.triggerGoldenFever(world) : 0;
        sendEvt({ type: 'banana', id: bn.id, x: bn.x, y: bn.y, by: p.by, sg: world.stage, heal: heal, golden: gold || undefined, bonus: bonus || undefined });
        if (heal > 0) State.heartHealUntil = performance.now() + 520;
      }
    } else if (p.kind === 'rescue') {
      world.rescues += 1;
      sendSnapshotNow();
    } else if (p.kind === 'crumble') {
      /* v80: 게스트가 홀로 돌다리(사라지는 발판)에 착지 → 호스트 권위 월드에서도 흔들림 카운트다운 시작
       *      + 즉시 스냅샷(양쪽 같은 breakAt). 0.12초 안 중복은 hostTouchCrumbleFromGuest 가 가드. */
      if (p.sg != null && p.sg !== world.stage) return;
      var cpl = MJ.platById ? MJ.platById(world.level, p.id) : null;
      hostTouchCrumbleFromGuest(cpl, 1);
    } else if (p.kind === 'fell' || p.kind === 'respawnReq') {
      /* v20: 옛 epoch(부활 전) 클레임은 무시 — 부활 직후 늦게 도착해 하트를 또 깎는 것을 막는다 */
      if (typeof p.ep === 'number' && p.ep !== world.epoch) return;
      tryHostRespawn();
    } else if (p.kind === 'start') {
      if (!world.started) { world.started = true; world.startAt = world.time; sendSnapshotNow(); }
    } else if (p.kind === 'rematch') {
      /* v19: 게스트도 다시하기를 눌렀다 — 게임 오버/결과 화면일 때만 투표로 인정하고,
       *  두 사람 모두 눌렀으면 그때만 호스트가 새 시드로 다시 시작한다. */
      if (State.screen === 'gameover' || State.screen === 'result' || world.gameOver || world.cleared) {
        net.rematch.their = true;
        broadcastRematchState();
        tryStartRematch();
      }
    }
  }

  function onRemoteEvent(e) {
    if (!world) return;
    net.lastPeerMsgAt = Date.now();
    if (net.aiSub) exitAiSubstitute('evt');   // v53: 상대 이벤트가 오면 재연결 해제
    var m = world.monkeys[e.idx != null ? e.idx : (1 - State.localIndex)];
    switch (e.type) {
      case 'jump':
        // 상대 점프 → 턴·점프 카운터·홀드 상태 동기화
        if (e.idx != null) { world.lastJumper = e.idx; if (world.monkeys[e.idx]) { world.monkeys[e.idx].propelling = true; world.monkeys[e.idx].holdTime = 0; } }
        if (e.jc != null) world.jumpCount = Math.max(world.jumpCount, e.jc);
        if (net.remote && e.idx != null && e.idx !== State.localIndex) net.remote.propelling = true;
        /* v43: 상대의 점프가 물속·공중에 매달린 나를 구출 — 로컬 피구출자에 스냅 적용(온라인은 파트너가 kinematic 이라 엔진 스냅을 대신한다) */
        if (e.idx != null && e.idx !== State.localIndex && e.vx != null && MJ.rescueSnap) {
          var lmHang = world.monkeys[State.localIndex];
          if (lmHang && lmHang.hanging) MJ.rescueSnap(world, State.localIndex, e.vx);
        }
        Audio.jump(e.mult || 1);
        spawnJumpDust(m, e);
        if (m) spawnSpecialBurst(e.idx != null ? e.idx : (1 - State.localIndex), m.x, m.y - 4, 'jump');
        break;
      case 'holdEnd':
        if (e.idx != null && world.monkeys[e.idx]) { world.monkeys[e.idx].propelling = false; world.monkeys[e.idx].lastHold = e.hold || 0; }
        if (net.remote && e.idx != null && e.idx !== State.localIndex) net.remote.propelling = false;
        Audio.release();
        break;
      case 'zipEnd':
        // v40: 상대가 짚라인에서 발사됨 — 원격 원숭이의 탑승 표시 해제
        if (world.monkeys[1 - State.localIndex]) world.monkeys[1 - State.localIndex].zip = null;
        if (net.remote) net.remote.zip = null;
        Audio.zipLaunch();
        break;
      case 'zipGrab':
        Audio.zipCatch();
        break;
      case 'eoi':
        if (e.idx != null) showEoi(e.idx);
        break;
      case 'hang': Audio.hang(); break;
      case 'banana':
        if (e.by === State.localIndex) break;
        /* v79: 호스트가 주운 바나나를 10Hz 스냅샷 b 없이도 즉시 반영(짧은 고스트 창 방지) — bd 델타·2.5초 전체 동기화가 이중 보장 */
        if (e.id != null && (typeof e.sg !== 'number' || e.sg === world.stage)) {
          var _gbk = world.stage + ':' + e.id;
          if (world.bananaSet && !world.bananaSet.has(_gbk)) {
            world.bananaSet.add(_gbk);
            for (var _gbi = 0; _gbi < world.bananas.length; _gbi++) if (world.bananas[_gbi].id === e.id) { world.bananas[_gbi].taken = true; break; }
          }
        }
        if (e.golden) {
          Audio.banana();
          if (e.x != null) {
            spawnBurst(e.x, e.y, 22, '#ffe680'); spawnRing(e.x, e.y, 'rgba(255,226,110,0.95)');
            addFloatText(e.x, e.y - 20, '황금 바나나!', '#ffe066');
            addFloatText(e.x, e.y - 44, '+' + (e.bonus || 50) + '점', '#fff3b0');
          }
          toast('✨ 로프 피버! 5초간 +50점', 'gold', 1600);
        } else {
          /* v64 (#29087): 일반 바나나 획득 플로팅 텍스트 제거 — 효과음·파티클 유지 */
          Audio.banana();
          if (e.x != null) { spawnBurst(e.x, e.y, 10, '#ffe14d'); }
        }
        if (e.heal > 0) State.heartHealUntil = performance.now() + 520;
        break;
      case 'rescue':
        Audio.rescue();
        spawnBurst(m.x, m.y - 10, 24, '#ff9ad2');
        addFloatText(m.x, m.y - 64, '구출!', '#ffd84d');
        break;
      case 'crumbleShake': {
        /* v80: 호스트가 알린 돌다리 흔들림 — 게스트 로컬 발판에도 즉시 반영.
         *      이미 로컬 착지로 shake 면(방금 내가 밟은 경우) 중복 연출 없이 그대로 둔다. */
        var _rcP = MJ.platById ? MJ.platById(world.level, e.id) : null;
        if (_rcP && _rcP.type === 'crumble' && _rcP.crumble && _rcP.crumble.s !== 'gone' && _rcP.crumble.s !== 'shake') {
          _rcP.crumble.s = 'shake';
          _rcP.crumble.breakAt = world.time + (MJ.crumbleDelayFor ? MJ.crumbleDelayFor(world) : 1);
          _rcP.crumble.shakeAt = world.time;
          if (isSfxVisible(e.x, e.y, 90, 60)) {
            var _rcNow = (State.lastTime || 0) / 1000;
            if (!State.crumbleSoundAt[e.id] || _rcNow - State.crumbleSoundAt[e.id] > 0.22) {
              State.crumbleSoundAt[e.id] = _rcNow;
              Audio.crumbleShake();
            }
            spawnDust(e.x, e.y, 3, 'rgba(205,176,140,0.9)');
          }
        }
        break;
      }
      case 'crumbleBreak': {
        /* v80: 호스트가 확정한 부서짐 — 게스트도 같은 순간 부서지게. 로컬 타임라인이 먼저 부수었으면 중복 연출 생략. */
        var _rbP = MJ.platById ? MJ.platById(world.level, e.id) : null;
        if (_rbP && _rbP.type === 'crumble' && _rbP.crumble && _rbP.crumble.s !== 'gone') {
          _rbP.crumble.s = 'gone';
          _rbP.crumble.reviveAt = world.time + ((MJ.CFG && MJ.CFG.CRUMBLE_REVIVE) || 2.8);
          for (var _rbi = 0; _rbi < 2; _rbi++) {
            var _rbm = world.monkeys[_rbi];
            if (_rbm && _rbm.onGround && _rbm.standingPlat === _rbP.id) { _rbm.onGround = false; _rbm.standingPlat = -1; }
          }
          if (isSfxVisible(e.x, e.y, 90, 60)) {
            Audio.crumbleBreak();
            for (var _rbc = 0; _rbc < vfxCount(10); _rbc++) {
              spawnParticle(e.x + (Math.random() - 0.5) * (e.w || 115), e.y + 6 + Math.random() * 8, (Math.random() - 0.5) * 160, -40 - Math.random() * 120, 0.55 + Math.random() * 0.35, _rbc % 2 ? '#a5845f' : '#6f5639', 3 + Math.random() * 3, 900, 'rect');
            }
            State.camShake = Math.max(State.camShake, 4);
          }
        }
        break;
      }
      case 'crumbleRevive': {
        var _rvP = MJ.platById ? MJ.platById(world.level, e.id) : null;
        if (_rvP && _rvP.type === 'crumble' && _rvP.crumble && _rvP.crumble.s === 'gone') {
          _rvP.crumble.s = 'revive';
          if (isSfxVisible(e.x, e.y, 90, 60)) Audio.crumbleRevive();
        }
        break;
      }
      case 'checkpoint':
        // v13: 게스트도 체크포인트 도달은 조용히 기록만 (토스트·소리 없음)
        break;
      case 'respawn':
        respawnFx();
        break;
      case 'adRevive':
        /* v53: 온라인 동시 부활 — 게스트도 화면을 게임으로 되돌린다(스냅샷 경로와 중복 안전) */
        if (net.role === 'guest' && State.screen === 'gameover') {
          State.reviveUsed = Math.max(State.reviveUsed || 0, 1);
          State.gameOverShown = false; State.gameOverReason = '';
          State.scoreSubmitted = false; State.gameOverRankMsg = ''; if (elGoRank) elGoRank.textContent = '';
          State.screen = 'game'; State.resultShown = false;
          if (elGameOver) elGameOver.classList.add('hidden');
          State.hpShown = null; State.heartHealUntil = performance.now() + 520;
          State.lastTime = performance.now();
          clearAdLocal(); resetTrails(); updateCamera(0, true); updateHud();
          respawnFx({ noCostToast: true });
          toast('📺 광고 보고 함께 이어하기! ❤️ 하트 3개로 부활', 'gold', 2400);
        }
        break;
      case 'reset':
        resetTrails();
        State.stageBanner = null;
        State.squash = [0, 0]; State.wasGround = [true, true];
        updateCamera(0, true);
        toast('🔁 다시 도전!', 'gold', 1400);
        break;
      case 'stageClear':
        // v13: 호스트가 Stage N을 클리어 — 게스트에도 같은 클리어 배너
        Audio.stageClear();
        showStageBanner('STAGE ' + e.stage + ' CLEAR!', '잠시 후 Stage ' + (e.stage + 1) + ' 시작', 1.6, 'clear' + e.stage);
        spawnConfetti();
        break;
      case 'stageStart':
        // 다음 Stage 스냅샷이 곧 따라오며 world.stage가 바뀔 때 stageStart/stageSync 이벤트로 연출된다
        break;
      case 'clear':
        break;
      case 'rematchState':
        /* v19: 호스트가 알려주는 다시하기 투표 현황 v=[호스트 투표, 게스트 투표] */
        if (net.role === 'guest' && e.v) {
          if (typeof e.rs === 'number' && e.rs !== (world.runSerial || 0)) break;   // 이미 새 판으로 넘어간 뒤 늦게 온 투표 현황은 무시
          net.rematch.their = !!e.v[0];
          if (e.v[1]) net.rematch.my = true;
          updateRematchUI();
        }
        break;
      case 'rematchStart':
        /* v19: 둘 다 동의 → 호스트가 새 시드로 다시 시작. 게스트도 같은 시드로 월드를 새로 만든다 */
        if (net.role === 'guest' && world) {
          var rSeed = (typeof e.seed === 'number' && isFinite(e.seed)) ? (e.seed >>> 0) : world.seed;
          var eRs = (typeof e.rs === 'number') ? e.rs : null;
          var alreadyReset = (eRs != null && (world.runSerial || 0) >= eRs);   // 스냅샷으로 먼저 재시작된 경우
          net.rematch = { my: false, their: false };
          if (alreadyReset) { updateRematchUI(); break; }
          if (State.screen !== 'gameover' && State.screen !== 'result') break;
          net.remote = null;
          applyRestartUI();
          MJ.resetRun(world, { stage: 1, seed: rSeed });
          State.lastTime = performance.now();
          resetTrails();
          updateCamera(0, true);
          updateHud();
          toast('🔁 다시 도전! 둘 다 준비 완료!', 'gold', 1500);
        }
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
    } else trySoloRespawn();
  }

  window.addEventListener('keydown', function (e) {
    if (EXITC.open) {
      /* v71 (#30456): 나가기 확인 팝업이 떠 있으면 인게임 입력(점프·체크포인트)을 무시하고, Escape = 아니오(계속하기) */
      if (e.code === 'Escape') { e.preventDefault(); cancelExitConfirm(); }
      return;
    }
    if (e.code === 'Escape') {
      if (elSkinModal && !elSkinModal.classList.contains('hidden')) { closeSkinModal(); return; }
      if (elRankModal && !elRankModal.classList.contains('hidden')) { closeRankModal(); return; }
    }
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
      if (e.code === 'Enter' && (State.screen === 'result' || State.screen === 'gameover')) { doRetry(1); }
      return;
    }
    switch (e.code) {
      case 'Space': case 'ArrowUp': case 'KeyW':
        if (!State.keyHold) State.pressLatch = true;
        State.keyHold = true;
        e.preventDefault(); break;
      case 'KeyR': if (!e.repeat) requestCheckpointReturn(); break;
      case 'KeyM': if (!e.repeat) toggleMute(); break;
      case 'ArrowLeft': case 'KeyA':
        State.keyDir = -1;   // v28: 롤러(컨베이어) 위에서 반대 방향으로 걷기 저항(일반 발판에서는 영향 없음)
        e.preventDefault(); break;
      case 'ArrowRight': case 'KeyD':
        State.keyDir = 1;
        e.preventDefault(); break;
    }
  });
  window.addEventListener('keyup', function (e) {
    switch (e.code) {
      case 'Space': case 'ArrowUp': case 'KeyW':
        State.keyHold = false; break;
      case 'ArrowLeft': case 'KeyA': case 'ArrowRight': case 'KeyD':
        State.keyDir = 0; break;
    }
  });
  window.addEventListener('blur', function () {
    State.keyHold = false; State.keyDir = 0; releaseAllPointers();
  });

  // v7: 게임 화면(캔버스) 아무 곳이나 누르면 즉시 점프, 누르고 있으면 홀드 추진.
  //     (상단 소리/나가기/? 아이콘은 #hud의 pointer-events:auto 버튼이라 캔버스로 내려오지 않는다)
  canvas.addEventListener('pointerdown', function (e) {
    if (State.screen !== 'game') return;
    if (EXITC.open) return;   // v71 (#30456): 나가기 확인 팝업 중에는 점프 입력 차단
    if (soundPanelOpen()) { closeSoundPanel(); e.preventDefault(); return; }   // v42: 사운드 패널 바깥 터치는 패널만 닫는다(점프 X)
    if (e.button != null && e.button !== 0) return;
    /* v73 (#30732): 해제 이벤트를 놓쳐 이전 pointerId 가 잔류한 경우에도 새 탭이 막히지 않게 정리.
     *  - 같은 pointerId 의 중복 down 은 그대로 새로 시작 · 진짜 두 번째 손가락(비주 포인터 멀티터치)은 기존대로 무시 */
    if (State.pointerId !== null && State.pointerId !== e.pointerId) {
      if (e.isPrimary === false) return; // 멀티터치: 첫 손가락만 점프 입력으로 사용
      releaseAllPointers();              // 잔류 포인터 정리 후 새 입력 허용
    }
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
  /* v73 (#30732): 안드로이드 제스처·알림바·멀티터치·탭 전환에서 해제 이벤트를 놓쳤을 때의 안전 정리 —
   *  pointerHold 고착으로 짧은 탭이 최대 0.55초 풀점프로 나가던 1인 모드 버그 수정 */
  function releaseAllPointers() {
    State.pointerId = null; State.pointerHold = false; State.pressLatch = false;
  }
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('lostpointercapture', releasePointer);
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  window.addEventListener('touchcancel', releaseAllPointers);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { releaseAllPointers(); Audio.suspendForBackground(); flushBestScore(); }
    else Audio.resumeFromBackground();
  });
  /* v81: 앱 최소화·다른 앱 전환·페이지 이탈 시점에도 BGM·효과음 정지 — 복귀 때 이어서 재생.
   *  window.blur 만으로는 끄지 않는다(알림바·권한 팝업에서 끊기지 않게). */
  window.addEventListener('pagehide', function () { releaseAllPointers(); Audio.suspendForBackground(); flushBestScore(); });
  window.addEventListener('pageshow', function () { if (!document.hidden) Audio.resumeFromBackground(); });
  document.addEventListener('freeze', function () { Audio.suspendForBackground(); flushBestScore(); });
  document.addEventListener('resume', function () { if (!document.hidden) Audio.resumeFromBackground(); });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  document.addEventListener('touchmove', function (e) {
    if (State.screen === 'game') e.preventDefault();
  }, { passive: false });

  /* ======================================================================
   *  v42: 사운드 설정 UI (상단 스피커/로비 🔊 버튼 → 글래스모픽 팝오버)
   * ==================================================================== */
  var elSoundPanel = $('sound-panel'), elSpClose = $('sp-close');
  var elSpBgmRange = $('sp-bgm-range'), elSpSfxRange = $('sp-sfx-range');
  var elSpBgmPct = $('sp-bgm-pct'), elSpSfxPct = $('sp-sfx-pct');
  var elSpBgmMute = $('sp-bgm-mute'), elSpSfxMute = $('sp-sfx-mute');
  var elBtnLobbySound = $('btn-lobby-sound');

  function soundPanelOpen() { return !!(elSoundPanel && !elSoundPanel.classList.contains('hidden')); }
  function syncSoundUI() {
    var bv = Math.round(Audio.bgmVol * 100), sv = Math.round(Audio.sfxVol * 100);
    if (elSpBgmRange) { elSpBgmRange.value = String(bv); elSpBgmRange.style.setProperty('--sp-fill', bv + '%'); }
    if (elSpSfxRange) { elSpSfxRange.value = String(sv); elSpSfxRange.style.setProperty('--sp-fill', sv + '%'); }
    if (elSpBgmPct) elSpBgmPct.textContent = Audio.bgmMuted ? '음소거' : (bv + '%');
    if (elSpSfxPct) elSpSfxPct.textContent = Audio.sfxMuted ? '음소거' : (sv + '%');
    /* v43: 버튼 안 아이콘은 밝은 SVG 스피커 — off 클래스로 음소거 X·코랄 틴트 전환(검은 이모지만 표시되던 시인성 문제 수정) */
    if (elSpBgmMute) { elSpBgmMute.classList.toggle('off', Audio.bgmMuted); elSpBgmMute.setAttribute('aria-pressed', Audio.bgmMuted ? 'true' : 'false'); }
    if (elSpSfxMute) { elSpSfxMute.classList.toggle('off', Audio.sfxMuted); elSpSfxMute.setAttribute('aria-pressed', Audio.sfxMuted ? 'true' : 'false'); }
    if (elBtnLobbySound) { elBtnLobbySound.classList.toggle('off', Audio.allSilent()); elBtnLobbySound.setAttribute('aria-pressed', Audio.allSilent() ? 'true' : 'false'); }
    updateMuteIcon();
  }
  function openSoundPanel(fromRight) {
    if (!elSoundPanel) return;
    syncSoundUI();
    elSoundPanel.classList.toggle('from-right', !!fromRight);
    elSoundPanel.classList.remove('hidden');
    if (elHelpPop) elHelpPop.classList.add('hidden');
  }
  function closeSoundPanel() { if (elSoundPanel) elSoundPanel.classList.add('hidden'); }
  function toggleSoundPanel(fromRight) {
    if (soundPanelOpen() && (elSoundPanel.classList.contains('from-right') === !!fromRight)) closeSoundPanel();
    else openSoundPanel(fromRight);
  }
  function setBgmVol(v) {
    v = Math.max(0, Math.min(1, Number(v) || 0));
    Audio.bgmVol = v;
    if (v > 0 && Audio.bgmMuted) Audio.bgmMuted = false;
    Audio.applyVolumes(); Audio.saveSoundSettings(); syncSoundUI();
    Audio.ensureBgm();   // v59 (#28087): 0 → 양수로 올리면 배경음 재생 시작
  }
  function setSfxVol(v) {
    v = Math.max(0, Math.min(1, Number(v) || 0));
    Audio.sfxVol = v;
    if (v > 0 && Audio.sfxMuted) Audio.sfxMuted = false;
    Audio.applyVolumes(); Audio.saveSoundSettings(); syncSoundUI();
  }
  function toggleBgmMute() { Audio.bgmMuted = !Audio.bgmMuted; Audio.applyVolumes(); Audio.saveSoundSettings(); syncSoundUI(); Audio.ensureBgm(); }
  function toggleSfxMute() { Audio.sfxMuted = !Audio.sfxMuted; Audio.applyVolumes(); Audio.saveSoundSettings(); syncSoundUI(); }

  function toggleMute() {
    Audio.init();
    var toMute = !Audio.allSilent();
    Audio.bgmMuted = toMute; Audio.sfxMuted = toMute;
    Audio.applyVolumes(); Audio.saveSoundSettings(); syncSoundUI();
    Audio.ensureBgm();   // v59 (#28087): 전체 음소거 해제 시 배경음 재생 재개
  }
  function updateMuteIcon() { if (elBtnMute) elBtnMute.classList.toggle('muted', Audio.allSilent()); }
  if (elSpBgmRange) {
    elSpBgmRange.addEventListener('input', function () { setBgmVol(parseInt(this.value, 10) / 100); });
    elSpBgmRange.addEventListener('change', function () { setBgmVol(parseInt(this.value, 10) / 100); });
  }
  if (elSpSfxRange) {
    elSpSfxRange.addEventListener('input', function () { setSfxVol(parseInt(this.value, 10) / 100); });
    elSpSfxRange.addEventListener('change', function () { setSfxVol(parseInt(this.value, 10) / 100); });
  }
  if (elSpBgmMute) elSpBgmMute.addEventListener('click', function (e) { e.stopPropagation(); toggleBgmMute(); });
  if (elSpSfxMute) elSpSfxMute.addEventListener('click', function (e) { e.stopPropagation(); toggleSfxMute(); });
  if (elSpClose) elSpClose.addEventListener('click', function (e) { e.stopPropagation(); Audio.click(); closeSoundPanel(); });
  document.addEventListener('pointerdown', function (e) {
    if (!soundPanelOpen()) return;
    var t = e.target;
    if (elSoundPanel && (elSoundPanel === t || elSoundPanel.contains(t))) return;
    if (elBtnMute && (elBtnMute === t || elBtnMute.contains(t))) return;
    if (elBtnLobbySound && (elBtnLobbySound === t || elBtnLobbySound.contains(t))) return;
    closeSoundPanel();
  });

  /* ======================================================================
   *  버튼 바인딩
   * ==================================================================== */
  $('btn-practice').addEventListener('click', startSolo);
  $('btn-create').addEventListener('click', createRoom);
  // v19: 자동매칭(빠른 매칭) · 매칭 취소
  if (elBtnQuick) elBtnQuick.addEventListener('click', startQuickMatch);
  if ($('btn-mm-cancel')) $('btn-mm-cancel').addEventListener('click', function () { Audio.click(); goHome(); });
  $('btn-join').addEventListener('click', function () { joinRoom(); });
  // v18: 스킨 선택 · 시즌 랭킹 모달
  if (elBtnSkins) elBtnSkins.addEventListener('click', openSkinModal);
  if ($('btn-skin-close')) $('btn-skin-close').addEventListener('click', function () { Audio.click(); closeSkinModal(); });
  /* v34: 스킨 모달 탭(기본/스페셜), 성별 선택 필 */
  if (elSkinTabBasic) elSkinTabBasic.addEventListener('click', function () { Audio.click(); setSkinTab('basic'); });
  if (elSkinTabSpecial) elSkinTabSpecial.addEventListener('click', function () { Audio.click(); setSkinTab('special'); });
  if (elSkinGenderRow) {
    (function () {
      var pills = elSkinGenderRow.querySelectorAll('.gender-pill');
      for (var pi = 0; pi < pills.length; pi++) {
        pills[pi].addEventListener('click', function () { previewGender(this.getAttribute('data-gender')); });   // v54: 무료 미리보기 → 확정 시 변경권 1장
      }
    })();
  }
  if (elBtnRanking) elBtnRanking.addEventListener('click', function () { openRankModal('all'); });
  if ($('btn-rank-close')) $('btn-rank-close').addEventListener('click', function () { Audio.click(); closeRankModal(); });
  if (elBtnGoRank) elBtnGoRank.addEventListener('click', function () { openRankModal('all'); });
  if (elSkinModal) elSkinModal.addEventListener('click', function (e) { if (e.target === elSkinModal) closeSkinModal(); });
  if (elRankModal) elRankModal.addEventListener('click', function (e) { if (e.target === elRankModal) closeRankModal(); });
  (function () {
    var tabs = document.querySelectorAll('.rank-tab');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tb) {
        tb.addEventListener('click', function () { Audio.click(); setRankTab(tb.getAttribute('data-mode')); });
      })(tabs[ti]);
    }
  })();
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
  $('btn-mute').addEventListener('click', function () { Audio.init(); Audio.click(); toggleSoundPanel(false); });   // v42: 스피커 아이콘 → 사운드 설정 팝오버
  if (elBtnLobbySound) elBtnLobbySound.addEventListener('click', function () { Audio.init(); Audio.click(); toggleSoundPanel(true); });   // v42: 로비 🔊 버튼
  if (elBtnHelp) elBtnHelp.addEventListener('click', function () {
    if (elHelpPop) elHelpPop.classList.toggle('hidden');
    if (elHelpPop && !elHelpPop.classList.contains('hidden')) closeSoundPanel();
  });
  $('btn-leave').addEventListener('click', function () {
    /* v71 (#30456): 진행 중 게임의 X → 종료 확인 팝업(1인은 안전 일시정지) · 게임오버/결과 화면 X 는 기존처럼 바로 로비 복귀 */
    if (State.screen === 'game' && world) { openExitConfirm(); return; }
    Audio.click(); goHome();
  });
  $('btn-retry').addEventListener('click', function () { doRetry(1); });
  $('btn-home').addEventListener('click', function () { Audio.click(); goHome(); });
  // v15: 게임 오버 화면 버튼
  var elBtnGoRetry = $('btn-go-retry'), elBtnGoHome = $('btn-go-home');
  if (elBtnGoRetry) elBtnGoRetry.addEventListener('click', function () { doRetry(1); });
  if (elBtnGoHome) elBtnGoHome.addEventListener('click', function () { Audio.click(); goHome(); });
  /* v53: 로비 HUD(미션·룰렛·상점) + 모달 + 보상형 부활 버튼 */
  if ($('btn-missions')) $('btn-missions').addEventListener('click', openMissionModal);
  if ($('btn-roulette')) $('btn-roulette').addEventListener('click', openRouletteModal);
  if ($('btn-shop')) $('btn-shop').addEventListener('click', openShopModal);
  if ($('btn-mission-close')) $('btn-mission-close').addEventListener('click', function () { Audio.click(); closeMissionModal(); });
  if ($('btn-roulette-close')) $('btn-roulette-close').addEventListener('click', function () { Audio.click(); closeRouletteModal(); });
  if ($('btn-shop-close')) $('btn-shop-close').addEventListener('click', function () { Audio.click(); closeShopModal(); });
  if (elMissionModal) elMissionModal.addEventListener('click', function (e) { if (e.target === elMissionModal) closeMissionModal(); });
  if (elRouletteModal) elRouletteModal.addEventListener('click', function (e) { if (e.target === elRouletteModal) closeRouletteModal(); });
  if (elShopModal) elShopModal.addEventListener('click', function (e) { if (e.target === elShopModal) closeShopModal(); });
  /* v55: 쿠폰 / 선물 코드 입력 · 수령 버튼 · 보상 팝업 */
  if (elCouponInput) {
    elCouponInput.addEventListener('input', function () {
      var pos = this.selectionStart, up = this.value.toUpperCase();
      if (up !== this.value) { this.value = up; try { this.setSelectionRange(pos, pos); } catch (e) {} }
    });
    elCouponInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); couponRedeem(this.value); } });
  }
  if (elBtnCouponRedeem) elBtnCouponRedeem.addEventListener('click', function () { Audio.init(); Audio.click(); couponRedeem(elCouponInput ? elCouponInput.value : ''); });
  if (elBtnCouponRewardOk) elBtnCouponRewardOk.addEventListener('click', function () { Audio.click(); closeCouponReward(); });
  if ($('btn-coupon-reward-ok-x')) $('btn-coupon-reward-ok-x').addEventListener('click', function () { Audio.click(); closeCouponReward(); });
  if (elCouponReward) elCouponReward.addEventListener('click', function (e) { if (e.target === elCouponReward) closeCouponReward(); });
  /* v56: 🤝 친구 초대 리워드 — 초대 버튼 · 모달 · 링크 복사/공유 · 코드 입력 · 보상 수령 팝업 */
  if (elBtnInvite) elBtnInvite.addEventListener('click', function () { openInviteModal(); });
  if ($('btn-invite-close')) $('btn-invite-close').addEventListener('click', function () { Audio.click(); closeInviteModal(); });
  if (elInviteModal) elInviteModal.addEventListener('click', function (e) { if (e.target === elInviteModal) closeInviteModal(); });
  if (elInviteClaim) elInviteClaim.addEventListener('click', function () { Audio.init(); Audio.click(); referralClaim(); });
  if (elBtnInviteDemoComplete) elBtnInviteDemoComplete.addEventListener('click', function () { Audio.init(); Audio.click(); referralDemoCompleteStep(); });
  if ($('btn-invite-copy')) $('btn-invite-copy').addEventListener('click', function () { Audio.init(); Audio.click(); referralCopyLink(); });
  if ($('btn-invite-share')) $('btn-invite-share').addEventListener('click', function () { Audio.init(); Audio.click(); referralShareLink(); });
  if (elBtnInviteRefApply) elBtnInviteRefApply.addEventListener('click', function () { Audio.init(); Audio.click(); referralApplyRefCode(elInviteRefInput ? elInviteRefInput.value : ''); });
  if (elInviteRefInput) {
    elInviteRefInput.addEventListener('input', function () {
      var pos = this.selectionStart, up = this.value.toUpperCase();
      if (up !== this.value) { this.value = up; try { this.setSelectionRange(pos, pos); } catch (e) {} }
    });
    elInviteRefInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); referralApplyRefCode(this.value); } });
  }
  if ($('btn-invite-reward-ok')) $('btn-invite-reward-ok').addEventListener('click', function () { Audio.click(); closeInviteReward(); });
  if ($('btn-invite-reward-ok-x')) $('btn-invite-reward-ok-x').addEventListener('click', function () { Audio.click(); closeInviteReward(); });
  if (elInviteRewardModal) elInviteRewardModal.addEventListener('click', function (e) { if (e.target === elInviteRewardModal) closeInviteReward(); });
  /* v54: 얼굴색 스와치 적용 · 변경권 확인 팝업 · 성별 변경 적용 · 0장 안내 링크 */
  if (elBtnFaceApply) elBtnFaceApply.addEventListener('click', function () { Audio.init(); applyFacePreview(); });
  if (elBtnFaceShop) elBtnFaceShop.addEventListener('click', function () { Audio.click(); closeSkinModal(); openShopModal(); });
  if (elBtnFaceRoulette) elBtnFaceRoulette.addEventListener('click', function () { Audio.click(); closeSkinModal(); openRouletteModal(); });
  if (elBtnV54ConfirmOk) elBtnV54ConfirmOk.addEventListener('click', function () { Audio.click(); confirmV54(); });
  if (elBtnV54ConfirmCancel) elBtnV54ConfirmCancel.addEventListener('click', function () { Audio.click(); closeV54Confirm(); });
  if ($('btn-v54-confirm-x')) $('btn-v54-confirm-x').addEventListener('click', function () { Audio.click(); closeV54Confirm(); });
  if (elV54Confirm) elV54Confirm.addEventListener('click', function (e) { if (e.target === elV54Confirm) closeV54Confirm(); });
  if (elBtnGenderApply) elBtnGenderApply.addEventListener('click', function () { Audio.click(); applyGenderPreview(); });
  if ($('btn-gender-goto-shop')) $('btn-gender-goto-shop').addEventListener('click', function () { Audio.click(); closeSkinModal(); openShopModal(); });
  if (elBtnRouletteSpin) elBtnRouletteSpin.addEventListener('click', function () { Audio.init(); gachaSpin(); });
  if (elBtnRouletteAd) elBtnRouletteAd.addEventListener('click', function () { Audio.init(); rouletteAdTicket(); });
    if (elBtnGoRevive) elBtnGoRevive.addEventListener('click', function () { Audio.init(); doAdRevive(); });
  /* v61 (#28519 #3·#5): 로비 닉네임 칩 → 최초 무료 등록 / 변경권 사용 모달 */
  if (elNickChip) elNickChip.addEventListener('click', function () { if (!getSavedNick()) openFirstProfileModal(); else openNickModal(); });
  if (elAccLvChip) elAccLvChip.addEventListener('click', function () { showAccountLevelToast(); });   // v66: 계정 레벨 칩 탭 → 남은 EXP 안내
  /* v63: 첫 프로필 설정 팝업 — 닉네임 입력 · 성별 카드 · 시작하기 · 닫기 */
  if (elFpNickInput) {
    elFpNickInput.addEventListener('input', function () { updateFpUI(); });
    elFpNickInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitFirstProfile(); } });
  }
  (function () {
    var gcards = document.querySelectorAll('#first-profile-modal .fp-gender-card');
    for (var gi = 0; gi < gcards.length; gi++) {
      gcards[gi].addEventListener('click', function () { FP.gender = this.getAttribute('data-gender'); Audio.click(); updateFpUI(); });
    }
  })();
  if (elBtnFpStart) elBtnFpStart.addEventListener('click', function () { Audio.click(); submitFirstProfile(); });
  if (elBtnFpClose) elBtnFpClose.addEventListener('click', function () { Audio.click(); closeFirstProfile(); });
  if (elFpModal) elFpModal.addEventListener('click', function (e) { if (e.target === elFpModal) closeFirstProfile(); });
  /* v71 (#30422 · #30427): 📢 공지사항 팝업 버튼 · 로비 '공지' 다시보기 버튼 */
  if (elBtnLobbyNotice) elBtnLobbyNotice.addEventListener('click', function () { openNotice(); });
  if (elBtnNoticeOk) elBtnNoticeOk.addEventListener('click', function () { Audio.click(); closeNotice(); });
  if (elBtnNoticeToday) elBtnNoticeToday.addEventListener('click', function () { Audio.click(); dismissNoticeToday(); });
  if (elNoticeModal) elNoticeModal.addEventListener('click', function (e) { if (e.target === elNoticeModal) closeNotice(); });
  /* v71 (#30456): 🚪 인게임 X(나가기) 확인 팝업 버튼 — 아니오(계속) / 네(종료) */
  if (elBtnExitNo) elBtnExitNo.addEventListener('click', function () { Audio.click(); cancelExitConfirm(); });
  if (elBtnExitYes) elBtnExitYes.addEventListener('click', function () { Audio.click(); confirmExitGame(); });
  if (elExitModal) elExitModal.addEventListener('click', function (e) { if (e.target === elExitModal) cancelExitConfirm(); });

  /* v63 (#28919·#28967): 잠긴 스페셜 스킨 획득처 안내 팝업 */
  if (elBtnSpAcqX) elBtnSpAcqX.addEventListener('click', function () { Audio.click(); closeSpAcquireModal(); });
  if (elBtnSpAcqAction) elBtnSpAcqAction.addEventListener('click', function () { Audio.click(); spAcquireAction(); });
  if (elSpAcqModal) elSpAcqModal.addEventListener('click', function (e) { if (e.target === elSpAcqModal) closeSpAcquireModal(); });
  if (elBtnNickSubmit) elBtnNickSubmit.addEventListener('click', function () { Audio.click(); submitNickModal(); });
  if ($('btn-nick-cancel')) $('btn-nick-cancel').addEventListener('click', function () { Audio.click(); closeNickModal(); });
  if ($('btn-nick-close')) $('btn-nick-close').addEventListener('click', function () { Audio.click(); closeNickModal(); });
  if (elNickModal) elNickModal.addEventListener('click', function (e) { if (e.target === elNickModal) closeNickModal(); });
  if (elBtnNickGotoShop) elBtnNickGotoShop.addEventListener('click', function () { Audio.click(); closeNickModal(); openShopModal(); });
  if (elNickInput) {
    elNickInput.addEventListener('input', function () { updateNickModalCount(); });
    elNickInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitNickModal(); } });
  }

  /* ======================================================================
   *  메인 루프
   * ==================================================================== */
  function gameTick(dt) {
    if (!world) return;
    if (State.mode === 'online') applyRemote(dt);
    State.holdHeld = State.keyHold || State.pointerHold;
    var local = State.localIndex;
    var inputs = [{}, {}];
    var down = State.holdHeld || State.pressLatch;
    if (State.mode === 'solo') {
      // v10 1인 플레이: 하나뿐인 손가락 입력을 '누르는 순간 지금 차례인 원숭이' 한 마리에게만 배정한다.
      //  - P1이 점프하고 손을 떼면 턴이 즉시 P2로 넘어가, 다시 누르면 P2가 바로 점프한다.
      //  - 누른 채 유지하면 배정된 원숭이의 홀드 추진이 이어진다 (턴이 넘어가도 같은 누름으로 다른 원숭이가 뛰지 않는다).
      //  - 둘 다 공중/매달림이라 조작할 원숭이가 없으면(turnOwner < 0) 입력을 그냥 무시한다 ("어이!" 없음).
      if (down && !State.soloDown) {
        var ti0 = world.turnOwner;
        State.soloOwner = (ti0 === 0 || ti0 === 1) ? ti0 : -1;
      }
      if (!down) State.soloOwner = -1;
      State.soloDown = down;
      if (State.soloOwner >= 0) inputs[State.soloOwner] = { hold: down, dir: State.keyDir };
    } else {
      // 누르는 순간(짧은 탭 포함)을 놓치지 않게 pressLatch를 1스텝만 합쳐서 전달
      inputs[local] = { hold: down, dir: State.keyDir };
    }
    State.pressLatch = false;
    MJ.step(world, dt, inputs);
    handleEvents();
    updateTrails(dt);

    // v7: 착지 스쿼시(발판이 눌렸다가 복원) 업데이트
    for (var si = 0; si < 2; si++) {
      var sm = world.monkeys[si];
      var onG = sm.onGround && !sm.hanging;
      if (onG && !State.wasGround[si]) State.squash[si] = 1;
      State.wasGround[si] = onG;
      if (State.squash[si] > 0) State.squash[si] = Math.max(0, State.squash[si] - dt / 0.16);
    }
    // v7: 고무줄이 팽팽해지면(텐션) 줄 주변에 작은 스파크 + 높은 장력엔 미세한 카메라 진동
    var tautT = (world.rope && world.rope.tension) || 0;
    if (tautT > 0.42 && !world.rope.hanging) {
      if (Math.random() < 0.25 + tautT * 0.55) {
        var ra = world.monkeys[0], rb = world.monkeys[1];
        var u = 0.28 + Math.random() * 0.44;
        var rx = ra.x + (rb.x - ra.x) * u + (Math.random() - 0.5) * 10;
        var ry = ra.y + (rb.y - ra.y) * u - 8 + (Math.random() - 0.5) * 10;
        spawnParticle(rx, ry, (Math.random() - 0.5) * 170, -40 - Math.random() * 90, 0.20 + Math.random() * 0.18, tautT > 0.72 ? '#ff5a2e' : '#ffb347', 2.2 + Math.random() * 1.8, 260, 'circle');
      }
      // v9: 고무줄 장력으로 인한 카메라 흔들림은 없앤다 (화면 출렁임 방지 — 텐션은 줄 색·진동·스파크로만)
    }

    // 홀드 추진 중 불꽃 파티클 (안쪽 원숭이 모두)
    for (var mi = 0; mi < 2; mi++) {
      var mm = world.monkeys[mi];
      if (mm.propelling && Math.random() < 0.6) {
        spawnParticle(mm.x - 4 + (Math.random() - 0.5) * 14, mm.y + 12 + Math.random() * 6, -70 - Math.random() * 90, 70 + Math.random() * 90, 0.25, 'rgba(255,226,120,0.9)', 2.5, -140, 'circle');
      }
      /* v47: 투석기 비행 — 금빛·색 궤적 반짝 파티클 */
      if ((mm.catFly || 0) > 0 && Math.random() < 0.85) {
        spawnParticle(mm.x + (Math.random() - 0.5) * 16, mm.y + (Math.random() - 0.5) * 16, -30 - Math.random() * 50, 14 + Math.random() * 40, 0.30 + Math.random() * 0.22, Math.random() < 0.35 ? '#fff6c8' : '#ffd45a', 2.4 + Math.random() * 2.4, 60, 'circle');
      }
    }
    // "어이!!" 말풍선 수명 감소
    for (var bi = State.eoiBubbles.length - 1; bi >= 0; bi--) {
      State.eoiBubbles[bi].life -= dt;
      if (State.eoiBubbles[bi].life <= 0) State.eoiBubbles.splice(bi, 1);
    }
    // v11: Stage 클리어/시작 배너 수명 감소
    if (State.stageBanner) {
      State.stageBanner.life -= dt;
      if (State.stageBanner.life <= 0) State.stageBanner = null;
    }
    // v17: 난이도 돌파 배지 수명 감소
    if (State.tierBadge) {
      State.tierBadge.life -= dt;
      if (State.tierBadge.life <= 0) State.tierBadge = null;
    }

    if (State.mode === 'online' && net.channel) {
      net.sendAcc += dt;
      /* v83: pos DataChannel 이 열려 있으면 30Hz, Supabase 폴백이면 20Hz(Realtime 레이트 리밋 여유) */
      var stateGapV83 = webrtcChannelFor('state') ? (1 / 30) : 0.05;
      if (net.sendAcc >= stateGapV83) { net.sendAcc = 0; sendLocalState(); }
      if (net.role === 'host') {
        net.snapAcc += dt;
        net.bananaFullAcc += dt;
        if (net.snapAcc >= 0.1) { net.snapAcc = 0; sendPeriodicSnapshot(); }   // v79: b 생략 + bd 델타, 2.5초마다 전체(b) 안전 동기화
      }
    }
    updateCamera(dt, false);
    State.camShake *= Math.exp(-dt * 7);
    updateParticles(dt);
  }

  /* v11: Stage 클리어/시작 연출 배너 — 화면 좌표계(CSS px)에 그린다 */
  function drawStageBanner() {
    var b = State.stageBanner;
    if (!b || b.life <= 0) return;
    var g = ctx;
    var age = b.max - b.life;
    var dpr = view.dpr || 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var W = view.cssW, H = view.cssH;
    var cx = W / 2, cy = H * 0.30;
    var sc = age < 0.18 ? 0.6 + (age / 0.18) * 0.5 : (age < 0.28 ? 1.1 - ((age - 0.18) / 0.10) * 0.1 : 1);
    var alpha = b.life < 0.28 ? clamp(b.life / 0.28, 0, 1) : 1;
    g.save();
    g.globalAlpha = alpha;
    g.translate(cx, cy); g.scale(sc, sc);
    var bw = Math.min(W * 0.9, 360), bh = b.sub ? 86 : 70;
    g.fillStyle = 'rgba(22,10,32,0.58)';
    rr(g, -bw / 2, -bh / 2, bw, bh, 22); g.fill();
    g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,220,120,0.88)'; g.stroke();
    var grad = g.createLinearGradient(0, -28, 0, 12);
    grad.addColorStop(0, '#fff7cf'); grad.addColorStop(0.55, '#ffd24a'); grad.addColorStop(1, '#ff9d2e');
    g.font = '400 ' + Math.round(Math.min(36, W * 0.085)) + 'px ' + FONT;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 7; g.strokeStyle = '#2a1408';
    g.strokeText(b.text, 0, b.sub ? -10 : 0);
    g.fillStyle = grad;
    g.fillText(b.text, 0, b.sub ? -10 : 0);
    if (b.sub) {
      g.font = '400 13.5px ' + FONT;
      g.lineWidth = 3.5; g.strokeStyle = 'rgba(20,10,25,0.82)';
      g.strokeText(b.sub, 0, 26);
      g.fillStyle = '#fff3d0'; g.fillText(b.sub, 0, 26);
    }
    g.restore();
  }

  function render(now) {
    var t = now / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#071a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!world) {
      lobbyCam.x = (t * 42) % Math.max(1, STAGES[0].width - view.w);
      lobbyCam.y = camYForAnchor(GROUND_REF);
      drawScene(lobbyCam, t, true);
      drawLobbyPreview(t);   // v18: 로비 스킨 라이브 프리뷰
      return;
    }
    // v9: 카메라 흔들림은 가로 방향으로만 — 세로(Y)는 어떤 경우에도 출렁이지 않는다
    var sh = State.camShake;
    var cx = cam.x + (sh > 0.15 ? (Math.random() - 0.5) * sh : 0);
    drawScene({ x: cx, y: cam.y }, t, false);
    if (State.screen === 'game') { drawTierBadge(); drawStageBanner(); }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, Math.max(0, (now - State.lastTime) / 1000));
    State.lastTime = now;
    /* v71 (#30456): 게임오버 등 화면이 바뀌면 나가기 확인 팝업 정리 · 1인 모드 확인 팝업 동안 게임 물리(dt) 일시정지 */
    if (EXITC.open && State.screen !== 'game') { EXITC.open = false; if (elExitModal) elExitModal.classList.add('hidden'); }
    if (State.screen === 'game' && world && !exitConfirmPaused()) {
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
      if (State.screen === 'result' || State.screen === 'gameover') { updateParticles(dt); }
    } else if ((State.screen === 'result' || State.screen === 'gameover') && world) {
      State.acc += dt;
      var s2 = 0;
      while (State.acc >= CFG.STEP && s2 < 3) { State.acc -= CFG.STEP; s2++; updateParticles(CFG.STEP); }
      updateCamera(dt, false);
      updateHearts();
    } else if (State.acc !== 0) State.acc = 0;
    /* v61 (#28714): 로비 장착 스킨 미니 얼굴 — 이미지 로드·스킨 변경을 따라 가볍게 주기적 갱신 */
    if (!world && State.screen === 'lobby' && (!LOBBY_FACE.lastTs || now - LOBBY_FACE.lastTs > 600)) { LOBBY_FACE.lastTs = now; paintLobbySkinFace(); }
    if (State.mode === 'online' && net.channel) { onlineCoopAdTick(dt); clockTick(netNowMs()); }   // v53: 광고/다시하기·부활 동시 대기 신호 + 상대 끊김 감시 · v83: RTT 시계 ping
    /* v82 (#38961): 플레이 중 도착해 보류된 OTA는 로비로 돌아온 첫 프레임에 적용한다 */
    if (OTA.pending && State.screen === 'lobby' && !world) { try { otaCheckLobbyPending(); } catch (eOta) {} }
    render(now);
  }

  /* ======================================================================
   *  부팅
   * ==================================================================== */
  function boot() {
    /* v78: 주아체(Jua) 로컬 번들 폰트 프리로드 — 캔버스 텍스트(이름표·점수·보너스 등)가 첫 프레임부터 Jua 로 그려지도록 */
    if (document.fonts && document.fonts.load) { try { document.fonts.load('400 16px Jua'); } catch (e) {} }
    fitCanvas();
    buildSprites();
    loadMonkeyImages();
    loadDiffImages();     // v52: 스페셜 6테마 차이 키잉 base+dmask 24장 로드
    loadFaceMasks();      // v54: 캐릭터별 정밀 얼굴 smask 32장 로드
    loadFurLayers();  // v41: 전 스킨 34장 fur + overlay 레이어 로드 (종이인형 분리 합성)
    loadBgImages();   // v26: 6종 바이옴 일러스트 배경 로드
    loadSwimmerImage();   // v60: 🐡 가시복어 스위머 스프라이트 로드
    loadBananaSprite();   // v69: 인게임 바나나 시안 B 스프라이트 로드
    initEoiAudio();
    initHearts();
    try {
      Audio.loadSoundSettings();   // v42: BGM/SFX 볼륨·음소거 복원 (구 mj_muted 포함)
      var bs = parseInt(localStorage.getItem('mj_best_score_v17') || '0', 10);
      if (isFinite(bs) && bs > 0) { State.bestScore = bs; State.bestSaved = bs; }
      syncSoundUI();
      updateMuteIcon();
    } catch (e) {}
    loadSkinState();     // v18: 저장된 장착 스킨 복원 (해금 안 됐으면 기본 탐험가)
    loadNickState();     // v61: 저장된 닉네임 · 닉네임 변경권 복원 (로비 표시 칩 갱신)
    updateLobbyUI();     // v18: 시즌 배지(D-xx) · 내 최고 기록 · 스킨 태그
    renderFurPalette();  // v30: 털 색 팔레트 초기 렌더 (v34: 진행 칩 포함)
    renderFacePalette(); // v54: 얼굴 색깔 8종 스와치 초기 렌더
    renderGenderUI();    // v54: 성별 변경권 배지 초기 렌더
    try {
      var q = new URLSearchParams(location.search);
      /* v71 (#30422): ?nonotice=1 — 비공개 테스트 공지사항 팝업 비활성화 */
      var noNoticeQ = (q.get('nonotice') || '').trim().toLowerCase();
      if (noNoticeQ === '1' || noNoticeQ === 'true' || noNoticeQ === 'on') State.noNotice = true;
      var room = (q.get('room') || '').trim().toUpperCase();
      if (/^[A-Z0-9]{4}$/.test(room)) {
        elJoinCode.value = room;
        lobbyMsg('초대 코드 ' + room + ' — 닉네임을 설정하고 [참가]를 누르세요!');
        elJoinCode.scrollIntoView({ block: 'center' });
      }
      /* v37: ?start=10000 · ?start=13000 … 테스트 시작 점수 모드 (v46: ?start=2000 · 4000 · 6000 · color 포함) */
      State.testStart = parseTestStartScore(q.get('start'));
      /* v43: ?coop=1 — 협동·구출 4종(번지 드롭 → 닻 슬링샷 → 압력 패드 → 물길 구조)을 한 번에 바로 체험.
       *      테스트 세션이므로 ?start 없이도 14,000점(Lv.8)부터 · 랭킹·최고기록·바나나 누적에 남지 않는다. */
      var coopQ = (q.get('coop') || '').trim().toLowerCase();
      if (coopQ === '1' || coopQ === 'true' || coopQ === 'on') {
        State.coopDemo = true;
        if (!(State.testStart > 0)) State.testStart = 14000;
      }
      /* v46: ?color=1(빨강) / ?color=blue(파랑) · ?start=color — 원소 단서(용암·물) → 빨강/파랑 선택 스위치 게이트 바로 체험.
       *      테스트 세션이므로 ?start 없이도 4,600점(3,500~5,500 학습 밴드)부터 · 랭킹·최고기록 차단. */
      var colorQ = (q.get('color') || '').trim().toLowerCase();
      var startQ = (q.get('start') || '').trim().toLowerCase();
      if (colorQ === 'blue' || colorQ === 'water') State.colorDemo = 'blue';
      else if (colorQ === '1' || colorQ === 'true' || colorQ === 'on' || colorQ === 'red' || colorQ === 'fire') State.colorDemo = 'red';
      if (startQ === 'color') { if (!State.colorDemo) State.colorDemo = 'red'; }
      if (State.colorDemo && !(State.testStart > 0)) State.testStart = 4600;
      /* v47: ?catapult=1 · ?start=catapult — 🌋 투석기 협동 발사 + 불규칙 용암 우회로 바로 체험.
       *      테스트 세션(6,200점 · 5,500~7,500 학습 밴드 · 노을 화산 바이옴) · 랭킹/최고기록 차단. */
      var catQ = (q.get('catapult') || '').trim().toLowerCase();
      if (catQ === '1' || catQ === 'true' || catQ === 'on' || startQ === 'catapult') State.catDemo = true;
      if (State.catDemo && !(State.testStart > 0)) State.testStart = 6200;
      /* v48: ?twin=1 · ?start=twin — 🌋 쌍둥이 기둥 용암 협곡 바로 체험.
       *      테스트 세션(6,900점 · 5,500~7,499 학습 밴드 · 노을 화산 바이옴) · 랭킹/최고기록 차단. */
      var twinQ = (q.get('twin') || '').trim().toLowerCase();
      if (twinQ === '1' || twinQ === 'true' || twinQ === 'on' || startQ === 'twin') State.twinDemo = true;
      if (State.twinDemo && !(State.testStart > 0)) State.testStart = 6900;
      /* v49: ?twin=1&rock=L|R — 쌍둥이 기둥 낙석을 왼쪽/오른쪽 기둥 위로 강제(기본 R · 점프/끝단 트리거 검수용) */
      var rockQ = (q.get('rock') || '').trim().toUpperCase();
      if (State.twinDemo && (rockQ === 'L' || rockQ === 'R')) State.twinRockSide = rockQ;
      /* v49: ?sync=1 · ?start=sync — 🔗 동기화 이동 단차 바로 체험.
       *      테스트 세션(3,100점 · 2,000~3,499 학습 밴드) · 랭킹/최고기록 차단. */
      var syncQ = (q.get('sync') || '').trim().toLowerCase();
      if (syncQ === '1' || syncQ === 'true' || syncQ === 'on' || startQ === 'sync') State.syncDemo = true;
      if (State.syncDemo && !(State.testStart > 0)) State.testStart = 3100;
      /* v50: ?elev=1 · ?start=elev — 엇박자 상하 미니 스텝 바로 체험.
       *      테스트 세션(6,200점 · elevatorSteps 해금점 · 랭킹/최고기록 차단). */
      var elevQ = (q.get('elev') || '').trim().toLowerCase();
      if (elevQ === '1' || elevQ === 'true' || elevQ === 'on' || startQ === 'elev') State.elevDemo = true;
      if (State.elevDemo && !(State.testStart > 0)) State.testStart = 6200;
      /* v53: ?unlock=1 — 20색 전체 해금 확인용 테스트 파라미터(기존 v52 회귀용) · 실제 지갑·해금 기록 미변경 */
      var unlockQ = (q.get('unlock') || '').trim().toLowerCase();
      if (unlockQ === '1' || unlockQ === 'true' || unlockQ === 'on') State.unlockAll = true;
      /* v53: ?v53demo=1 — 가득 찬 주간 TOP50 + 1~3위 스킨 단상 + 전 시즌 1~3위 배지 시각 검수(프로덕션 쓰기 0) */
      var demoQ = (q.get('v53demo') || '').trim().toLowerCase();
      if (demoQ === '1' || demoQ === 'true' || demoQ === 'on') State.rankDemo = true;
      /* v54: ?v54demo=1 — 얼굴색 8종·변경권·9칸 룰렛 시각 검수(저장값·장수·지갑 미변경) · ?face=<id> 데모 메모리 적용 */
      var demo54Q = (q.get('v54demo') || '').trim().toLowerCase();
      if (demo54Q === '1' || demo54Q === 'true' || demo54Q === 'on') State.v54Demo = true;
      var faceQ = (q.get('face') || '').trim().toLowerCase();
      if (MJ.isFaceToneId(faceQ) && State.v54Demo) { State.faceTone = faceQ; State.facePreview = null; }   // 데모 메모리 적용 전용(일반 세션 우회 금지)
      /* v55: ?v55demo=1 — 🎟️ 쿠폰 모의 체험(DEMO-BANANA · DEMO-SKIN · DEMO-VIP) · 저장·RPC 0 */
      var demo55Q = (q.get('v55demo') || '').trim().toLowerCase();
      if (demo55Q === '1' || demo55Q === 'true' || demo55Q === 'on') State.v55Demo = true;
      /* v56: ?v56demo=1 — 🤝 친구 초대 리워드 모의 체험(2/3명 · 대기 가챠권 1장 → 3명 🎎 한복 커플!) · 저장·RPC 0 */
      var demo56Q = (q.get('v56demo') || '').trim().toLowerCase();
      if (demo56Q === '1' || demo56Q === 'true' || demo56Q === 'on') State.v56Demo = true;
      /* v66: ?v66demo=1 — 🏆 계정 레벨 로비 Lv.4 진행 바 + 게임오버 Lv.1→Lv.2 레벨업 연출 체험(저장·RPC 0) */
      var demo66Q = (q.get('v66demo') || '').trim().toLowerCase();
      if (demo66Q === '1' || demo66Q === 'true' || demo66Q === 'on') { State.v66Demo = true; State.accountXp = V66_DEMO_LOBBY_XP; }
      /* v56: ?v56demo=1 이면 모의 상태로 시작(로비 알림 점), 아니면 ?ref=코드 링크 진입을 대기 코드로 저장 */
      if (State.v56Demo) { referralInitDemo(); } else { referralCaptureUrlRef(); }
      if (State.unlockAll || State.rankDemo || State.v54Demo || State.v55Demo || State.v56Demo || State.v66Demo) { renderFurPalette(); renderFacePalette(); renderGenderUI(); updateLobbyUI(); }
      /* v63: ?unlock=1 세션 한정 해금 — 저장된 스페셜 스킨이 있으면 그대로 장착해 보여 준다(저장 X) */
      if (State.unlockAll) { try { var svSpU = localStorage.getItem('mj_skin_v18'); if (svSpU && MJ.isSpecialSkin(svSpU)) { State.skinId = svSpU; updateLobbyUI(); renderSkinGrid(); } } catch (eSpU) {} }
      if (State.coopDemo) {
        lobbyMsg('🤝 협동·구출 4종 체험: 번지 → 닻 → 압력 패드 → 물길 구조 (테스트 모드 · 랭킹/최고기록 미반영)');
      } else if (State.syncDemo) {
        lobbyMsg('🔗 동기화 이동 단차 체험: 같은 방향으로 같이 움직이는 교대 단차 발판(학습 3 · 완성 6)을 건너 안전한 물웅덩이 위를 통과 (테스트 모드 · 랭킹 미반영)');
      } else if (State.elevDemo) {
        lobbyMsg('상·하 엇박자 미니 스텝 체험: 각자 다른 박자로 오르내리는 세로 리프트 5~7개를 건넌다 (테스트 모드 · 랭킹 미반영)');
      } else if (State.twinDemo) {
        lobbyMsg('🌋 쌍둥이 기둥 용암 협곡 체험: 기둥 전후 무빙 발판 → 두 좁은 기둥 사이 불덩이 + 기둥 위 낙석 (테스트 모드 · 랭킹 미반영)');
      } else if (State.catDemo) {
        lobbyMsg('🌋 투석기 용암 협곡 체험: A는 숟가락 · B는 빨간 버튼 → 줄 반동 동반 비행 (테스트 모드 · 랭킹 미반영)');
      } else if (State.colorDemo) {
        lobbyMsg('🔴🔵 색 선택 스위치 체험: ' + (State.colorDemo === 'blue' ? '물 단서 → 파랑' : '불 단서 → 빨강') + ' (테스트 모드 · 랭킹/최고기록 미반영)');
      } else if (State.v56Demo) {
        lobbyMsg('🧪 v56demo=1 데모 모드 — 🤝 초대에서 2/3명 · 대기 가챠권 1장 → 3명 🎎 한복 Set 수령까지 체험 (저장·RPC 0)');
      } else if (State.v66Demo) {
        lobbyMsg('🧪 v66demo=1 데모 모드 — 계정 Lv.4 진행 바 · 게임오버 Lv.1→Lv.2 레벨업 연출 (저장·RPC 0)');
      } else if (State.v55Demo) {
        lobbyMsg('🧪 v55demo=1 데모 모드 — 상점 하단 🎟️ 쿠폰에 DEMO-BANANA · DEMO-SKIN · DEMO-VIP 입력 (저장·RPC 0)');
      } else if (State.v54Demo) {
        lobbyMsg('🧪 v54demo=1 데모 모드 — 얼굴색 8종·변경권·9칸 룰렛 시각 검수 (저장값·장수·지갑 미변경)');
      } else if (State.rankDemo) {
        lobbyMsg('🧪 v53demo=1 데모 모드 — 🏆 랭킹에서 주간 TOP50 포디움·전 시즌 배지 확인 (프로덕션 쓰기 0)');
      } else if (State.testStart > 0 && !/^[A-Z0-9]{4}$/.test(room)) {
        lobbyMsg('🧪 테스트 모드: ' + fmtNum(State.testStart) + '점부터 시작 (랭킹·최고기록 미반영)');
      }
    } catch (e) {}
    /* v63 (#28977·#28986·#28995): 첫 접속(저장된 닉네임 없음)이면 로비 진입 직후 프로필 설정 팝업 자동 오픈
     *   · 데모/검증 세션(?v53demo~v56demo · ?unlock · ?sync · ?start 등)과 ?ref= 초대 링크는 건너뛴다. */
    try {
      if (!getSavedNick() && !fpSkipFirstProfile()) {
        setTimeout(function () { if (!getSavedNick() && State.screen === 'lobby' && !FP.open) openFirstProfileModal(); }, 480);
      } else if (getSavedNick()) {
        /* v71 (#30422 · #30427): 기존 유저(닉네임 있음) — 로비 진입 시 1회 공지사항 자동 노출 ('오늘 하루 보지 않기' 면 당일 미노출) */
        setTimeout(function () { if (State.screen === 'lobby' && !FP.open) maybeAutoShowNotice(); }, 650);
      }
      if (elBtnLobbyNotice) elBtnLobbyNotice.classList.toggle('hidden', !noticeEnabledNow());   // ?nonotice=1 · TEST_NOTICE_ENABLED=false → 다시보기 버튼 숨김
      if (elNoticeLaunch) elNoticeLaunch.textContent = LAUNCH_DATE_TEXT;
    } catch (eFp) {}
    /* v56: 돌아온 초대자가 있으면 상태를 조용히 갱신해 로비 알림 점을 최신으로 */
    try { if (refSessionMode() === 'normal' && REF.profile && REF.profile.ref_code) referralRefreshStatus(); } catch (eRef) {}
    window.addEventListener('pointerdown', function once() { Audio.init(); window.removeEventListener('pointerdown', once); }, { once: true });
    window.addEventListener('keydown', function once() { Audio.init(); window.removeEventListener('keydown', once); }, { once: true });
    State.lastTime = performance.now();
    requestAnimationFrame(loop);
    /* v82 (#38961): 웹 OTA — 첫 프레임 루프가 돌기 시작하면 네이티브에 '정상 부팅'을 1회 알린다(부팅 실패 카운터 리셋) */
    try { otaMarkBootOk(); } catch (eOta) {}
    /* v43: ?coop=1 / v46: ?color=1·?start=color / v47: ?catapult=1·?start=catapult / v48: ?twin=1 / v49: ?sync=1 이면 첫 터치 없이도 바로 체험을 시작한다(짧게 지연해 화면 준비 후) */
    if (State.coopDemo || State.colorDemo || State.catDemo || State.twinDemo || State.syncDemo || State.elevDemo) setTimeout(function () { if (!world && State.screen === 'lobby') { try { startSolo(); } catch (e) {} } }, 420);
  }

  /* ======================================================================
   *  v82 (#38961): 웹 OTA(네이티브 MonkeyOtaBridge 연동)
   *   · 부팅 완료 → MonkeyOtaBridge.markBootOk() 1회(네이티브 ota_boot_attempts = 0)
   *   · 네이티브 OtaManager 가 ota/staging 을 검증·원자 교체한 뒤 window.__MJ.onOtaUpdateReady(ver) 호출
   *   · 게임 플레이 중(State.screen !== 'lobby' || world 존재)에는 절대 리로드하지 않고 OTA.pending 에 보관
   *   · 로비 대기 중이면 sessionStorage 가드(mj_ota_reloaded_<ver>)로 딱 1회만 안내 토스트 → applyPendingUpdate()/reload()
   * ==================================================================== */
  var OTA = { bootMarked: false, pending: null, lastReady: null, applying: null, reloadCount: 0, toastShown: null, zTimer: null };
  function otaBridge() {
    try { return (window.MonkeyOtaBridge && typeof window.MonkeyOtaBridge === 'object') ? window.MonkeyOtaBridge : null; } catch (e) { return null; }
  }
  function otaMarkBootOk() {
    if (OTA.bootMarked) return false;
    var br = otaBridge();
    if (!br || typeof br.markBootOk !== 'function') return false;
    try { br.markBootOk(); OTA.bootMarked = true; return true; } catch (e) { return false; }
  }
  function otaGuardKey(ver) { return 'mj_ota_reloaded_' + String(ver == null ? '' : ver).replace(/[^0-9A-Za-z._-]/g, ''); }
  function otaGuardGet(ver) { try { return sessionStorage.getItem(otaGuardKey(ver)) === '1'; } catch (e) { return false; } }
  function otaGuardSet(ver) { try { sessionStorage.setItem(otaGuardKey(ver), '1'); } catch (e) {} }
  /* v82: 로비 오버레이(.overlay z-index 30)가 일반 토스트(#toasts z-index 15)를 가리므로, OTA 안내 토스트동안만 #toasts 를 위로 올렸다가 되돌린다 */
  function otaToast(text, cls, life) {
    try {
      if (elToasts) elToasts.style.zIndex = '90';
      toast(text, cls, life);
      if (OTA.zTimer) clearTimeout(OTA.zTimer);
      OTA.zTimer = setTimeout(function () { try { if (elToasts) elToasts.style.zIndex = ''; } catch (e) {} }, (life || 1800) + 500);
    } catch (e) {}
  }
  function otaApplyPending(ver) {
    /* 같은 세션에서 같은 버전은 딱 1회만 — 재호출 루프 방지 */
    if (otaGuardGet(ver)) { OTA.lastReady = ver; return false; }
    otaGuardSet(ver);
    OTA.applying = ver; OTA.reloadCount++;
    otaToast('새 버전(' + ver + ') 적용 중...', 'gold', 1200);
    setTimeout(function () {
      var br = otaBridge();
      var called = false;
      if (br && typeof br.applyPendingUpdate === 'function') {
        try { br.applyPendingUpdate(); called = true; } catch (eA) { called = false; }
      }
      if (!called) { try { location.reload(); } catch (eR) {} }
    }, 700);
    return true;
  }
  function otaCheckLobbyPending() {
    if (!OTA.pending) return false;
    if (State.screen !== 'lobby' || world) return false;
    var ver = OTA.pending;
    OTA.pending = null;
    return otaApplyPending(ver);
  }
  function otaOnUpdateReady(ver) {
    ver = String(ver == null ? '' : ver).trim();
    if (!ver) return false;
    OTA.lastReady = ver;
    /* 게임 플레이·결과·대기 화면에서는 절대 강제 리로드하지 않는다 — 조용히 보관하고 로비 복귀 시 적용 */
    if (State.screen !== 'lobby' || world) {
      if (OTA.pending !== ver) {
        OTA.pending = ver;
        if (OTA.toastShown !== ver) { OTA.toastShown = ver; otaToast('새 버전(' + ver + ') 준비 완료 — 로비로 돌아오면 적용돼요', 'gold', 2400); }
      }
      return false;
    }
    return otaApplyPending(ver);
  }
  function otaState() {
    var br = otaBridge();
    var status = null;
    if (br && typeof br.getOtaStatus === 'function') { try { status = JSON.parse(String(br.getOtaStatus())); } catch (eS) { status = null; } }
    return { bridge: !!br, bootMarked: !!OTA.bootMarked, pending: OTA.pending, lastReady: OTA.lastReady, applying: OTA.applying,
      reloadCount: OTA.reloadCount, toastShown: OTA.toastShown, screen: State.screen, version: MJ.VERSION,
      guard: OTA.lastReady ? otaGuardGet(OTA.lastReady) : false, native: status };
  }

  // 디버그/테스트 훅 (헤드리스 검증용)
  try { hydrateStaticIcons(); } catch (eHyd) {}   /* v62 (#28726): 정적 아이콘 자리표시자 채우기 */
  window.__MJ = {
    State: State,
    isSfxVisible: isSfxVisible,   // v59 (#28087): 화면 시야 기반 사운드 컬링 검수용
    get world() { return world; },
    get fallLine() { return world ? world.fallY : 0; },   // v24: 현재 화면 기준 공중 추락 사망선(디버그/검수용)
    get net() { return net; },
    get cam() { return cam; },
    get view() { return view; },
    get audio() { return Audio; },
    get vfxBoost() { return VFX_BOOST; },   // v52 (#26307): 순수 시각 효과 +10% 배수
    vfxCount: vfxCount,
    get rudolphNose() { return RUDOLPH_NOSE; },   // v52: 차이 키잉 base 기준 재실측 좌표
    /* v52: 세로 화면 sync 시야 줌 아웃 검수용 */
    get syncZoom() { return { k: cam.syncK, zoomK: view.zoomK || 1, baseW: view.baseW || 0, baseH: view.baseH || 0, vw: view.w, vh: view.h, section: !!syncZoomSectionAt(), portrait: isPortraitView() }; },
    syncZoomSectionAt: syncZoomSectionAt,
    get themeProgress() { return themeProgress(); },
    get themeBlend() { return MJ.themeAtX(world ? cameraFocusX() : 0, world && world.startX != null ? world.startX : CFG.START_X, world && world.scoreMult); },
    get bestScore() { return State.bestScore; },
    get themeInfo() { var t = curTheme(); return { sky0: t.sky[0][1], skyMid: t.sky[2][1], stars: t.stars, fireflies: t.fireflies, grassTop: t.grass.top }; },
    // v25: 크리스프 바이옴 검수용 — 현재 카메라 초점/임의 세계 X의 바이옴 이름과 화면 안 경계 목록
    get themeName() { return themeNameForWorldX(world ? cameraFocusX() : 0); },
    themeNameAt: function (x) { return themeNameForWorldX(x); },
    get zoneBoundaries() { var sx = world && world.startX != null ? world.startX : CFG.START_X; var m = world && world.scoreMult; var c = world ? cam : lobbyCam; return MJ.themeBoundaries(c.x - 80, c.x + view.w + 80, sx, m); },
    get spriteSize() { return (SPRITES && SPRITES[0] && SPRITES[0].idle) ? { w: SPRITES[0].idle.width, h: SPRITES[0].idle.height } : null; },
    get spriteRes() { return CHIP_RES; },
    get chipScale() { return CHIP_SCALE; },
    get monkeyImgOk() { return SKIN_IMG_OK['explorer'] ? SKIN_IMG_OK['explorer'].slice() : MONKEY_IMG_OK.slice(); },
    get skinImgsOk() { var o = {}; for (var k in SKIN_IMG_OK) o[k] = SKIN_IMG_OK[k].slice(); return o; },
    get bgImgsOk() { var o = {}; for (var k in BG_IMG_OK) o[k] = !!BG_IMG_OK[k] && !!(BG_IMGS[k] && BG_IMGS[k].naturalWidth > 0); return o; },
    get bgSrc() { return BG_IMG_SRC; },
    get skinId() { return State.skinId; },
    get furId() { return MJ.normFurId(State.furId); },
    get furPalette() { return MJ.FUR_COLORS; },
    get totalBananas() { return State.totalBananas || 0; },
    get spGender() { return State.spGender; },
    get skinTab() { return State.skinTab; },
    get spImgsOk() { var o = {}; for (var k in SP_IMG_OK) o[k] = { m: !!SP_IMG_OK[k].m, f: !!SP_IMG_OK[k].f }; return o; },
    get spSrc() { return SP_IMG_SRC; },
    /* v52: 차이 키잉 스페셜 6테마 로드 상태 · tint 캐시 키 */
    get diffImgsOk() {
      var o = {};
      for (var dk in DIFF_OK) {
        o[dk] = { m: { base: !!DIFF_OK[dk].m.base, mask: !!DIFF_OK[dk].m.mask }, f: { base: !!DIFF_OK[dk].f.base, mask: !!DIFF_OK[dk].f.mask } };
      }
      return o;
    },
    get diffSrc() { return DIFF_SRC; },
    get diffTintKeys() { return DIFF_TINT_ORDER.slice(); },
    diffBaseImg: diffBaseImg,
    diffMaskImg: diffMaskImg,
    composeDiffCanvas: composeDiffCanvas,
    /* v35: 검수용 훅 — 수면 물결/글씨/특수 리본 팔레트 */
    get rippleCount() { return ripples.length; },
    /* v36: 검수용 훅 — 스페셜 버스트 링·파티클(뒤 레이어 back 태그 확인) */
    get fxRings() { return fxRings; },
    get particles() { return particles; },
    get floatTexts() { return floatTexts.map(function (f) { return f.text; }); },
    get spTrailPalette() { return SP_TRAIL_PAL; },
    spTrailPal: spTrailPal,
    addTotalBananas: addTotalBananas,
    setTotalBananas: setTotalBananas,
    setSkinTab: setSkinTab,
    setSpGender: setSpGender,
    specialImgFor: specialImgFor,
    equipFur: equipFur,
    renderFurPalette: renderFurPalette,
    tintSkinCanvas: tintSkinCanvas,
    get furLayersOk() { var o = {}; for (var k in FUR_OK) o[k] = FUR_OK[k].slice(); return o; },
    get furMasksOk() { var o = {}; for (var k in FUR_OK) o[k] = FUR_OK[k].slice(); return o; },   // v41: 레이어(fur+overlay) 로드 상태 별칭
    /* v37: 스페셜 스킨 털 색 리컬러 검수용 훅 */
    tintSpecialCanvas: tintSpecialCanvas,
    specialImgForFur: specialImgForFur,
    get spLayersOk() { var o = {}; for (var k in SP_FUR_OK) o[k] = { m: !!SP_FUR_OK[k].m, f: !!SP_FUR_OK[k].f }; return o; },
    get spMasksOk() { var o = {}; for (var k in SP_FUR_OK) o[k] = { m: !!SP_FUR_OK[k].m, f: !!SP_FUR_OK[k].f }; return o; },   // v41: 레이어(fur+overlay) 로드 상태 별칭
    get furTintKeys() { return FUR_TINT_ORDER.slice(); },
    get rank() { return RANK; },
    /* v37: 2P 이름표 저역통과(lerp) 상태 검수용 */
    get nameTagPos() { return nameTagSmooth.map(function (n) { return { x: n.x, y: n.y }; }); },
    get lobbyPreview() { return elLobbyPreview ? { w: elLobbyPreview.width, h: elLobbyPreview.height } : null; },
    equipSkin: equipSkin,
    openSkinModal: openSkinModal,
    closeSkinModal: closeSkinModal,
    openRankModal: openRankModal,
    closeRankModal: closeRankModal,
    setRankTab: setRankTab,
    loadRanking: loadRanking,
    submitGameOverScore: submitGameOverScore,
    submitWeeklyRecord: submitWeeklyRecord,   /* v81: 주간 제출 10인자→9인자 하위 호환 검수용 */
    rankRowGender: rankRowGender,             /* v81: 랭킹 행 성별 판정 검수용 */
    /* v81: 네이티브(MainActivity onPause/onResume) 연동 + 백그라운드 오디오 상태 검수 훅 */
    setAppBackground: function (isBg) {
      if (isBg) Audio.suspendForBackground(); else Audio.resumeFromBackground();
      return !!Audio.appBg;
    },
    audioState: function () {
      function trS(tr) {
        if (!tr) return null;
        return { playing: !!tr.playing, started: !!tr.started, timer: !!tr.timer, wasPlayingBg: !!tr.wasPlayingBg,
          activeSources: tr.sources.length, nextAt: tr.nextAt, usingFallback: !!tr.usingFallback,
          fallback: tr.fallback ? { paused: !!tr.fallback.paused, currentTime: tr.fallback.currentTime } : null };
      }
      return {
        version: MJ.VERSION, appBg: !!Audio.appBg, ctxState: Audio.ctx ? Audio.ctx.state : 'none',
        track: Audio.bgmTrack, bgmMuted: !!Audio.bgmMuted, bgmEffective: Audio.bgmEffective(),
        eoiPaused: eoiAudio ? !!eoiAudio.paused : null, eoiFPaused: eoiAudioF ? !!eoiAudioF.paused : null,
        lobby: trS(Audio.bgmTracks.lobby), main: trS(Audio.bgmTracks.main)
      };
    },
    updateLobbyUI: updateLobbyUI,
    monkeySkinId: monkeySkinId,
    get monkeyImgSize() { return IMG_SPR; },
    get eoiAudio() { return eoiAudio; },
    get eoiAudioReady() { return eoiAudioReady; },
    get eoiAudioF() { return eoiAudioF; },
    get eoiAudioFReady() { return eoiAudioFReady; },
    /* v73 (#30941 · #30732): 성별 '어이!' 라우팅 · 터치 해제 상태 검수용 훅 */
    get v73() {
      return {
        version: MJ.VERSION,
        eoiSrc: Audio.lastEoiSrc, eoiGender: Audio.lastEoiGender, lastEoiVia: Audio.lastEoiVia,
        eoiAudioUrl: eoiAudio ? (eoiAudio.src || '') : '', eoiAudioFUrl: eoiAudioF ? (eoiAudioF.src || '') : '',
        eoiAudioReady: eoiAudioReady, eoiAudioFReady: eoiAudioFReady,
        pointerId: State.pointerId, pointerHold: !!State.pointerHold, pressLatch: !!State.pressLatch,
        monkeyGender: monkeyGender,
        releaseAllPointers: releaseAllPointers
      };
    },
    /* v74 (#31029): 광고 보고 이어하기 고착 수정 · 물속 가시복어 벽 통과 수정 검수용 훅 */
    get v74() {
      return {
        version: MJ.VERSION,
        interstitialBusy: !!State.interstitialBusy, adBusy: !!State.adBusy,
        interstitialTimeoutMs: INTERSTITIAL_SAFE_TIMEOUT_MS,
        reviveBtn: elBtnGoRevive ? { hidden: elBtnGoRevive.classList.contains('hidden'), disabled: !!elBtnGoRevive.disabled, text: elBtnGoRevive.textContent.replace(/\s+/g, ' ').trim() } : null,
        debugViewWorld: function (wx, wy) {
          if (!world) return null;
          var lv = curLevel();
          MJ.ensureGenerated(world, wx + 600);
          for (var i = 0; i < 2; i++) {
            var m = world.monkeys[i]; if (!m) continue;
            m.x = wx + (i === 0 ? -24 : 24); m.y = wy - 60; m.vx = 0; m.vy = 0; m.onGround = false; m.standingPlat = -1;
          }
          cam.soloLeadX = wx;
          cam.x = Math.max(0, Math.min(Math.max(0, lv.width - view.w), wx - view.w * CAM_X_FRAC));
          cam.anchor = wy + 40;
          cam.y = camYForAnchor(cam.anchor);
          updateFallLine();
          return { camX: cam.x, camY: cam.y, anchor: cam.anchor, vw: view.w, vh: view.h };
        }
      };
    },
    /* v75 (#31273 · #31333): 게임오버 시안 A · 광고 이어하기 1/1 배지 · 부활 하트 3개 검수용 훅 */
    get v75() {
      var revNote = $('go-revive-note');
      var perRun = (MJ.AD_RULES && MJ.AD_RULES.revivePerRun) || 1;
      var used = Math.max(0, Math.floor(Number(State.reviveUsed) || 0));
      return {
        version: MJ.VERSION,
        reviveHp: (MJ.AD_RULES && MJ.AD_RULES.reviveHp) || 0,
        revivePerRun: perRun,
        reviveLeft: Math.max(0, perRun - used),
        reviveNoteExists: !!revNote,
        countText: elGoReviveCount ? elGoReviveCount.textContent : '',
        statusText: elGoReviveStatus ? elGoReviveStatus.textContent.replace(/\s+/g, ' ').trim() : '',
        statusHidden: elGoReviveStatus ? elGoReviveStatus.classList.contains('hidden') : true
      };
    },
    /* v76 (#31996 · #32008): 투석기 절벽 경사로(ramp) · 벽 앞 점프 소프트락 수정 검수용 훅 */
    get v76() {
      return {
        version: MJ.VERSION,
        ramps: function (lo, hi) {
          var lv = curLevel(); if (!lv) return [];
          var out = [];
          for (var i = 0; i < lv.platforms.length; i++) {
            var p = lv.platforms[i];
            if (p.type !== 'ramp' || !p.ramp) continue;
            if (lo != null && p.baseX + p.w < lo) continue;
            if (hi != null && p.baseX > hi) continue;
            out.push({ id: p.id, x: p.baseX, y: p.baseY, w: p.w, yL: p.ramp.yL, yR: p.ramp.yR });
          }
          return out;
        },
        surfaceY: function (p, x) { return MJ.rampSurfaceY(p, x); }
      };
    },
    startSolo: startSolo,
    startPractice: startSolo,   // 구 별칭 (테스트 호환)
    goHome: goHome,
    showResult: showResult,
    showGameOver: showGameOver,
    /* v53: 바나나 경제·사다리·가챠·미션·상점·광고·부활·주간 랭킹 검수용 훅 */
    get v53() {
      var adSt = MJ.gachaDailyAdState(State.gachaAd, Date.now());
      return {
        bananas: State.bananas || 0, tickets: State.tickets || 0, skinOwned: !!State.gachaSkinOwned,
        furUnlocked: (State.furUnlockedList || []).slice(), unlockAll: !!State.unlockAll,
        gachaAd: adSt, missions: State.missions, shop: State.shop, adState: State.adState, reviveUsed: State.reviveUsed,
        rankDemo: !!State.rankDemo, weeklyKey: MJ.weeklySeasonKey(Date.now()), prevWeeklyKey: MJ.weeklyPrevSeasonKey(Date.now()),
        lastAdDecision: RANK.lastAdDecision, dailyKey: MJ.kstDayKey(Date.now())
      };
    },
    /* v55: 🎰 원형 룰렛 회전판 검수용 훅 */
    get rouletteWheel() {
      return {
        open: !!ROUL.open, spinning: !!ROUL.spinning, rot: ROUL.rot, winIdx: ROUL.winIdx, targetIdx: ROUL.targetIdx,
        lastResult: ROUL.lastResult, highlight: ROUL.highlight,
        pointerIdx: MJ.gachaWheelSliceAtPointer(ROUL.rot),
        pointerDeltaDeg: ROUL.winIdx >= 0 ? MJ.gachaWheelPointerDeltaDeg(ROUL.rot, ROUL.winIdx) : null,
        sliceDeg: MJ.gachaWheelSliceDeg(), cssSize: ROUL.cssSize, dpr: ROUL.dpr,
        canvasW: elRouletteWheel ? elRouletteWheel.width : 0, canvasH: elRouletteWheel ? elRouletteWheel.height : 0,
        tickCount: ROUL.tickCount, pointerKick: ROUL.pointerKick, bulbPhase: ROUL.bulbPhase,
        spinDur: ROUL.spinDur, arrowDir: (ROUL.endRot >= ROUL.startRot) ? 1 : -1
      };
    },
    drawRouletteWheel: drawRouletteWheelCanvas,
    /* v55: 🎟️ 쿠폰 / 선물 코드 검수용 훅 */
    get v55() {
      return {
        v55Demo: !!State.v55Demo, storageLocked: isV54StorageLocked(),
        deviceId: COUPON.deviceId, redeemed: (COUPON.redeemed || []).slice(), busy: !!COUPON.busy,
        msg: COUPON.msg, lastReward: COUPON.lastReward,
        rewardModalOpen: !!(elCouponReward && !elCouponReward.classList.contains('hidden')),
        managedSkins: (State.shop.ownedSkins || []).slice(), starterPurchased: !!State.shop.starterPurchased,
        bananas: State.bananas || 0, tickets: State.tickets || 0, faceTickets: State.faceTickets || 0, genderTickets: State.genderTickets || 0,
        localStorageDevice: (function () { try { return localStorage.getItem(K_DEVICE_ID_V55); } catch (e) { return null; } })(),
        localStorageRedeemed: (function () { try { return localStorage.getItem(K_COUPON_REDEEMED_V55); } catch (e) { return null; } })(),
        localStorageOwnedSkins: (function () { try { return localStorage.getItem(K_OWNED_SKINS_V55); } catch (e) { return null; } })()
      };
    },
    redeemCoupon: couponRedeem, closeCouponReward: closeCouponReward, couponLoadState: couponLoadState,
    showCouponRewardPopup: showCouponRewardPopup,
    /* v56: 🤝 친구 초대 리워드 검수용 훅 */
    get v56() {
      var p = REF.profile || MJ.normReferralStatus({});
      return {
        v56Demo: !!State.v56Demo, storageLocked: isV54StorageLocked(), sessionMode: refSessionMode(),
        loading: !!REF.loading, busy: !!REF.busy, completing: !!REF.completing,
        modalOpen: !!(elInviteModal && !elInviteModal.classList.contains('hidden')),
        rewardModalOpen: !!(elInviteRewardModal && !elInviteRewardModal.classList.contains('hidden')),
        profile: p, demoData: REF.demoData ? JSON.parse(JSON.stringify(REF.demoData)) : null,
        pendingCode: REF.pendingCode, referred: !!REF.referred,
        msg: REF.msg, msgKind: REF.msgKind, refMsg: REF.refMsg, refMsgKind: REF.refMsgKind,
        lastClaim: REF.lastClaim, lastReferee: REF.lastReferee, lastShare: REF.lastShare, serverError: REF.serverError,
        dot: !!(elInviteDot && !elInviteDot.classList.contains('hidden')),
        deviceId: COUPON.deviceId, tickets: State.tickets || 0, bananas: State.bananas || 0,
        ownedSkins: (State.shop.ownedSkins || []).slice(),
        localStoragePending: (function () { try { return localStorage.getItem(K_PENDING_REF_V56); } catch (e) { return null; } })(),
        localStorageMyCode: (function () { try { return localStorage.getItem(K_MY_REF_CODE_V56); } catch (e) { return null; } })(),
        localStorageProfile: (function () { try { return localStorage.getItem(K_REF_PROFILE_V56); } catch (e) { return null; } })(),
        localStorageReferred: (function () { try { return localStorage.getItem(K_REF_REFERRED_V56); } catch (e) { return null; } })()
      };
    },
    openInviteModal: openInviteModal, closeInviteModal: closeInviteModal, referralRender: referralRender,
    referralClaim: referralClaim, referralApplyRefCode: referralApplyRefCode, referralOnRunComplete: referralOnRunComplete,
    referralDemoCompleteStep: referralDemoCompleteStep, referralCopyLink: referralCopyLink, referralShareLink: referralShareLink,
    referralFetchProfile: referralFetchProfile, referralRefreshStatus: referralRefreshStatus,
    closeInviteReward: closeInviteReward, showInviteRewardPopup: showInviteRewardPopup,
    /* v61 (#28519 #1·#3·#4·#5): 랭킹 명판 · 닉네임 변경권 · 황금 바나나 아이콘 검수용 훅 */
    get v61() {
      return {
        savedNick: State.savedNick || '', nickTickets: State.nickTickets || 0, storageLocked: isV54StorageLocked(),
        nickModalOpen: !!(elNickModal && !elNickModal.classList.contains('hidden')),
        nickModalMode: NICK.mode, confirm: V54CONFIRM,
        chipText: elNickChipText ? elNickChipText.textContent : '',
        localStorageNick: (function () { try { return localStorage.getItem(K_NICK_V61); } catch (e) { return null; } })(),
        localStorageNickTickets: (function () { try { return localStorage.getItem(K_NICK_TICKETS_V61); } catch (e) { return null; } })(),
        shopNickTickets: elShopNickTickets ? elShopNickTickets.textContent : null,
        jackpotIconOk: jackpotIconReady()
      };
    },
    openNickModal: openNickModal, closeNickModal: closeNickModal, submitNickModal: submitNickModal,
    addNickTickets: addNickTickets, setNickTickets: setNickTickets,
    /* v63 (#28868·#28919·#28967·#28977): 첫 프로필 · 스페셜 획득처 · 성별 확정 상태 검수용 훅 */
    get v63() {
      return {
        version: MJ.VERSION, genderChosen: State.genderChosen === true, spGender: MJ.normGender(State.spGender),
        firstProfileOpen: !!(elFpModal && !elFpModal.classList.contains('hidden')),
        firstProfileGender: FP.gender,
        spAcquireOpen: !!(elSpAcqModal && !elSpAcqModal.classList.contains('hidden')), spAcquireId: SPACQ.id,
        skinTab: State.skinTab, singleSkinId: shopSingleSkinId(),
        specialUnlocked: MJ.SPECIAL_SKINS.map(function (sp) { return [sp.id, specialSkinUnlockedGame(sp.id)]; }),
        specialOwned: MJ.SPECIAL_SKINS.map(function (sp) { return [sp.id, specialSkinOwned(sp.id)]; }),
        localStorageGenderChosen: (function () { try { return localStorage.getItem(K_GENDER_CHOSEN_V63); } catch (e) { return null; } })(),
        localStorageSkin: (function () { try { return localStorage.getItem('mj_skin_v18'); } catch (e) { return null; } })(),
        localStorageSpGender: (function () { try { return localStorage.getItem('mj_sp_gender_v34'); } catch (e) { return null; } })(),
        storageLocked: isV54StorageLocked()
      };
    },
    openFirstProfileModal: openFirstProfileModal, closeFirstProfile: closeFirstProfile, submitFirstProfile: submitFirstProfile,
    updateFpUI: updateFpUI,
    /* v64 (#29062·#29075·#29087): 스페셜 남·여 표기 · Set · 명패 빛 모션 · 바나나 획득 플로팅 텍스트 제거 검수용 훅 */
    get v64() {
      var g = currentGender();
      var nm = {};
      for (var vi = 0; vi < MJ.SPECIAL_SKINS.length; vi++) {
        var vsp = MJ.SPECIAL_SKINS[vi];
        nm[vsp.id] = { m: MJ.specialSkinDisplayName(vsp.id, 'm'), f: MJ.specialSkinDisplayName(vsp.id, 'f'), set: MJ.specialSkinSetName(vsp.id, false), setShort: MJ.specialSkinSetName(vsp.id, true) };
      }
      return {
        version: MJ.VERSION, spGender: MJ.normGender(State.spGender), gender: g, skinId: State.skinId,
        names: nm, floatTexts: floatTexts.map(function (f) { return f.text; }),
        spAcqId: SPACQ.id, spAcqOpen: !!(elSpAcqModal && !elSpAcqModal.classList.contains('hidden'))
      };
    },
    openSpAcquireModal: openSpAcquireModal, closeSpAcquireModal: closeSpAcquireModal, spAcquireAction: spAcquireAction,
    /* v65 (#29181): 명판 빛 모션 동기화 검수용 훅 — 글씨 스윕·테두리 빛·모서리 별이 공유하는 지연(--v64-d) 계산 */
    get v65() {
      return {
        version: MJ.VERSION,
        plateDelaySec: function (idx) { return v64PlateDelaySec(idx); },
        podiumDelay: [1, 2, 3].map(function (p) { return v64PlateDelaySec(p); }),
        cardDelay: [0, 1, 2, 3, 4, 5].map(function (i) { return v64PlateDelaySec(i); }),
        sweepKeys: ['0%', '42%', '44%', '62%', '100%']
      };
    },
    /* v66 (#29236): 누적 점수 계정 레벨링 (+20% 복리) 검수용 훅 */
    get v66() {
      var info = accountLevelNow();
      var stored = null;
      try { stored = localStorage.getItem(K_ACCOUNT_XP_V66); } catch (e) {}
      return {
        version: MJ.VERSION, demo: !!State.v66Demo, accountXp: State.accountXp, level: info.level, info: info,
        storedXp: stored, runXpBanked: State.runXpBanked || 0, lastGrant: State.lastAccountGrant, locked: accountXpLocked(),
        key: K_ACCOUNT_XP_V66,
        grant: function (score) { return grantAccountXpForRun(score); },
        levelNow: function () { return accountLevelNow(); },
        setAccountXp: function (xp) { State.accountXp = MJ.normAccountXp(xp); saveAccountXpV66(); updateLobbyAccountLevel(); return State.accountXp; },
        clearGrant: function () { State.runXpBanked = 0; State.lastAccountGrant = null; return true; }
      };
    },
    /* v67 (#29458): 단일 줄기 혜성 테두리 빛 + p_account_level 제출 검수용 훅 (layout 은 v68 로 연결) */
    get v67() {
      return {
        version: MJ.VERSION, traceMode: 'svg-single-path', cometPx: 18,
        weeklySubmitAccountLevel: weeklySubmitAccountLevel,
        accountLevel: accountLevelNow().level,
        layout: function (root) { return v68InitPlateTraces(root || document); }
      };
    },
    /* v68 (#29506): 명패 빛 양끝 그라데이션(동심 5층 dash) + 둥근 모서리 곡률 일치 검수용 훅 */
    get v68() {
      return {
        version: MJ.VERSION, traceMode: 'svg-multilayer-dash-rounded', cometPx: V68_COMET_PX,
        layers: V68_LAYERS.map(function (l) { return { px: l.c, width: l.w, opacity: l.o }; }),
        roundPath: v68RoundPath,
        layout: function (root) { return v68InitPlateTraces(root || document); }
      };
    },
    /* v69 (#29570 · #29591 · #29668 · #29691 · #29694 · #29732): 로비 리뉴얼 · 보라 빛줄기 · 바나나 시안 B · 스페셜 1인 같은 성별 검수용 훅 */
    get v69() {
      var lg = LB69_LAST;
      if (!lg && elLobby) {
        var lr0 = elLobby.getBoundingClientRect();
        lg = lobby69Geom(lr0.width || window.innerWidth, lr0.height || window.innerHeight);
      }
      return {
        version: MJ.VERSION,
        beam: { a: '#a85cff', b: '#a85cff', l4: '#e6cfff', core: '#ffffff', layers: V68_LAYERS.map(function (l) { return { px: l.c, width: l.w, opacity: l.o }; }) },
        lobby: lg,
        lobbyGeom: lobby69Geom,
        deckSrcY: LB69_DECK_SRC_Y, bgW: LB69_BG_W, bgH: LB69_BG_H,
        feetFrac: LB69_FEET_FRAC, feetFracLand: LB69_FEET_FRAC_LAND, monkeyScale: LB69_MONKEY_SCALE,
        banana: { src: BANANA_SPRITE_SRC, ok: bananaSpriteReady(), normalSize: BANANA_SPRITE_SIZE, goldenSize: BANANA_SPRITE_GOLDEN_SIZE, goldenScale: Math.round(BANANA_SPRITE_GOLDEN_SIZE / BANANA_SPRITE_SIZE * 1000) / 1000, rot: BANANA_SPRITE_ROT,
          natural: (BANANA_SPRITE && BANANA_SPRITE.naturalWidth) || 0 },
        soloGenders: function (g) { return MJ.soloGenders(g); },
        soloPair: function (skinId, gender) {
          var sk = MJ.skinById(skinId);
          return { skinId: sk.id, special: !!sk.isSpecial, genders: MJ.soloGenders(gender) };
        }
      };
    },
    /* v81 (#38740): 랭킹 성별·백그라운드 오디오 검수용 훅 */
    get v81() {
      return {
        version: MJ.VERSION,
        weeklyHasGender: RANK.weeklyHasGender,
        rankRowGender: rankRowGender,
        rankCharImage: rankCharImage,
        paintRankChar: paintRankChar,
        drawPodiumLive: drawPodiumLive,
        suspendForBackground: function () { Audio.suspendForBackground(); return !!Audio.appBg; },
        resumeFromBackground: function () { Audio.resumeFromBackground(); return !!Audio.appBg; }
      };
    },
    /* v82 (#38961): 웹 OTA — 부팅 OK 통지 · 새 버전 준비 알림(onOtaUpdateReady) · 로비 1회 적용 검수용 훅 */
    onOtaUpdateReady: otaOnUpdateReady,
    otaState: otaState,
    /* v70 (#29826 · #29945): 로비 전용 BGM 분리 · 획득처 팝업 최신 원화·정중앙 검수용 훅 */
    get v70() {
      function trState(tr) {
        return { name: tr.name, url: tr.url, loaded: !!tr.loaded, loading: !!tr.loading, failed: !!tr.failed,
          started: !!tr.started, playing: !!tr.playing, usingFallback: !!tr.usingFallback,
          startCount: tr.startCount, stopCount: tr.stopCount, activeSources: tr.sources.length,
          timer: !!tr.timer, nextAt: tr.nextAt, lastDur: tr.lastDur, lastOverlap: tr.lastOverlap,
          starts: tr.starts.slice(), fadeIn: tr.fadeIn, fadeInCount: tr.fadeInCount || 0, gain: tr.gain ? tr.gain.gain.value : null };
      }
      function imgInfo(el) {
        if (!el) return null; var r = el.getBoundingClientRect();
        return { src: el.getAttribute('src'), ok: !!(el.complete && el.naturalWidth > 0), nw: el.naturalWidth, nh: el.naturalHeight,
          x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2, right: r.right };
      }
      var pv = elSpAcqPreview ? elSpAcqPreview.getBoundingClientRect() : null;
      var duo = elSpAcqPreview ? elSpAcqPreview.querySelector('.sp-acq-duo') : null;
      return {
        version: MJ.VERSION,
        track: Audio.bgmTrack, fadeSec: Audio.BGM_FADE, overlap: Audio.BGM_OVERLAP,
        lobby: trState(Audio.bgmTracks.lobby), main: trState(Audio.bgmTracks.main),
        tracks: { lobby: Audio.BGM_LOBBY_URL, main: Audio.BGM_URL },
        setTrack: function (n) { return Audio.setTrack(n); },
        spCharUrl: spCharUrl,
        spPreviewDir: 'assets/ui/sp_preview/',
        acquire: {
          open: !!(elSpAcqModal && !elSpAcqModal.classList.contains('hidden')), id: SPACQ.id,
          preview: pv ? { x: pv.x, y: pv.y, w: pv.width, h: pv.height, cx: pv.x + pv.width / 2, cy: pv.y + pv.height / 2 } : null,
          m: imgInfo(elSpAcqCharM), f: imgInfo(elSpAcqCharF),
          duoTransform: duo ? getComputedStyle(duo).transform : null,
          badgeCount: document.querySelectorAll('#sp-acquire-modal .sp-acq-preview-badge').length
        }
      };
    },
    /* v71 (#30422 · #30427 · #30456 · #30513): 📢 비공개 테스트 공지사항 팝업 · 🚪 나가기 확인 팝업 · 해적 캡틴 검수용 훅 */
    get v71() {
      return {
        version: MJ.VERSION,
        testNoticeEnabled: !!TEST_NOTICE_ENABLED,
        noticeEnabled: noticeEnabledNow(),
        launchDateText: LAUNCH_DATE_TEXT,
        noticeVisible: noticeVisibleNow(),
        noticeDismissedToday: noticeDismissedToday(),
        noticeDismissDate: noticeDismissDateV71(),
        noticeKstToday: kstDateKeyV71(Date.now()),
        noticeDismissKey: K_NOTICE_DISMISS_V71,
        nonoticeParam: !!State.noNotice,
        openNotice: openNotice,
        closeNotice: closeNotice,
        dismissNoticeToday: dismissNoticeToday,
        maybeAutoShowNotice: maybeAutoShowNotice,
        pirateName: (MJ.skinById('pirate') || {}).name || '',
        exitConfirm: {
          open: exitConfirmOpen(),
          paused: exitConfirmPaused(),
          openExitConfirm: openExitConfirm,
          cancel: cancelExitConfirm,
          confirm: confirmExitGame
        }
      };
    },
    showAccountLevelToast: showAccountLevelToast,
    updateLobbyAccountLevel: updateLobbyAccountLevel,
    renderGameOverAccountXp: renderGameOverAccountXp,
    grantAccountXpForRun: grantAccountXpForRun,
    specialSkinOwned: specialSkinOwned, specialSkinUnlocked: specialSkinUnlockedGame,
    setGenderChosen: function (v) { State.genderChosen = !!v; saveV54State(); renderGenderUI(); renderSkinGrid(); return State.genderChosen; },
    setShopSingleSkin: function (id) { State.shop.singleSkinId = id; saveShop(); renderShopModal(); return shopSingleSkinId(); },
    setSavedNick: function (v) { var s = MJ.nicknameValidate(v); State.savedNick = s.ok ? s.nickname : ''; if (elNick) elNick.value = State.savedNick; saveNickState(); renderNickChip(); updateLobbyUI(); return State.savedNick; },
    loadNickState: loadNickState,
    /* v54: 얼굴색 8종·변경권·성별 변경권·포디움 라이브 애니메이션 검수용 훅 */
    get v54() {
      var fmOk = { n: 0, total: 0 };
      for (var fk in FACE_MASK_OK) { if (!Object.prototype.hasOwnProperty.call(FACE_MASK_OK, fk)) continue; for (var fs in FACE_MASK_OK[fk]) { fmOk.total++; if (FACE_MASK_OK[fk][fs]) fmOk.n++; } }
      return {
        faceTone: MJ.normFaceToneId(State.faceTone), facePreview: State.facePreview, faceTickets: State.faceTickets || 0,
        tickets: State.tickets || 0, bananas: State.bananas || 0,
        genderTickets: State.genderTickets || 0, genderPreview: State.genderPreview, spGender: MJ.normGender(State.spGender),
        v54Demo: !!State.v54Demo, storageLocked: isV54StorageLocked(), faceMasksOk: fmOk,
        faceCacheKeys: FACE_TINT_ORDER.slice(), confirm: V54CONFIRM, podiumAnim: { active: !!PODIUM_ANIM.raf, slots: PODIUM_ANIM.slots.length, t: PODIUM_ANIM.t },
        faceMaskSrc: FACE_MASK_SRC
      };
    },
    faceMaskImg: faceMaskFor,
    faceToneComposite: faceToneComposite,
    specialImgForFurTone: specialImgForFur,
    skinImgForFurTone: skinImgForFur,
    spriteForMonkeyAt: spriteForMonkeyAt,
    monkeyFaceTone: monkeyFaceTone,
    refreshFaceUI: function () { if (elSkinModal && !elSkinModal.classList.contains('hidden')) { renderFacePalette(); renderGenderUI(); renderSkinGrid(); } },
    faceTonePreview: previewFaceTone, applyFacePreview: applyFacePreview, confirmV54: confirmV54, closeV54Confirm: closeV54Confirm,
    currentFaceTone: currentFaceTone, currentGender: currentGender, isV54StorageLocked: isV54StorageLocked,
    previewGender: previewGender, applyGenderPreview: applyGenderPreview,
    renderFacePalette: renderFacePalette, renderGenderUI: renderGenderUI,
    addFaceTickets: addFaceTickets, addGenderTickets: addGenderTickets,
    setFaceTone: function (id) { State.faceTone = MJ.normFaceToneId(id); State.facePreview = null; updateLocalMonkeyFace(); renderFacePalette(); renderSkinGrid(); return State.faceTone; },
    setFaceTickets: function (n) { State.faceTickets = Math.max(0, Math.floor(Number(n) || 0)); saveV54State(); renderFacePalette(); return State.faceTickets; },
    setGenderTickets: function (n) { State.genderTickets = Math.max(0, Math.floor(Number(n) || 0)); saveV54State(); renderGenderUI(); return State.genderTickets; },
    stopPodiumAnim: stopPodiumAnim,
    setBananas: setBananas, addBananas: addBananas, addTickets: addTickets, setTickets: setTickets,
    setFurUnlockedList: setFurUnlockedList, furCtx: furCtx,
    openRouletteModal: openRouletteModal, closeRouletteModal: closeRouletteModal, gachaSpin: gachaSpin, rouletteAdTicket: rouletteAdTicket, renderRoulette: renderRoulette,
    openMissionModal: openMissionModal, closeMissionModal: closeMissionModal, renderMissionModal: renderMissionModal, claimMission: claimMission, claimMissionAllClear: claimMissionAllClear,
    openShopModal: openShopModal, closeShopModal: closeShopModal, renderShopModal: renderShopModal, buyShopProduct: buyShopProduct,
    doAdRevive: doAdRevive, updateGameOverReviveUI: updateGameOverReviveUI,
    bankRunAndProgress: bankRunAndProgress, claimMissionAllClear: claimMissionAllClear,
    setGachaSkinOwned: function (v) { State.gachaSkinOwned = !!v; saveGachaState(); return State.gachaSkinOwned; },
    setShopStarter: function (v) { State.shop.starterPurchased = !!v; saveShop(); renderShopModal(); return State.shop.starterPurchased; },
    fillRankDemo: function (rows) { /* v53: 임의 50행으로 랭킹 렌더 검수 */ RANK.prevBadges = MJ.prevSeasonBadges(MJ.demoPrevRows()); renderRankRows(rows, true); return RANK.rows.length; },
    /* v53: 온라인 2P 끊김→AI 대타 · 광고 동시 대기 배리어 검수용 로컬 시뮬 훅 (실제 네트워크 없음) */
    simOnlineGameForTest: function (opts) {
      leaveNet(true); leaveMM();
      State.mode = 'online'; State.localIndex = 0;
      net.role = 'host'; net.nick = '';   // 검수 훅: 온라인 닉네임 비움 → 게임오버 랭킹 제출(RPC) 0건 보장
      var remoteFt = MJ.normFaceToneId(opts && opts.remoteFaceTone);
      net.peer = { id: 'peer-test', nick: '친구', role: 'guest', skin: 'explorer', fur: 'sky', gd: 'f', faceTone: remoteFt };
      net.channel = null; net.started = true; net.lastPeerMsgAt = Date.now(); net.remote = null;
      world = MJ.createWorld({ mode: 'host', localIndex: 0, name0: '진수', name1: '친구', seed: 424242, skin0: 'explorer', skin1: 'explorer', fur0: 'auto', fur1: 'sky', g0: 'm', g1: 'f', face0: currentFaceTone(), face1: remoteFt });
      enterGame();
      world.started = true; world.startAt = world.time;
      updateHud();
      return { online: State.mode === 'online', screen: State.screen, kinematic1: !!world.monkeys[1].kinematic };
    },
    simPeerDisconnect: function () { enterAiSubstitute('test'); return { aiSub: net.aiSub, aiSubIdx: net.aiSubIdx, kinematic1: !!(world && world.monkeys[1].kinematic), badge: !$('hud-peer-ai').classList.contains('hidden') }; },
    simPeerReconnect: function () { exitAiSubstitute('test'); return { aiSub: net.aiSub, aiSubIdx: net.aiSubIdx, kinematic1: !!(world && world.monkeys[1].kinematic), badge: !$('hud-peer-ai').classList.contains('hidden') }; },
    get coopBarrier() { return evalCoopBarrier(); },
    setAdRemoteForTest: function (o) { storeRemoteAdState(o || {}); updateCoopAdBarrierUI(); return net.adRemote; },
    startOnlineAdBarrier: startOnlineAdBarrier,
    updateCoopAdBarrierUI: updateCoopAdBarrierUI,
    showEoi: showEoi,
    doRetry: doRetry,
    showStageBanner: showStageBanner,
    createRoom: createRoom,
    joinRoom: joinRoom,
    startQuickMatch: startQuickMatch,
    leaveMM: leaveMM,
    get mm() { return mm; },
    requestRematch: requestRematch,
    updateRematchUI: updateRematchUI,
    startRematch: startRematch,
    sendClaim: sendClaim,
    /* v79: 2인 협동 렉 줄이기 1단계(스냅샷·state 경량화 · 예측 보간) 검수용 로컬 훅 — 실제 네트워크 없음 · Supabase 쓰기 0 */
    v79: {
      sendLocalState: sendLocalState,
      sendSnapshotNow: sendSnapshotNow,
      sendPeriodicSnapshot: sendPeriodicSnapshot,
      onRemoteState: onRemoteState,
      onRemoteEvent: onRemoteEvent,
      onWorldSnapshot: onWorldSnapshot,
      applyRemote: applyRemote,
      setChannelForTest: function (ch) { net.channel = ch; return true; },
      resetNetWireState: resetNetWireState,
      simGuest: function (opts) {
        leaveNet(true); leaveMM();
        opts = opts || {};
        State.mode = 'online'; State.localIndex = 1;
        net.role = 'guest'; net.nick = '';
        net.peer = { id: 'peer-test', nick: '호스트', role: 'host', skin: 'explorer', fur: 'auto', gd: 'm', faceTone: 'default' };
        net.channel = null; net.started = true; net.lastPeerMsgAt = Date.now(); net.remote = null;
        world = MJ.createWorld({ mode: 'guest', localIndex: 1, name0: '호스트', name1: '진수', seed: opts.seed != null ? opts.seed : 424242, skin0: 'explorer', skin1: 'explorer', fur0: 'auto', fur1: 'auto', g0: 'm', g1: 'f', face0: 'default', face1: currentFaceTone() });
        enterGame();
        world.started = true; world.startAt = world.time;
        return { online: State.mode === 'online', screen: State.screen, localIndex: State.localIndex, epoch: world.epoch };
      }
    },
    /* v80: 원격 땅박힘 클램프 · 돌다리 2인 동기화 검수용 로컬 훅 — 실제 네트워크 없음 · Supabase 쓰기 0 */
    v80: {
      sendLocalState: sendLocalState,
      sendSnapshotNow: sendSnapshotNow,
      sendPeriodicSnapshot: sendPeriodicSnapshot,
      onRemoteState: onRemoteState,
      onRemoteEvent: onRemoteEvent,
      onWorldSnapshot: onWorldSnapshot,
      onClaim: onClaim,
      applyRemote: applyRemote,
      processEvent: processEvent,
      handleEvents: handleEvents,
      remoteClampPredictY: remoteClampPredictY,
      remoteClampSolidBody: remoteClampSolidBody,
      hostTouchCrumbleFromGuest: hostTouchCrumbleFromGuest,
      setChannelForTest: function (ch) { net.channel = ch; return true; },
      simGuest: function (opts) {
        leaveNet(true); leaveMM();
        opts = opts || {};
        State.mode = 'online'; State.localIndex = 1;
        net.role = 'guest'; net.nick = '';
        net.peer = { id: 'peer-test', nick: '호스트', role: 'host', skin: 'explorer', fur: 'auto', gd: 'm', faceTone: 'default' };
        net.channel = null; net.started = true; net.lastPeerMsgAt = Date.now(); net.remote = null;
        world = MJ.createWorld({ mode: 'guest', localIndex: 1, name0: '호스트', name1: '진수', seed: opts.seed != null ? opts.seed : 424242, skin0: 'explorer', skin1: 'explorer', fur0: 'auto', fur1: 'auto', g0: 'm', g1: 'f', face0: 'default', face1: currentFaceTone() });
        enterGame();
        world.started = true; world.startAt = world.time;
        return { online: State.mode === 'online', screen: State.screen, localIndex: State.localIndex, epoch: world.epoch };
      }
    },
    /* v83: 렌더렉 최적화 · 2인 완전 동기화(시계·즉시 스냅샷) · WebRTC P2P 검수용 훅 */
    v83: {
      netDebug: netDebugState,
      clock: function () { var ck = net.clock; return { locked: !!ck.locked, offset: ck.offset, rttMs: ck.rttMs, bestRttMs: ck.bestRttMs, samples: ck.samples.slice(), pings: ck.pings || 0, pongs: ck.pongs || 0, burstLeft: ck.burstLeft || 0 }; },
      rtc: function () { var rt = net.rtc; return { supported: rtcSupported(), mode: rtcMode(), pcState: rt.pc ? rt.pc.connectionState : null, pos: rt.pos ? rt.pos.readyState : null, rel: rt.rel ? rt.rel.readyState : null, connected: !!rt.connected, connecting: !!rt.connecting, retries: rt.retries || 0, lastError: rt.lastError || '', sessionId: rt.sessionId, peerId: rt.peerId, signals: net.sbRtcSignals || 0 }; },
      gradStats: function () { return { built: GRAD_STATS.built, reused: GRAD_STATS.reused, maxSize: GRAD_STATS.maxSize, cacheSize: gradCacheSize() }; },
      gradCacheClear: gradCacheClear,
      bestState: function () { return { bestScore: State.bestScore, bestSaved: State.bestSaved, writes: State.bestWrites || 0, timer: !!State.bestFlushTimer }; },
      saveBestScore: saveBestScore,
      flushBestScore: flushBestScore,
      updateHud: updateHud,
      hostRequestImmediateSnapshot: hostRequestImmediateSnapshot,
      send: send,
      sendLocalState: sendLocalState,
      sendSnapshotNow: sendSnapshotNow,
      sendPeriodicSnapshot: sendPeriodicSnapshot,
      onRemoteState: onRemoteState,
      onWorldSnapshot: onWorldSnapshot,
      onRemoteEvent: onRemoteEvent,
      onClockPing: onClockPing,
      onClockPong: onClockPong,
      clockTick: clockTick,
      clockBurst: clockBurst,
      clockSendPing: clockSendPing,
      clockResetState: clockResetState,
      clockApplyToWorld: clockApplyToWorld,
      onRtcSignal: onRtcSignal,
      rtcEnsureStart: rtcEnsureStart,
      rtcGuestReady: rtcGuestReady,
      rtcGuestOnOffer: rtcGuestOnOffer,
      rtcHostCreate: rtcHostCreate,
      rtcClose: rtcClose,
      webrtcChannelFor: webrtcChannelFor,
      setChannelForTest: function (ch) { net.channel = ch; return true; },
      setWorldClockForTest: function (ck) { if (world) world._netClock = ck; return true; },
      readSnap: function () { return world ? MJ.makeSnapshot(world) : null; }
    },
    MJ: MJ
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
