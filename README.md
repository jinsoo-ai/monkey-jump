# 🐒 몽키 점프 (Monkey Jump)

고무줄로 이어진 두 꼬마 원숭이의 **원버튼 홀드 점프 · 2인 협동 정글 점프** 게임입니다. 정적 웹앱(GitHub Pages 배포용)으로, 빌드 도구 없이 `index.html`을 여는 것만으로 동작합니다. v17부터 **골인 없는 무한 스테이지 · 거리 점수 · 구간별 난이도(Lv.) · 슬링샷 고무줄 · 기둥 벽 충돌**로 이어지고, v18부터 **단방향 구출 물리 · 오리지널 스킨 5종(점수 해금) · 새 로비 · 월간 시즌 랭킹 보드**, v19부터 **2인 자동매칭(⚡ 빠른 매칭) · 상호 동의 다시하기 · 2인 협동 1.25× 점수 · 2인 모드 발판 동기화 수정**, v20부터 **2인 모드 부활 직후 연속 추락(리스폰 불가) 버그 수정 · 리스폰 안전 발판 보장 · 부활 안정화 창**, v21부터 **규칙적 단락(섹션) 패턴 맵 · 지면 원숭이 줄 고정 · 바나나 반비례 회복·정렬 · 구출 턴/튕김 수정 · 버섯·소형 무빙 단락**, v22부터 **분기·표지판 제거 · 시드 기반 다채로운 섹션 믹스(연속 동일 금지·콤보 패턴) · 입구 버섯+상승 바나나 아치·왕복 예고 무빙·단독 크럼블 같은 물리 전조 패턴**, v23부터 **낙석(흔들림 예고→수직 낙하) · 용암/물 웅덩이 · 불덩이 간헐천 · 6가지 바이옴(초록 정글→단풍 숲→밤 묘지→핑크 하트 산맥→설산·빙하→화산/노을) · 13종 단락 믹스 · 바나나 약 70% 축소**, v24부터 **물 웅덩이 사망 해제·수영(부력)과 물속 점프 탈출 · 공중 추락 판정을 화면 하단 바깥(두 명 모두 추락선 아래)까지로 수정 · 불덩이/낙석 40% 가량 완화 · 불꼬리 흔들리는 화염구 · 커진 낙석(58×48)**, v25부터 **바이옴 전환 연출 개선(긴 20% 크로스페이드 제거 → 세계 X 경계에서 왼쪽=이전 바이옴·오른쪽=새 바이옴인 선명한 세로 경계 와이프, 파티클·기둥 즉시 분리)**이 더해집니다. v26부터 **6종 바이옴 일러스트 배경(assets/bg_*.jpg — v25 크리스프 세로 경계 와이프 유지, 가로 패럴랙스 타일링·미러 이음매) + 오리지널 구조물·방해물 3종(기둥 위 지상 패트롤 · 물속 헤엄 방해물 · 공중 부유 도깨비불) + 새 단락 5종(patrolPillars·swimmerCrossing·ghostGap·skyTower·gauntlet)**이 더해집니다. v27부터 **수면·용암 뗏목(surfaceRaft — 물/용암 표면 바로 위 6px에 떠 있는 안전한 일방통행 발판) · 새 단락 4종(raftCrossing·doubleDeckPlanks·thinPillarRun·skyRaftCombo, 18→22종) · 밤송이(지상 패트롤)·도깨비불(공중 부유) 여유 완화(넓은 기둥·끝 여백 48px·감속·끝점 정지 0.5초 / 느린 주기 6.5~8.5초·작은 진폭·높은 배치) · 바이옴 경계 페더드 알파 와이프(240px 폭, 딱딱한 세로선·흰 띠 제거)**가 더해집니다. v28부터 **바이옴 경계 겹침 제거(각 바이옴은 자기 영역에만·경계에서만 좁은 소프트 와이프) · 버섯 바운스↔도깨비불 궤적 완전 분리 · 양방향 롤러(컨베이어) 뗏목(>>>/+1 · <<</-1, 흐르는 화살표·회전 드럼) · 낙석 두 명 트리거(두 원숭이 모두 근처에 오면 흔들림)**에 이어, v29부터 **신규 오리지널 스킨 5종(🐸 개구리 우비 · 👨‍🍳 요리사 · 🧙 마법사 · 🛡️ 기사 · 🎅 산타 — P1/P2 10장, 총 10종) · 로비 스킨 모달 2줄 그리드(PC·모바일 5열 × 2줄)**, v30부터 **원숭이 털 색깔(Fur Color) 시스템 — 스킨마다 어울리는 고유 기본 털 색 10종(`defaultFur`) + 자유 팔레트 10색(런타임 마스크 캔버스 리컬러로 의상·얼굴·윤곽선은 그대로) · 웅덩이 좌우 끝을 고정 기둥 벽면에 빈 틈 없이 밀착 + 수직 바위 테두리 캡 · 바이옴 전환을 더 부드럽게(알파 페더 총 136px · 하늘색 보간 대기 워시 ±176px · 중간 톤 미스트 베일 ±96px · 깜빡임 0) · 롤러(컨베이어) 위의 모든 활성 원숭이가 차례와 무관하게 벨트 방향으로 이동**이 더해집니다. v31부터 **바나나 겹침 정리(배치 가드·최종 안전 패스로 중심 간격 34px 보장, 배치 간격은 그대로) · ✨ 황금 바나나 & 로프 피버(8번째마다 황금 바나나 — 회복 3배 · +50점 · 5초 금빛 고무줄 피버, 시드·id 결정적이라 온라인 2인 동기화) · 오리지널 바이옴 순서 개편(초록 정글→노을 화산→빙하 협곡→단풍 계곡→구름 벚꽃봉→달빛 유적) · 세련된 글래스모픽 로비 전면 개편(v30 앱 아이콘 로고 · 일러스트 정글 프리뷰 · 겹침 없는 스킨 태그/버튼 바 · 위계 있는 CTA · 푸터)**에 이어, v32부터 **우주비행사 스킨을 스페셜(유료) 티어로 예약하고 3,000점 자리를 새 기본 스킨 👒 밀짚모자(strawhat — P1 빨간 리본 / P2 파란 리본 · 기본 털색 골든 허니 · 전용 털 마스크)로 교체 · 메인 페이지(로비)를 보드판 카드 박스 없이 100vw×100dvh 풀블리드 정글 배경 위에 떠 있는 앱 커버 타이틀 화면으로 전면 개편(떠 있는 상단 필 · 골든 타이틀 락업 · 열린 무대의 두 원숭이 · 슬림 유리 도크 · 햇살·꽃가루 모션)**이 더해집니다. v33부터 **1인 모드 원숭이 위 P1·P2 라벨 제거(차례 표시 ▼ 는 유지) · 온라인 2인은 원숭이 위에 호스트·게스트의 실제 닉네임 이름표(반투명 둥근 알약 · 굵은 글씨 외곽선 · 8글자 말줄임 · 나란히 서면 좌우로 벌려 겹침 방지) · 로비 미리보기 알약의 P1·P2 태그 제거**가 더해집니다. v36부터 **물에 빠지면 물속 매달림(공중 매달림과 같은 작은 `구해줘!!` · 축 늘어진 줄 · 자력 점프 불가 · 파트너 점프 구출 · 구출될 때까지 기포/꼬르륵 지속, 둘 다 빠지면 하트 소모 없이 체크포인트 안전 리셋) · 스페셜 스킨 착지 버스트 50% 축소·원숭이 뒤 레이어**가 더해집니다. v37부터 **🧪 테스트 시작 점수 모드(`?start=10000` · `?start=13000` — 그 점수의 난이도 구간·바이옴에서 실제 생성기로 시작, 안전한 평지 발판, 랭킹·최고기록 미반영) · 스페셜 커플 스킨 6종(12장) 털 색 리컬러(전용 `sp_*_mask.png` — 모달·로비·인게임) · 루돌프 커플 반짝이는 빨간 코 · 2P 이름표 경량 플로팅 텍스트(저역통과 lerp·고정 레인) · 사라지는 발판 초반 완화(Lv.1 ×1.70 → Lv.8 ×1.0, 2P ×1.3) · 2P 고스트 바나나 스냅샷 레이스 수정 · 드라큘라 커플 여성 스프라이트 교체**가 더해집니다. v39에서 **전 스킨 34장 털 색 마스크 정밀 검수·재생성 + `tintWithMask` 소프트 알파·잉크 어둠 보존 + 루돌프 빨간 코 모달 위치 수정**에 이어, v40부터 **1만 점 이후(Lv.6~8) 전용 신규 인터랙티브 기믹 5종 — ① 진자 그네 발판(상단 앵커·밧줄·점선 스윙 궤적, 스윙 접선 속도 이어받기) ② 물리 시소 발판(삼각 받침 위 판자, 밟은 위치 토크로 ±25° 기울기·복원 스프링·높은 끝 점프 반발) ③ 바람·상승 기류(반투명 리본·화살표·잎 스트릭, 상승 기류 절벽과 측풍 긴 틈) ④ 박자 점멸 발판(A조 호박 ▲ / B조 민트 ●, 2.3~2.6초 교대·0.6초 경고 점멸·0.35초 페이드인, 하단 박자 링) ⑤ 짚라인 레일(기둥·케이블·도르래, 잡으면 가속 활강·중간 점프/끝단 포물선 발사)** + **2종 결합 콤보 3종(시소→박자·상승 기류→짚라인·그네→시소)**, 그리고 차례 표시에서 '홀드 중!' 텍스트 제거(▼ 마커 유지)**가 더해집니다. v41에서 **전 스킨 34장 종이인형 레이어 분리(`*_fur.png` + `*_overlay.png`)·낙석 흔들림 예고 부스러기**에 이어, v42부터 **측풍 강화 · 시소 끝단 미끄러짐 이탈 · 박자 점멸 교집합 +0.5초(+2P +0.35초·코요테 0.12초) · 기믹 믹스 배치 · 2P 네트워크 여유 배율(그네 주기×1.2·착지 +10px·시소 감속×0.78·짚라인 잡기 +12px) · 확정 메인 BGM(`assets/bgm_main.mp3`, Web Audio 2.0초 겹침 무한 루프) · 인게임/로비 사운드 설정 패널(BGM·SFX 슬라이더·빠른 음소거·localStorage 저장)**이 더해집니다. v43부터 **1만 점 이후(Lv.6~8) 전용 협동·구출 구간 4종 — 🪝 번지 드롭 & 구출 도약 · 🪃 닻 & 번지 슬링샷 · ⚖️ 압력 패드 승강 다리 · 🌊 물길 보물 구조 루트(?coop=1 체험 링크)** + **사운드 패널 뮤트 아이콘 시인성 수정(밝은 크림 SVG 스피커 · 음소거 시 코랄 틴트/✕)**가 더해집니다. v44부터 **한복 커플 · 드라큘라 커플(고양이 눈) 4색 네이티브 완성 스프라이트 16장 적용**(스크립트 HSL 틴팅 대신 색별 완성 PNG를 로비·모달·인게임에 직접 그리기 · 스킨 모달에서 전용 4색 스와치 `기본 · 핫핑크 · 스카이 · 화이트` + `🎨 전용 완성 컬러 (4종)` 배지, 다른 스킨은 기존 20색 팔레트 유지)이 더해집니다.

배포 주소: https://jinsoo-ai.github.io/monkey-jump/ (v83 최신: `?v=20270102v83` · ⚡ v83 렌더렉 4종(DPR 캡 2 · 최고기록 1.5초 스로틀 · 그라데이션 캐시 16.94→0.00개/프레임 · 인게임 backdrop-filter 제거) + 2인 완전 동기화(NTP식 RTT 시계 · snap.rk 중복 이벤트 수정 · 이산 기믹 즉시 스냅샷 · pos 30Hz) + WebRTC DataChannel P2P 직통(pos 비신뢰/rel 신뢰 · Supabase 자동 폴백) · 📲 v82 웹 OTA(240 files · 15.06 MiB · Play 정책 준수 로컬 캐시 · `server.url` 미사용 · 고정 HTTPS 매니페스트 · SHA-256 전수 검증 · 원자 교체 · 부팅 헬스체크 자동 롤백 · `OtaManager.java`) + Google Play 공식 인앱 업데이트(Immediate · `InAppUpdateHelper.java` · `app-update:2.1.0`) · `MainActivity` 템플릿/`patch-android.mjs` 셸 `6 (1.5.0)` · 📲 v82 웹 OTA(`ota-manifest.json` 240 files · 15.06 MiB · Play 정책 준수 로컬 캐시 · `server.url` 미사용 · 고정 HTTPS 매니페스트 · SHA-256 전수 검증 · 원자 교체 · 부팅 헬스체크 자동 롤백 · `OtaManager.java`) + Google Play 공식 인앱 업데이트(Immediate · `InAppUpdateHelper.java` · `app-update:2.1.0`) · `MainActivity` 템플릿/`patch-android.mjs` 셸 `6 (1.5.0)` · 📲 v82 웹 OTA(`ota-manifest.json` 240 files · 15.06 MiB · Play 정책 준수 로컬 캐시 · `server.url` 미사용 · 고정 HTTPS 매니페스트 · SHA-256 전수 검증 · 원자 교체 · 부팅 헬스체크 자동 롤백 · `OtaManager.java`) + Google Play 공식 인앱 업데이트(Immediate · `InAppUpdateHelper.java` · `app-update:2.1.0`) · `MainActivity` 템플릿/`patch-android.mjs` 셸 `6 (1.5.0)` · 🏆 v81 랭킹 성별 수정 — 게임오버 제출에 실제 성별 `p_gender`(10인자 → 미적용 SQL 404/400 시 9인자 자동 폴백) · 랭킹 시상대·리스트 `rankRowGender` (row.gender 우선 · 내 행 spGender · 남의 행 `'m'` · `mode==='coop'→'f'` 하드코딩 제거) · 🔇 v81 앱 최소화·백그라운드에서 BGM·'어이!' 정지·복귀(`Audio.suspendForBackground`/`resumeFromBackground` · visibilitychange·pagehide/pageshow·freeze/resume · `__MJ.setAppBackground` · MainActivity `onPause`/`onResume`) · 🛠️ v80 2인 원격 원숭이 땅박힘 수정(낙하 Y 예측 45ms 캡 + 고체 발판 바닥·옆벽 클램프) · 🧱 v80 돌다리 2인 동기화(게스트 단독 착지 claim→호스트 touchCrumble · 상태 패킷 폴백 · break/revive evt 즉시 전파) + 2인 유지시간 ×1.75·하한 2.20초(Lv.1 2.83초) · ⚡ v79 2인 협동 렉 줄이기 1단계 — 스냅샷 바나나 `b` 10Hz 제거 + `bd` 델타 + 2.5초 풀싱크 · state 패킷 252→92B(20Hz 4.92→1.80KB/s) · 90ms 속도 예측 보간 · `makeSnapshot` `ss` 중복 키 수정(`st0`) · ✨ v78 주아체(Jua, SIL OFL 1.1) 로컬 번들·가짜 굵기(faux bold) 차단·캔버스 400 통일(#37303 · #37339) · 🏆 v78 랭킹 배지 7종(시상대 1·2·3위 리본 · 시상대 전 시즌 1/2/3위 · 4위 이하 행 전 시즌 배지) 상하·좌우 정중앙 픽셀 실측 보정(#37277 · #37292) · 🏆 v77 주간 랭킹 시상대 '전 시즌' 배지 세로 정렬 — 1·2·3위 순위 리본 바로 아래(#37137) · 🛝 v76 투석기 용암 협곡 진입부 완만한 경사로(ramp, 약 18.4°) — prev 휴식↔투석기 절벽 단차(1~48px) 제거(#31996 · #32008) + 🧗 벽 앞 상승 점프 수평 추진 보존(벽에 막혀도 vy<0 동안 vx 유지 → 발이 윗면을 넘는 순간 올라탐 · 소프트락 수정) · 🎨 v75 게임오버 시안 A(밝은 크림·골드 통일형) 리뉴얼🎨 v75 게임오버 시안 A(밝은 크림·골드 통일형) 리뉴얼 + `광고 보고 이어하기` 1/1 알약 배지 + 보상형 부활 하트 3개 전체 회복(#31273 · #31333) · 📺 v74 광고 보고 이어하기 고착 수정(전면광고 종료 즉시 `State.interstitialBusy` 해제 + `updateGameOverReviveUI()` · 성공·실패·거부·예외·15s 무응답 타임아웃 전부 · 온라인 배리어 광고 실패 롤백) · 🐡 v74 물속 가시복어 벽·기둥 통과 수정(`addSwimmersForPool` 이 수면 아래 밴드와 겹치는 솔리드 기둥·벽을 빼고 열린 물 구간에만 배치 · 시각 반폭 26px + 여유 28px · `sanitizeSwimmers`) · 🎨 v73 인게임 HUD 버튼 3종(`스피커 · X · ?`) 크림·골드 3D 원형 버튼(음소거 `.muted` 차분한 베이지/그레이 + 사선) · 🗣️ v73 여자 캐릭터 전용 `'어이!'` 보이스 `eoi_f.mp3`(성별 라우팅 `'f'`=eoi_f.mp3 · `'m'`=eoi.mp3) · 🛠️ v73 1인 모드 터치 고착 수정(`pointercancel`·`lostpointercapture`·`touchcancel`·`visibilitychange`·`blur` 해제 + pointerdown 잔류 포인터 가드) · 🔕 v72 구출 토스트 제거(`한 원숭이가 다른 원숭이를 구출했어요!` — `구출!` 플로팅·분홍 버스트·효과음·물리 유지) · 🏷️ v72 랭킹 빈 상태 안내문 `.rank-empty` keep-all(`등록됩니/다.` 1글자 줄바꿈 수정) · 📢 v71 비공개 테스트 공지사항 팝업(시안 1 · `2027년 1월 중순 예정` · `오늘 하루 보지 않기`) · 🚪 v71 인게임 X 나가기 확인 팝업(시안 2 · 1인 안전 일시정지 · `네`/`아니오`) · ✏️ `해적 캡틴` 오타 수정 · 랭킹 하단 `keep-all` · 🌐 `privacy.html`·`account-delete.html` GitHub Pages 공개 · 🪈 v70 메인 로비 전용 BGM 분리(`bgm_lobby.mp3` ↔ `bgm_main.mp3` 0.5초 크로스페이드) · 🖼️ v70 획득처 팝업 최신 원화 통일·`미리보기` 배지 제거·두 캐릭터 정중앙 · 🐵 v69 모바일 로비 리뉴얼(다리 올리기·원숭이 크게·시안 B 하단 플레이 바) · ✨ v69 명패 빛줄기 위·아래 보라 통일 · 로비 `다음 ???` 삭제 · 🍌 인게임 바나나 시안 B 스프라이트 · 스페셜 1인 같은 성별 · ✨ v68 명패 빛 양끝 그라데이션·둥근 모서리 곡률 일치(#29506): "빛줄기가 양끝단 그라데이션식으로 되었으면 좋겠는데 어때??" — v67 단일 줄기 SVG 경로(a 반시계 · b 시계) 위에 동심 5층 dash 스택(l1 30px 0.14 → 23px 0.28 → 17px 0.50 → 11px 0.78 → l5 5px 1.0 순백/크림 코어 · offset=(Cmax+Ci)/2−t·L 로 5층 중심 일치)을 겹쳐 양끝이 스르르 사라지고 가운데만 밝은 하나의 혜성으로 완성 · 모서리는 명패 실제 border-radius(보더 안쪽 보정) A(arc) 둥근 경로 · 스페셜 카드 6장·획득처 팝업·랭킹 1·2·3위 전부 · 42% TR 호 중점 도착 / 44% 별 피크 / 48% 페이드 리듬 유지 · ✨ v67 단일 줄기 혜성 테두리 빛(#29458): 명패 빛을 실제 픽셀 크기(W×H) viewBox 의 SVG 경로 2개(아래→오른 a · 왼→위 b) + 짧은 대시 1개(18px)로 교체 — 모서리(BR=W/(W+H)·TL=H/(W+H))를 한 조각이 연속으로 통과해 각 라인이 1줄기로 이어지고 42% TR에서 만나 44% 별 피크(구 v66 4세그먼트의 16~30% 두 줄기 겹침 제거) · 🏆 v67 주간 랭킹 `p_account_level` 전송: v66 SQL 적용 완료 · 게임오버 시점 계정 Lv.(정수 1~9999)를 `submit_monkey_weekly_score` 9번째 인자로 전송 · 🏆 v66 누적 점수 계정 레벨링(#29236): 1만 단위 1레벨 + 레벨마다 20% 복리(`accountXpForLevel` = round(10000×1.2^(lv-1)) · 게임오버마다 그 판 최종 점수(2인=×2)를 EXP로 합산 `mj_account_xp_v66` · 로비 Lv. 칩+미니 EXP 바 · 게임오버 +EXP 카드/진행 바/`LEVEL UP! Lv.X → Lv.Y` · 랭킹 내 행 Lv.N, 남의 행은 `account_level` 있으면 Lv.N 없으면 `구간 N` 하위 호환 · 인게임 난이도는 `구간 N` 표기 · `?v66demo=1` 데모) · ✨ v66 두 갈래 명패 빛 동시(#29252): CSS 빔 세그먼트(반시계 아래→오른 · 시계 왼→위)가 함께 출발해 42% 오른쪽 위 모서리에서 만나 44% 별 피크 · 🖼️ v66 커버·아이콘 5종 우주비행사 최신본(#29264) · ✨ v65 명판 빛 모션 리듬 동기화(#29181): 랭킹 1·2·3위 명판·스페셜 카드 6장·획득처 팝업의 글씨 스윕·테두리 BL→TR 빛·모서리 4각 별이 같은 `--v64-d`(1위 −0.46/2위 −0.92/3위 −1.38s · 카드 0/−0.46/…/−2.30s)와 같은 42%(빛 띠가 글씨 오른쪽 끝 도달 = 테두리 TR 도착)/44%(별 피크) 순간에 맞물림 · v64 스페셜 `○○(남)`/`○○(여)` 표기·`Set` 표기(`specialSkinDisplayName`) · 명패 빛 모션(글씨 왼→오른 스윕 + 테두리 BL→TR 두 갈래 빛 + 모서리 4각 별 반짝임, 스페셜 6장·랭킹 1·2·3위·획득처 팝업) · 6장 1줄/명패 높이 통일 · 획득처 팝업 성별 배지 제거→남+여 두 캐릭터 동시 노출·`한복 Set` 명패 · 룰렛 0.1%·초대 3명 보상 남+여 동시 노출 · 상점 `Set` 배지·남+여 2마리 썸네일·`스페셜 스킨 Set` · Set 구매 후 성별 변경 자동 해금 · `?unlock=1` 배너 축약 · 첫 프로필 성별 카드 스카이블루/코랄핑크 · 일반 바나나 `바나나 +1` 플로팅 텍스트 제거 · 👑 v63 스페셜 6종 테마배경 카드 + 딥퍼플 벨벳 명패 + 밝은 연보라 `.sp-rare-name.on-dark` · `남·여` 삭제 → `남자 | 여자` 단독(1마리) · 스페셜 6종 전부 잠금(`unlockedForTest:false`)·`?unlock=1` 세션 해금·잠긴 카드 클릭 획득처 안내 팝업 · 첫 접속 프로필 설정(닉네임+성별 첫 1회 무료, `genderChosen`) · 상점 성별권 `남자 ↔ 여자`·스페셜 단품 선택 구매 · `.rank-me` keep-all · ⚡ v62: `?v=20261225v62` · ✨ v62 전 화면 OS 이모티콘 0개(3D PNG 17종 + 카툰 SVG 세트) · 스페셜 스킨명 연보라 반짝이 `.sp-rare-name` · 스킨명 앞 이모티콘 제거 · 메인 로비 부제 제거 · 대리석 명판 5~6글자 안 잘림 · 얼굴색 안내 `keep-all` · 🏆 v61 최신: `?v=20261225v61` · 🏆 v61 랭킹 시상대 명판·머리 위 1·2·3위 리본 · ✏️ 닉네임 변경권 ₩600(최초 1회 무료) · 🍌 룰렛 1,000 황금 왕관 바나나 · 🎛️ 하단 3D 버튼·모달 3D 제목 아이콘 · 🃏 잠긴 스킨 실루엣 `???`(2,000점 간격) · 🔇 털 색 잠금 UI음 `uiDenied` · 🎪 v60 골든 쇼타임 룰렛(로열 백작 커플 0.1% 실연결) · 🐡 뾰로통 가시복어 · ☀️ 햇살 정글 하늘 로비(3D 아이콘 6종) · 🎨 크림·골드·우드 모달 통일 · 🐢 점프 −10% · 🔇 v59 화면 밖 간헐천·박자 발판·낙석·사라지는 발판 효과음 컬링(#28087) · 🎨 v58 로비 상단 1줄 슬림 HUD + 좌·우 정사각형 핵심 메뉴 레일 · 🎨 v57 기본 스킨 20마리 털 마스크 정밀 재정비 · 🤝 v56 친구 초대 모의 체험(저장·RPC 0): `&v56demo=1` · 초대 링크 예시: `?ref=MJ7K2P9Q` · 🎟️ v55 쿠폰 모의 체험(저장·RPC 0): `&v55demo=1` · 🎟️ 관리자 쿠폰 발급 페이지: `admin.html` (데모: `admin.html?demo=1`, 비밀번호 `demo`) · 🎨 v54 얼굴색/변경권/룰렛 데모(저장값·장수·지갑 미변경): `&v54demo=1` · 얼굴색 데모: `&v54demo=1&face=lavender` · 학습 밴드 바로 보기: `&start=2000` · `&start=4000` · `&start=6000` · 1만 점+ 기믹: `&start=10000` · 콤보: `&start=13000` · 🤝 협동·구출 4종: `&coop=1` · 🔴🔵 색 스위치: `&color=1` / `&color=blue` · 🌋 투석기 용암 협곡: `&catapult=1` · 🌋 쌍둥이 기둥 용암 협곡: `&twin=1` / `&start=twin` · 🌋 낙석 왼쪽 기둥: `&twin=1&rock=L` · 🔗 동기화 이동 단차: `&sync=1` / `&start=sync` · ⬆️⬇️ 엇박자 상하 미니 스텝: `&elev=1` / `&start=elev` · 🏆 v53 주간 TOP50 포디움 데모(프로덕션 쓰기 0): `&v53demo=1` · 🔓 v53 20색 전체 해금 테스트: `&unlock=1`)

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 화면 구조(로비·미니멀 HUD·도움말 팝오버·결과·v19 자동매칭/상호 동의 다시하기 UI·v30 털 색깔 팔레트 바)와 OG 공유 메타 태그 — v7에서 점프 버튼 제거, v8에서 하단 바 제거 (v33: 캐시 `?v=20261223v33` · 로비 미리보기 알약 `P1·P2` 태그 제거 · v32 풀스크린 앱 커버 타이틀 로비 · 골든 타이틀 락업 · 슬림 유리 도크 · HUD 피버 칩) |
| `style.css` | UI 스타일 (PC/모바일 반응형, 따뜻한 가을 숲 테마) |
| `engine.js` | 순수 게임 엔진 — **v22: 분기(branch)·표지판(hint) 완전 제거 · 시드 기반 다채로운 섹션 믹스(7종: warmup·mushroom·smallMoving·crumble + 콤보 mushMoving·crumbleMush·stairs, 연속 동일 금지) · 물리 전조(입구 버섯+위로 솟는 바나나 아치·왕복 예고 무빙·단독 크럼블 예고)**, **v17: 무한 스테이지(시드 mulberry32 절차 생성·뒤쪽 발판 정리)·거리 점수(1점=25px)·구간별 난이도(0~1,000 Lv.1 → 이후 2,000점마다 +1)·물리 도달 가능성 검증·슬링샷 로프(줄 당겨 던지기)·기둥 몸통 벽 충돌 수정**, **v16: 25,200px 대장정 Stage 1·사라지는 발판(crumble)·점프 버섯(mushroom)·윗길/아랫길 분기 4곳·하트 밸런스 재조정**, 홀드 점프 물리, 턴 교대 규칙(구출 후 발이 붙은 구출된 원숭이에게 턴), "어이!" 이벤트, 고무줄 장력·매달림·구출, **v14: Stage 1~5를 하나로 통합한 심리스 Stage 1 '빛깔 정글 대장정'** (가을 낮 숲→황혼 노을 숲→안개 청록 숲→별빛 밤 숲→황금 구름 정상, 고저차 340px·숨겨진 체크포인트 11개·바나나 115개), **v15: 하트 3개 생명력(시간 가속 감소·바나나 회복·부활 시 하트 1개 소모·게임 오버 판정)**, AI 파트너·점프 예측 (DOM 비의존) |
| `game.js` | 렌더링(**v22: 안내 표지판(drawHintSign) 제거 — 발판 배치 자체가 다음 패턴을 암시**, **v17: 거리 점수·최고 기록·Lv. HUD · 난이도 돌파 배지 · 6번째 테마 벚꽃 숲 순환 크로스페이드 · 게임오버 최종 점수/최고 기록/달성 난이도**, **v16: 금 간 판자·점프 버섯·찌그러짐 애니메이션·`playMushroomBounce`·부서짐 파티클·심플 HUD**, v12 고퀄 2D 카툰 원숭이 일러스트 스프라이트 · **v14: X 진행률에 따라 가을→황혼→청록→별빛→황금 배경 테마가 경계 부근에서 끊김 없이 크로스페이드** · 카툰 발판 · 흰색 테이퍼드 궤적 · 체크포인트 깃발 그래픽 숨김), **v14: 지면(발판) 기준 부드러운 cam.y 추적(고저차 340px 대응·같은 높이 점프 중 출렁임 0)**, **v15: 상단 하트 3개 실시간 게이지·회복 반짝임·위험 맥박·게임 오버 화면(💔 생명력이 다했어요!)**, 플레이어별 중앙 카메라, 입력, Web Audio 신스 효과음 + “어이!” TTS 사운드, UI, Supabase Realtime 멀티플레이 |
| `assets/bg_{jungle,maple,graveyard,pinkpeaks,snowglacier,volcano}.jpg` | **v26 바이옴 일러스트 배경 6장** (1280×720 JPEG q82, 장당 71~125KB · 합계 약 583KB — 모바일 로딩용 최적화). v25의 크리스프 세로 경계 와이프를 그대로 두고 경계 슬래브별로 해당 바이옴 일러스트를 패럴랙스 가로 타일링(홀수 타일 좌우 반전 + 이음매 옅은 안개 띠)해 그립니다. 로드 전/실패 시에는 기존 벡터 배경으로 폴백합니다 |
| `assets/skin_{explorer,pirate,frog,chef,ninja,wizard,strawhat,knight,santa,royal}_{p1,p2}.png` | **오리지널 캐릭터 스킨 10종 × P1/P2 = 20장** (256×256 투명 PNG. v18 5종 — 탐험가·해적 캡틴·닌자·~~우주비행사~~(v32에서 스페셜 예약) / v29 신규 5종 — 개구리 우비·요리사·마법사·기사·산타 / v32 — 3,000점 자리에 **👒 밀짚모자(strawhat)** 신설, P1 빨간 리본 / P2 파란 리본 · 기본 털색 골든 허니). 파일당 59~72KB. `assets/monkey_p1.png`·`monkey_p2.png`는 탐험가 스프라이트의 사본(호환용). 로드 전/실패 시에는 코드 도형 벡터 원숭이(클로버 없음)가 폴백으로 그려집니다 |
| `supabase_leaderboard.sql` | **v18 월간 시즌 랭킹 SQL** — `monkey_jump_scores` 테이블·인덱스·RLS(공개 읽기)·RPC `submit_monkey_score` / `get_monkey_leaderboard`. Supabase SQL Editor에서 실행하면 게임의 🏆 시즌 랭킹이 즉시 실시간으로 동작합니다(실행 전에는 로컬 기록으로 조용히 폴백) |
| `assets/skin_{explorer,pirate,frog,chef,ninja,wizard,strawhat,knight,santa,royal,astro}_{p1,p2}_{fur,overlay}.png` · `assets/sp_*_{m,f}_{fur,overlay}.png` | **v41 종이인형 레이어 34장 × 2 = 68장** (256×256 RGBA). `*_fur.png` = 색이 바뀌는 털 영역만(머리·가발·귀 바깥·맨털 팔·다리·꼬리) → 털 색 리컬러(명암·잉크 어둠 보존), `*_overlay.png` = 절대 변색되면 안 되는 모든 픽셀(얼굴·눈·입 안·귀 안·코·볼터치·손·손가락·발·발가락·모든 의상/모자/헬멧/장식) → 리컬러한 fur 위에 변색 없이 그대로 덮음. 합성 순서 ① fur 리컬러 → ② overlay 그대로 → ③ VFX(루돌프 빨간 코 등). v39까지의 `*_mask.png` 34장은 제거. 로드 전/실패 시에는 원본 이미지로 폴백 |
| `assets/native/{hanbok,dracula}_{m,f}_{brown,hotpink,sky,white}.png` | **v44 네이티브 완성 컬러 스프라이트 16장** (256×256 RGBA, 소스 512×512 `#00FF00` 크로마키 추출 · 초록 스필 0 · 기존과 동일 발밑 기준선). 한복·드라큘라(고양이 눈) 커플을 틴팅 없이 색별 완성 아트로 직접 그립니다. 기본 갈색 4장은 `assets/sp_{hanbok,dracula}_{m,f}.png` 로도 복사 |
| `assets/monkey_p1.png` · `assets/monkey_p2.png` | (호환용) v18 탐험가 스프라이트 사본 — 256×256 투명 PNG |
| `eoi.mp3` | “어이!” 성급한 입력 경고 음성 (TTS로 생성, 남자 캐릭터 기본 · 재생 실패 시 Web Audio 2음절 효과음 폴백) |
| `eoi_f.mp3` | **v73 여자 캐릭터 전용 “어이!” 보이스** (승인 시안 A `downloads/mj_v73_eoi/eoi_a_warm.mp3` 원본 그대로 · 4,432B · 0.313s · +4.5반음 따뜻한 여성 톤 · 기존 `eoi.mp3` 무변경 보존) |
| `assets/bgm_main.mp3` | **v42 확정 메인 BGM** (137.5초 · 1.9MB · F장조 104 BPM · 앞 2초 qsin 페이드인·뒤 2초 qsin 페이드아웃). Web Audio 로 디코드해 종료 2.0초 전(`duration − 2.0`)에 다음 트랙을 절대 시각으로 예약 → 끝 2초 페이드아웃과 다음 처음 2초 페이드인이 정확히 2.0초 겹치는 끊김 없는 무한 루프(디코드 실패 시 HTMLAudioElement `loop=true` 폴백) |
| `assets/fonts/Jua-Regular.woff2` · `assets/fonts/OFL.txt` | **v78 주아체(Jua, SIL OFL 1.1) 로컬 번들** — Google Fonts `ofl/jua` 원본 `Jua-Regular.ttf`(2,119,352B · 글리프 2,520 · 한글 2,367자·자모 51자)를 fontTools로 WOFF2 변환(**369,064B**) · `@font-face { font-family: 'Jua'; font-weight: 400; font-style: normal; font-display: swap; }` 로컬(`assets/fonts/Jua-Regular.woff2?v=20261230v78`) 로드 · `font-synthesis: none` 가짜 굵기 차단 · 라이선스 `OFL.txt` 동봉 |
| `og-image.png` | 카카오톡 공유용 대표 이미지 (1200×630, 도트 스타일) |
| `assets/diff/sp_{hanbok,dracula,rudolph,gentleman,royal,astro}_{m,f}_smask.png` · `assets/diff/skin_{explorer,pirate,frog,chef,ninja,wizard,strawhat,knight,santa,royal}_{p1,p2}_smask.png` | **v54 정밀 얼굴(피부) 마스크 32장** (256×256 L 그레이스케일 · 소프트 알파). dmask와 독립으로 얼굴·귀·손·발(기본 스킨은 배 제외)의 실제 피부 픽셀만 표시 — 눈·입/혀·볼터치·털·모자·드레스·금박·비녀·망토/왕관·헬멧·뿔 0%(번짐 0). `FACE_TONE_REF` 실측 `ref_lum`으로 캐릭터별 명암을 정규화해 8색 프리셋과 자유 합성 |
| `assets/ui/podium_hof_bg.jpg` | **v54 명예의 전당 시상식 무대 배경** (960×540 JPEG · 붉은 벨벳 커튼 + 황금 월계관 아치 + 스포트라이트 + 금가루). 랭킹 모달 `#rank-podium` 배경(`center 28% / cover` · `?v=20261224v54`) |
| `ota-manifest.json` | **v82 웹 OTA 매니페스트** — `node mobile/scripts/build-ota-manifest.mjs` 가 생성. `schema:1` · `version:'v82'` · `cacheBust:'20261231v82'` · `minNativeVersionCode:6` · 240 files(15.06 MiB)의 sha256·size. `prepare-web.mjs` 가 `mobile/www/ota-manifest.json` 으로도 복사해 APK 번들 기준선으로 쓴다 |
| `mobile/android-templates/{MainActivity,OtaManager,InAppUpdateHelper}.java` | **v82 Android 셸 Java 템플릿** — `patch-android.mjs` 가 `__PACKAGE__` → `com.jjai.monkeyjump` 치환 후 복사. 풀스크린+백그라운드 오디오(기존) · 로컬 캐시형 웹 OTA(고정 HTTPS 매니페스트 · 델타 다운로드 · SHA-256 전수 검증 · 원자 교체 · 2회 부팅 실패 자동 롤백) · Play 인앱 업데이트(Immediate) |
| `mobile/scripts/build-ota-manifest.mjs` · `web-assets.mjs` | **v82 OTA 매니페스트 생성기 + 공통 화이트리스트** — `prepare-web.mjs` 와 같은 목록을 공유하고 허용 확장자([html,js,css,json,webmanifest,png,jpg,jpeg,webp,svg,mp3,woff2,txt,ico])·금지 파일을 검증한다. 웹 수정 후 이 스크립트로 매니페스트를 다시 만들어 푸시하면 Play 심사 없이 앱에 반영된다 |
| `bridges.js` | **v54 출시 브리지 추상화(모의 체험)** — `window.AdBridge`(`isMock:true` · `rewarded({placement})` · `interstitial({placement})` · `isRewardedReady()`) / `window.StoreBridge`(`isMock:true` · `products` · `purchase(id)` · `restore()`). **실제 AdMob SDK·Google Play 결제 호출 0** — Capacitor/AdMob/Play Billing 패키징 시 이 파일 하나만 교체하면 게임 코드는 그대로 동작합니다. UI에는 "출시 준비 중 · 모의 체험" 안내 표시 |
| `admin.html` | **v55 관리자 전용 쿠폰 발급 페이지** — 다크 에메랄드-골드 모바일 친화 UI(390×844 대응) · 관리자 비밀번호 **세션 메모리 보관**(localStorage 저장 0) · 새 쿠폰 발급 폼(보상 6종 · 🎲 랜덤 코드 `MJ-XXXX-XXXX` · 최대 사용 횟수 `0`=무제한 · 만료일 · 메모) · 발급 즉시 카톡 복붙용 한 줄(`[몽키 점프 선물] 쿠폰 코드: … / 상점 하단에서 입력하세요!`) 복사 · 발급 목록(코드·보상·사용/최대·만료·메모·상태 배지·ON/OFF 토글·복사) · `?demo=1` 모의 모드(비밀번호 `demo` · 실DB 호출 0) |
| `supabase/v56_referrals.sql` | **v56 🤝 친구 초대 리워드 Supabase SQL** — `monkey_referral_profiles`(device_id PK · ref_code unique `^[A-Z0-9]{6,12}$` · completed_count · month_key/month_count(KST 월 10명) · claimed_tickets · skin_milestone_claimed) · `monkey_referrals`(referrer_device_id → profiles · referee_device_id **unique = 기기당 평생 1회** · ref_code · referee_ticket_claimed) 둘 다 RLS ON + anon/authenticated revoke all · security definer RPC 4종 `get_or_create_monkey_referral(p_device_id, p_nickname)` / `complete_monkey_referral(p_ref_code, p_referee_device_id, p_nickname)`(FOR UPDATE 행 잠금 · self_referral/not_found/already_referred/month_limit 검사 · 추천인 completed_count·month_count +1 · 친구에게 `ticket:1`) / `claim_monkey_referral_rewards(p_device_id)`(대기 가챠권 + 누적 3명 `sp_hanbok` 원자적 수령) / `get_monkey_referral_status(p_device_id)`. 적용: SQL Editor 에서 파일 실행(미적용 시 "초대 서버가 아직 준비 중이에요"로 무에러 안내) |
| `supabase/v55_coupons.sql` | **v55 🎟️ 쿠폰 / 선물 코드 Supabase SQL** — `monkey_admin_config`(관리자 비밀번호 SHA-256 해시만 · RLS ON · anon/authenticated revoke all) · `monkey_coupons`(대문자 영숫자+하이픈 코드 4~32자 · 보상 6종 `bananas/gacha_tickets/face_tickets/gender_tickets/skin/starter_bundle` · `max_uses` 0=무제한 · `expires_at` · `active` · `note`) · `monkey_coupon_redemptions`(`unique(code, device_id)` 중복 차단) · RPC `redeem_monkey_coupon`(행 잠금 FOR UPDATE · active/만료/횟수/중복 검사 · 사용횟수+1+기록) / `admin_create_coupon` / `admin_list_coupons`(최신 200건) / `admin_toggle_coupon`(p_admin_pw SHA-256 일치 검증 · 불일치 시 `invalid admin password`). 적용: Supabase SQL Editor에서 파일 실행 후 상단 안내 한 줄 `insert into public.monkey_admin_config values ('admin_pw_hash', encode(digest('여기에_원하는_비밀번호', 'sha256'), 'hex')) on conflict (key) do update set value_hash = excluded.value_hash;` 실행 |
| `supabase/v53_weekly_season.sql` | **v53 주간 시즌(월요일 00:00 KST 리셋) TOP50 SQL** — `monkey_weekly_scores`(시즌 `YYYY-Www` · 모드 solo/coop · 닉네임 · `skin_id`/`fur_id` · 점수 · tier · bananas · unique(season,mode,nickname)) · 인덱스 · RLS 공개 읽기 · RPC `submit_monkey_weekly_score`(최고 점수만 업서트) / `get_monkey_weekly_leaderboard(p_season,p_mode,p_limit)`. **적용 전에도 게임은 로컬 주간 기록으로 조용히 폴백**(기존 월간 `supabase_leaderboard.sql`과 공존 — 게임오버 시 주간+월간 모두 제출) |




## v83 — ⚡ 렌더렉 4종 최적화 + 2인 완전 동기화(NTP 시계·즉시 스냅샷·rock 버그) + WebRTC DataChannel P2P 직통(자동 폴백)

- **사용자 결정**: "2인모드는 완전 동기화가 되어야해" → **`v83+WebRTC 같이`** 선택으로 한 번에 진행.
- **캐시 버스팅**: `engine.js` `MJ.VERSION 'v83'` · `?v=20270102v83` (index 55 · game 38 · style 7 · manifest 2 · admin 6) · 구 `20261231v82` 활성 파일 0건 · `ota-manifest.json` 재생성 **240 files · 15.10 MiB · `minNativeVersionCode: 6`** (`6 (1.5.0)` 앱이 Play 재업로드 없이 웹 OTA 로 자동 수신).
- **① 기기 렌더/렉 최적화 4종**
  - 메인 캔버스 DPR 상한 3→2 (`fitCanvas`) — 390×844 × DPR 3 기기에서 1170×2532 → **780×1688 (−55.6% 픽셀)**. 룰렛 휠 캔버스는 3 유지.
  - 최고 기록: `updateHud()` 가 매 프레임 `saveBestScore()` 를 불러도 메모리(`State.bestScore`)와 스킨 해금 토스트는 즉시, localStorage 기록 + 로비 DOM 갱신은 **1.5초 스로틀**(`BEST_FLUSH_MS=1500`, 선두 coalesce) · 게임오버·결과·로비 복귀·`visibilitychange`·`pagehide`·`freeze` 에서 `flushBestScore()` 즉시 플러시. 실측: 240회 연속 상승(≈60Hz×4초 상당) 중 `localStorage.setItem` **0회** → 1.5초 후 1회, pagehide/gameOver/goHome 즉시 1회.
  - 그라데이션 캐시(`gradLinearCached` / `gradRadialCached`, 컨텍스트별 WeakMap+Map, 900항목 FIFO): 정적 발판·기둥·잔디캡·흙·판자·블루·동기화 단차 제외 이동체·수영장·물가·낙석·바나나·투석기·이음매 안개·비네트·반딧불까지 로컬 translate 좌표로 캐시. 실측(3초 창): v82 **16.94개/프레임** → v83 **0.00개/프레임** (정글 정지 상태 신규 생성 0, 재사용 2100/2.5초).
  - 인게임 HUD·토스트 5곳(`.hud-score-row`·`.hud-stats`·`.hud-test`·`.toast`·`.hud-peer-ai`)의 `backdrop-filter: blur()` 제거 → 반투명 배경·테두리로 대체(computed `backdropFilter === 'none'`).
- **② 2인 완전 동기화 기반**
  - NTP식 RTT 시계 동기(`ping`/`pong`, 호스트 world.time 회신 → 게스트는 최근 8표본 중 최저 RTT 3개 평균 offset). `engine.applySnapshot` 은 `world.time = snap.t` 덮어쓰기 대신 `world._netClock` 기반으로 부드럽게 추적(뒤로 점프 차단, 0.35초 이상 이탈·run/epoch/reseed 시 즉시 스냅). pong 없는 v82 호스트에서도 부드럽게 snap.t 로 수렴.
  - `snap.rk` 낙석 이벤트 중복 버그 수정: 상태를 리셋하기 전에 실제 prevSt 를 맵에 보존, 실제 전이에서만 `rockWobble/rockFall/rockShatter/rockRespawn` 1회 방출(`_evKey` 중복 차단).
  - 이산 기믹 전이 즉시 스냅샷: crumble(shake/break/revive) · rock · catapult(load/fire/yank/done) · colorPad · padPress/padRelease · bridgeUp/Down · anchorLock/Release 시 `hostRequestImmediateSnapshot(key)`(0.05초 키별 중복 차단).
  - state 전송 주기: WebRTC `pos` 오픈 시 **30Hz**, Supabase 폴백 **20Hz**.
- **③ WebRTC DataChannel P2P 직통 + Supabase 자동 폴백**
  - 시그널링은 기존 `mj-room-<code>` broadcast `'rtc'` 이벤트(`offer/answer/ice/ready`) — v82 클라이언트는 미지 이벤트로 무시(하위 호환).
  - 이중 DataChannel: **`pos`**(`ordered:false, maxRetransmits:0`) state/ping/pong · **`rel`**(`ordered:true`) world/evt/claim/start/ad/hello. 채널이 open 이 아니면 즉시 기존 Supabase broadcast 로 폴백.
  - 공용 STUN 2곳(`stun.l.google.com:19302`, `stun1.l.google.com:19302`)만 사용(TURN 자격증명 없음). 연결 실패·타임아웃(6초)·끊김 시 ICE restart/새 PC 로 최대 2회 재시도(백오프 0.9/1.8초) 후 `supabase-fallback` 상태로 무중단 유지. 상대 퇴장 시 `rtcClose()` 정리 + 기존처럼 AI 대타 전환.
  - 진단: `window.__MJ_NET_DEBUG`(mode `'webrtc'|'supabase'`, rttMs, clockOffsetMs, pos/rel 상태, rtcSent/Recv, supabase.sent, aiSub …) · `__MJ.v83` 검수 훅.
- **④ 검증 (Playwright · Node 22.12.0)**
  - **엔진 단위 19/19 PASS**: RTT 40~180ms+지터 스파이크 시뮬레이션에서 v82식 `snap.t` 덮어쓰기 대비 뒤로 점프 29회→0회, 추적 오차 평균 0.007초; pong 없는 v82 호스트 폴백 0점프; rock 전이 1회 방출·불변 스냅샷 0이벤트; padPress/bridgeUp/padRelease 1회.
  - **로컬 27/27 PASS** (`downloads/mj_v83/verify_v83_local.json`): DPR 캡, computed backdrop-filter none, 최고기록 스로틀/즉시 플러시 3경로, 그라데이션 캐시, 바이옴(정글·화산·빙하) 렌더, 즉시 스냅샷 스로틀, v80/v81/v82 회귀, 에러 0.
  - **2페이지 WebRTC 루프백 21/21 PASS** (`downloads/mj_v83/verify_v83_p2p.json`): 실제 `RTCPeerConnection` 연결 0.44초 · pos/rel 둘 다 open(`ordered:false,maxRetransmits:0` / `ordered:true`) · 2초 창 state 32Hz·world 10Hz 가 **Supabase 경유 0회**(mock 카운터 delta 0) · 시계 locked rtt≈12ms · world.time 차 0.02초 이하 · pos/rel 메시지 직접 교환. 폴백 3종: RTC 미지원(=API 삭제) → Supabase 20Hz 정상·aiSub 오발동 0 / createOffer reject → 2.67초 만에 재시도 2회 상한 후 폴백 / 실제 STUN 전용 연결 타임아웃 → 20.71초(6s×3+백오프) 후 폴백, 그동안 게임 무중단. 전부 콘솔/페이지 에러 0.
    - 이 샌드박스는 eth0(10.100.0.2) UDP 송신이 차단돼 실제 ICE 가 성립하지 않으므로, 루프백 하네스(`tmp/mj_v83/turn_server.py` — 127.0.0.1 TCP 위 경량 TURN 릴레이)를 **테스트에서만** `RTCPeerConnection` iceServers 에 주입하고 `--allow-loopback-in-peer-connection` 로 실행. 운영 코드는 STUN 2곳만 사용.
  - 시각 검증 스크린샷: `downloads/mj_v83_lobby.png` · `downloads/mj_v83_jungle.png`(복귀 토스트·HUD·점수) · `downloads/mj_v83_volcano.png`(노을 화산 진입!) · `downloads/mj_v83_snow.png`(빙하 협곡 진입!) — 캐시 그라데이션 위치·색·스케일 이상 없음.
  - 그라데이션 할당 전/후 실측: `downloads/mj_v83/grad_baseline_v82_vs_v83.json` (v82 16.94개/프레임 → v83 0.00개/프레임).
  - **라이브 7/7 PASS** (`downloads/mj_v83/verify_v83_live.json`): GitHub Pages build `built`(커밋 `5a090ab`) · `index.html?v=20270102v83` HTTP 200 · 토큰 55·구 v82 0 · 라이브 `ota-manifest.json` == 로컬(240 files, minNative 6) · 핵심 11개 파일 HTTP 200 + 실제 응답 SHA-256 == 매니페스트 · 라이브 부팅 v83·DPR 캡 2(780×1688)·주아체 로드·콘솔/페이지 에러 0 · 라이브 인게임 그라데이션 캐시 재사용 1260 / 신규 0(1.5초). 라이브 스크린샷: `downloads/mj_v83_live_lobby.png` · `downloads/mj_v83_live_jungle.png`.
- **⑤ 남은 한계**: STUN 만 쓰므로 양쪽 모두 대칭 NAT(엄격한 NAT) 뒤이면 P2P 직통이 안 되고 자동으로 Supabase Realtime 폴백으로 정상 동작. 실기기(셀룰러/Wi‑Fi) 2대 테스트 권장.


## v82 — 📲 웹 OTA(Play 정책 준수 · 로컬 캐시) + Google Play 공식 인앱 업데이트(Immediate) · 셸 6 (1.5.0) 템플릿

- **사용자 요청**(`#38961`): 웹을 고칠 때마다 Play 심사를 다시 받지 않고 반영되도록 — 다만 **`server.url` 원격 로딩 없이** Play 정책을 100% 지키는 로컬 캐시형 웹 OTA + 공식 인앱 업데이트.
- **① 웹 매니페스트 `ota-manifest.json` (저장소 루트 신규 · `mobile/scripts/build-ota-manifest.mjs`)**
  - `prepare-web.mjs` 와 같은 화이트리스트(`INCLUDE_FILES` 10개 + `assets/**` 230개, `ota-manifest.json` 자신 제외) = **240 files · 15.06 MiB** 를 스캔해 `{ schema: 1, version: "v82", cacheBust: "20261231v82", minNativeVersionCode: 6, generatedAt, files: { 경로: { sha256, size } } }` 생성.
  - 공통 화이트리스트는 `mobile/scripts/web-assets.mjs` 한 곳에 모아 `prepare-web.mjs`·`build-ota-manifest.mjs` 가 공유한다. 허용 확장자(`html/js/css/json/webmanifest/png/jpg/jpeg/webp/svg/mp3/woff2/txt/ico`) 외 파일·금지 파일(`admin.html`·`README.md`·`supabase/`·`mobile/` 등)·실행 파일(`.dex/.jar/.so/.apk/.aab/.class`)은 하나라도 있으면 실패.
  - `prepare-web.mjs` 가 `ota-manifest.json` 도 `mobile/www/ota-manifest.json` 으로 복사(APK 번들 기준선 — 첫 OTA 때 sha256 이 같은 파일은 내려받지 않고 번들에서 복사). `mobile/package.json` 에 `"ota-manifest": "node scripts/build-ota-manifest.mjs"` 추가 · 버전 `1.5.0`. `.github/workflows/build-android-aab.yml` 기본값 `6 (1.5.0)` + prepare-web 전에 매니페스트 생성 스텝 추가.
- **② Android `OtaManager.java` (`mobile/android-templates/OtaManager.java`) — server.url 미사용 · 로컬 filesDir 캐시**
  - 고정 HTTPS 매니페스트 `https://jinsoo-ai.github.io/monkey-jump/ota-manifest.json` · HTTPS 만 허용(리다이렉트도 HTTPS + 같은 호스트만, HTTP 다운그레이드 거부 · 최대 3홉) · `connectTimeout 3000ms` · `readTimeout 5000ms` · 매니페스트 512KB 상한 · 개별 파일 8MB 상한 · 파일 수 1000 상한 · 전체 128MB 상한.
  - 경로 검증 `isSafeRelativePath`: `..` · `\` · 선행 `/` · 스킴 · 숨김 세그먼트 · 허용 확장자 외 파일 거부(실행 파일 이중 거부). 매니페스트 `schema==1` · `version ^v[...]$` · `cacheBust` · `sha256 ^[0-9a-f]{64}$` · `size` 검증.
  - **Play 네이티브 업데이트 우선**: `ota_boot_attempts`/`baseVersionCode` — 저장된 `baseVersionCode != 현재 APK versionCode` 면 `ota/active` 즉시 삭제 후 새 APK 번들로 부팅 · 원격 `minNativeVersionCode > 현재 versionCode` 스킵 · 원격 `version == 현재 활성 version` 스킵.
  - **부팅 헬스체크 & 자동 롤백**: OTA 부팅 전 `ota_boot_attempts++` → JS `MonkeyOtaBridge.markBootOk()` 가 오면 0 리셋 → 2회(`>= 2`) 연속 오지 않으면 `ota/active` 삭제하고 APK 번들 자산으로 자동 롤백.
  - **증분(델타) 다운로드 + SHA-256 전수 검증 + 원자 교체**: 백그라운드 스레드(`mj-ota-check`, `checking` AtomicBoolean + 5초 스로틀)에서 현재 활성 매니페스트(`ota/active-manifest.json`) 또는 번들 매니페스트와 sha256 이 다른 파일만 `?v=<cacheBust>` 로 내려받고 같은 파일은 활성 OTA 디렉터리/`assets/public/` 에서 복사 → `filesDir/ota/staging/` 에 준비 → 모든 파일 크기·SHA-256·파일 수·여분 파일 0 검증 통과 시에만 `ota/active → ota/prev`, `ota/staging → ota/active` 원자 교체 → `baseVersionCode` 기록 · `ota_boot_attempts = 0` · `pendingVersion` 기록. 하나라도 실패하면 `staging/` 삭제, 기존 상태 무손상.
  - **즉시 적용 UX**: 교체 완료 시 UI 스레드에서 `window.__MJ && window.__MJ.onOtaUpdateReady && window.__MJ.onOtaUpdateReady("v83")`.
  - **`@JavascriptInterface` `MonkeyOtaBridge`**: `markBootOk()` · `getOtaStatus()`(`currentVersion`·`baseVersionCode`·`activeSource: 'bundled'|'ota'`·`pendingVersion` 등 JSON) · `applyPendingUpdate()`(`Bridge.setServerBasePath(active)` → `hostFiles` + `webView.loadUrl(appUrl)` 리로드).
  - **Capacitor 8.7.2 실제 소스 교차 확인**: `BridgeActivity.onCreate()` → `load()` → `Bridge` 생성자 `loadWebView()` 가 생성자 안에서 이미 `webView.loadUrl(appUrl)` 을 호출한다. 그래서 `MainActivity.load()` 에서 활성 OTA 를 `bridgeBuilder.setServerPath(new ServerPath(ServerPath.PathType.BASE_PATH, activeDir))` 로 **선지정**해 첫 로드부터 OTA 를 서빙한다(이중 로드 없음 · `Bridge.java` 327~331 · 1495~1497행 확인). `onCreate` 의 `applyActiveIfHealthy()` 는 `load()` 를 못 거친 경우에만 `setServerBasePath` 로 전환하는 안전망.
- **③ Google Play 공식 인앱 업데이트 `InAppUpdateHelper.java`**
  - 의존성 `com.google.android.play:app-update:2.1.0` — `patch-android.mjs` 가 `app/build.gradle` 의 `dependencies { }` 안에 `// >>> mj-inapp-update` ~ `// <<< mj-inapp-update` idempotent 마커로 주입.
  - `ActivityResultLauncher<IntentSenderRequest>` 를 `onCreate` 전(생성자)에 `registerForActivityResult(new ActivityResultContracts.StartIntentSenderForResult(), ...)` 로 등록 · `onCreate()`·`onResume()` 에서 확인.
  - `UPDATE_AVAILABLE && isUpdateTypeAllowed(IMMEDIATE)` + 이번 세션 미취소(`!dismissedThisSession`)면 `startUpdateFlowForResult(info, launcher, AppUpdateOptions.newBuilder(IMMEDIATE).build())` · `DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS` 면 중단된 즉시 업데이트 자동 재개 · `RESULT_CANCELED` → `dismissedThisSession = true`(무한 팝업 방지) · 실패/오프라인/사이드로드/에뮬레이터는 조용히 무시.
- **④ `MainActivity.java` 템플릿 · `patch-android.mjs` 정리**
  - Java 템플릿 3종(`MainActivity.java`·`OtaManager.java`·`InAppUpdateHelper.java`)을 `mobile/android-templates/` 에 두고 `patch-android.mjs` 가 `__PACKAGE__` → `com.jjai.monkeyjump` 치환 후 `app/src/main/java/com/jjai/monkeyjump/` 로 복사. 기본 `versionCode 6` · `versionName 1.5.0`.
  - 기존 **`EdgeToEdge.enable(this)` · `LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS`/`SHORT_EDGES` · `systemBars()` 숨김 · `onPause()`/`onResume()` `setWebAudioBackground(true/false)`** 100% 보존. `load()` 에서 WebView 에 `addJavascriptInterface(..., "MonkeyOtaBridge")` 를 로드 전 등록하고 `onCreate` 에서도 보장. `AndroidManifest.xml` 권한은 `INTERNET` 만 유지.
  - `capacitor.config.json` 무변경(`allowMixedContent: false` · `server.url` 미사용 · 로컬 `https://localhost` 만 로드).
- **⑤ 웹 측 최소 연동 (`game.js`)**
  - `boot()` 첫 프레임 루프 직후 `MonkeyOtaBridge.markBootOk()` 1회 호출.
  - `window.__MJ.onOtaUpdateReady(ver)` — **게임 플레이/결과/대기 화면(`State.screen !== 'lobby' || world`)에서는 절대 강제 리로드하지 않는다**(`OTA.pending` 보관 + 조용한 안내 토스트). 로비 대기 중이면 `sessionStorage` 가드 `mj_ota_reloaded_<ver>` 로 **딱 1회만** `"새 버전(v83) 적용 중..."` 토스트(#toasts 를 그동안만 z-index 90 으로 올려 로비 오버레이 위에 표시) 후 `MonkeyOtaBridge.applyPendingUpdate()`(폴백 `location.reload()`).
  - 플레이 중 도착한 OTA 는 `loop()` 이 로비 복귀(`State.screen==='lobby' && !world`)를 감지하는 첫 프레임에 적용. `window.__MJ.otaState()` 로 상태 확인.
- **⑥ 캐시 버스팅(v82)** — `engine.js` `MJ.VERSION 'v82'` · `?v=20261231v82` (index 55 · game 38 · style 7 · manifest 2 · admin 6) · 구 `20261231v81` 활성 파일 0건.
- **⑦ 범위 밖 무변경** — 게임 로직·UI·v80 땅박힘/돌다리·v81 성별/백그라운드 BGM · Supabase 실서버 쓰기 0건 · Play Console 업로드 0건.
- **⑧ 검증 — Playwright `downloads/mj_v82/verify_v82.py` 로컬 35/35 PASS · 라이브 31/31 PASS** (코드 커밋 `77d9d50` · 토스트 가시성 보정 `11da84f` · GitHub Pages `built` · Supabase 실서버 요청/쓰기 0 — `browser_context.route` 로 전부 모의 응답)
  - **Node 22.12.0**: `node --check` `game.js`·`engine.js`·`bridges.js`·`mobile/scripts/{web-assets,build-ota-manifest,prepare-web,patch-android}.mjs` 전부 OK · `node mobile/scripts/build-ota-manifest.mjs` → `OK — v82 (cacheBust 20261231v82, minNative 6) · 240 files · 15.06 MiB -> ota-manifest.json` · `node mobile/scripts/prepare-web.mjs` → `OK — 241 files, 15.09 MiB (index.html 66.1 KiB, assets 230 files) -> mobile/www` (`mobile/www/ota-manifest.json` 포함, 241 = 240 + 매니페스트).
  - **OTA 매니페스트**: `ota-manifest.json` schema 1 · version v82 · cacheBust 20261231v82 · minNativeVersionCode 6 · 240 files · 15.06 MiB — 전 파일 SHA-256·크기 실제 파일과 일치(240/240), 확장자 화이트리스트(html 3 · png 211 · jpg 15 · mp3 4 · woff2 1 · txt 1 · js 3 · webmanifest 1 · css 1), 금지 확장자·경로 탈출·금지 파일 0건, 자기 자신(`ota-manifest.json`) 제외.
  - **Java 템플릿 (실제 `@capacitor/cli` 8.7.2 `android-template.tar.gz` 로컬 픽스처 + JDK 21 javac 교차 검증 — 실제 Android SDK 컴파일은 다음 `.aab` 빌드에서)**: `patch-android.mjs` 두 번 연속 실행 DONE(applicationId `com.jjai.monkeyjump` · `versionCode 6` / `versionName 1.5.0` · `implementation "com.google.android.play:app-update:2.1.0"` 마커 1회 · Java 템플릿 3종 `__PACKAGE__` → `com.jjai.monkeyjump` 복사 · styles/strings/manifest(INTERNET만)/아이콘 5밀도 + splash 11장) — idempotent 확인. Android·Capacitor 8.7.2 · Play API 스텁 + 실제 org.json 으로 `javac` 0 error. Capacitor 8.7.2 `BridgeActivity.java`·`Bridge.java` 원문에서 `load()`→`Bridge` 생성자 `loadWebView()` 의 `loadUrl` 시점과 `setServerBasePath` 리로드 동작을 직접 확인.
  - **OtaManager JVM 유닛(JDK 21 · 실제 org.json)**: `isSafeRelativePath` 46/46 PASS(허용 16 · 거부 29 — `../`·`..`·`\`·선행 `/`·스킴·`//`·`./`·숨김 세그먼트·`.dex/.jar/.so/.apk/.aab/.class/.odex/.vdex/.smali`·`.exe/.sh/.bat/.php`·빈 경로 등) · `parseAndValidateManifest` 24/24 PASS(실제 `ota-manifest.json`: v82·cacheBust·minNative 6·240 files·index.html 66KB+ · schema 2·경로 탈출·절대경로·역슬래시·apk/dex/so/exe·bad sha·size 0·size>8MB·빈 files 전부 거부).
  - **Playwright 로컬(모의 `MonkeyOtaBridge`)**: 부팅 후 `markBootOk()` 정확히 1회 · `otaState().bootMarked=true` · `getOtaStatus` 파싱(`currentVersion v82 · baseVersionCode 6 · activeSource ota · pendingVersion v83`) · 로비 `onOtaUpdateReady('v83')` → 반환 true · `"새 버전(v83) 적용 중..."` 토스트(#toasts z-index 90 으로 로비 오버레이 위에 표시) · `sessionStorage mj_ota_reloaded_v83=1` · 700ms 뒤 `applyPendingUpdate()` 1회 · 같은 버전 재호출 → false · 추가 토스트 0 · 추가 적용 0 · reloadCount 1 유지. 게임 플레이 중(`screen=game · world=true`) 호출 → 반환 false · 강제 리로드 0(apply 0 · reloadCount 0 · guard 미설정) · `OTA.pending=v83` · `"새 버전(v83) 준비 완료 — 로비로 돌아오면 적용돼요"` 토스트 → `goHome()` 로비 복귀 첫 프레임에 지연 적용 1회(`applying=v83 · guard=1 · apply 1 · pending 비움`). 브리지 없는 순수 웹: `bridge=false · bootMarked=false` · 로비 호출 → 토스트 후 폴백 `location.reload()` 1회 · 새로고침 뒤 같은 버전 재호출 false.
  - **v81 회귀**: `rankRowGender` m→m · f→f · null(남의 coop)→m · null(내 행·spGender f)→f · `demoWeeklyRows()` 50행 gender 혼재(m 26 / f 24) · `?v53demo=1` 주간 랭킹 모달 열림 · 시상대 자식 3 · 캔버스 3 · Supabase POST 0 · 백그라운드 BGM Web Audio `running(sources=1)` → hidden → `appBg=true · ctx=suspended · timer=false · eoi_f paused=true` → 표시 → `appBg=false · ctx=running · timer=true` · 콘솔/페이지 에러 0 · 404 0 · v82 외 버전 요청 0 · Supabase POST 0 · 주아체 loaded/check/body 첫 폰트 Jua · 라이선스 문구 0건.
  - **라이브**: `ota-manifest.json` HTTP 200(`application/json`) · version v82 · 240 files · 라이브 `index.html`·`engine.js`·`game.js`·`style.css`·`bridges.js`·`manifest.webmanifest`·`eoi.mp3`·`eoi_f.mp3` + `assets/fonts/Jua-Regular.woff2`·`assets/ui/ico_rank.png`·`assets/bgm_main.mp3` 11개 모두 HTTP 200 + 실제 응답 SHA-256 == 매니페스트 기대값 11/11 · 라이브 매니페스트 files 해시 전부 == 저장소 `ota-manifest.json` 과 동일 · 라이브 `?v=20261231v82` 에서 `MJ.VERSION v82` · 주아체 로드 · 모의 브리지 `markBootOk` 1회 · `onOtaUpdateReady('v83')` 토스트+가드+apply 1회 · v81 스모크(성별 판정 4건 · `setAppBackground` true→false) PASS · 에러 0 · Supabase POST 0.
  - 스크린샷: `downloads/mj_v82/v82_lobby_live.png`(라이브 로비 390×844) · `downloads/mj_v82/v82_ota_toast.png`(라이브 로비에 `새 버전(v83) 적용 중...` 토스트 표시).
  - ⚠️ **`.github/workflows/build-android-aab.yml`**: 로컬에선 기본값 `6 (1.5.0)` + `build-ota-manifest.mjs` 스텝 + AAB 엔트리 검증에 `ota-manifest.json` 을 반영해 두었으나, GitHub App 에 `workflows` 권한이 없어 저장소에 푸시되지 못하고 untracked 상태로 남아 있다(이전 세션에서도 미커밋). GitHub 웹에서 커밋하거나 권한 있는 사용자가 푸시해야 Actions 빌드에 반영된다 — 이 파일이 없어도 `build-ota-manifest` → `prepare-web` → `patch-android` 순서는 문서(`mobile/README.md`)대로 수동 실행 가능하다.

## v81 — 🏆 랭킹 성별 수정(2인 협동이 무조건 여캐) · 🔇 앱 최소화/백그라운드에서 BGM 중지

- **사용자 제보**(`#38740`): "난 남케인데 왜 여케로 올라와있는거지?" · "앱을 최소화하면 노래가 안나왔으면 좋겠어"
- **① 원인 — 랭킹 성별 하드코딩**
  - `monkey_weekly_scores` 테이블과 `submit_monkey_weekly_score` RPC 에 `gender` 컬럼/인자가 없었고, `game.js` `paintRankChar()`·`drawPodiumLive()` 가 `var gd = row.mode === 'coop' ? 'f' : 'm';` 로 그려 **2인 협동은 무조건 여캐, 1인은 무조건 남캐**로 표시됐다(실서버 `2026-W53` 5행 기준 · 짜이 coop 행도 `f` 로 그려짐).
  - `game.js`/`engine.js` 전수 grep 결과 그 외 `mode==='coop'→'f'` 성별 하드코딩은 0건.
- **② 랭킹 성별 수정 (`game.js` · `engine.js`)**
  - `submitGameOverScore()` — `wrec.gender = (State.mode === 'solo' ? MJ.normGender(State.spGender) : monkeyGender(State.localIndex))`.
  - `saveLocalWeeklyScore(rec)` — 신규 삽입 시 `gender` 저장 · 점수 갱신 시 `found.gender = rec.gender` · 기존 행에 `gender` 가 없으면 점수 갱신이 아니어도 보충.
  - `submitWeeklyRecord(rec)` — `RANK.weeklyHasGender`(초기 `null`) 캐시. `false` 가 아니면 10인자(`p_gender`)로 POST → `!r.ok && (r.status === 404 || r.status === 400)` 이면 `weeklyHasGender = false` 캐시 후 **즉시 기존 9인자 payload 로 자동 폴백 재시도**(SQL 미적용 상태에서도 안전) · 성공 시 `weeklyHasGender = true`.
  - `rankRowGender(row, isMe)` — `row.gender` 가 `'f'/'m'` 이면 그 값 · 없으면 내 행(`myNickNow()` 일치)은 `MJ.normGender(State.spGender)` · 남의 행은 `'m'` 폴백. `paintRankChar()`(4위 이하 리스트) · `drawPodiumLive()`(1·2·3위 시상대, 슬롯 `isMe` 캐시) 모두 이 함수를 사용.
  - `engine.js` `demoWeeklyRows()` — 1~3위와 4~50위 데모 행에 예시 `gender` 필드(`'m'/'f'` 혼합, mode 와 무관) 추가 → `?v53demo=1` 에서도 남/여 정상 노출.
- **③ SQL 파일 `supabase/v81_weekly_gender.sql` — ⚠️ 미적용(파일만 준비)**
  - 한 트랜잭션(`begin`~`commit`) · 재실행 안전(`add column if not exists` · 제약 do-block · 함수 drop→create).
  - `monkey_weekly_scores.gender text` 추가(기본 NULL · `check (gender is null or gender in ('m','f'))`) — 기존 행은 NULL(미확인 과거 기록)과 실제 기록 `'m'/'f'` 구분.
  - `submit_monkey_weekly_score`: 기존 9인자 drop → 10인자(`p_gender text default null`) create. 소문자 `m/f` 만 저장, 그 외 null. `on conflict` 업데이트 시 `score >= 기존` 이면 `gender = coalesce(excluded.gender, 기존.gender)`. 구버전 9인자 호출도 기본값 덕분에 그대로 성공.
  - `get_monkey_weekly_leaderboard`: drop → returns table 맨 뒤에 `gender text` 추가(기존 컬럼·순서 유지) · `revoke all` + `grant execute ... to anon, authenticated`.
  - 상단 주석에 적용 전/후 안전성과 선택적 과거 보정 예시(`-- update ... set gender = 'm' where id in (36, 39);` — 본인 짜이 행만. 몰리·승조 등 다른 유저 성별은 단정하지 않음) 정리.
- **④ 백그라운드/최소화 시 오디오 중지·복귀 (`game.js`)**
  - `Audio.appBg` 플래그 · `suspendForBackground()`: 멱등(`appBg` 이미 true 면 return) → 모든 `bgmTracks` 의 `timer` clearTimeout · `wasPlayingBg` 저장 · HTMLAudio `fallback.pause()`(`currentTime` 초기화 금지) · `eoiAudio`/`eoiAudioF` pause · `ctx.state === 'running'` 이면 `ctx.suspend()`(예외 가드).
  - `resumeFromBackground()`: `appBg=false` → 음소거(`bgmEffective() <= 0`)면 재생 재개 없음(`wasPlayingBg=false`) → `ctx.state === 'suspended'` 이면 `ctx.resume()` → 현재 트랙: 폴백 repro `play()` / Web Audio `sources.length > 0 && nextAt` 이면 `delayMs = max(0, (nextAt − ctx.currentTime − 0.2)×1000)` 로 `timer` 재예약 · `sources.length === 0 && wasPlayingBg` 이면 `started=false; ensureBgm()` → `wasPlayingBg=false`.
  - 가드: `ensureBgm`·`startBgm`·`scheduleBgm`(타이머 콜백 포함)·`useFallbackBgm`·`eoi` 는 `appBg` 이면 새 재생·예약 금지 · `stopBgmTrack` 은 `wasPlayingBg` 초기화.
  - 라이프사이클: `visibilitychange` hidden → `releaseAllPointers(); Audio.suspendForBackground();` / 표시 → `Audio.resumeFromBackground();` · `pagehide` → suspend · `pageshow` → 보이면 resume · `freeze` → suspend · `resume` 이벤트 → 보이면 resume. `window.blur` 로는 BGM 을 끄지 않음(알림바·권한 팝업 보호).
  - `window.__MJ.setAppBackground(isBg)` · `window.__MJ.audioState()` 공개(기존 `__MJ` 키 보존).
- **⑤ Android 셸 (`mobile/scripts/patch-android.mjs`)** — 다음 `.aab` 빌드부터 적용
  - `MainActivity.java` 에 `onPause()` 추가(`super.onPause(); setWebAudioBackground(true);`) · `onResume()` 에 `setWebAudioBackground(false);` 추가.
  - `setWebAudioBackground(boolean)`: `getBridge() != null && getBridge().getWebView() != null` 가드 → `runOnUiThread` → `evaluateJavascript("window.__MJ && window.__MJ.setAppBackground && window.__MJ.setAppBackground(" + isBg + ");", null)`.
  - 기존 `EdgeToEdge`·`LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS`·`systemBars()` 숨김·`onWindowFocusChanged` 코드는 무변경.
- **⑥ 캐시 버스팅(v81)** — `engine.js` `MJ.VERSION 'v81'` · `?v=20261231v81` (index 53 · game 30 · style 7 · manifest 2 · admin 6) · 구 `20261231v80` 활성 파일 0건.
- **⑦ 범위 밖 무변경** — `v80` 원격 원숭이 땅박힘 방지·돌다리 2인 동기화 · `v79` 네트워크 최적화 · `v70` BGM 2트랙 분리 · `v73` 여자 '어이!'·터치 고착 해제 · `v66` account_level · `fallingRock` 2인 트리거 · UI 라이선스 문구 0건 · Supabase 실서버 쓰기 0건 · Play Console 업로드/제출 0건.
- **⑧ 검증 — Playwright `downloads/mj_v81/verify_v81.py` 로컬 42/42 PASS · 라이브 16/16 PASS** (커밋 `3d1efdd` · GitHub Pages `status: built` · Supabase 실서버 요청/쓰기 0 — `browser_context.route` 로 전부 모의 응답)
  - **랭킹 성별 렌더(모의 5행 · 시상대 1·2·3위 + 리스트 4·5위 캔버스 픽셀 시그니처 대조)**: `row.gender='m'`(coop·드라큘라) → **남캐** (dM 0.00 / dF 28.85) · `row.gender='f'`(solo·우주비행사) → **여캐** (dM 15.83 / dF 0.00) · `gender=null·isMe·spGender=m`(coop) → **남캐** (dM 0.00 / dF 28.85) · `gender=null·남의 coop 행` → `'m'` 폴백 **남캐** (dM 0.00 / dF 28.85 · 예전 `'f'` 하드코딩 제거) · 리스트 5위 `gender='f'` → **여캐** (dM 15.89 / dF 0.00). `rankRowGender` 유닛 5건 PASS · `?v53demo=1` `demoWeeklyRows()` 50행 `gender` m/f 혼재(mode별 m·f 모두) PASS.
  - **`submitWeeklyRecord` 하위 호환(모의 fetch)**: 10인자 `p_gender='m'` POST → 404 → 즉시 9인자 폴백 1회(`p_gender` 없음 · `p_score=8604` · `p_account_level=7`) · `RANK.weeklyHasGender=false` 캐시 · 이후 제출은 9인자 1회만 · 200 서버에서 `p_gender='f'` 1회 전송 + `weeklyHasGender=true` · `rec.gender` 없음 → `p_gender=null` 전송 PASS.
  - **백그라운드 오디오**: 로비 BGM Web Audio 재생(`ctx=running · activeSources=1 · timer=true`) → `document.hidden=true`+`visibilitychange` → `appBg=true · ctx=suspended · timer=null · wasPlayingBg=true · eoi_f paused` → appBg 중 `ensureBgm/startBgm/scheduleBgm/eoi` 호출해도 시작 0회·`eoi via=bg` → `setAppBackground(true)` 멱등 → 표시 복귀 → `appBg=false · ctx=running · timer 재예약 · wasPlayingBg=false`. `pagehide/pageshow` · `freeze/resume` · `__MJ.setAppBackground(true/false)` 동일 PASS · 음소거 복귀 시 재생 재개 안 함(timer/started/playing false) → 음소거 해제 `ensureBgm` 재시작 PASS · HTMLAudio 폴백 `pause()` 후 `currentTime` 보존(ct 1.7s대 그대로) → 복귀 시 `play()` 이어서 재생 PASS.
  - **회귀/정적**: 콘솔/페이지 에러 0 · 404 0 · v81 외 버전 요청 0 · 주아체 로드(Jua loaded/check · body 첫 항목 Jua) · 폰트 라이선스 문구 0건 · Supabase POST 0. `patch-android.mjs` 는 이 환경에 Node.js 가 없어 `node --check` 대신 Chromium ES 모듈 파서로 문법 검증(파싱 OK · `sharp` import 해석만 실행 전 단계) · `MainActivity.java` 템플릿 정적 검증(onPause/onResume/setWebAudioBackground · 기존 EdgeToEdge·컷아웃·systemBars·onWindowFocusChanged 보존).
  - **라이브**: `?v=20261231v81` index/style.css/game.js/engine.js/manifest.webmanifest/admin.html/assets/fonts/Jua-Regular.woff2 모두 HTTP 200 · 구 v80 문자열 0 · `MJ.VERSION v81` · 라이브 스모크(성별 판정 4건 · `setAppBackground` true/false · ctx suspended) PASS · 에러 0.
  - 스크린샷: `downloads/mj_v81/v81_rank_gender.png`(모의 5행: 1위 남캐 드라큘라 · 2위 여캐 우주비행사 · 3위 내 행 남캐 · 4위 남의 coop 행 남캐 폴백 · 5위 여캐) · `downloads/mj_v81/v81_lobby_live.png`(라이브 로비 390×844).

## v80 — 🛠️ 2인 원격 원숭이 '땅박힘' 수정 · 🧱 돌다리(사라지는 발판) 2인 동기화 + 2인 유지시간 확대

- **사용자 지시**(2026-12-31, 2인 플레이 영상 2개): "1. 돌다리는 혼자만 올라가도 부서지게 만들어야해 두명이 충분히 지나갈수있도록 부서지는 시간은 조정해줘" · "땅에 박혔다가 나오잖아?"
- **원인(소스·프레임 확인)**:
  - 땅박힘 — `game.js` `applyRemote()` 의 v79 속도 예측(`age` 최대 0.09초)이 고속 낙하(`tvy` 최대 900) 중 발판 윗면을 50~90px 뚫고 들어갔다가 다음 패킷에 위로 튀어나옴(호스트·게스트 모두 원격 원숭이는 `kinematic` 이라 엔진 `resolveMonkeyWalls` 가 건너뛰어져 바닥·옆벽 보정이 전혀 없었음). 영상 `23502` 14.4s(용암 절벽 끝)·33.3s(흰 얼음 기둥 옆).
  - 돌다리 — 호스트 엔진 `step()` 이 `kinematic`(게스트) 원숭이에 대해 `moveMonkey()`→`touchCrumble()` 을 호출하지 않고, 게스트 `case 'crumbleShake'` 는 호스트로 클레임을 보내지 않으며 `onClaim()` 에 `crumble` 처리도 없었음 → 게스트 혼자 착지하면 호스트 권위 월드의 발판은 `solid` 그대로. 영상 `23501` 23.3s(게스트 단독 착지 → 24.0s 이탈 → 24.3s 도 여전히 고체).
- **① 원격 원숭이 고체 발판 클램프 (`game.js` `applyRemote` 주변)**
  - 낙하 중(`tvy > 0`) Y 예측을 **45ms** 로 제한(`REMOTE_PRED_Y_MAX = 0.045`, `ageY`). X·상승 예측은 기존 90ms 유지.
  - `remoteClampPredictY(world, rm, r, ex, ey)` — ㉠ `onGround && standingPlat` 보고 시 그 발판 윗면 아래로 오버슈트 금지(시소/경사면은 표면 높이 함수 사용) ㉡ 공중 하강 중 직전/현재 발높이(`min(ty, y)+halfH <= p.y+8`)가 윗면 근처였고 예측 발이 윗면을 넘으면 `ey = p.y - halfH` 로 클램프. `crGone`(사라진 돌다리·꺼진 박자·유령 게이트)·일방통행 뗏목·시소·경사면은 제외.
  - `remoteClampSolidBody(world, rm, r)` — 보간 결과(rm)에 ㉠ 바닥 가드(`onGround && standingPlat` 의 고체 윗면 아래로 안 내려감 · seesaw/pend 제외) ㉡ 고체 옆벽 가드(`resolveMonkeyWalls` 와 같은 0.5px 안쪽 여유·최소 침투 방향 밀어내기, 위쪽 18px 이내 미세 침투는 윗면으로 올림). `r.hanging || r.zip || r.inWater || rm.inWater || rm.inCatapult != null || rm.catFly > 0` 이면 통째로 건너뛴다(매달림·물·짚라인·투석기 불간섭). 클램프 후 `r.x = rm.x; r.y = rm.y;` 로 보간 상태와 일치. `engine.js` 는 `crGone` export 한 줄 추가.
- **② 돌다리(사라지는 발판) 2인 동기화 (`game.js` · `engine.js`)**
  - 게스트 `processEvent 'crumbleShake'`: `e.idx === State.localIndex` 이면 **`isSfxVisible` 게이트보다 먼저** `sendClaim({ kind: 'crumble', id, sg })` (발판 id별 0.15초 스로틀 `State.crumbleClaimAt`). 호스트는 같은 자리에서 `sendEvt({ type: 'crumbleShake', id, idx, x, y, x0, w })` 즉시 전송.
  - `hostTouchCrumbleFromGuest(pl, idx)` — 호스트 권위 월드에서 `MJ.touchCrumble(world, pl, world.monkeys[1])` + `sendSnapshotNow()`. `s === 'shake'` 이고 `world.time - shakeAt < 0.12` 이면 중복 되돌림 가드.
  - `onClaim(p)`: `p.kind === 'crumble'`(스테이지 일치 확인) → `hostTouchCrumbleFromGuest`.
  - `onRemoteState`: 호스트 폴백 — 게스트 상태 패킷이 `g:0 → g:1`(또는 `sp` 변경)로 돌다리에 새로 착지하면 claim 이 유실돼도 `hostTouchCrumbleFromGuest`. 서 있는 동안(같은 `g:1, sp`)은 재발동 안 함 → 캠퍼는 그대로 떨어짐.
  - `processEvent 'crumbleBreak' / 'crumbleRevive'`: 호스트가 `sendEvt` 즉시 전송. 게스트 `onRemoteEvent` 에서 `crumbleShake`(solid/revive→shake) · `crumbleBreak`(gone + `reviveAt` + 서 있던 원숭이 낙하) · `crumbleRevive`(revive) 반영. 이미 로컬 타임라인이 먼저 전이했으면 중복 연출 생략(SFX 만 `isSfxVisible` 게이트).
- **③ 2인 돌다리 유지시간 확대 (`engine.js` `crumbleDelayFor`)**
  - 1인(`solo`)은 그대로 `CFG.CRUMBLE_DELAY × slow`. 2인 협동(`host`/`guest`/`practice`)은 `×1.75` + **하한 2.20초**.
  - Lv.1 **2.826초** · Lv.2 2.586 · Lv.3 2.365 · Lv.4~8 **2.200초** (1인: 1.615 → 1.478 → 1.351 → 1.237 → 1.137 → 1.052 → 0.986 → 0.950초, v79 과 동일).
- **④ 캐시 버스팅(v80)** — `engine.js` `MJ.VERSION 'v80'` · `?v=20261231v80` 107건(index 55 · game 38 · style 7 · manifest 2 · admin 6 … game 38 = 37건 + v80 헤더 1건) · 구 `20261230v79` 활성 파일 0건.
- **⑤ 범위 밖 무변경** — `fallingRock`(낙석) 2인 트리거 규칙 · `mobile/` · `.aab` 빌드 · UI 폰트 라이선스 문구(0건 유지) · Supabase 실 쓰기 0.
- **⑥ 검증 — Playwright `downloads/mj_v80/verify_v80.py` 로컬 36/36 PASS · 라이브 17/17 PASS** (커밋 `70759f7` · GitHub Pages `status: built` · Supabase 실 쓰기 0 · 콘솔/페이지 에러 0 · 404 0 · v80 외 버전 요청 0)
  - 땅박힘 Before(v79 HEAD `0b1b611` 복사본 + 동일 `__T80` 훅) vs After: **기둥 바로 위 고속 낙하(tvy=+900, age 0.09) 최대 세로 관통 62.48px(7프레임) → 0.00px(0프레임)** · **기둥 옆벽 10px 겹침 낙하 최대 가로 관통 10.00px(8프레임) → 0.00px(0프레임 · `p.x - halfW` 로 밀려남)** · 지면 착지 보고(`g=1, sp=기둥, tvy=+600`) 관통 0.00px · 매달림·물·짚라인 위치 보존(클램프 미간섭).
  - 돌다리: 게스트 단독 착지 → 시야 밖(`isSfxVisible=false`)에서도 `claim(kind=crumble)` 1회 전송 → 호스트 `onClaim` 이 `shake` + 즉시 스냅샷(`cr` 엔트리 포함) → 2.833초(≈2.826) 뒤 `gone`·게스트 원숭이 낙하·evt 크럼블Break 1회 → 2.817초 뒤 `revive`·evt 1회. 호스트 폴백(claim 없이 상태 패킷만) `solid→shake` + 스냅샷 1회 · 서 있는 패킷 반복에도 리셋 0회 · 그래도 2.833초에 부서져 캠퍼 낙하. 다시 착지하면 카운트다운 새로 시작. 게스트 evt 전이(shake/break/revive) 확인.
  - 회귀: v79 state 패킷 평균 92.31B 동일 · 주기 스냅샷 `b` 없음 370B · `bd` 델타 `['1:5000']` · `st0` 숫자/`ss` 배열 · 주아체 로드 · 랭킹 시상대 배지 패딩(p1 L 7.5px / R 8.5px / T 2px / B 2px) · 콘솔/페이지 에러 0 · 404 0 · v80 외 버전 요청 0 · Supabase 실 쓰기 0.
  - 라이브: `?v=20261231v80` index/style.css/game.js/engine.js/manifest.webmanifest/admin.html/assets/fonts/Jua-Regular.woff2 모두 HTTP 200 · 라이브 구 v79 문자열 0 · `MJ.VERSION v80` · 라이브 페이지에서도 클램프 스모크(세로 0.00px · 가로 0.00px · hanging/zip 보존) PASS.
  - 스크린샷: `downloads/mj_v80/v80_verify.png`(보정 후 원격 원숭이가 기둥 윗면 위에 안착) · `downloads/mj_v80/v80_lobby_live.png`(라이브 로비 390×844).

## v79 — ⚡ 2인 협동 렉 줄이기 1단계 — 스냅샷 바나나 `b` 10Hz 제거 + `bd` 델타 · state 패킷 경량화 · 90ms 속도 예측 보간 · `makeSnapshot` `ss` 중복 키 수정 (#37529 · #37566)

- **사용자 지시**: `#37529` "그리고 2인모드 렉 안걸리게 하는방법있어?" → `#37566` "2인 모드 렉 줄이기 1단계(v79) 바로 진행해 줘!"
- **호환·안전 원칙**: 구버전(v78 · 스토어 앱 `1.0.0`/`1.1.0`)과 100% 상호 호환 — 빠진 필드는 상대가 기존 값 유지, `snap.b` 가 없으면 게스트 `bananaSet` 유지, `snap.bd` 는 머지. Supabase 실 쓰기 0 · UI 폰트 라이선스 문구 0(`assets/fonts/OFL.txt` 파일만 유지) · `git add` 는 수정 파일만 명시.
- **① 스냅샷 바나나 전체 목록(`b`) 10Hz 전송 제거 (`engine.js` · `game.js`)**
  - `MJ.makeSnapshot(world, opts)` — `opts.omitBananas` 면 `b` 생략, `opts.bd` 배열이 있으면 새로 먹은 바나나만 `bd` 델타로 싣는다. 옵션 없음 = 구버전과 같은 전체 스냅샷(`b` 포함).
  - `sendSnapshotNow()`(체크포인트·스테이지 전환·부활·게임오버·리매치 시작·첫 접속)는 지금처럼 `b` 전체 포함 + 전송 목록(`net.bananaSent`) 갱신.
  - 10Hz 주기 스냅샷은 새 `sendPeriodicSnapshot()` — `b` 생략 + `bd` 델타(전송 목록에 없는 키만) · `net.bananaFullAcc >= 2.5초` 면 전체(`b`) 스냅샷으로 안전 동기화(evt `'banana'` 와 이중 보장).
  - `applySnapshot` — `snap.b` 없으면 기존 `world.bananaSet` 을 절대 비우지 않고, `snap.bd` 만 오면 `add` 로 머지(+ `bananas[].taken`·게스트 `bananasCollected` 갱신). 게스트의 `evt 'banana'`(호스트가 주운 바나나) 즉시 반영도 추가.
- **② `sendLocalState()` 경량화 (`game.js`)**
  - 매 패킷 최소 숫자만: `i, x, y, vx, vy, f, g, h, sq, p, ht, sp, ep`.
  - 정적 메타(`n, sk, fu, gd, faceTone`): 입장/재시작(epoch) 후 첫 패킷 · 값이 바뀐 순간 · **2.0초 하트비트**(`STATE_META_HEARTBEAT_MS`)에만.
  - 짚라인 `z, zd, zs`: 탑승 중이거나 해제 직후 1회(`z:0`)에만. `adState`: `want || adWatching || ready` 이거나 직전 상태와 바뀐 순간에만. `onRemoteState` 는 `p.z` 가 숫자일 때만 `r.zip` 갱신(빠진 경량 패킷은 기존 값 유지).
- **③ `applyRemote(dt)` 속도 기반 짧은 예측 (`game.js`)**
  - `onRemoteState` 에서 `p.vx/p.vy`(±900 클램프)와 수신 시각 `r.pktAt` 저장. `applyRemote` 는 `age = clamp((now − pktAt)/1000, 0, 0.09)`(최대 90ms)로 `ex = tx + tvx·age`, `ey = ty + tvy·age` 목표에 수렴. 지면 정지(`onGround && |tvx|<10 && |tvy|<10`)·매달림·짚라인 중엔 예측 생략. 420px 텔레포트 스냅·`resolveMonkeyWalls`·epoch 가드·`dt = max(dt, 0.001)` 유지, `net.remote` 초기화 때 `tvx/tvy/pktAt` 도 함께 초기화.
- **④ `makeSnapshot` 의 `ss` 중복 키 버그 수정 (`engine.js`)**
  - v11 `ss: world.startStage || 1` 이 v40 `ss: seesawSnapshot(world)` 에 덮여 시작 스테이지가 동기화되지 않던 것 → `st0: world.startStage || 1` 로 분리하고 `applySnapshot` 은 `typeof snap.st0 === 'number'` 일 때만 반영. `ss` 는 시소 배열 전용 유지(구버전 호환). 기존 `typeof snap.ss === 'number' → startStage = 1` 분기 제거.
- **⑤ 캐시 버스팅(v79)** — `engine.js` `MJ.VERSION 'v79'` · `?v=20261230v79` 107건(index 55 · game 37 · style 7 · manifest 2 · admin 6) · 구 `20261230v78` 활성 파일 0건.
- **⑥ 검증 — Playwright `downloads/mj_v79/verify_v79.py` 로컬 34/34 PASS · 라이브 17/17 PASS · `verify_v78regress.py`(v78 기능 회귀) 130/130 PASS** (Supabase 실 쓰기 0 · 콘솔/페이지 에러 0 · 404 0 · v79 외 버전 요청 0). Before = v78 HEAD(`f75e358`) 임시 복사본에 동일 테스트 훅만 주입, After = v79.

  **A. 페이로드 실측 (실제 `send` 경로를 mock 채널로 가로채 JSON UTF-8 바이트 실측)**

  | 스냅샷 1회 · 10Hz | Before `b` 포함 1회 | Before 10Hz | After 주기 1회(`b` 없음) | After 2.5초 풀싱크 | After 합계 | 감소 |
  | --- | ---: | ---: | ---: | ---: | ---: | ---: |
  | 바나나 200개 | 2,168 B (`b` 1,801 B) | 21.17 KB/s | 370 B | 2,176 B (0.4회/s) | 4.46 KB/s | **−78.9%** |
  | 바나나 400개 | 3,968 B (`b` 3,601 B) | 38.75 KB/s | 370 B | 3,976 B (0.4회/s) | 5.17 KB/s | **−86.7%** |

  (새 바나나 1개 델타 `bd` = 386 B = 주기 370 B + 16 B · 1초 5개 수집 시 10Hz 중 5회만 `bd` 실림.)

  | state 패킷 (20Hz 명목) | Before v78 | After v79 | 비고 |
  | --- | ---: | ---: | --- |
  | 1회 평균 | 252.01 B (251~253) | **92.31 B** (최소 90 B) | 10초 200패킷 50,400 → 18,601 B |
  | 초당 | 4.92 KB/s | **1.80 KB/s (−63.4%)** | |
  | 정적 메타(`n·sk·fu·gd·faceTone`) 포함 | 200/200 | 5/200 | 2.0초 하트비트 + 첫 패킷 |
  | 짚라인 `z` 포함 | 200/200 | 미탑승 0/20 · 탑승 10/10 · 해제 후 1/10 | 해제 `z:0` 1회 뒤 생략 |
  | `adState` 포함 | 200/200 | 유휴 0/3 · 대기 5/5 · 해제 1/5 | 변경 1회 + 대기 중만 |

  **B. 지연·지터 재생 시뮬레이션 (80ms 편도 + ±40ms 지터 · 도착 간격 0.5~120.7ms · 연속 점프 8초 = 점프 13회 · 양쪽 같은 입력·같은 도착 스케줄)**

  | 지표 (이동구간 0~4.5초) | Before v78 | After v79 | 개선 |
  | --- | ---: | ---: | ---: |
  | 평균 위치 오차 X | 14.89 px | **12.91 px** | −13.3% |
  | 평균 위치 오차 Y | 21.97 px | **19.81 px** | −9.8% |
  | p95 위치 오차 X | 55.08 px | **45.69 px** | −17.1% |
  | 최대 프레임 step X (튐) | 12.94 px | **9.85 px** | −23.9% |
  | 최대 Δstep(프레임 오차) X / Y | 8.83 / 11.47 px | **7.59 / 10.22 px** | −14.0% / −10.9% |
  | 8px 초과 튐 횟수 | 1회 | **0회** | |
  | 4px 초과 튐 횟수 | 57회 | **51회** | |

  (실제 truth 최대 step X 7.59 px · 전체 8초: 평균 오차 X 9.28→8.59 px · p95 48.86→41.23 px · max step 12.94→9.85 px · rms Δstep X 2.311→2.244 · state 패킷 평균 306.5→122.9 B.)

  **C. 호환성·유지 규칙 (실측 PASS)**
  - `st0` 분리: v79 스냅샷 `st0=3` → 게스트 `startStage=3` · 구 v78 스냅샷(`st0` 없음 · `ss` 시소 배열) → 기존 `startStage` 유지 · v79 스냅샷 `ss` 는 배열 그대로.
  - 바나나 유지: 전체 `b` 200 적용 → `b` 없는 스냅샷 50회(5초 10Hz) + `bd` 5회 → **205개 · 감소 0** · `b` 없는 스냅샷은 set 불변 · `bd` 는 `b` 없이 머지 · `taken` 플래그 반영.
  - 정적 메타 생략 패킷 20회 연속 → 스킨·털·성별·얼굴색·닉네임 덮어쓰기 **0건**(`pirate|sky|f|lavender|친구` 유지) · `adState` 생략 → 기존 값 유지 · `z` 생략 → `r.zip` 유지 · `z:0` → 해제.
  - 구 v78 포맷 state(전체 필드·`z:0`·`adState`) 수신 오류 0 · epoch 가드·420px 텔레포트 스냅 유지.
  - v79 호스트 6초 스트림(풀 1 + 10Hz 주기 51 + state 20Hz 120) → v79 게스트: world 52(`b` 3 · 생략 49 · `bd` 2) · 최종 바나나 203개(감소 0).
  - 전방 호환: 구 v78 게스트 ← v79 호스트 스트림 → 오류 0 · 메타 유지 · 바나나 200→203(감소 0). 후방 호환: v79 게스트 ← 구 v78 호스트 패킷 → 오류 0 · 바나나 200 · 메타/짚라인/adState 반영.
  - v78 회귀: 주아체 로드·캔버스 400 · 랭킹 배지 7종 정중앙(4해상도 픽셀 실측) 130/130 PASS.
  - 라이브: GitHub Pages `status: built`(커밋 `d933415`) · `?v=20261230v79` index/style.css/game.js/engine.js/manifest.webmanifest/admin.html/assets/fonts/Jua-Regular.woff2 모두 200 · 라이브 구 v78 문자열 0 · `MJ.VERSION v79` · 주아체 로드(Jua loaded · check true · body 첫 항목 Jua) · 로비 화면 라이선스 문구 0 · 콘솔/페이지 에러 0 · 스크린샷 `downloads/mj_v79_lobby_live.png`(390×844 dsf=3 로비) · `downloads/mj_v79_firstrun_live.png`(첫 접속 프로필 모달).

## v78 — ✨ 주아체(Jua) 로컬 번들 · 가짜 굵기 차단 · 🏆 랭킹 배지 7종 상하·좌우 정중앙 (#37277 · #37292 · #37303 · #37339)

- **사용자 지시**: `#37277` "전시즌1위가 중앙정렬이안된거같아" · `#37292` "글씨가 모두 정중앙 으로 될수있도록 해줘 상하 정중앙" · `#37303` "글씨체가 전체적으로 픽셀느낌나는데 수정할수있어?" → `#37339` 시안 3종 중 **주아체(Jua, 통통하고 귀여운 게임 감성)** 선택.
- **① ✨ 주아체(Jua, SIL OFL 1.1) 로컬 번들 · 가짜 굵기 차단 (`style.css` · `index.html` · `game.js` · `assets/fonts/`)**
  - `assets/fonts/Jua-Regular.woff2`(369,064B · WOFF2 매직 wOF2 · 원본 TTF 2,119,352B에서 fontTools woff2 변환 · 글리프 2,520 · 한글 2,367자 + 자모 51자 · 누락 글리프는 폴백 체인) + `OFL.txt` — `@font-face { font-family: 'Jua'; src: url('assets/fonts/Jua-Regular.woff2?v=20261230v78') format('woff2'); font-weight: 400; font-style: normal; font-display: swap; }` 로컬 로드(외부 CDN 요청 0 · 오프라인 Capacitor 번들 포함 100% 동작) + `<link rel="preload" ... as="font" type="font/woff2" crossorigin>`.
  - `--font: 'Jua', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', system-ui, sans-serif;` · `html, body { font-synthesis: none; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }` — Jua 단일 굵기 400에 `font-weight: 900/800` 이 먹어도 브라우저가 가짜 굵기를 입히지 않음.
  - **캔버스**: `game.js` `FONT` Jua 교체 · `ctx.font` 가중치 15곳 `'900` + 2곳 `'800` → `'400` 통일(가짜 굵기 차단) · `boot()` 에서 `document.fonts.load('400 16px Jua')` 프리로드.
  - **코드 글씨**: `coupon-input` · `coupon-reward-body div:first-child` · `invite-code` · `invite-link-text` 기존 `ui-monospace` 유지 + `#join-code` · `#invite-link` 추가 `ui-monospace`(0/O · 1/I 혼동 방지). `admin.html` 은 관리자용이라 가독성 유지(Pretendard 무변경 · 캐시 문자열만 v78).
- **② 🏆 랭킹 배지 7종 상하·좌우 정중앙 (`style.css` v78 블록 · 390×844 dsf=3 픽셀 실측 보정)**
  - 시상대 1·2·3위 리본(`.podium-rank-badge`): 좌우 대칭 패딩 + `text-shadow` 제거 · `podium-num letter-spacing: 0` · 위치별 보정 `p1 7.5/8.5 · p2 7.45/8.55 · p3 7.5/8.5`(좌/우) · 상하 `2/2px`.
  - 시상대 전 시즌 1/2/3위(`.podium-badge .prev-badge.p1/.p2/.p3`): `p1` 상1.2/하0.8 · 좌4.75/우5.25 · `p2` 1/1 · 4.11/5.89 · `p3` 상1.2/하0.8 · 좌3.85/우6.15 + 아이콘 `display:block` · `line-height: 1`.
  - 4위 이하 행(`#rank-modal.v60m .rank-who .prev-badge`): 닉네임 옆 **가로 배치 유지**(`inline-flex · margin-left 4px · position static`) · 내부만 `p1` 상2/하0 · 좌4.22/우3.78 · `p2·p3` 상1.6/하0.4 · 좌3.6/우4.4.
  - 해상도별 clamp 폰트 크기·스냅 차이 보정: `@media (max-width: 380px)`(360) · `@media (min-width: 401px) and (max-width: 560px)`(412) · `@media (min-width: 620px)`(1280).
  - **실측 (390×844 dsf=3 · 풀스크린샷 diff 마스크 = (아이콘+글씨) 잉크 박스 · CSS px)**

    | 배지 | padL | padR | dX | padT | padB | dY |
    | --- | ---: | ---: | ---: | ---: | ---: | ---: |
    | 시상대 1위 리본 | 10.33 | 10.34 | −0.01 | 3.34 | 3.33 | +0.01 |
    | 시상대 2위 리본 | 9.87 | 10.12 | −0.24 | 3.83 | 3.51 | +0.32 |
    | 시상대 3위 리본 | 10.12 | 10.21 | −0.09 | 3.28 | 4.06 | −0.78 |
    | 시상대 전 시즌 1위 | 4.67 | 5.01 | −0.34 | 1.34 | 1.38 | −0.04 |
    | 시상대 전 시즌 2위 | 5.62 | 5.53 | +0.09 | 1.16 | 1.40 | −0.24 |
    | 시상대 전 시즌 3위 | 5.85 | 5.96 | −0.11 | 1.61 | 1.27 | +0.34 |
    | 4위 행 전 시즌 1위 | 4.33 | 4.44 | −0.11 | 1.26 | 1.25 | +0.01 |

    (추가 측정: 5위 행 전 시즌 2위 5.33/5.22 dX +0.11 · padT 1.15/padB 1.13 dY +0.02 · 6위 행 전 시즌 3위 동일.) **모두 |dX| ≤ 0.34 · |dY| ≤ 0.78 px** → 기준(|dY| ≤ 1 · |dX| ≤ 1~2) 충족. Jua 적용 직후(v77 패딩 그대로) 실측은 2위 리본 dX +1.10 · 전 시즌 1위 dY −1.05 · 전 시즌 2위 dX +1.77 · 전 시즌 3위 dX +1.89 · 4위 행 dY −1.99 px 로 쏠려 있었다.
  - **두 배지 수평 중심 차이(순위 리본 ↔ 전 시즌 pill)**: p1 **0.00** · p2 **0.00** · p3 **−0.01** px (≤ 1px). 다른 해상도 p1~p3: 360 −0.01/0.00/0.00 · 412 0.00/0.00/−0.01 · 1280 −0.01/−0.01/0.00.
  - **4개 해상도(360×800 · 390×844 · 412×915 · 1280×720)**: 배지 최대 |dX|/|dY| = 360 0.76/0.90 · 412 0.89/0.68 · 1280 0.90/0.96 (모두 ≤ 1px) · 슬롯 간 배지 겹침 **0px²** · 시상대 경계 최소 여백 360 1.85 / 390 1.93 / 412 1.98 / 1280 2.22 px(상단 잘림 0) · 전 시즌·순위 글씨 줄바꿈 **0건** · 캐릭터(별빛 우주비행사 헬멧·로열 왕관) 최악 프레임 클리어런스 p1/p2/p3 = 360 **1.69/7.68/7.21** · 390 **4.35/10.88/10.39** · 412 **6.12/13.13/12.58** · 1280 **7.73/17.69/17.03** px (실제 애니메이션 최소 360 p1 3.04 → 1280 p2 18.71 px, 전 슬롯 > 0).
- **③ 캐시 버스팅(v78)** — `engine.js` `MJ.VERSION 'v78'` · `?v=20261230v78` 107건(index 55 · game 37 · style 7 · manifest 2 · admin 6) · 구 `20261230v77` 0건.
- **④ 검증 — Playwright `downloads/mj_v78/verify_v78.py` 로컬 130/130 PASS · 라이브 133/133 PASS** (실서버 쓰기 0: `get_monkey_weekly_leaderboard` 읽기 RPC 응답만 모의 · `submit_*` 호출 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v77 요청 0 · OS 이모지 0).
  - **주아체 로드**: `document.fonts` `Jua` `status loaded` · `document.fonts.check('400 16px Jua')` true · `body` font-family 첫 항목 `Jua` · `font-synthesis: none` · `-webkit-font-smoothing: antialiased` · `text-rendering: optimizelegibility` · `assets/fonts/Jua-Regular.woff2?v=20261230v78` HTTP 200 369,064B · 외부 CDN(fonts.googleapis/gstatic) 요청 0.
  - 시나리오 3종 × 4해상도: `all9`(시상대 3 + 전 시즌 3 + 4·5·6위 행 prev 1/2/3) · `screenshot_B`(실기기 캡처 재현 몰리·짜이·몰리 + 4위 정글대장 전 시즌 2위 · 2위는 전 시즌 배지 없음) · `single_row_D`(빈 2·3위 슬롯). 4위 이하 행 `.rank-row .prev-badge` 는 `inline-flex · margin-left 4px · 닉네임 오른쪽 같은 줄 · Jua` 가로 배치 유지.
  - **라이브 HTTP**: GitHub Pages `status: built`(커밋 `811b16f`) · `?v=20261230v78` index/style.css/game.js/engine.js/manifest.webmanifest/admin.html/assets/fonts/Jua-Regular.woff2/OFL.txt 모두 200 · 라이브 구 v77 문자열 0.
  - **라이브 스크린샷**: `downloads/mj_v78_podium_mobile.png`(390×844 dsf=3 전체 주간 랭킹 모달 · 1·2·3위 + 4위 행) · `downloads/mj_v78_podium_zoom.png`(1·2·3위 배지 + 4·5·6위 행 `.prev-badge` 초확대 크롭) · `downloads/mj_v78_lobby_mobile.png`(390×844 dsf=3 메인 로비 — 주아체 전체 느낌 · 잘림/줄바꿈 회귀 0) · 커밋 `811b16f`.

## v77 — 🏆 주간 랭킹 시상대 '전 시즌' 배지 세로 정렬 (#37137)

- **사용자 지시**: `#37137` "전시즌 1위가 1등 밑에 왔으면 좋겠는데" — 실기기 캡처(`attachments/2026-12-30/23464-9a0e665e967247fe822a0d0a0146367d.jpg`)에서 1위·3위 `몰리`의 `전 시즌 1위` 배지가 순위 리본 옆(가로)에 붙어 3위 쪽은 오른쪽 테두리에 바짝 붙어 있던 것을 순위 배지 **바로 아래(세로 정렬)** 로 변경.
- **① 세로 배치 (`game.js` `renderRankPodium` · `style.css` v77 블록)**
  - `.rank-podium .podium-badge` 를 `flex-direction: column; align-items: center; justify-content: flex-start` 로 — 순위 리본(`.podium-rank-badge`) 아래 중앙에 `.prev-badge` 가 오도록.
  - `prevBadgeFor(nm)` 결과가 있을 때만 `.podium-badge.has-prev` 클래스 추가(구형 WebView `:has()` 의존 회피). `.has-prev` 는 `gap: 4px`(1위는 3px) · 리본 꼬리(`::after`) 숨김 · `.prev-badge` `line-height: 1.05`.
  - 2줄이 되어 아래로 길어진 만큼 `p1 top 0.5%`(기존 1.4%) · `p2 16.2%` · `p3 20.8%` 로 올려 별빛 우주비행사 헬멧·왕관과 겹치지 않게 조정. 4위 이하 `.rank-row .prev-badge` 는 기존처럼 닉네임 옆 가로 배치 유지. `podium-rays`·`podium-sparkles`·`podium-ped` 명판 빛은 무변경.
- **② 캐시 버스팅(v77)** — `engine.js` `MJ.VERSION 'v77'` · `?v=20261230v77` 105건(index 54 · game 37 · style 6 · manifest 2 · admin 6) · 구 `20261226v76` 0건.
- **③ 검증 — Playwright `downloads/mj_v77/verify_v77.py` 로컬 186/186 PASS · 라이브 188/188 PASS** (실서버 쓰기 0: `get_monkey_weekly_leaderboard` 읽기 RPC 응답만 모의 · `submit_*` 호출 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v76 요청 0 · OS 이모지 0).
  - 시나리오 4종 × 4해상도(360×800 · 390×844 · 412×915 · 1280×720): `screenshot_B`(실기기 캡처 재현 1위 몰리·2위 짜이·3위 몰리 → 1·3위만 전 시즌 1위) · `all3_A`(1위 별빛 우주비행사 헬멧·2위 로열 왕관·3위 우주비행사 — p1·p2·p3 전원 전 시즌 1/2/3위) · `p1_none_C`(p1만 배지 없음·p2·p3 있음) · `single_row_D`(1행 + 빈 2·3위 슬롯, 390 한 번).
  - **겹침·경계·줄바꿈**: 순위 리본 ↔ 전 시즌 배지 겹침 `0px`(간격 실측 p1 3px · p2·p3 4px) · 슬롯 간 배지 겹침 `0px²` · 시상대 카드 경계 잘림 `0px`(p1 상단 여유 360 1.85 · 390 1.92 · 412 1.98 · 1280 2.22px) · 전 시즌 텍스트 줄바꿈 `0건`(전부 1줄 · 가로 넘침 0 · 폰트 7~10px) · 4위 이하 `.rank-row .prev-badge` 는 `inline-flex` · `margin-left 4px` 가로 배치 유지.
  - **캐릭터 헬멧·왕관 가림 0**: 최악 프레임(최대 점프 0.10/0.055H + 최대 기울기 + 최대 스케일 동시 보수 계산) 클리어런스 — `all3_A` 360: p1 1.67 · p2 7.66 · p3 7.21px / 390: 4.34 · 10.87 · 10.38px / 412: 6.11 · 13.13 · 12.57px / 1280: 7.71 · 17.70 · 17.02px. 실제 애니메이션 t 표본(60fps·20초) 최소값은 360 p1 3.02px ~ 1280 p2 18.72px. `screenshot_B`·`p1_none_C` 도 전 슬롯 > 0 (p1 배지 없을 때 p1 14.92~24.51px 로 공중에 뜨지 않음).
  - **라이브 HTTP**: GitHub Pages `status: built`(커밋 `8be8992`) · `https://jinsoo-ai.github.io/monkey-jump/?v=20261230v77` 및 `style.css`·`game.js`·`engine.js`·`manifest.webmanifest`·`admin.html` `?v=20261230v77` 모두 200 · 라이브 구 v76 문자열 0.
- **라이브 스크린샷**: `downloads/mj_v77_podium_mobile.png`(390×844 전체 랭킹 모달 · 캡처 재현) · `downloads/mj_v77_podium_zoom.png`(1·2·3위 배지 영역 확대 크롭 · all3) · `downloads/mj_v77_podium_all3.png`(① p1·p2·p3 전원 배지 + ② p1만 없음 혼재 비교) · 커밋 `8be8992`.

## v76 — 🛝 투석기 절벽 진입 완만한 경사로(ramp) · 🧗 벽 앞 상승 점프 수평 추진 보존(소프트락 수정) (#31996 · #32008)

- **사용자 지시**: `#31996` "단차를 없애줘" — 조진수 님이 직접 플레이하며 녹화한 영상(`attachments/2026-12-26/23202-5246deef546b44f38865602d20b8e17f.mp4` · 추출 프레임 `tmp/vid_23202/f_01.png`~`f_12.png` · 구간 4 · 6,403점 · 14:40→14:50 10초 정체 · 하트 0.5칸)에서 두 원숭이가 낮은 발판 오른쪽 끝 수직 벽에 딱 붙어 어느 쪽이 점프해도 제자리 수직 상승만 하다 같은 자리로 떨어졌다 → 이어 `#32008` "완만하게 올라가는게 낫겠어"로 평평(0px) 대신 완만한 경사로(slope)로 확정.
- **① 원인(영상 실증 — brief 의 `pad` 추정이 아니라 투석기 절벽이었다)**
  - 영상의 '압력 발판'처럼 보이는 검은 판은 coopSeesawPuzzle 의 `pad`(회색 판)가 아니라 **투석기 용암 협곡(`catapultLavaPit`) 절벽 위의 발사 버튼 패드**이고, 왼쪽에서 올라서는 지형은 `buildCatapultLavaPit` 의 `cliffY = Math.round(clampN(prev.baseY, 300, 500))` · `cliffX = Math.round(rightExtent(prev))` 로 만든 `rest → catapultCliff` **바로 붙은 수직 단차(1~48px)** 였다(prev 휴식 y 가 500 보다 낮으면 그만큼 절벽이 높아진다).
  - 두 번째 원인: `moveBody` 가로 이동 중 벽에 막히면 `m.vx = 0` 으로 지우고 `resolveMonkeyWalls`·`handleHang` 도 옆벽에서 `vx=0` 으로 지웠는데, `HOLD_ACCEL_X === 0`(가로 등속)이라 첫 스텝에 vx 가 사라지면 **발이 윗면을 넘겨도 영구히 0** → 제자리 수직 점프 → 같은 `p.x - hw` 로 추락하는 하드 소프트락(합성 벽에서 v75 재현: 10·20·30·40·60·120px 전부 dx 0 · 같은 발판).
  - `coopSeesawPuzzle` 의 `pad`(dy -6 · 간격 46~70px 점프)와 다른 협동 발판에는 바로 붙은 수직 턱이 없었다(100시드 × 200,000px 전수: 인접 1~59px 수직 턱은 `rest → catapultCliff` 뿐 · `doubleDeckPlanks` 의 deckLower→deckUpper 64~80px 는 의도된 2층 발판이라 유지).
- **② 🛝 완만한 경사로(ramp) — `buildCatapultLavaPit`**
  - `rampStep = prev.baseY - cliffY` 가 1 이상이면 `prev` 오른쪽 끝 위에 경사로 발판 1개를 추가(`role: 'catRamp'` · `type/kind/style: 'ramp'` · `ramp: { yL: prev.baseY, yR: cliffY }`): `rampW = round(step × CFG.CAT_RAMP_RATIO 3.0)` → 최대 48px/144px ≈ **18.4°**, `CAT_RAMP_MIN_W 24`(1~2px 단차도 부드럽게) · `prev.w - CAT_RAMP_FLAT_MIN 56` 을 넘지 않게 클램프(100시드 최소 평지 여유 78px) · `x = cliffX - rampW`, `y = cliffY`, `h = CAT_RAMP_H 26`.
  - cliff·발사 패드·투석기·숫돌·바나나·RNG 스트림은 그대로(**rng 소비 0** · 플랫폼 1개만 추가 → 시드 결정론·온라인 host/guest 동일 · solo/host/guest 시드 9 발판 시그니처 완전 일치).
  - **물리(일방통행 경사면 — seesaw 와 같은 규칙)**: `rampSurfaceY(p, x) = yL + (yR-yL)·u`(u=0..1 클램프) · `moveBody` 가로 이동에서 `ramp` 는 옆벽 밀기 없음 · 세로 이동에서 `m.vy >= 0 && oldFeet <= syR + 2.5 + |vx·dt|·|slope| && ny+hh >= syR` 이면 경사면에 착지(`ny = syR - hh`) · `resolveMonkeyWalls`·`handleHang` 도 경사로는 일방통행(매달려 끌려오면 경사면 착지) · `isSafeStatic` 에서 제외 · `platRectAt` 에 `ramp` 복사 → `simulateJump` 궤적 예측도 동일.
  - **렌더(`game.js` `drawRamp`)**: 바이옴(`themeForWorldX(p.x+p.w/2)`) grass/pillarKind 색으로 경사면을 따라 지각 캡(두께 17px · 물결 스캘럽 · 하이라이트 · 풀잎/불티) + 캡 아래 몸통(`prev` 지각 24px 까지 덮어 평지 지각을 가림 · 그 아래 `prev` 몸통 질감은 그대로) · 왼쪽 끝 테두리 생략 → 앞 발판 크러스트와 이음매 없이 이어진다. 화산·빙하·초원 등 모든 바이옴 공통.
- **③ 🧗 벽 앞 상승 점프 수평 추진 보존 — `moveBody` · `resolveMonkeyWalls` · `handleHang`**
  - 벽에 막히면 위치는 그대로 벽면(`p.x - hw`, 관통 0)에 묶되 `if (m.vy >= 0) m.vx = 0;` — **상승 중(vy<0)에는 원래 vx 를 보존**, 발이 윗면(`p.y + 1.5`)을 넘는 스텝에만 원래 vx 로 앞으로 나간다. 하강 중(vy>=0)에는 기존처럼 0(높은 벽 월클라임·줄 폭발 방지).
  - 합성 벽 10/20/30/40/60/120px: v75 는 dx 0 고착 → v76 은 원래 vx 로 윗면에 착지(점프 중 벽면 관통 0). 180/300px 는 올라가지 못하고 벽 앞으로 내려와 착지(관통·순간이동 0). `simulateJump` 예측 == 실제 `step()` 6종 완전 일치.
- **무변경** — v75 게임오버 시안 A(크림·골드) · `광고 보고 이어하기` 1/1 배지 · 부활 하트 3개 · v74 전면광고 락·물속 가시복어 · v73 HUD 3D 버튼·여자 `어이!`·터치 고착 5경로 · v72 구출 토스트 제거 · 기존 CFG 상수 388개(변경 0, 경사로 4개만 추가).
- **검증** — QuickJS `downloads/mj_v76/test_engine_v76.py` **302/302 PASS**(v75 스위트 290건 재사용 + v75 기준 diff·경사로 V76-1~12). Playwright `downloads/mj_v76/verify_v76.py` 로컬 **121/121 PASS** · 라이브 **121/121 PASS**(GitHub Pages).
  - **100시드 × 200,000px(점수 8,000) 전수**: 투석기 절벽 경사로 21개 · 기하 불량 0 · 최대 기울기 tan 0.333(18.43° ≤ 22°) · 최대 단차 48px · prev 평지 여유 최소 78px · 그 외 인접 수직 턱(1~59px) **0건** · 의도된 2층 발판(≥60px) 93건 유지.
  - **실제 생성 경사로 8시드(단차 48·46·45·40·36·22·16·9px) × 4시나리오**(두 원숭이 겹쳐 평지 출발 hold 4·8초 · 벽에 붙어 경사로 위 출발 hold 4·탭 1): 32/32 둘 다 절벽 위 착지 · 벽 관통 0 · 게임오버 0.
  - **Playwright 121건**: v75 117건 재사용(v76 기준 갱신) + S15 4건(경사로 기하 · 경사로 앞 평지 출발 · 실제 포인터 입력 250ms 홀드로 두 원숭이 모두 절벽 위 착지 · 콘솔/페이지 에러 0). v72 녹화 스케줄(vclock) 재생이던 S10 `구출 토스트 0` 은 v76 물리 변경으로 타임라인이 달라져 엔진 상태 주입(시드 12345 · 발판 4 위 m0 · 오른쪽 60px·아래 90px m1 → 매달림 → 점프 → 구출 1회)으로 같은 항목(구출 토스트 0 · `구출!` 플로팅 · 분홍 버스트 · rescues 1)을 결정적으로 검증하도록 재구성했다.
  - **라이브 스크린샷**: `downloads/mj_v76_pad_ramp_before_live.png`(경사로 진입 전 평지) · `downloads/mj_v76_pad_ramp_after_live.png`(완만한 경사로를 올라 압력 발판 앞 절벽 위에 선 상태) · `downloads/mj_v76_ledge_climb_before_or_pos_live.png` · `downloads/mj_v76_ledge_climb_after_live.png` · `downloads/mj_v76_lobby_390_live.png` · 커밋 98f369f.

## v75 — 🎨 게임오버 시안 A(밝은 크림·골드) 리뉴얼 · 📺 `광고 보고 이어하기` `1/1` 배지 · ❤️ 부활 하트 3개 전체 회복 (#31273 · #31333)

- **사용자 지시·승인**: `#31273` "광고보고 이어하기 밑에 내용 지워주고, 광고보고 이어하기 옆에 1/1 로 표기했으면 좋겠어" · "그리고 광고보고 이어하기 할때 하트 1개보다 3개가 좋을것 같아" · 게임오버 보드 시안 A(`downloads/mj_v75_mockups/mockup_go_A_cream.png`) 승인.
- **① 🎨 게임오버(`#gameover`, '생명력이 다했어요!') — 시안 A 1:1 리뉴얼** (`index.html` · `style.css`, `#gameover` 전용 스코프)
  - 외곽 크림 카드 `#fff9e8` + 흰색 외부 테두리 + 골든 안쪽 라인 `#daa43e` · 둥근 모서리 · 부드러운 드롭 섀도.
  - 상단 둥근 핑크-크림 배지 안 깨진 하트(`mj-i heart_broken`, OS 이모티콘 0) · 우드 브라운 타이틀 `#603416`.
  - **최종 거리 점수 히어로 박스** — 흰 카드 + 골드 테두리, 큰 점수 `#da7610`, 하단에 걸친 골드 필 `최고 기록 N점`(`#gameover-best`). 기존 `gameover-sub` 긴 안내 문구는 숨김(레이아웃 생략).
  - **2×2 서브 스탯 그리드** — 크림 타일 `#fffcf2` + 베이지 테두리: 달성 난이도(돌파 점수는 둘째 줄 작은 글씨 `.go-tier-pass`) / 모은 바나나(3D 바나나 아이콘 + `N개`) / 생존 시간 / 낙하 횟수.
  - **계정 레벨 EXP 카드** — 연골드 크림 `#fcf1d6` + 골드 테두리, 주황 3D `Lv.N` 필 + `+N EXP`, `LEVEL UP!`은 밝은 카드와 대비되는 주홍-오렌지 배지, 게이지·`현재 / 필요`·`다음 레벨까지 N점`·`go-acc-note` 유지.
  - **동적 안내 고가독성** — `gameover-mult` · `gameover-rank` · `go-invite-banner` · `gameover-rematch` 를 밝은 크림 위 어두운 갈색으로 갱신, 빈 안내는 자리 차지 0(`:empty { display: none }`).
  - **버튼 3단** — `광고 보고 이어하기`(글로시 스카이 블루 3D + `ico_ad_tv.png`) / `다시 도전`(에메랄드 56%) + `로비로`(크림-골드 44%) / `주간 랭킹 보기`(골든-앰버 + 트로피).
  - 하단 여백 정리 — 마지막 버튼 아래 균등 패딩으로 360×740 · 390×844 · 412×915 전부 스크롤 없이 한눈에 들어옴.
- **② 📺 `광고 보고 이어하기` 버튼 내부 정리 (#31273)** — 하단 보조 문구(`#go-revive-note`) 제거, 버튼 라벨 바로 오른쪽에 남은/총 횟수 알약 배지 `1/1`(`#go-revive-count`, 남은 횟수 `MJ.AD_RULES.revivePerRun - State.reviveUsed` / 총 횟수). 온라인 2인 배리어 상태 문구(`상대 광고 시청 중…` 등)는 버튼 아래 1줄 상태 텍스트 `#go-revive-status` 로 이동.
- **③ ❤️ 보상형 광고 부활 — 하트 3개 전체 회복 (#31333)** — `engine.js` `AD_RULES.reviveHp: 1.0 → 3.0`(=`CFG.MAX_HP`) 1줄 · `applyAdRevive` → `world.hp 3.0` · 토스트 `하트 3개로 부활`(5곳) · `VERSION: 'v74' → 'v75'` 1줄.
- **무변경** — v74 전면광고 락 분리(`State.interstitialBusy`)·온라인 배리어 롤백 · v73 HUD 3D 버튼 3종·여자 `어이!`·터치 고착 5경로 · v72 구출 토스트 제거 · v71 공지/종료확인/정책페이지 · 물리·생성기·물속 복어 회피.
- **검증** — QuickJS `downloads/mj_v75/test_engine_v75.py` **290/290 PASS**(v74 스위트 286건 재사용 + v75 V75-1~4). Playwright `downloads/mj_v75/verify_v75.py` 로컬 **117/117 PASS** · 라이브 **117/117 PASS**(GitHub Pages).
  - **부활 하트 3개(QuickJS)**: `MJ.AD_RULES.reviveHp === 3.0 === CFG.MAX_HP` · `revivePerRun 1` · `applyAdRevive` → `world.hp 3.0` · `epoch +1` · `respawnProtect 0.8` · `adRevive` 이벤트 `hp 3.0` · `reviveUsed 1` · 같은 판 2회째 `limit` 실패 · hp 0.5에서도 3.0 회복 · `git diff b67d0b7 engine.js` = `VERSION` 1줄 + `AD_RULES reviveHp` 1줄뿐(물리·생성기·CFG 381 상수 무변경).
  - **광고 이어하기 1/1 배지(런타임)**: 3판째 전면광고 종료 후 버튼 활성(`disabled false`) · `#go-revive-count` `1/1` 이 라벨 바로 오른쪽 같은 줄 · `#go-revive-note` 0 · 버튼 안 `small` 0 · 버튼 텍스트에 `직전`/`부활`/`이번 판` 0 · 실제 클릭 → 부활 `world.hp 2.9987`(하트 3개) · HUD 하트 `data-hp 3.00`·클립 `30.00 / 30.00 / 29.96`·빈 하트 0 · 토스트 `하트 3개로 부활`(기존 `하트 1개 소모!` 토스트 0) · `reviveUsed 1`.
  - **시안 A 레이아웃(360×740 · 390×844 · 412×915)**: 390 카드 366×627 상·하단 여백 18px/18px · 360 카드 336×609(상단 65px·하단 65px · 오버레이 스크롤 0) · 412 카드 388×639 · 요소 겹침 0 · 세로 중앙 · 다시 도전 56% / 로비로 44% 한 줄 · 가로 넘침 0.
  - **밝은 크림 위 가독성 대비**: 제목 9.98 · 점수 3.19(34px 굵은) · 히어로 라벨 4.97 · 타일 라벨 5.51 · 타일 값 12.25 · `+EXP` 5.19 · EXP 하단 6.1 · 랭킹 안내 7.09 · 협동 2배 산식 7.31 · 다시하기 7.57 · 초대 배너 7.87 · 최고 기록 필 6.9 · 1/1 배지 9.13 · `LEVEL UP!` 배지 8.76(어두운 갈색 #5a2200 on 골드).
  - **온라인 상태 1줄**: 상대가 이어하기 요청·광고 시청 중 → 버튼 라벨 `광고 보고 함께 이어하기` + `1/1` · 버튼 아래 `#go-revive-status` `상대 광고 시청 중…`(이모지→아이콘 치환 · OS 이모지 0) · `gameover-rematch` 중복 문구 0 · 상태 색 대비 6.17.
  - **회귀 유지**: 100시드 물고기-기둥 1,343웅덩이·882마리 충돌 0(시각 ±26px·히트박스 ±13px·최소 이격 42.0px) · v74 전면광고 고착/거부/예외 복구 · v73 HUD 3D 버튼·여자 `어이!`·터치 고착 5경로 · v72 구출 토스트 0 · v71 공지/종료확인/정책페이지(md5 동일) · OS 이모지 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v74 응답 0 · Supabase 실 쓰기 0.
  - **라이브 스크린샷**: `downloads/mj_v75_gameover_390_live.png` · `downloads/mj_v75_gameover_360_live.png` · `downloads/mj_v75_gameover_levelup_live.png` · `downloads/mj_v75_after_revive_hp3_live.png` · `downloads/mj_v75_lobby_390_live.png` · 커밋 d7dc8b8.

## v74 — 📺 광고 보고 이어하기 고착 수정 · 🐡 물속 가시복어 벽 통과 수정 (#31029)

- **사용자 제보**: `#31029` ① 광고 보고 이어하기가 안 될 때가 있음 ② 어느 구간에서 물고기가 벽을 지나서 넘어감 ③ 스킨 없이 기본 탐험가로 여자 `어이!` 확인 요청(→ 기본 `탐험가` + 여자 `'f'` 로 `eoi_f.mp3` 재생 실증).
- **① 📺 `광고 보고 이어하기` 버튼 영구 비활성 고착 수정 (`game.js`)**
  - 원인: `showGameOver()` → `bankRunAndProgress()` → `maybeShowInterstitialAfterRun()` 이 첫 1판 스킵 후 3판마다 `bridge.interstitial({ placement: 'gameover_result' })`(모의 260ms)를 띄우며 `State.adBusy = true` 로 이어하기 버튼을 비활성화했는데, 콜백이 `State.adBusy = false` 만 하고 `updateGameOverReviveUI()` 를 부르지 않아 1인 모드에서 `disabled = true` 가 영구 고착됐다(2인은 0.5초 타이머가 갱신해 가끔 풀림).
  - 수정: 전면광고 전용 락 **`State.interstitialBusy`** 를 보상형·결제 `State.adBusy` 와 분리. `maybeShowInterstitialAfterRun()` 의 `releaseInterstitial()` 이 성공·실패(reject)·동기 예외(try/catch)·무응답 타임아웃(`INTERSTITIAL_SAFE_TIMEOUT_MS = 15000`, 모의 정상 260ms) 모든 종료 경로에서 `State.interstitialBusy = false` + `updateGameOverReviveUI()` 를 즉시 호출. 버튼 `disabled = !show || State.adBusy || State.interstitialBusy`. `doAdRevive()` 진입 시 `interstitialBusy` 면 안내 토스트 후 반환.
  - 온라인 2인 배리어: `startOnlineAdBarrier()` 의 광고 실패(`{ok:false}`)·reject 시 `adLocal.want = null` 로 요청을 롤백해 '광고 시청 중…' 영구 고착을 막고 다시 누를 수 있게 했다.
  - 규칙 무변경: 첫 1판 스킵 · 이후 3판당 1회 · ₩4,900 광고제거 0회 · 판당 보상형 부활 1회.
- **② 🐡 물속 가시복어가 기둥·벽을 지나가던 현상 수정 (`engine.js` `addSwimmersForPool`)**
  - 원인: `addSwimmersForPool()` 이 물 웅덩이 `[pool.x+pad, pool.x+pool.w-pad]` 를 기둥·벽을 보지 않고 `n` 등분해, `mixedHazard` 의 `mixStep` 기둥(h=420)을 복어가 그대로 관통(40시드 스캔 20건 충돌 — 시드 3·4·8·9·11·20·23·34·37).
  - 수정: 새 헬퍼 `swimmerPlatBlockBox`(무빙 발판은 왕복 전체 범위 · 진자 그네는 스윙 호 전체 · 시소 포함) · `swimmerBlockedSpans`(수면 아래 헤엄 밴드 `swY ± SWIMMER_VIS_HALF_H(24)` 와 수직으로 겹치는 발판의 가로 구간 + 좌우 `SWIMMER_WALL_CLEAR(28)` 여유) · `swimmerOpenSegments`(열린 물 구간) 로 기둥을 가로 구간에서 뺀 뒤, **가장 넓은 열린 물 구간(≥ `SWIMMER_MIN_SEG_W(96)`)부터 배치**(한 구간이 넓으면 150px 이상으로 레인 분할 · 남는 자리 없으면 0마리).
  - 스프라이트 시각 반폭 실측: `drawSwimmer` `dh = 2.65r` · `dw = dh×160/124` · 앵커 `0.5719` → 큰 쪽 25.42px + 회전·흔들림 ≈ 26.6px → 벽 여유 **28px** 로 그림상 1px도 파고들지 않음(검수 기준 ±26px). 히트박스 `SWIMMER_R = 13` 유지.
  - 난수 소비 순서(레인마다 속도→위상→보빙 3회)를 v73과 동일하게 유지 → 이후 단락 생성·발판 배치·바나나·난이도가 시드별로 완전히 같고, 충돌하던 복어 16마리만 열린 물로 이동. CFG 숫자 상수 381개 전부 무변경(복어 전용 7개만 추가).
  - 후처리 안전망 `sanitizeSwimmers(lv)` — 템플릿 복사·초반부·무한 구간 생성 뒤 혹시라도 겹친 복어를 가장 넓게 겹치는 열린 물로 옮기고 자리가 없으면 제거(정상 생성 시 0건).
- **검증** — QuickJS `downloads/mj_v74/test_engine_v74.py` **286/286 PASS** · Playwright `downloads/mj_v74/verify_v74.py` 로컬 **101/101 PASS** · 라이브 **101/101 PASS**(GitHub Pages).
  - **100시드 물고기-기둥 전수 검사**(시드 1~100 · 40,000px 생성): 웅덩이 1,343개 · 복어 882마리 · **시각 반폭 ±26px 충돌 0건 · 히트박스 ±13px 충돌 0건** · 최소 벽 이격 42.0px · `mixedHazard` 물 웅덩이 25/25 모두 복어 배치(0마리로 죽인 구간 없음 · 총 복어 수 v73과 동일 882) · 발판 배치 해시 v73과 동일.
  - **광고 부활 고착 회귀(런타임)**: 3판째 전면광고 판정 `every-3-runs` → 광고 중 `interstitialBusy true`·버튼 일시 비활성 → 종료 직후 `interstitialBusy false`·`disabled false` 복구 → 실제 클릭 → `world.gameOver false`·`world.hp 1`·`State.screen game`·`State.reviveUsed 1` · 같은 판 두 번째 게임오버는 판당 1회 규칙(버튼 숨김·전면광고 0) · 전면광고 reject·동기 throw 에서도 즉시 복구.
  - **물고기 회피(라이브)**: 시드 3 `mixedHazard` 복어가 기둥 `[29677, 29775]`·`[30355, 30444]` 사이 열린 물 `[29817, 30313]` 에서 헤엄 — 런타임 충돌 0 · 스크린샷 `downloads/mj_v74_mixed_swimmer_live.png`.
  - **기본 탐험가 + 여자 `eoi_f.mp3`(라이브)**: `skinId explorer`(스페셜 미보유) + `spGender f` → `showEoi(0/1)` 모두 `eoi_f.mp3?v=20261226v74` 재생(`via tts` · `tF > 0` · `t0 = 0`) · 결과 JSON `downloads/mj_v74/verify_v74_eoi_explorer_f_live.json`.
  - **회귀 유지**: v73 HUD 3D 버튼 3종 · 여자 `어이!` 성별 라우팅 · 터치 고착 5경로 · v72 구출 토스트 0 · v71 공지/종료확인/정책페이지 · OS 이모지 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v73 응답 0 · Supabase 실 쓰기 0(모킹).
  - **라이브 스크린샷**: `downloads/mj_v74_gameover_revive_ok_live.png`(3판째 전면광고 직후 이어하기 버튼 활성) · `downloads/mj_v74_mixed_swimmer_live.png`(기둥 밖 열린 물의 가시복어) · `downloads/mj_v74_lobby_390_live.png`(로비 무회귀) · 커밋 20fdeff.

## v73 — 🎨 인게임 HUD 3D 버튼 3종 · 🗣️ 여자 `'어이!'` 보이스 `eoi_f.mp3` · 🛠️ 1인 모드 터치 고착 수정 (#30767 · #30941 · #30732)

- **사용자 승인**: `#30767` HUD 버튼 시안(`downloads/mj_v73_eoi/hud_btns_compare.png`) **"이건 좋다"** · `#30941` 여자 `'어이!'` **"✨ 방금 만든 따뜻한 A안 (+4.5반음 · 0.31초)"** · `#30732` 1인 모드 터치 고착 버그 코드 감사.
- **① 🎨 인게임 상단 HUD 버튼 3종(`#btn-mute` · `#btn-leave` · `#btn-help`) 크림·골드 3D 원형 버튼**
  - `style.css` `.icon-btn`: `border-radius: 50%` · `border: 2px solid #b67e2c` · `linear-gradient(180deg, #fff6e2 0%, #fbeccd 45%, #f2d69e 100%)` · 아이콘 `#683810` · inset 하이라이트 + 입체 립 `0 3px 0 #9e6c24` + 드롭섀도 · `:active` `translateY(2px)` 눌림 피드백. 크기 `38px`(≤560px `36px` — 터치 영역 ≥ 36px) · `.hud-corner` gap `6px`.
  - **음소거 상태(`.muted` = 전체 음소거 `Audio.allSilent()`)**: 차분한 베이지/그레이 톤(`#f3eee4 → #d3c5ad` · 보더 `#9a8b73` · 아이콘 `#6b5d4c` · 립 `#8d7f68`) + `mute-x` 사선 표시(`.wave` 숨김).
  - `index.html`: 버튼 3종 모두 **SVG 아이콘만**(OS 이모지 0) — `#btn-mute` `ico-spk`(스피커 + wave 2개 + mute-x · currentColor) · `#btn-leave` `mj-x-ico`(currentColor · stroke-width 4.2) · `#btn-help` 텍스트 `?` 제거 → `ico-q` SVG 물음표(path + circle).
  - 인게임 점수 배지(`구간 1 356점 최고 9,369`)·바나나/타이머 필·하트 3개와 `360/390/412/1280` 전부 겹침 0건.
- **② 🗣️ 여자 캐릭터 전용 `'어이!'` 보이스 `eoi_f.mp3` 연동 (#30941)**
  - `downloads/mj_v73_eoi/eoi_a_warm.mp3` → `projects/monkey-jump/eoi_f.mp3` 복사(바이트 동일 · md5 `127fe9ee9daf599760a8d5cf3582b49e` · 4,432B · 0.313s). 기존 `eoi.mp3` 무변경(2,684B · md5 `64f19119317132893435b407cb564e52`).
  - `index.html` preload `eoi.mp3?v=20261226v73` + `eoi_f.mp3?v=20261226v73`.
  - `game.js` `Audio`: `initEoiAudio()` 가 두 파일을 모두 `new window.Audio(...)` 로 프리로드(`canplaythrough`/`loadeddata`/`error` 리스너 각각 · `preload='auto'` · `load()`), `applyVolumes()` 가 둘 다 SFX 볼륨 반영.
  - `Audio.eoi(gender)`: `'f'` → `eoiAudioF`(`eoi_f.mp3`) · `'m'`/기본/미상 → `eoiAudio`(`eoi.mp3`) · `muted` 가드(`mark('muted')`) · 재생 실패 시 `tts-fallback` → `eoiTone()` Web Audio 폴백 유지. `Audio.lastEoiGender` · `Audio.lastEoiSrc` 추가.
  - `showEoi(idx)` → `var eg = monkeyGender(idx); Audio.eoi(eg);` — 1인 모드는 `MJ.soloGenders(State.spGender)`(`남+남`→`eoi.mp3` · `여+여`→`eoi_f.mp3`), 2인 협동은 `idx` 별 성별(`world.monkeys[idx].gender` / 상대 `State.remoteGender`). `State.lastEoi = { idx, gender, src, via, at }`.
  - **v61 유지**: 잠긴 털색/스킨 클릭은 계속 `Audio.uiDenied()` 만(인게임 `Audio.eoi(eg)` 1곳뿐 · `Audio.eoi()` 0건).
- **③ 🛠️ 1인 모드 모바일 터치 고착(짧게 눌렀는데 길게 뛰는) 버그 수정 (#30732)**
  - 원인: 해제 이벤트를 놓치면 `State.pointerHold = true` 가 잔류 → 최대 `0.55초` 풀점프.
  - `game.js` 입력 해제 경로 보강: `window.addEventListener('pointercancel', releasePointer)` · `canvas.addEventListener('lostpointercapture', releasePointer)` · `window.addEventListener('touchcancel', releaseAllPointers)` · `document.addEventListener('visibilitychange', document.hidden → releaseAllPointers())` · `window.addEventListener('blur', … releaseAllPointers())`.
  - `releaseAllPointers()` = `State.pointerId = null; State.pointerHold = false; State.pressLatch = false;`
  - `pointerdown` 잔류 포인터 가드: 이전 `pointerId` 가 남아 있고 새 `pointerId` 와 다르면 — `e.isPrimary === false`(진짜 멀티터치 두 번째 손가락)는 기존처럼 무시, 그 외(잔류)는 `releaseAllPointers()` 후 새 탭 허용.
  - **`engine.js`는 `VERSION: 'v72' → 'v73'` 1줄만 변경**(`git diff 5160efb -- engine.js` = VERSION 1쌍뿐 · 물리·난이도·생성기 무변경).
- **검증** — QuickJS `downloads/mj_v73/test_engine_v73.py` **277/277 PASS**(v72 스위트 268건 재사용 + v73 V73-1~10). Playwright `downloads/mj_v73/verify_v73.py` 로컬 **84/84 PASS** · 라이브 **84/84 PASS**(GitHub Pages).
  - **HUD 3D 버튼(런타임)**: `#btn-mute` · `#btn-leave` · `#btn-help` computed `border-radius 50%` · `border-color rgb(182, 126, 44)` · `background-image linear-gradient(rgb(255, 246, 226) 0%, rgb(251, 236, 205) 45%, rgb(242, 214, 158) 100%)` · `color rgb(104, 56, 16)` · `box-shadow … rgb(158, 108, 36) 0px 3px 0px` · 터치 36~38px · 음소거 상태 `.muted` 베이지/그레이 그라데이션 + `mute-x` 표시 · `360/390/412/1280` 겹침 0.
  - **여자 `'어이!'`(런타임)**: 1인 여자(`여+여`) `showEoi(0/1)` → `eoiAudioF` `eoi_f.mp3?v=20261226v73` 재생(`via tts` · `lastEoi.gender 'f'` · `src 'eoi_f.mp3'`), 1인 남자(`남+남`) `showEoi` → `eoi.mp3?v=20261226v73` 재생(`via tts` · `src 'eoi.mp3'`) · 2인 `idx` 별 성별 라우팅.
  - **터치 고착(런타임)**: 짧은 탭 → `pointerHold false` · `holdTime` 최소 스텝(≈1프레임 0.017s) 유지 · `pointerdown` 뒤 `lostpointercapture` / `window.pointercancel` / `touchcancel` / `visibilitychange(hidden)` / `blur` 각각 즉시 `pointerHold false && pointerId null && pressLatch false` · 잔류 pointerId 뒤 새 primary 탭 허용 · 두 번째 손가락(비주 포인터) 무시.
  - **회귀**: v72 구출 토스트 0 · v71 공지/종료 확인/해적 캡틴/정책 페이지 · OS 이모지 0 · 콘솔/페이지 에러 0 · 404 0 · Supabase 실 쓰기 0(모킹).
- **캐시 버스팅** — `MJ.VERSION = 'v73'` · 활성 자산 전부 `?v=20261226v73` (index 54 · game 37 · style 6 · manifest 2 · admin 6 = 105건, 구 `20261226v72` 0건).
- **변경 파일**: `engine.js`(VERSION v73 1줄) · `game.js`(v73 헤더 · `Audio.eoi(gender)`·`eoiAudioF`·`showEoi` 성별 라우팅 · 터치 해제 리스너 5종·`releaseAllPointers`·pointerdown 잔류 가드 · `__MJ.v73` 훅 · 캐시 v73) · `style.css`(`.icon-btn` 크림·골드 3D 원형 · `.muted` · v73 섹션) · `index.html`(HUD 버튼 SVG 아이콘 3종 · `eoi_f.mp3` preload · 캐시 v73) · `eoi_f.mp3`(신규) · `manifest.webmanifest`·`admin.html`(캐시 v73) · `README.md`.
- **배포**: 커밋 `b67d0b7` (main push → GitHub Pages 빌드 후 라이브 `?v=20261226v73` 응답 확인). **라이브 스크린샷**: `downloads/mj_v73_ingame_hud_390_live.png`(인게임 크림·골드 버튼 3종) · `downloads/mj_v73_ingame_hud_muted_live.png`(음소거 상태 버튼) · `downloads/mj_v73_ingame_hud_360_live.png`(좁은 폰 360px 겹침 0) · `downloads/mj_v73_lobby_390_live.png`(로비 무회귀).

## v72 — 🔕 구출 토스트 제거(`한 원숭이가 다른 원숭이를 구출했어요!`) · 🏷️ 랭킹 빈 상태 안내문 `keep-all` (#30644)

- **사용자 요청**: 쇼츠 v2 검수 중 "마지막으로 한 원숭이가 다른원숭이를 구했어요 없애도 좋을거같아" (`#30631`) → 카드 선택 `#30644` **"✨ 게임 + 쇼츠 둘 다 제거 (추천!)"** — 게임(`v72`)과 18초 홍보 쇼츠(`v3`) 둘 다에서 제거.
- **① 🔕 구출 토스트 제거 (`game.js` `case 'rescue'`)**
  - 구출 이벤트에서 띄우던 `toast('🎉 한 원숭이가 다른 원숭이를 구출했어요!', 'pink', 1900)`(1인) · `toast('🎉 ' + 구출자 + ' 님이 ' + 피구출자 + ' 님을 구출했어요!', 'pink', 1900)`(2인) 호출만 삭제.
  - **구출 효과 자체는 100% 그대로** — `구출!` 플로팅 텍스트(`addFloatText(v.x, v.y - 64, '구출!', '#ffd84d')`) · 분홍 버스트(`spawnBurst(v.x, v.y - 10, 24, '#ff9ad2')`) · `Audio.rescue()` 효과음 · 물리/엔진(`engine.js` 는 `VERSION` 1줄만 변경).
- **② 🏷️ 랭킹 빈 상태 안내문 `keep-all`**
  - `.rank-empty` · `#rank-modal .rank-empty` 에 `word-break: keep-all; overflow-wrap: break-word;` — `닉네임을 설정하고 게임 오버하면 자동으로 등록됩니다.` 의 `등록됩니/다.` 1글자 줄바꿈 제거.
- **③ 📱 18초 홍보 쇼츠 v3** — `v72` 코드로 `workspace_tmp/mj_shorts/` Take A(시드 12345, run 1332–1511 = 프레임 0–179, 0.0–6.0초)만 재캡처해 1·2구간에서 구출 토스트가 완전히 사라진 깨끗한 화면 확보 · 3·4구간(프레임 180–449)과 5구간 아웃트로(450–539, URL 칩 없음·정중앙)는 v2 그대로 재사용 · 오디오 `mix.wav` 그대로 · 1구간 `내가 구해줄게!` · 2구간 `줄 하나에 목숨 둘` 유지 · `구출!` 플로팅·분홍 버스트·빙하 협곡 진입 유지.
- **검증** — QuickJS `downloads/mj_v72/test_engine_v72.py` **268/268 PASS** (v71 스위트 261건 재사용 + v72 V72-1~7 7건). Playwright `downloads/mj_v72/verify_v72.py` 로컬 **52/52 PASS** · 라이브 **52/52 PASS** (GitHub Pages).
  - **구출(런타임·라이브)**: 시드 12345 가상시계로 촬영과 동일한 0–1511프레임 재생 — 프레임 110부터 `구출!` 플로팅 텍스트 · 분홍 버스트 `#ff9ad2` 유지(프레임 116 입자 26개) · `rescues 2`(이전 구간 1 + 이번 1 · 구간 내내 동일) · 프레임 116 `#toasts` = `['빙하 협곡 진입!']` 1건뿐(구출 토스트 0 — v71 구현이면 2건) · 토스트 로그 2건(`노을 화산 진입!` · `빙하 협곡 진입!`) 중 구출 문구 0건 · 상태 solo·code v72 · `vtErr` None · v70 촬영분(v2)과 같은 프레임 같은 점수(400)·위치(x0 10039.7 · x1 10239.0).
  - **랭킹 빈 상태(라이브)**: `.rank-empty` `word-break keep-all` · `overflow-wrap break-word` · `등록됩니다.` Range rect 1개(한 줄) · `등록됩니/다.` 1글자 분리 0 · 가로 넘침 0 — `닉네임을 설정하고 게임 오버하면 자동으로` / `등록됩니다.` 로 자연스럽게 줄바꿈.
  - **회귀**: 콘솔/페이지 에러 0 · 404 0 · 구 v71 응답 0 · OS 이모지 0 · Supabase 실 쓰기 0(모킹 — 읽기 전용 leaderboard RPC 3건) · v71 공지 팝업·나가기 확인 팝업(일시정지)·해적 캡틴·정책 페이지·랭킹 하단 keep-all 무회귀 · 360/390/412/1280 겹침 0.
- **캐시 버스팅** — `MJ.VERSION = 'v72'` · 활성 자산 전부 `?v=20261226v72` (index 53 · game 36 · style 6 · manifest 2 · admin 6 = 103건, 구 `20261226v71` 0건).
- **변경 파일**: `engine.js`(VERSION v72 1줄) · `game.js`(v72 헤더 · 구출 토스트 2줄 제거 · 캐시 v72) · `style.css`(`.rank-empty` keep-all · v72 섹션) · `index.html`·`manifest.webmanifest`·`admin.html`(캐시 v72) · `README.md`.
- **배포**: 커밋 `7694d0c` (main push → GitHub Pages 빌드 후 라이브 `?v=20261226v72` 응답 확인). **라이브 스크린샷**: `downloads/mj_v72_rescue_116_live.png`(프레임 116 — `구출!`+분홍 버스트, 구출 토스트 0) · `downloads/mj_v72_rank_empty_live.png`(랭킹 빈 상태 keep-all) · `downloads/mj_v72_notice_modal_live.png` · `downloads/mj_v72_lobby_390_live.png` · `downloads/mj_v72_skins_pirate_live.png` · `downloads/mj_v72_rank_footer_live.png` · `downloads/mj_v72_privacy_mobile_live.png` · `downloads/mj_v72_exit_confirm_live.png`.
- **쇼츠 v3**: `downloads/mj_promo_shorts_18s_v3.mp4` (14,800,178 B · 1080×1920 · 30fps · 540프레임 18.000000s · H.264 High yuv420p 6.37 Mbps + AAC LC 44.1 kHz 2ch 196 kbps 18.000000s · `moov` 36 < `mdat` 20,488 `+faststart`) · 검수 키프레임 `downloads/mj_shorts_check/check_2_rescue_v3.png`(3.85s = 프레임 116) · 1·2구간(프레임 0–179) v72 재캡처(토스트 0) · 3·4·5구간(180–539) v2와 디코드 비트 동일 · 오디오 v2와 바이트 동일(`mix.wav` lag 0).

## v71 — 📢 비공개 테스트 공지사항 팝업 · 🚪 인게임 X(나가기) 확인 팝업 · ✏️ 해적 캡틴 오타 수정 · 랭킹 하단 `keep-all` · 🌐 `privacy.html`·`account-delete.html` GitHub Pages 공개 (#30422 · #30427 · #30456 · #30513)

- **사용자 요청**: 비공개 테스트 공지사항 팝업(`#30422`·`#30427`) + 전체 검수 오타·줄바꿈 + Google Play 정책 페이지 공개. 추가 요청 `#30456` 인게임 X 나가기 확인 팝업 → 시안 확정 `#30513`("좋아") — **시안 1(공지사항)·시안 2(게임 종료 확인)의 문구·배치·버튼 색상을 그대로** 구현.
- **중요**: `#30328` 사업자등록 후 인앱결제 포함 출시 결정에 따라 **상점·스페셜 가격(₩3,300·₩4,900 등)은 숨기지 않고 그대로 유지** · v70 BGM 분리·획득처 팝업·보라 빛줄기·바나나 시안 B·1인 같은 성별 모두 무회귀.
- **① 📢 비공개 테스트 공지사항 팝업 (`#notice-modal`, 시안 1)**
  - **설정 스위치(코드 상단 2줄)**: `game.js` 상단 `TEST_NOTICE_ENABLED = true` · `LAUNCH_DATE_TEXT = '2027년 1월 중순 예정'` — 정식 출시 시 `TEST_NOTICE_ENABLED = false` 한 줄로 끄고, 날짜는 `LAUNCH_DATE_TEXT` 만 바꾸면 된다. `?nonotice=1` 로도 그 세션만 비활성화(다시보기 버튼도 숨김).
  - **디자인(시안 1 그대로 · 크림·골드·우드 `v60m` · OS 기본 이모티콘 0개)**: 제목 `공지사항`(주황 메가폰 SVG) · 주황 필 배지 `비공개 테스트 진행 중` · 흰 패널 안에 `정식 출시 전 비공개 테스트 기간이에요.` / `정식 출시 예정` — **`2027년 1월 중순 예정`** / `버그·의견 제보` — `sdfghjkl1471@gmail.com` / `플레이 중 불편한 점은 이메일로 알려 주세요!` · `테스트 기록은 사전 안내 후 유지·조정될 수 있어요.` · 버튼 왼쪽 **`오늘 하루 보지 않기`**(크림 `#fff7e6→#efd6a7`) / 오른쪽 **`확인`**(에메랄드 `#34d399→#10b981`, flex 1.15 : 0.85).
  - **표시 타이밍**: 기존 유저(닉네임 있음)는 로비 진입 시 1회 자동 노출(650ms) · 신규 유저는 첫 프로필 설정 `시작하기` 완료 직후(260ms) 로비에서 노출 — **프로필 설정 팝업과 겹침 0**(`noticeProfileOpen()` 가드). 데모·검증 세션(`?unlock=1`·`?start=…`·`?v53demo=1` 등)은 제외.
  - **버튼 동작**: `오늘 하루 보지 않기` → `localStorage mj_notice_dismiss_v71` 에 KST 기준 `YYYY-MM-DD` 저장 후 닫기(당일 자동 미노출·다음 날 다시 노출) · `확인` → 저장 없이 그냥 닫기 · 배경 탭 닫기.
  - **다시 보기**: 로비 상단 우측 사운드 버튼 옆 작은 **`공지`** 필(`#btn-notice` · 크림·골드 · 벨 SVG) — 언제든 다시 열기(`lobby58-actions gap 4px` · ≤400px `height 28px·font 9.5px` · 360/390/412/1280 겹침 0).
  - **`__MJ.v71` 훅**: `version` · `testNoticeEnabled` · `noticeEnabled` · `launchDateText` · `noticeVisible` · `noticeDismissedToday` · `noticeDismissDate` · `noticeKstToday` · `noticeDismissKey` · `nonoticeParam` · `openNotice` · `closeNotice` · `dismissNoticeToday` · `maybeAutoShowNotice` · `pirateName` · `exitConfirm`(`open`·`paused`·`openExitConfirm`·`cancel`·`confirm`).
- **② 🚪 인게임 `X`(나가기) 종료 확인 팝업 (`#exit-confirm-modal`, 시안 2 · `#30456`)**
  - 인게임 좌상단 `#btn-leave` 클릭 → 바로 나가지 않고 확인 팝업. 제목 `게임 종료`(주황 `!` 원 SVG, 상세 버그 아이콘) · `정말 종료하시겠습니까?` · 연주황 경고 박스 `진행 중인 점수는` / `기록과 랭킹에 포함되지 않습니다.` · `1인 모드는 팝업 동안 안전하게 일시정지돼요.` · 버튼 왼쪽 **`네`**(오렌지 `#fb923c→#ea580c`, flex 0.9) / 오른쪽 **`아니오`**(에메랄드, flex 1.1).
  - **1인 모드 안전 일시정지**: 팝업 동안 `loop()` 의 게임 물리(`dt`) 정지 — 점수·하트·위치·`world.time` 그대로. 열 때 진행 중이던 터치/홀드/키 입력(`keyHold·pointerHold·pressLatch·pointerId·soloOwner` 등)을 해제하고, `아니오` → 팝업 닫고 그대로 재개(`State.acc=0`, `State.lastTime=now` — dt 스파이크 0). 팝업 중 캔버스 `pointerdown`·게임 키 입력 차단, `Escape` = 아니오.
  - **2인 협동**: 팝업만 띄우고(물리 정지 없음) `네`를 눌렀을 때만 기존 `goHome()` 실행 — 실수로 방이 깨지지 않는다. `네` → 점수 제출 없이 `goHome()` (로비 복귀 + `bgm_lobby.mp3` 전환, `submit_monkey_weekly_score` 0건). 배경 탭 = 아니오.
  - 게임오버/결과 화면의 나가기(`#btn-go-home`·`#btn-home`)·`Escape` 키는 기존 흐름 유지.
- **③ ✏️ 오타·줄바꿈**
  - `engine.js` SKINS `pirate` 이름 **`해적 캘틴` → `해적 캡틴`** (v70→v71 engine.js git diff 는 `VERSION` + 이 오타 2줄만 — 물리 무변경).
  - 랭킹 하단 안내 `.rank-status` 에 `word-break: keep-all; overflow-wrap: break-word;` — `06_ranking.png` 의 `새 시/즌` 1글자 줄바꿈 제거(시즌 통째로 한 줄).
  - `SKINS` 10종·`SPECIAL_SKINS` 6종 이름·태그라인 + `index.html`·`admin.html` 전체 한글 오타 스캔 — 추가 오타 0건(잔여 `캘틴` 0건).
- **④ 🌐 `privacy.html` · `account-delete.html` GitHub Pages 공개**
  - `downloads/mj_playstore_kit/{privacy,account-delete}.html` → `projects/monkey-jump/` 복사(md5 일치) → 라이브 HTTP 200 · 390px 가로 넘침 0.
  - `https://jinsoo-ai.github.io/monkey-jump/privacy.html` · `https://jinsoo-ai.github.io/monkey-jump/account-delete.html`
  - `downloads/mj_playstore_kit/store_listing_ko.md` 의 `[privacy.html 공개 URL]`·`[account-delete.html 공개 URL]` 자리표시자를 실제 라이브 URL 로 치환 + 상단에 **사업자등록 후 인앱결제 포함 출시(`#30328`) 방향 전환** 메모 1줄 추가(가격은 숨기지 않고 유지).
- **⑤ 검증** — QuickJS `downloads/mj_v71/test_engine_v71.py` **261/261 PASS** (v70 스위트 249건 재사용 + v71 V71-1~12 12건). Playwright `downloads/mj_v71/verify_v71.py` 로컬 **47/47 PASS** · 라이브 **47/47 PASS**.
  - **공지(라이브)**: 기존 유저 로비 진입 자동 노출 · 시안 1 문구 그대로(제목 `공지사항` · 배지 `비공개 테스트 진행 중` · `정식 출시 전 비공개 테스트 기간이에요.` · `정식 출시 예정 2027년 1월 중순 예정` · `버그·의견 제보 sdfghjkl1471@gmail.com` · `플레이 중 불편한 점은 이메일로 알려 주세요!` / `테스트 기록은 사전 안내 후 유지·조정될 수 있어요.`) · 제목→배지→패널→버튼 세로 순서 겹침 0 · 360/390/412/1280 카드 뷰포트 안·가로 넘침 0(390 카드 340×360 · 버튼 48px) · `오늘 하루 보지 않기` → `mj_notice_dismiss_v71` = KST `2026-12-26` → 리로드 미노출 → `공지` 버튼 재오픈(당일 설정과 무관) → `확인`(저장 0) → 배경 클릭 닫기(저장 0) · 신규 유저: 프로필 설정 팝업 중 미노출 → `시작하기` 직후 노출(겹침 0) · `?nonotice=1` → noticeEnabled false·자동 노출 0·openNotice() false·공지 버튼 숨김 · `?unlock=1` 등 데모 세션 제외.
  - **나가기 확인(라이브)**: 1인 `X` → 팝업만(종료 0 · screen game 유지) · 0.85s 정지 실측 `world.time 3.067 → 3.067` · `maxX 561.6 → 561.6` · `hp 2.9954 → 2.9954` · 위치 동일 · `아니오` → 재개 `time 3.067 → 3.767` · `x0 Δ0.7px` · 다시 `X` → `네` → 로비 복귀 + `track lobby`·`playing true` + `submit_monkey_weekly_score` 0건 · 2인 협동 모의: `paused false`(정지 없음) · `네` 전까지 화면 game 유지 · `Escape` = 아니오.
  - **오타·줄바꿈(라이브)**: 기본 스킨 카드 `해적 캡틴`(화면 캘틴 0건) · `.rank-status` `word-break keep-all`·`overflow-wrap break-word`·`시즌` Range rect 1개(한 줄, `새 시/즌` 분리 0)·가로 넘침 0.
  - **정책 페이지(라이브)**: `privacy.html` HTTP 200(28,111B · 12,336자) · `account-delete.html` HTTP 200(14,370B · 4,321자) · 390px 가로 넘침 0.
  - **회귀**: 콘솔/페이지 에러 0 · 404 0 · 구 v70 응답 0 · OS 이모지 0 · 360/390/412/1280 겹침 0 · Supabase 실 쓰기 0(모킹 — 읽기 전용 leaderboard RPC 3건).
- **캐시 버스팅** — `MJ.VERSION = 'v71'` · 활성 자산 전부 `?v=20261226v71` (index 53 · game 36 · style 6 · manifest 2 · admin 6 = 103건, 구 `20261225v70` 0건).
- **변경 파일**: `engine.js`(VERSION v71 · `해적 캡틴`) · `game.js`(v71 헤더 · 공지 팝업 로직 · 나가기 확인 팝업 로직 · `?nonotice=1` · `__MJ.v71`) · `index.html`(공지 모달 · 로비 `공지` 버튼 · 나가기 확인 모달 · 캐시 v71) · `style.css`(v71 섹션 · `.rank-status` keep-all) · `privacy.html`·`account-delete.html` 신규 · `manifest.webmanifest`·`admin.html`(캐시 v71) · `README.md`.
- **배포**: 커밋 `bf0fcba` (main push → GitHub Pages `built` 확인 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v71_notice_modal_live.png` · `downloads/mj_v71_lobby_390_live.png` · `downloads/mj_v71_skins_pirate_live.png` · `downloads/mj_v71_rank_footer_live.png` · `downloads/mj_v71_privacy_mobile_live.png` · `downloads/mj_v71_exit_confirm_live.png`.

## v70 — 🪈 메인 로비 전용 BGM 분리(`bgm_lobby.mp3` vs `bgm_main.mp3`) · 🖼️ 획득처 팝업 최신 원화 통일·`미리보기` 배지 제거·두 캐릭터 정중앙 (#29826 · #29908 · #29923 · #29928 · #29945)

- **사용자 요청**: "일단 우측하단에 미리보기는 표기 안해도 될가같아 케릭터 중앙에 배치해주고 미리보기원숭이가 이전버전인것 같네? 바꿔줘 그리고 인게임 BGM이랑 메인화면 BGM이랑 달랐으면 좋겠어…" (`#29826`) — 메인 BGM 은 잔잔한 햇살 마을 감성(`#29923`·`#29928`) → 카드에서 **시안 E(`#29945`)** 확정 · 여자 우주비행사는 **"이건 A 유지"(`#29908`)**.
- **① 🪈 메인 로비 전용 BGM 분리 (`bgm_lobby.mp3` vs `bgm_main.mp3`)**
  - **새 로비 BGM**: `assets/bgm_lobby.mp3` ← `downloads/mj_v70_bgm/lobby_bgm_E_village_flute.mp3` (64.73초 · 시안 E 플루트+어쿠스틱 기타+피아노). ffmpeg 로 앞 `2.0s` 페이드인 · 뒤 `2.0s` 페이드아웃 · 44.1kHz 스테레오 · `128kbps` mp3로 최적화(1,036,581B · 64.728s · RMS 0.1s 시작 0.0028/끝 0.0000 ↔ 중간 0.164) → `BGM_OVERLAP = 2.0` 겹침 루프 이음매 매끄럽게. 기존 `assets/bgm_main.mp3`(137.5초 · v42 확정 인게임곡)는 **무변경**(md5 `19e06dd5` HEAD 일치).
  - **`Audio` 두 트랙 독립 상태**: `BGM_TRACKS_V70 = { lobby: newBgmTrack('lobby', 'assets/bgm_lobby.mp3?v=20261225v70'), main: newBgmTrack('main', 'assets/bgm_main.mp3?v=20261225v70') }` · `BGM_FADE = 0.5` · 기본 `bgmTrack = 'lobby'`. 각 트랙이 자기 `buffer·timer·sources·gain·starts·startCount·stopCount·fadeInCount` 를 가진다.
  - **전환 훅**: 메인 로비(기본) → `bgm_lobby.mp3` · `enterGame()`(1인 시작·2인 게임 시작)·`applyRestartUI()`(재시작) → `Audio.setTrack('main')` · `goHome()`(로비 복귀·닫기) 및 대기 화면 연결 실패 복귀 → `Audio.setTrack('lobby')`.
  - **0.5초 크로스페이드 + 이중 재생 방지**: `setTrack()` 이 이전 트랙에 `stopBgmTrack(old, 0.5)` 실행 — 예약 `timer` `clearTimeout`, 모든 활성 `sources` `stop(now+0.5+0.02)`, HTMLAudio 폴백 `pause()`+`currentTime=0`, 트랙 gain 0.5초 linearRamp 0 → 새 트랙은 `fadeIn=0.5` gain 0→1 페이드인으로 시작. 로딩 완료(`finishOk`)도 현재 트랙일 때만 재생하고, 루프 예약(`scheduleBgm`)·폴백(`useFallbackBgm`)도 현재 트랙이 아니면 즉시 중단 → 두 트랙 동시 무한 재생 0.
  - **공통 가드**: 볼륨 슬라이더(`bgmVol`)·음소거(`bgmMuted`)·`M` 키·`bgmGain` 버스 + v59 `bgmEffective() <= 0` 가드(디코드·소스 예약·폴백 자체 차단)를 두 트랙 모두 동일 적용. `index.html` 에 `bgm_lobby.mp3` preload 추가.
  - **`__MJ.v70` 훅**: `track` · `fadeSec` · `overlap` · `lobby`/`main` 상태(`loaded·loading·failed·started·playing·usingFallback·startCount·stopCount·activeSources·timer·nextAt·lastDur·lastOverlap·starts·fadeInCount·gain`) · `tracks` · `setTrack` · `spCharUrl` · `acquire`(팝업 bbox·배지 수).
- **② 🖼️ 획득처 팝업(`#sp-acquire-modal`) 리뉴얼 + 최신 원화 통일**
  - **`미리보기` 배지 제거**: `index.html` 의 `<span class="sp-acq-preview-badge">미리보기</span>` 삭제 + `style.css` `#sp-acquire-modal .sp-acq-preview-badge { display: none !important; }` 이중 가드.
  - **두 캐릭터 정중앙**: `#sp-acquire-modal .sp-acq-duo { transform: translateX(-30px) }` 및 `@media (max-width: 380px) { translateX(-28px) }` → `transform: none` (배지를 피하려고 왼쪽으로 밀던 오프셋 제거). 6테마 모두 두 캐릭터 그룹 BoundingBox 중심 = `.sp-acq-preview` 중심 **Δ0.00px** (픽셀 내용 중심은 −0.80~+6.11px, 드라큘라 여자 날개 비대칭).
  - **구버전 원숭이 버그 수정 (`spCharUrl()`)**: 옛 루트 `assets/sp_astro_sp_m/f.png` 등(구 디자인) 대신 **최신 원화** `assets/diff/{prefix}_{m|f}_base.png` 를 그대로 추출한 `assets/ui/sp_preview/{prefix}_{m|f}.png` 12장(6테마 × 남·여 · RGBA 256×256 · md5 100% 일치 · 외곽 6px 링 알파 0 = 검은 배경/후광 0px · 발끝 y=242 통일)을 사용. `spCharUrl()` 은 `MJ.diffColorPrefix(id) || spriteBase` 로 경로를 만든다.
  - **우주비행사 여자(`#29908` "이건 A 유지")**: `sp_astro_f_base.png` 그대로 — `sp_preview/sp_astro_f.png` md5 `07437999` 동일(수정·교체 0).
  - **공용 최신 원화**: 룰렛 0.1% 로열 백작 `rl-hero-char-m/f` · 친구 초대 한복 Set `invite-ms-thumb-m/f` · `invite-reward-skin-m/f` 도 `spCharUrl()` 을 거쳐 `assets/ui/sp_preview/sp_royal_{m,f}.png` · `sp_hanbok_{m,f}.png` 로 표시.
- **③ 검증** — QuickJS `downloads/mj_v70/test_engine_v70.py` **249/249 PASS** (v69 스위트 237건 재사용 + v70 검증 V70-1~12 12건). Playwright `downloads/mj_v70/verify_v70.py` 로컬 **40/40 PASS** · 라이브 **40/40 PASS**.
  - **BGM 스파이**: 로비 진입 `bgm_lobby.mp3?v=20261225v70` HTTP 200/디코드/재생(`lastDur` 64.73s · `lastOverlap` 2.0 · `nextAt` = 시작+62.728 · BufferSource dur 64.73) · 인게임 시작 → `bgm_main` 200/137.5s + `main.fadeInCount` 증가 · 이전 `lobby` `stopCount 1`·`timer null`·`activeSources 0` · 로비 복귀 → lobby `startCount 2`·재생 · main 정지 · 2인 시작·재시작(`doRetry`) 유지 · 0.09s 연타 4회 스트레스 후에도 최종 트랙만 활성 · `bgmMuted=true`·`bgmVol=0` 예약 0(디코드·fetch·BufferSource 0) → 해제/복원 시 현재 트랙 재생.
  - **획득처 팝업**: 6테마 전수 최신 PNG HTTP 200·natural 256·배지 0·`transform none`·외곽 알파 0·BoundingBox 중심 Δ0.00px · 스크린샷 3장(astro·dracula·hanbok) + 12장 시트.
  - **회귀**: 콘솔/페이지 에러 0 · 404 0 · 구 v69 응답 0 · OS 이모지 0 · 360/390/412/1280 겹침 0 · Supabase 실 쓰기 0(모킹).
- **캐시 버스팅** — `MJ.VERSION = 'v70'` · 활성 자산 전부 `?v=20261225v70` (index 53 · game 36 · style 6 · manifest 2 · admin 6 = 103건, 구 `20261225v69` 0건).
- **변경 파일**: `engine.js`(VERSION v70 한 줄) · `game.js`(v70 헤더 · 두 트랙 Audio `BGM_TRACKS_V70`/`setTrack`/`stopBgmTrack` · enterGame/applyRestartUI/goHome 전환 · `spCharUrl` 최신 sp_preview · 룰렛/초대 썸네일 · `__MJ.v70`) · `index.html`(배지 제거 · preload bgm_lobby · 룰렛/초대 src · 캐시 v70) · `style.css`(duo none · badge hide) · `assets/bgm_lobby.mp3` 신규 · `assets/ui/sp_preview/*.png` 12장 신규 · `README.md`.
- **배포**: 커밋 `b84822b` (main push → GitHub Pages `built` 확인 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v70_sp_acquire_astro_live.png` · `downloads/mj_v70_sp_acquire_dracula_live.png` · `downloads/mj_v70_sp_acquire_hanbok_live.png` · `downloads/mj_v70_roulette_live.png` · `downloads/mj_v70_lobby_mobile_390_live.png` · `downloads/mj_v70_sp_preview_sheet.png`.

## v69 — 🐵 모바일 로비 리뉴얼(다리 올리기·원숭이 크게·하단 플레이 바 시안 B) · ✨ 명패 빛줄기 위·아래 보라 통일 · 로비 `다음 ???` 삭제 · 🍌 인게임 바나나 시안 B · 스페셜 1인 같은 성별 (#29570 · #29591 · #29668 · #29691 · #29694 · #29732)

- **① ✨ 명패 빛줄기 위·아래 모두 선명한 보라 통일 (`#29570` #1 · `#29591`)** — 원인: v68의 윗변 라벤더(`#c9a6ff`) 바깥 꼬리(`0.14~0.28`)가 밝은 금색 테두리 위에서 묻혀 아랫변 골드보다 짧아 보였다. v68 5층 동심 dash + 둥근 모서리(`A` arc) 구조는 그대로 두고, 스페셜 카드 6장 & 획득처 팝업의 아래(`a`)·위(`b`) 경로 모두 `--v64-ca: #a85cff`(로열 퍼플) → `--v64-cb: #e6cfff`(라벤더) → `--v68-core: #ffffff`(순백 코어) 로 통일. 바깥 층 투명도를 `0.24 / 0.40 / 0.62 / 0.84 / 1.00` 로 보강(`V68_LAYERS`·`.v68-path.l1~l5` 동기)하고 후광 drop-shadow 도 보라색 기준. 주간 랭킹 1·2·3위는 금·은·동 고유색(`:p1/:p2/:p3` 덮어쓰기) 그대로.
- **② 🗑️ 로비 `다음 ??? · N점` 줄 삭제 (`#29570` #2)** — `index.html` `.lb-unlock` 에 `hidden aria-hidden="true"` + `style.css` `.lobby-v60 .lobby-card .lb32-meta .lb-unlock { display: none !important; }`. DOM(`#lobby-skin-next`·`#lobby-unlock-bar`)과 `updateLobbySkinTag` JS 는 null-safe 하게 그대로 두었고, **스킨 선택 모달 안의 해금 조건·실루엣·`???` 표시는 유지**.
- **③ 🐵 모바일 로비 중앙 리뉴얼 — 다리 올리기 + 원숭이 크게 + 하단 플레이 바 시안 B (`#29570` #3 · `#29668` · `#29691` · `#29694`)**
  - **배경 교체**: `assets/ui/lobby_bg_sunny.jpg` ← `downloads/mj_v69_lobby_mockups/lobby_bg_sunny_720.jpg` (720×1280 · 161,017B · 나무 다리 판자 윗면 이미지 y=752 = 58.75%, 다리 밑 계곡 y≈63~100%).
  - **cover 지오메트리 JS 계산 (`lobby69Geom`)**: `scale = max(vw/720, vh/1280)` · 가로 중앙 · 세로 `oy = vh·frac − 752·scale`(클램프) → `--lb69-bg-x/--lb69-bg-y`(CSS `background-position` px) 와 `--lb-deck-y`(무대 캔버스 높이)를 함께 설정. 세로 `frac = 0.5875`(360×740 → 434.75px · 390×844 → 495.85px · 412×915 → 537.56px), 가로(데스크톱 1280×720) `frac = 0.66` → 475.2px. **어느 비율에서도 원숭이 발바닥·그림자가 판자 위에 1px 도 어긋남 없이 닿는다.**
  - **원숭이 크기 ×1.27**: `mSize = max(96, min(ch×0.88, cw×0.585, 가로 ? 222 : 240))` (390px 폭 179→228 · 1280 데스크톱 190→222) · `gap = min(cw×0.215, mSize×0.60)`.
  - **하단 플레이 바 시안 B**: 묵직한 크림 트레이 제거(`background:none`·`border-top:none`·`box-shadow:none`) 후 계곡 위에 3줄 3D 버튼 — ① 히어로 에메랄드 3D 필 **`1인 플레이`**(`ico_solo_monkey` · 서브 `혼자 두 마리 조작` · 90% 너비·58px) ② 나란히 **`빠른 매칭 · 2×`**(골드-오렌지 · `ico_quick_bolt`) | **`방 만들기`**(앰버-우드 · `ico_create_room`) ③ 슬림 캡슐 — 크림 **`코드 입력`** input + 통통한 에메랄드 **`참여`** 버튼(중복 텍스트 없음). 도크 `bottom: clamp(48px, 8.5vh, 96px)` → 390×844 도크 중심 y≈694px(다리 아랫단 506px·화면 맨 아래 844px 정중앙 675px 부근), 데스크톱(≥768px) `bottom: clamp(24px, 5vh, 56px)`. **기존 DOM ID 전부 보존**(`#btn-practice`·`#btn-quick`·`#btn-create`·`#join-code`·`#btn-join`·`#lobby-msg` …) — 클릭·매칭 로직 무변경.
- **④ 🍌 인게임 바나나 시안 B(`통통 꿀빛 골드`) 스프라이트 (`#29570` #4 · `#29625`)** — `assets/ui/banana_B.png` ← `downloads/mj_v69_banana/banana_B_128.png` (128×128 · 11,475B). `drawBanana()` 가 `drawBananaSprite()` 로 스프라이트 렌더(로드 전/실패 시 기존 벡터 `drawBananaShape` 폴백) — 일반 **30px** · 황금 **40px(×1.333)** + 회전하는 금빛 후광·궤도 반짝임 유지, 미세 회전(`BANANA_SPRITE_ROT 0.78` + 기존 바빙). **물리 판정 반경(engine.js) 무변경**.
- **⑤ 🐵 스페셜 스킨 1인 모드 같은 성별 (`#29732`)** — "남자면 남남 여자면 여여". 1인 모드(`startSolo`)·로비 두 마리 미리보기(`drawLobbyPreview`)는 `MJ.soloGenders(선택 성별)` → `m`→`[m,m]` / `f`→`[f,f]` 로 P1·P2 모두 같은 성별 스프라이트(`sp_xxx_m` 두 마리 또는 `sp_xxx_f` 두 마리). 2인 협동(`host`/`guest`)은 `MJ.onlineGenderFor` 로 각 플레이어가 각자 선택한 성별 그대로. 털 색·얼굴색은 P1/P2 동일 적용.
- **검증** — QuickJS `downloads/mj_v69/test_engine_v69.py` **237/237 PASS** (v68 스위트 224건 재사용 + v69 13건) (V69-1 soloGenders·createWorld 성별 · V69-3 보라 5층 수치/색 · V69-5~8 로비 지오메트리·시안 B 도크·ID 보존 · V69-9 바나나 스프라이트 · V69-10 물리 무변경 · V69-11 자산 md5 · V69-12 `__MJ.v69` 훅). Playwright `downloads/mj_v69/verify_v69.py` **로컬 83/83 PASS · 라이브 84/84 PASS** (라이브 `get_monkey_weekly_leaderboard` 2026-W52 read-only RPC HTTP 200 · account_level 포함 · 행 1 보존) — 픽셀 실측: `--lb-deck-y` 390×844 496px(58.75%) · 360×740 435px · 412×915 538px · 1280×720 475px(66%, 가로) — 배경 `background-position` px 와 캔버스 높이 일치 · 도크 중심 390×844 y≈694px(다리 아랫단 60% 506px ↔ 바닥 844px 정중앙 675px 부근) · **보라 빛줄기 p=0.28 픽셀 실측(ON−OFF 차이)**: 윗변 32.1px vs 아랫변 31.6px (thr 40 · Δ0.5px) · 고임계(thr 150) 24.1 vs 24.1px (Δ0.0px), 밝기 프로파일 윗변 양끝 244→가운데 672 · 아랫변 256→691 · 스페셜 6장 `rgb(168,92,255)`→`rgb(230,207,255)`→`rgb(255,255,255)` · 바나나 시안 B 픽셀 노란 픽셀 일반 111 · 황금 241 · 스페셜 solo **m → P1·P2 `_m`(남+남) · f → `_f`(여+여)** 스프라이트 동일·이성과 다름 assert · 콘솔/페이지 에러 0 · 404 0 · 구 v68 0 · OS 이모티콘 0 · 겹침 0 · 실 DB 쓰기 0(모킹).
- **캐시 버스팅** — `MJ.VERSION = 'v69'` · 활성 자산 5종 전부 `?v=20261225v69` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 `20261225v68` 0건).
- **변경 파일**: `engine.js`(VERSION v69) · `game.js`(v69 헤더 · `lobby69Geom`/`LB69_*` · `drawLobbyPreview` 지오메트리·`mSize` ×1.27 · `drawBananaSprite`/`loadBananaSprite`/`BANANA_SPRITE_*` · `__MJ.v69` · 캐시 v69) · `style.css`(보라 `.v68-path` 5층 · `.lb-unlock` 숨김 · v69 `.v69-dock` 시안 B 도크 · `background-position` var) · `index.html`(v69 도크 3줄 · `.lb-unlock hidden`) · `assets/ui/lobby_bg_sunny.jpg`(교체) · `assets/ui/banana_B.png`(신규) · `manifest.webmanifest`·`admin.html`(캐시 v69) · `README.md`.
- **배포**: 커밋 `e23c242` (main push → GitHub Pages `built` 확인 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v69_lobby_mobile_390_live.png` (390×844 — 다리 위 큰 원숭이 + `다음 ???` 없음 + 다리 밑 중앙 시안 B 플레이 바) · `downloads/mj_v69_lobby_mobile_360_live.png` (360×740) · `downloads/mj_v69_lobby_desktop_live.png` (1280×720 PC) · `downloads/mj_v69_skins_purple_p15_zoom_live.png` · `downloads/mj_v69_skins_purple_p28_zoom_live.png` (위·아래 보라 혜성 길이 대칭) · `downloads/mj_v69_ingame_banana_live.png` · `downloads/mj_v69_solo_special_m_live.png` (남+남) · `downloads/mj_v69_solo_special_f_live.png` (여+여) — 로컬 사본은 `downloads/mj_v69/*_local.png`.

## v68 — ✨ 명패 빛 양끝 그라데이션(동심 5층 dash) · 둥근 모서리 곡률 일치 (#29506)

- **사용자 요청**: "빛줄기가 양끝단 그라데이션식으로 되었으면 좋겠는데 어때??" — v67 단일 줄기 혜성(위 1줄기 라벤더 · 아래 1줄기 골드)은 대시 양끝이 딱 잘린 막대처럼 보였다. v68 은 같은 경로 구조 위에 **동심 5층 dash 스택**을 겹쳐 양끝 페이드인 → 가운데 밝은 코어 → 페이드아웃 그라데이션 꼬리를 만들고, 모서리도 명패 실제 둥근 곡률에 맞췄다.
- **① 양끝 그라데이션 — 동심 5층 dash 스택 (`V68_LAYERS`)** — `v64PlateDecoAt()` 이 경로 a(반시계)·b(시계) 각각에 `path.v68-path.l1~l5` 5층(총 10개 path · 같은 `d`)을 겹친다.
  - `l1` 30px · `stroke-width` 3.4px · `stroke-opacity` 0.14 (가장 바깥 긴 꼬리 + `drop-shadow(0 0 4px)` 후광) · `l2` 23px · 2.6px · 0.28 · `l3` 17px · 2.1px · 0.50 (+ `drop-shadow 2.5px`) · `l4` 11px · 1.7px · 0.78 · `l5` 5px · 1.4px · 1.0 (순백/크림 화이트 코어 + `drop-shadow 1.5px`).
  - 색: path a 골드 `#f3dfa4` → l4 `#fff8e0` → l5 크림화이트 `#fffdf4` · path b 라벤더 `#c9a6ff` → l4 `#f3e8ff` → l5 순백 `#ffffff` (랭킹 1·2·3위 순위별 색은 `--v64-ca/--v64-cb` 그대로).
  - **중심 정렬**: 각 층 `Ci` 의 dash 는 `Ci (L+Ci)`, `stroke-dashoffset` 은 `--v68-s = (Cmax+Ci)/2` → `--v68-e = (Cmax+Ci)/2 − L` 로 0→42% 이동(`@keyframes v68Comet`). v67 대비 `(Cmax−Ci)/2` 만큼 보정돼 **5층 중심이 오차 0.05px 이내로 같다** — 가운데만 겹쳐 밝고 양끝은 바깥 층부터 차례로 사라진다. 단일 경로라 모서리를 꺾어도 두 조각으로 갈라지지 않는다.
  - `Cmax = max(7, min(30, round(L·0.24)))` (카드 명패 93.33×30 → 28 · 획득처 팝업 125.41×24.39 → 30 · 랭킹 1위 명판 36.17×17.33 → 12), `Ci = max(2, round(Cmax·c/30))` (카드 28/21/16/10/5 · 랭킹 12/9/7/4/2).
- **② 둥근 모서리 곡률 일치 (`v68RoundPath`)** — 직각 `M0 H L W H L W 0` 대신 부모의 `getComputedStyle().borderTopLeftRadius` 에서 SVG 박스 오프셋(보더 두께)을 뺀 `r` 을 `clamp(r, W/2, H/2)` 한 **`A`(arc) 둥근 경로**로 만든다.
  - 경로 a: BL 호 중점 → BL 45° 호 → 아래변 → BR 90° 호 → 오른변 → TR 45° 호 중점. 경로 b: BL 호 중점 → BL 45° 호 → 왼변 → TL 90° 호 → 위변 → TR 45° 호 중점 — 두 경로가 BL·TR 호 중점을 공유한다. 경로 길이 `L = W + H − 4r + πr` (r=0 이면 직각 경로).
  - 실측 r: 스페셜 카드 명패 `border-radius: 9px` → 9 · 획득처 팝업 `10px` → 10 · 랭킹 1·2·3위 명판 `5px` − 보더 1px → 4.
  - **랭킹 명판 overflow 수정**: 1878줄 `.rank-podium .podium-slot.p1 .podium-ped { overflow: hidden }`(0,4,0)이 3513줄 `.podium-ped.has-plate { overflow: visible }`(0,3,0)를 덮어써 빛 후광과 TR 별이 명판 밖에서 잘리던 것을 `.rank-podium .podium-slot .podium-ped.has-plate { overflow: visible; }` 로 바로잡았다.
  - **viewBox**: v67 은 부모(보더 박스) 크기를 썼지만 v68 은 SVG 자신의 실측 박스(`0 0 W H`)를 1:1 로 쓴다(랭킹 명판은 보더 안쪽 패딩 박스 36.17×17.33). `ResizeObserver` + 3곳 init(스페셜 카드 6장 · 획득처 팝업 · 랭킹 1·2·3위) 그대로.
- **③ 기존 동작 전부 유지** — `p_account_level` 9인자 전송 · 계정 레벨링(+20% 복리) · 글씨 스윕 `v64TextSweep` 42% / 별 `v64Star` 44% 피크 / 48% 페이드, 3.2s · `--v64-d` 지연 리듬 그대로. `prefers-reduced-motion` 정적 위치. `__MJ.v67` 훅 유지 + `__MJ.v68`(traceMode `svg-multilayer-dash-rounded` · cometPx 30 · layers · roundPath · layout) 추가.
- **검증** — QuickJS `downloads/mj_v68/test_engine_v68.py` **224/224 PASS** (v67 221건 재사용 + v68: Z13 5층 구조 · Z14 5층 수치/CSS · Z14b 실측 픽셀 기하 · Z14c `v68RoundPath` 순수 기하(A 호 3개 · L=W+H−4r+πr · r 클램프 · 공통 끝점) · Z14d 중심 정렬 수식(5층 중심 동일 · 최대층 머리=L)). Playwright `downloads/mj_v68/verify_v68.py` **로컬 58/58 PASS · 라이브 59/59 PASS** (라이브 `get_monkey_weekly_leaderboard` p_season 2026-W52 read-only RPC HTTP 200 · `account_level` 포함 · 행 1 보존) — p=0.15 아래변 골드 5층 + 왼변→TL 둥근 모서리→윗변 라벤더 · p=0.28 아래변+윗변 5층 중심 일치(≤0.05px) · p=0.318 BR 호 통과(원 위 r) · p=0.44 TR 호 중점 만남 + 별 opacity 1 · 5층 색·후광·reduced-motion · **픽셀 밝기 프로파일**(골드 혜성 가장자리 → 1/4 → 가운데 → 3/4 → 가장자리 = 64→90→130→180→232→252→232→180→130→90→66 대칭 그라데이션 실증) · 획득처 팝업(r=10) · 랭킹 1·2·3위 명판(r=4 · overflow visible · 지연 −460/−920/−1380ms) · 모킹된 `submit_monkey_weekly_score` p_account_level 정수 · 테스트 세션 미전송 · 전 화면 OS 이모티콘 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v67 0 · Supabase 요청 16건 전부 모의 차단(실 DB 쓰기 0).
- **캐시 버스팅** — `MJ.VERSION = 'v68'` · 활성 자산 5종 전부 `?v=20261225v68` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 `20261225v67` 0건).
- **변경 파일**: `engine.js`(VERSION v68) · `game.js`(v68 `V68_COMET_PX`/`V68_LAYERS`/`v68RoundPath`/`v68LayoutPlateTrace`/`v68InitPlateTraces` · `v64PlateDecoAt` 10-path 템플릿 · `__MJ.v68` · 캐시 v68) · `style.css`(`@keyframes v68Comet` · `.v68-path.l1~l5`·`.a`/`.b` 5층 색·후광 · `.podium-ped.has-plate` overflow 수정 · reduced-motion · 구 v67Comet/v67-path 제거) · `index.html`·`manifest.webmanifest`·`admin.html`(캐시 v68) · `README.md`.
- **배포** — 커밋 `dda1b71` (main push → GitHub Pages `built` 확인 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v68_grad_beam_p15_live.png` (6장 명패 p=0.15 — 아래변 골드 그라데이션 혜성) · `downloads/mj_v68_grad_beam_p28_live.png` (6장 명패 p=0.28) · 확대 크롭 `downloads/mj_v68_grad_beam_p15_zoom_live.png` (TL 둥근 모서리를 꺾는 라벤더 5층 + 아래변 골드) · `downloads/mj_v68_grad_beam_p28_zoom_live.png` (윗변 라벤더 + 아래변 골드 양끝 페이드) · `downloads/mj_v68_grad_beam_p44_zoom_live.png` (TR 호 중점에서 두 혜성 만남 + 4각 별) · `downloads/mj_v68_rank_podium_live.png` (랭킹 1·2·3위 명판) · `downloads/mj_v68_rank_account_lv_live.png` (데모 랭킹 전체) — 로컬 사본은 `downloads/mj_v68/*_local.png` · `downloads/mj_v68_grad_beam_*_local.png`.

## v67 — ✨ 단일 줄기 혜성 테두리 빛 (#29458) · 🏆 주간 랭킹 계정 레벨 전송 `p_account_level` (SQL 적용 완료)

- **① 단일 줄기 혜성 테두리 빛 (#29458)** — 사용자 실기기 제보: "위아래로 한줄기씩 가야하는데 각 라인에 두줄기로 나눠지네..". v66 CSS 4세그먼트 빔은 16~30% 구간에 아래변·오른변(왼변·위변) 두 조각이 동시에 켜져 있었다. `v64PlateDecoAt()` 을 실제 픽셀 크기 `viewBox="0 0 W H"` 의 `<svg class="v64-plate-trace">` + `path.v67-path.a`(BL→BR→TR) · `.b`(BL→TL→TR) 로 교체 — 경로마다 짧은 대시 1개(C=18px · `stroke-dasharray: C L+C`)만 `stroke-dashoffset: C → C−L` 로 0→42% 이동한다(`@keyframes v67Comet`). `v67LayoutPlateTrace()` + `ResizeObserver` 로 실제 W/H(`v67InitPlateTraces`)를 측정하므로 모서리 비율이 정확하다(카드 명패 93.34×30 → BR 75.6% · TL 24.4% of 0~42%). 42% 두 빛이 TR 에서 만나고 44% 별 피크 → 48% 페이드. 스페셜 카드 6장 · 획득처 팝업 · 랭킹 1·2·3위 전부, `prefers-reduced-motion` 정적 위치 유지.
- **② 주간 랭킹 계정 레벨 전송 (v67)** — `submitWeeklyRecord` 가 `p_account_level: weeklySubmitAccountLevel(rec)`(정수 1~9999 · `MJ.clampAccountLevel`)을 포함해 9인자로 전송. 게임오버 `wrec` 에 `account_level: accountLevelNow().level`(부활·중복·테스트 세션 미전송 가드 유지). `engine.js`: `clampAccountLevel` 순수 함수 + `VERSION 'v67'`.
- **③ SQL 적용** — `supabase/v66_account_level.sql` 실서버 적용 완료(2026-12-25, "Success. No rows returned" · `downloads/mj_v67_supa_account_level_success.png`). 검증: `get_monkey_weekly_leaderboard` RPC 200 OK·`account_level` 포함, `submit_monkey_weekly_score` 9인자(p_account_level integer), 기존 1행 보존(기본값 1). `v56_referrals.sql` 미실행.
- **검증** — QuickJS `downloads/mj_v67/test_engine_v67.py` **221/221 PASS** (v66 217건 재사용 + v67 W1~W4: `clampAccountLevel` 13값 · `submitWeeklyRecord` 9인자 `p_account_level: weeklySubmitAccountLevel(rec)` · 게임오버 `wrec.account_level: lvlInfo.level` · `__MJ.v67` 훅; Z13/Z14 단일 줄기 SVG 구조·실측 픽셀 기하·3곳 init · Z16 SQL 적용 완료 표기). Playwright `downloads/mj_v67/verify_v67.py` **로컬 55/55 PASS · 라이브 56/56 PASS** (라이브 `get_monkey_weekly_leaderboard` p_season 2026-W52 read-only RPC HTTP 200 · `account_level` 포함 · 행 1 보존) — p=0.15 아래변 1줄기 + TL 꺾임 1조각 · p=0.28 아래변 1줄기 + 윗변 1줄기 · p=0.318 BR 꺾임 연속 통과 · p=0.44 두 머리 (W,0) 만남 + 별 opacity 1 · 획득처 팝업 동일(125.41×24.39) · 랭킹 1·2·3위 명판 동일 · 경로당 path 1개·대시 1개(gap>=len)·v67Comet 3.2s · 구 `.v64-seg` 0 · 모킹된 `submit_monkey_weekly_score` body `p_account_level` 정수 포함(18,800+2,400→Lv.2·9999+1→Lv.2·720351→Lv.16·`weeklySubmitAccountLevel` 클램프) · 테스트 세션 미전송 · 전 화면 OS 이모티콘 0 · 겹침 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v66 0 · Supabase 요청 16건 전부 모의 차단(실 DB 쓰기 0).
- **배포** — 커밋 `66514ab` (main push → GitHub Pages 빌드 확인 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v67_single_beam_p15_live.png` (p=0.15 — 아래변 1줄기 골드 + 왼변→TL 꺾임 1줄기 라벤더) · `downloads/mj_v67_single_beam_p28_live.png` (p=0.28 — 윗변 1줄기 + 아래변 1줄기) · `downloads/mj_v67_single_beam_p44_live.png` (p=0.44 — 두 줄기 TR 만남 + 4각 별) · 확대 크롭 `downloads/mj_v67_single_beam_p15_zoom_live.png` · `..._p28_zoom_live.png` · `..._p44_zoom_live.png` · `downloads/mj_v67_rank_account_lv_live.png` (데모 랭킹 Lv.N + 명판) · `downloads/mj_v67_lobby_level_mobile_live.png` · `downloads/mj_v67_gameover_levelup_live.png`. SQL 증명: `downloads/mj_v67_supa_account_level_success.png` · `downloads/mj_v67_supa_verify_readonly.png` (로컬 사본은 `downloads/mj_v67/*_local.png`).
- **캐시 버스팅** — `MJ.VERSION = 'v67'` · 활성 자산 5종 전부 `?v=20261225v67` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 `20261225v66` 0건).
- **변경 파일**: `engine.js`(`clampAccountLevel` 순수 함수 · VERSION v67) · `game.js`(v67 단일 줄기 SVG 혜성 `v64PlateDecoAt`/`v67LayoutPlateTrace`/`v67InitPlateTraces`/ResizeObserver 3곳 init · `weeklySubmitAccountLevel` · `submitWeeklyRecord` 9인자 · `wrec.account_level` · `__MJ.v67` · 캐시 v67) · `style.css`(`@keyframes v67Comet` · `.v67-path.a/.b` · reduced-motion · 구 v66Seg/seg 제거) · `index.html`·`manifest.webmanifest`·`admin.html`(캐시 v67) · `supabase/v66_account_level.sql`(적용 완료 헤더) · `README.md`.

## v66 — 🏆 누적 점수 계정 레벨링 (+20% 복리) · 두 갈래 명패 빛 동시 · 우주비행사 커버/아이콘 갱신 (#29236 · #29252 · #29264)

- **① 누적 점수 계정 레벨링 (+20% 복리) — 순수 엔진 `engine.js`**
  - 사용자 지시: "도달한거리가 아니라 성취감있도록 많이 플레이하고 그거리를 합산한 점수로 레벨링을 했으면 좋겠어 1만단위로 1레벨 그 이후에는 복리계산으로 20%씩늘어나는거야".
  - `ACCOUNT_LVL_BASE = 10000` · `ACCOUNT_LVL_GROWTH = 1.2` · `accountXpForLevel(lv) = Math.round(10000 × 1.2^(lv-1))` — Lv.1→2 `10,000` · Lv.2→3 `12,000` · Lv.3→4 `14,400` · Lv.4→5 `17,280` · Lv.5→6 `20,736` · Lv.10→11 `51,598` · Lv.15→16 `128,392` (누적 경계 10,000 · 22,000 · 36,400 · 53,680 · 74,416 · 259,587 · 720,351).
  - `accountLevelInfo(totalXp)` → `{ level, totalXp, curXp, needXp, pct, nextTotalXp }` · `applyAccountXp(prevTotalXp, gainedXp)` → `{ before, after, gained, leveledUp, levelsGained }` (한 판에 2레벨 이상 점프도 정확). 음수·NaN·문자열·소수 가드. **기존 인게임 난이도(`tierForScore`/`tierStartScore`/생성·물리)는 단 1도 무변경.**
  - `game.js`: `localStorage mj_account_xp_v66` 누적. **판 종료(게임오버) 때 정확히 1회** 그 판의 최종 기록 점수(solo=거리 점수, 2인 협동=최종 ×2)를 적립 — `runXpBanked` 로 부활 후에는 늘어난 점수 델타만 더해 중복 적립 0. 테스트 세션(`?start=`·`?coop=1`·`?unlock=1`·`?v53demo=1`~`?v56demo=1`·`?v66demo=1`·`?sync=1` 등)은 적립·저장 0(`skipped` +0 EXP). 첫 유저는 0에서 시작.
- **② UI — 인게임 난이도는 `구간 N`, 계정 레벨만 `Lv.N`**
  - HUD `#hud-tier` · 돌파 배지 `1,000점 돌파 · 구간 2` · 게임오버 `달성 난이도: 구간 1` — 기존 `Lv.N`(tier) 표기 0건.
  - **로비 계정 레벨 칩** `#acc-lv-chip`(닉네임 칩 아래): 골드 `Lv.N` 배지 + 미니 EXP 진행 바 + `현재 / 필요` — 탭하면 `계정 Lv.N · 누적 X점 · 다음 레벨까지 Y점` 토스트. 360/390/412/1280 겹침 0.
  - **게임오버 EXP 카드** `#go-acc-exp`: `Lv.N` + `+N EXP` + 애니메이션 진행 바(레벨업 시 새 레벨 0%→) + `현재 / 필요` + `다음 레벨까지 N점`. 레벨업 시 골드 **`LEVEL UP! Lv.X → Lv.Y`** 팝 배지 + `goAccLevelGlow` 글로우 + 은은한 별 반짝이(`::after`) + 조용한 차임 `Audio.levelUp`(unlock 팡파르 절반 음량).
  - **주간 랭킹**: 내 행·`#rank-me` 는 내 계정 `Lv.N`, 다른 유저 행은 서버 응답에 `account_level` 이 있으면 `Lv.N`, 없으면 기존 `tier` 를 `구간 N` 으로 정직하게 표시(기존 프로덕션 RPC 시그니처·호출 그대로 — 실패·404 0). `demoWeeklyRows()` 에 리얼한 `account_level`(Top3 12/11/10 · 8·5·4 …) 추가.
  - `?v66demo=1`: 로비 `Lv.4`(37,200 → 800/17,280) · 게임오버 시뮬레이션 `Lv.1 8,800 → +6,800 EXP → 15,600 (Lv.2 · 5,600/12,000 · 46.67%)` — localStorage·RPC 0.
- **③ 두 갈래 명패 빛 동시 (#29252)** — 사용자 실기기 제보: "반시계방향으로만 빛이 이동하는데 동시에 시계방향으로도 빛이 이동해서 같이 만나 반짝거렸으면 좋겠어".
  - **원인**: 기존 SVG `<path>` 2개 + `stroke-dasharray: 24 100` + `pathLength="100"` + `vector-effect="non-scaling-stroke"` 조합에서 비정방 `viewBox`(명패 93×30 등) + non-scaling-stroke 일 때 대시 길이·오프셋이 서로 다른 단위로 계산돼 왼쪽 변(시계 방향 `M0 100 L0 0 L100 0` 의 첫 구간)이 그려지지 않았다(Chromium 에서 첫 수직 변 소실 · 대시는 등장 후 42% 이전에 소멸).
  - **수정**: `v64PlateDecoAt()` 을 CSS 빔 세그먼트 4개로 교체 — `a`(반시계) = 아래변 `seg-b`(왼→오른 0~30%) + 오른변 `seg-r`(아래→위 16~42%) · `b`(시계) = 왼변 `seg-l`(아래→위 0~30%) + 위변 `seg-t`(왼→오른 16~42%). 16~30% 구간에는 두 갈래 네 변이 동시에 빛나고 **42% 두 빔 모두 오른쪽 위 모서리에서 만나** 44% `v64Star` 피크까지 유지 → 48% 페이드. 주기는 3.2s·`--v64-d` 공용 지연 그대로(글씨 스윕·별과 같은 리듬). 스페셜 카드 6장·획득처 팝업·랭킹 1·2·3위 전부 적용, `prefers-reduced-motion` 정적 위치.
- **④ 우주비행사 커버·앱 아이콘 5종 최신본 (#29264)** — `og-image.png`(1200×630) · `assets/icon-512.png` · `assets/icon-192.png` · `assets/apple-touch-icon.png` · `assets/favicon-32.png` 교체(새 햇살 정글 하늘 + 별빛 우주비행사 · 황금 슈퍼 바나나 · 남·여 허리 매듭/줄 잡기/꼬리 밴드 최종본).
- **⑤ 선택 SQL** `supabase/v66_account_level.sql` — **미실행 · 선택**: `alter table public.monkey_weekly_scores add column if not exists account_level integer` · `drop policy` 없음 · 9인자 `submit_monkey_weekly_score(..., p_account_level default 1)` + `get_monkey_weekly_leaderboard` returns `account_level` (한 트랜잭션). 클라이언트는 이 SQL 없이도 100% 동작.
- **검증** — QuickJS `downloads/mj_v66/test_engine_v66.py` **217/217 PASS** (v65 스위트 199건 재사용 + v66 Z1~Z18: accountXpForLevel Lv.1~15 수치 · 경계값 9999→Lv.1/10000→Lv.2/21999→Lv.2/22000→Lv.3/36400→Lv.4/37200→Lv.4 800/17,280/720351→Lv.16 · 음수·NaN·문자열 가드 · 한 판 25,000 → Lv.1→Lv.3 2레벨 점프 · tierForScore 무변경 · 데모 account_level 50행(Top3 12/11/10 · 8·5·4) · 1판 1회·부활 델타(runXpBanked) 가드 · 테스트 세션 미적립 · 인게임 `구간 N` 표기 잔재 0 · 랭킹 내행 Lv./남의행 하위 호환 · 게임오버 EXP 카드/레벨업 연출 · 로비 Lv.칩 · 두 갈래 빔 키프레임(16~30% 4변 동시·42% TR 도착·44% 별 피크) · 커버 5종 해시). Playwright `downloads/mj_v66/verify_v66.py` **로컬 47/47 PASS · 라이브 47/47 PASS** — 로비 Lv.칩(Lv.2 8,800/12,000 73.33%·탭 토스트) · 실제 게임오버 2,400점 → +2,400 EXP(18,800→21,200·저장 `mj_account_xp_v66`) · 중복 적립 0 · 부활 델타 +600(21,200→21,800) · 새로고침 후 Lv.2 11,800/12,000 유지 · 실제 레벨업 9,700+1,500 → LEVEL UP! Lv.1→Lv.2(10%) · `?v66demo=1` 로비 Lv.4 800/17,280(4.63%) + 게임오버 Lv.1→Lv.2 +6,800 EXP(46.67%·다음 6,400점·저장 0·RPC 0) · `?start=2000` 테스트 세션 EXP 미적립(saved 5000 유지) · 랭킹 데모 47행 전원 Lv.N·내 바 Lv.2·`fillRankDemo` 하위 호환(내 행 Lv.2 · account_level 없는 행 구간 4 · account_level 9 → Lv.9) · 명판 26% 중간 프레임 1·2·3위 + 스페셜 6장 + 획득처 팝업 모두 4세그먼트 opacity 1(반시계 아래→오른·시계 왼→위 동시) · 44% 오른쪽 위 모서리 도착 + 별 opacity 1 · 전 화면 가시 OS 이모티콘 0건 · 360/390/412/1280 겹침 0 · 콘솔/페이지 에러 0 · 404 0 · 구 20261225v65 0 · Supabase 요청 10건 전부 모의 차단(실 DB 쓰기 0) · 라이브 og-image.png·assets/icon-192.png HTTP 200 + 로컬 최신본과 md5 일치.
- **배포** — 커밋 `047aa0a` (main push → GitHub Pages 빌드 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v66_lobby_level_mobile_live.png` (로비 Lv.2 칩 + 진행 바 + 새 우주비행사 로고) · `downloads/mj_v66_ingame_stage_badge_live.png` (HUD 구간 2 · 1,000점 돌파 · 구간 2) · `downloads/mj_v66_gameover_levelup_live.png` (`?v66demo=1` LEVEL UP! Lv.1 → Lv.2 · +6,800 EXP · 46.67%) · `downloads/mj_v66_rank_account_lv_live.png` (데모 Lv.12/Lv.11 … + 내 기록 바 Lv.2 · 명판 별) · `downloads/mj_v66_both_traces_mid_live.png` (p=0.26 명패 6장 두 갈래 빛 동시 — 아래·오른쪽 골드 + 왼쪽·위 라벤더) · `downloads/mj_v66_trace_peak_live.png` (p=0.44 오른쪽 위 모서리 별 피크). 로컬 사본은 `downloads/mj_v66/*_local.png` · `downloads/mj_v66_*_local.png`.
- **캐시 버스팅** — `MJ.VERSION = 'v66'` · 활성 자산 5종 전부 `?v=20261225v66` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 20261225v65 0건).
- **변경 파일**: `engine.js`(순수 계정 레벨 함수 · 데모 account_level · VERSION v66) · `game.js`(계정 EXP 적립/로비 Lv.칩/게임오버 EXP 카드/Audio.levelUp/랭킹 Lv. 표기/구간 N 표기/v66dem·__MJ.v66/v64PlateDecoAt CSS 빔) · `style.css`(v66SegH1/V1/V2/H2 빔 · 로비 Lv.칩 · 게임오버 EXP 카드/레벨업 연출) · `index.html`(Lv.칩 · EXP 카드 · 구간 1 · 캐시 v66) · `manifest.webmanifest`·`admin.html`(캐시 v66) · `og-image.png`·`assets/icon-512.png`·`icon-192.png`·`apple-touch-icon.png`·`favicon-32.png`(우주비행사 최신본) · `supabase/v66_account_level.sql`(선택·미실행) · `README.md`.

## v65 — ✨ 랭킹 명판·스페셜 카드 6장·획득처 팝업 명패 빛 모션 리듬 동기화 (글씨 스윕 · 테두리 빛 · 모서리 별) (#29181)

- **① 한 번의 `--v64-d`, 한 번의 리듬 — `v64PlateDelaySec(idx)` 공용화** — `game.js`에 `function v64PlateDelaySec(idx) { return ((Number(idx) || 0) % 6) * -0.46; }` 하나만 두고, ① 랭킹 1·2·3위 명판(`.podium-ped` 인라인 `--v64-d` 상속 → `.podium-nick::after` 글씨 스윕, `v64PlateDecoAt(pedDelay)` → 테두리 2갈래·모서리 별) ② 스페셜 카드 6장(`.skin-info.sp-nameplate` 인라인 `--v64-d` + `v64PlateDecoAt(plateDelay)`) ③ 획득처 팝업(`#sp-acq-name` `--v64-d` = `acqDelay` + `v64PlateNameHtml(..., acqDelay)`)이 모두 이 함수의 같은 값으로 지연을 받는다. **랭킹 1위 −0.46s · 2위 −0.92s · 3위 −1.38s**(기존 글씨 스윕 −0.25/−1.1/−2.0s ↔ 테두리/별 −0.46/−0.92/−1.38s로 0.2~0.6s 어긋나던 것 제거), 카드 6장 0/−0.46/−0.92/−1.38/−1.84/−2.30s, 획득처 6종 −0.46s 간격 그대로(−1.84s 등).
- **② `@keyframes v64TextSweep` 키프레임 재정렬 (42% = 오른쪽 끝 도달 · 44% = 별 피크)** — `background-size: 260% 100%` 기준 빛 띠 중심 = `1.3 − 1.6×(backgroundPositionX/100)`(글씨 폭 = 1) → 0% `140%`(−0.935, 왼쪽 밖) → **42% `18.75%` = 띠 중심 1.000 (글씨 오른쪽 끝)** → **44% `13%` = 띠 중심 1.092 (우측 글자 위 최대 광택)** → 62% `−40%`(1.94, 오른쪽 밖) → 100% `−40%` 대기. 0→42% 선형 스윕이라 빛 띠가 글씨 오른쪽 끝에 닿는 순간이 `v64Trace`의 TR 모서리 도착(42% · `stroke-dashoffset: −100`)과 정확히 같고, `v64Star` 피크(44% · `scale(1.15) rotate(22deg)` · opacity 1)와 42→44% 구간에서 겹친다. 루프 이음새 없음(시작 140%·끝 −40% 모두 화면 밖).
- **③ `v64Trace` — TR 도착(42%) 후 별 피크(44%)까지 밝기 유지** — `42% { stroke-dashoffset: −100; opacity: 1; }` 뒤에 `44% { stroke-dashoffset: −100; opacity: 1; }`를 둬 44% 시점에도 테두리 빛 2갈래 opacity 1 (48%에 사라짐) → 44%에서 글씨 광택 · 테두리 빛 · 별 반짝임 세 가지가 동시에 피크. 3.2s 주기 기준 42% = 1.344s · 44% = 1.408s.
- **④ 그대로 유지** — 테두리 2갈래 `pathLength=100`(`M0 100 L100 100 L100 0` · `M0 100 L0 0 L100 0`) · 모서리 4각 별 SVG · 순위별 색(1위 골드화이트·2위 실버·3위 브론즈·스페셜 라벤더) · 대상 3곳 선택자 · `.skin-info.sp-nameplate` 30px 1줄 · `prefers-reduced-motion: reduce` · 카드 6장·1·2·3위 지연 엇갈림 · `__MJ.v64` 훅(+ `__MJ.v65` 훅: `version` · `plateDelaySec` · `podiumDelay` · `cardDelay` · `sweepKeys`).
- **검증** — QuickJS `downloads/mj_v65/test_engine_v65.py` **199/199 PASS**(v64 189건 재사용 + v65 Y 10건: 공용 지연 헬퍼 단일화 · ped 인라인/데코 같은 변수 공유 · 카드·획득처 같은 변수 공유 · 키프레임 스톱 0/42/44/62/100% · 띠 중심 수치 1.000/1.092 · Trace 42% TR 도착·44% 유지 + Star 44% 피크 · 초 환산 1.344s/1.408s · 대상 3곳/260%/reduced-motion 유지 · `__MJ.v65` 훅). Playwright `downloads/mj_v65/verify_v65.py` **로컬 77/77 PASS · 라이브 77/77 PASS** — 1·2·3위 각각 `--v64-d`(인라인·계산 animationDelay·`getAnimations().effect.getTiming().delay` 모두 −460/−920/−1380ms 동일, 오차 0ms) · 42% 시점 띠 중심 1.000·stroke-dashoffset [−100, −100]·opacity [1, 1] · 44% 시점 별 opacity 1.000(transform scale 1.15·22°)·띠 중심 1.092·테두리 [−100, −100]·opacity [1, 1] · 카드 6장 각각 `--v64-d` 하나를 스윕·테두리·별이 공유(0/−0.46/−0.92/−1.38/−1.84/−2.30s) · 카드·획득처 팝업(한복 −1.84s) 동일 실측 · 6장 44% 동시 피크 · 전 화면 가시 OS 이모티콘 0건 · 360/390/412/1280 겹침 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v64 리소스 0 · Supabase 요청 7건 전부 모의 차단(실네트워크 0, 프로덕션 DB 쓰기 0).
- **배포** — 커밋 `9653359` (main push → GitHub Pages 빌드 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v65_rank_podium_sync_peak_live.png` (1·2·3위 명판 44% 동시 피크 — 글씨 광택 + 테두리 빛 + 모서리 별) · `downloads/mj_v65_skins_special_sync_live.png` (스페셜 탭 6장 44% 동시 피크) · 그 외 `mj_v65_*_live.png` (로컬 사본은 `downloads/mj_v65/*_local.png`).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v65'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v65` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 `20261225v64` 0건).
- **변경 파일**: `engine.js`(VERSION v65) · `game.js`(`v64PlateDelaySec` 공용 지연 헬퍼 · 랭킹 ped 인라인 `--v64-d` = `v64PlateDecoAt(pedDelay)` · 카드·획득처도 `v64PlateDelaySec` · `__MJ.v65` 훅 · 헤더 v65 메모 · 캐시 v65) · `style.css`(v64 블록에 v65 주석 · `@keyframes v64TextSweep` 0/42/44/62/100% · `@keyframes v64Trace` 44% 유지 · 캐시 v65) · `index.html`·`manifest.webmanifest`·`admin.html`(캐시 v65) · `README.md`.

## v64 — ✨ 스페셜 ○○(남)/○○(여)·Set 표기 · 명패 빛 모션(글씨 스윕 + 테두리 BL→TR 빛 + 모서리 4각 별) · 획득처 남+여 동시 노출 · 바나나 +1 제거 (#29062 · #29075 · #29087)
- **① 스페셜 스킨 표기 통일 — `○○(남)` / `○○(여)` + 공통 헬퍼 `specialSkinDisplayName(id, gender)` (#29062)** — `engine.js SPECIAL_SKINS` 6종에 `displayNames {m,f}`·`setShort`를 추가하고 `specialSkinDisplayName(id, gender)`·`specialSkinSetName(id, short)`를 노출: `드라큘라(남/여)` · `한복(남/여)` · `루돌프(남/여)` · `신사(남)`/`숙녀(여)` · `로열 백작(남/여)` · `우주비행사(남/여)` / Set: `드라큘라 Set` · `한복 Set` · `루돌프 Set` · `신사·숙녀 Set` · `로열 백작 Set` · `별빛 우주비행사 Set`(짧은 표기 `우주비행사 Set`). 스페셜 탭 카드 6장(선택 성별 1마리 단독 + `○○(남)/(여)`), 로비 스킨 태그, 획득처 팝업, 룰렛 라벨(`로열 백작 Set (한정)`·바퀴 `로열 Set`), 초대 공유/보상 라벨(`한복 Set`)에 일관 적용. v62Fix 이름 강조 목록에 Set 이름·표시 이름을 모두 포함. 스페셜 6종 `name`·`tagline`·`acquireInfo.desc`의 `커플`/`단품` 잔재 0.
- **② Set 구매 → 성별 변경 자동 해금 검증 (#29062)** — 6종 모두 **하나의 스킨 ID**가 `assets/sp_{id}_{m,f}.png` 남/여 스프라이트를 함께 가진다(`specialSpriteKey(id, m/f)` · 성별 전용 별도 ID 없음). `State.shop.ownedSkins`에 ID가 들어가면 `specialSkinUnlocked(id, {owned:true})`가 성별과 무관하게 true → 남자→여자 전환(변경권 1장, `genderChangeApply`) 뒤에도 추가 구매 없이 `드라큘라(여)`가 즉시 해금·장착 유지된다(Playwright 실흐름: 상점 ₩3,300 구매→장착→여자 전환→`드라큘라(여)` ✓ 장착 중, 미보유 `한복(여)`은 잠금 유지 확인 · QuickJS `shopPurchaseGrant`+`couponApplyReward('starter_bundle')`+`genderChangeApply` 재현).
- **③ 상점 — `Set` 명확 표기 + 남·여 2마리 동시 노출 (#29062)** — 스타터 번들 ₩4,900: 썸네일을 **남+여 두 캐릭터 나란히(`.shop-ico.set-ico` · 캔버스 `sh-m`/`sh-f` · 둘 다 렌더)**로 교체, 문구 `별빛 우주비행사 Set` + `영구 전면광고 제거 + 남·여 Set + 보너스 가챠권 3장` + `Set` 배지. 스페셜 단품 → **`스페셜 스킨 Set` ₩3,300**(`SHOP_SKIN_SINGLE.title`) + 칩 `드라큘라 Set` / `신사·숙녀 Set`(선택에 따라 썸네일도 해당 Set 남+여 2마리로 교체) + 설명 `남·여 Set 포함 · 성별 변경 시 반대 성별 자동 해금 · 선택 구매`.
- **④ 명패 빛 모션 (#29062)** — 대상 3곳: (A) 스페셜 스킨 카드 6장 명패 `.skin-info.sp-nameplate`(잠금·해금 모두) (B) 주간 랭킹 1·2·3위 명판 `#rank-podium .podium-ped.has-plate` (C) 획득처 팝업 명패 `.sp-acq-name`. ① **글씨 왼→오른 빛 스윕**: `@keyframes v64TextSweep`(background-position 140%→−40% · `background-size: 260% 100%` · `background-clip: text`) — 카드·획득처는 `.sp-rare-name.on-dark` 그라데이션 라벤더→화이트 스윕, 랭킹 닉네임은 원본 어두운 글씨 위에 `::after { content: attr(data-text); background-clip: text; color: transparent; pointer-events: none; }` 오버레이(1위 골드화이트·2위 실버화이트·3위 브론즈골드). ② **테두리 BL→TR 빛 + 모서리 별**: `v64PlateDeco()`가 모든 명패에 SVG `<path pathLength="100" vector-effect="non-scaling-stroke">` 2갈래(`M0 100 L100 100 L100 0` 아래→오른쪽→위 / `M0 100 L0 0 L100 0` 왼쪽→위→오른쪽) + 오른쪽 위 모서리 4각 별 SVG(`.v64-star-core`, OS 이모티콘 0). `@keyframes v64Trace`(stroke-dashoffset 0→−100, 3.2s)로 두 빛이 BL에서 출발해 TR에 동시 도착(42%)하고 `@keyframes v64Star`(scale 0→1.15→0 · opacity)가 44%에 반짝인다. GPU 친화(transform·opacity·stroke-dashoffset·background-position만), `--v64-d`로 카드 6장 −0.46s 간격·1·2·3위 −0.25/−1.1/−2.0s 지연 엇갈림, `prefers-reduced-motion: reduce` 존중.
- **⑤ 획득처 안내 팝업 — 남자/여자 배지 제거 + 남·여 동시 노출 (#29075)** — `#sp-acq-gender`·`elSpAcqGender` 완전 삭제. 상단 테마 배경 프리뷰(`#sp-acq-preview`) 안에 **남(m)+여(f) 두 캐릭터(`#sp-acq-char-m`/`#sp-acq-char-f` · `.sp-acq-duo`)가 나란히** (390px 136px·360px 122px 미디어쿼리 · 미리보기 배지와 겹침 0). 이름 명패는 `한복 Set` 등 Set 표기 + v64 빛 모션 동일 적용, 획득처 설명에 `남·여 Set 포함`(6종 전부). 같은 논리로 **룰렛 0.1% 쇼케이스 배너**(`rl-hero-char-m/f` · `0.1% · 로열 백작 Set`)와 **친구 초대 3명 한복 보상 썸네일**(`invite-ms-thumb-m/f` · 보상 팝업 `invite-reward-skin-m/f` · `한복 Set!`)도 남·여 2마리 동시 노출(스킨 탭 카드 6장만 선택 성별 1마리 단독 유지).
- **⑥ v63 눈 검수 미세 3곳 정리** — 6장 스페셜 카드 명패 `height: 30px` 통일 + `white-space: nowrap`(전 해상도에서 1줄·높이 오차 ≤1px) · `?unlock=1` 털 색 배너 `전체 해금 테스트(?unlock=1)`로 축약(우측 끝 잘림 0) · 첫 프로필 `남자`/`여자` 카드 링·배경 컬러(남=스카이블루 `#7cc4ee`/active `#2f96dd`, 여=코랄핑크 `#f4a3b8`/active `#ef7d9a`).
- **⑦ 일반 바나나 획득 플로팅 텍스트 `바나나 +1` 제거 (#29087)** — `processEvent` 일반 바나나 분기(로컬·게스트 2곳)에서 `addFloatText('바나나 +1')` 삭제. 효과음 `Audio.banana()`·`spawnBurst` 파티클·누적 바나나 카운터는 유지, 황금 바나나(`황금 바나나!`·`+50점`)·`체력 +N%`·`구출!`·`열쇠!` 문구 유지.
- **검증** — QuickJS `downloads/mj_v64/test_engine_v64.py` **189/189 PASS**(v63 169건 재사용 + v64 X 20건: displayName 12종·SetName 6종·자동 해금 흐름·커플/단품 잔재 0·상점/룰렛 문구·빛 모션 구현 정적 가드·바나나 +1 0건·미세 3곳). Playwright `downloads/mj_v64/verify_v64.py` **로컬 69/69 PASS · 라이브 69/69 PASS**(전 화면 가시 OS 이모티콘 **0건** · 애니메이션 실동작 샘플: 글씨 스윕 background-position 이동 · 테두리 stroke-dashoffset 0.12→0.25→0.42 이동 · 별 opacity 0.44 피크>0.8→0.8 소멸<0.05 · 카드 6장·1·2·3위 지연 엇갈림 · 6장 명패 높이 30px 오차 0 · 상점 남+여 2캐릭터 픽셀 해시 상이·칩 전환 · 드라큘라 Set 구매→여자 전환 즉시 `드라큘라(여)` 장착 · 일반 바나나 픽업 플로팅 텍스트 0·totalBananas +1 · 360/390/412/1280 겹침 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v63 리소스 0 · DB 쓰기 0).
- **배포** — 커밋 `ab0d631` (main push → GitHub Pages 빌드 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v64_skins_special_m_live.png` · `mj_v64_skins_special_f_live.png` · `mj_v64_sp_acquire_hanbok_live.png` · `mj_v64_shop_mobile_live.png` · `mj_v64_rank_podium_live.png` · `mj_v64_rank_podium_peak_live.png` · `mj_v64_sp_dracula_set_switch_live.png` · `mj_v64_first_profile_live.png` · `mj_v64_skins_special_locked_m_live.png`(로컬 사본은 `downloads/mj_v64/*_local.png`).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v64'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v64` (index 52 · game 33 · style 6 · manifest 2 · admin 6 = 99건, 구 `20261225v63` 0건).
- **변경 파일**: `engine.js`(`SPECIAL_SKINS` Set 이름·`displayNames`·`setShort`·`acquireInfo` 문구 · `specialSkinDisplayName`/`specialSkinSetName` · `SHOP_SKIN_SINGLE.title` · GACHA/초대 라벨 · VERSION v64) · `game.js`(스페셜 카드 표시명·`v64PlateDeco`/`v64PlateNameHtml` · 랭킹 명판 `data-text`·별/테두리 · 획득처 팝업 남+여·배지 제거 · 룰렛/초대 남+여 썸네일 · 상점 Set 배지·2캐릭터 캔버스·선택 전환 · 성별 변경 시 로비 태그 갱신 · 바나나 +1 제거 · `__MJ.v64` 훅) · `style.css`(v64 블록: 빛 모션 키프레임·명패 30px 1줄·획득처 duo·상점 set-ico·첫 프로필 성별 컬러·reduced-motion) · `index.html`(획득처 팝업 두 캐릭터·룰렛/초대 남+여·Set 문구·캐시 v64) · `manifest.webmanifest`·`admin.html`(캐시 v64) · `README.md`.
## v63 — 👑 스페셜 테마배경 카드 6종 · 딥퍼플 벨벳 명패 · 남자|여자 단독 · 첫 프로필 설정(1회 무료) · 스페셜 6종 잠금 + 획득처 안내 (#28868 · #28919 · #28967 · #28977 · #28986 · #28995)
- **① 👑 스페셜 스킨 카드 6종 — 테마 배경 + 고급 레어 프레임 + 딥퍼플 벨벳 명패 (#28868)** — `downloads/mj_v63_card_bgs/`의 360×360 progressive JPEG 6장을 `assets/ui/card_bg/bg_sp_{dracula,hanbok,rudolph,gentleman,royal,astro}_360.jpg`로 복사해 각 카드 `.skin-thumb`에 `background-size: cover; background-position: center`로 꽉 채움(둥근 모서리 클리핑 · 테마 컬러 이너 글로우 · 잠금 시 `saturate/brightness`로 살짝 톤다운). 카드 테두리는 **이중 골드/퍼플 메탈릭 레어 프레임**(골드 보더 + `::before` 안쪽 금선 + 퍼플 링 box-shadow), 장착 중(`.equipped`)이면 골드+라벤더 오라 + 체크 배지(`.sp-check-badge`). 하단 이름표 `.skin-info.sp-nameplate`는 **딥퍼플/미드나잇 벨벳 그라데이션 + 금박 상단 구분선(`::before`)**. 스페셜 스킨명은 어두운 명패 위에서 **밝은 연보라~라일락~화이트 쉬머 `.sp-rare-name.on-dark`**(`linear-gradient(90deg,#e9d5ff 0%,#c084fc 28%,#ffffff 50%,#d8b4fe 72%,#e9d5ff 100%)` · 220% · `rareShimmer` · `background-clip:text`), 밝은 크림 배경(상점·룰렛·초대·로비)은 기본 `.sp-rare-name` 진보라 그라데이션(`#5b21b6→#7c3aed→#6d28d9`, WCAG 대비 5.10~8.04:1)으로 대비 ≥4.5:1 확보. 모든 스킨명 앞 이모티콘 0 · 기본 스킨 10종은 기존 크림 카드/잠김 `???` 그대로.
- **② 🚫 `남·여` 선택지 완전 삭제 — `남자 | 여자` 단독 (#28868)** — 스킨 모달 성별 영역 `couple` 알약 제거(2버튼 + 변경권 칩만). 스페셜 카드 썸네일은 선택/미리보기 성별 **1마리만 중앙 배치**(캔버스 1개 · `data-gender`), 룰렛 0.1% 쇼케이스 배너(`#rl-hero-char` `sp_royal_{m|f}_base.png`)·친구 초대 한복 썸네일(`sp_hanbok_{m|f}.png`)도 현재 성별 1마리. `engine.js normGender`: `'m'|'f'`만 유효(`'couple'` 등 구 값 → `'m'` 안전 마이그레이션) · `soloGenders('m'/'f') → ['m','m']/['f','f']` · `onlineGenderFor(sel) → normGender(sel)` · `genderChangeCost`: `m↔f`만 1장 · 상점 성별 변경권 설명 `소모형 · 재구매 가능 — 스페셜 스킨 성별(남자 ↔ 여자) 변경 (확정 시 1장 소모)`(OS 이모티콘 0).
- **③ 👤 첫 접속 '프로필 설정' 팝업 — 닉네임 + 성별 첫 1회 무료 (#28977 · #28986 · #28995)** — `#first-profile-modal`(3D `ico_solo_monkey` + `첫 1회 무료` 배지 · `#fp-nick-input` 1~10자 · `남자`|`여자` 큰 카드 2개 + 대표 원숭이 미니 얼굴 canvas · `[시작하기]`). 저장 상태 `genderChosen`(`mj_gender_chosen_v63`). 신규 유저(저장 닉네임 없음)는 로비 진입 직후 자동 오픈(데모/테스트 세션 · `?ref=` 예외 = `fpSkipFirstProfile`), `[시작하기]` → 닉네임+성별 동시 저장(`genderChosen=true` · 변경권 차감 0). 닫기 `✕`는 게임을 막지 않되 닉네임이 필요할 때(빠른 매칭·방 만들기·참여) 다시 안내. **기존 유저(닉네임 있고 `genderChosen!==true`)**는 스킨 탭에서 `남자↔여자` 첫 변경 시 1회 무료 확정 → 이후 변경부터 성별 변경권(₩600) 1장 소모(`genderChangeApply` first-free · `genderChangeCostFor`).
- **④ 🔒 출시 전 스페셜 6종 전부 잠금 (#28919)** — `SPECIAL_SKINS` 6종 `unlockedForTest: false`. `specialSkinUnlocked(id, { sessionUnlock, owned })` — `?unlock=1`일 때만 세션 한정 해금(localStorage 영구 저장 X — 테스트 세션 `equipSkin` 저장 가드). 과거 저장 `State.skinId`가 미보유 스페셜이면 `explorer` 안전 폴백(에러 0). 잠긴 카드 = 회색조 캐릭터 + 톤다운 테마 배경 + `sp-lock-badge`(ico_lock) + 실제 연보라 이름 + 획득처 한 줄 라벨(`스타터 ₩4,900` / `상점 ₩3,300` / `겨울 한정` / `초대 3명` / `룰렛 0.1%`).
- **⑤ 🎁 잠긴 스페셜 클릭 → 획득처 안내 팝업 `#sp-acquire-modal` (#28919 · #28967)** — 상단 큰 프리뷰(테마 배경 `bg_sp_*_360.jpg` cover + 선택 성별 캐릭터 1마리 `assets/sp_{id}_{g}.png` 컬러 + `미리보기` 배지) · 스킨명 `.sp-rare-name.on-dark` · 획득처 카드 + 버튼: `sp_astro_sp` 스타터 번들 ₩4,900(전면광고 제거+가챠권 3장+스킨)→`[상점에서 보기]` / `sp_dracula`·`sp_gentleman` 상점 스페셜 단품 ₩3,300→`[상점에서 보기]`(상점 단품 선택 구매 칩 2종 · '선택 구매 · 일부 스킨 판매 예정') / `sp_rudolph` 겨울 시즌 한정→`[확인]` / `sp_hanbok` 친구 초대 3명 달성 보상→`[친구 초대하러 가기]` / `sp_royal` 럭키 룰렛 0.1% 한정→`[룰렛 돌리러 가기]`. `SPECIAL_SKINS[].acquireInfo`(kind·channel·title·desc·short·button·action) 데이터 구동 · 팝업 안 OS 이모티콘 0.
- **⑥ 🔍 v62 눈 검수 미세** — `.rank-me, .rank-me-bar { word-break: keep-all }` — 랭킹 하단 "남겨 보세요!" 1글자 줄바꿈 방지.
- **검증** — QuickJS `downloads/mj_v63/test_engine_v63.py` **169/169 PASS**(v62 149건 재사용 + v63 W 20건: normGender/soloGenders/onlineGenderFor/genderChangeCost · genderChangeApply 첫 무료→유료 · unlockedForTest false · acquireInfo 6종 완전성 · 정적 UI 가드 · 미세 keep-all). Playwright `downloads/mj_v63/verify_v63.py` **로컬 64/64 PASS · 라이브 64/64 PASS**(전 화면 가시 OS 이모티콘 **0건** · 첫 프로필 자동 오픈/저장/재접속 · 기존 유저 첫 성별 무료→유료 · 스페셜 잠금/해금 1마리 · 획득처 팝업 6종 · 상점 선택 구매 · 360/390/412/1280 겹침 0 · 콘솔/페이지 에러 0 · 404 0 · 구 v62 0 · WCAG 대비 on-light 5.10~8.04:1 · on-dark 6.42~16.97:1 · Supabase 로컬 모킹 쓰기 0). *(첫 라이브 실행에서 Pages 전파 중 일시 503 1건 → 재실행 64/64)*
- **배포** — 커밋 `0e479f0` (main push → GitHub Pages 빌드 후 라이브 검증). **라이브 스크린샷**: `downloads/mj_v63_first_profile_live.png` · `mj_v63_skins_special_locked_m_live.png` · `mj_v63_skins_special_unlock_f_live.png` · `mj_v63_sp_acquire_royal_live.png` · `mj_v63_sp_acquire_rudolph_live.png` · `mj_v63_sp_acquire_hanbok_live.png` · `mj_v63_shop_mobile_live.png` · `mj_v63_lobby_mobile_live.png`(로컬 사본은 `downloads/mj_v63/*_local.png`).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v63'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v63` (index 49 · game 33 · style 6 · manifest 2 · admin 6 = 96건, 구 `20261225v62` 0건).
- **변경 파일**: `assets/ui/card_bg/bg_sp_*_360.jpg`(신규 6장, 205KB) · `index.html`(성별 couple 제거 · `#first-profile-modal` · `#sp-acquire-modal` · 룰렛/초대 1마리 썸네일 · 모달 제목 3D 11개) · `style.css`(v63 블록: `.sp-rare-name.on-dark`·테마 배경 6종·벨벳 명패·레어 프레임·상점 선택 칩·첫 프로필·획득처 팝업·`.rank-me` keep-all) · `engine.js`(SPECIAL_SKINS `unlockedForTest:false`·`acquireInfo`·`specialSkinUnlocked(id,opts)`·`normGender`/`soloGenders`/`onlineGenderFor`/`genderChangeCost`/`genderChangeApply(genderChosen)`·`SHOP_SKIN_SINGLE_CHOICES`·VERSION v63) · `game.js`(스페셜 카드/획득처 팝업/첫 프로필/성별 무료 확정 흐름/상점 선택 구매/룰렛·초대 성별 갱신/검수 훅 `__MJ.v63`) · `admin.html`·`manifest.webmanifest`(캐시 v63) · `README.md`.

## v62 — ✨ 전 화면 기본 OS 이모티콘 0개 · 스페셜 스킨명 연보라 반짝이 · 스킨명 앞 이모티콘 제거 · 메인 부제 제거 (#28726 · #28734 · #28745 · #28767)
- **① ✨ 전 화면 OS 이모티콘 0개 (#28726)** — 렌더링되는 모든 화면·모달·버튼·배지·확률표·토스트·게임오버·인게임 HUD의 가시 텍스트에서 OS/시스템 컬러 이모티콘 **0건**.
  - **공통 아이콘 헬퍼**: `MJ_ICO(name, size)` / `v62Icon(name, size)` — 3D PNG 17종(신규 `ico_banana` · `ico_ticket` · `ico_crown` · `ico_lock` + 기존 13종) + 두꺼운 갈색 외곽선 카툰 인라인 SVG 세트 `MJ62_SVG`(스타·팔레트·남/여/커플·게임패드·깃발·트로피·금/은/동 메달·차트·링크·클립보드·공유·선물·TV·스피커·음악·종·하트·깨진하트·체크·닫기·연필·방패·불꽃·집·재시도·폭발·플라스크·악수·행성·로켓·달·잎·화산·눈꽃·단풍·꽃·지구·경고·모래시계·열쇠·파티·물방울·손·밧줄·도깨비·버섯·통나무·돌·안테나·해·스톱워치·번개·빨강/파랑 점). `v62Fix(html)`이 남은 이모티콘을 같은 톤 아이콘으로 치환하고, 정적 HTML의 `<i class="mj-i" data-mjico="name">` 자리표시자는 `hydrateStaticIcons()`가 채운다. `toast()`는 `v62Fix(escHtml(text))`로 아이콘·스페셜 스킨명을 반영.
  - **적용 범위**: 메인 로비(상단 HUD·타이틀·닉네임 칩·스킨 태그·해금 배너·사이드 6버튼·도크) · 스킨 선택 모달(기본/스페셜 탭·카드·성별 알약·털/얼굴 색 헤더·지갑·힌트·잠금 `ico_lock`·변경권) · 주간 랭킹(시즌 칩·1·2·3위 메달 SVG·전 시즌 배지·빈 상태·`나` 표시) · 상점(지갑 5칩·상품 5종·쿠폰·광고 규칙) · 룰렛(상단 칩·0.1% 배너·**회전판 슬라이스 3D 아이콘 + 허브 바나나**(`WHEEL_ICOS` · `wheelSlotIco`)·확률표 9종 아이콘·각주) · 일일 미션(게임패드/바나나/체크기 깃발 전용 아이콘·올클리어 트로피) · 친구 초대(마일스톤·스탬프 티켓 3D·링크/공유/코드 입력·규칙) · 쿠폰·초대 보상 팝업·변경권 확인 팝업·닉네임 모달 · 인게임 HUD(테스트 알약·피버 칩·AI 칩 'AI'·`?`) · 도움말·사운드 패널 · 게임오버·결과·대기실·매칭 · 온라인 다시하기 문구 · 캔버스 플로팅 텍스트('황금 바나나!'·'바나나 +1'·'체력 +N%'·'구출!'·'열쇠!'). `admin.html`도 이모티콘 0.
- **② ✨ 스페셜 스킨명 — 연보라 반짝이 `.sp-rare-name` (#28734)** — `isSpecial === true` 스페셜 6종 이름이 표시되는 모든 곳(스킨 선택 스페셜 카드·로비 장착 스킨 태그 `#lobby-skin-name`·상점 스타터 번들/스페셜 단품·룰렛 0.1% 배너·확률표 1번 항목·초대 마일스톤/설명/규칙·보상 팝업·토스트)에 적용. `linear-gradient(90deg, #8b5cf6 0%, #c4a1ff 28%, #f3e8ff 50%, #a855f7 72%, #8b5cf6 100%)` · `background-size: 220% 100%` · `background-clip: text` · `@keyframes rareShimmer 2.8s linear infinite` · 가독성용 딥퍼플 `-webkit-text-stroke: 0.45px rgba(59,15,110,.6)` + `text-shadow: 0 1px 0 rgba(59,15,110,.55), 0 0 5px rgba(167,139,250,.4)`. *(Chromium에서 배경클립 글자에 `filter: drop-shadow`를 직접 걸면 그라데이션 사각 박스가 보여 글자 모양 `text-shadow`로 동일 효과를 냄)* 기본 스킨 10종은 기존 텍스트 그대로.
- **③ 🚫 스킨명 앞 이모티콘 제거 (#28745)** — `renderSkinGrid`(기본 `.sk-emo` 제거·스페셜 `sp.emoji` 제거)·`updateLobbySkinTag`·`shopSkinName`·상점 설명·룰렛 배너/확률표·초대 문구·보상 팝업·해금 토스트·`title`/`aria-label`에서 스킨명 앞 이모티콘 0. `engine.js`의 `SKINS.emoji` / `SPECIAL_SKINS.emoji` 데이터 필드는 호환 유지(테스트·엔진 그대로), UI에서만 출력하지 않는다.
- **④ 🧹 메인 로비 부제 제거 (#28767)** — `<p class="tagline">누르면 바로 점프 · 1인·2인 협동</p>` 완전 삭제, `.lb-head` 여백·타이틀 정렬 미세 조정(닉네임 칩·스킨 태그·해금 배너 균형 유지 · 겹침 0).
- **⑤ 🔍 v61 눈 검수 미세 2곳** — ① 대리석 명판 5~6글자 닉네임 잘림 수정: 명판 폭 확장(p1 43.0%/13.8% · p2 20.9%/11.5% · p3 67.6%/11.2%) + `letter-spacing:-0.25px` + **`fitPodiumNames()`**가 `scrollWidth > clientWidth`일 때 폰트를 0.3px씩 자동 축소(최소 5.4px) → '바나나헌터'·'고무줄장인' 말줄임 0. 머리 위 `2위`+`전 시즌 2위` 리본은 `gap:5px`·`align-items:center`로 중심 정렬. ② `#face-preview-note { word-break: keep-all }` — "무료로 미리 볼 수 있어요" 1글자 줄바꿈 방지.
- **검증** — QuickJS `downloads/mj_v62/test_engine_v62.py` **149/149 PASS**: v61 스위트(138) 재사용(버전·캐시 기대값 v62로 갱신, 이모지 출력 가드 v62 사양으로 갱신) + v62 신규 11건(정적 HTML 이모지 0·부제 0·`.sp-rare-name` CSS·헬퍼·캔버스 이모지 0·새 아이콘 4종·데이터 호환). Playwright `downloads/mj_v62/verify_v62.py` **로컬 43/43 PASS**(+라이브 동일 스위트): 전 화면 가시 OS 이모티콘 스캔 **0건** · 부제 제거·겹침 0(360/390/412/1280) · 연보라 반짝이 전 위치 · 명판 잘림 0 · keep-all · 3D 아이콘 로드 · 콘솔/페이지 에러 0 · 404 0 · 구 v61 리소스 0 · Supabase 로컬 모킹(쓰기 0).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v62'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v62` (index 51 · game 33 · style 6 · manifest 2 · admin 6 = 98건, 구 `20261225v61` 0건).
- **변경 파일**: `assets/ui/ico_{banana,ticket,crown,lock}.png`(신규 3D 4종) · `index.html`(정적 아이콘 자리표시·닫기 SVG·부제 제거·모달 제목 3D·루프/상점/초대/게임오버 등) · `style.css`(v62 블록: `.sp-rare-name`·공통 아이콘·명판·keep-all·CSS 체크마크) · `game.js`(아이콘 헬퍼·`v62Fix`·`stripEmoji`·전 화면 렌더 교체·룰렛 캔버스 3D 아이콘·`fitPodiumNames`·캔버스 플로팅 텍스트) · `engine.js`(VERSION v62만) · `admin.html`(이모티콘 0) · `README.md`.

## v61 — 🏆 랭킹 시상대 명판·머리 위 1·2·3위 리본 · ✏️ 닉네임 변경권 ₩600 · 🍌 룰렛 황금 왕관 바나나 · 🎛️ 하단 3D 버튼 · 잠긴 스킨 실루엣 `???` · 스킨 해금 2,000점 간격 (#28519 · #28550 · #28624 · #28648 · #28671 · #28678 · #28690 · #28714)
- **① 🏆 주간 랭킹 시상대 — 머리 위 메달 리본 + 대리석 명판엔 닉네임·점수만 (#28519 #1)** — `renderRankPodium`이 각 캐릭터 머리 위에 `🥇 1위` / `🥈 2위` / `🥉 3위` **금·은·동 플로팅 리본 배지**(`.podium-rank-badge.p1/p2/p3` + 꼬리 `::after`)를 띄우고, 전 시즌 TOP3 배지(`.prev-badge`)가 있으면 같은 줄에 나란히 배치(겹침 0). 대리석 명판(`.podium-ped`)은 **깔끔한 크림 반투명 + 골드 라인** 패널로 바꾸고 **닉네임(`.podium-nick`)과 점수(`.podium-pts`)만** 표시(`podium-skin`·`podium-pos` 제거 · 탁한 흰/갈색 그림자 → 진한 다크브라운 텍스트). 빈 슬롯(`empty`)도 머리 위 `1위/2위/3위` 리본 유지, 명판엔 `—`만.
- **② 🏆 주간 랭킹 4위 이하 행 (#28519 #2 + #28550 확정)** — `.rank-ava`는 **원형(50%) 캐릭터 얼굴 캔버스** 유지, `.rank-who small`(스킨명·`1인/2인` 줄) **완전 제거** → `[순위 | 원형 얼굴 | 닉네임(+전 시즌 배지·나) | 점수·Lv.X]` 수직 중앙 정렬(중심 오차 0px).
- **③ ✏️ 닉네임 변경권 ₩600 (#28519 #3)** — `engine.js` `SHOP_NICK_TICKET = { id:'nick_change_ticket', title:'닉네임 변경권 (1회)', price:600, priceLabel:'₩600', consumable:true, grantNickTickets:1 }` → `SHOP_PRODUCTS` **5번째 상품**(모의 체험 · `bridges.js` `StoreBridge.products`에도 추가). 지갑 `State.nickTickets`(`mj_nick_tickets_v61`) · 상점 지갑 칩 `✏️ 닉네임 변경권 N장` · `ico_nick_ticket.png` 표시.
  - **규칙**: 저장된 닉네임(`mj_nick`)이 없을 때 **최초 1회 설정 무료**(`reason:'first-free'`, 차감 0) · 저장 닉네임을 다른 이름으로 바꿀 때만 **변경권 1장 차감**(`changed`, `nickTickets-1`) · 동일 닉네임 `same`(차감 0) · 공백만 `empty` · 10자 초과 `too_long` · 제어문자 `invalid` · 0장이면 `no-ticket` + 모달에서 **`상점에서 ₩600 구매`** 버튼으로 상점 이동 · 1장 이상이면 `변경권 1장을 사용해 ○○ → △△로 바꿀까요?` 확인 팝업(`v54-confirm`, `kind:'nick'`) 후 차감·저장 · 테스트 세션 `test-session`(차감·저장 0). `COUPON_REWARD_TYPES`에 `'nick_tickets'` 추가(기존 SQL/실서버 DB 수정 0). `?v53demo=1·v55demo=1·v56demo=1·unlock=1` 등 테스트 세션과 충돌 없음(저장 잠금).
- **④ 🍌 룰렛 1,000 슬롯 `💎` → 황금 왕관 바나나 (#28519 #4)** — `GACHA_POOL.jackpot.emoji` `'💎'→'🍌'`(`sp_royal` 스킨 이모지도 `💎→👑` — 활성 파일 `💎` 0건). `drawRouletteWheelCanvas`의 `jackpot` 슬라이스에 **`ico_banana_jackpot.png`**(128² · 왕관 쓴 황금 바나나 송이)을 `R_rim×0.40` 크기로 선명하게, 하단 확률표 `jackpot` 항목에도 소형 `<img class="rl-prob-ico">`. 확률 합계 100.0% · `sp_royal` 0.1% 실연결 · 천장 칩 제거·확률표 유지.
- **⑤ 🎛️ 메인 로비 닉네임 입력창 제거 (#28519 #5)** — `<input id="nickname" type="text">` **완전 제거** → 읽기 전용 **닉네임 표시 칩 `#nick-chip`**(`ico_nick_ticket.png` + 저장 시 `닉네임 <b>닉네임</b>` + `변경` 캡슐, 미설정 시 `닉네임 설정 (첫 1회 무료)`) + 동기화용 `hidden` input. 칩 클릭 → 미설정이면 **최초 무료 등록 모달**, 기설정이면 **닉네임 변경 모달**(`#nick-modal` · 변경권 1장 안내 · 0장 시 상점 링크 · 동일/공백/10자 검증). `getNick(true)`(방 만들기·참여·빠른 매칭)은 막지 않고 모달을 열어 설정 후 원래 동작 자동 재개.
- **⑥ 🎛️ 하단 도크 3D 버튼 · 룰렛 버튼 · 모달 제목 3D 아이콘 (#28519 #6 + v60 이모지 깨짐 수정)** — 로비 도크: `1인 플레이`(에메랄드 글로시 3D + `ico_solo_monkey.png` + SVG 둥근 화살표, `▶` 제거) · `빠른 매칭`(골든 오렌지 3D + `ico_quick_bolt.png` + 입체 캡슐 `최종 2×`) · `방 만들기`(우드·앰버 3D + `ico_create_room.png`) · `코드 입력`/`참여`까지 **높이·곡률(13px)·입체 그림자 통일** · 상단 광택 `::before` + 프레스 눌림. 룰렛 하단: `룰렛 돌리기`(`ico_spin_btn.png` · 3D 에메랄드) · `광고 보고 가챠권 받기`(`ico_ad_tv.png` · 3D 골든오렌지, 비활성 시 opacity 0.82로 과한 흐림 없음). **모달 제목**: `background-clip:text`를 `<span class="v61-title-txt">`에만 적용하고 제목 앞 `<img class="v61-h2-ico">`(ico_rank/skin/mission/shop/roulette/invite/nick_ticket) 또는 보상·확인 팝업 `<span class="v61-emo">`(🎟️🤝🎫)로 분리 → 갈색 실루엣 깨짐 해결.
- **⑦ 🔇 털 색 잠금 분기 `Audio.eoi()` → `Audio.uiDenied()` (#28624)** — `equipFur()`의 잠금 2곳(`!finfo.prevUnlocked` · `finfo.needMore > 0`)만 짧고 부드러운 UI 잠금음 **`Audio.uiDenied()`**(Web Audio 220→150Hz 0.08초 sine+triangle, `sfxEffective` 가드, `uiDeniedCount` 계수)로 교체. 인게임 `Audio.eoi()`(“어이!”)는 그대로.
- **⑧ 🔢 기본 스킨 10종 해금 점수 2,000점 간격 (#28648)** — `SKINS.unlock` `0·2000·4000·6000·8000·10000·12000·14000·16000·18000` + `desc` `"N,000점 달성 시 해금"` 동기화(탐험가 0 → 황금 왕관 18,000). 최고 점수보다 높은 스킨이 저장돼 있으면 `loadSkinState()`가 **`explorer`로 안전 폴백**(Playwright 5케이스 검증) · 하드코딩 잔재 0.
- **⑨ 🃏 잠긴 스킨 실루엣 + `???` 이름표 (#28671 · #28678)** — `.skin-item.basic.locked`: 썸네일 `filter: brightness(0); opacity: 0.85` **검정 실루엣** · 이름표 `.skin-name` **`???`** · 이모지·태그라인 숨김 · `title`/`aria-label` `'잠긴 스킨 · N점 달성 시 해금'`(스포일러 0) · 해금 점수 라벨 `🔒 N,000점` 유지. 잠긴 카드 클릭 → `🔒 최고 N점 달성 시 해금돼요!` 토스트 + `Audio.uiDenied()`. 로비 `#lobby-skin-next` → `다음 ??? · N점`. 스페셜 6종은 `special` 클래스 분리(`unlockedForTest: true` 유지) — 잠금 시 `grayscale(0.85) brightness(0.76)` + 실제 이름 유지.
- **⑩ 🎡 룰렛 0.1% 한정 스킨 미보유 시 회색조 (#28690)** — `rl-hero.rl-unowned .rl-hero-char { filter: grayscale(0.92) brightness(0.82) }` · 회전판 `skin` 슬라이스 초상화는 `royalPortraitGrayCanvas()`(오프스크린 캔버스 픽셀 변환 `grayscale(0.92) brightness(0.84)` 캐시 + `ctx.filter` 폴백)로 미보유 시 회색조 → `State.gachaSkinOwned` 획득 후 풀컬러 복귀. 이름·확률 그대로.
- **⑪ 🎛️ 로비 상단 시스템 이모지 0 (#28714)** — 장착 스킨 태그 `#lobby-skin-emoji`(이모지) 제거 → **실제 스킨 미니 원형 얼굴 캔버스 `#lobby-skin-face`(20px · `rankCharImage` 재사용 · 루돌프 코)** + 스킨 이름. 해금 배너 `🔒/👑` → **인라인 황동 SVG 자물쇠 / 골드 SVG 왕관**(`all-unlocked` 토글). HUD: `#season-badge` `🏆` → `ico_rank.png`(16px) + `#season-badge-txt` · 최고 `🥇` → SVG 메달 · `#banana-wallet` `🍌` → `ico_banana_jackpot.png` · 사운드 SVG 유지. `updateLobbySeason()`·`updateLobbySkinTag()`가 이모지를 다시 덮어쓰지 않음(로비 상단 이모지 0).
- **검증** — QuickJS `downloads/mj_v61/test_engine_v61.py` **138/138 PASS**(223.8s): v60 회귀 스위트(104건) 재사용 + v61 신규 34건 — 닉네임 변경권 상품/지급/쿠폰 `nick_tickets` · 최초 무료/변경 차감/0장 차단/동일 미차감/검증/테스트 세션 · `jackpot` emoji 🍌/💎 0건 · 랭킹 시상대·랭킹행 DOM 가드 · 모달 제목 아이콘 · 스킨 unlock 2,000점 간격 · `uiDenied` · 잠긴 스킨 `???`/실루엣 CSS · 룰렛 회색조 · 로비 이모지 0 가드.
  - Playwright `downloads/mj_v61/verify_v61.py` **로컬 85/85 PASS · 라이브 85/85 PASS**(360×740 · 390×844 · 412×915 · 1280×720): 콘솔/페이지 에러 0 · 구 v60 리소스 0 · 프로덕션 Supabase 요청 전부 로컬 모킹 차단(쓰기 0) · 로비(편집 입력창 0 · 닉네임 칩 · 3D 버튼 아이콘/SVG 화살표/캡슐 · 높이·곡률·그림자 통일 · 겹침 0 · 다리 정렬 · 상단 이모지 0 · 미니 얼굴 렌더) · 닉네임 전 과정(무료 등록 → 0장 상점 이동 → ₩600 구매 → 확인 문구 → 차감·저장 → 동일/공백 미차감) · 룰렛(황금 바나나 금색 픽셀 · 3D 버튼 · 제목 아이콘 · 미보유 회색조→획득 후 풀컬러) · 랭킹(데모 1~15위 · 머리 위 1·2·3위 리본 · 명판 닉네임+점수만 · 4위 이하 원형 얼굴+수직 중앙 · 전 시즌 배지 겹침 0 · 빈 슬롯) · 모달 4종 대비 ≥4.0:1·저대비 0 · 잠긴 기본 스킨 9종 실루엣+`???` · 스페셜 잠금 회색조 · 털 색 잠금 `eoiCount` 불변·`uiDeniedCount` 증가 · 스킨 폴백 5케이스 · 인게임 진입 정상.
  - **스크린샷**: `downloads/mj_v61_lobby_mobile_live.png` · `mj_v61_lobby_desktop_live.png` · `mj_v61_rank_mobile_live.png`(데모 채움) · `mj_v61_roulette_mobile_live.png` · `mj_v61_shop_mobile_live.png` · `mj_v61_nick_modal_live.png` · `mj_v61_missions_mobile_live.png` · `mj_v61_skins_mobile_live.png`(0점 기준) · `mj_v61_invite_mobile_live.png` (+ `mj_v61_nick_first_modal_live.png` · `mj_v61_nick_confirm_live.png` · `mj_v61_rank_prevbadge_live.png` · `mj_v61_rank_empty_live.png` · `mj_v61_roulette_disabled_live.png` · `mj_v61_coupon_reward_live.png` · `mj_v61_lobby_360_live.png` · `mj_v61_lobby_412_live.png` · `mj_v61_lobby_skinfold_live.png` · `mj_v61_lobby_mobile_setnick_live.png`).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v61'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v61` (index 41 · game 33 · style 6 · manifest 2 · admin 6 = 88건, 구 `20261225v60` 0건).
- **변경 파일**: `engine.js`(VERSION v61 · SHOP_NICK_TICKET · 닉네임 전이 함수 4종 · GACHA_POOL jackpot 🍌 · sp_royal 👑 · COUPON `nick_tickets` · SKINS 2,000점 간격) · `game.js`(닉네임 칩/모달/변경권 · `Audio.uiDenied` · 랭킹 시상대·행 · 룰렛 황금 바나나·회색조 초상화 · 3D 버튼 · 잠긴 스킨 `???` · 로비 미니 얼굴·이모지 제거) · `index.html`(칩·모달·3D 아이콘·모달 제목·HUD SVG) · `style.css`(v61 블록) · `bridges.js`(nick_change_ticket) · `assets/ui/ico_{solo_monkey,quick_bolt,create_room,banana_jackpot,spin_btn,ad_tv,nick_ticket}.png`(7종 신규) · `manifest.webmanifest` · `admin.html`(캐시만) · `README.md`.
- **커밋**: `6f605e2` (v61 본체) · `c6012ca` (데스크톱 도크 부제 미세 조정) — GitHub Pages `built` 확인 · 라이브 재검증 완료.

## v60 — 🎪 골든 쇼타임 룰렛 · 🐡 뾰로통 가시복어 · ☀️ 햇살 정글 하늘 로비 · 🎨 크림·골드 모달 통일 · 🐢 점프 −10%
- **① 🎡 룰렛 시안 A 「골든 쇼타임」 무대 + 천장 배지 제거 + 👑 로열 백작 커플(`sp_royal`) 0.1% 실연결 (#28148 · #28376)**
  - 무대 배경 `assets/ui/roulette_stage_A.jpg`(720×1280 · 루비 벨벳 커튼·샴페인 골드 빛살·금가루)를 `#roulette-modal` 배경(`cover`)으로 — 어두운 녹색 배경 제거. 카드는 반투명 크림·골드.
  - 상단 **`🎲 고정 확률 · 천장 없음` 칩 제거**. 하단 `📊 확률 공개` 표(합계 `100.0%`)와 `"※ 원형 칸 크기는 보기 편한 균등 배치이며, 실제 추첨 확률은 각 칸과 아래 확률표의 고정 확률 그대로예요."` 안내 문구는 그대로 유지. `카지노/도박/잭팟` 워딩 0건 · 제목 `🎡 럭키 룰렛`.
  - `engine.js` `GACHA_SKIN_ID = 'sp_royal'` · `GACHA_POOL[0] = { emoji:'👑', label:'로열 백작 커플 (한정)', pct:0.1, weight:1 }` · 바퀴 짧은 라벨 `로열 커플`. 중복 보유 시 🍌 300 환급 기존 로직 그대로.
  - 상단 **쇼케이스 배너**(`rl-hero`): `👑 0.1% · 로열 백작 커플` + `assets/diff/sp_royal_m_base.png` · `sp_royal_f_base.png` 남·여 썸네일(골드 프레임).
  - 3D 글로시 원형 룰렛판(`drawRouletteWheelCanvas` 전면 재작성): 보석 톤 9색 슬라이스(루비·로열골드·사파이어·에메랄드·자수정·앰버·로즈핑크·터쿼이즈·샴페인골드) · 24K 골드 베벨 분할선 · 진주 리벳 핀 · 2중 광택 골드 림 · **18개 전구 교대 점멸 체이싱** · 12시 **루비·골드 포인터 플래퍼** · **3D 엠보스드 골드 메달리온(🍌+SPIN)** · 유리 광택 하이라이트 스윕. 칸 라벨은 얇은 그림자만 얹은 3줄(아이콘 · 짧은 이름 · 확률), `sp_royal` 칸은 실제 로열 백작 미니 초상화. 9등분 40° 균등 배치·`gachaWheelTargetRotation` 540조합 포인터 정합·틱 사운드 100% 불변(재검증).
- **② 🐡 인게임 물고기(`swimmer`) → 뾰로통 가시복어 스프라이트 (#28266)** — `assets/ui/swimmer_puffer.png`(160×124). `drawSwimmer()`가 실측 앵커 `(0.5719, 0.4996)`에 맞춰 `dh = r × 2.65`(`dw = dh × 160/124`)로 그리고, `dir < 0`이면 좌우 반전 후 앵커가 `(sp.x, sp.y)`에 오게 배치. 살짝 위아래 까딱(bob)+미세 회전(wobble)+수면 물결 고리, 이미지 로드 전/실패 시 기존 도형 폴백. `SWIMMER_R = 13` 히트박스 무변경.
- **③ ☀️ 메인 로비 리디자인 — 햇살 정글 하늘 + 3D 아이콘 6종 + 크림·골드/우드 3D 버튼 (#28353 · #28381 · #28395)** — `assets/ui/lobby_bg_sunny.jpg`(720×1280)를 `#lobby` 전용 배경(`cover · center bottom`)으로(인게임 `bg_jungle.jpg` 무변경). 캔버스 높이를 배경의 나무 다리 윗면(`--lb-deck-y = vh − 160·scale`, 390×844→739px · 1280×720→436px)에 맞춰 원숭이 커플이 다리 위에 정확히 섬. 좌 3(`ico_rank·ico_skin·ico_mission`)·우 3(`ico_shop·ico_roulette·ico_invite`) `<img class="lsb-img">` 교체(기존 DOM ID 6·배지 ID 4·aria-label 유지). 크림 아이보리·골드 베벨·입체 그림자 버튼 + 짙은 브라운 라벨. 닉네임 입력창은 제목 아래 플레이어 바(224px)로, 하단 도크는 크림 글래스 패널 + 1인 플레이(에메랄드)/빠른 매칭(골든 오렌지) 2열 + 방 만들기·코드 입력·참여(우드 크림) 한 줄. 360×740·390×844·412×915·1280×720 겹침 0.
- **④ 🎨 상점·일일 미션·친구 초대·스킨·주간 랭킹 모달 크림·골드·우드 톤 통일 (#28395)** — `.overlay.modal.v60m` 테마(따뜻한 파치먼트 `#fffaf0→#ffe2b6`, 황금 테두리, 진한 브라운 텍스트 `#3b2412`/`#6e4726`/`#a35a10`) + 보상 팝업. `#rank-podium` 로열 대리석 시상대는 그대로. 텍스트 대비 검사(밝은 배경 위 밝은 글씨 0건 · 최소 4.0:1) 통과.
- **⑤ 🐢 점프 속도 −10% (시간축 k=0.9 — 포물선·도달 거리·높이 보존) (#28403)** — `v' = 0.9v`, `g' = 0.81g`, 지속시간 `÷0.9`. `JUMP_VX 460→414` · `JUMP_VY 365→328.5` · `HOLD_GRAVITY 120→97.2` · `GRAVITY 2600→2106` · `MAX_FALL 1900→1710` · `HOLD_MAX_VY 420→378` · `HOLD_VX_HARD 640→576` · `HOLD_VX_MAX 460→414` · `RELEASE_VY_MIN 40→36` · `HOLD_TIME 0.50→0.55`(33프레임 정수배 — 실제 step() 과 시뮬레이션의 보유 프레임 일치) · 로프/매달림/슬링/번지/투석기/바람/버섯/물/셔틀 상수도 같은 규칙으로 스케일(고정 아크 T ÷0.9 · 속도 ×0.9 · 가속 ×0.81). `SYNC_GAP_UP` 재실측 보정 `[269,301,310]→[279,315,318]` (v59의 "UP 타이트·DOWN 여유" 캘리브레이션 복원) · `SYNC_TAU` 0.811/0.933. 기믹 타이머·낙석·간헐천·박자·리프트·패럴랙스·world dt 무변경.
  | 항목 | v59 | v60 | 변화 |
  | --- | --- | --- | --- |
  | 풀홀드 최고 높이 | 167.0px | 165.5px | −0.90% |
  | 풀홀드 가로 거리(dy 0) | 339.5px | 335.6px | −1.15% |
  | 풀홀드 체공 시간 | 0.850초 | 0.933초 | +9.8% |
  | jumpReach(0) [0.9/1.0/1.1] | 296.1 / 339.5 / 379.2 | 293.6 / 335.6 / 374.3 | −0.8~−1.3% |
  | jumpReach(96) | 258.6 / 297.8 / 339.0 | 255.6 / 293.4 / 333.0 | −1.2~−1.8% |
  | maxNormalReachBeyond(0) | 365.2px | 360.3px | −1.32% |
  | 최대 변동(jumpReach 전 구간) | — | — | ±2.5% 이내 |
  *(−1%대 거리 손실은 33프레임 보유 양자화 때문 — 버그/도달성 위반 0)*
- **검증** — QuickJS `downloads/mj_v60/test_engine_v60.py` **104/104 PASS**(220.7s): v59 스위트 68건 재사용 + v60 신규 36건 — 룰렛(sp_royal 연결·라벨·중복 환급 300·540조합 포인터 정합·클램프) · 점프 물리 전후 비교표/보존(≤2%·체공 +10%) · **도달성 스캔 8시드 × 9구성(solo ?start=2000/4000/6000/10000 · online · ?sync=1 · ?twin=1 · ?catapult=1 · ?coop=1) 위반 0**(4,129 플랫폼 · 쌍둥이 16/16 · 투석기 43/43 · 동기화 45/45 · 리프트 41/41) · **실제 점프 솔버 클리어**: sync solo 5시드 + tier6/8 3판 + online 2 · 쌍둥이 solo 5시드 + online 2 · 리프트 solo 5판 + online 3(1판은 그리디 33프레임 탐색이 먼저 고른 후보가 막혀 30프레임 탐색으로 클리어 — 레벨 문제 아님) · 자산/UI 정적 가드.
  - Playwright `downloads/mj_v60/verify_v60.py` **로컬 32/32 PASS · 라이브 32/32 PASS** — 390×844·1280×720: 콘솔·페이지 에러 0 · 구 v59 리소스 0 · 새 이미지 11종 HTTP 200 & `naturalWidth>0` · 로비(아이콘 6종·배경·다리 정렬·겹침 0) · 룰렛(무대·칩 제거·확률표·쇼케이스·sp_royal roll 0 지급→재적중 300 환급) · 모달 5종 대비 검사 · 가시복어 클로즈업 · 프로덕션 Supabase 요청 0(전부 로컬 모킹).
  - **스크린샷 9장**: `downloads/mj_v60_lobby_mobile_live.png` · `mj_v60_lobby_desktop_live.png` · `mj_v60_roulette_mobile_live.png` · `mj_v60_shop_mobile_live.png` · `mj_v60_missions_mobile_live.png` · `mj_v60_skins_mobile_live.png` · `mj_v60_invite_mobile_live.png` · `mj_v60_rank_mobile_live.png` · `mj_v60_swimmer_puffer_live.png` (+ `mj_v60_swimmer_ingame_live.png` · `mj_v60_roulette_win_mobile_live.png`).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v60'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v60` (index 26 · game 31 · style 6 · manifest 2 · admin 6 = 71건, 구 `20261225v59` 0건).
- **변경 파일**: `engine.js`(VERSION v60 · GACHA_SKIN_ID sp_royal · 라벨 · 점프 물리 스케일 · SYNC_GAP_UP/TAU 재보정) · `game.js`(drawSwimmer 가시복어 · drawRouletteWheelCanvas 골든 쇼타임 · drawLobbyPreview --lb-deck-y · 캐시 v60) · `index.html`(로비 아이콘 img·플레이어 바·도크 2열 · 룰렛 쇼케이스/칩 제거 · v60m 클래스 · 캐시 v60) · `style.css`(v60 섹션) · `assets/ui/{roulette_stage_A.jpg,lobby_bg_sunny.jpg,swimmer_puffer.png,ico_rank.png,ico_skin.png,ico_mission.png,ico_shop.png,ico_roulette.png,ico_invite.png}` · `manifest.webmanifest` · `admin.html` · `README.md`.

## v59 — 🔇 화면 밖 간헐천·박자 발판·낙석·사라지는 발판 효과음 차단 (#28087)
- **제보** — 조진수 님 #28087: "효과음만 켜놓고 가만히 있는데 빵빵 거리는 소리는뭐야? 없애줘".
- **원인 (QuickJS 실측)** — `engine.js` `updateHazards()`(7161행)는 로드된 레벨 전체의 간헐천(`lv.geysers`)에 대해 카메라 거리 체크 없이 매 주기 `fireWarn`→`fireLaunch`→`fireSplash` 이벤트를 만들고, `updatePlatforms()`(6948행)의 `beatOff`/`beatOn`·`crumbleShake`/`crumbleBreak`/`crumbleRevive`·낙석 `rockWobble`/`rockFall`/`rockShatter` 도 같은 방식이었다. `game.js` `processEvent()` 가 거리 체크 없이 `Audio.fireWarn()`(sine 150→210Hz+노이즈)·`Audio.fireLaunch()`(sawtooth 130→320Hz+노이즈)·`Audio.hazardBurn()`(fireSplash)을 재생해, 1인 시작(`x=0`)에서 15초 아무 입력 없이 가만히 있어도 `dx≈6,200px`(6화면 이상 앞) 용암 간헐천 2곳(6257·6506)이 **28건**(fireWarn 8·fireLaunch 10·fireSplash 10) 울렸다.
- **수정 — 엔진 무변경, 클라이언트에서 화면 시야 밖만 조용히 컬링**
  - `engine.js`: 순수 헬퍼 `sfxVisibleInView(x, y, camX, camY, vw, vh, padX, padY)` 추가(1979행) — 뷰포트 `[cam.x, cam.x+view.w] × [cam.y, cam.y+view.h]`(world 단위, `setWorldTransform(cam.x, cam.y)` 와 동일 좌표계, `view.w/h` 는 `applyViewZoom` 이 zoomK 를 반영) + 여유 pad(기본 80px) 안에 있는지 판정. 물리·결정론·이벤트 생성은 한 줄도 바꾸지 않았고 `VERSION` 만 `v59`.
  - `game.js`: `isSfxVisible(x, y, padX, padY)`(10308행, `MJ.sfxVisibleInView` 래퍼)를 `processEvent()` 의 **11개 기믹 이벤트** 첫머리에 추가 — `fireWarn`·`fireLaunch`(상승 구간 중앙 `e.y-130`·padY 150 — 불덩이는 용암면에서 최대 261px 위까지 솟는다)·`fireSplash`·`beatOff`·`beatOn`·`rockWobble`·`rockFall`·`rockShatter`(실제 착지점 `e.ground`)·`crumbleShake`·`crumbleBreak`·`crumbleRevive`. 화면 밖이면 효과음뿐 아니라 **파티클·`State.camShake` 까지** 건너뛴다(화면 밖 `fireLaunch`·`rockShatter` 가 흔들림을 일으키던 것도 차단).
  - **화면 안 분사음 다듬기** — `fireLaunch` 의 sawtooth 130→320Hz(낮은 호른 같은 "빵—")를 제거하고 노이즈 중심 '쉬익—후욱'(밴드패스 320→1500Hz 0.058 + 하이패스 2400→1100Hz 0.022 + 낮은 사인 105→180Hz 0.038, lp 600)으로 바꿨다. `fireWarn`·`fireSplash`(`hazardBurn`)의 화면 안 소리는 기존 유지.
  - **BGM 음소거 누수 경로 차단** — `startBgm()`·`scheduleBgm()`·`useFallbackBgm()` 첫머리에 `bgmEffective() <= 0` 가드(음소거·볼륨 0이면 디코드·소스 예약·HTMLAudio 폴백 자체를 하지 않음, 351·380·401행) + `Audio.ensureBgm()`(311행)을 `toggleBgmMute`·`setBgmVol`·`toggleMute` 에 추가해 음소거 해제·볼륨 상향 시 정상 재생. 기존에는 음소거 상태에서도 BGM `AudioBufferSourceNode` 가 게인 0으로 예약됐다(스파이 실측: v58 로비 첫 제스처 뒤 `buf=1` → v59 `buf=0`).
  - v54~v58 스킨·털 마스크·로비 정사각형 6버튼·초대·쿠폰/룰렛/시상대·경제/미션/상점·BGM 루프는 무변경.
- **검증 (수정 전 v58 vs v59, 같은 Playwright 스파이 하네스: `OscillatorNode.start` · `AudioBufferSourceNode.start` · `HTMLMediaElement.play` + `Audio.*` 메서드 로그 + `MJ.step` 래퍼로 엔진 이벤트와 그 시점 cam/view 기록)**
  - **로비 390×844, BGM 끔·SFX 켬, 첫 제스처 뒤 10초 대기**: v58 로비 진입 직후 BGM 버퍼소스 1건 예약(게인 0) · 10초 창 자체는 0건 → v59 BGM 버퍼소스 0건(디코드·예약 자체 없음) · 10초 창 Oscillator 0 · BufferSource 0 · HTMLMedia.play 0 · Audio 로그 0 · camShake 0. 이어서 사운드 패널에서 BGM 음소거 해제 → BufferSource 1건 시작(137.5초)·`bgm.started=true`·`nextAt>현재`·`bgmGain=0.45` 회귀 통과, 재음소거 시 `bgmGain=0`.
  - **1인 시작(x=0) 390×844, 15초 완전 무입력**: v58 = 엔진 27건(9/8/10) → `fireWarn` 9 · `fireLaunch` 8 · `hazardBurn` 10 호출 · **Oscillator 27 + BufferSource 27 = 54개 노드 시작**. v59 = 엔진 이벤트는 동일하게 **27건**(fireWarn 9 · fireLaunch 8 · fireSplash 10, 전부 `camX=60.5` 시야 450px 밖 최소 여유 5,746px) 발생하지만 **스파이 0건**(Oscillator 0 · BufferSource 0 · HTMLMedia play 0 · Audio 로그 0 · camShake 0).
  - **?start=6000 데스크톱 1280×720, 15초 무입력(화면 안 박자 발판 + 화면 밖 간헐천)**: 로컬 실행에서 화면 안(on-screen) 박자 발판 이벤트 beatOn 6·beatOff 6 → `beatOn` 6·`beatOff` 6 정확히 재생(Oscillator 12) · 화면 밖 간헐천 79건 `fireWarn`/`fireLaunch`/`hazardBurn` 0건 · BufferSource 0 · camShake 0. 라이브 재실행은 화면 밖 간헐천 82건 전부 0건 · 박자 beatOn 6·beatOff 6 정확히 재생.
  - **?start=6000 모바일 390×844(테스트 훅으로 간헐천 앞 위쪽 스톤 발판으로 이동) 8초**: 화면 안 간헐천 fireWarn 6·fireLaunch 6·fireSplash 6 → `fireWarn` 6/6 · `fireLaunch` 6/6 · `hazardBurn` 6/6 정확히 일치, 화면 밖 10건은 0건, 엄격히 시야(450px) 안에 들어온 fire 이벤트 11건, 노드 정합 Oscillator 18 · BufferSource 24 · camShake 최대 1.98(화면 안 발사만 흔들림).
  - QuickJS 회귀 `downloads/mj_v59/test_engine_v59.py` **68/68 PASS** (v58 스위트 46건 + v59 신규 22건: `sfxVisibleInView` 경계·pad·y 생략·비숫자 폴백·zoom vw·모바일/데스크톱 기하, 시드 5개 무입력 15초 간헐천 28건 동일·전부 invisible, ?start=6000 박자 on/off, processEvent 11종 정적 가드, 캐시 버스터 전수).
  - Playwright `downloads/mj_v59/verify_v59.py` **로컬 21/21 · 라이브 21/21 PASS** (라이브 D: 화면 안 fireWarn 6·fireLaunch 5·fireSplash 6 정확 일치 · 화면 밖 13건 0 · Oscillator 17 · BufferSource 22 · camShake 2.22) · 콘솔/페이지 에러 0 · 구 v58 리소스 0 · Supabase 전부 로컬 차단(프로덕션 쓰기 0). 수정 전 실측 스크립트/로그: `downloads/mj_v59/before_probe_v58.py`·`before_probe_v58.json`.
  - **참고**: `?start=6000` 시작 지점의 로드된 레벨에 간헐천이 없는 시드가 있어(QuickJS 일부 시드 0개) 검증 스크립트 C·D 는 간헐천이 있는 판이 나올 때까지 새 판으로 재시도한다. D 의 '화면 안 간헐천'은 테스트 훅(`window.__MJ.world` 의 원숭이를 간헐천 앞 위쪽 스톤 발판으로 이동 — 실제 플레이 조작이 아닌 검수용)으로 만든 상황이다.
- **스크린샷**: `downloads/mj_v59_lobby_mobile_live.png` · `mj_v59_ingame_mobile_live.png` · `mj_v59_geyser_mobile_live.png`(화면 안 간헐천) · `mj_v59_ingame_desktop_6000_live.png` (+ 로컬 동명 `_live` 없음).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v59'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v59`(구 `20261225v58` 0건).
- **변경 파일**: `engine.js`(`sfxVisibleInView` 추가·`VERSION v59`) · `game.js`(isSfxVisible + 11개 이벤트 컬링 · fireLaunch 음색 · BGM 음소거 가드/ensureBgm · 헤더 주석) · `index.html`·`style.css`·`manifest.webmanifest`·`admin.html`(캐시 버스터) · `README.md`.

## v58 — 🎮 로비 메인 UI 개편: 상단 1줄 슬림 HUD + 좌·우 정사각형(Square) 핵심 메뉴 6버튼
- **상단 HUD 1줄 슬림화** — 기존 2줄 버튼 8개가 옹기종기 몰려 있던 로비 상단을 `[🏆 W52 · D-2 23:26]` · `[🥇 최고 9,369]` · `[🍌 1,134]` · `[🔊]` **한 줄**로 통합했다. 360×740 · 390×844 · 412×915 · 1280×720 모두에서 줄바꿈·오버플로·겹침 0. 바나나 지갑(`#banana-wallet`)은 헤더 배지 그룹으로 이동하고, 사운드(`#btn-lobby-sound`)는 우측 끝에 유지한다.
- **좌·우 정사각형 사이드 레일** — 타이틀 아래·캐릭터 중심 상단 위 빈 공간의 왼쪽·오른쪽에 3개씩 배치했다.
  - **왼쪽**: 🏆 랭킹(`#btn-ranking`) → 🎨 스킨(`#btn-skins`) → 🎯 미션(`#btn-missions`)
  - **오른쪽**: 🛒 상점(`#btn-shop`) → 🎰 룰렛(`#btn-roulette`) → 🤝 초대(`#btn-invite`)
  - **1:1 정사각형 스타일**: 모바일 360~400px **54×54px**, 401~430px **56×56px**(`border-radius 15px`), 태블릿 56×56px, 데스크톱(≥768px) **68×68px**(`border-radius 18px`), 짧은 화면(`max-height:680px`) **48×48px**. 딥 에메랄드 반투명 유리(`backdrop-filter: blur(8px)`) + 골드 림 테두리 + 은은한 하단 그림자, 누를 때 `scale(0.94)`. 랭킹·스킨·상점은 `side-core`로 은은하게 밝은 골드 톤을 준다.
  - **위치**: 모바일은 좌우 8~10px 여백, 제목 바로 아래(`max(106px, 14.5vh)`)에서 시작한다. 태블릿은 중앙 카드 양옆 `max(16px, 50% − 296px)`, 데스크톱은 `max(24px, 50% − 380px)`로 로비 카드와 20~92px 간격을 둔다. **드라큘라 커플**의 넓은 날개·박쥐와도 360×740·390×844·412×915·1280×720 전부 겹침 0(스크린샷 눈 검수 포함).
  - **알림 뱃지**: 미션 버튼 우측 상단에 `0/3` 작은 뱃지(`#lobby-mission-count`)를 항상 표시하고, 받을 미션이 있거나 올클리어 가챠권을 받을 수 있으면 빨간 점(`#mission-dot`)을 켠다. 룰렛 티켓 수(`#lobby-tickets`)도 우측 상단 뱃지로 표시하며 **1장 이상이면 황금·빨강 강조(`.hot`)**. 친구 초대 보상 대기 점(`#invite-dot`)은 기존 v56 그대로 유지한다.
- **기존 기능·ID 불변** — 실제 DOM ID(`#btn-ranking`·`#btn-skins`·`#btn-missions`·`#btn-shop`·`#btn-roulette`·`#btn-invite`·`#btn-lobby-sound`·`#season-badge`·`#lobby-best`·`#banana-wallet`)를 그대로 유지해 기존 클릭 핸들러·모달·랭킹·스킨·미션·상점·룰렛·초대·v57 털 마스크·v56 초대·v55 쿠폰·v54 얼굴색을 손대지 않았다. 사이드 레일은 `#lobby` 안에 있어 로비에서만 보이고 **인게임 진입 시 자동 숨김**, 로비 복귀 시 다시 표시된다.
- **검증** — QuickJS 회귀 `downloads/mj_v58/test_engine_v58.py` **46/46 PASS**. Playwright `downloads/mj_v58/verify_v58.py` **로컬 25/25 · 라이브 25/25 PASS** — 4개 해상도(360×740·390×844·412×915·1280×720) × 기본/드라큘라 8조합 bbox 검증(상단 1줄·6버튼 `width===height`·버튼끼리/타이틀/태그라인/메타/닉네임/1인 플레이/푸터 겹침 0·화면 이탈 0), 6버튼 실제 클릭 → 6개 모달 오픈, `?v56demo=1` 초대 점·미션 `0/3`, 티켓 2장 강조, 미션 `3/3` 완료 점, 인게임 숨김, 콘솔/페이지 에러 0, 구 v57 리소스 0, 프로덕션 Supabase 쓰기 0.
- **스크린샷**: `downloads/mj_v58_lobby_mobile_390_live.png`(기본) · `mj_v58_lobby_mobile_dracula_live.png`(드라큘라) · `mj_v58_lobby_mobile_360_live.png`(좁은 폰·드라큘라) · `mj_v58_lobby_desktop_live.png`(1280×720·드라큘라) · `mj_v58_ingame_hidden_live.png`(인게임 숨김) · 추가 `mj_v58_lobby_mobile_412_live.png` · `mj_v58_lobby_badges_demo_live.png`(티켓 2·초대 점).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v58'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261225v59`(구 `20261224v57` 0건).
- **변경 파일**: `index.html`(로비 상단 1줄 HUD + 좌·우 사이드 레일) · `style.css`(v58 레일·뱃지·반응형) · `game.js`(미션 점 `#mission-dot`·티켓 강조 `.hot` 갱신) · `engine.js`(VERSION `v58`) · `manifest.webmanifest` · `admin.html`(캐시 버전만) · `README.md`.

## v57 — 🎨 기본 스킨 20마리(+astro 예비 2) `*_fur.png` / `*_overlay.png` 털 마스크 정밀 재정비
- **무엇을 고쳤나 (#27844 확대 캡처)** — 기본 스킨 10종 × P1/P2 = **20마리**의 `assets/skin_{id}_{p1,p2}_{fur,overlay}.png`를 **픽셀 단위로 재분류**했다(astro 예비 2마리 포함 22장, 총 44파일).
  - **누락된 갈색 털 0** — `royal` 왕관 아래 이마 털밴드·왕관 뒤 머리 뭉치, `strawhat` 챙 아래 왼쪽 관자놀이 털·오른쪽 귀 외곽, `santa` 모자 흰 단 아래 이마 털밴드, `wizard` 모자 밑 이마 털 등 기존에 보호 영역으로 남아 있던 머리카락을 전부 `fur`로 되살렸다.
  - **의상·장식 침범 0** — `royal` 가슴 **황금 브로치(중앙 원반 + 좌우 금구슬)** 전부 보호(초록/검정 물듦 제거), `wizard` 금띠·챙 아랫면, `explorer` 고글 아래 가죽 모자 띠, `strawhat` 챙 아랫면(짚 결), `pirate` 모자·`knight` 투구 등 갈색 계열 의상이 털색에 먹히지 않게 보호 규칙을 정리했다.
  - **경계 잔털·halo 0** — 털 경계에 붙은 갈색 잔털·어두운 외곽선(잉크)·반투명 AA 픽셀을 `fur`로 흡수하고, `smask`(v54 얼굴색)가 경계에서 털까지 번진 픽셀은 `skin`에서 제외했다 → `frog`/`chef`의 이마 잔털·귀 가장자리·턱·꼬리 외곽 갈색 찌꺼기 제거, `charcoal`에서 갈색 점 0.
  - **FUR_REF 재실측** — 새 `*_fur.png`의 잉크(L<0.34) 제외 중앙값 [refL, refS]로 기본 스킨 22색쌍을 갱신(예: `royal_1` [0.496,0.530]→[0.479,0.532]). `sky`/`hotpink`/`mint`/`charcoal`/`white` 5색 모두 맑게 나온다.
  - **불변 유지** — v54 얼굴색 `smask` 32장, v55 쿠폰/룰렛/로열 대리석 시상대, v56 친구 초대 리워드, v52 스페셜 6종 diff 키잉은 한 픽셀도 건드리지 않았다.
- **검증** — 확대 검수 보드 `downloads/mj_v57_basic_audit_{p1,p2}_{A,B}.png`(5캐릭터 × original/sky/hotpink/mint/charcoal/white) · 전후 2배 비교 `downloads/mj_v57_before_after_4fix.png`(`strawhat_p1`·`frog_p1`·`chef_p1`·`royal_p1`) · 털색+얼굴색 복합 `downloads/mj_v57_fur_plus_face_combo.png` · 라이브 스킨 모달 `downloads/mj_v57_live_skin_modal.png`(+ `mj_v57_skin_modal_mint_live.png`·`mj_v57_skin_modal_mobile_charcoal_live.png`).
  - QuickJS 회귀 `downloads/mj_v57/test_engine_v57.py` **46/46 PASS** (v56 스위트 재사용 — 버전 기대값만 v57).
  - Playwright `downloads/mj_v57/verify_v57.py` **로컬 12/12 · 라이브 12/12 PASS** (버전 v57 · 캐시 버스터 141건 전부 `?v=20261224v57`·구 v56 0 · 20마리×mint·charcoal 40조합 털 내부 전부 변색/보호 내부 100% 원본 동일 · 명명 프로브: royal 브로치 (152,174) 불변·이마 털밴드 (150,80) 변색·머리뭉치 (132,51) 변색·strawhat 귀 위 (200,97) 변색·챙 아랫면 (200,86) 불변·frog 이마 잔털 (125,75)·chef 꼬리 (70,165)·wizard 금띠 끝 (90,80) 불변 · 모달 기본 탭 10종 mint/charcoal · royal fur mint+face lavender 복합 · 콘솔/페이지 에러 0 · 프로덕션 Supabase 쓰기 0).
  - 픽셀 변화량(구 v56 → v57 `*_fur.png`): royal_p1 +2087/−303 · royal_p2 +1885/−304 · strawhat_p1 +1620/−96 · explorer_p1 +1667/−232 · pirate_p1 +1376/−103 · wizard_p1 +1198/−1642(금띠·챙 아랫면 누수 제거) · frog_p1 +617/−109 · chef_p1 +670/−21 · ninja_p1 +1189/−64 · knight_p1 +494/−86 · santa_p1 +715/−61 · astro_p1 +513/−19 (합 +23,588/−4,470, 전 22마리).
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v57'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261224v57`(구 `20261224v56` 0건).
- **변경 파일**: `assets/skin_*_{p1,p2}_{fur,overlay}.png` 44장(22마리) · `game.js`(FUR_REF 22색쌍 + 캐시) · `engine.js`(VERSION `v57`) · `index.html` · `style.css` · `manifest.webmanifest` · `admin.html`(캐시 버전만) · `README.md`.
- **빌드 도구**: `downloads/mj_v57/build/`(`build_v57.py` · `config_v57.py` 스프라이트별 보호/복원 규칙 · `recolor.py` 게임 수식 재현 · `boards_v57.py` 검수 보드) — 재현·수정 시 `python3 build_v57.py --write` 로 `*_fur.png` / `*_overlay.png` / `refs.json`을 다시 만든다.

## v56 — 🤝 친구 초대 리워드 (초대 링크 `?ref=내코드` · 매 1명 양쪽 🎟️ 가챠권 1장 · 누적 3명 🎎 한복 커플)
- **초대 링크/코드** — `https://jinsoo-ai.github.io/monkey-jump/?ref=내코드` (대문자 영숫자 6~12자 · 자동 생성 8자 — 혼동하기 쉬운 0/O/1/I 제외). 기기 ID 는 v55 쿠폰과 같은 익명 ID `mj_device_id_v55` 를 재사용한다(`d-<uuid>`).
- **성공 조건** — 친구가 `?ref=코드` 링크로 진입하면 대기 코드 `mj_pending_ref_v56` 저장 + 토스트 `"🤝 친구 초대 코드 적용! 첫 1판 완료 시 가챠권 1장 지급!"` · 링크 없이 코드만 받아도 로비 `🤝 초대` 모달의 **친구 초대 코드 입력칸**으로 적용 가능 → 친구가 **첫 1판 완료(게임오버 도달)** 하면 `complete_monkey_referral` 자동 정산 → 친구에게 즉시 🎟️ 가챠권 +1장 + 게임오버 축하 배너(`🤝 친구 초대 성공! 🎟️ 가챠권 1장을 받았어요!`). 자가 초대(`self_referral`)·기기당 1회(`already_referred`)·월 10명 초과(`month_limit`)는 차단.
- **보상** — 매 1명 성공 시 **초대자 + 친구 양쪽 🎟️ 가챠권 1장**(초대자는 대기 가챠권 → `🎁 보상 받기` 로 수령) · 누적 3명 달성(초대자) **🎎 한복 커플(`sp_hanbok`) 영구 해금** — 이미 보유 시 🍌 300개 환급. 해금 스킨은 기존 상점 보유 목록(`State.shop.ownedSkins` · `mj_owned_skins_v55`)에 연동되어 🎨 스킨 선택에서 바로 장착할 수 있고, 이미 수령한 한복 커플이면 같은 스킨을 쿠폰으로 받을 때와 같은 🍌 300개 페이백. 초대자 **월 최대 10명**(KST `YYYY-MM` 리셋).
- **로비 · 모달 UI** — 로비 HUD 2번째 줄 `🤝 초대` 칩(미수령 보상·3명 마일스톤 대기 시 빨간 알림 점 `.lb53-dot`, 390px 모바일에서도 5칩 한 줄 무줄바꿈·무겹침). `#invite-modal`(다크 에메랄드-골드): `[1명 🎟️] → [2명 🎟️] → [3명 🎎 한복 커플!]` 스탬프 + 진행 바 + 현재 `N / 3명` + 실제 한복 커플 썸네일(`sp_hanbok_m/f`) · 보상 수령 버튼(`🎁 보상 받기 (가챠권 N장 + 🎎 한복 커플!)` — 대기 보상·마일스톤 있을 때만 활성) · 내 코드/링크 카드 + `📋 링크 복사` + `📤 공유하기`(`navigator.share` → 미지원/실패 시 클립보드 폴백, 카톡 복붙 문구 `"[몽키 점프] 같이 2인 협동 점프하자! 내 링크로 들어와서 1판만 하면 둘 다 가챠권 1장! 3명 초대하면 🎎 한복 커플 스킨! → https://…/?ref=…"`) · 친구 초대 코드 직접 입력칸 · 안내 문구. 보상 수령 팝업 `#invite-reward-modal`(아이콘 🎟️/🎎 · 한복 커플 썸네일 · 해금/환급 안내).
- **?v56demo=1 모의 체험(저장·RPC 0)** — 진행도 `2 / 3명` + 대기 가챠권 1장 상태로 열려 `🎁 보상 받기 (가챠권 1장)` → `🧪 3번째 친구 완료 시뮬레이션 (데모)` → `🎁 보상 받기 (가챠권 1장 + 🎎 한복 커플!)` → 🎎 한복 커플 해금 팝업까지 **메모리에서만** 체험. localStorage·Supabase 완전 무변경이며 이 세션에서는 쿠폰·초대 저장·랭킹 기록을 모두 차단한다.
- **SQL 미적용 상태** — 404/PGRST202 를 `server_not_ready` 로 정규화해 모달에 `⚠️ 초대 서버가 아직 준비 중이에요` 로 무에러 안내. 첫 1판 완료 때도 대기 코드는 유지되어 SQL 적용 후 다음 첫 1판 완료에서 정산된다.
- **🛡️ Supabase** — `supabase/v56_referrals.sql`(drop 문구 없이 `create table if not exists` / `create or replace function`): `monkey_referral_profiles` · `monkey_referrals` RLS ON + `revoke all from anon, authenticated` · 내부 헬퍼 `_monkey_ref_month_key`(KST `YYYY-MM`)·`_monkey_ref_generate_code`·`_monkey_ref_ensure_profile`·`_monkey_ref_status_json`(anon/authenticated revoke) · RPC 4종(`get_or_create_monkey_referral` · `complete_monkey_referral` · `claim_monkey_referral_rewards` · `get_monkey_referral_status`, `grant execute … to anon, authenticated`). `complete_monkey_referral` 은 추천인 행 `FOR UPDATE` 잠금 + `referee_device_id unique` 로 동시성·기기당 1회를 보장하고, `claim_monkey_referral_rewards` 는 대기 가챠권(`completed_count - claimed_tickets`)과 3명 마일스톤을 한 트랜잭션으로 수령 처리한다.
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v56'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261224v56`(구 `20261224v55` 0건).
- **변경 파일**: `engine.js`(VERSION `v56` · 초대 순수 로직 17종) · `game.js` · `style.css` · `index.html` · `manifest.webmanifest` · `admin.html`(캐시 버전만) · `supabase/v56_referrals.sql`(신규) · `README.md`.
- **검증**: QuickJS `downloads/mj_v56/test_engine_v56.py` **46/46** (코드 정규화·`?ref=` 파싱·자가 초대 차단·기기당 1회·pending_tickets 계산·KST 월 리셋/월 10명 한도·3명 달성 → `sp_hanbok` & 중복 보유 시 🍌 300 환급·테스트 세션 저장 차단·RPC 정규화·한국어 오류·KST 월 경계). 구 v55 스위트를 v56 엔진에 돌린 기록 `downloads/mj_v56/test_engine_v55_on_v56.log` **35/36** — 유일한 실패는 `VERSION == 'v55'` 1건. Playwright `downloads/mj_v56/verify_v56.py` **로컬 45/45 · 라이브 45/45** (1280×720 + 390×844 · 콘솔/페이지 에러 0 · 구 v55 리소스 0 · Supabase 전부 로컬 모의/차단으로 프로덕션 DB 쓰기 0 · `?v56demo=1` localStorage 무변경 · 링크 복사/공유 폴백/`navigator.share` · 대기 가챠권 → 3명 🎎 한복 커플 수령 · 일반 세션 RPC 왕복 · 자기 초대 차단 · 친구 코드 → 게임오버 정산 · 중복 보유 300 환급 · `?ref=` 저장/무효 무시 · 테스트 세션 차단 · PGRST202 친절 안내). 스크린샷: `downloads/mj_v56_lobby_mobile_live.png` · `mj_v56_invite_modal_desktop_live.png` · `mj_v56_invite_modal_mobile_live.png` · `mj_v56_invite_reward_hanbok_live.png` (+ 로컬 `_live` 없는 쌍 · `mj_v56_invite_reward_hanbok_mobile(_live)` · `mj_v56_referee_gameover(_live)`).
- **사용자가 Supabase에서 할 일**: Supabase SQL Editor에서 `supabase/v56_referrals.sql` 전체 실행(미적용이어도 게임은 "초대 서버가 아직 준비 중이에요"로 안전 안내). 적용 후 로비 `🤝 초대` → `📋 링크 복사`/`📤 공유하기` 로 친구에게 보내고, 친구가 링크로 들어와 첫 1판을 끝내면 양쪽 가챠권 1장 · 초대자는 모달에서 `🎁 보상 받기` 로 수령.

## v55 — 🎟️ Supabase 쿠폰/선물 리딤 + 관리자 발급 페이지 · 🎰 원형 룰렛 회전판(Wheel of Fortune) · 🏛 로열 대리석 3단 시상대(시안 A)
- **🎟️ 쿠폰 / 선물 코드 시스템** — 상점 모달 최하단 `🎟️ 쿠폰 / 선물 코드` 섹션(대문자 자동 변환 입력칸 · `수령` 버튼 · 결과 메시지). 기기 고유 익명 ID `mj_device_id_v55`(`crypto.randomUUID()` 폴백), 로컬 수령 목록 `mj_coupons_redeemed_v55`, 쿠폰 해금 스킨 `mj_owned_skins_v55`(기존 상점 보유 목록 `State.shop.ownedSkins`와 연동).
- **보상 6종 적용** — `bananas`(🍌 지갑 +amount) · `gacha_tickets`(🎟️ +amount) · `face_tickets`(🎨 +amount) · `gender_tickets`(⚥ +amount) · `skin`(스페셜 6종 해금, **이미 보유 시 🍌 300개 환급**) · `starter_bundle`(영구 전면광고 제거 + 스킨(기본 `sp_astro_sp`) + 🎟️ 가챠권 기본 3장). 보상 팝업(`#coupon-reward-modal`) + 토스트 + 지갑 실시간 갱신. Supabase `redeem_monkey_coupon` RPC 응답을 `couponParseRpcResult`로 정규화하고 만료/소진/비활성/중복/미준비(PGRST202 404)를 한국어로 안내 — **SQL 미적용 상태에서도 "쿠폰 서버가 아직 준비 중이에요"로 무에러 처리**.
- **?v55demo=1 모의 체험(저장·RPC 0)** — `DEMO-BANANA`(바나나 500개) · `DEMO-SKIN`(드라큘라 커플 해금 → 2회째 중복 🍌 300 환급) · `DEMO-VIP`(스타터 번들: 광고 제거 + 별빛 우주비행사 + 가챠권 3장)를 **메모리에서만** 지급해 팝업/지갑/중복 환급 UI를 안전하게 검수. `?start=` · `?v53demo=1` · `?v54demo=1` · `?unlock=1` 등 테스트 세션에서는 쿠폰 사용·저장·RPC를 차단(기기 ID 생성도 0).
- **🛡️ 보안** — 관리자 비밀번호 원문은 클라이언트 JS·git·SQL 어디에도 하드코딩하지 않는다. DB에는 SHA-256 해시만(`monkey_admin_config`), 모든 `admin_*` RPC는 `p_admin_pw` 해시 일치를 `security definer` 내부에서 검증(불일치 `invalid admin password`). `monkey_coupons`·`monkey_coupon_redemptions`·`monkey_admin_config` 전부 RLS ON + anon/authenticated `revoke all` → **RPC로만 접근**. `redeem_monkey_coupon`은 `FOR UPDATE` 행 잠금 + `unique(code, device_id)`로 동시성·기기 중복 차단. 관리자 페이지의 비밀번호는 **세션 메모리 변수에만** 보관(localStorage/sessionStorage 저장 0).
- **💬 admin.html** — 다크 에메랄드-골드 모바일 친화 발급 페이지. 보상 드롭다운 6종(바나나/가챠권/얼굴색 변경권/성별 변경권/스페셜 스킨 6종 선택/스타터 번들) · 수량/스킨 선택 · 코드 입력+`🎲 랜덤 코드`(`MJ-XXXX-XXXX`) · 최대 사용 횟수(기본 1 · 0=무제한) · 만료일(선택) · 메모 → `발급하기` → 카톡 복붙용 한 줄 복사. 발급 목록 최신순 최대 200건(코드·보상·`사용/최대`·만료일·메모·상태 배지·ON/OFF 토글·복사). `admin.html?demo=1`(비밀번호 `demo`)로 실DB 호출 0 모의 검증.
- **⚠️ 스토어 심사 메모** — 이 쿠폰은 웹·테스트·친구 선물용이다. 정식 iOS/Android 출시 후 유료 인앱 상품 프로모션 코드는 Google Play / App Store 공식 프로모션 코드 사용을 권장(코드 주석·관리자 페이지 푸터에 명시).
- **🎰 원형 룰렛 회전판(Wheel of Fortune) — #27526** — v54 3×3 그리드를 **9등분 균등 40° DPR Canvas 원형 휠**로 교체(데스크톱 292px · 모바일 390×844 260px). 황금 외곽 림 + 번갈아 깜빡이는 전구 18개 + 중앙 원형 황금 허브(`SPIN`/`🍌`) + 12시 고정 골드·루비 삼각 포인터. 슬라이스 팔레트: `skin 0.1%` 황금빛 · `face_ticket 1.0%` 라벤더·핑크 · `jackpot 2.0%` 시안 다이아 · `banana_xxl 4.5%` 로열 골드 · `banana_xl 9.0%` 루비 · `ticket 12.0%` 바이올렛 · `banana_l 18.0%` 딥 틸 · `banana_m 24.0%` 에메랄드 · `banana_s 29.4%` 앰버. 칸 내부 방사형 3줄 라벨(이모지 · `한정스킨/얼굴권/1,000/500/200/가챠권/100/50/20` · %). **`GACHA_POOL` 9종·합계 100.0%·천장 없음 불변**. 클릭 시 확정 당첨 인덱스 중앙이 12시 포인터 아래에 오도록 `5~6바퀴 + 슬라이스 내 ±8°` 목표각 계산 → `requestAnimationFrame` easeOutQuart 약 4.2초 감속 · 회전 중 버튼 비활성·중복 차단 · 경계 통과마다 포인터 튕김+Web Audio `tick` · 종료 시 당첨 슬라이스 하이라이트+결과 배너+보상 지급(테스트 세션은 연출만, 지갑/localStorage/DB 미변경). 공정성 고지: **`※ 원형 칸 크기는 보기 편한 균등 배치이며, 실제 추첨 확률은 각 칸과 아래 확률표의 고정 확률 그대로예요.`** 순수 기하 헬퍼 `gachaWheelTargetRotation/gachaWheelSliceAtPointer/gachaWheelPointerDeltaDeg/gachaWheelEase`.
- **🏛 로열 대리석 3단 시상대(시안 A · #27582)** — `assets/ui/podium_hof_bg.jpg`를 `downloads/mj_hof_pedestals/podium_hof_A_960.jpg`(960×540)로 교체. `#rank-podium`을 **`aspect-ratio: 16/9; position: relative; overflow: hidden; background: url(...) center / 100% 100% no-repeat`**로 고정하고 기존 평면 CSS 네모 박스(금/은/동 배경·테두리·그림자·사각 메탈릭 쉬머 `::after`)를 완전 제거. 캐릭터는 % 절대좌표(중심X 2위 28.0% · 1위 49.6% · 3위 71.0%, 발 딛는 윗면 56.0% / 64.5% / 69.0% — 호흡 바운스 기준선 ±0.5px), 명판 텍스트는 일러스트 명판 안쪽(실측 보정 2위 26.65%/75.6% · 1위 49.95%/71.8% · 3위 73.0%/78.0%)에 `🥇 1위 / 닉네임 / 점수` 3줄, `clamp()` 반응형 폰트 + `nowrap/ellipsis`. 딥 네이비·다크 브라운 진한 글씨 + 밝은 text-shadow, 1위 회전 빛살·반짝이 18개·rAF 라이브 바운스/VFX/닫힘 정지 유지. 데스크톱(440×247.5)·모바일 390×844(336×189) 모두 16:9 비율·무클립.
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v55'` · `index.html`/`game.js`/`style.css`/`manifest.webmanifest`/`admin.html` 전부 `?v=20261224v55`(구 `20261224v54` 0건).
- **변경 파일**: `engine.js` · `game.js` · `style.css` · `index.html` · `manifest.webmanifest` · `admin.html`(신규) · `supabase/v55_coupons.sql`(신규) · `assets/ui/podium_hof_bg.jpg`(시안 A 교체) · `README.md`.
- **검증**: QuickJS `downloads/mj_v55/test_engine_v55.py` **36/36** (쿠폰 코드 정규화·보상 6종·중복 스킨 300 환급·스타터 번들·만료/소진/중복/비활성·RPC 정규화·테스트 세션 차단·**원형 룰렛 9개 인덱스 × 시작각 6 × 오프셋 5 × 바퀴수 2 = 540조합 포인터 정합 실패 0**·easeOutQuart). Playwright `downloads/mj_v55/verify_v55.py` **로컬 66/66 · 라이브 66/66** (1280×720 + 390×844 · 콘솔/페이지 에러 0 · 구 v54 리소스 0 · 프로덕션 DB 쓰기 0 · 쿠폰 데모/RPC 모의/오류 안내 · 관리자 데스크톱·모바일 · 원형 휠 회전 4.38~4.39초·틱 25~28회·포인터 정합±8° · 로열 대리석 시상대 좌표/발 정합(오차 ≤0.4px)/명판 3줄 무클립). 스크린샷: `downloads/mj_v55_shop_coupon_live.png` · `mj_v55_coupon_vip_reward_live.png` · `mj_v55_admin_desktop_live.png` · `mj_v55_admin_mobile_live.png` · `mj_v55_roulette_wheel_live.png` · `mj_v55_roulette_wheel_mobile_live.png` · `mj_v55_podium_marble_desktop_live.png` · `mj_v55_podium_marble_mobile_live.png` (+ 로컬 `_live` 없는 쌍 · `mj_v55_coupon_banana_reward` · `mj_v55_roulette_wheel_after`).
- **사용자가 Supabase에서 할 일**: ① Supabase SQL Editor에서 `supabase/v55_coupons.sql` 전체 실행 ② 파일 상단 안내의 한 줄에서 `'여기에_원하는_비밀번호'`를 본인만 아는 비밀번호로 바꿔 실행(해시만 저장) ③ `admin.html`에서 그 비밀번호로 로그인 → 쿠폰 발급 → 게임 상점 하단에서 수령. (SQL 적용 전에도 게임은 "쿠폰 서버가 아직 준비 중이에요"로 안전하게 안내)

## v54 — 🎨 얼굴(피부) 색 8종 프리셋 + 정밀 smask · 🎫 얼굴색 변경권 ₩1,100 · ⚥ 성별 변경권 ₩600 · 🎰 9칸(3×3) 룰렛 · 🏛 명예의 전당 라이브 포디움 · 사다리 ×1.1 단가 · 미세 수정 2건(#23069·#27097)
- **🎨 얼굴(피부) 색상 8종 프리셋 + 캐릭터별 정밀 `smask`(번짐 0%)** — `FACE_TONES`: 0 `default` **기본 복숭아**(무료 · 언제든 무료 복귀) · 1 `porcelain` 포슬린 상아 `(236,232,224)` · 2 `lavender` 미스티 라벤더 `(222,206,236)` · 3 `sakura` 벚꽃 핑크 `(248,206,214)` · 4 `bronze` 태닝 브론즈 `(196,138,96)` · 5 `choco` 다크 초코 `(134,90,64)` · 6 `mint` 아이스 민트 `(190,234,218)` · 7 `amber` 골든 앰버 `(238,204,128)`. 스페셜 6테마(한복·드라큘라·루돌프·신사·로열·우주) 12캐릭터 + 기본 스킨 20장에 대해 `assets/diff/*_smask.png` 32장 개별 생성(눈·입/혀·볼터치·털·모자·드레스·장식·왕관·헬멧·뿔 제외). 합성 공식: `lum=(0.299r+0.587g+0.114b)/255` → `shade=clamp(lum/ref_lum,0.25,1.25)` → `rgb=col*shade` → 하이라이트 `hi=clamp((shade-1.05)/0.30,0,1)*0.35` → `out=base*(1-m)+rgb*m`(마스크 밖·알파 수학적 불변). `FACE_TONE_REF`는 32캐릭터 실측 평균 피부 휘도 — 드라큘라 창백 피부(~0.85)는 `default`가 기존 창백 기본 피부 그대로 보이고 다른 색은 창백 기준 휘도에 맞춰 자연 변환. 로비 미리보기·스킨 모달 썸네일·인게임·주간 TOP3 포디움에 반영, 온라인 2P `faceTone` 공유(`makeSnapshot.ftn` · 구 클라이언트 없으면 `'default'` 폴백).
- **🎫 얼굴색 변경권(소모형 ₩1,100 · 재구매 가능 · 기존 색 재사용 X · 기본색 무료 복귀)** — `localStorage` `mj_face_tickets_v54`(보유 장수) · `mj_face_tone_v54`(적용 색, 기본 `'default'`). 스킨 모달에 **`🎨 얼굴 색깔 (변경권 N장)`** 섹션 + 8개 원형 스와치(기본에 `무료` 배지 · 현재 색 ✓). **무제한 무료 미리보기**: 어떤 색을 눌러도 즉시 로비·썸네일에 반영(장수 소모 0 · 저장 0). `적용하기`: `default`는 즉시 **"기본 색상으로 무료 복귀했어요!"**(0장 소모) · 새 유료색은 확인 팝업 **"변경권 1장을 사용해 [색이름]로 바꿀까요? (현재 색 재저장 X · 기본 복귀는 무료)"** → 확정 시 1장 차감+영구 적용 · 0장이면 **`상점에서 ₩1,100 구매` / `룰렛(1.0%) 도전`** 안내. 이미 적용된 색 재선택은 무소모(버튼 `적용됨` 비활성). 순수 함수 `faceToneApply(state, target, {testMode})` · `faceToneConfirmText`. `?start=`·`?v53demo=1`·`?v54demo=1`·`?unlock=1`·`?coop=` 등 테스트 세션은 저장값·장수·지갑을 절대 건드리지 않는다(메모리 미리보기만).
- **⚥ 성별 변경권(소모형 ₩600 · `gender_change_ticket`)** — `mj_gender_tickets_v54` · `GENDER_TICKET_MODES = { all: true }`(#27221 확정) — **남자 ↔ 여자 ↔ 남·여 전체 전환 1장 소모**(최초 기본값 무료 · 미리보기 무제한 · 확정 시 1장 차감 확인 팝업). 스킨 모달 성별 줄 옆 `⚥ 변경권 N장` 배지 + 성별 알약 클릭은 무료 미리보기(`previewGender`) → `변경권 1장 사용` 버튼 → 확인 팝업 → `mj_sp_gender_v34` 저장. 0장이면 `상점에서 ₩600 구매` 안내. `genderChangeCost/genderChangeApply/genderTicketsAdd`.
- **🛒 상점 4상품** — 기존 `스타터 번들 ₩4,900` · `스페셜 스킨 단품 ₩3,300` 유지 + **`얼굴색 변경권 (1회)` ₩1,100** · **`성별 변경권 (1회)` ₩600** (Consumable/소모형 · 재구매 가능 · 모의 체험 안내 · `보유 N장` 배지 · 지갑 칩 2종). `bridges.js` `StoreBridge.products`에도 추가.
- **🎰 가챠 룰렛 9칸(3×3) 개편 — 최종 확정 확률(합계 100.0% · 천장 없음)** — `GACHA_POOL` 9칸(`weight` 합 `1000` · 완벽한 내림차순): 🌟 룰렛 한정 스킨 **0.1%**(1) · 🎨 **얼굴색 변경권 1장** **1.0%**(10) · 💎 바나나 1,000개 **2.0%**(20) · 🍌 500개 **4.5%**(45) · 🍌 200개 **9.0%**(90) · 🎟️ 가챠권 1장 환급 **12.0%**(120) · 🍌 100개 **18.0%**(180) · 🍌 50개 **24.0%**(240) · 🍌 20개 **29.4%**(294). `pity 0` 유지 · 룰렛 격자 3×3 · 하단 확률 공개표 `9개 항목 · 합계 100.0%`. 당첨 시 `faceTickets += 1` + 결과 `🎨 얼굴색 변경권 1장 획득!`.
- **🏆 주간 TOP3 포디움 — 🏛 명예의 전당 배경 + 라이브 애니메이션(#27201·#27315)** — `assets/ui/podium_hof_bg.jpg` 배경(`center 28% / cover` · 둥근 16px · 황금 이중 테두리 · 상하 비네팅 · `overflow: hidden`) · `#rank-modal .rank-card` 딥 에메랄드-미드나잇 네이비 + 골드 라인 그라데이션. 랭킹 모달이 열려 있는 동안 rAF 루프(`startPodiumAnim/drawPodiumLive`): 호흡 바운스·들썩임·미세 기울임(1위 더 신나게) + 스페셜 스킨 `drawSpecialVfx`/일반 경량 스파클 + 루돌프 빨간 코, 모달 닫으면 rAF 즉시 정지. CSS: 1위 회전 sunburst 빛살(`radial-gradient` 1→45%→72% 페이드아웃 마스크) · 금/은/동 메탈릭 사선 쉬머 스윕(`podiumShimmer`) · 스파클 18개(`podiumFloat`). 가독성: 쉬머는 z-index 0, 글씨는 z-index 2 + 2위 진한 네이비 `rgb(15,27,46)` / 3위 다크 브라운 `rgb(42,17,2)` + 밝은 text-shadow. 메달·숫자 한 줄 정렬(`🥇 1위`). 포디움 얼굴색 반영(`row.face_tone` — 데모 1~3위 amber·lavender·mint).
- **📱 랭킹 모달 모바일 다듬기(#27201 후속)** — `#rank-modal .rank-card`를 flex 컬럼 + `overflow: hidden`으로 두고 **`.rank-list` 내부만 독립 스크롤**(헤더·시즌 배지·포디움·탭 고정). 시즌 배지는 간결 1줄 **`🏆 2026-W52 · 12/21~12/27 · D-3 03:37`**(`weeklyRangeShortLabel` · nowrap) — 모바일에서 날짜가 어색하게 줄바꿈되지 않음.
- **🎨 20색 털 사다리 단가표 ×1.1 상향(#27201)** — `FUR_LADDER_COSTS = [0, 1000, 1100, 1210, 1330, 1460, 1610, 1770, 1950, 2140, 2360, 2590, 2850, 3140, 3450, 3800, 4180, 4590, 5050, 5560]`(1번 brown 무료 · 총합 51,140 · 10단위 반올림 ×1.1 복리). `FUR_COLORS[].unlockBananas` 일괄 갱신.
- **미세 수정 2건** — ① (#23069) 선택된 털 스와치의 4px 포커스 링이 하단 가격 라벨을 가리지 않도록 `.fur-ladder` gap/padding·`.fur-cost` z-index/여백 정리(선택 원 하단과 가격 라벨 간격 ≥0 실측). ② (#27097) `mj_v53_dracula_pale_closeup`에서 보인 드레스 아래 붉은 사각 패치는 스프라이트 아티팩트가 아니라 **로비 홉의 수직 속도 때문에 `drawSpecialVfx` 궤적 리본이 드레스 아래로 곧게 뻗어 로비 캔버스 하단에 클립된 것** — 로비 프리뷰 호출을 수평 뒤쪽 궤적으로 변경(`air` 0.45 상한 · `vx ±520, vy -60`), 스프라이트·인게임 VFX는 그대로.
- **🛡️ 캐시 버스팅** — `MJ.VERSION = 'v54'` · `index.html`/`game.js`/`manifest.webmanifest`/새 `*_smask.png`·`podium_hof_bg.jpg` 전부 `?v=20261224v54`(구 `20261224v53` 0건).
- **변경 파일**: `engine.js`(VERSION `v54` · FACE_TONES/FACE_TONE_REF/faceToneApply/genderChangeApply/GENDER_TICKET_MODES/SHOP_FACE_TICKET/SHOP_GENDER_TICKET/SHOP_PRODUCTS/GACHA_POOL 9칸/FUR_LADDER_COSTS/face0·face1/ftn/weeklyRangeShortLabel) · `bridges.js`(상품 4종) · `game.js` · `style.css` · `index.html` · `manifest.webmanifest` · `assets/diff/*_smask.png` 32장(신규) · `assets/ui/podium_hof_bg.jpg`(신규) · `README.md`.
- **검증**: QuickJS `downloads/mj_v54/test_engine_v54.py` **85/85** (9칸 GACHA_POOL 합 1000=100.0%·경계값 전수·천장 없음·face_ticket 1.0% 지급·얼굴색 8종/ref 32/무료복귀/0장 차단/중복 무소모/테스트 세션/성별 변경권 전환·차감/월드·스냅샷 ftn 폴백/새 사다리 단가·v53 회귀: 바나나·사다리 20색·미션·주간 TOP50·광고/부활·2인 협동 최종 ×2). 구 v53 스위트를 v54 엔진에 돌린 기록 `downloads/mj_v54/test_engine_v53_on_v54.log` **50/62** — 실패 12건 전부 v54 의도 변경(`VERSION` 1 · 새 단가표 6 · 9칸 룰렛 5). Playwright `downloads/mj_v54/verify_v54.py` **로컬 61/61 · 라이브 61/61** (1280×720 + 390×844 · 콘솔/페이지 에러 0 · `submit_monkey_score`/`submit_monkey_weekly_score` RPC 0 · 구 v53 리소스 0 · 특수 12×4색 + 기본 10×2×2색 합성 감사 마스크 밖/알파 변경 0 · 드라큘라 창백 휘도 정규화 · 라이브 포디움 rAF/닫힘 정지 · 모바일 헤더 고정·시즌 1줄).
  시각 감사 보드 `downloads/mj_v54/v54_all12_facetone_audit.png`(12캐릭터 × default+포슬린·라벤더·초코·민트) · `downloads/mj_v54/v54_basic_facetone_audit.png`. 스크린샷 `downloads/mj_v54_shop_live.png` · `mj_v54_roulette_3x3_live.png` · `mj_v54_skin_facetone_live.png` · `mj_v54_facetone_confirm_live.png` · `mj_v54_facetone_ingame_live.png` · `mj_v54_dracula_check_live.png` · `mj_v54_mobile_roulette_live.png` · `mj_v54_rank_podium_fancy_live.png` · `mj_v54_mobile_podium_fancy_live.png` (+ 로컬 `_live` 없는 쌍 · `mj_v54_fur_ladder` · `mj_v54_gender_ticket` · `mj_v54_gender_confirm` · `mj_v54_skin_facetone_zero` · `mj_v54_roulette_result` · `mj_v54_mobile_skin_facetone` · `mj_v54_mobile_lobby` · `mj_v54_lobby_choco`).
- **남은 출시 작업 메모**: ① 실결제·실광고는 `bridges.js`만 교체(현재 100% 모의 체험) ② Google Play Billing 상품 등록 — 소모형 `face_color_ticket` ₩1,100 · `gender_change_ticket` ₩600 · 일회성 `starter_bundle` ₩4,900 · `skin_single` ₩3,300 ③ Supabase `supabase/v53_weekly_season.sql` 적용(선택, 미적용 시 로컬 폴백) ④ 스토어 패키징(Capacitor 등) 및 개인정보처리방침·등급 심사.

## v53 — 🍌 바나나 경제 · 20색 털 사다리 해금 · 🎰 가챠 룰렛(고정 확률 100.0% · 천장 없음) · 🎯 일일 미션 · 🛒 상점(₩4,900 스타터 / ₩3,300 스킨) · 📺 광고·부활 규칙 · 🏆 주간 TOP50 포디움 + 전 시즌 1~3위 배지 · 📡 온라인 2P 끊김 → AI 대타 · 🤝 2인 협동 최종 점수 ×2 · 🧛 드라큘라 창백 피부 · 👒 신사·숙녀 순백 드레스
- **🍌 바나나 보유 재화(`localStorage` 영속 · 테스트 모드 제외)** — 로비 상단 HUD `#lobby-hud-v53`에 보유 바나나·미션 n/3·룰렛(가챠권)·상점 버튼. 게임 중 모은 바나나는 게임오버/종료 시 **증분만** 지갑에 누적(`mj_bananas_v53`, 첫 실행 시 `mj_total_bananas_v34`에서 1회 승계). **황금 바나나도 일반 바나나 1개로 카운트**(+50점 피버 보너스는 기존 유지). `?start=`·`?catapult=`·`?sync=`·`?elev=`·`?twin=`·`?color=`·`?unlock=1`·`?v53demo=1` 세션은 지갑·미션·광고 카운터·부활을 일절 건드리지 않는다.
- **🎨 20색 털 컬러 사다리 해금** — 스킨 모달의 20색 스와치를 **왼쪽부터 순차 사다리 해금**으로 변경. 1번 `brown` 무료, 이전 색을 해금해야 다음 색이 열림(잠긴 색 클릭 시 `이전 색 「N」을 먼저 해금해야…` / `바나나 N개 더 필요해요(필요 M · 보유 B)` 안내), 해금 가능하면 원클릭 해금 + 축하 팝(`just-unlocked`)·토스트. 단가표 `[0,50,80,120,160,220,300,400,520,650,800,1000,1250,1550,1900,2300,2800,3400,4100,5000]`. `mj_fur_unlocked_v53` · `?unlock=1` 전체 해금 확인 테스트(실제 해금 목록·지갑은 미변경).
- **🎰 가챠 룰렛 + 가챠권 + 확률 투명 표시 + 천장 없음** — 로비 `🎰 룰렛` 모달: 8칸 룰렛 회전(하이라이트 감속 애니메이션) → 결과 팝업. **확률 투명 표시(게임산업법 대응)**: 룰렛 화면 안에 항목별 정확한 %와 `합계 100.0%` · `고정 확률 · 천장 없음` 표기. **천장은 완전히 없다**(#26661·#26674·#26686 — `GACHA_CEILING`/pity/pityTriggered/N/30 전부 삭제, 30회·100회 연속 비당첨에도 강제 확정 없음 — **매 회전은 아래 고정 확률로만 추첨**). 최종 확률표(`GACHA_POOL` weight/1000): 🌟 룰렛 한정 스킨(`sp_roulette_limited`) **0.1%** · 🍌 바나나 20개 **30.9%** · 🍌 50개 **24.0%** · 🍌 100개 **18.0%** · 🎟️ 가챠권 1장 환급 **12.0%** · 🍌 200개 **9.0%** · 🍌 500개 **4.5%** · 💎 바나나 1,000개 **1.5%**. **중복 한정 스킨 당첨 시 🍌 300개 환급**(`GACHA_DUP_PAYBACK_BANANAS`). **보상형 광고 보고 가챠권 받기: 하루 최대 2회(2장, KST 00:00 리셋)** — `gachaDailyAdState/gachaAdGrant`, 광고 소진 시 버튼 비활성+`오늘 0/2`.
- **🎯 일일 미션(KST 00:00 리셋)** — 로비 `🎯 미션` 모달. 매일 3종: `오늘 2판 플레이`(🍌30) · `바나나 15개 수집`(🍌40) · `1,500점 달성(협동 도전 포함)`(🍌50 · v53부터 finalScore 기준) + 개별 수령 + **올클리어(3/3) 보너스 가챠권 1장**. 진행도 바(0/2·15/15·1,500/1,500), 수령 1회, 초기화 카운트다운 표시.
- **🛒 상점 & 📺 광고·부활 규칙** — 로비 `🛒 상점` 모달(출시 준비 중 · 모의 체험):
  - **스타터 번들 ₩4,900(1회 구매)** = **영구 전면광고 제거** + **스페셜 스킨 1종**(컨셉 미정 슬롯: 현재 `sp_astro_sp` 별빛 우주비행사 — `SHOP_STARTER.skinId` 상수 교체) + **보너스 가챠권 3장(1회)**.
  - **스페셜 스킨 단품 ₩3,300**(현재 `sp_dracula` — `SHOP_SKIN_SINGLE.skinId`).
  - **전면광고(Google Play/AdMob 심사 준수)**: **앱 시작/로딩 시 절대 금지** · 일반 유저는 **첫 1판 스킵**, 이후 **3판당 1회**(4·7·10판째, 게임오버→결과 전환 시점에만 판정 — 1인은 즉시, 온라인은 '다시하기' 배리어 안에서) · **₩4,900 구매자는 영구 0회**(`adInterstitialAfterRun`).
  - **보상형 광고 — 일반·₩4,900 구매자 공통(매일 무료 없음)**: ① **판당 부활 1회** — 3하트 소진 게임오버 화면 `📺 광고 보고 이어하기` → 직전 안전 발판(체크포인트)에서 하트 3개 전체 회복(`applyAdRevive` · v75 #31333 · epoch+1 · respawnProtect · `adRevive` 이벤트), 같은 판 2회째 버튼 숨김 ② 가챠권 받기 하루 2장.
- **🏆 주간 TOP50 포디움 + 전 시즌 1·2·3위 배지** — 매주 **월요일 00:00 KST 리셋** 주간 시즌 키(`YYYY-Www`, `weeklySeasonKey` · `weeklySeasonStart/End` · 카운트다운 `D-N HH:MM` · 로비 배지 `🏆 W52 · D-3 05:00`). 랭킹 모달 개편: 상단 **금·은·동 3단 단상(포디움)**에 1·2·3위의 **실제 장착 스킨+털색 캐릭터**(계정 공통 `{all:true}` 털 색)와 닉네임·점수, 하단 **4~50위 스크롤 리스트**(내 순위 강조·행 캐릭터 캔버스). **전 시즌 1·2·3위 배지**(`prevSeasonBadges` — 지난 주 TOP3 유저가 이번 주 어느 순위든 닉네임 옆에 `👑 전 시즌 1위`/`🥈 2위`/`🥉 3위`). `?v53demo=1` = 50행 가득 찬 데모(상위 3위 `royal`/`sp_astro_sp`/`sp_dracula` · 전 시즌 TOP3를 17·23·41위에 배치) — **네트워크/프로덕션 쓰기 0**. 확장 SQL **`supabase/v53_weekly_season.sql`**(적용 전에는 로컬 폴백 · 기존 월간 `monkey_weekly_scores` 호환 유지).
- **📡 온라인 2P 광고·다시하기/부활 동시 대기 배리어 + 상대 끊김 AI 대타(#26624)** — `adState {want:'retry'|'revive'|null, adWatching, ready, ts}`를 250ms 주기로 교환(순수 상태 전이 `coopAdBarrier`). `상대 광고 시청 중…` / `상대 광고 끝나는 대로 함께 시작해요…` / `광고 시청 중…` / `🤝 둘 다 준비 완료! 함께 시작해요…` — 양쪽 ready가 되는 순간에만 호스트가 함께 전환(광고제거 구매자 ↔ 일반 유저 혼합도 동기). 45초 무응답·연결 끊김이면 `📡 상대 연결 끊김` + `혼자 다시 도전 (AI 대타)`/`📺 혼자 이어하기 (AI 대타)`/`🏠 로비로` 선택. 상대가 방을 떠나거나 상태 메시지 4.5초 무소식 → **AI 대타**(`setAiSubstitute/isAiSubActive` · 원격 원숭이 kinematic 해제 후 엔진 AI가 실제 점프·이동 · 머리 위 `📡 AI` 칩 · HUD `📡 상대 연결 끊김 · AI 대타 중` · 재연결 즉시 해제). 검수 훅 `__MJ.simOnlineGameForTest / simPeerDisconnect / simPeerReconnect`(실제 네트워크 없음).
- **🤝 2인 협동 = 최종 점수만 ×2배(#27014·#27034)** — `CFG.COOP_SCORE_MULT 1.25 → 1.0`(**맵 난이도·바이옴·구간 해금 속도·바나나 간격이 1인과 완전히 동일**, 중복 곱하기 2.5× 금지) · `CFG.COOP_FINAL_SCORE_MULT 2.0` · `finalScoreForMode(raw, mode)` · `getStats`: `rawScore`(진행 중 1.0×) · `finalScoreMult`(solo 1 / coop 2) · `finalScore`(solo raw / host·guest·practice raw×2). HUD 배지 `2인 최종 2×`(`title="2인 협동 최종점수 2배"`), 게임오버/결과·일일 미션 `score1500`·주간/월간 랭킹 제출·최고 기록 모두 `finalScore` 기준. 2인 협동 게임오버에 `🤝 1,234 × 2 = 2,468점 (협동 보너스)` 산식 한 줄. 기존 `1.25×`/`1.25배` UI 문구 전수 교체(0건).
- **🧛 드라큘라 커플 창백 피부(`시안 A · 포슬린`) + 👒 신사·숙녀 여캐 순백 레이스 드레스(`시안 A`)#26703·#26739·#26756·#26857·#26871·#26894** — `assets/diff/sp_dracula_{m,f}_base.png` · `assets/diff/sp_gentleman_f_base.png`만 교체(마스크·포즈·크기·`y_bot=243`·루비/에메랄드 눈·금장 동일 → 자유 20색 전체에 자동 반영, 차이 키잉 감사 마스크 밖/알파 변경 0). `SP_VFX_PAL.gentleman.f = {a:'#fff8ee', b:'#f5dca4', c:'#7ce8c4'}`(순백 깃털+샴페인 골드+에메랄드 반짝임) · `SP_TRAIL_PAL.gentleman.f = {a:'255,250,242', b:'245,220,164', c:'124,232,196', glow:'255,244,214'}`(순백 실크 → 샴페인 골드 → 에메랄드 끝자락 + 진주빛 광채).
- **📱 모바일 세로 `?sync=1` 자동 줌아웃 끄기(#26587·#26600)** — v52의 `SYNC_MOBILE_ZOOM 0.72` 줌 아웃을 되돌려 **항상 `zoomK === 1.0` 고정**(`SYNC_MOBILE_ZOOM = 1.0` · `updateSyncZoom` no-op · `view.w == baseW`). 390×844 `?sync=1` 진입·진행·이탈 15표본 전부 `zoomK=1, syncK=0, vw=450/baseW=450` (`downloads/mj_v53_sync_mobile_log.txt`).
- **🛡️ 구 캐시 방지(#26904·#26916)** — `game.js` 내부 `DIFF_SRC` 등 `?v=20261224v52` 20곳 → **`?v=20261224v53`** 전수 교체 · `index.html <head>`에 `Cache-Control: no-cache, no-store, must-revalidate` / `Pragma: no-cache` / `Expires: 0` 메타 추가 · `manifest.webmanifest` 아이콘 쿼리 `?v=20261224v53`.
- **변경 파일**: `engine.js`(VERSION `v53` · 바나나/가챠/미션/광고/주간/협동점수/`coopAdBarrier`/`setAiSubstitute`/사다리 해금 순수 함수) · `bridges.js`(신규) · `game.js` · `index.html` · `style.css` · `manifest.webmanifest` · `assets/diff/sp_{dracula_m,dracula_f,gentleman_f}_base.png` · `supabase/v53_weekly_season.sql`(신규) · `README.md`.
- **검증**: QuickJS `downloads/mj_v53/test_engine_v53.py` **62/62** (바나나/황금=1·사다리 20색 순차·가챠 확률 100.0%·천장 없음·중복 300·광고 가챠권 2/일 KST·미션 3종+올클리어·전면광고 첫1판 스킵→3판당→구매자 0회·부활 판당 1회·주간 월요일 00:00 KST 경계·전 시즌 배지·`coopAdBarrier` 5시나리오·AI 대타 호스트/게스트·**2인 협동 최종 ×2(2.5× 아님·tier/biome 경계 solo==coop)**). 구 v52 스위트를 최종 v53 엔진에 돌린 기록 `downloads/mj_v53/test_engine_v52_on_v53.log` **85/86** — 유일한 실패는 `VERSION == 'v52'` 1건. Playwright `downloads/mj_v53/verify_v53.py` **로컬 61/61 · 라이브 61/61** (1280×720 + 390×844 · 콘솔/페이지 에러 0 · `submit_monkey_score`/`submit_monkey_weekly_score` RPC 0 · 구 v52 리소스 0 · 차이 키잉 6테마×남여×5색 감사 0 bad).
  스크린샷 `downloads/mj_v53_lobby(_live).png` · `mj_v53_shop(_live).png` · `mj_v53_fur_ladder(_live).png` · `mj_v53_roulette(_live).png` · `mj_v53_roulette_result(_live).png` · `mj_v53_mission(_live).png` · `mj_v53_rank_podium(_live).png` · `mj_v53_mobile_lobby(_live).png` · `mj_v53_mobile_podium(_live).png` · `mj_v53_gameover_revive(_live).png` · `mj_v53_peer_disconnect_ai(_live).png` · `mj_v53_online_ad_wait(_live).png` · `mj_v53_dracula_pale_live(_live).png`(로비) · `mj_v53_dracula_pale_closeup(_live).png` · `mj_v53_dracula_pale_modal(_live).png` · `mj_v53_dracula_pale_game(_live).png` · `mj_v53_gentleman_white_lobby(_live).png` · `mj_v53_gentleman_white_closeup(_live).png` · `mj_v53_gentleman_white_live(_live).png`(인게임 점프 VFX) · `mj_v53_sync_mobile(_live).png`.
- **Supabase 적용 필요**: 주간 TOP50을 실서버 공유로 쓰려면 `supabase/v53_weekly_season.sql` 실행 필요(미적용이어도 로컬 폴백으로 무에러 동작). 기존 월간 `supabase_leaderboard.sql`은 그대로.

## v52 — 👁️ 스페셜 6테마 시그니처 눈동자 + 20색 무번짐 차이 키잉 · 🔑 투석기 열쇠 버튼(#26350) · ⬆️⬇️ 엇박자 리프트 진폭 2배(#26329) · 💦 둘 다 물 빠짐 = 하트 1개 차감 부활(#26329) · 🔴🔵 스위치 `pool.kind` 버그 수정 · 📱 모바일 동기화 단차 시야 줌 아웃 · ✨ +10% VFX (#26307)
- **👁️ 스페셜 커플 6테마(12캐릭터) 시그니처 눈동자 + 자유 20색 무번짐 차이 키잉 엔진** (`#26079`·`#26166`·`#26218`·`#26234`)
  - 대상: **한복 · 드라큘라(고양이 눈) · 별빛 우주비행사(v4 화이트 셸+별 안테나+은하수 눈+꼬리 밴드) · 루돌프(눈송이 눈) · 신사·숙녀(에메랄드 다이아 눈) · 로열(사파이어 왕관 별빛 눈)** × 남/여 = 12캐릭터.
  - `assets/diff/sp_{hanbok,dracula,astro,rudolph,gentleman,royal}_{m,f}_{base,dmask}.png` 24장(256×256 · 발끝 `y_bot=243` 통일 · 초록 스필 0). `base`=무채색 화이트 털+시그니처 눈동자, `dmask`=차이 키잉 정밀 털 마스크(옷·모자·눈·얼굴·손발·테두리 0%).
  - **무번짐 합성 공식**(`composeDiffCanvas`): `lum=(0.299r+0.587g+0.114b)/255` → `shade=clamp(lum/0.90,0,1.12)` → `k=0.28+0.72*clamp(shade,0,1.08)` → `tinted=col*k`, 하이라이트 `hi=clamp((shade-0.92)/0.20,0,1)*0.35` → `tinted=tinted*(1-hi)+255*hi` → `out=base*(1-m)+tinted*m`. 마스크 밖 픽셀·알파는 base 그대로(번짐 0).
  - **`white` = base.png 그대로**(가장 선명) · `auto` = 기본 갈색(#c87838) · 그 외 20색 전체를 실시간 합성. `(sid, 성별, 색)` 단위 캔버스 캐시(최대 96종)로 60 FPS 유지.
  - 스킨 모달의 `native-mode`('전용 완성 컬러 4종') 잠금 배지를 제거해 스페셜 스킨에서도 **20색 전체 팔레트** 선택 가능. (v44 네이티브 4색 모드는 레거시로 남아 있지만 UI에서는 노출하지 않음.)
  - **`RUDOLPH_NOSE` 재실측**: 새 base의 코 픽셀 중심 → 남 `[0.6191, 0.5254]` · 여 `[0.6191, 0.5215]` (로비 좌우 반전·모달 썸네일·인게임 모두 중앙). 드라큘라 `y=235` 8px 뜨던 문제도 `y_bot=243` 통일로 해소.
- **🔑 투석기 반짝이 열쇠 버튼(#26350)** — 잠금 상태에서는 A가 숟가락에 앉고 B가 빨간 버튼을 밟아도 **절대 발사되지 않는다**(투석기 팔·빨간 버튼은 어두운 회색/꺼짐, 안내 글씨 0).
  - 발사 절벽 앞쪽 상단 공중(`CFG.CAT_KEY_DX 240` · `CAT_KEY_UP 144` · `CAT_KEY_TOUCH 28`)에 **반짝이는 금빛 별 열쇠 버튼**. 풀홀드 점프(정점 144px 상승)로만 닿고 낮은 걸음·짧은 점프(12프레임=53px)로는 못 닿는다(실측: 26프레임 이상 홀드에서 닿음).
  - 어느 한 명(ANY, 솔로·온라인 공통)이 닿으면 `catUnlock` — 금빛 버스트·링·반짝임 → 투석기 점등·빨간 버튼 선명 → A 숟가락 → B 버튼 → 기존 듀얼 아크 발사. 미해금이면 아래 **흑요석 디딤돌 4개 + 불규칙 용암 간헐천 5개 우회로**로 건넌다.
  - 온라인 2P: `cat` 스냅샷 5번째 필드 `unlocked`(1/0) 동기화 → 게스트도 점등·`catUnlock` 이벤트. `resetCatapults`(부활·재시작) 시 잠금으로 되돌아간다.
- **⬆️⬇️ 엇박자 상하 미니 스텝(`elevatorSteps`) 진폭 2배(#26329)** — `CFG.ELEV_AMP_MIN/MAX 156~236px`(v50 78~118px의 2배) · `ELEV_TOP_MIN 96`(최고점 y≥96 클램프로 화면 위로 안 나감) · 리프트 수 5/6/7개 그대로. `verifyTop`(정적 최고점 도달) 검사는 하차 시점 리프트가 내려와 있어도 탑승 가능한 실제 메커니즘에 맞게 제거하고, 최고점 클램프·하단 도달성으로 대체.
  - 검증: Solo 솔버 **5시드 0피격 클리어**(tier 4 ×2 · tier 6 ×1 · tier 8 ×2, tier 8은 동료가 첫 리프트에 있으면 합류하도록 솔버 개선) + **Online 2P 솔버 3시드 클리어**(호스트·게스트 양쪽 체크포인트 1 · 리프트 좌표 스펙 동일).
- **💦 둘 다 물에 빠짐 = 하트 1개 차감 + 직전 안전 발판 부활(#26329)** — 기존 v36 '하트 소모 없는 체크포인트 리셋'을 변경. `applyWaterReset`: `hp > 1`이면 **하트 1.0 차감 + epoch+1 + 체크포인트(`resetPositions`) 부활 + `respawnProtect`(0.8초 무적 깜빡임)** · `hp ≤ 1`이면 **hp 0 · 게임 오버(reason `water`)**. 한 명만 빠진 경우의 물속 매달림·파트너 구출은 그대로. 온라인은 호스트 권위(`waterReset` 이벤트에 `hp` 포함 · `wr`/`ep`/`hp`/`gr` 스냅샷 동기화).
- **🔴🔵 빨강/파랑 스위치(`colorSwitchGate`) 반전 버그 수정(#25759)** — 원인: `elementCueOfSection(type)`이 실제 웅덩이가 아니라 섹션 이름만 검사. 이제 섹션 생성 직후 **그 섹션이 새로 만든 웅덩이 중 가장 오른쪽 `pool.kind`** 로 정답 극성을 결정(`lava→fire` · `water→water`), 웅덩이가 없는 공중 단락은 직전 기억(`lastElement`) 유지.
  - 수정된 구간: 항상 용암 `catapultLavaPit`·`twinPillarGauntlet` · 랜덤/혼합 `mixedHazard`·`gauntlet`·`thinPillarRun`·`skyRaftCombo`·`hazardMicroChain` · `raftCrossing`(용암 뗏목/물 뗏목 실제 종류 반영).
- **📱 모바일 세로 화면 `syncMoveSteps` 시야 줌 아웃** — `W < H` 세로 뷰포트에서 sync 구간 진입 시 `SYNC_MOBILE_ZOOM 0.72` · `SYNC_MOBILE_LEAD_FRAC 0.34` 로 부드럽게 줌 아웃(시야 450→~620px, 출발 발판+다음 발판 동시 노출) → 구간을 벗어나면 기본 시야 복귀. 데스크톱 가로 레이아웃은 줌 1.0 유지.
- **✨ 순수 버스트/파티클 VFX +10%(#26307 · #26329-0)** — `VFX_BOOST=1.10` · `vfxCount(n)=round(n*1.10)`: 점프 먼지(`spawnJumpDust`), 착지/이벤트 충격파(`spawnRing`·`spawnRipple`·`spawnFxRing`), 바나나 팝·황금 피버(`spawnBurst`), 스페셜 착지/점프 버스트(`spawnSpecialBurst`), 협동·구출·부활 반짝임, 피격·콤보·파티클(`spawnParticle`의 크기·수명·초기 속도 ×1.10), 낙석 먼지 방출률, 각 processEvent 파티클 루프(18→20 등). **'줄기'(원숭이를 따라다니는 잔상·이동 트레일·특수 스킨 트레일/오라 파티클·공중 추락 잇기·로프·짚라인·바람 리본·화염 기둥)는 1.0× 무변경.**
- **변경 파일**: `engine.js`(VERSION `v52` · CFG `ELEV_AMP_*`·`ELEV_TOP_MIN`·`CAT_KEY_*` · `poolKindCue`/`sectionCueFromPools`/`lastSectionCue` · `DIFF_COLOR_SKINS`/`isDiffColorSkin`/`diffColorPrefix` · `applyWaterReset` · `catapultFire` 잠금 가드 · `catUnlock`/`cat` 키 · `resetCatapults`·`catapultSnapshot`·`applyCatapultSnapshot`) · `game.js`(차이 키잉 합성 · `RUDOLPH_NOSE` · 스페셜 20색 팔레트 · 모바일 sync 줌 · VFX_BOOST · 투석기 잠금 렌더/drawCatapultKey · catUnlock/waterReset 이벤트) · `assets/diff/*` 24장 · `index.html`·`style.css`(캐시 버스터) · `README.md`.
- **검증**: QuickJS `downloads/mj_v52/test_engine_v52.py` **86/86** · 구 v51 스위트를 최종 v52 엔진에 돌린 기록 `downloads/mj_v52/test_engine_v51_on_v52_after.log` **59/67** — 실패 8건은 전부 v52 의도 변경분(버전 문자열 1 · elev 진폭 78~118 구 기대값/구 도달·최고점 검사/구 솔버 4 · 스캔 elev ampOk 3), 나머지(v51 동기화 단차·상대 속도·쌍둥이·투석기 구조·색 게이트 등)는 전부 PASS. v47 투석기 회귀+우회로 `downloads/mj_v52/test_engine_v47_on_v52.py` **33/33**(발사 회귀는 해금 상태, 우회로 솔버는 잠금 상태). Playwright `downloads/mj_v52/verify_v52.py` **로컬 29/29 · 라이브 29/29**(1440×810 + 390×844 · 콘솔·페이지 에러 0 · `submit_monkey_score` RPC 0 · 구 v51 리소스 0).
  스크린샷 `downloads/mj_v52_special_modal(_live).png` · `mj_v52_special_20colors_audit(_live).png` · `mj_v52_rudolph_nose(_live).png` · `mj_v52_ingame_astro_couple(_live).png` · `mj_v52_sync_mobile_view(_live).png` · `mj_v52_catapult_locked_key(_live).png` · `mj_v52_catapult_unlocked(_live).png` · `mj_v52_catapult_flown(_live).png` · `mj_v52_elev_lifts(_live).png` · `mj_v52_water_revive(_live).png` · `mj_v52_color_red(_live).png`.

## v51 — 🔗 동기화 이동 단차 대개편 (교대 `_ - _ -` 단차 · 상대 속도 점프 · 2단계 3/6발판 · 넓은 간격)
- **중간 발판 제거 · 넓은 간격(#25694)** — 사용자: "중간 발판이 없는 간격이 더 좋은거같아".
  - v50의 촘촘한 3~4발판(간격 74~94px) → **시원하게 띄운 넓은 간격**: tier 3~4 `UP 269 / DOWN 276px` · tier 5~6 `301 / 294px` · tier 7~8 `310 / 295px` (v50의 약 3~4배).
  - 등급별 스윕 `dx 150~175 / 205~235 / 255~290px`·주기 `3.7~4.1 / 3.3~3.7 / 2.9~3.3s` 그대로 · `dy = 0` 순수 좌우 · 세트의 모든 발판이 같은 `move {dx, dy:0, period, phase}` 공유.
  - 간격은 **오른쪽 극점(f=1, 발판이 멈춰서 왼쪽으로 돌아서는 순간)의 풀홀드 점프가 그대로 안착**하도록 실측 보정했다(고무줄 ROPE_REST 230·ROPE_MAX 380 탄성 포함, `CFG.SYNC_GAP_UP/DOWN[band]`). `syncWideGap(tier, dyStep)`.
- **상대 속도 체험(#25707)** — 사용자: "발판이 오른쪽으로 진행할때 점프를 뛰면 점프가 짧겠지? 오히려 왼쪽방향으로 진행할때 점프하면 여유롭고 멈출시점에 쭉 뛰어서 안착할 거리정도 되야한다".
  - `startJump`에서 **`syncStep` 발판은 이동 속도를 싣지 않는다**(다른 무빙 발판은 v50처럼 50% 계승 유지) — 순수 월드 속도 460px/s로 이륙.
  - 출발 위상(φ, 주기 비율) → 풀홀드 착지 실측: **오른쪽 이동(φ 0.1·0.2·0.3) → 전부 짧아 물/매달림(miss)** · **오른쪽 극점 정지(φ 0.5) → 깔끔 착지** · **왼쪽 이동(φ 0.6·0.7) → 여유 착지**. (왼쪽 극점 φ 0은 곧 오른쪽으로 출발하므로 miss — 오른쪽 이동과 같은 거동.)
  - 예시(tier 3, seed 424242, UP): `φ 0.0~0.4 x · 0.5 T+5 · 0.6 T+21 · 0.7 T+29 · 0.8 T-5 · 0.9 x`.
- **엄격한 교대 단차 `_ - _ - _ -`(#25733)** — 사용자: "`_ - _ - _ - _` 이런식으로 가야 위로갈때는 타이트하고 아래는 더 여유롭고".
  - 오프셋 `[0, -H, 0, -H, 0, -H]` (H=48, `CFG.SYNC_STEP_H`).
  - **UP(`_ → -`, dy=-48) 타이트**: 위상 창 6~7/20 · 정지 순간 착지 여유 17~28px · 오른쪽 이동 시 전부 miss.
  - **DOWN(`- → _`, dy=+48) 여유**: 위상 창 8~9/20 · 정지 순간 착지 여유 42~47px (체공이 길고 아래로 내려앉아 여유).
- **2단계 학습→완성(#25745)** — 사용자: "이 난이도 이전단계에서는 짧은 발판으로 학습되게 하면 좋을 것 같아 응용!".
  - **tier < 5 (3,200~6,999 · `?sync=1`, 3,100)**: `_ - _` **3발판** — 타이트 UP 1번 + 여유 DOWN 1번을 한 입에 익히는 학습 구간.
  - **tier ≥ 5 (7,000+ · `?sync=1&start=10000` 6,000/10,000/13,000)**: `_ - _ - _ -` **6발판** 완성 구간 (`CFG.SYNC_COUNT_INTRO 3` · `CFG.SYNC_COUNT_MASTERY 6`).
  - 안전한 물웅덩이(사망 없음)는 prev 오른쪽 끝 ~ far 착지 절벽 왼쪽 끝 전체 · 극점 f=0·0.5·1에서 절벽/서로 겹침 0 · 마지막 발판 f=1 → 휴식 절벽 정적 도달(`canReachRect`) · 발판 중심 바나나 · 안내 문구 0.
- **변경 파일**: `engine.js`(VERSION `v51`, CFG `SYNC_STEP_H 48`·`SYNC_COUNT_INTRO 3`·`SYNC_COUNT_MASTERY 6`·`SYNC_TAU_UP/DOWN`·`SYNC_GAP_UP [269,301,310]`·`SYNC_GAP_DOWN [276,294,295]`, `syncStepOffsets`·`syncWideGap`·`buildSyncMoveSteps`, `startJump` syncStep 무계승) · `game.js`(로비 안내 문구 · 캐시 `?v=20261224v52`) · `index.html`·`style.css`·`manifest.webmanifest`(캐시 버스터) · `README.md`.
- **검증**: QuickJS `downloads/mj_v51/test_engine_v51.py` **67/67** — CFG·학습 커브·`?sync=1`(3발판 `_ - _`)/`?sync=1&start=10000`(6발판 `_ - _ - _ -`) 데모 · sync 구조 tier 3~8 × 5시드 solo + host/guest(3/6발판·교대 단차·넓은 간격·겹침 0·정적 도달) · sync 솔버 tier 3 5시드 + tier 6·8 3시드 + Online 2P 2시드(0사고) · **출발 위상 → 착지 표**(UP/DOWN × tier 3·5·8 × 2시드: 오른쪽 이동 miss · 정지/왼쪽 이동 착지 · DOWN 창>UP 창 · 정지 여유 DOWN>UP) · v50 쌍둥이 기둥·낙석 밴드·불덩이·elevatorSteps 회귀 전부 유지 · v49~v45 회귀·도달성 스캔(10,000·13,000·host, 싱크 구조 검사도 3/6발판·교대·간격으로 갱신).
  Playwright `downloads/mj_v51/verify_v51.py` **로컬 37/37 · 라이브 37/37**(1440×810 + 390×844, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0, 구 v50 리소스 문자열 0).
  스크린샷 `downloads/mj_v51_sync_tutorial_frameA(_live).png` · `mj_v51_sync_tutorial_frameB(_live).png` · `mj_v51_sync_mastery_frameA(_live).png` · `mj_v51_sync_mastery_frameB(_live).png` · `mj_v51_sync_tutorial_mobile(_live).png` · `mj_v51_sync_mastery_mobile(_live).png` (+ v50 회귀 `mj_v51_*`).

## v50 — 🎯 정밀 패치 묶음 (쌍둥이 기둥 낙석 트리거 0.86w · 193px 화염 기둥 불덩이 · tier별 와이드 좌우 동기화 단차 · 엇박자 리프트 5~7개)
- **🌋 쌍둥이 기둥 오른쪽 낙석 트리거 축소(#25553)** — 사용자: "오른쪽돌은 이정도 와줘야 흔들려야해 지금은 범위가 너무 넓어".
  - `TWIN_ROCK_TRIG_FRAC` **0.55 → 0.86** (`x ≥ leftPillar.x + w×0.86` ~ 기둥 오른쪽 끝 + 14px). 왼쪽 기둥 안쪽 0~84%에 서 있으면 낙석은 `idle`, 오른쪽 끄트머리(86%·90%·100%·끝+13px 오버행)에 와야 그 스텝에 `wobble`.
  - 왼쪽 기둥 낙석(jump 이륙) 트리거(#25505) · 무빙 발판 · 1인 기준은 그대로.
- **🌋 중앙 불덩이 대폭 높아짐 + 화염 기둥 판정(#25568)** — 사용자: "왼쪽 돌 있는 불은 높이가 너무 낮아 그냥 점프해도 닿겠다..".
  - `TWIN_GEY_VY 540 → 820` · `TWIN_GEY_GRAV 780 → 1080` · 주기 `1.75~2.05 → 2.00~2.25s` · 전조 `0.40s` 유지 → **정점 311px(용암 기준) = 기둥 윗면 위 193px**(v49 69px의 2.8배) · 체공 1.52s(v49 1.38s) · 기둥 아래 dip 0.40~0.65s.
  - **`twinColumn` 화염 기둥 판정**: 쌍둥이 기둥 중앙 간헐천만(`twinColumn`) 코어(FIRE_RADIUS 17) 아래 **용암 표면까지 이어지는 화염 기둥 반지름 12px**(`TWIN_GEY_COL_R`)도 판정 — 정점에서도 넘거나(over) 아래로 지나갈(under) 수 없다. 일반 간헐천·v47 투석기 간헐천은 그대로(단일 코어 17px).
  - 렌더(`game.js drawFireColumn`): 용암 표면 분출 물결에서 불덩이 코어까지 이어지는 주황→노랑→흰 심지 불기둥(판정 폭과 같은 반폭 ≈10~12px · 미세 흔들림·불티) — 보이는 불기둥 = 판정.
  - 기둥 가장자리(오버행 13px 포함)에 서 있으면 여전히 피격 0(간격 반 ≥55px − 반폭 14px = 41px > 12px). **블라인드 타이밍 120개 스윕 피격 67/120(55.8%)** (v49 48/120=40.0%) · 정점 타이밍 건너기 전부 피격 · dip(귀환 직후 idle+warn) 건너기 전부 0피격·R 착지.
  - **왼쪽 기둥 낙석 예고 보정**: `TWIN_ROCK_WOBBLE_L 1.95~2.15s → 3.0~3.3s` (오른쪽 0.9~1.05s 유지) — 화염 기둥으로 좁아진 dip 창에서 두 원숭이가 두 번의 L→R 도약 창을 기다릴 시간 확보(seed 20000 포함 왼쪽 낙석 시드 0피격 통과).
- **🔗 동기화 이동 단차 — tier별 대형 좌우 스윕(#25582 · #25597)** — 사용자: "동기화 단차는 움직이는 범위가 넓어야 재밌어 지금의 10배는 움직이는 범위 넓혀봐 / 난이도 올라갈때마다 넓어지려나" · "지금 사선으로 움직이는데 좌우로 움직이면 좋을것 같아".
  - **`dy = 0` — 순수 좌우(수평) 동기화 스윕**(사선 제거) · 단차(발판 높이 offs)는 그대로 · 세트 전 발판이 같은 `move {dx, dy 0, period, phase}` 공유.
  - **tier별 스윕**: intro(tier 3~4) `dx 150~175px · 주기 3.7~4.1s`(v49 46~60px의 약 3.2배) / mid(tier 5~6) `dx 205~235px · 3.3~3.7s`(약 4.5배) / high(tier 7~8) `dx 255~290px · 2.9~3.3s`(약 5.5배). `MJ.syncSweepForTier(tier)`.
  - 발판 겹침 0(전 극점 f=0·0.5·1) — 같은 세트는 함께 움직여 상대 간격 고정, `syncPlatOverlap` 으로 다른 발판 스윕과만 검사 · 물웅덩이는 prev 오른쪽 끝~far 왼쪽 끝 전체(폭 670~950px) · far 절벽은 마지막 발판 f=1 극점 + 64~88px.
  - `?sync=1`(별칭 `?start=sync`) 3,100점(tier 3) 테스트 세션 그대로.
- **⬆️⬇️ 엇박자 상하 미니 스텝(`elevatorSteps`) 대폭 연장(#25607)** — 사용자: "그 구간이 엄청나게 짧은거거든".
  - 리프트 수 `3(+1@tier8)` → **5개(tier 4~6) · 6개(tier 7) · 7개(tier 8)** · 상하 진폭 `56~80px → 78~118px` · `dx 0`(세로만) · 리프트마다 다른 주기·위상(엇박자) 유지.
  - **테스트 링크 `?elev=1`(별칭 `?start=elev`)** — 6,200점(해금점) 테스트 세션(랭킹·최고기록 차단·자동 1인 시작) · 첫 단락이 엇박자 상하 미니 스텝.
- **변경 파일**: `engine.js`(VERSION `v50`, CFG `TWIN_ROCK_TRIG_FRAC 0.86` · `TWIN_GEY_VY 820` · `TWIN_GEY_GRAV 1080` · `TWIN_GEY_P 2.00~2.25` · `TWIN_GEY_COL_R 12` · `TWIN_ROCK_WOBBLE_L 3.0~3.3` · `SYNC_DX_*`/`SYNC_PERIOD_*`·`SYNC_DY 0`, `syncSweepForTier`·`syncPlatOverlap`·`buildSyncMoveSteps`, `buildElevatorSteps` 5~7개·78~118px, `twinColumn` 화염 기둥 판정, `elevDemo`·`elevSeq`) · `game.js`(`drawFireColumn` · `?elev=1`/`?start=elev` 부트 · 캐시 `?v=20261224v50`) · `index.html`(캐시 버스터) · `README.md`.
- **검증**: QuickJS `downloads/mj_v50/test_engine_v50.py` **64/64**(CFG·학습 커브·`?sync=1`/`?twin=1`/`?elev=1` 데모 · sync 구조 tier 3~8 × 5시드 solo + host/guest(겹침 0·도달성·tier 단조) · sync 솔버 tier 3 5시드 + tier 6·8 3시드 + Online 2P 2시드 · 쌍둥이 구조 5시드 + host/guest · 낙석 edge 밴드 0.55/0.70/0.80 idle → 0.86/0.90/1.00/오버행 wobble + 경계 x0±1 · jump 트리거 유지 · twin 솔버 Solo 5시드 + L 낙석 2시드 + Online 2P 2시드 · 불덩이 정점 건너기 전부 피격 · dip 건너기 0피격 · 120블라인드 스윕 67/120 · 기둥 가장자리 0피격 · elevator 구조 tier 4~8 × 3시드(5/5/5/6/7개 · 78~118px) · elevator 솔버 3시드 · v49~v45 회귀·도달성 스캔 10,000·13,000·host) · Playwright `downloads/mj_v50/verify_v50.py` **로컬 32/32 · 라이브 32/32**(1440×810 + 390×844, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0, 구 v49 리소스 문자열 0) · v49 회귀 테스트 `test_engine_v49_regression.py`는 의도된 v50 파라미터 변경분(VERSION·CFG·0.55→0.86·불덩이·sync 스윕·L wobble·v49 솔버/스캔 하드코딩) 만 실패(30/48) 확인. 스크린샷 `downloads/mj_v50_edge_80_idle(_live).png` · `mj_v50_edge_90_wobble(_live).png` · `mj_v50_twin_fire_peak(_live).png` · `mj_v50_twin_wide(_live).png` · `mj_v50_sync_wide_frameA(_live).png` · `mj_v50_sync_wide_frameB(_live).png` · `mj_v50_elevator(_live).png` · `mj_v50_sync_wide_mobile(_live).png`.

## v49 — 🔗 동기화 이동 단차 · 🌋 쌍둥이 기둥 정밀 튜닝(절반 무빙 · 빠른 불덩이 · 한 사람 낙석 트리거)
- **동기화 이동 단차(`syncMoveSteps`)** — 사용자 요청(#25397 1번): "조그만 발판이 상하 좌우로 같은방향으로 움직이고 단차가 있는 발판을 밟고 나아가는 구간도 있으면 좋겠어".
  - **작고 콤팩트한 발판 3~4개**(폭 56~70px · `style:'syncStep'` 전용 민트·청록 유리 렌더 · tier>=6은 4개)가 계단/파도 모양 **단차**(예: `0 → -46 → -96`, `0 → -42 → +18 → -38`)를 이룬다.
  - **모든 발판이 똑같은 하나의 `move {dx, dy, period, phase}`를 공유** — 한 몸처럼 같은 방향(오른쪽+위 ↔ 왼쪽+아래)으로 같이 미끄러졌다 돌아온다(엇박자 `elevatorSteps`와 반대 · dx 46~60 · dy -42~-30 · 주기 3.3~3.9초). 상대 거리가 항상 일정해 단차 점프는 어떤 위상에서도 동일하게 가능하고, 앞 휴식 절벽→첫 발판(양 극점 모두)·마지막 발판(오른쪽 위 극점)→휴식 절벽은 `canReachRect`로 검증한다.
  - **안전한 물웅덩이**(사망 없음) 아래 → **착지 휴식 절벽(체크포인트 288px)** · 안내 문구 0.
  - **학습 커브**: `3,200점`(2,000~3,499 밴드 · `windZone`(2,400) 다음 · `seesawBridge`(3,500) 앞)에서 열리고 `10,000+` 풀믹스에도 등장.
  - **온라인 2P**: `world.time` 결정론이라 호스트·게스트가 100% 같은 위상으로 움직인다.
  - **테스트**: `?sync=1` (별칭 `?start=sync`) — 3,100점 테스트 세션 · 첫 단락이 동기화 이동 단차(랭킹·최고기록·바나나 누적 차단, 자동 1인 시작).
- **쌍둥이 기둥 용암 협곡(`twinPillarGauntlet`) 정밀 튜닝** — 사용자 요청(#25478 · #25491 · #25505):
  - **접근/탈출 무빙 발판 절반 폭**: `96~104px → 48~56px`, **좌우로 길게 왕복**: `dx 46~62 → 96~128px`(상하 흔들림 0 · 주기 3.4~4.3초). 자기 폭의 약 2배를 가로질러 기둥과 절벽 사이를 오간다.
  - **기둥 사이 불덩이 간헐천 대폭 빨라짐**: 주기 `2.75~3.2s → 1.75~2.05s`(일반 간헐천 3.1~4.1s보다 약 40% 짧다) · 전조 `0.55s → 0.40s` · 상승 속도 `520 → 540px/s`(중력 780 · 체공 약 1.38초 · 정점 187px = 기둥 윗면 위 약 69px). 두 기둥 위(가장자리 포함)에 서 있으면 여전히 절대 맞지 않고, 기둥 사이를 건너뛸 때만 타이밍이 필요하다(대기 0~160프레임 스캔 41회 중 18회 피격 · 23회 안전 착지).
  - **낙석 — 한 사람 기준(두 명 다 오기를 기다리지 않음) · 기둥 높이별 트리거 분리**:
    - **오른쪽(`>>`) 기둥 위 낙석**: 어느 한 원숭이가 **왼쪽(`<<`) 기둥의 오른쪽 끄트머리**(`x ≥ leftPillar.x + w×0.55` ~ 기둥 오른쪽 끝 + 14px)에 올라서는 바로 그 스텝에 흔들림 시작(0.9~1.05초 예고). 왼쪽 절반·접근 발판에서는 발동하지 않는다.
    - **왼쪽(`<<`) 기둥 위 낙석**: 어느 한 원숭이가 **왼쪽 접근 무빙 발판에서 점프해 이륙하는 바로 그 스텝**에 흔들림 시작(예고 1.95~2.15초 — 두 원숭이가 교대로 건널 시간). 빈 무빙 발판이 왼쪽 기둥 앞을 오가거나 원숭이가 그 위에 가만히 서 있어도 절대 발동하지 않는다.
    - 한 구간에 낙석은 항상 **1개**(`?twin=1` 첫 체험은 오른쪽 기둥 고정 · 일반 시드는 왼쪽/오른쪽 무작위 · 두 낙석을 동시에 두면 새 한 사람 트리거와 겹쳐 통과 불가에 가깝다).
    - 온라인 2P: 호스트 권위 `rk` 스냅샷으로 양쪽이 같은 흔들림·낙하를 본다(게스트의 `standingPlat` 동기화 추가).
  - **테스트**: `?twin=1`(별칭 `?start=twin`) 그대로 · `?twin=1&rock=L|R`로 낙석 기둥 강제(기본 R · 점프/끝단 트리거 검수용).
- **변경 파일**: `engine.js`(VERSION `v49`, CFG `SYNC_*` · TWIN_* 튜닝, `SYNC_SECTIONS`·`isSyncSection`·`buildSyncMoveSteps`·`syncStepOffsets`, 학습 커브 3,200·가중치, `syncDemo`·`syncSeq`, `twinRockSide`, 낙석 트리거 `twinTrigMode 'jump'|'edge'` · 점프 이륙 감지 스냅샷, `maybeAddAmbientFloaters` 제외) · `game.js`(`drawSyncStep` 렌더 · `?sync=1`/`?start=sync` 부트 · `?rock=L|R` · 온라인 `sp`(standingPlat) 동기화 · 캐시 `?v=20261224v49`) · `index.html`(캐시 버스터) · `README.md`.
- **검증**: QuickJS `downloads/mj_v49/test_engine_v49.py` 48/48(sync 구조 5시드 solo + 3시드 host/guest + tier 6 4발판 · sync Solo 솔버 5시드(+4발판 1시드) · Online 2P 2시드 · twin 구조 5시드 solo + 3시드 host/guest + 일반 10,000+ L/R 시드 · 낙석 트리거 edge/jump 정밀 프로브 7종 · twin Solo 솔버 5시드 + 왼쪽 낙석 시드 2개 · Online 2P 2시드 · 공정성 프로브 · v48·v47·v46·v45 회귀 · 도달성/바나나/구조 스캔 10,000·13,000·host) · Playwright `downloads/mj_v49/verify_v49.py` 29/29(로컬/라이브 390×844+1440×810, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0). 스크린샷 `downloads/mj_v49_sync_frameA(_live).png` · `mj_v49_sync_frameB(_live).png` · `mj_v49_sync_mobile(_live).png` · `mj_v49_twin_half_wide(_live).png` · `mj_v49_twin_trigger_idle(_live).png` · `mj_v49_twin_trigger_wobble(_live).png` · `mj_v49_twin_jump_idle(_live).png` · `mj_v49_twin_jump_wobble(_live).png`.

## v48 — 🌋 쌍둥이 기둥 용암 협곡 (무빙 접근/탈출 · 기둥 사이 불덩이 · 기둥 위 낙석)
- **쌍둥이 기둥 용암 협곡(`twinPillarGauntlet`)** — 사용자 요청(#25397): "좁은 기둥 둘 사이로 용암이 있고 기둥 전 후로 움직이는 발판들이 나와 그럼 용암에서는 불이 튀어오르고, 좌측이나 우측 기둥위에는 돌이 떨어질 예정이야". v48에는 이 구간만 넣는다(동시 이동 발판 `syncMoveSteps`는 다음 차례).
  - **왼쪽 휴식 발판 → 접근 무빙 발판 1~2개**(`kind:'log'` · 매끄러운 왕복 3.2~4.1초: 수평/대각/상승) → **왼쪽 좁은 흑요석 기둥**(폭 76~94px · `style:'twinPillar'` 전용 렌더) → **기둥 사이 용암 틈 110~132px(≥100)** → **오른쪽 좁은 기둥**(76~94px · 높낮이 ±18~30px 살짝 차이, 점프 도달 검증) → **탈출 무빙 발판 1~2개** → **착지 휴식 절벽(체크포인트 288px)**.
  - **연속 용암 구덩이**: 앞 휴식 절벽 오른쪽 끝부터 착지 절벽 왼쪽 끝까지 하나로 이어지는 용암(접근·탈출 무빙 발판 아래까지 포함, 표면 = 기둥 윗면 + 118px).
  - **불덩이 간헐천 1개**: 두 기둥 사이 정중앙에서 수직 분사(주기 2.75~3.2초 · 전조 0.55초 · 정점 약 173px로 기둥 윗면 위까지). 간격이 ≥100px라 기둥 위(가장자리 과행 포함)에 서 있으면 절대 맞지 않고, 기둥 사이를 건너뛸 때만 타이밍이 필요하다.
  - **낙석**: 왼쪽 또는 오른쪽 기둥 위(시드 선택 · 첫 체험은 1개 · 10,000점+ tier>=6은 양쪽에 2개일 수 있음). 기둥 윗면 위 205~230px · 낙석 흔들림 예고 0.9~1.05초(파편·그림자) → 낙하 → 기둥 윗면에 부서짐 → 2.8~3.6초 뒤 재생성. 휴식(체크포인트) 발판 위에는 절대 배치하지 않는다.
  - **안내 문구 0**: 용암 기포·불빛 전조·흔들리는 낙석 파편만으로 읽힌다.
  - **학습 커브**: `7,200점`(5,500~7,499 밴드 · `coopWaterRescue`(7,200) 다음 순서)에서 열리고, `10,000+` 풀믹스에서도 등장(노을 화산 ×1.40 · 달빛 유적 ×1.30).
  - **온라인 2P**: 모든 요소가 결정론적(`world.time` 기반 무빙 발판·간헐천 · 호스트 권위 `rk` 낙석 스냅샷)이라 호스트·게스트가 같은 발판·불덩이·낙석을 본다.
  - **테스트**: `?twin=1` (별칭 `?start=twin`) — 6,900점 테스트 세션 · 노을 화산 바이옴 · 첫 단락이 쌍둥이 기둥 용암 협곡(랭킹·최고기록·바나나 누적 차단, 자동 1인 시작).
- **변경 파일**: `engine.js`(VERSION `v48`, CFG TWIN_* 상수, `TWIN_SECTIONS`·`isTwinSection`·`buildTwinPillarGauntlet`·`twinAddMover`, 학습 커브 7,200·가중치, `twinDemo`·`twinSeq`, `maybeAddAmbientFloaters` 제외) · `game.js`(`drawTwinPillar` 흑요석 기둥 렌더 · `?twin=1`/`?start=twin` 부트 · 캐시 `?v=20261224v48`) · `index.html`(캐시 버스터) · `README.md`.
- **검증**: QuickJS `downloads/mj_v48/test_engine_v48.py` 32/32(구조 5시드 solo + 3시드 host/guest · Solo 트래버스 솔버 5시드 풀클리어 0피격 · Online 2P 2시드 풀클리어·동기화 · 기둥 위 정지 피격 0 · 낙석 피격/회피·용암 피격 · 불덩이 타이밍 위험도 · v47·v46·v45 회귀·도달성 스캔) · Playwright `downloads/mj_v48/verify_v48.py` 19/19(로컬/라이브 390×844+1440×810, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0). 스크린샷 `downloads/mj_v48_twin_overview(_live).png` · `mj_v48_twin_action(_live).png` · `mj_v48_twin_mobile(_live).png`.

## v47 — 🌋 투석기 협동 발사(줄 반동 동반 비행) + 불규칙 용암 우회로 · 빨간 불꽃 아이콘 선명화
- **투석기 용암 협곡(`catapultLavaPit`)** — 학습 커브 `5,500~7,499` 밴드의 `6,080`(beatPlatform → zigzagClimb → coopBungeeDrop 다음 · elevatorSteps 앞)에서 열리고, 10,000+ 풀믹스에서도 등장(화산 바이옴 가중 ×1.40).
  - 앞 휴식 발판 오른쪽에 바로 이어 붙는 왼쪽 절벽(336px) 위에 나무 A자 틀 투석기(비틀림 축 밧줄 드럼 · 채찍처럼 휘둘리는 나무 팔 · 나무 숟가락 그릇)와 빨간 발사 버튼 패드(78px). 안내 문구·화살표·✕ 없음 — **은은한 금빛 반짝거림만**: ① 숟가락이 비었을 때 숟가락 위 금빛 글린트 ② 원숭이가 숟가락에 앉으면(loaded) 빨간 패드가 따뜻하게 점등 + 금빛 잔별이 피어오름 + 패드→숟가락 금빛 점선.
  - **줄 반동 듀얼 발사**: A가 숟가락에 착석 → B가 빨간 버튼 패드에 내려서면 **THWACK!**(팔이 왼쪽 아래 → 오른쪽 위로 채찍처럼 · 카메라 셰이크 13 · 나무 먼지 + 금빛 고리 + 발사음) → **A가 먼저** 절벽 위 356px 초대형 포물선 아크로 용암 구덩이를 넘어 착지 절벽으로 날아간다(공중제비 + 금빛 궤적). 비행 0.37s쯤(0.36~0.46s · 거리 ≥420px) 줄이 팽팽해지면 **TWANG 고리 플래시 + 스냅** → **버튼 위의 B가 공중으로 휙 끌려 올라가 A 바로 뒤를 따라** 같은 착지 절벽에 나란히 착지. 발사 한 번으로 두 원숭이 모두 클리어(2차 발사·수동 스윙 없음).
  - **하드코어 우회로(건너뛰기용)**: 절벽 윗면보다 44px 아래에 좁은 흑요석 디딤돌 4개(폭 62~78px · 간격 92~122px 불규칙) + 간격마다 촘촘한 용암 불기둥 간헐천 5개(주기 2.55~3.35s 불규칙 · 위상 불규칙 · 경고 0.55s · 불기둥 정점은 디딤돌 가장자리에서도 안전한 거리). 아래로는 꿰뚫는 용암 구덩이(개별 700~850px급· 온라인 2P +16px). 투석기를 못 타고 절벽에서 그냥 뛰어내려도(홀드 풀) 이 우회로로 떨어져 타이밍만 잘 맞추면 건널 수 있다 — 가두지 않는다(파트너가 버리면 라이더 자동 해제 · 숟가락에서 직접 점프 탈출 가능). 용암에 빠지면 기존처럼 하트 −1 체크포인트 부활.
  - **온라인 2P**: 스냅샷 `cat: [[catId, 0 idle|1 loaded|2 firing|3 yanked|4 done, timer, riderIdx], …]` 호스트 권위 동기화 — 양쪽이 같은 팔 휘두름·착석·줄 반동 발사를 본다.
  - **투석기 비행 안전 통과**: `coopGrace`/`catFly` 비행 중에는 간헐천 불덩이에 맞지 않는다(하단 우회로의 불기둥은 그대로 위험).
  - 테스트: `?catapult=1` (별칭 `?start=catapult`) — 6,200점 테스트 세션 · 노을 화산 바이옴 · 첫 단락이 투석기 용암 협곡(랭킹·최고기록 차단).
- **빨간 원소 아이콘 선명화**: 선택 스위치 빨강 패드·다리 위 흰 무늬를 물방울과 즉시 구분되는 **불꼬리 실루엣(둥근 밑둥 + 길게 기우는 큰 끝 + 작은 옆 불꽃)**으로 다듬었다(색·물리·판정 불변).
- **검증**: QuickJS `downloads/mj_v47/test_engine_v47.py` 33/33 · Playwright `downloads/mj_v47/verify_v47.py` 43/43(로컬/라이브 390×844+1440×810, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0) · v46 회귀(첫 가시몹 튜토리얼 · 2,000+ 학습 커브 · colorSwitchGate · v45 협동 · 네이티브 20장) 유지. 스크린샷 `downloads/mj_v47_catapult_ready(_live).png` · `mj_v47_catapult_dual_air(_live).png` · `mj_v47_catapult_fallback(_live).png` · `mj_v47_color_flame_icon(_live).png`.


## v46 — 첫 가시몹 튜토리얼 · 2,000점부터 점진 학습 커브 · 🔴🔵 빨강/파랑 선택 스위치
- **첫 가시몹(groundPatrol) 튜토리얼**: 이번 판의 첫 `patrolPillars`(초반부 프리픽스 포함) 는 연속 두 기둥이 아니라 **넓은 기둥 1개(304~348px) + 느린 가시몹 1마리(≈32.8px/s · 좌우 여백 64px)** 로만 등장하고 바로 휴식 발판으로 이어진다. 이후 `patrolPillars` 는 다시 다중 기둥(`nWide = 2+…`).
- **점진 학습 커브(실제 점수 기준 · 2인 1.25× 포함)**: 9,000점(Lv.6)에 몰아서 열던 기믹·마이크로·협동·콤보를 2,000점부터 하나씩 열고, 열린 직후엔 가중치를 낮게 시작해 서서히 올린다(10,000점 이상은 v45 Lv.6~8 가중치 그대로).
  - `0~1,999`: 기본 도약·버섯·크럼블·뗏목 + 첫 가시몹 튜토리얼 (특수 구간 0)
  - `2,000~3,499`: `zipline`(2,000) → `windZone`(2,400)
  - `3,500~5,499`: `seesawBridge`(3,500) → `pendulumSwing`(3,900) → `colorSwitchGate`(4,500)
  - `5,500~7,499`: `beatPlatform`(5,500) → `zigzagClimb`(5,700) → `coopBungeeDrop`(5,950) → `elevatorSteps`(6,200) → `coopAnchorSling`(6,450) → `rollerMicroLaunch`(6,700) → `coopSeesawPuzzle`(6,950) → `coopWaterRescue`(7,200)
  - `7,500~9,999`: `seesawBeatCombo`(7,500) · `windZipCombo`(7,800) · `pendulumSeesawCombo`(8,100) · `skyDropShaft`(8,200) · `hazardMicroChain`(8,700)
  - `10,000+`: 모든 기믹 5 · micro 5종 · 협동 4종 · 콤보 3종 · `colorSwitchGate` 풀믹스
  - `?start=2000` · `?start=4000` · `?start=6000` 테스트 시작은 새 밴드의 종류부터 하나씩 배치된다(랭킹·최고기록 차단).
- **🔴🔵 빨강/파랑 선택 스위치(`colorSwitchGate`)** — 단일 선택문(안내 문구 0):
  - 진입 발판(420px) 위 왼쪽 빨강 패드(불꽃 무늬) · 오른쪽 파랑 패드(물방울 무늬). **마지막으로 밟은 패드가 계속 켜진다(래치)** — 내려와 걷어도 유지.
  - 정답 색 = 최근에 지나온 원소 단서(`lavaCrossing`·`fireGeyser` → 빨강 / `waterPool`·`swimmerCrossing`·`raftCrossing`·`coopWaterRescue` → 파랑, 공중·중립은 덮어쓰지 않음). 직전 구간이 같은 원소가 아니면 접근 틈 아래에 정답 원소 미니 웅덩이(불=용암 · 물=물)를 깐다.
  - 정답 색이 켜지면 정답 다리 발판 3개가 빛나 휴식 발판까지 건널 수 있고, 오답 색이 켜지면 오답 발판(첫 발판은 진입보다 46px 아래 · 다음 두 발판은 최대 점프 상승 186px보다 높은 280px 위)만 보이며 휴식까지 간극이 정상 최대 도달+75px 이상이라 절대 못 건넌다. 고르기 전(null)엔 다리가 없다. 다리 아래는 안전 물웅덩이(무사망).
  - 온라인 2P: 스냅샷 `cs: [[gateId, 0|1|2], …]` 로 호스트 권위 동기화(게스트도 같은 패드 점등·고체/유령 다리).
  - 테스트: `?color=1`(용암 → 빨강) · `?color=blue`(물 → 파랑) · `?start=color` — 4,600점 테스트 세션 자동 시작(랭킹 차단).
- **검증**: QuickJS `downloads/mj_v46/test_engine_v46.py` 68/68 · Playwright `downloads/mj_v46/verify_v46.py` 34/34(로컬/라이브 390×844+1440×810, 콘솔·페이지 에러 0, `submit_monkey_score` RPC 0) · v45 회귀(협동 스킵 불가·네이티브 스킨) 유지. 스크린샷 `downloads/mj_v46_first_patrol(_live).png` · `mj_v46_color_red_wrong(_live).png` · `mj_v46_color_red_right(_live).png` · `mj_v46_color_blue_right(_live).png` · `mj_v46_start_2000(_live).png` · `mj_v46_start_4000(_live).png`.


## 게임 규칙 (v43)

### 🆕 v43 변경점 — 협동·구출 전용 구간 4종 + 사운드 패널 뮤트 아이콘 시인성 수정
- **사용자 요청(원문)**: "혹시 다른 구간있을까? 예를들어 한명이 떨어져서 구출하면서 가야만 갈수있는 구간을 만드는거야" · "너무 타이트 하지 않았으면 좋겠어 1인모드는 모르겠는데 2인모드는 네트워크 문제로 모션이 느리게보이는 경우들이 있거든?" · "다넣어봐"
- **공통 원칙**: 4종 모두 **`tier >= 6`(Lv.6~8, 10,000점~) 전용** — Lv.1~5 절대 미출현. 모든 발판은 `secPlace`/`secFinishRest`의 `canReachRect` 검증을 거쳐 배치되고, 구간 아래에는 **무사망 물 웅덩이 안전망**이 깔려 떨어져도 억울한 즉사 없음(물속 구출 또는 하트 소모 없는 체크포인트 리셋). 바나나 간격 140px 규칙 유지. 기존 구간·초소형·v40 기믹·콤보와 번갈아 출현(연속 협동이면 비중 ×0.40/×0.06) — Lv.6 협동 비중 8.7% · Lv.8 12.8%.
- **① `coopBungeeDrop` — 🪝 번지 드롭 & 구출 도약**: 상단 퍼치(`bungeePerch`, 점선 가이드 아크 + `🪝 구출 도약` 배지) 아래 좁은 **레버 선반**(`bungeeLever`, 96~128px 아래 · 보너스 바나나, 황금 30%)으로 한쪽이 내려가 서 있으면, 파트너가 퍼치에서 점프할 때 **번지 도약 부스트**(`BUNGEE_BOOST_VX 250` · `BUNGEE_BOOST_VY 150` × mult, 2P ×1.12)로 다음 고지대에 착지. 1인은 교대 턴으로 A 내려가기 → B 도약 → A 따라오기.
- **② `coopAnchorSling` — 🪃 닻 & 번지 슬링샷**: 출발 돔(`slingLaunch`) → 넓은 협곡 가운데 **닻 발판**(`anchor`, 폭 118 · 2P +12px, 96~120px 아래) → 먼 착지 발판(`slingFar`, 틈 104~132px). 닻에 파트너가 착지하면 **닻 고정**(`anchorLock` · 황금 고리 발광 · `🪃 닻 고정! 슬링샷 준비` 배지, 유예 0.35s · 2P 0.60s), 그동안 출발 돔에서 점프하면 **슬링샷 부스트**(`SLING_VX 680` · `SLING_VY 150` · 2P `+24`)로 궤적 위 보너스 바나나(황금 35%)를 지나 먼 발판에 착지(홀드 0.37~0.5초에 안쪽 착지). 1인은 A 닻 고정 → B 슬링샷 → A 따라오기.
- **③ `coopSeesawPuzzle` — ⚖️ 압력 패드 승강 다리**: 압력 패드(`pad`, 폭 88 · 2P 판정 +10px)를 밟으면 **승강 다리 발판**(`liftBridge`)이 0.35s 만에 올라오고(`bridgeUp`), 패드↔다리 사이로 빛나는 **에너지 라인**(점선 + 진행 점)이 이어짐. 패드에서 발을 떼도 **유예 2.0초(2P 2.6초)** 동안 유지 후 0.55s에 걸쳐 천천히 내려옴(`bridgeDown`) — 1인도 턴 교대로 여유롭게 통과. 다리 위에 서 있으면(holder) 유예 지나도 유지 + 원숭이가 발판 높이를 그대로 따라감. 다리 위 홀드 잔여 시간 게이지 표시.
- **④ `coopWaterRescue` — 🌊 물길 보물 구조 루트**: 위쪽 좁은 안전 판자 길(첫 판자 `waterRescueLedge` 112px · `🌊 물속 구출 착지대` 배지) vs 아래 **물길 보너스 루트**(물 위 보너스 바나나 2개 · 황금 확률 보너스). 한 명이 물에 빠져 v36 물속 매달림(`꼬르륵·구해줘!!` · 축 늘어진 줄) 상태에서 파트너가 점프하면 **협동 구조 스냅**(`COOP_WATER_SNAP 860` · 전진 0.72 · 0.55초 자유 포물선 `coopGrace`)으로 물 밖 착지대까지 솟아 올라 함께 다음 발판으로. 둘 다 빠지면 하트 소모 없는 안전 리셋.
- **⑤ 온라인 2P 동기화·여유**: 스냅샷에 `ac`(닻 locked·grace) · `pd`(패드 pressed·holdT·bridgeId·upK) 추가 — 호스트 권위로 게스트가 닻 고정/해제·패드 눌림·다리 높이를 그대로 미러(이벤트 `anchorLock`·`anchorRelease`·`bridgeUp`·`bridgeDown` 재현). 온라인 2P는 닻 유예 +0.25s · 닻 폭 +12px · 패드 유예 +0.6s · 패드 판정 +10px · 번지 부스트 ×1.12 · 레버 판정 +12px. 원격 점프 이벤트(`jump`에 `vx` 포함)로 게스트 피구출자에게 `MJ.rescueSnap` 적용(엔진 스냅은 kinematic 파트너를 건너뜀).
- **⑥ `?coop=1` 체험 링크**: `?v=20261224v43&coop=1` → 14,000점(Lv.8) · `coopDemo` 시그니처로 번지→닻→압력 패드→물길 구조 4단락을 차례로 바로 체험(테스트 세션 · 랭킹·최고기록·바나나 누적 제외, 자동 1인 시작).
- **⑦ 사운드 패널 뮤트 아이콘 시인성 수정**: 어두운 버튼 위 검은 이모지(🔊/🔇) 대신 **밝은 크림/화이트 SVG 스피커(`#f1f5f9`)** + 물결. 음소거 시 `.off` — 물결 숨김 · 코랄/레드 ✕(`#ff9aa5`) · 스피커 `#ffb8c0` · 버튼 코랄 틴트. 사운드 패널 2개 버튼 + 로비 `aria-pressed` 동기화.
- **변경 파일**: `engine.js`(VERSION `v43`, CFG 협동 상수, `COOP_SECTIONS`·`isCoopSection`·분포 가중·연속 완화, `buildCoopBungeeDrop`/`buildCoopAnchorSling`/`buildCoopSeesawPuzzle`/`buildCoopWaterRescue`, `updateCoopStates`·`resetCoopStates`·`anchorSnapshot`/`padSnapshot`/`applyCoopSnapshot`·`rescueSnap`, `startJump` 번지·슬링 부스트, `handleHang` coopGrace 포물선, `buildTestStart` coopDemo, `buildWindZone` 고지대 디딤 보강) · `game.js`(v43 렌더링 `drawBungeePerch`/`drawBungeeLever`/`drawAnchor`/`drawPad`/`drawBridge`/`drawCoopStructures`·이벤트 연출, `syncSoundUI` SVG 토글, `?coop=1` 부트, 온라인 `jump.vx`+`rescueSnap`, 캐시 `?v=20261224v43`) · `index.html`(SVG 스피커 아이콘 3곳 · 캐시 버스터) · `style.css`(`.sp-ico`·`.off` 틴트) · `README.md`. **스킨 PNG 34장·`assets/bgm_main.mp3`·낙석·BGM 루프 로직 무변경.**
- **검증**: QuickJS `downloads/mj_v43/test_engine_v43.py` **28/28** (분포·Lv.1~5 미출현 0·8시드×26,000px 도달성 위반 0·바나나 140px 겹침 0·2P 여유 실측·상태 전이·스냅샷 동기화·부스트/구출 이벤트·Solo 4시드·Online 3시드 클리어) · v42 회귀 43/44(버전 문자열 1건만) · Playwright `downloads/mj_v43/verify_v43.py` **19/19**(로컬 390×844, 콘솔/페이지 에러 0, `submit_monkey_score` RPC 0). 스크린샷: `downloads/mj_v43_coop_bungee.png` · `mj_v43_coop_anchor.png` · `mj_v43_coop_seesaw_puzzle.png` · `mj_v43_coop_water_rescue.png` · `mj_v43_sound_panel_fix.png`(+`_muted`).

## 게임 규칙 (v42)

### 🆕 v42 변경점 — 실플레이 밸런스 4종(측풍·시소 미끄러짐·박자 교집합·기믹 믹스) + 2P 네트워크 여유 배율 + 메인 BGM·인게임 사운드 설정
- **사용자 요청(원문)**: "바람 =>으로 부는거는 효과가 미비한거 같아" · "시소같이 생긴거는 끝에가면 미끌어져서 떨어지게끔 해야 자연스러운거같아" · "발판 생성 타이밍이 교집합 되는 시간을 0.5초 늘려줘도 좋을것같아" · "전체적으로 이런 구간들이 기존 구간들이랑 섞여야돼 지금은 모두 한곳에 몰려있잖아??" · "너무 타이트 하지 않았으면 좋겠어 1인모드는 모르겠는데 2인모드는 네트워크 문제로 모션이 느리게보이는 경우들이 있거든? 그럼 아까같이 발판같은 구간에 들어서면 죽을 수 밖에 없게되" · "효과음 및 배경음 조절도 인게임에서 할 수 있도록 해줘야할것같아" · 확정 BGM `bgm_main_final.mp3` (137.5초 1.9MB).
- **① 측풍(`windZone kind==='cross''`) 강화**: `WIND_CROSS_ACCEL 640→1080` · `WIND_CROSS_MAX 600→980`. 0.5초에 vx 0→540(기존이면 300)·밀림 거리 139px(기존 77px의 1.8배). 측풍 긴 틈(`secPlaceWindGap`) 도 `gap 262~306 → 286~314px` 로 확장하고 0.9/1.0/1.1배 `windReachAll` 재검증(로프 상한 380px 내 최대치, 생성 전수 통과). `game.js drawWinds` 측풍 리본 점선 240→360 · 화살표(갈매기 꼬쇠) 0.5→0.72 · 잎 스트릭 0.45→0.62 로 빨라진 바람에 맞춤.
- **② 시소(`seesaw`) 끝단 미끄러짐 이탈**: 기울기 `SEESAW_SLIP_ANG 0.13rad` 이상이면 낮은 쪽으로 미끄러지고, `SEESAW_SLIP_OFF_ANG 0.30rad(≈17°)` 이상 + 낮은 끝 경계(`|dx| ≥ halfLen·cos θ − 6px`)에 닿으면 더 이상 `clamp` 하지 않고 판자 밖으로 이탈해 **자연 낙하(`onGround=false, standingPlat=-1`, 이탈 방향 vx·아래로 추락)**. 판자 중앙(dx=0)은 5초 이상도 안정. 평범한 착지만으로 바로 굴러떨어지지 않게 `SEESAW_SLIP 105→62px/s` 완화(왼쪽 dx=-55 착지 → 약 1.30초 뒤 이탈 · dx=-40 → 1.95초 · dx=-85 끝단 → 0.27초). 실시간 4단 연속 점프(A·B 착지→A·B 다음 휴식)로 클리어 가능 검증.
- **③ 박자 점멸 발판(`beatPlatform`) A/B조 교집합 +0.5초**: `beatStateAt` 의 켜짐 구간을 `[0, 1+ov)` 로 연장(`ov = overlapSec / period`) — 켜짐 구간이 `주기 + 오버랩` 만큼 늘어나고 **전환마다 A·B가 동시에 켜져 있는 교집합 0.5초(`BEAT_OVERLAP`)** 가 생긴다. 꺼지기 전 0.6초 점멸·흔들림 경고와 0.35초 페이드인 예고는 그대로. `beat` 메타에 `overlap` 저장(호스트·게스트 동일).
- **④ 기믹 믹스 배치**: `?start=10000` 시그니처를 10단락 믹스로 개편 — `smallMoving(기존) → pendulumSwing → zigzagClimb(초소형) → seesawBridge → mushroom(기존) → windZone → elevatorSteps(초소형) → beatPlatform → stairs(기존) → zipline` (신규 기믹 5종이 홀수 자리 1·3·5·7·9, 8시드 전부 동일 순서). 일반 진행(Lv.6~8) 분포도 보정 — 가중치 초소형 ×(5.7/12.4)→×(4.4/8.0) · 기믹 ×(2.4/3.9)→×(3.8/5.6) + **특수 구간(기믹·콤보·초소형)이 연속 2개면 다음 특수 구간 비중 ×0.10/×0.6** → Lv.6 기존 48.2%·초소형 22.6%·기믹 19.8%·콤보 9.4%, Lv.8 기존 42.3%·초소형 27.9%·기믹 20.8%·콤보 9.0%, 연속 동일 0·특수 최대 연속 6(기존 최대 14). `?start=13000` 콤보 3종 시그니처는 유지.
- **⑤ 온라인 2인 모드 네트워크 지연 여유 배율** (`world.mode === 'host' || 'guest'`, `isOnline2P`):
  - 박자: 교집합 **0.85초**(+0.35 추가) + 꺼진 직후 **0.12초 코요테 점프 유예**(`beatCoyote` — Solo 에는 없음).
  - 그네: 스윙 주기 **×1.2**(`PEND_PERIOD_MUL_2P`, omega ÷1.2) + 착지 판정 폭 **좌우 ±10px**(`pendPad`, `moveBody` 착지 판정에 반영).
  - 시소: 미끄러짐 **×0.78**(`SEESAW_SLIP_2P`) + 이탈 최소 기울기 0.30→**0.36rad** · 경계 여유 6→5px (같은 조건 이탈 1.30초→**1.62초**).
  - 짚라인: 잡기 반경 40→**52px**(`ZIP_GRAB_R_2P`, 레일별 `grabR`, `zipRideSim` 검증에도 반영).
- **⑥ 확정 메인 BGM + Web Audio 2.0초 겹침 무한 루프**: `downloads/mj_bgm_samples/bgm_main_final.mp3` → `assets/bgm_main.mp3`. `Audio.init()`(첫 터치/클릭·`Audio.unlock`)에서 `fetch → decodeAudioData` 로 로드해 **0:00부터 2초 페이드인으로 시작**, `scheduleBgm` 이 종료 **2.0초 전(`t0 + duration − 2.0`)** 다음 `AudioBufferSourceNode` 를 절대 시각으로 예약 → 끝 2초 페이드아웃 ↔ 다음 처음 2초 페이드인이 정확히 2.0초 겹치며 로비·인게임 연속 무한 루프. 실패 시 `HTMLAudioElement(loop=true)` 폴백. 기본 볼륨 **BGM 0.45 / SFX 0.85**(`bgmGain`·`master` 분리 버스, `eoi.mp3` 볼륨도 SFX 슬라이더 반영).
- **⑦ 인게임·로비 사운드 설정 UI**: 상단 스피커 아이콘(기존 음소거 버튼)과 로비 `🔊` 필 버튼 → **작은 글래스모픽 사운드 패널**(236×189, `backdrop-filter blur(16px)`) — 배경음 슬라이더 0~100% + 빠른 음소거(🔊/🔇), 효과음 슬라이더 0~100% + 빠른 음소거, `localStorage`(`mj_bgm_vol_v42`·`mj_sfx_vol_v42`·`mj_bgm_muted_v42`·`mj_sfx_muted_v42`·`mj_muted`) 저장 → 재접속 유지. 패널 바깥 탭/✕ 한 번으로 닫히며 닫는 탭은 점프로 처리하지 않음. 전체 음소거면 상단 아이콘 뮤트 표시(기존 `M` 키는 전체 음소거 토글).
- **변경 파일**: `engine.js`(VERSION `v42`, CFG 측풍·시소·박자·2P 상수, `isOnline2P`·`beatOverlapSec`, `beatStateAt` 오버랩·`beatCoyote`, `updateSeesaws` 이탈, `updateZipGrabs`/`zipNearestOn` grabR, `moveBody` pendPad, `secPlacePendulum` 2P 주기·pad, `secPlaceZiplineRide` 2P grabR, `secPlaceWindGap` 286~314, `sectionGroupOf`·`pickSectionType` 특수 연속 완화, `buildTestStart` 10단락 믹스 시그니처) · `game.js`(BGM 스케줄러·폴백, `Audio` 볼륨/음소거/저장, 사운드 패널 UI·로비 버튼, `drawWinds` 측풍 시각 속도, 캐시 `?v=20261224v42`) · `index.html`(`#sound-panel`, 로비 `#btn-lobby-sound`, bgm 프리로드, 캐시 버스터) · `style.css`(`#sound-panel`·`.sp-*`·`.lb32-sound-pill`) · `assets/bgm_main.mp3`(신규) · `README.md`. **스킨 34장 `*_fur.png`·`*_overlay.png`, `composeFurLayer`, `FUR_REF`, 낙석 수정은 무변경.**
- **검증**: QuickJS `downloads/mj_v42/test_engine_v42.py` **44/44** (분포·믹스 시그니처·8시드 도달성 위반 0·Lv.1~5 미출현 / 측풍 강화·확장 틈 286~314 / 시소 미끄러짐 이탈·중앙 안정·2P 완화 / 박자 교집합 Solo 0.5s·2P 0.85s·코요테 0.12s / 2P 그네 ×1.2·pad +10px·짚라인 52px / 실시간 6종 클리어) · v41 회귀 9/10(버전 문자열 1건만 불일치) · Playwright `downloads/mj_v42/verify_v42.py` **28/28** 로컬(390×844, 콘솔/페이지 에러 0, `submit_monkey_score` RPC 0건). 스크린샷: `downloads/mj_v42_sound_panel.png` · `downloads/mj_v42_start10000_mix.png` · `downloads/mj_v42_wind_boost.png` · `downloads/mj_v42_seesaw_slideoff.png` · `downloads/mj_v42_beat_overlap.png`.

## 게임 규칙 (v41)

### 🆕 v41 변경점 — 전 스킨 34장 종이인형 레이어 분리(`*_fur.png` + `*_overlay.png`) · 낙석 예고 부스러기 타이밍 수정
- **사용자 요청**: "색 보정 다시 확인 손이랑 발은 얼굴이랑 같이 색깔이 변하지 않아야해 그리고 다른 옷에도 같이 물들은 부분, 비어져있는 부분 등등 다시 검수해줘" · "털 색깔 세팅을 하고나서 가발세팅하고 옷을 입히면 오류가 해결되지 않을까?" · 선택 카드 `⚡ 기존 34장 레이어 분리 (지금 그림·자세 유지, 손·발·옷 100% 위에 덮기 — 빠름!)` · "그리고 이미지에 돌떨어지는 이 효과는 돌떨어지기 전, 흔들릴 때 효과가 있어야하는거아니야? 다 떨어지고 효과가 나오더라고"
- **1) 레이어 분리 아키텍처 (전 34장 = 기본 10종×P1/P2 + astro 예약 2 + 스페셜 6종×남/여)** — 원본 `skin_*.png`·`sp_*.png` 자세·그림체는 그대로 보존, `game.js` 런타임 합성(`composeFurLayer`):
  - **Layer 1 `*_fur.png`**: 색이 바뀌는 털 영역만(머리 털/가발, 귀 **바깥쪽** 털, 맨털 팔·다리·몸통 털, 꼬리 털) + 자연스러운 윤곽선 처리를 위한 털 경계. 털 색 리컬러(명암 보존 HSL + L<0.34 잉크 어둠 보존)는 이 레이어에만 칠한다.
  - **Layer 2 `*_overlay.png`**: 절대 털 색이 바뀌면 안 되는 모든 픽셀 — 얼굴 피부, 눈/홍채/동공/흰자, 눈썹, 볼터치, 입 안/혀/치아/송곳니, 코, 귀 **안쪽**, **모든 손·손가락·발·발가락(얼굴 피부와 동일하게 변색 0%)**, 모든 의상·모자·헬멧 유리·레이스 소매·망토 흰 털 안감·금 장식·리본·비녀·꽃장식·장갑·부츠·뿔·목도리·벨트·고글·스카프.
  - **합성 순서**: ① fur 리컬러 → ② overlay 를 아무 변색 없이 원본 픽셀 그대로 위에 덮기 → ③ 동적 VFX(루돌프 빨간 코 등) 맨 마지막. overlay 불투명 영역은 **수학적으로 0px 번짐**.
  - **레이어 빌드(`downloads/mj_v41/make_layers.py` 계열)**: v39 마스크에서 출발해 ① 아래 절반의 피부색(얼굴 피부색과 Lab ΔE<14 씨앗 → ΔE<26 경계 성장) 성분을 전부 overlay 로 되돌리고(모든 스프라이트의 손·발가락), ② 보호된 피부에 붙은 잉크 윤곽선/AA 경계를 흡수, ③ 스프라이트별 패치(아래) 적용, ④ 털 경계 잉크 1px 흡수 후 `FUR_REF` 34장 재실측. `FUR_REF` 조회의 v39 off-by-one(`sid_idx` → `sid_(idx+1)`)도 수정.
- **2) 사용자 빨간 동그라미 4종**:
  - **`sp_royal_m`**: 망토 흰/크림 털 안감·끝단(꼬리 근처) overlay 보호 + 왼손·오른손·양발/발가락 overlay + 손 밑 어두운 속감정 보호. 맨다리 털은 리컬러.
  - **`sp_royal_f`**: 이마·머리선 갈색 잔재 제거(이마 머리 털을 fur 로 추가) + 흰 레이스 소매·진주 목걸이·넥라인 레이스 overlay + 양손 overlay.
  - **`sp_astro_sp_m`**: 누락됐던 **오른쪽 귀** 털 리컬러(왼쪽 귀와 동일) + 골드 헤드폰(이어피스·붐 마이크) overlay + 꼬리 흰 양말·금/청록 링 overlay + 꼬리 밑동(우주복 경계) 털 추가 + 소매 왼쪽 가장자리 보호.
  - **`sp_astro_sp_f`**: 앞머리 내부 흰/핑크 빈 구멍(하이라이트)·정수리 머리띠 줄 전부 fur 로 메움 + 오른쪽 귀 털 리컬러 + 꼬리 밑동 털 추가.
  - **예약 기본 `skin_astro_p1/p2`**: 오른쪽 귀 털 누락도 동일하게 수정.
  - **전 34장 공통**: 손·발가락·귀 안·입 안·눈·의상 = overlay(변색 0%). `overlay` 불투명 픽셀은 96색 합성 전수에서 원본과 **0px 차이** 검증.
- **3) 낙석(falling rock) 부스러기 타이밍 (`engine.js` · `game.js`)**:
  - **원인**: 온라인 2인 게스트 쪽 `applySnapshot` 이 낙석 상태를 `wobble → gone` 으로 한 번에 건너뛸 때(스냅샷 간격 사이에 낙하·충돌이 끝남) `rk.y = Math.min(rk.y0 + 320, rk.y)` 가 **wobble 상태의 y(=y0 허공)** 를 그대로 써서, `rockShatter` 가 실제 착지점이 아니라 **하늘 y0 에서 14개 회색 네모 파편 + 먼지**를 터뜨렸다("다 떨어지고 효과가 나오더라고").
  - **수정**: ① 호스트 스냅샷 `rk` 에 `[7]=y` 추가, 게스트는 그 값으로 부서짐 지점 복원(구형 스냅샷은 `rockLandingY(world, rk)` 발판/웅덩이/낙하한계 폴백). ② **흔들릴 때 예고**: `emitRockDebris(r, now)` 가 `st==='wobble'` 동안 돌 밑에서 먼지·돌가루를 계속(초당 16→42개, 흔들림이 깊어질수록 증가) 떨어뜨리고, `rockWobble` 첫 이벤트도 돌 밑면(y0+h/2)에서 8개를 흩뿌린다. ③ 떨어진 뒤에는 `gone` 에서 어떤 부스러기도 새로 뿌리지 않고, 충돌 파편은 실제 착지 지점(`e.ground`)에서만 짧게(12개·수명 0.36~0.66s).
- **변경 파일**: `engine.js`(VERSION `v41`, `rockSnapshot` rk[7], `applySnapshot` 게스트 착지점, `rockLandingY`) · `game.js`(v41 레이어 로딩/`composeFurLayer`/`FUR_REF` / 캐시 `?v=20261224v41`, `emitRockDebris`·`rockWobble`/`rockShatter` 핸들러, `__MJ.furLayersOk`·`spLayersOk`) · `index.html` 캐시 버스터 · `assets/*_fur.png`·`*_overlay.png` 68장(구 `*_mask.png` 34장 제거) · `README.md`.
- **검증**: QuickJS `downloads/mj_v41/test_engine_v41.py` **10/10** (rk[7]·게스트 wobble→gone 즉시 전환·구형 스냅샷 폴백·정상 흐름) · v40 회귀 `downloads/mj_v40/test_engine_v40.py` 65/66(버전 문자열 1건만 불일치) · Playwright `downloads/mj_v41_verify.py` **22/22** 라이브(로컬 21/21): 레이어 로드·68파일 200·mask 404·JS==Python 96합성 최대 오차 1·overlay 0px 번짐·빨간 동그라미 4종 픽셀 단정·v40 회귀·낙석 예고/잔해 0·라이브 스페셜 모달 루돌프 코 (79,65)±8px·콘솔/페이지 에러 0·`submit_monkey_score` RPC 0건.
- **검수 시트**: `downloads/mj_v41_overlay_check_red_circles.png`(4종 v39 vs v41 초고배율 스카이/핫핑크) · `downloads/mj_v41_special_audit.png`(스페셜 12장 5열 + overlay 단독) · `downloads/mj_v41_basic_p1_audit.png` · `downloads/mj_v41_basic_p2_audit.png` · 라이브 `downloads/mj_v41_live_special_modal.png` · 낙석 `downloads/mj_v41_rock_wobble.png` · `downloads/mj_v41_rock_after.png`.

## 게임 규칙 (v40)

### 🆕 v40 변경점 — 1만 점 이후(Lv.6~8) 신규 인터랙티브 기믹 5종 + 2종 결합 콤보 3종 · '홀드 중!' 텍스트 제거
- **사용자 요청**: 2026-12-24 06:50 선택 카드에서 1만 점 이후(`tier >= 6`, Lv.6~8) 전용 신규 기믹 5종을 전부 선택 · 추가: "홀드 중은 굳이 없어도 될거같아" (`drawTurnMarker` 의 `홀드 중!` 텍스트 제거, 주황 역삼각형 `▼` 는 유지)
- **① 진자 그네 발판 `pendulumSwing`**: 상단 앵커(`ax, ay`)에 밧줄로 매단 판자(116×14). `θ(t)=θmax·sin(ωt+φ)` (θmax 0.52~0.66rad, 주기 2.55~3.1s)로 `world.time` 만의 결정론 스윙 — 앵커 브래킷·피벗 고리·두 밧줄·은은한 점선 궤적 호·수직 기준선·속도 스트릭. 판자 위 원숭이는 스윙을 따라 이동하고, 점프 시 접선 속도의 78%(`PEND_JUMP_CARRY 0.78`)를 이어받아 날아오른다.
- **② 물리 시소 발판 `seesawBridge`**: 삼각 받침(피벗) 위 190px 판자. 밟은 위치 `dx = x − pivotX` 토크로 실시간 기울기(`SEESAW_TORQUE 10.5` · 복원 스프링 `1.6` · 감쇠 `3.0`, 최대 ±25° 클램프·끝에서 -0.25 반발). 기운 쪽으로 살짝 미끄러짐(`SEESAW_SLIP`, 판자 끝에서 멈춤) · 높은 쪽 끝 점프는 추가 반발(`SEESAW_END_BOOST`, 최대 170). 2인 모드에서 양쪽(±58px)에 서면 균형(0rad). 각도·각속도는 호스트 권위로 스냅샷 `ss` 에 실어 동기화.
- **③ 바람·상승 기류 `windZone`**: 반투명 공기 흐름 리본(밝은 시안/따뜻한 흰빛, 어두운 밑선)·떠오르는 화살표/갈매기 꺾쇠·잎·먼지 스트릭·점선 영역 테두리. **상승 기류(`up`)**: 공중 원숭이를 `WIND_UP_RISE 320px/s` 까지 띄워 일반 점프 한계보다 높은 절벽(gap 220·rise 170 / 230·180 프리셋, 0.9/1.0/1.1배 모두 도달 검증·바람 없이는 불가)을 오른다. **측풍(`cross`)**: 공중 수평 속도를 `WIND_CROSS_MAX 600px/s` 까지 밀어(가속 640) 262~306px 긴 틈을 건넌다. 발판 위(지면) 원숭이는 영향 없음.
- **④ 박자 점멸 발판 `beatPlatform`**: A조(호박색 ▲) / B조(민트색 ●)가 주기 2.3~2.6초로 완전 교대(`phase 1` 차). 켜짐의 마지막 0.6초는 점멸·흔들림 경고(`BEAT_WARN`), 다시 켜지기 전 0.35초 페이드인 예고(`BEAT_FADE`) — 꺼지면 투명 유령 윤곽으로 충돌 해제(서 있던 원숭이는 그대로 떨어지고 줄·구출 물리는 그대로). 하단에 남은 시간 진행 원호 + 조 표시(A/B) 박자 링. `simTime` 결정론.
- **⑤ 짚라인 레일 `zipline`**: 출발 기둥(벽 여유 검증: 0.9/1.0/1.1배 모두 벽에 막히지 않고 오를 수 있는 발판만)에서 점프해 케이블(약 500~580px)에 닿으면 도르래 손잡이를 잡고(`ZIP_GRAB_R 40`) 케이블 아래 44px에 매달려 아래쪽으로 가속 활강(`ZIP_GRAV 950` − `ZIP_DRAG 0.55`, 최대 `ZIP_MAX 560`). 중간에 누르면 `ZIP_MID_POP 340` 으로 추진력을 이어받아 포물선 발사(홀드 추진으로 연결) · 끝단에 닿으면 `ZIP_END_POP 250` 로 자동 발사. 발사 직후 0.5~0.85초는 `zipGrace` 자유 비행으로 탄성 줄이 추진력을 뺏지 않는다(활강 중에는 줄 스프링·상한에서 제외). 착지 발판은 활강 궤적 시뮬(`zipRideSim`)로 0.9/1.0/1.1배 모두 안착 검증. 케이블 위 바나나 1개 보너스. 탑승 상태는 스냅샷 `zp` + 상태 메시지 `z/zd/zs` 로 동기화.
- **2종 결합 콤보 3종**: `seesawBeatCombo`(시소 → 박자 발판) · `windZipCombo`(상승 기류 절벽 → 짚라인 활강) · `pendulumSeesawCombo`(진자 그네 → 시소). `?start=13000` 첫 3단락이 이 콤보 순서.
- **시그니처 배치**: `?start=10000` 첫 5단락이 `진자 그네 → 시소 → 바람 → 박자 → 짚라인` 순서로 하나씩 등장. **Lv.1~5(10,000점 미만)에는 5종 기믹·콤보 모두 0%** (`GIMMICK_TIER_MIN = 6`). 가중치: Lv.6 기믹 비중 약 26% · Lv.8 약 27%(v38 구도와 함께 후반을 채운다 — v38 신규 구도 비중 Lv.6 36.2% · Lv.8 45.8% 유지).
- **변경 파일**: `engine.js`(VERSION `v40`, 위 5종 물리·생성기·검증 헬퍼 `pendulumPoseAt`/`beatStateAt`/`updateSeesaws`/`windZoneAt`/`applyWindToBody`/`zipRideSim`/`windReachAll`/`plainReachAll` 등, 스냅샷 `ss`/`zp`, `zip` 상태·이벤트 `zipGrab`/`zipEnd`/`beatOff`/`beatOn`) · `game.js`(렌더 `drawPendulum`/`drawSeesaw`/`drawBeatPlatform`/`drawWinds`/`drawZiplines`, 상태 동기화 `z/zd/zs`, 사운드 `zipCatch`/`zipLaunch`/`beatOff`/`beatOn`, `drawTurnMarker` 의 '홀드 중!' 제거) · `index.html`·`game.js` 캐시 `?v=20261224v40`. 스킨·마스크·`tintWithMask`·`FUR_REF`·BGM 은 미변경.
- **검증**: QuickJS `downloads/mj_v40/test_engine_v40.py` **66/66** (레지스트리·분포·시그니처·Lv.1~5 미출현·8시드×26,000px 도달성 위반 0 / 5종 물리 단위 / 실제 `step()` 클리어 가능성 12전이 / start=13000 콤보 5전이 / 스냅샷 동기화) · v37/v38 회귀 `downloads/mj_v38/test_engine_v37_regression.py` 41/42(v38 버전 문자열만 불일치) · `test_engine_v38.py` 33/36(버전 문자열 + 시그니처 변경으로 start=10000 초기 생성에 v38 반마리 발판이 먼저 나오지 않는 2건만 불일치, 비중 36.2%/45.8% 는 통과) · Playwright `downloads/mj_v40/verify_v40.py` **21/21**(390×844 로컬·콘솔/페이지 에러 0·`submit_monkey_score` RPC 0건). 스크린샷: `downloads/mj_v40_pendulum.png` · `downloads/mj_v40_seesaw.png` · `downloads/mj_v40_wind.png` · `downloads/mj_v40_beat.png` · `downloads/mj_v40_zipline.png` · `downloads/mj_v40_live_10000.png`.

### 🆕 v39 변경점 — 전 스킨 34장 털 색 마스크 정밀 검수·재생성 + `tintWithMask` 소프트 알파·잉크 어둠 보존 + 루돌프 빨간 코 위치 수정
- **사용자 요청**: "몽키 머리가 경계면이 기본색상이 있고 전체적으로 검토 다시해봐야할것같아 팔에도 색상이 안입혀있고 귀안이랑 입안에 색상이 들어가있고.." · 스페셜 탭 모바일 캡처의 루돌프 커플 카드에서 빨간 코 글로우가 카드 왼쪽 위 허공에 뜬 문제 · "이거봐봐 색상변경에 먼저 씌어진다음에 색상이 씌어져야할것같아"
- **1) 원인 진단**: ⓐ v30~v38 마스크가 이진(alpha≥128)이라 털 바깥 윤곽선(짙은 갈색 잉크, L≈0.15)과 AA 경계가 마스크 밖으로 빠져 스카이/핑크로 칠해도 머리 테두리에 갈색 림이 남았다. ⓑ 귀 안쪽(밝은 살구+그늘진 살구)이 '갈색 털' HSV 후보에 걸려 팔레트 색이 들어갔다(전 스킨 공통). ⓒ `sp_hanbok_f` 홍채(짙은 호박·갈색)·`sp_dracula_m/f` 혀·`sp_hanbok_f` 등 입 안쪽이 얼굴 홀 메움(fill_holes) 경계를 빠져나가 털 색으로 물들었다. ⓓ 손·발가락의 밝은 살구색 부분이 마스크 밖이라 손이 반만 칠해졌다(기본 스킨 전반). ⓔ `sp_rudolph_f` 이마 머리, `sp_hanbok_m` 상투 앞머리·이마 털이 v37 의상 보호 도형에 덮여 갈색으로 남았다. ⓕ `sp_astro_sp_m` 흰 장갑·금 장식, `sp_gentleman_f` 손 일부가 빠지거나 반대로 물들었다. ⓖ 루돌프 코는 모달 썸네일 캔버스(`drawImage` 후 원점=좌상단)에서 중심 이동 없이 그려져 카드 왼쪽 위(≈15,1)에 떴다.
- **2) 마스크 재생성 (전 34장 = 기본 11종×2 + 스페셜 12장, `build_v39.py`·`config_v39.py`)**: 얼굴 피부(홀 메움)·입 안쪽·귀 안쪽(스킨색 성분 규칙)·배 하이라이트·금속 장식을 보호, 손·발가락(밝은 살구 성분)·머리카락 누락부를 추가, 털에 인접한 잉크·AA 경계 1px를 마스크에 흡수. `sp_hanbok_f` 눈(홍채) 타원 보호, `sp_hanbok_m` 상투 앞머리·이마 털 복원, `sp_rudolph_f` 뿔·사슴귀·머리띠·리본·호랑가시 보호 + 이마 털·정수리 털 복원, `sp_astro_sp_m/f` 몸통 우주복·장갑·부츠 보호(꼬리·머리·귀만), `sp_gentleman_f` 양손 추가.
- **3) `game.js` `tintWithMask`**: 마스크 알파를 연속 가중치(`mA/255`)로 선형 보간하는 소프트 알파 블렌드 + **잉크 어둠 보존 규칙**(L<0.34 픽셀은 원래 밝기보다 밝아지지 않게 묶어 어두운 윤곽선이 밝은 색으로 뜨지 않고 짙은 색조 윤곽으로 남는다). `FUR_REF` 34장 재실측, 캐시 버스터 `?v=20261224v39`.
- **4) 루돌프 빨간 코**: 모달 썸네일 `paint()`에서 `cg.translate(64,64)` 후 `drawRudolphNose` 호출 — 카드 양쪽 코 정중앙에 표시(로비 미리보기·인게임은 이미 중심 좌표계). 리컬러된 최종 스프라이트 위 마지막 레이어로 그린다.
- **검증**: `downloads/mj_v39_verify.py` 17/17(JS tint == Python 모델, 모달 코 좌표 ±9px·왼쪽 위 0px) · `downloads/mj_v39_verify_base.py`(v38 검증 이식) 35/35 · 콘솔/페이지 에러 0 · `submit_monkey_score` RPC 0건. 검수 시트: `downloads/mj_v39_mask_audit_special.png` · `downloads/mj_v39_mask_audit_basic_p1.png` · `downloads/mj_v39_mask_audit_basic_p2.png` · `downloads/mj_v39_closeup_proof.png` · 라이브 `downloads/mj_v39_live_ingame.png` · `downloads/mj_v39_live_special_modal.png`.

### 🆕 v38 변경점 — 후반(10,000점+ Lv.6 · 13,000점+ Lv.8) 초소형 '반마리' 정밀 발판 · 신규 구도 5종 · seamless-hair 스프라이트 5종 교체
- **사용자 요청**: "발판 몽키 반마리 정도 딱 올라갈 수 있는 정도가 됐으면 좋겠고 이전까지와는 다른 구도로 갔으면 좋겠어 너무식상해"(#23548) · "스킨에 가발같은것들도 몽키 털색깔과 같이 색상이 변하면 좋을것같은데"(#23571/#23636/#23720)
- **1) 초소형 정밀 발판 `micro` (폭 36~48px = 원숭이 스프라이트 70px의 0.51~0.69배 · 몸통 2×HALF_W=28px보다 넓음)** — `engine.js` `CFG.MICRO_W_MIN/MAX`·`canReachRectMicro`·`isMicroPlat` / `game.js` `drawMicroPlatform`(흑요석+강철 브래킷+하늘빛 립·리벳·글린트). Lv.6(9,000점~, 10,000점 포함) 이상에서만 등장하고 Lv.1~5(0~8,999점)에는 0%.
- **2) 신규 구도 5종(`MICRO_SECTIONS`)**: `zigzagClimb`(수직 지그재그 타워) · `rollerMicroLaunch`(롤러→반마리 도약) · `elevatorSteps`(엇박자 상·하 무빙 미니 스텝) · `skyDropShaft`(하늘 펙 등반→좁은 쿠션 착지판 대낙하) · `hazardMicroChain`(용암/물·불덩이 위 초소형 징검다리). `pickSectionType` 분포: Lv.6 40.9% · Lv.8 50.5% · 연속 동일 0%.
- **3) 도달성 100%**: 모든 초소형 배치는 `canReachRectMicro`(실제 점프 물리 `ropeLandingDx` 0.9/1.0/1.1배, 착지 중심이 발판 안쪽 6px 여유) · 엘리베이터는 밑/꼭대기 모두 `canReachRect` · 쿠션 착지판은 `canReachRect`. 시드 16개×26,000px 생성에서 도달성 위반 0.
- **4) seamless-hair 스프라이트 5종 교체 + 마스크 재생성**: `sp_dracula_m`(`dracula_m_seamless_v4`) · `sp_dracula_f`(`dracula_f_v8_seamlesshair`) · `sp_hanbok_f` · `sp_gentleman_f` · `sp_royal_f` — 검은 배경 flood-fill 제거 후 기존 프레이밍(위 23 · 높이 221~222 · 가로 중앙)으로 256×256 RGBA. 마스크가 가발/머리 전체(이마 털·옆머리·컬 포함) + 귀 바깥 털 + 꼬리 + 손 + 발을 덮고 모자·깃털·리본·브로치·비녀·꽃장식·드레스·망글/날개·초커·얼굴·눈·송곳니·외곽선은 보호. `FUR_REF` 5종 재실측.
- **검증**: QuickJS `downloads/mj_v38/test_engine_v38.py` 36/36 · v37 회귀 `test_engine_v37_regression.py` 42/42 · `test_compare_2p_vs_solo.py` 31/31 · Playwright `downloads/mj_v38/verify_v38.py` 35/35(390×844, 콘솔/페이지 에러 0, `submit_monkey_score` 0건). 스크린샷: `downloads/mj_v38_10000_micro.png` · `downloads/mj_v38_13000_zigzag.png` · `downloads/mj_v38_13000_hazards.png` · `downloads/mj_v38_wig_fur.png`.

### v37 변경점 — 🧪 테스트 시작 점수(`?start=`) · 스페셜 스킨 털 색 적용 · 루돌프 빨간 코 · 2P 이름표 경량화 · 크럼블 완화 · 2P 바나나 동기화 · 드라큘라 F 스프라이트 교체
- **사용자 요청**: "테스트 버전으로 1만점 이후 버전을 하나해볼수있을까?"(#23262) · "스킨에 몽키 색상적용이안돼"(#23283) · "그 루돌프니까 코에 빨간코에 빤짝거리면 어떨까"(#23320) · "2인모드할때 이름표가 너무 거슬려"(#23377→#23389→#23399) · "계속 왔다갔다 하더라고" · "우리팀이랑 겹치면" · "1인모드랑 비교해서 테스트해봐"(#23356) · "그래..." — 드라큘라 F 스프라이트 교체(#23499).
- **1) 🧪 테스트 시작 점수 모드 (`?start=<0..500000>`) — `engine.js` `normStartScore`·`buildTestStart` / `game.js` `parseTestStartScore`·`isTestStartSession`**
  - `?start=10000` → 10,000점·**Lv.6**(g=5/7)·단풍 계곡, `?start=13000` → 13,000점·**Lv.8**(g=1.0 최고 난이도)·달빛 유적. 초반부 프리픽스를 비우고 그 점수의 구간 파라미터(`tierForScore`·`tierParams`)로 **실제 생성기(`genFeature`)가 그 자리에서 레벨을 시작**한다(플랫폼 폭·간격·기믹·바이옴 모두 실제 10,000+/13,000+ 지형).
  - **안전한 평지 시작 발판**: 고정 흙 기둥(w=420, y=430, `role:'testStart'`, 크럼블·무빙·버섯 아님)을 첫 발판으로 깔고 주변 위험물 0. 앞선 원숭이 x가 목표 점수 위치와 ±8px 안에 오도록 발판을 맞춰 HUD 점수 = 정확히 `startScore`.
  - **랭킹·기록 보호**: `?start>0` 세션에서는 `submit_monkey_score` RPC 를 호출하지 않고(`submitGameOverScore` 조기 반환), `localStorage` 최고 기록(`mj_best_score_v17`)·로컬 랭킹·누적 바나나를 갱신하지 않는다. HUD 아래 작은 알약 `🧪 테스트 · 10,000점 시작 (랭킹 미등록)`. 다시 도전(`resetRun`)도 같은 시작 점수로. `start` 없음/0/잘못된 값이면 v36과 100% 동일. 상한 500,000.
- **2) 스킨 털 색 적용 수정(#23283) — 스페셜 커플 스킨 6종(12장)도 20색 리컬러**
  - 원인: `tintSkinCanvas`·`spriteForMonkeyAt`·`skinImgForFur` 가 스페셜 스킨을 우회했고(`sp_*` 마스크 없음), 스페셜 탭에서 털 색 팔레트를 숨겼다.
  - 수정: `assets/sp_*_{m,f}_mask.png` **12장 신규**(256×256, HSV 갈색 후보 → 얼굴 피부 보호 → 의상/모자/뿔/날개/드레스 보호 도형 → 손 되살리기 → 소형 잡음 제거). `tintWithMask` 공용 리컬러 + `tintSpecialCanvas`·`specialImgForFur` 추가, 스페셜 탭에서도 팔레트 노출, 스페셜 카드·로비 미리보기·인게임 모두 적용. 변경 픽셀 100%가 마스크(털) 안 — 의상·얼굴·눈은 그대로.
- **3) 루돌프 커플 반짝이는 빨간 코 — `drawRudolphNose` (인게임·로비 미리보기·스킨 모달 썸네일)**
  - 스프라이트 실측 코 좌표(158.5, 130.5 / 256px)에 진홍빛 광택 원형 코 + 작은 흰 하이라이트, `sin(t×4.5)` 맥동 루비 후광, 1.5초마다 4각 별 글린트. 스프라이트 변환(회전·스쿼시·로비 P2 반전)에 그대로 따라가고 눈·입은 가리지 않는다.
- **4) 2P 온라인 이름표 경량화(#23377/#23389/#23399) — `drawNameTag`**
  - 두꺼운 어두운 알약·테두리 제거 → 작은 12px 글씨(호스트 앰버크림 · 게스트 스카이화이트, α 0.86) + 4px 점 + `rgba(0,0,0,0.65)` 얇은 외곽선, 원숭이 위 y−74.
  - **저역통과(lerp)**: 목표에서 잦은 bob 제거, 화면 좌표를 τ 0.16s(x)/0.20s(y)로 부드럽게 따라가게(±42/±16 클램프, 순간이동은 스냅). **고정 레인**: 호스트(P1)=왼쪽(−), 게스트(P2)=오른쪽(+) — 교차해도 뒤바뀌지 않는 연속 함수라 진동 0. 1인 모드는 표시 없음.
- **5) 사라지는 발판 초반 완화 — `crumbleDelayFor(world)`**
  - `CRUMBLE_DELAY 0.95s` × `(1 + 0.70·(1−g)^1.5)` → Solo Lv.1 **1.615s**(×1.70) · Lv.2 1.478s(+56%) · Lv.6 1.052s · Lv.8 0.950s(기존 복귀). 2P(host/guest/practice·1.25×)는 **×1.3 추가 완충**(Lv.1 2.099s).
- **6) 2P 바나나 동기화 — `applySnapshot` 합집합 + `onRemoteEvent('banana')` + 최종 `dedupeBananas`**
  - 생성 세계 바나나 간격은 Solo·2P 모두 최소 ≥140px(겹침 0, 3시드 140,000px 실측). 게스트가 방금 주운 바나나가 호스트 클레임 처리 전 옛 스냅샷(`snap.b`)에 덮여 되살아나던 고스트 바나나 레이스를, 같은 판 동안 게스트 수집 키를 합집합으로 유지해 수정(재시작 스냅샷은 초기화). `createWorld`/`resetRun` 끝에 `dedupeBananas` 최종 패스 추가.
- **7) 드라큘라 커플 F 스프라이트 교체(#23499)** — `downloads/mj_premium/dracula_f_v6_collarwings.png` 플러드필로 순흑 배경 제거 → 256×256 RGBA(발바닥 y=244, 높이 221px — `sp_dracula_m` 프레이밍에 맞춤) · `sp_dracula_f_mask.png` 재생성(FUR_REF `[0.486, 0.598]`).
- **캐시**: `?v=20261223v37` · `engine.js VERSION: 'v37'`.
- **검증**:
  - QuickJS `downloads/mj_v37/test_engine_v37.py` **42/42** — 파싱·클램프(`0..500000`) · start=10000/13000 점수·Lv.·g·바이옴·tier 발판 · 안전 발판/스폰/위험물 0 · resetRun · start=0 == 없음.
  - QuickJS `downloads/mj_v37/test_compare_2p_vs_solo.py` **31/31** — Solo vs 2P 바나나 간격 표(3시드, 140,000px) · 크럼블 시간 표 · host/guest 스냅샷 동기화.
  - Playwright `downloads/mj_v37/verify_v37.py` **76/76** (390×844) — A) 시작 모드 · B) 털 색(기본 4 + 스페셜 12 = 마스크 픽셀 100%) · C) 루돌프 코 · D) 2P 이름표 · E) 에셋 64개 200 · 콘솔/페이지 에러 0 · `submit_monkey_score` 0건.
  - 스크린샷: `downloads/mj_v37_start_10000.png` · `downloads/mj_v37_start_13000.png` · `downloads/mj_v37_fur_fix.png`(+`_basic`·`_ingame`) · `downloads/mj_v37_rudolph_nose.png` · `downloads/mj_v37_2p_nametag.png`.

## 게임 규칙 (v36)

### 🆕 v36 변경점 — 물 빠짐 = 물속 매달림(`구해줘!!`) · 축 늘어진 줄 · 자력 점프 불가 · 기포/꼬르륵 지속 · 스페셜 착지 버스트 절반·뒤 레이어
- **사용자 요청**: 물에 빠진 원숭이가 공중 매달림처럼 작은 `구해줘!!` + 축 늘어진 줄 + 자력 점프 불가 + 구출될 때까지 `꼬르륵` · "스페셜스킨 이펙트는 착지할때 이펙트만 조금 줄여줬으면 좋겠오 착지 이펙트가 강해서 케릭터가 다 가려져" → (추가) "아니야 절반정도만 줄여봐".
- **1) 물속 매달림 — 물에 빠지면 스스로 점프 불가 (`engine.js` `isEligible` · `isWaterTrapped` · `handleHang` · `applyWaterReset`)**
  - 물에 빠진 원숭이는 `hanging=true && inWater`인 **물속 매달림** 상태(`isWaterTrapped`). `isEligible`에서 `inWater`를 제외해 차례가 가지 않는다(서 있는 파트너의 차례 유지, 물속 원숭이 입력은 "어이!"만).
  - 물리: 기존 부력·항력(평형 깊이 가슴·목 높이 약 38px)으로 수면에 떠서 기다리고 줄 스프링·펜듈럼·`HANG_LEN` 당김에서 제외. 파트너가 뛰면 `hangSnap` — 물속 원숭이가 `WATER_TRAP_SNAP 760` · `WATER_TRAP_FWD_SHARE 0.62` · `WATER_TRAP_EXIT_GRACE 0.22`로 물 밖으로 튀어 올라 기존 공중 매달림·구출 흐름(줄 당김 → 발판 착지 → `rescue`)을 그대로 탄다. hp·falls 소모 없음.
  - **둘 다 물에 빠지면** 구출자가 없으므로 0.55초(`WATER_BOTH_RESET_TIME`) 뒤 하트 소모 없이 현재 체크포인트로 안전 리셋(`applyWaterReset` → `waterReset` 이벤트·토스트). 온라인은 호스트가 결정하고 스냅샷 `wr`로 게스트가 따르며, 게스트는 스스로 리셋하지 않는다.
  - 줄: 물속 매달림 동안 `world.rope.waterTrap=true`·텐션 0 — `drawRope`가 제어점을 아래로 처뜨린 축 늘어진 곡선(`sag ≈ d*0.42+12`, 최대 86px)으로 그린다.
  - `구해줘!!`: 공중 매달림과 **같은 17px 작은 배지**(`drawNameTag` — 같은 색·외곽선·크기)가 수면 바로 위에 뜬다. 물속 원숭이는 `drawSubmergedMonkey`로 수면 앞면·뗏목·발판보다 뒤에 그려지고, `drawWaterFx`가 구출될 때까지 상승 기포·목선 물결 고리·새로 퍼지는 잔잔한 물결·둥둥 떠다니는 `꼬르륵`을 계속 그린다.
- **2) 스페셜 스킨 착지 버스트 절반 축소 · 뒤 레이어 (`game.js` `spawnSpecialBurst` · `drawParticles` · `drawSpecialVfx`)**
  - 착지 버스트: 링 3겹 반지름·알파 50%(58/38/80 → 29/19/40 · 알파 0.48/0.45/0.36 · 수명 0.26~0.42초), 입자 **20 → 10개**, 크기 7~12 → 3.8~6.4px, 발밑에서 바깥·아래로만 퍼져 얼굴 위로 솟지 않는다.
  - 레이어: 스페셜 버스트 링·입자는 `back` 태그로 **원숭이 스프라이트 뒤**(`drawParticles(true)`)에 그린다 — 얼굴·의상이 100% 깨끗하게 보인다.
  - 점프 버스트는 ~25%만 부드럽게(입자 16→12, 링 46/30/64→38/24/52, 알파 0.70/0.66/0.50) + 같은 뒤 레이어. 주변 오라 입자는 10→8개, 알파·크기 약 30% 옅게. 테마 리본 궤적·`spAfterimage`는 그대로.
- **캐시**: `?v=20261223v36` · `engine.js VERSION: 'v36'` (style.css 내부 배경 url 포함).
- **검증**:
  - QuickJS `downloads/mj_v36/test_engine_v36.py` **62/62** — v35 회귀(털 색 20색·테스트 전체 해금·스페셜 6종·성별·바나나 140px·황금 45·로열 라벨) + 물속 매달림(자력 점프 불가·차례 파트너·줄 느슨함·파트너 점프 구출) · 둘 다 물 안전 리셋(하트 3·falls 0·체크포인트 복귀) · 온라인 host/guest 스냅샷 `wr` · 공중 매달림 구출 회귀.
  - Playwright `downloads/mj_v36/verify_v36.py` **26/26** (390×844) — 물 입수→물속 매달림 상태·깊이 43px·`world.rope.waterTrap`·실제 포인터 0.35초 홀드로 구출(구출 1·hp 3) · 드라큘라 착지 순간 버스트(링 29/19/40·입자 10·전부 back·아래로만) · 우주비행사 점프 리본 궤적 · 콘솔/페이지 에러 0 · `submit_monkey_score` 호출 0건.
  - 스크린샷: `downloads/mj_v36_water_hanging.png` · `downloads/mj_v36_special_landing.png` · `downloads/mj_v36_special_jump.png`.

## 게임 규칙 (v35)

### 🆕 v35 변경점 — 물 푹 빠짐·퐁당/꼬르륵 · 점프/하강 팔 벌린 낙하산 모션 · 스페셜 스킨 전용 리본 궤적·시그니처 버스트·잔상 · 털 색 테스트 전체 해금
- **사용자 요청**: 물에 빠졌을 때 뗏목 가장자리에 겹쳐 보이며 얕게 잠기는 스크린샷 → "푹 빠졌으면 좋겠어" / "퐁당해서 꼬르륵거리는 걸루" · 점프·하강 모션 "팔을 벌려서 자연스럽게 내려오는 모습이었으면 좋겠어" · (추가) 스페셜 스킨 점프 시 흰 삼각 꼬리가 테마와 충돌 → 테마·성별 리본으로 교체·강화 · (추가) "지금은 테스트니까 색상도 풀어주라".
- **1) 물 웅덩이 — 푹 잠김 + 물속 레이어 + 퐁당·꼬르륵 (`engine.js` CFG · `game.js` drawSubmergedMonkey/drawWaterFront/drawWaterFx)**
  - 물리: `WATER_FLOAT_DEPTH 10→18` · `WATER_BUOY_K 44→38` · `WATER_DRAG_Y 4.6→3.4` · `WATER_SURF_DAMP 24`(평형 근처 상승 감쇠). 입수 시 가상 바닥(`WATER_MAX_DEPTH 118`)까지 푹 잠겼다가(깊이 118px, 온몸이 수면 아래로) 부드럽게 리바운드(약 22px)해 수면 아래 발끝 약 38px(가슴·목 높이, 머리는 수면 위)에서 잔잔히 안정한다. **물은 여전히 무사망** — 탈출 점프 배율(`1.15 / 0.50`)·판정식 변경 없음.
  - 레이어: 물속 원숭이는 `drawScene`에서 **수면 앞면 물결 레이어(`drawWaterFront`)·뗏목·발판보다 먼저(phase 'back')** 그린다. 수면 위(머리)는 선명하게, 수면 아래 몸은 클리핑 + 반투명(0.80) + 청람색 그라데이션 틴트로 물속에 잠겨 보인다 → 뗏목 가장자리에 겹쳐 붙지 않는다. 물 위 뗏목·발판은 그대로 깨끗하게 수면 위에 그려진다.
  - 입수 연출(`waterSplash`): 흰-청 물방울 버스트(약 32~43개 + 포말 10개) + 동심원 물결 3겹(`spawnRipple`) + **`퐁당!`** 플로팅 글씨 + 기존 `Audio.hazardSplash()` 훅. 물속 탈출 점프도 물결 2겹 + 물방울 18개.
  - 물속 연출: 목선 물결 고리 2겹 + **꼬르륵 상승 기포 6개**(몸속에서 수면으로 올라와 톡 터지는 `o`·`O` 링과 하이라이트, 수면 터짐 링) + 잔잔한 물속 흔들림(좌우 미세 sway) + 가슴 높이로 떠오른 뒤에만 주기적으로 떠오르는 작은 `꼬르륵` 글씨(깊게 잠긴 동안·입수 직후에는 숨김).
- **2) 점프 & 하강 모션 (`game.js` drawMonkeyBody/drawFallAirFx)**
  - **상승(vy < −60 또는 홀드 추진)**: 세로 스트레치 `scaleX 0.90~0.94 · scaleY 1.08~1.14`, 진행 방향(vx)에 맞춘 살짝 기울기 + 미세 진동, 이륙 먼지 퍼프(`spawnJumpDust`에 위로 부풀는 퍼프 4개 추가).
  - **정점(−60≤vy≤90)**: 떠 있는 듯한 여유 — 수평에 가까운 기울기 완화 + 잔잔한 바운스.
  - **하강(vy > 90)**: 공기를 가슴에 안고 **팔을 벌린 낙하산 자세** — 부드럽게 넓어지는 `scaleX`(약 1.05~1.13)·살짝 눌린 `scaleY` + `Math.sin(t*12)` 좌우 나풀거림(기울기·좌우 흔들림·상하 플러터) + 어깨 위로 스쳐 올라가는 바람 줄기 5개와 양옆으로 활짝 휘어진 팔/낙하산 궤적선 4개(`drawFallAirFx`, 스프라이트는 왜곡 없이 원형 유지). 속도 비례(vy 90→350)로 자연스럽게 전환.
  - **착지**: 탄성 스쿼시 `scaleX 1.18 · scaleY 0.84`, 0.16초 회복 + 착지 먼지 퍼프(중간 높이 착지도 6개). 히트박스·물리 판정 변경 없음(물 깊이·부력 제외).
- **3) 스페셜 스킨 카드 라벨 · 1줄 정리 (`engine.js` SPECIAL_SKINS · `style.css`)**
  - `sp_royal` 표시 라벨 `로열 백작·공작부인 커플` → **`로열 백작 커플`**(성별 변형 이름은 유지).
  - 스페셜 카드 라벨 `white-space: nowrap` + `font-size: clamp(8.1px, 2.25vw, 9px)` — 360/390/412px 모두 6종 라벨이 한 줄로 깔끔하게 들어간다.
- **4) 스페셜 스킨 전용 리본 궤적 · 강화 VFX · 시그니처 버스트 · 잔상 (`game.js` SP_TRAIL_PAL · drawMonkeyTrail · drawSpecialVfx · spawnSpecialBurst · spAfterimage)**
  - **흰 삼각 꼬리 완전 제거**: `drawMonkeyTrail`에서 `sp_*` 스킨은 일반 흰 리본 경로를 타지 않고 테마·성별 리본으로만 그린다(기본 스킨은 기존 흰 궤적 유지).
  - **성별·테마 맞춤 리본(6종×남/여 = 12팔레트)**: 외곽 광채 → 4색 그라데이션 실크 본체 → 밝은 속 광택 → 가장자리 페더선의 다층 리본(폭 1.4배, 중심선 살랑거림 4.2px). 드라큘라(남 진홍→스모키 블랙 / 여 버건디→로즈-플럼), 한복(남 네이비→옥-금 / 여 크림슨→파스텔 핑크), 루돌프(남 에메랄드→시안-골드 오로라 / 여 루비→웜 크림-골드), 신사·숙녀(남 미드나이트→앤티크 골드 / 여 버건디→펄-아이보리), 로열(남 진홍→웜 골드 / 여 로열 블루→실버-사파이어), 별빛 우주비행사(남 일렉트릭 시안→딥 스페이스 블루 / 여 로즈골드→파스텔 마젠타).
  - **강화 파티클**: 몸 주변 2겹 궤도 10개(안팎 반대 회전, 크기 확대) — 박쥐·매화/벚꽃잎·눈송이·기어/깃털·로열 다이아/깃털/장미잎·행성(`vfxPlanet`)/별. 궤적을 따라가는 테마 입자 8개 + 궤적 광채 강화. 루돌프 남 오로라 리본 강화.
  - **점프·착지 시그니처 버스트(`spawnSpecialBurst`)**: 스페셜 스킨이 이륙/착지하면 테마색 확산 링 3겹(`fxRings`) + 방사형 테마 입자 16개(이륙)/20개(착지)가 터진다. (예: 드라큘라 박쥐 떼, 한복 꽃잎 퍼프, 로열 사파이어 결정·깃털, 우주비행사 별·행성).
  - **속도 잔상(`spAfterimage`)**: 빠른 상승·하강(속도 >190) 중 테마 주색 실루엣 2장(알파 0.30/0.16)이 뒤따라와 프리미엄 스킨의 속도감을 살린다(스프라이트별 실루엣 캔버스 캐시).
- **5) 털 색 테스트 전체 해금 (`engine.js` FUR_UNLOCK_TEST_MODE = true · `game.js` 상단 칩)**
  - 출시 전 테스트용으로 20색 전부 해금. 누적 바나나 해금 단계(`1000, 2000, …, 19000`, 어두운→밝은)와 `mj_total_bananas_v34` 누적 기록·로직은 그대로이며, `FUR_UNLOCK_TEST_MODE = false` 한 줄로 잠금이 즉시 복원된다. 스와치 잠금 아이콘 0개, 칩 문구 `🧪 테스트 전체 해금 · 출시 시 바나나 1,000개당 해금`.
- **캐시**: `?v=20261223v35` · `engine.js VERSION: 'v35'` (style.css 내부 배경 url 포함).
- **검증**:
  - QuickJS `downloads/mj_v35/test_engine_v35.py` **55/55** — v34 회귀(털 색 20색 메타데이터·해금 단계 1000~19000 유지·테스트 모드 전체 해금·스페셜 6종 메타·바나나 140px·황금 45·성별 동기화) + 물 최대 깊이 118px·리바운드 22px·평형 38px·무사망(하트 3·추락 0)·물속 탈출 점프·`로열 백작 커플` 라벨.
  - Playwright `downloads/mj_v35/verify_v35.py` **43/43** (390×844 · 360×640 · 412×915) — 테스트 전체 해금(잠금 0·칩 문구·pearl/wine 장착·바나나 카운터 저장) · 스페셜 6종 라벨 1줄(360/390/412) · 물 입수 `퐁당!`·물결 3겹·최대 수심 118px·평형 37px·무사망 · 하강 중력 자세·착지 스쿼시 0.89 · 스페셜 리본 팔레트 6×2 · 드라큘라/로열 점프 버스트 스크린샷 · 콘솔/페이지 에러 0 · `submit_monkey_score` 호출 0건.
  - 스크린샷: `downloads/mj_v35_water_splash.png` · `downloads/mj_v35_water_submerge.png` · `downloads/mj_v35_fall_pose.png` · `downloads/mj_v35_special_tab_390.png` · `downloads/mj_v35_dracula_trail.png` · `downloads/mj_v35_royal_trail.png` · `downloads/mj_v35_skin_test_unlock_390.png`.

## 게임 규칙 (v34)

### 🆕 v34 변경점 — 털 색 20색 가로 스크롤 · 누적 바나나 1,000개마다 해금 · 스페셜 커플 스킨 6종(남·여 성별 + 전용 VFX) · 바나나 간격/황금 바나나 희귀화
- **1) 털 색 20색 가로 스크롤 레일 + 누적 바나나 해금 (`engine.js` `FUR_COLORS` · `game.js` `renderFurPalette` · `style.css`)**
  - 털 색을 10색 → **20색**(`brown` 클래식 브라운 1색 + 어두운 계열 6 · 진한 중간색 6 · 파스텔·밝은 계열 7)으로 확장.
  - **갈색(`brown`)은 언제나 무료(0개)**. 나머지 19색은 누적 바나나 **1,000개마다 한 색씩** 어두운 계열부터 해금: 차콜 블랙 1,000 → 에스프레소 2,000 → 미드나잇 네이비 3,000 → 딥 포레스트 4,000 → 다크 코코아 5,000 → 와인 버건디 6,000 → 체스트넛 7,000 → 로열 블루 8,000 → 루비 레드 9,000 → 에메랄드 10,000 → 골든 허니 11,000 → 베리 마젠타 12,000 → 피치 오렌지 13,000 → 딸기 핑크 14,000 → 라벤더 퍼플 15,000 → 스카이 블루 16,000 → 민트 그린 17,000 → 밀크 크림 18,000 → 펄 화이트 19,000.
  - 누적 바나나는 `localStorage mj_total_bananas_v34`에 저장(인게임에서 바나나를 주울 때마다 +1). 스와치 레일 바로 위 진행 칩 `🍌 누적 N / 다음해금 · 다음 색`, 잠긴 스와치는 🔒 배지 + 클릭 시 토스트 `누적 바나나 X개 달성 시 해금! (현재 N개)`. 저장된 털 색이 잠겨 있으면 `brown`으로, 미지 값은 `auto`(스킨 기본)로 안전 폴백. 출시 전 전체 미리보기용 `MJ.FUR_UNLOCK_TEST_MODE = false` 스위치.
  - 모바일에서 오른쪽 끝 스와치가 잘리던 문제 수정: 팔레트를 `overflow-x: auto` **가로 스크롤 레일**(스크롤 스냅 · 18px 안쪽 패딩 · 좌우 14px 페이드 마스크 · 스크롤바 숨김)로 바꿔 360/390/412px 모두 **오른쪽 끝까지 스크롤해 온전히 보인다**.
- **2) 스페셜 커플 스킨 6종 — 남·여 성별 전용 스프라이트 + 전용 오라·점프 VFX (`engine.js` `SPECIAL_SKINS` · `game.js` `drawSpecialVfx`)**
  - 스킨 선택 모달에 **`기본 (10종)` | `✨ 스페셜 (6종)`** 탭과 성별 선택 필 **`♂ 남자` / `♀ 여자` / `💑 남·여`** 추가. 1인 모드는 `남·여` 선택 시 P1 남·P2 여, 남/여 선택 시 둘 다 해당 성별. 온라인 2인은 각자 성별을 골라 `gd`(스냅샷·hello·start)로 동기화.
  - 6종: **드라큘라 커플**(루비 레드 눈) · **한복 커플**(호박금 눈) · **루돌프 커플**(골든 눈) · **신사·숙녀 커플**(에메랄드 눈) · **로열 백작·공작부인 커플**(사파이어 눈 — 황금 왕관과 구분되는 18세기 깃털 장식 모자, 남=크림슨·네이비 벨벳 트리콘+흰·크림슨 타조깃, 여=로열블루 게인즈버러 픽처 햇+흰·사파이어 깃) · **별빛 우주비행사 커플**(시안/핑크-시안 은하 눈).
  - 스프라이트 12장 `assets/sp_{id}_{m,f}.png`(256×256 RGBA, `images --edit` 생성 → 흰 배경 플러드필 투명화). `SPECIAL_SKINS` 엔트리에 `isSpecial · priceSingle 2900 · priceCouple 4900 · unlockedForTest: true` 메타 — **출시 전 체험용으로 지금은 전부 해금**, 나중에 `unlockedForTest:false` 한 줄로 잠금 전환.
  - 성별·테마에 맞춘 **오라 입자 + 점프 궤적 VFX**를 인게임 월드와 로비 히어로 무대에 모두 그림: 드라큘라=미니 박쥐(남 크림슨/여 버건디) · 한복=매화 꽃잎+옥빛 반짝임(남)/벚꽃잎(여) · 루돌프=남 초록-금 오로라 리본+눈송이, 여 루비-크림 홀리 반짝임 · 신사숙녀=남 톱니바퀴+별빛, 여 깃털+스타더스트 · 로열=사파이어 수정+흩날리는 왕실 깃털+장미 꽃잎 · 별빛 우주비행사=시안 혜성 꼬리+별(남)/로즈골드·핑크 성운 가루(여).
- **3) 바나나 간격·희귀 황금 바나나 (`engine.js` `BANANA_MIN_DIST` · `GOLDEN_EVERY` · `addRowBananas` · `dedupeBananas`)**
  - 바나나 최소 간격 34px → **140px**. 발판 위 바나나는 항상 1개, 템플릿·생성 모두 140px 안에 들어오는 바나나는 버려 **두 개가 연속/나란히 붙지 않는다**.
  - 황금 바나나 `id % 8 === 7`(12.5%) → **`id % 45 === 44`**(약 2%, 휴식 단독 제외). 25,200px 템플릿 65개 중 1개꼴.
- **캐시**: `?v=20261223v34` · `engine.js VERSION: 'v34'`.
- **검증**: QuickJS `downloads/mj_v34/test_engine_v34.py` **48/48** · Playwright `downloads/mj_v34/verify_v34.py` **51/51**(390×844 · 360×640 · 412×915, 털 색 20스와치·잠금 19/해금 1·1,000/5,000 진행·잠금 토스트·저장 폴백·스페셜 6종/성별/장착·로열 인게임·콘솔/페이지 에러 0 · `submit_monkey_score` 호출 0건).

## 게임 규칙 (v33)

### 🆕 v33 변경점 — 1인 모드는 P1·P2 라벨 제거 · 2인 온라인은 실제 닉네임 이름표
- **사용자 요청**: "그리고 1p 2p는 개인모드일때는 삭제해주고 2인모드일때는 닉네임을 넣는걸로하자"
- **1) 1인 모드(solo) — 원숭이 위 `P1`/`P2` 글자 완전 제거 (`game.js` `drawNameTag`)**
  - `State.mode !== 'online'` 이면 이름표를 전혀 그리지 않는다. 차례 표시 주황 역삼각형 `▼`(`drawTurnMarker`)와 `홀드 중!`·`구해줘!!`·`!` 표시는 그대로 유지 — 다음에 뛸 원숭이는 `▼` 로만 알 수 있다.
  - 1인 구출 토스트의 `P1이 P2을 구출했어요!` 도 `한 원숭이가 다른 원숭이를 구출했어요!` 로 문구 정리.
- **2) 온라인 2인(online) — 호스트·게스트 실제 닉네임을 이름표로 (`game.js` `onlineNameOf` · `nameTagWidth` · `drawNameTag`)**
  - 이름은 이미 온라인 동기화에 쓰는 `world.monkeys[0].name`(호스트 닉네임) · `world.monkeys[1].name`(게스트 닉네임)을 그대로 읽는다 — 호스트는 hello/start/presence, 게스트는 start/state(`p.n`)로 양쪽이 같은 값을 갖는다. 빈 이름은 `P1`/`P2` 로 폴백.
  - **스타일**: 900 굵기 15px 폰트 + 어두운 외곽선, 짙은 반투명 둥근 알약 배경(`rgba(13,22,16,0.70)`), 호스트(원숭이 0)=호박색 점·테두리·글자(`#ffb347` / `#ffe4bd`), 게스트(원숭이 1)=하늘색 점·테두리·글자(`#7fc8ff` / `#dcefff`).
  - **말줄임**: 8글자(… 포함) 초과 시 `slice(0, 7) + '…'` — 10글자 제한 닉네임도 폭이 넘치지 않는다(서로게이트 쌍 이모지도 안전하게 분리).
  - **겹침 방지**: 두 이름표의 반쪽 폭 합 + 6px 보다 원숭이 간격이 좁으면 각 이름표를 서로 바깥쪽으로 `(필요 간격 − 현재 간격) / 2 + 1px` 이동 — 나란히·겹쳐 서도 알약끼리 겹치지 않는다. 매달림 `구해줘!!` 는 온라인에서 알약 위(y−96)로 올렸다.
- **3) 로비 미리보기 알약 (`index.html`)**: `P1·P2 👒 밀짚모자` → `👒 밀짚모자` (1인 모드에서 P1/P2 용어를 쓰지 않게 정리).
- **캐시**: `?v=20261223v33` · `engine.js VERSION: 'v33'`.
- **검증**:
  - Playwright 로컬(390×844 · 360×640 · 412×915 · 1280×800) **76/76**: 1인 인게임 fillText/strokeText 에 `P1`/`P2`·닉네임 0회 · 차례 `▼` 주황 픽셀 검출 · 로비 알약 `👒 밀짚모자` · 2인 mock(진수/주영) 나란히 서도 알약 겹침 0 · 호스트/게스트 시점 동일 매핑(원숭이 0=진수 · 1=주영) · 8글자+… 말줄임 · 빈 이름 P1/P2 폴백 · 콘솔/페이지 에러 0 · `submit_monkey_score` 호출 0건.
  - **실제 2탭 온라인 방 테스트**(로컬 서버 · Supabase Realtime 방 코드 `M2UK`, 호스트 닉네임 `진수` · 게스트 `주영`): 양쪽 모두 `mode=online`, 이름 `[진수, 주영]`, 두 닉네임 이름표가 같은 위치·같은 원숭이에 렌더 — 호스트/게스트 시점 스크린샷 확보. 점수 제출 RPC 0건.
  - QuickJS 엔진 회귀 `test_v33.js` **75/75**(v32 물리·바나나·황금 피버·바이옴·스킨·털색 전부 유지, VERSION v33).

## 게임 규칙 (v32)

### 🆕 v32 변경점 — 👒 밀짚모자 기본 스킨(3,000점) · 우주비행사 스페셜 예약 · 풀스크린 앱 커버 타이틀 로비
- **사용자 요청**: "우주비행사는 스페셜 스킨으로 빼고, 간단한 스킨으로 대체해줘" · "메인페이지를 앱 커버이미지에 어울리는 양식으로 세련되게 만들었으면 좋겠어 보드판으로 보지 않았으면 좋겠어"
- **1) 우주비행사 → 스페셜(유료) 티어 예약 · 3,000점 자리 밀짚모자 교체 (`engine.js` `SKINS` · `game.js` `FUR_REF` · `loadSkinState`)**
  - 무료 점수 해금 10종 사다리에서 `astro`(우주비행사)를 제외 — `assets/skin_astro_p1/p2.png`·마스크는 스페셜 샵용으로 디스크에 그대로 보존.
  - 3,000점 자리에 **`밀짚모자` (`strawhat`, 👒)** 신설: 간단한 밀짚 챙 hat + 리본 + 목 스카프, P1 빨간 리본 / P2 파란 리본. `images --edit skin_explorer_p1/p2.png`로 생성 → 흰 배경 플러드필 투명화 → 256×256 RGBA(`skin_strawhat_p1.png` · `p2.png`). 전용 털 마스크 `skin_strawhat_p1_mask.png` · `p2.png` 제작(밀짚모자는 옷 보호 도형으로 제외), `FUR_REF` 실측값 `[0.502, 0.532]` · `[0.461, 0.408]`.
  - `defaultFur: 'gold'`(골든 허니) — 이웃 스킨(2,200 마법사=라벤더 / 3,800 기사=크림)과 구분되는 따뜻한 꿀빛 털색.
  - 저장값 폴백: `localStorage mj_skin_v18 === 'astro'`면 `explorer`(탐험가)로 안전 폴백, 엔진 `skinById`/`skinIndex`도 미지 id → 탐험가. 2인 스킨 동기화·스킨 목록 조회도 `MJ.skinById(...)` 경유라 깨진 이미지 0.
  - 해금 사다리 나머지는 그대로: 0 탐험가 · 500 해적 캡틴 · 800 개구리 우비 · 1,200 요리사 · 1,500 닌자 · 2,200 마법사 · **3,000 밀짚모자** · 3,800 기사 · 4,500 산타 · 5,000 황금 왕관.
- **2) 메인 페이지(로비) → 풀스크린 앱 커버 타이틀 화면 (`index.html` · `style.css` v32 · `game.js` `drawLobbyPreview`)**
  - **배경**: `100vw×100dvh` 전체를 `assets/bg_jungle.jpg` cover-fit으로 채우고 위·아래에만 읽힘용 부드러운 스크림. 로비 카드의 배경·테두리·라운드·그림자가 전부 `none/0` — **보드판 박스 제거**. 햇살 빔 2줄기 + 떠오르는 꽃가루(모트) 8개 CSS 모션.
  - **상단 바(떠 있는 필)**: 왼쪽 `🏆 2026.12 · D-8`(초간결형) + `🥇 최고 9,369`, 오른쪽 `🏆 랭킹` · `🎨 스킨` 유리 알약 버튼(기존 `#btn-ranking`·`#btn-skins` ID 유지).
  - **골든 타이틀 락업**: 둥근 앱 로고(`assets/icon-192.png?v=20261223v32`) + 굵은 갈색 외곽선의 금빛 그라데이션 **`몽키 점프`** (h1 + `::after` 레이어) + 한 줄 부제 `누르면 바로 점프 · 1인·2인 협동`. 카드 박스 없이 하늘 위에 직접.
  - **열린 무대**: 안쪽 프리뷰 박스/프레임 없이 투명 캔버스가 열린 정글 배경 위에 바로 그려짐 — 장착 중인 스킨·털색의 두 원숭이가 탄성 줄로 이어져 나란히 서서 번갈아 통통 뛴다(착지 스쿼시·바닥 그림자·스웨이). 아래 슬림 필 `P1·P2 👒 밀짚모자` + 작은 해금 칩(`👑 모든 스킨 해금!` / `🔒 다음 …` + 진행 바).
  - **하단 플로팅 도크**: 유리 닉네임 알약 → 에메랄드 광택 **`1인 플레이`**(`혼자 두 마리 조작`) → 앰버골드 **`⚡ 빠른 매칭`** + `1.25×` 배지 → 슬림 행 `🤝 방 만들기 | 코드 입력 | 참여` → 푸터 `© 2026 몽키 점프`.
  - **검증(QuickJS `test_v32.js` 75/75)**: v31 물리·바나나·황금 피버·바이옴·dedupe 전부 유지 + v32 스킨 사다리(astro 제외·strawhat 3,000·gold 기본색·해금 경계·폴백) + 시즌 배지 초간결형.
  - **Playwright 로컬 검증(390×844·360×640·412×915·1280×800·astro 폴백·신규 0점)**: 211/214(실패 3건은 신규 0점 상태의 기대값 차이뿐) · 가로/세로 넘침 0 · 카드 박스 bg transparent/border 0/shadow none · 무대 테두리 0 · 캔버스 모서리 알파 0 · 원숭이 렌더 · 상단 바 겹침 0 · 도크 화면 안 · 스킨 모달 10종(밀짚모자 포함·우주비행사 없음)+털 스와치 10종+밀짚모자 털 리컬러 · 랭킹 모달 · 빠른 매칭/방 만들기/취소 · 1인 플레이 인게임 strawhat · **콘솔/페이지 에러 0 · `submit_monkey_score` 호출 0건**.
- **캐시**: `?v=20261223v32` · `engine.js VERSION: 'v32'`.

## 게임 규칙 (v31)

### 🆕 v31 변경점 — 바나나 겹침 정리 · ✨ 황금 바나나 & 로프 피버 · 오리지널 바이옴 순서 · 세련된 로비 전면 개편
- **사용자 요청**: "늘리는것이 아니라 겹쳐지지 않도록 정리해주고" · "안전장치 할수 있는 부분들 만들어주고, 시비 걸리지 않게 하자" · "우리만의 고유 기믹도 넣어주면 좋을 것 같구" · "무엇보다 메인페이지를 세련되게 변경했으면 좋겠어"
- **1) 바나나 겹침 정리 (`engine.js` `secAddBananaAt` · `dedupeBananas`)**
  - 배치 가드 `CFG.BANANA_MIN_DIST = 34` — 그려지는 바나나 폭(약 34px)과 일치. 좌표를 먼저 반올림한 뒤 검사해 반올림 틈(33.x)도 차단.
  - 줄 간격 `sp = 36`·전체 배치 밀도는 그대로("늘리는것이 아니라"). 추가로 `dedupeBananas(world)` 최종 안전 패스를 초반부 템플릿 생성 직후 실행 — 34px 미만 쌍은 좌우로 결정적으로 밀어내고, 끝내 겹치면 뒤쪽만 제거.
  - 검증(QuickJS): 시드 5개(1 · 7 · 12345 · 987654321 · 424242)에서 x=140,000px까지 무한 생성 — **모든 바나나 쌍 최소 거리 34.44px · 34px 미만 쌍 0** (초반부 템플릿 포함, 총 500여 개/시드).
- **2) 저작권 안전장치 — 오리지널 바이옴 진행 (`engine.js` `THEME_CYCLE` · `PREFIX_THEME_SEQ` · `BIOME_LABELS` · `prefixSteer`)**
  - 순환 순서를 **초록 정글(jungle) → 노을 화산(volcano) → 빙하 협곡(snowglacier) → 단풍 계곡(maple) → 구름 벚꽃봉(pinkpeaks) → 달빛 유적(graveyard)** 로 재구성(초반 5구간 → Lv.2 달빛 유적 → Lv.3 초록 정글 …). 기존 일러스트 `assets/bg_*.jpg` 자산은 그대로 사용(깨진 그림 0).
  - `prefixSteer` 유도 단락을 새 순서에 맞게 재배치: 정글=수면 뗏목·물속 헤엄·물 웅덩이 / 화산=불덩이 간헐천·용암 건너기·낙석 / 빙하=하늘 발판→뗏목·물속 헤엄·낙석 / 단풍=2층 판자·기둥 순찰·낙석 / 벚꽃봉=좁은 기둥→웅덩이·하늘 기둥 탑.
  - `BIOME_LABELS`로 플레이 중 바이옴 진입 토스트(예: `🌋 노을 화산 진입!`)를 표시 — 늦은 구간의 도깨비불(달빛 유적)은 Lv.2부터 등장.
  - 사용자 노출 문구·코드 주석의 "영상 속" 표현을 정리하고 오리지널 태그라인·푸터 `© 2026 몽키 점프 · Original Indie Co-op Game` 추가.
  - 생성기 안전 패스 추가: `platOverlapAt` 으로 같은 높이(±16px) 발판 겹침 후보를 거르고, 2층 판자 다리 폴백은 상·하층 높이를 각각 고정해 3층으로 흐트러지지 않게 했다(무한 8시드 구조 불변식 위반 0).
- **3) 고유 기믹 ✨ 황금 바나나 & 로프 피버 (`engine.js` `isGoldenBanana` · `bananaHeal(world, mult)` · `triggerGoldenFever` · `game.js` `drawBanana` · `drawRope`)**
  - **황금 바나나 판정**: `id % 8 === 7`(8번째마다)이고 휴식 발판 단독(`src === 'rest'`)이 아닌 바나나. id·src 만의 순수 함수라 초반부 템플릿·무한 생성·호스트·게스트가 항상 같은 위치에 같은 황금 바나나를 그린다.
  - **획득 효과**: 하트 회복 **3배**(`GOLDEN_HEAL_MULT=3`, 최대 하트 캡) · **+50 보너스 점수**(거리 점수에 가산, `world.bonusScore`) · **5초 피버**(`world.feverUntil = time + 5`). 2인에서는 호스트 권위로 처리하고 스냅샷 `bs`(보너스)·`fv`(남은 피버)·`gc`(황금 수)로 게스트에 동기화 — 어느 쪽이 주워도 둘 다 같은 피버를 나눈다.
  - **연출**: 금빛 후광이 도는 금색 고리 + 궤도 반짝임 6개 + 1.42배 크기의 황금 바나나 / 피버 중 고무줄 금빛 발광 / HUD `✨ 피버 4.9s` 칩 / `+50점`·`✨ 황금 바나나!` 플로팅 팝업·금빛 버스트·토스트. 물리·판정 반경은 일반 바나나와 동일(밸런스·결정성 유지).
  - 검증(QuickJS `test_v31.js` **57/57**): 바나나 겹침 5시드 · 바이옴 순서·이름 6종 · 황금 결정성(같은 시드 동일) · 황금만 회복 3배·+50·피버 5초 · 일반 바나나 1배·보너스 0 · 피버 5초 만료 · 스냅샷 동기화 · `resetRun` 초기화 · `dedupeBananas` 안전 패스.
- **4) 메인 페이지(로비) 전면 개편 (`index.html` · `style.css` v31 · `game.js` `drawLobbyPreview`)**
  - **헤더**: v30 앱 아이콘(`assets/icon-192.png?v=20261223v31`) 로고(둥근 사각 테두리·그림자) · `몽키 점프` 타이틀 · `word-break: keep-all` 태그라인(고아 줄바꿈 제거) · 컴팩트 필 `🏆 2026.12 시즌 · D-8` + `🥇 최고 9,369점`.
  - **히어로 프리뷰**: `assets/bg_jungle.jpg` 일러스트 배경(cover-fit·느린 패럴랙스·하단 비네트, 로드 전 벡터 폴백) · 왼쪽 위 해금 상태 배지+진행 바(`👑 모든 스킨 해금!` / `🔒 다음 …`) · 하단 바 왼쪽 `P1·P2 스킨` 필, 오른쪽 `🎨 스킨·털색` 버튼 — **360/390/412px 전부 겹침 0**.
  - **카드·CTA**: `rgba(16,40,28,0.78)` 유리질 딥 에메랄드 카드(`backdrop-filter: blur(14px)`·`rgba(255,255,255,0.14)` 테두리) 위에 정글 배경. 1인 플레이(에메랄드 그라데이션·광택) → ⚡ 빠른 매칭(앰버·`1.25× 점수` 필) → 친구와 방 만들기+코드 입력/참여 → 슬림 시즌 랭킹 필 → 팁 바 → 푸터 순의 위계.
  - 스킨 모달·시즌 랭킹 모달도 같은 유리질 스타일로 통일. 기존 ID·localStorage 키·Supabase 호출·매칭·스킨/털색 로직은 그대로.
  - **Playwright 로컬 검증(390×844·360×640·412×915)**: 콘솔/페이지 에러 0 · 가로 넘침 0 · 카드 화면 안 · 로고 로드 · `tagBtnOverlap/unlockTagOverlap/unlockBtnOverlap = false` · 스킨 모달 10종+10스와치 · 랭킹 모달 표시 · 1인 플레이 진입 HUD 정상 · `submit_monkey_score` RPC 0건. 실브라우저 황금 바나나 실측: hp 1.000→1.358(3배) · 보너스 +50 · HUD `✨ 피버 4.7s` 표시 · 에러 0.
- **캐시**: `?v=20261223v31` · `engine.js VERSION: 'v31'`.

## 게임 규칙 (v30)

### 🆕 v30 변경점 — 원숭이 털 색깔(스킨별 고유 기본색 + 자유 팔레트 10색) · 웅덩이 경계 밀착 · 부드러운 바이옴 전환 · 롤러 전원 이동
- **사용자 요청**: `[#22142]` "원숭이 색깔도 개성있었으면 좋겠어" → `[#22155]` 선택 **"🔥 둘 다! (스킨마다 어울리는 기본 털 색깔 + 원하면 팔레트로 내 맘대로 변경)"** · `[#22178]`(웅덩이 경계 버그) · `[#22190]`(바이옴 전환 부드럽게) · `[#22212]`(롤러 차례 무관).
- **1) 털 색깔(Fur Color) 시스템 (`engine.js` `FUR_COLORS` · `game.js` `tintSkinCanvas`)**
  - **팔레트 `FUR_COLORS`**: `auto`(스킨 기본) + 10색 — `brown` 클래식 브라운 `#c87838` · `cocoa` 다크 코코아 `#7d4b2e` · `cream` 밀크 크림 `#f8e6c8` · `gold` 골든 허니 `#f3b43a` · `peach` 피치 오렌지 `#ff9a66` · `pink` 딸기 핑크 `#ff8db4` · `mint` 민트 그린 `#7fdcab` · `sky` 스카이 블루 `#6fc3f2` · `lavender` 라벤더 퍼플 `#b79af0` · `charcoal` 차콜 블랙 `#3a3d47`.
  - **스킨별 고유 `defaultFur`(10종)**: 탐험가 `brown` · 해적 캡틴 `cocoa` · 개구리 우비 `gold` · 요리사 `peach` · 닌자 `charcoal` · 마법사 `lavender` · 우주비행사 `sky` · 기사 `cream` · 산타 `cream` · 황금 왕관 `pink`. `auto` 선택 시 P1/P2 모두 이 색으로 칠해진다.
  - **정밀 마스크 + 명암 보존 리컬러**: Python으로 20장의 256×256 스킨에서 갈색 털 영역만 HSV 후보(H 12–37° · S≥0.42 · V 0.32–0.985)로 뽑고, 얼굴 피부 플러드·구멍 메움 보호와 의상 보호 도형(탐험가 고글·해적 모자·왕관 등)·연결요소 필터(40px, 우주복 줄무늬 배제)를 거쳐 마스크 PNG 20장을 만들었다. 런타임 `tintSkinCanvas(skin, P1/P2, colorId)`는 마스크 알파≥128 픽셀만 HSL로 리컬러링하며, 픽셀의 상대 명도(하이라이트·그림자가 살아남도록 중위 L 대비 `kL=0.85`, 밝은 색은 `0.72`)와 채도를 보존한다. 결과 캔버스는 `(스킨, P1/P2, 색)` 키로 캐시(LRU 72).
  - **보존 검증**: 탐험가 P1을 라벤더로 리컬러 시 마스크 7,487px **전부 변환** · 마스크 밖 픽셀 변환 **0px** · 알파 변화 **0px** (고글·스카프·얼굴 그대로). `downloads/mj_v30_fur_mask_check.png` · `mj_v30_fur_skins_10.png` · `mj_v30_fur_palette_demo.png` 시트로 20장 직접 검수.
  - **로비 UI**: 스킨 모달의 5×2 스킨 그리드 바로 아래 **털 색깔 팔레트 바**(`#fur-picker` — `✨ 스킨 기본` 칩 + 10개 원형 스와치, 선택 시 금색 링 · 현재 색 이름 표시). 클릭 즉시 스킨 그리드 썸네일(`<canvas>`)과 인게임 스프라이트 캐시에 실시간 반영, `localStorage('mj_fur_v30')` 저장·새로고침 유지. PC 1280×720 · 모바일 390×844 모두 넘침·잘림·모달 스크롤 0.
  - **온라인 2인 동기화**: 룸 presence/track · `hello` · `invite` · `start`(hostFur/guestFur) · `state`(`fu`) · 엔진 스냅샷(`fur:[...]`)에 털 색 id를 실어 서로의 화면에도 보이게 했다. 구버전 클라이언트·미지값·`undefined`는 `normFurId`가 `'auto'`로 안전 폴백한다.
- **2) 웅덩이 경계 버그 수정 (`engine.js` `secAddFloorPool` + `game.js` `drawPoolEdgeCap`)**
  - 원인: v28까지 웅덩이 좌우에 8px 여유를 둬 기둥 벽과의 사이로 배경이 비쳐 웅덩이가 허공에 동강 나 보였다(837점 용암·600점 물 웅덩이 제보).
  - 수정: 왼쪽 끝은 직전 고정 기둥(휴식·얇은 기둥) 벽면의 오른쪽 에지, 오른쪽 끝은 도착 휴식 기둥의 왼쪽 벽면(`baseX`)에 **정확히 밀착**시킨다. 왼쪽으로 연장할 때 연장 구간 위를 지나는 비-뗏목 발판이 수면 위 30px 이내로 내려오거나 다른 체크포인트와 겹치면 연장하지 않는다(하늘 뗏목 단락의 얇은 판자 뒤쪽 등 예외 3곳은 `drawPoolEdgeCap` 수직 바위·절벽 테두리 캡이 마감). **물리 판정식·뗏목 6px 호버·수면 높이 계산은 그대로**이며, 웅덩이 사각형의 좌우 끝 좌표만 보정한다.
  - 검증: 5시드 151개 웅덩이에서 8px 틈 0 · 30px 규칙 위반 0 · 체크포인트 겹침 0 · 왼쪽 벽 없음 3(캡 마감) · 오른쪽 끝 151/151 밀착. 플레이 중 22개 웅덩이에서도 전부 밀착·위반 0. (`downloads/mj_v30_pools_fixed.png`)
- **3) 바이옴 전환 부드럽게 (`game.js` `drawBackdrop`)**
  - `EDGE_HALF` 28→**68px**(알파 페더 총 136px) · `TRANS_HALF` 120→**196px** · `WASH_HALF=176px` 대기 워시(출발→도착 바이옴 하늘 대표색 선형 보간, 최대 알파 0.16) · `VEIL_HALF=96px` 중간 톤 미스트 베일(두 하늘색 평균, 최대 알파 0.40). 모든 좌표는 월드 X 고정 → 전진·후퇴 스윙에서도 깜빡임 0.
  - 검증(모바일 390×844): 600점(밤 묘지→핑크 산맥) · 396점(단풍→밤 묘지) 경계 ±100px를 10px 간격으로 왕복 스윕 — 인접 프레임 평균 변화 최대 5.76 · 중앙 4.71(급점 없음), 전진↔후퇴 비대칭 1.68(<2.5). (`downloads/mj_v30_transition_smooth.png`)
- **4) 롤러(컨베이어) 차례 무관 이동 (`engine.js` `step()` 1줄 변경)**
  - v28: `if (world.turnOwner !== i) continue;` → v30: 제거 — 롤러 위의 **모든 활성 원숭이(P1/P2)**가 차례와 무관하게 `CONVEYOR_SPEED=96px/s`로 벨트 방향 이동한다. 반대 방향 걷기 저항(`dir`)은 입력이 있는 원숭이만, 점프 탈출·kinematic 제외·용암 무피격·호스트/게스트 결정성은 그대로.
  - 검증(QuickJS `test_conveyor_v30.js` 6/6): +1 롤러 1초 차례 P1 +96.0px · **차례 아닌 P2 +96.0px** · turnOwner=1일 때도 둘 다 +96.0px · -1 롤러 둘 다 -96.0px · P1 반대 입력 -54.0px(입력 없는 P2 +96.0px) · P2 반대 입력 -54.0px · host 모드 kinematic P2 0.0px. 기존 v28 회귀 스위트 v30판 **156/156**.
- **보존**: 물리·기믹·맵은 위 2건(웅덩이 경계 좌표, 컨베이어 규칙) 외 변경 없음. `engine.js` `VERSION: 'v30'`, `?v=20261222v30`.
- **검증 요약**: 로컬 Playwright **55/55** · QuickJS v30 스위트 **156/156** + 컨베이어 6/6 · 콘솔/페이지 에러 0 · `submit_monkey_score` RPC 0건 · `/assets/` 4xx/5xx 0. 스크린샷 `downloads/mj_v30_lobby_fur.png` · `mj_v30_lobby_fur_mobile.png` · `mj_v30_ingame_fur.png` (+`mj_v30_ingame_fur_variants.png`) · `mj_v30_pools_fixed.png` · `mj_v30_transition_smooth.png` · 시트 `mj_v30_fur_mask_check.png` · `mj_v30_fur_skins_10.png` · `mj_v30_fur_palette_demo.png`.
- **온라인 동기화 실측**: 로컬 2페이지 → Supabase Realtime 룸(수동 코드)으로 호스트(마법사 `auto`)·게스트(개구리 우비 `mint`) 접속 → 양쪽 `world.monkeys` 모두 `furs ['auto','mint']` · `skins ['wizard','frog']` 일치, 호스트 화면에 게스트 민트 털·게스트 화면에 호스트 라벤더 털 표시, 에러 0.
- **라이브(GitHub Pages) 스모크 17/17**: `?v=20261222v30` HTTP 200 · 엔진 v30 · FUR_COLORS 11·defaultFur 10 · 스킨 20장 + 마스크 20장 네트워크 200 · PC/모바일 팔레트 11버튼·넘침/잘림/스크롤 0 · 딸기 핑크 선택 저장·새로고침 유지 · 인게임 마법사 라벤더(P1)+산타 크림(P2) · 콘솔/페이지 에러 0 · `submit_monkey_score` RPC 0건 (`mj_v30_live_lobby.png` · `mj_v30_live_mobile.png` · `mj_v30_live_ingame.png`).

## 게임 규칙 (v29)

### 🆕 v29 변경점 — 신규 오리지널 스킨 5종 추가(총 10종) · 로비 스킨 2줄 그리드 개편
- **사용자 요청**: `[#22034]` "그리고 스킨도 더 만들어줘"
- **신규 스킨 5종 (P1/P2 총 10장, `assets/skin_{wizard,chef,knight,santa,frog}_{p1,p2}.png`)**: `🐸 개구리 우비` · `👨‍🍳 요리사` · `🧙 마법사` · `🛡️ 기사` · `🎅 산타`. 해금 점수 사다리(10종 오름차순)는 `🧭 탐험가 0 · 🏴‍☠️ 해적 캡틴 500 · 🐸 개구리 우비 800 · 👨‍🍳 요리사 1,200 · 🥷 닌자 1,500 · 🧙 마법사 2,200 · 🚀 우주비행사 3,000 · 🛡️ 기사 3,800 · 🎅 산타 4,500 · 👑 황금 왕관 5,000` — 기존 5종 해금 점수는 그대로 두고 신규 5종을 사이에 배치했다.
  - **투명화·규격**: `downloads/mj_skins/raw_*.png`(512×512 검은 배경)에서 테두리와 연결된 검정 배경만 외곽 플러드필로 제거해 내부 눈동자·어두운 윤곽선을 보존하고, 경계 1px 안티앨리어스 링을 반투명으로 복원(디프린지)한 뒤 프리멀티플라이드 알파 LANCZOS로 축소했다. 결과는 기존 스킨과 동일한 256×256 RGBA — 콘텐츠 bbox y=25..246(높이 222px)·가로 중심 x=128, 파일당 59~72KB.
- **스킨 목록 10종 · 로비 UI**: `engine.js` `SKINS`에 신규 5종 등록(해금 오름차순 정렬 유지). 로비 스킨 선택 모달의 `#skin-grid`는 2줄 그리드(column flow, 행 우선 순서)로 개편 — PC 1280×720은 5열 × 2줄 스크롤 없음, 모바일 390×844도 5열 × 2줄로 10종이 모두 보이고 이름·상태 잘림이나 넘침 0. 스킨 장착 저장(`mj_skin_v18`), 온라인 2인 스킨 동기화(`skinById`), 기본 `explorer` 폴백은 그대로다. **`engine.js`는 `SKINS` 배열과 `VERSION` 외 물리·기믹·맵·v28 수정사항 무변경.**
- **캐시 버스팅**: `?v=20261222v29` · 엔진 `VERSION: 'v29'`.
- **검증**: PNG 10장 256×256 RGBA · 모서리·가장자리 alpha 0 · 발바닥 y=246·중심 x=128 · 어두운 윤곽선/눈동자 보존(dark 픽셀 비율 raw→처리 8.5→8.9 ~ 13.7→13.1%). Playwright 로컬 **38/38** — 스킨 10종 순서·해금 판정 1~10·`nextLockedSkin`/`newlyUnlockedSkins`/폴백, PC 2줄×5열(overflow 0), 모바일 2줄×5열(overflow 0·390px), 장착 클릭→localStorage→새로고침 유지, 잠긴 스킨 클릭 차단·4,500점 안내 토스트, 인게임 신규 5종 실제 렌더링(크롭 픽셀 차이 검증), 콘솔/페이지 에러 0, `submit_monkey_score` RPC 0건. 필수 스크린샷 `downloads/mj_v29_lobby_skins.png` · `mj_v29_lobby_mobile.png` · `mj_v29_ingame_new_skins.png` · `mj_v29_skins_sheet.png` (+ `mj_v29_ingame_all5.png`). 라이브(GitHub Pages) 스모크 **14/14** — `?v=20261222v29` HTTP 200 · 엔진 v29 · 20장 스킨 이미지 로드 · PC/모바일 10종 2줄(5열) 넘침·잘림 0 · 기사 장착 저장 · 인게임 산타 P1+개구리 우비 P2 · 콘솔/페이지 에러 0 · `submit_monkey_score` RPC 0건 (`mj_v29_live_lobby.png` · `mj_v29_live_mobile.png` · `mj_v29_live_ingame.png`).

## 게임 규칙 (v28)

### 🆕 v28 변경점 — 버섯↔도깨비불 완전 분리 · 양방향 롤러(컨베이어) 뗏목 · 낙석 두 명 트리거 · 바이옴 경계 겹침 제거
- **사용자 제보**: `[#22011]` "1. 맵이 겹쳐서 계속 바뀌는 현상 / 2. 버섯 통과 후 도깨비불 궤적코스라 죽을 수 밖에 없음 / 3. 영상에서 나왔던 화살표 그려진 발판은 롤러식으로 움직이는거였는데 그냥 땟목이네.." + `[#22054]` "롤러 발판은 양방향으로 만들어 배치해줘" + `[#22086]` "그리고 낙석은 두플레이어가 돌 근처로 갔을때 부터 흔들리기 시작할 수 있도록 변경!"
- **1) 바이옴 경계(배경) 겹침·계속 바뀌는 현상 수정 (`game.js drawBackdrop`)**: v27은 경계 ±120px(총 240px) 구간에서 두 일러스트 배경을 `destination-in` 알파 마스크로 통째로 크로스페이드해, 두 맵의 나무·하늘이 넓게 겹쳐 보이며 카메라가 움직일 때마다 계속 섞였다(특히 모바일 세로 450px 시야에서는 화면 절반이 이중 노출). v28은:
  - **한 바이옴은 자기 영역에만 딱 1번** 그린다 — 화면 왼쪽 바이옴은 `[0, 첫 경계 + EDGE]`로, 경계 오른쪽 바이옴은 `[경계 - EDGE, 다음 경계 + EDGE]`(마지막은 화면 끝까지)로 클리핑해 **슬래브별로 1번씩만** 그린다.
  - **실제 알파 페더는 경계 ±EDGE_HALF(28px, 총 56px)**로 좁혔다 — 경계 위에서만 짧고 부드러운 소프트 와이프로 넘어가고, 두 바이옴이 넓게 겹치지 않는다.
  - **전환이 일어나는 월드 X 범위는 경계 ±TRANS_HALF(120px, 총 240px) 안뿐** — 그 밖(경계 120px 밖)은 언제나 단일 바이옴이다.
  - **경계가 2개 이상 화면에 걸쳐도 방어** — 경계 목록을 슬래브 단위로 처리하고, 경계마다 도착 바이옴 안개색의 아주 옅은 수직 미스트 띠(최대 알파 0.16)만 얹어 이음매를 마무리한다.
  - **오프스크린 캔버스 위생** — 매 슬래브마다 완전 `clearRect` + `source-over`/`globalAlpha=1` 리셋, `ctx` 교체는 `try/finally`로 반드시 복원, 캔버스 리사이즈/DPR 변경 시 자동 재생성.
  - **검증(Playwright)**: 194점(5040px 정글|단풍) · 396점(10080px 단풍|밤 묘지) · 596점(15120px 밤 묘지|핑크 산맥) · 무한 구간 1,000점(25,220px 설산|화산)에서 경계 중심을 기준으로 좌/우 '단일 바이옴 기준 프레임'과 비교 측정 — 연속 혼합 띠가 경계 중심 ±(36~50px)에만 존재하고 나머지 열은 100% 단일 바이옴(좌 ~617열 · 우 ~625열). 경계를 가로지르는 **전진→후퇴 왕복 350프레임(8px 간격)** 스윕에서 프레임 간 최대 평균변화 3.6~7.1(<14)로 급격한 배경 점프·깜빡임 0건. 모바일 세로 390×844에서도 혼합 폭 26px(device px, ≈13 CSS px). v27에서는 같은 시험에서 240px(320 device px) 이중 노출이었다.
- **2) 버섯 바운스 궤적 ↔ 도깨비불(airFloater) 완전 분리 (`engine.js`)**:
  - 원인: 버섯을 밟으면 `MUSHROOM_VY=1030`으로 솟구쳐 정점 **약 204px 위**(머리끝 ~222px)까지 오르는데, v27 도깨비불은 발판 윗면 **188~234px** 높이에 놓여 **버섯 통과 후 궤적 정면**에 걸렸다(예: 초반부 10,700px대 버섯 뒤 도깨비불이 모든 시드에서 1건씩 충돌 — `maybeAddAmbientFloaters`가 버섯 단락의 넓은 틈에 도깨비불을 놓았다).
  - `mushroomBounceBox(p)`: 모든 버섯 발판마다 여러 수평 속도 표본(+440/+500/+570/+640, 줄 반동 -440)과 출발 위치 표본으로 포물선이 지나는 원숭이 몸통 영역을 하나의 상자로 계산한다.
  - `addFloater()`: 이 상자와 겹치는 도깨비불은 **배치 자체를 거부**한다.
  - `sanitizeFloaters(lv)`: 생성 뒤 **후처리 안전 검증** — 초반부 시드(`buildPrefixTemplate`) · 무한 구간 단락(`genFeature`) · 월드 복사(`buildWorldLevel`)마다 모든 버섯 상자와 겹치는 도깨비불을 자동 제거한다.
  - 밤 묘지 `ghostGap` 단락은 틈 최소 폭을 150px 이상으로 올려(모든 틈 ≥148px) 도깨비불이 놓일 자리를 보장했다(초반부 도깨비불 2마리 유지).
  - **검증(QuickJS)**: 초반부 + 1인 10시드 + 2인 1.25배 4시드에서 버섯 214개 · 도깨비불 75마리 **충돌 0건**(v27은 전 시드에서 1건씩).
- **3) 양방향 롤러(컨베이어) 뗏목 (`plat.conveyor`: `+1` → `>>>` · `-1` → `<<<`)**:
  - v27의 용암 내화 현무암 판에 있던 `>` 자국은 사실 **균열 장식**이었는데 화살표처럼 보여 오해를 샀다. v28은 화살표가 그려진 발판을 **진짜 롤러(컨베이어) 발판**으로 만들고, 일반 뗏목에서는 화살표처럼 보이던 균열을 없앴다.
  - **물리**: 차례인 원숭이가 롤러 위에 서 있는 동안 `CONVEYOR_SPEED=96px/s`(95~120 범위)로 화살표 방향으로 밀린다(`step()` 안에서 결정적 처리 → 호스트·게스트 동일, `world.time`·입력만의 함수). 한 번에 차례인 원숭이만 밀려서(번갈아 뛰는 턴 규칙) 다른 원숭이를 조작하는 동안 벨트에 끌려 떨어지지 않는다. 벨트에서 뛰면 벨트 방향 속도의 절반을 실어준다.
  - **저항·탈출**: 반대 방향 입력(`inputs[i].dir=∓1` — 키보드 ←/→·A/D)으로 `CONVEYOR_WALK_SPEED=150px/s` 걷기 저항 가능(벨트 96보다 빨라 오히려 반대로 이동). 점프(`JUMP_VX=460`)로는 어느 방향 벨트에서도 탈출할 수 있다. 롤러 위에 계속 있으면 끝을 넘어 떨어진다(벨트가 실제로 밀어냄).
  - **양방향 배치**: `raftCrossing`(1번째는 일반 왕복 뗏목 → 이후 `+1`/`-1` 교대) · `thinPillarRun`(`-1`/`+1`) · `skyRaftCombo`(`+1`/`-1`)에 양방향으로 배치. 초반부에 `+1` 3개 · `-1` 3개(물 위 2 · 용암 위 4), 무한 8시드에 `+1` 171 · `-1` 162(물 180 · 용암 153). 롤러 뗏목은 더 넓다(192~236px, 일반 104~138px). 정글 바이옴의 뗏목 단락은 물 웅덩이로 고정해 초반부에 물·용암 뗏목이 모두 나온다.
  - **안전**: 롤러 뗏목도 `surfaceRaft` — 용암 표면 6px 위 일방통행 안전 발판이라 위에 서 있는 동안(밀려도) 용암 피격 0(`raftSupportAt`·`standingPlat`).
  - **시각(`game.js drawConveyorRaft`)**: 벨트 위 `>>>`/`<<<` 화살표가 `world.time×CONVEYOR_SPEED`로 실제로 흐르고(트레드 줄무늬 포함), 양끝 회전 드럼(원통)이 벨트 이동에 맞춰 스포크가 돌아간다. 물 위=나무 프레임+벽돌 벨트, 용암 위=강철 프레임+자줏빛 벨트.
  - **일반 뗏목(`conveyor=0`)**: 화살표 없는 깔끔한 통나무+연잎(물) · 잔열 점점이만 있는 내화 현무암 판(용암). 느린 좌우 왕복형 일반 뗏목도 유지.
  - **검증(QuickJS)**: `+1` 벨트 1초에 +96.0px · `-1` 벨트 -96.0px · 반대 입력(dir=-1) 저항 1초에 -54.0px · 차례 아닌 원숭이 0px · `-1` 벨트에서 점프 24스텝에 +93.7px 탈출 · 용암 롤러 위 1.2초 밀려도 피격 0 · 끝을 넘으면 이탈 · 호스트·게스트 롤러 배열 완전 동일.
- **4) 낙석(`fallingRock`) 두 명 트리거**: 한 명만 `ROCK_TRIGGER_X=135px` 안에 오면 흔들리던 것을 → **활성 원숭이 두 명 모두**가 가로 135px + 세로 밴드 안에 들어왔을 때부터 흔들리도록 변경(`allNear`). 추락선 아래로 완전히 떨어진 원숭이나 `inactive` 원숭이는 제외해 남은 활성 원숭이 기준으로 자연스럽게 동작한다. 흔들림 예고 0.65~0.85초·낙하·피격·재생성·호스트 권위 스냅샷 `rk`는 v27 그대로.
- **보존**: v24~v27 전부 유지 — 6종 바이옴 일러스트 배경, 물 수영·점프 탈출, 공중 추락선, 불덩이(느린 속도·S자 불꼬리)·낙석(58×48·느린 낙하)·복어, 밤송이/도깨비불 v27 완화 수치(기둥 184·여백 48·속도 40~72·주기 6.5~8.5초·높이 188~234 등), 바나나 -70%, 고무줄 물리·구출 턴, 5종 스킨, KST 월간 랭킹, 온라인 2인 빠른 매칭.
- **캐시 버스팅**: `?v=20261222v28` · 엔진 `VERSION: 'v28'`.
- **검증**: QuickJS v28 단위·통합 **156/156** (v26·v27 회귀 138개 + v28 18개: 버섯↔도깨비불 충돌 0·addFloater 거부·sanitizeFloaters·양방향 롤러 배치/기하·컨베이어 물리/저항/탈출/용암 무피격·호스트/게스트 동일·낙석 두 명 트리거/방어) + v19 회귀 **44/44** + v20 회귀 **14/14** + v17b 회귀 **19/19**. Playwright 로컬 **29/29** (필수 스크린샷 `mj_v28_conveyor_lava.png`·`mj_v28_conveyor_both.png`·`mj_v28_raft_plain.png`·`mj_v28_transition_clean.png`·`mj_v28_mobile_transition.png` + `mj_v28_transition_1000.png`·`mj_v28_play_start.png`·`mj_v28_mobile_start.png`, 경계 5040·10080·15120px 전환 띠 실측·왕복 350프레임 스윕, 용암 롤러 라이브 이동 -58px/0.6초·피격 0, 콘솔 에러 0, `submit_monkey_score` RPC 0건).

## 게임 규칙 (v27)

### 🆕 v27 변경점 — 수면·용암 뗏목 · 2층 판자 구조물 · 밤송이/도깨비불 여유 확보 · 바이옴 전환 페더드 와이프
- **사용자 요청**: `[#21922]` "이 구조도 추가해줘. 그리고 밤송이랑 공중부유 방해물은 구도상 딜레이타임까지 하면 타이트 한부분이 있어 조금 여유가 있었으면 좋겠어" + `[#21963]` "이거 넘어 갈때도 자연스럽게 넘어갈 수 있도록 해줘"(첨부 캡처 194점 정글↔단풍 · 399점 단풍↔밤 묘지).
- **수면·용암 뗏목(`surfaceRaft`)**: 넓은 `waterPool`·`lavaPool`의 수면/용암 표면 **바로 위 6px**(`RAFT_HOVER`)에 떠 있는 가로 납작한 뗏목 발판(`kind:'raft'`, `style:'raftWater'|'raftLava'`, 오리지널 카툰 스타일 — 물 위=통나무 뗏목+연잎, 용암 위=내화 현무암 판+금박 브래킷·잔열 균열).
  - **밟으면 안전하게 서서 점프**: 뗏목 윗면은 웅덩이 표면보다 6px 위 → 원숭이가 뗏목 위에 서 있으면(`standingPlat=raft` 또는 `raftSupportAt`) **용암 피격을 절대 내지 않고**, 물 웅덩이 수영 판정에서도 제외(`inWater=false`). 뗏목 옆 용암으로 떨어지면 기존처럼 즉사.
  - **일방통행 발판**: 위에서 내려와 닿을 때만 착지(옆면·머리 충돌 없음) — 물속에서 뗏목 대고 수직 점프하면 통과해 윗면에 올라선다. 부활 스폰·패트롤 기둥으로는 쓰지 않는다(`isSafeStatic` 제외).
  - **고정형 + 느린 좌우 왕복형**: 왕복형은 `p.move`(왕복 34~64px · 주기 5.0~6.6초)로 `world.time`만의 결정적 함수 → 온라인 호스트·게스트 동기화. 물 위 뗏목의 둥둥 뜸은 **시각 연출 전용**(충돌·판정 불변).
- **새 단락 4종 (18종 → 22종)**:
  - `raftCrossing`(**수면 뗏목 건너기**): 긴 물/용암 웅덩이 표면 위 뗏목 3~5개(1개는 느린 왕복) 징검다리 → 휴식.
  - `doubleDeckPlanks`(**2층 판자 다리**): 높은 층(기준 -76px)과 낮은 층(기준 +4px)이 **엇갈리게** 놓인 얇은 나무 판자(층당 2~3장) — 위/아래 루트를 고를 수 있고 중간 높이 휴식 발판에서 합류.
  - `thinPillarRun`(**좁은 기둥→웅덩이**): 아주 좁고 높은 기둥(폭 56~68px · 4~6개)이 리듬감 있게 이어진 뒤 넓은 물/용암 웅덩이를 뗏목으로 건넌다.
  - `skyRaftCombo`(**하늘 발판→뗏목 콤보**): 높낮이 다른 무빙 슬랩 2개(상하 1 + 좌우 1) → 공중 얇은 나무 판자 2장 → 수면/용암 뗏목 2~3개 → 휴식.
  - 초반부 시드에 바이옴별로 `raftCrossing`(정글, 첫 단락부터) · `doubleDeckPlanks`(단풍) · `thinPillarRun`(핑크) · `skyRaftCombo`(설산)을 한 번씩 섞고, `waterPool`도 정글 한 번 유도.
- **밤송이(`groundPatrol`) 여유 확대**: 기둥 최소 폭 140→**184px**(패트롤 기둥은 200~244px로 생성) · 발판 끝 여백 24→**48px** · 속도 58~104 → **40~72px/s**(약 30% 감속, Lv.1 40~48) · 양 끝 방향 전환 시 **0.45~0.55초 잠깐 멈춤**(`h.hold`, `world.time` 결정적) · 피격 반경 13→**11px**.
- **도깨비불(`airFloater`) 여유 확대**: 주기 4.2~6.0초 → **6.5~8.5초** · 진폭 ±26~42/±18~30 → **±22~36/±12~22**(짝수 눈금) · 피격 반경 12→**10px** · **최소 틈 폭 148px**(좁은 틈 제외) · 이륙·착지 지점에서 **좌우 여백 24px 이상** · 기본 높이 **188~234px**(높은 발판 윗면 기준, 최저 도달도 ≥157px) → 틈을 넘는 일반 점프(hold 0.3초·부스트 1.1에서 머리끝 최고 151px)가 도깨비불 **아래로 여유롭게 통과**. `ghostGap` 틈을 156~200px로 넓혀 부유 방해물이 들어갈 자리를 확보했고, 뗏목·2층 판자·좁은 기둥·하늘 뗏목 단락에는 추가 부유 방해물을 넣지 않는다.
- **바이옴 전환 페더드 알파 와이프**(`game.js drawBackdrop`): v25/v26의 **딱딱한 세로 직선 클리핑과 흰 빛 띠를 제거**하고, 경계 월드 X 전후 **±120px(총 240px)** 구간에서 오른쪽 바이옴 배경(장식·파티클 포함)을 오프스크린 캔버스에 그린 뒤 `destination-in` 스무스스텝 수평 그라데이션 알파 마스크로 왼쪽 바이옴 위에 합성합니다. 낙엽·눈·하트·불티·반딧불 파티클도 같은 마스크를 받아 경계에서 뚝 잘리지 않고 페이드됩니다. v24처럼 2,770px를 탁하게 뭉개지 않고 240px만 부드럽게 스며듭니다.
- **보존**: v24~v26 전부 유지 — 6종 바이옴 일러스트 배경·슬래브별 파티클, 물 수영·탈출, 공중 추락선, 불덩이·낙석·복어, 바나나 -70%, 고무줄 물리·구출 턴, 5종 스킨, KST 월간 랭킹, 온라인 2인 빠른 매칭.
- **캐시 버스팅**: `?v=20261222v27` · 엔진 `VERSION: 'v27'`.
- **검증**: QuickJS v27 단위·통합 **137/137** (v26 119개 전체 회귀 + 뗏목 배치 기하·용암 뗏목 위 10초 무피격·뗏목 옆 용암 즉사·물 뗏목 비수영·일방통행 통과·world.time 동기화·뗏목→뗏목 점프 + 신규 단락 4종 구조 불변식 + 22종 도달 가능성 미도달 0·겹침 0 + 밤송이/도깨비불 여유 수치) + v19 회귀 **44/44** + v20 회귀 **14/14** + v17b 회귀 **19/19**. Playwright 로컬 **19/19** (필수 스크린샷 7장 — `mj_v27_raft_water.png`·`mj_v27_raft_lava.png`·`mj_v27_double_deck.png`·`mj_v27_patrol_relaxed.png`·`mj_v27_floater_relaxed.png`·`mj_v27_transition_194.png`·`mj_v27_transition_396.png` + 용암 뗏목 라이브 안전·패트롤 피격 부활·모바일 세로·콘솔 에러 0·`submit_monkey_score` RPC 0건).

## 게임 규칙 (v26)

### 🆕 v26 변경점 — 6종 바이옴 일러스트 배경 · 오리지널 구조물·방해물 3종 · 새 단락 5종
- **사용자 요청**: `[#21792]` "시안은 스크린샷 찍어서 올려주고 6종 전부 맞춰서 입혀봐" + `[#21835]` "좋기는 한데 이거 말구 구조물 같은거 이야기한거야" / `[#21840]` "구조물 배치 등등"
- **6종 바이옴 일러스트 배경**: `downloads/mj_bg/bg_*.png`(1344×756) 6장을 1280×720 JPEG q82(장당 71~125KB, 합계 약 583KB)로 최적화해 `assets/bg_{jungle,maple,graveyard,pinkpeaks,snowglacier,volcano}.jpg`로 저장하고 게임에 입혔습니다.
  - **v25 크리스프 세로 경계 와이프 유지**: `drawBackdrop`이 화면에 들어온 경계(초반 20/40/60/80% = 5,040·10,080·15,120·20,160px, 무한 구간은 1,000·3,000·5,000점…)의 좌/우 슬래브를 클리핑해 왼쪽은 이전 바이옴 일러스트, 오른쪽은 새 바이옴 일러스트를 그립니다 — 탁한 반투명 혼합 0%.
  - **가로 타일링**: 각 일러스트를 화면 높이에 맞춰(16:9) 패럴랙스 0.22로 가로 타일링하고, 홀수 타일은 좌우 반전(미러)해 이음매를 잇습니다. 이음매에는 아주 옅은 바이옴 안개 띠(폭 약 3%), 아래쪽 안개는 기존의 70%, 아주 옅은 비네트(0.16)만 더해 그림 색감은 살리고 전경(원숭이·기둥·발판·불덩이·낙석·바나나)은 또렷하게 둡니다.
  - **파티클 클리핑**: 낙엽·눈송이·하트·불티·반딧불은 v25처럼 각 바이옴 슬래브 안으로 클리핑해 이전 바이옴 파티클이 새 바이옴 하늘에 남지 않습니다.
  - **폴백**: 이미지 로드 전·실패 시 기존 벡터 배경(`drawBackdropVector`)을 그대로 그립니다.
- **움직이는 방해물 3종 (오리지널 카툰 스타일 · 모두 `world.time`만의 결정적 함수로 온라인 호스트/게스트 동기화)**:
  - **지상 패트롤(`groundPatrol`)**: 넓은 고체 기둥(`w>=140`, 정지·비크럼블·비버섯) 위를 좌우로 순찰하는 가시 밤송이. 발판 끝 `x+24 ~ x+w-24`에서 삼각파로 방향을 바꾸며, 닿으면 즉시 사망(하트 -1 → 체크포인트 부활). **체크포인트(휴식·출발·정상 광장) 발판 위에는 절대 배치하지 않습니다** · 발판당 1마리. 속도 Lv.1 58~68 → 고난도 최대 104px/s.
  - **물속 헤엄 방해물(`waterSwimmer`)**: 넓은 물 웅덩이(`kind:'water'`, 폭≥240) 수면 아래 12px를 레인별로 천천히 좌우 왕복하는 가시 둥둥이(복어). **물 자체는 v24처럼 무사망·수영 가능 유지 — 이 방해물에 직접 닿을 때만 사망**합니다. 레인은 최소 150px씩 분리해 겹침 0 · 폭 780 초과 물은 2마리.
  - **공중 부유 방해물(`airFloater`)**: 틈 위 공중을 8자(`fig8`)·사인(`sine`) 궤적으로 느긋하게 떠다니는 도깨비불 램프. 주기 4.2~6.0초 · 좌우 ±26~42px · 상하 ±18~30px. **피격 판정은 밝은 본체 중심 반경 12px(글로우 제외)로 공정하게**. 주로 밤 묘지·후반부·고난도 구간에 배치됩니다.
  - **공통**: 피격 시 `hazardHit`(cause `patrol`/`swimmer`/`floater`) + `bothFell` → 하트 1개 차감 → 체크포인트 부활 · `RESPAWN_PROTECT` 0.8초 재피격 방지 · 발판 몸통/웅덩이/체크포인트와 겹침 0.
- **단락 확장(13종 → 18종)**: `patrolPillars`(넓은 기둥 지상 패트롤 → 좁은 기둥 연속 점프) · `swimmerCrossing`(긴 물 웅덩이 위 얇은 판자·무빙·크럼블 징검다리 + 헤엄 방해물) · `ghostGap`(도깨비불 틈) · `skyTower`(초고층 좁은 기둥 연속 점프) · `gauntlet`(Lv.2+: 넓은 기둥 패트롤 → 좁은 기둥 → 긴 용암/물 구간 위 얇은 징검다리·무빙 콤보). `rockAmbush`는 Lv.2+에서 좌우 무빙 발판을 섞고, 밤 묘지·Lv.4+ 일반 단락에는 틈 위 공중 부유 방해물을 가끔 1마리 추가합니다. 최근 4단락 안의 같은 단락/같은 계열(물·용암·기둥·순찰…) 반복은 비중을 낮춰 단락이 겹치지 않습니다.
- **초반부 시드 다듬기**: 고정 시드 믹스에 바이옴별 대표 방해물 단락을 한 번씩 거치도록 유도했습니다 — 정글=`swimmerCrossing` · 단풍=`patrolPillars`+`rockAmbush` · 밤 묘지=`ghostGap`+`fireGeyser` · 핑크 산맥=`skyTower` · 설산=`swimmerCrossing`+`rockAmbush`. 초반부 22개 체크포인트 · 패트롤 2 · 헤엄 6 · 부유 5 · 낙석 4 · 간헐천 2 · 웅덩이 5(물 3·용암 2).
- **보존**: 물 수영·탈출, 공중 추락선, 불덩이·낙석 밸런스, 바나나 -70%, 고무줄 물리·구출 턴, 5종 스킨, KST 월간 랭킹, 온라인 2인 빠른 매칭, v25 크리스프 세로 경계 전부 유지.
- **캐시 버스팅**: `?v=20261222v26` · 엔진 `VERSION: 'v26'`.
- **검증**: QuickJS v26 단위·통합 **119/119** (v25 전체 회귀 + 방해물 3종 배치 제약/결정성/피격·부활/RESPAWN_PROTECT/공정 판정/물 무사망 + 18종 단락 믹스) + v19 회귀 **44/44** + v20 회귀 **14/14** + v17b 회귀 **19/19**. Playwright 로컬 **25/25** (6종 배경 로드·크리스프 경계 193/396/1000점·필수 스크린샷 5종 + 6종 바이옴 전부·라이브 패트롤 피격 부활·모바일 세로·콘솔 에러 0·`submit_monkey_score` RPC 0건).

## 게임 규칙 (v25)

### 🆕 v25 변경점 — 바이옴 전환 연출 개선(긴 크로스페이드 제거 · 경계 X 크리스프 존 와이프)
- **사용자 피드백**: "이맵으로 바뀔때 너무 부자연스러워 300대 ~ 600대 전환 / 7000대 9000대 전환"
- **원인(v24)**: 초반부는 구간 폭의 20%에 해당하는 ±5.5%(약 2,770px) 구간에서, 무한 구간은 난이도 경계 ±700px(1,400px)에서 두 바이옴의 하늘·나무·잔디·파티클 색을 스무스스텝으로 보간(크로스페이드)했습니다. 어두운 밤 묘지(`#120d2c` 밤하늘)와 밝은 핑크 산맥(`#fff3fb`)이 반투명하게 겹치면 중간에 탁한 회색·자주색이 만들어지고, `particle`·`deco`·`pillarKind`는 `t<0.5`에서만 바뀌어 단풍잎이 밤 묘지 하늘에 남거나 메마른 묘지 나무와 핑크 나무가 동시에 겹쳐 보였습니다. 또한 기둥 재질/잔디 색이 카메라 초점 한 곳의 테마를 따라 모든 기둥에 일괄 적용돼 전환 순간의 기둥이 선명하게 나뉘지 않았습니다.
- **v25 해결 — 색 혼합 없는 크리스프 존**: `engine.js zoneThemeNameAtX(x, startX, mult)`이 세계 X 위치의 단일 바이옴을 돌려주고(경계 왼쪽=이전, 경계 `>=`부터 새 바이옴), `themeBoundaries(fromX, toX, startX, mult)`가 화면에 들어온 경계 `{ x, left, right }`를 계산합니다. 초반부 20/40/60/80%(5,040·10,080·15,120·20,160px)와 무한 구간 난이도 경계(1,000·3,000·5,000·7,000·9,000·11,000·13,000점…)에 똑같이 적용됩니다.
- **렌더링(`game.js drawBackdrop`)**: 경계가 화면에 들어오면 캔버스를 경계 X에서 좌/우 슬래브로 클리핑해 왼쪽에는 이전 바이옴의 하늘·해/달·장식(묘지 비석·핑크/설산 봉우리·화산)·나무 층·안개·캐노피·파티클(낙엽·눈·하트·불티)·반딧불을, 오른쪽에는 새 바이옴 것을 각각 그립니다. 두 바이옴은 서로 반투명 합성되지 않아 **탁한 회색/자주색이 0%**이며, 경계선에는 색 혼합이 없는 얇은 흰 빛 띠만 그립니다.
- **파티클 즉시 정리**: 낙엽·하트·눈발·불티·반딧불은 각 바이옴 슬래브 안으로 클리핑되어 이전 바이옴의 낙엽이 새 바이옴 하늘에 남아 날아다니지 않습니다.
- **기둥·잔디 즉시 전환**: `drawPlatform(p, t, splitB)`이 기둥의 세계 X(중심) 기준으로 바이옴을 고르고, 경계에 걸친 기둥은 왼쪽 절반=이전 바이옴 스타일·오른쪽 절반=새 바이옴 스타일로 분할 렌더합니다(예: 단풍 흙 기둥+주황 잔디 → 밤 묘지 석조 기둥+보라 잔디가 경계 X에서 칼같이 바뀜).
- **하늘·조명 보정**: 해·달과 햇살 빔의 X 좌표에 패럴랙스 기준(`c.x * 0.03`)을 더해 월드 X가 커져도 해/달이 화면 밖으로 밀려나지 않게 했고(각 바이옴의 `sunX` 위치 유지), 아래쪽 숲 안개가 나무 레이어 패럴랙스 변환에 실려 화면 밖으로 밀려나던 문제를 월드 변환으로 바로잡았습니다.
- **2인 1.25배 경계 정리**: 2인 모드에서는 1,000점 경계(20,220px)가 초반 80% 경계(20,160px)와 60px 차로 겹쳐 눈 조각이 60px만 보이는 문제가 있었습니다. `ZONE_MIN_GAP_PX=900` 안으로 붙으면 뒤 경계를 생략해 핑크 산맥 → 화산으로 깔끔하게 넘어갑니다.
- **보존**: v24의 모든 게임플레이·물리·기믹(물 수영/탈출, 공중 추락 판정, 불덩이 속도·불꼬리, 낙석 크기·속도, 바나나 -70%, 13종 단락, 고무줄 물리, 구출 턴, 5종 스킨, KST 월간 랭킹, 온라인 2인 빠른 매칭)은 그대로입니다.
- **캐시 버스팅**: `?v=20261222v25` · 엔진 `VERSION: 'v25'`.
- **검증**: QuickJS v25 **98/98** (크리스프 경계 11곳·단일 테마 `t=0` 전수·2인 1.25배 경계·기존 물리/수영/추락선/불덩이/낙석 회귀) + v19 회귀 **44/44** + v20 회귀 **14/14** + v17b 회귀 **19/19**. Playwright 로컬 **30/30** (11개 경계 mid + 193·396·596·798·1000·3000·5000·7000·9000·11000·13000점 전환, 396·596·7000·9000 pre/mid/post, 모바일 세로 396·596·7000·9000, 라이브 착지·HUD 정상, 콘솔 에러 0·`submit_monkey_score` RPC 0건). 스크린샷 `downloads/mj_v25_396_pre.png`·`mj_v25_396_mid.png`·`mj_v25_396_post.png`·`mj_v25_596_pre.png`·`mj_v25_596_mid.png`·`mj_v25_596_post.png`·`mj_v25_7000_pre/mid/post.png`·`mj_v25_9000_pre/mid/post.png`·`mj_v25_193_jungle_maple_mid.png`·`mj_v25_798_pink_snow_mid.png`·`mj_v25_1000_snow_volcano_mid.png`·`mj_v25_3000_volcano_jungle_mid.png`·`mj_v25_5000_jungle_maple_mid.png`·`mj_v25_11000_pink_snow_mid.png`·`mj_v25_13000_snow_volcano_mid.png`·`mj_v25_mobile_396_mid.png`·`mj_v25_mobile_612_mid.png`·`mj_v25_mobile_7000_mid.png`·`mj_v25_mobile_9000_mid.png`.

## 게임 규칙 (v24)

### 🆕 v24 변경점 — 물 웅덩이 사망 해제·수영 탈출 · 공중 추락 판정 수정 · 불덩이/낙석 완화·불꼬리
- **사용자 피드백**: "물에서는 죽는게 아닌데 빠져버리면 죽네.. 그리고 공중에서 두명이 다 떠있을때 다 떨어지지도 않았는데 죽는경우들이 있어. 공중에서는 두명 모두 아래로 끝까지 떨어졌을때 죽는걸로하자" + "불이랑 돌떨어지는 속도가 넘 빨라 그리고 돌은 크기도 조금더 컸으면 좋겠어! 불은 영상속처럼 불꼬리가 왔다갔다 할 수 있도록 했으면 좋겠구"
- **물 웅덩이(`waterPool`) 사망 판정 완전 제거 — 수영·부력·점프 탈출**: v23은 `waterPool`·`lavaPool`을 모두 표면 아래 진입 시 즉사시켰습니다(물도 죽음). v24부터 **용암(`lavaPool`)만 즉사** 유지하고 물은 절대 사망시키지 않습니다 — 물에 빠지면 `waterSplash` 물보라만 띄우고 낮은 중력(0.30×) + 부력 스프링(평형 수심 ≈ 28px) + 항력(수평 3.4/s·수직 4.6/s)으로 수면에 둥둥 떠오릅니다. 웅덩이 가상 바닥(`WATER_MAX_DEPTH=118px`)을 넘지 않아 화면 아래로 사라지지 않습니다. 물속에서도 **점프(터치 홀드/이륙) 가능** — `WATER_JUMP_VY_MULT 1.15` · `WATER_JUMP_VX_MULT 0.50`로 수직 솟구치고, 물속 탈출 점프 동안에는 발판 옆면이 윗면까지 막혀(+벽에 막혀도 전진 의도 유지) 발이 윗면을 넘는 순간 올라탈 수 있습니다. 물에선 줄 스프링·위치 보정에 끌려가지 않고 매달림도 풀립니다. `fromWater` 점프는 물보라 연출.
- **공중 추락 판정 수정 — 두 명 모두 화면 하단 바깥 추락선(fallY) 아래일 때만 사망**: v23의 조기 사망 원인은 ① 물 웅덩이가 공중에서 발이 닿기만 해도 즉사 ② 레벨 고정 `deathY=700`이 세로로 긴 모바일 화면(뷰포트 하단 ≈871px)에서는 아직 화면 안인데도 죽음 ③ 카메라가 낙하를 따라 내려가며 기준선이 어긋남. v24는 `world.fallY = max(CFG.FALL_Y=1060, 카메라 뷰포트 하단 + FALL_MARGIN 90)`을 매 프레임 갱신(카메라 anchor 상한 `CAM_ANCHOR_MAX=760`)하고, **두 원숭이 모두 머리끝까지 fallY 아래로 완전히 떨어졌을 때만** `bothFell` 사망합니다(한 명만 떨어지면 기존 매달림/구출 메커니즘 유지). 용암·불덩이·낙석 직접 피격은 즉사 유지.
- **불덩이 완화 + 불꼬리 흔들림**: `FIRE_VY 900→560(-38%)` · `FIRE_GRAVITY 1550→600` → 체공 1.16→1.87초(약 1.61배, 정점 높이 261px 유지) · 주기 3.1~4.1초. `game.js drawFireball/flameBlob` 이 이동 반대 방향(상승=아래, 정점·하강=위)으로 뾰족한 불꼬리를 길게 뻗고 `sin` 두 주기로 S자 흔들림. 피격 판정은 밝은 불꽃 본체(`FIRE_RADIUS=17`) 기준 — 꼬리 끝은 판정 제외.
- **낙석 완화 + 크기 확대**: `ROCK_GRAV 2150→840` · `ROCK_MAX_VY 1050→640` (같은 높이 낙하 0.51→0.82초, 약 1.61배 · 평균 속도 약 38% 느림) · `ROCK_W/H 44×36→58×48`(폭 +32%·높이 +33%). 히트박스는 확대 크기 그대로(시각 본체와 일치 · 꼬리 없음), 그림자·전조도 커진 바위에 맞춤. 넓혀진 낙석이 발판과 겹치거나 틈을 막지 않는지 초반부 + 무한 구간 58개 낙석 배치 전수 검증(겹침 0 · 발판 수납 · 낙하 통로 막힘 0).
- **도움말 문구**: "🔥 용암·불덩이·낙석 피격 시 사망! 물은 빠져도 점프로 탈출 가능 …"으로 갱신.
- **보존**: v23의 6종 바이옴·13종 단락·바나나 -70%·고무줄 물리(지면 고정)·구출 턴·5종 스킨·KST 월간 랭킹·온라인 2인 빠른 매칭(스냅샷 `rk`·epoch) 그대로.
- **캐시 버스팅**: `?v=20261222v24` · 엔진 `VERSION: 'v24'`.
- **검증**: QuickJS v24 단위·통합 **94/94** (물 수영·부력·가상 바닥·물속 점프 탈출 / 공중 조기 사망 0 · 두 명 모두 추락선 아래에서만 사망 · 한 명 추락 시 매달림 구출 유지 / 불덩이·낙석 완화·크기·히트박스 / 낙석 배치 안전 / v23·v22·v21 회귀) + v20 회귀 **14/14** + v19 회귀 **44/44** + v17b 회귀 **19/19**. Playwright 로컬 1인 **18/18** (물 수영·물속 점프 탈출·공중 700 아래 생존→추락선 아래 사망·용암 즉사·모바일 세로 화면 하단 기준·에러 0·랭킹 제출 RPC 0건) · 2인 빠른 매칭 **15/15** (온라인 물 웅덩이 무사망·낙석 rk 동기화·게스트 용암 부활·에러 0·랭킹 제출 0건). 스크린샷 `downloads/mj_v24_water_swim.png`·`mj_v24_water_splash.png`·`mj_v24_water_jump.png`·`mj_v24_fireball_tail.png`·`mj_v24_fireball_tail_desc.png`·`mj_v24_big_rock.png`·`mj_v24_big_rock_wobble.png`·`mj_v24_air_no_death.png`·`mj_v24_mobile_start.png`·`mj_v24_mobile_air.png`.

## 게임 규칙 (v23)

### 🆕 v23 변경점 — 낙석 · 용암/불덩이 · 바이옴 6종 · 13종 단락 · 바나나 대폭 축소
- **사용자 요청**: "패턴 파악해서 몽키점프에 추가해줘 1. 공중에서 떨어지는 돌 (흔들리다가 떨어지는거 맞으면 죽음) 2. 바닥에 불이랑 튀어오르는 불 (맞으면 죽음) 3. 여러가지 유형의 맵들 / 그리고, 바나나 갯수좀 줄여줘.. 금방 하트가 차서 재미가없다 / 맵도 너무 단순해서 내가 맵 참고하라고 가져왔으니 더욱 재미있게만들어보자"
- **낙석(`fallingRock`)**: 좁은 기둥·틈 위 공중에 떠 있는 각진 회색 바위. 원숭이가 트리거 범위(135px) 안에 들면 0.65~0.85초 흔들림 예고(그림자·먼지·균열) 뒤 수직 낙하합니다. 맞으면 즉시 사망(하트 1개 차감 → 체크포인트 부활, `RESPAWN_PROTECT` 0.8초 재피격 방지). 바닥·용암에 부딪히면 부서지고 2.8~3.6초 뒤 원래 자리로 재생성됩니다. 체크포인트(휴식) 발판 바로 위에는 절대 배치하지 않습니다. 온라인 2인은 호스트 권위 상태를 스냅샷 `rk`로 동기화합니다.
- **용암/물 웅덩이(`lavaPool`·`waterPool`)**: 기둥·발판 사이 구덩이를 채우는 출렁이는 바닥 — 표면 아래로 들어가면 즉시 사망(용암=불꽃·물=물보라 이펙트, 하트 1개 차감 후 체크포인트 부활). 물 웅덩이는 낙수 방울 연출이 있습니다.
- **불덩이(`fireball`)**: 용암 바닥 간헐천이 주기(2.6~3.4초)마다 기포·붉은 빛 전조(0.5초) 뒤 수직 포물선으로 분사합니다. 닿으면 즉시 사망. `world.time`만의 결정적 주기 함수(`fireballStateAt`)라 호스트·게스트 위상이 자동으로 일치합니다.
- **바이옴 6종 순환**: 초록 정글(jungle) → 단풍 숲(maple) → 밤 묘지(graveyard, 달·메마른 나무 실루엣·비석·석조 기둥) → 핑크 하트 산맥(pinkpeaks, 파스텔 봉우리·하트·사탕 줄무늬 기둥) → 설산·빙하(snowglacier, 눈발·얼음 결정 기둥) → 화산/노을(volcano, 현무암 균열 기둥·불티). 초반부 5구간도 같은 순서로 20%씩 크로스페이드합니다.
- **단락 13종**: 기존 7종 + `waterPool`(물 웅덩이 + 징검다리·무빙) · `lavaCrossing`(용암 위 좁은 기둥·크럼블·무빙) · `fireGeyser`(불덩이 분출 타이밍 구간) · `rockAmbush`(낙석 회피) · `pillarRun`(폭이 다른 기둥 고저차 리듬) · `mixedHazard`(Lv.2+ 물/용암+낙석+무빙 콤보). 연속 동일 금지 · 난이도 상승 시 위험 단락 가중 증가 · 표지판은 넣지 않고 물리·시각 전조만으로 읽히게 합니다.
- **바나나 대폭 축소**: 쉬운 발판 일렬(행)·무빙 중앙·버섯 대량 아치를 제거하고, 고위험 디딤 발판·단락 끝에 가끔 1개(드물게 2개)만 둡니다. 초반부 **318 → 93개(-70.8%)**, 무한 구간 **11.08 → 3.13개/1000px(-71.7%)**. 회복량 반비례(0.12→0.03)는 v21 그대로입니다.
- **캐시 버스팅**: `?v=20261222v23` · 엔진 `VERSION: 'v23'`.
- **검증**: QuickJS v23 단위·통합 **71/71** (테마 순환·섹션 13종·바나나 감축률·도달 가능성/겹침 0·낙석 트리거/흔들림/낙하/피격/재생성·용암/물 피격·불덩이 위상/피격·온라인 스냅샷 rk 동기화·회귀) + v20 회귀 **14/14** + v19 회귀 **44/44** + v17b 회귀 **19/19**. Playwright 로컬(1인) 콘솔 에러 0 · 낙석/용암/불덩이 실제 피격 → 하트 1개 차감 → 체크포인트 부활 흐름 확인 · 2인 빠른 매칭 **14/14** (낙석 rk 동기화·게스트 용암 클레임 부활·에러 0·랭킹 제출 RPC 0건). 스크린샷 `downloads/mj_v23_maple_rock_wobble.png`·`mj_v23_maple_rock_fall.png`·`mj_v23_graveyard_lava.png`·`mj_v23_snowglacier_firewarn.png`·`mj_v23_snowglacier_fireball.png`·`mj_v23_jungle_waterpool.png`·`mj_v23_biome_{jungle,graveyard,pinkpeaks,snowglacier,volcano}.png`·`mj_v23_banana_reduced.png`·`mj_v23_rock_respawn.png`.

## 게임 규칙 (v22)

### 🆕 v22 변경점 — 분기·표지판 제거 · 시드 기반 다채로운 섹션 믹스 · 물리 전조 패턴
- **사용자 피드백**: "몽키 분기는 없어도 될 것 같아 / 그리고 가르키는 표지판 없어도 돼 / 그리고 반복되지 않아도 이제 이런패턴이 나오겠구나 하는 느낌이 오도록 하면되고 패턴이 뒤섞여도돼 다채로웠으면 좋겠어"
- **분기(branch) 구간 완전 제거**: v21의 `branch` 단락(상단 도약 버섯 지름길 vs 하단 안정 루트 → 병합)과 관련 빌더·역할(`branchUpper`·`branchLower`·`branchMerge`·`launchMushroom`)을 삭제하고, 모든 단락이 단일 경로로 이어집니다.
- **표지판(hint) 완전 제거**: `engine.js`의 `plat.hint`·`SECTION_HINT` 생성과 `game.js`의 `drawHintSign`(🍄 버섯!·무빙!·금판!·분기!·도약! 나무 표지판) 렌더링을 모두 삭제했습니다. (START 표지판은 유지)
- **고정 순환 탈피 — 시드 기반 다채로운 섹션 믹스**: v21의 고정 5종 순환(`SECTION_CYCLE`)을 없애고, `pickSectionType(g, tier, prevType)` 이 월드 시드 난수(mulberry32)로 다음 단락을 고릅니다 — **연속 동일 섹션 금지**. 7종 = 기본 4종(`warmup` 워밍업/기본 도약 · `mushroom` 버섯 바운스 · `smallMoving` 작은 무빙 · `crumble` 사라지는 발판) + 콤보 3종(`mushMoving` 버섯→무빙 착지 · `crumbleMush` 크럼블→버섯 탈출 · `stairs` 고저차 계단 도약). 난이도(Lv.)가 오를수록 워밍업 가중은 줄고 콤보·계단 가중은 늘어납니다. 초반부(0~25,200px)는 고정 시드('mj-v22-prefix-20261220')로 18개 섹션이 뒤섞여 나오고, 무한 구간은 각 월드 시드로 이어서 다시 섞입니다(직전 섹션 연속 동일 방지). 호스트·게스트는 같은 시드로 완전히 같은 지형을 생성합니다.
- **표지판 없는 물리·시각 전조**:
  - **버섯 패턴**: 진입 발판 끝 입구 버섯 1개 + `mushRiseBananas` 가 버섯 바운스 상승 궤적을 따라 정점까지 3개 바나나를 위로 솟는 아치로 배치 → 이어지는 버섯 바운스 체인 또는 버섯+착지/무빙 콤보. 탈출 버섯(`mushEscape`)에도 같은 상승 아치.
  - **소형 무빙 패턴**: 먼저 왕복하는 예고용 무빙 발판 1개(`smallPreview`, 96px) → 92~104px 소형 상하·좌우·대각 무빙 조합.
  - **사라지는 발판 패턴**: 여유 있는 안전 발판(진입 휴식) 뒤 첫 단독 크럼블 발판 1개(`crumblePreview`) → 안전 판자(`crumbleRest`) → 리듬 크럼블 체인.
  - **복합/콤보 패턴**: `mushMoving`(버섯 도약 후 소형 무빙 발판 착지), `crumbleMush`(크럼블 리듬 끝에 버섯 탈출 → 상승 바나나 아치 → 안전 휴식), `stairs`(오르내림이 번갈아 이어지는 고저차 계단 판자 도약).
- **v20·v21 안전장치·물리 100% 유지**: 지면 원숭이 고무줄 고정 0px · 바나나 반비례 회복(0.12→0.03)과 정렬 배치(행/중앙/점프 아치/버섯 아치) · 구출 통통 튕김 제거·턴=피구출자 · 체크포인트 안전 발판·`pruneWorld` 보존·`RESPAWN_PROTECT`·해결 숨은 체크포인트.
- **캐시 버스팅**: `?v=20261220v22` · 엔진 `VERSION: 'v22'`.
- **검증**: QuickJS v22 단위·통합 **61/61** (버전·하트 밸런스·줄 지면 고정·구출 턴/튕김 · 표지판/분기 0 · 시드 믹스 연속 동일 0·콤보 3종 · 물리 전조·바나나 정렬·도달 가능성·겹침 0·시드 결정론·호스트/게스트 동일) + v20 리스폰 회귀 **14/14** + v19 회귀 **44/44** + v17b 회귀 **19/19** + 봇 주행 3,000점(낙하 0·버섯 62·구출 15·크럼블 64). Playwright 실제 2인(호스트·게스트·빠른 매칭) **15/15** — 표지판/분기 0·섹션 믹스·버섯 상승 아치·소형 무빙 이동·크럼블→버섯 탈출·1,000점+ 무한 구간 동반 추락 부활(v20 회귀)·콘솔 에러 0·랭킹 제출 RPC 0건(Supabase 기록 4건 유지). 스크린샷 `downloads/monkey_jump_v22_preview1.png`(입구 버섯+상승 바나나 아치→버섯→소형 무빙 콤보)·`monkey_jump_v22_preview2.png`(크럼블 리듬→버섯 탈출+상승 아치) · `monkey_jump_v22_mushroom.png`·`monkey_jump_v22_small_moving.png`·`monkey_jump_v22_stairs.png`·`monkey_jump_v22_crumble.png`.

## 게임 규칙 (v21)

### 🆕 v21 변경점 — 규칙적 단락 패턴 · 지면 원숭이 줄 고정 · 바나나 반비례 회복·정렬 · 구출 후 턴/튕김 · 버섯·소형 무빙 단락
- **발이 땅에 닿은 원숭이는 줄에 절대 끌려가지 않음**: `applyRopeSpring`(지면 원숭이 힘·`SLING_GROUND_POP` 미적용)·`applyRopeCap`(한쪽 지면=그쪽 가중치 0·공중인 쪽 1, 둘 다 지면=둘 다 0)·`ropePairStep`(simulateJump 동일)을 수정. 둘 다 공중일 때의 줄 탄성·포물선 스윙만 유지합니다. 지면에 서 있던 뒤처진 원숭이가 줄에 낚아채여 튀어 오르던 슬링샷 팝과, 둘 다 서 있는데도 줄이 팽팽하면 하드 캡이 지면 원숭이를 끌어당기던 버그가 사라졌습니다.
- **생명력 감소 가속 · 바나나 회복량 반비례**: `drainRate(t) = 0.0020 × (1 + 0.005t)` — 0분 BASE · 5분 2.5배 · 10분 4.0배, 바나나 없이 정확히 600초(10분) 생존. 바나나 1개 회복량은 `heal(t) = 0.12 / (1 + 0.0028t)` (하한 0.03·최대 0.12·최대 하트 3.0 캡) — **시간이 갈수록 줄어듭니다** (0분 12% → 5분 6.5% → 10분 4.5% → 18분~ 3%). 이전에는 drainRate 에 비례해 회복량이 커지는 역방향 버그였습니다. HUD 도움말·게임 오버 안내 문구도 갱신.
- **바나나 정렬 배치**: 무작위 흩뿌림을 없애고 네 가지 정렬 형태만 사용 — ① 발판 위 중앙 일렬(폭에 따라 2~4개·36px 등간격) ② 무빙 발판 왕복 범위 중앙 포인트 1개 ③ 점프 포물선 아치 3개(실제 점프 궤적 위) ④ 버섯 바운드 궤적 아치 4개(실제 바운드 궤적 위). 초반부 305개 · 무한 구간 수천 개 모두 검증.
- **구출 통통 튕김 제거 + 구출 후 턴 수정**: 매달림 하드 캡 반동(ROPE_BOUNCE) 제거, 구출 착지 시 `vx=vy=0`, 지면 고정으로 구출 후 줄이 딸려 튀는 일이 없습니다. **A가 B를 구출하고 둘 다 착지하면 다음 턴은 피구출자 B** — 구출 완료 시 `lastJumper = 구출자(1-i)` 로 두어 `computeTurn` 이 피구출자에게 턴을 줍니다(이전에는 `lastJumper = 피구출자`여서 구출자에게 턴이 되돌아갔습니다). 호스트 스냅샷 `tj` 로 게스트에도 동일 전파.
- **점프 버섯 적극 활용**: ① 입구 버섯 + 연속 버섯 바운스 체인(3~5개) ② 높은 절벽·상단 지름길로 튕겨 올리는 도약 버섯(짝수 Lv. 이상 절벽 휴식) ③ 분기 단락의 도약 버섯 상단 지름길 ④ 버섯 바운드 궤적을 따라 이어지는 바나나 아치.
- **캐릭터 두 마리가 딱 서는 작은 무빙 발판(96~104px)**: 예고 왕복 발판 1개 뒤에 상하(리프트)·좌우(셔틀)·대각 조합의 소형 무빙 발판이 이어지는 단락 — 난이도가 오르면 이동폭·속도·개수가 늘어납니다.
- **규칙적 단락(섹션) 구조**: 손제작 초반부(0~25,200px)도 무한 구간과 같은 섹션 생성기(고정 시드)로 만들어 18개 단락이 5종 순환합니다 — `warmup(워밍업/기본 도약)` → `mushroom(예고+버섯 바운스)` → `smallMoving(예고+소형 무빙)` → `crumble(첫 단독 크럼블 예고→리듬 체인)` → `branch(도약 버섯 상단 지름길 vs 하단 안정 루트→병합)`. 각 단락은 넓은 휴식 발판(체크포인트)에서 시작·종료하며 진입 발판에 다음 단락 힌트 표지판(game.js `drawHintSign`: 입구 버섯·포자·무빙/금판/분기/도약 아이콘)이 붙습니다. `sectionParams(tier)` 로 간격·속도·조합 밀도가 단계별로 상승하며, 호스트·게스트는 같은 시드로 완전히 동일한 단락 지형을 생성합니다.
- **캐시 버스팅**: `?v=20261220v21` · 엔진 `VERSION: 'v21'`.
- **검증**: QuickJS v21 단위·통합 **51/51** (하트 밸런스·줄 지면 고정·구출 턴/튕김·단락 구조/바나나 정렬/도달 가능성/결정론) + v20 리스폰 회귀 **14/14**(6시드 체크포인트 스폰 안전성·부활 전수·온라인 2인 시뮬레이션) + v19 회귀 44/44 · v17b 회귀 19/19 + 봇 주행 3,000점(낙하 0·버섯 60회·구출 11회). Playwright 실제 2인(호스트·게스트 + 솔로) **14/14**: 버섯 단락·소형 무빙 단락·2마리 소형 무빙 탑승 스크린샷, 무한 구간 동반 추락 부활 회귀, 콘솔 에러 0, 랭킹 제출 RPC 0건(Supabase 기록 변동 없음). 스크린샷 `downloads/monkey_jump_v21_mushroom.png`·`monkey_jump_v21_moving.png`·`monkey_jump_v21_moving_ride.png`·`monkey_jump_v21_crumble.png`·`monkey_jump_v21_branch.png`.

## 게임 규칙 (v20)

### 🆕 v20 변경점 — 2인 모드 부활 직후 연속 추락(리스폰 불가) 버그 수정 · 리스폰 안전장치
- **사용자 제보**: "몽키점프는 2인모드일때 어느 구간갔을때 떨어져서 죽으면 리스폰이 안되고 계속죽고 끝나".
- **원인**: 온라인 2인에서 호스트가 동반 추락 후 `applyRespawn` 으로 체크포인트에 부활할 때, 호스트의 `net.remote`(게스트의 위치 보간)가 **부활 전 추락 위치(구덩이) 그대로 남아 있었습니다**. 체크포인트 스폰은 구덩이에서 수백 px 떨어져 있어 고무줄이 팽팽해지고, `applyRopeSpring` 의 지면 슬링샷(`SLING_GROUND_TAUT`/`SLING_GROUND_POP`)과 `applyRopeCap` 위치 보정이 **방금 부활한 지면의 원숭이를 옛 구덩이 쪽으로 다시 끌어당겼습니다**. 그대로 재추락 → `bothFell` → 하트 -1 → 또 부활 → 또 끌려감 … 하트가 1개 미만이 되며 게임 오버. 게스트 화면도 호스트의 추락 상태를 받아 같은 줄에 끌려갔습니다. (엔진 단독 QuickJS 시뮬레이션에서 지연 150ms · 700px 구덩이 조건으로 11곳 중 10곳 재현)
- **네트워크 수정(game.js)**: ① 호스트 `tryHostRespawn` 이 부활 성공 직후 `net.remote = null` 로 옛 위치 보간을 제거(게스트는 이미 epoch 변화 시 제거 중). ② `sendClaim` 에 현재 `epoch` 를 실어 `onClaim` 의 `'fell'`/`'respawnReq'` 가 **epoch 가 다른(부활 전) 늦은 클레임을 무시**하도록 해 부활 직후 하트가 또 깎이는 일을 막았습니다. ③ 게스트는 스냅샷 epoch 변화 시 `lastFellSent` 를 초기화합니다.
- **엔진 안전장치(engine.js)**: ① `ensureSafeCheckpointSpawn` — 부활·리셋 때 체크포인트 스폰 아래에 **고체 정지 발판**(비크럼블·비무빙·비버섯)이 있는지, 스폰이 크럼블·점프 버섯·움직이는 발판의 **왕복 범위와 겹치지 않는지** 검증하고, 불안전하면 같은 발판의 안전한 위치나 가장 가까운 안전 발판 중앙 위로 강제 스폰(유효 발판이 없으면 흙 발판을 새로 보장). 범위 밖 체크포인트 인덱스는 마지막 유효 체크포인트로 보정. ② `restoreAllCrumbles` — 부활 시 사라진 발판을 전부 `solid` 로 복구. ③ `respawnProtect`(0.8초) — 부활 직후 안정화 창 동안 고무줄 스프링·줄 위치 보정이 지면의 원숭이를 끌어내지 않고 `bothFell` 판정을 보류하며, 부활 직후 `vx=vy=0`·무적·카메라 스냅 보장. ④ `pruneWorld` 가 현재 체크포인트 스폰 발판(`platId`·스폰 아래 발판)을 절대 지우지 않음. ⑤ 체크포인트 생성 시 `platId` 기록.
- **캐시 버스팅**: `?v=20261220v20` · 엔진 `VERSION: 'v20'`.
- **검증**: QuickJS v20 단위·통합 **14/14** — 6개 시드 742개 체크포인트 스폰 안전성(B1) · 전 구간 체크포인트 부활 전수 483회(하트 정확히 1개 소모·크럼블 복구·안전 착지·추가 추락 0, C1) · 안전장치 단위 테스트(허공/크럼블/프루닝/범위 밖 인덱스/안정화 창) · **온라인 2인 전 구간 체크포인트 113곳 동반 추락 시뮬레이션(지연 150ms·700px 구덩이)에서 매번 하트 정확히 1개·양쪽 안전 착지·연속 추락/게임오버 0건(E1)** + v19 회귀 44/44 · v18 회귀 50/50 · v17b 회귀 19/19. Playwright 실제 2인(호스트+게스트 2컨텍스트·라이브 Supabase Realtime) 리스폰 검수·스크린샷 포함.

## 게임 규칙 (v19)

### 🆕 v19 변경점 — 2인 자동매칭 · 상호 동의 다시하기 · 2인 협동 1.25× 점수 · 2인 전체 검수
- **⚡ 빠른 매칭(자동매칭)**: 로비의 2인 협동 기본 버튼. 방 코드·초대 링크 없이 누르면 전역 대기열 채널(`mj-matchmaking-v1`, Supabase Realtime Presence)에 자신을 올리고, 먼저 기다리던 사람이 있으면 자동으로 호스트–게스트로 연결되어 곧바로 게임이 시작됩니다. 검색 중인 참여자 중 **id 가 가장 작은 한 명만 호스트**가 되어 다음 사람을 지목(방 코드 생성 → 방 채널 먼저 구독 → `invite` 브로드캐스트 + presence `kind:'host', target`)하므로 둘 다 호스트가 되는 경쟁이 없고 동시에 눌러도 정상 매칭됩니다. 지목받은 사람은 그 방 코드로 입장(`hello`)하고, 게임이 시작되면 양쪽 모두 대기열 채널을 떠납니다. `매칭 취소` 버튼 제공, 상대가 사라지면 자동으로 다시 검색(`mmWatch`), 응답이 없으면 재시도. 기존 **🤝 방 만들기(4자리 코드·초대 링크)/코드 참여**는 그대로 보조로 남아 있습니다.
- **상호 동의 다시하기(2인 온라인)**: 한 사람이 `🔁 다시 도전`을 눌러도 즉시 리셋되지 않고 투표만 보냅니다 — 버튼이 `⏳ 상대방 확인 대기 중 (1/2)`(비활성)이 되고, 상대 화면에는 `🙋 상대방이 다시하기를 요청했어요 (1/2)` 안내와 `✅ 다시하기 동의 (2/2)` 버튼이 금색으로 강조됩니다. **둘 다 눌렀을 때만** 호스트가 **새 seed**로 월드를 리셋하고(`resetRun` → `runSerial+1`, `epoch+1`) 스냅샷 + `rematchStart` 이벤트로 양쪽이 **동시에** 같은 초기 위치·발판·하트 3·점수 0·Lv.1·타이머 0으로 재시작합니다. 새 시드 결정론 생성으로 양쪽 발판이 완전히 같고, 늦게 도착한 옛 판 스냅샷(`rs` < 현재)은 무시합니다. 1인 플레이는 기존처럼 즉시 다시 도전.
- **2인 협동 거리 점수 1.25배**: 1인은 기존 `1점=25px`(1.0×) 그대로, 온라인 2인(`host`/`guest`, 로컬 2인 포함 `mode !== 'solo'`)은 `floor((x-startX)/25 × 1.25)`로 계산합니다. 난이도 구간(Lv.1 0~999 · Lv.2 1,000~2,999 · 이후 2,000점마다 +1)은 **배율이 반영된 점수** 기준이라 2인은 20,000px에서 Lv.2(1인은 25,000px), 테마 크로스페이드 경계(`themeAtX`·무한 구간 생성의 tier)도 배율에 맞춰 함께 이동합니다. HUD에 `2인 1.25×` 배지, 로비·도움말·랭킹 등록 문구에도 표기하며, 시즌 랭킹(`submit_monkey_score`, mode `coop`)에도 이 점수가 그대로 올라갑니다.
- **2인 모드 자체 검수 — “발판 없이 공중에 뜸” 버그 수정**: 원인은 게스트가 로컬 시뮬레이션에서 **스스로 체크포인트를 올려** `pruneWorld`로 발판을 지워버린 것(호스트 화면에는 있는 발판이 게스트 화면에서만 사라져 두 원숭이가 허공에 매달려 보임). 게스트는 이제 `cp`를 호스트 권위 스냅샷으로만 받고(`checkProgress`에서 guest 제외), 재시작 시 게스트의 `maxX`·`tier`도 스냅샷 값으로 **되돌리며**(예전에는 `max()`만 해 재시작 후 점수·Lv.가 남음), 원격 위치 동기화에 `ep`(epoch) 검사를 넣어 부활·재시작 직전의 옛 위치로 끌려가지 않게 했습니다. `authRespawn`(부활)과 `rematchStart`(재시작) 이벤트를 `rs`로 구분해 재시작 때 “하트 1개 소모” 토스트가 뜨지 않습니다. 점프·로프·매달림·구출 턴(`lastJumper`)·crumble·점프 버섯·바나나·하트/부활·연속 재시작(2회+)·모바일 390×844·연결 끊김·수동 방 코드 흐름을 엔진 단위 테스트와 실제 브라우저 2컨텍스트(라이브 Supabase Realtime)로 검수했습니다.
- **캐시 버스팅**: `?v=20261219v19` · 엔진 `VERSION: 'v19'`.
- **검증**: QuickJS v19 단위·통합 **44/44** (1.25배 점수·구간·테마 경계·스냅샷/랭킹 일관성, 새 시드 재시작·옛 스냅샷 무시·부활 구분·연속 재시작, 게스트 체크포인트/발판 회귀) + v18 회귀 50/50 + v17b 회귀 19/19 + Playwright 온라인 2컨텍스트 **43/43**(자동매칭 → 1.25× 점수 → 한쪽만 다시하기 대기 → 둘 다 동의 동시 재시작 → 2회차 → 포인터 점프 동기화 → 게스트 체크포인트 → 동반 추락 부활 → 연결 끊김 → 수동 방 회귀, 콘솔 에러 0) + 1인/레이아웃/매칭 동시 클릭 13/13 + 실플레이 소크(103샘플·불일치 0).

## 게임 규칙 (v18)

### 🆕 v18 변경점 — 단방향 구출 물리 · 오리지널 스킨 5종 해금 · 새 로비 · 월간 시즌 랭킹
- **단방향 구출 물리(사용자 피드백: "구출해야하는 원숭이가 떨어진 원숭이의 물리적 영향은 안받았으면 좋겠다")**: 한쪽이 매달린(`hanging = true`) 동안 구출자(`hanging = false`, 위)는 매달린 파트너의 무게·로프 장력·줄 위치 보정·탄성 반동을 **전혀 받지 않습니다**. `applyRopeSpring`·`applyRopeCap`·`ropePairStep`(simulateJump)에서 매달림 상태(`anyHang`)일 때 비매달린 원숭이의 가중치/반동을 0으로 두고, 줄이 최대 길이를 넘으면 매달린 쪽만 앵커 쪽으로 끌려와 착지(구출)합니다. 구출자의 점프 궤적·속도는 파트너가 매달리지 않은 자유 점프와 소수점까지 동일(v17b에서는 최대 10.3px 뒤로/23.8px 아래로 끌려가고 전진 속도가 0까지 떨어졌음).
- **오리지널 캐릭터 & 점수 해금 스킨 5종**: 기존 클로버 원숭이 스프라이트를 완전 오리지널 디자인으로 교체 — `🧭 탐험가(0점, 기본)` · `🏴‍☠️ 해적 캡틴(500점)` · `🥷 닌자(1,500점)` · `🚀 우주비행사(3,000점)` · `👑 황금 왕관(5,000점)`. 각 스킨은 P1(황금 카라멜)/P2(코코아) 두 색 변형이 있어 2인 구분이 분명합니다. `localStorage` 최고 점수(`mj_best_score_v17`)로 해금을 판정하고, 게임 중 최고 기록을 넘으면 **신규 스킨 해금 토스트**가 뜹니다. 장착 스킨은 `mj_skin_v18`에 저장, 온라인 2인에서는 각 플레이어의 `skinId`를 presence/hello/state/스냅샷(`sk`)으로 동기화해 상대 화면에도 보입니다.
- **로비 전면 개편**: 상단 타이틀 + **🏆 월간 시즌 배지(`2026년 12월 시즌 · D-12`)** + 내 최고 기록, 중앙 **선택 스킨 라이브 프리뷰 캔버스**(P1·P2가 나뭇가지에 매달려 고무줄로 이어져 살랑살랑) + `🎨 스킨 선택` 버튼(모달: 5종 미리보기·해금 조건·진행률·장착), 하단 닉네임 · `🐒 1인 플레이` · `🤝 2인 협동`(방 만들기/코드 참여) · `🏆 시즌 랭킹`. 모바일 세로 390×844 한 화면에 스크롤 없이 들어갑니다.
- **월간 시즌 랭킹 보드(KST 한 달 단위)**: `YYYY-MM` 시즌 키, 매월 1일 00:00 KST 새 시즌(남은 일수 D-xx / 마지막 날 D-DAY). 모달에서 모드 필터(전체/1인/2인 협동), 1~3위 메달, 닉네임, 장착 스킨 아이콘·이름, 최고 거리 점수, `Lv.N` 난이도, 내 기록 하이라이트, 내 최고 기록 요약을 보여줍니다. 게임 오버 시 닉네임이 있으면 현재 시즌 랭킹에 자동 등록(동일 닉네임·모드·시즌은 최고 점수만 갱신). Supabase 테이블이 아직 없으면 브라우저 Worker에서 조용히 프로브해(메인 콘솔 에러 0) 로컬 기록 + "서버 동기화 대기" 안내로 폴백하고, `supabase_leaderboard.sql`을 실행하는 즉시 실시간 랭킹으로 전환됩니다.
- **캐시 버스팅**: `?v=20261219v18`.
- **검증**: QuickJS 단위·통합 50건(단방향 구출 물리 A1~A12 · 스킨 해금 로직 B1~B15 · 시즌 키/남은 일수 C1~C12 · v17/v17b 회귀 D1~D11 — 봇 3,000점 주행 포함) + v17b 회귀 19건(버전 표기만 v18로 갱신) + Playwright 65건(모바일 390×844 · 데스크톱 1280×800 — 로비 한 화면·프리뷰 애니메이션·스킨 모달·해금/장착/해금 토스트·랭킹 보드 폴백/필터/내 기록·실제 포인터 구출 시나리오·게임 오버 자동 등록 · 콘솔/페이지 에러 0) + 온라인 2인 스킨 동기화·2인 협동 랭킹 제출 8건 통과.

## 게임 규칙 (v17b)

### 🆕 v17b 변경점 — 1인 모드 카메라 앞선 캐릭터 고정 · 동반 추락 중복 수정 · 구출 직후 상태 정리
- **1인 모드 카메라 수평 고정(사용자 제보: "화면이 수평고정이 안되어있어서 게임테스트 해보기도 어렵다 ㅜ / 1인모드일때는 앞 케릭터 고정")**: 1인 모드의 카메라는 이제 '지금까지 가장 앞서 도달한 지점'(`cam.soloLeadX`, 단조 증가)만 따라갑니다. 앞선 캐릭터가 줄 반동·낙하로 뒤로 밀리거나 P1↔P2 앞뒤가 뒤바뀌어도 카메라가 뒤로 끌려가지 않고, 새로 앞서 나간 순간에만 부드럽게 전진합니다(`CAM_SOLO_KX=12`, 기준점은 화면 가로 45%). 선두가 화면 왼쪽 10% 안쪽까지 밀려나면 그 자리를 지킬 만큼만 천천히 후퇴합니다. 온라인 2인 모드의 '각자 자기 원숭이 중앙' 카메라는 그대로입니다.
- **cam.y 공중 출렁임 억제**: 1인 모드 세로 기준은 **발이 붙은 발판이 바뀔 때만** 목표가 변합니다(공중에 뜬 원숭이의 아래 발판을 미리 좇던 `platformBelowY` 추적을 1인 모드에서는 사용하지 않음). 둘 다 서 있으면 더 낮은 발판을 기준으로 삼아 고저차가 커도 둘 다 화면에 들어오고, 둘 다 공중이면 선두가 화면 높이 88% 아래로 내려가려 할 때만 최소한으로 따라 내려갑니다. 발판 조회는 `platById`로 고쳐 체크포인트 뒤 발판 정리(prune) 이후에도 정확합니다.
- **동반 추락 시 하트 중복 소모·토스트 중복 수정(영상 제보)**: 같은 스텝에 두 원숭이가 함께 데드존에 들어가면 `bothFell` 이벤트가 2번 쌓여(한 번은 부활 처리, 한 번은 `applyRespawn`이 남긴 `respawn` 이벤트를 같은 루프에서 다시 처리) `💔 하트 1개 소모` 토스트가 두 장 겹쳐 떴습니다. ① 엔진 `handleHang`에서 `bothFell`을 스텝당 1회만 발생, ② `handleEvents`는 틱 시작 시점의 이벤트 스냅샷만 처리, ③ 부활 피드백(소리·흔들림·토스트·카메라 스냅)은 `respawnFx()` 한 곳 + 550ms 중복 방지 창으로 통일 — 하트는 정확히 1개만 소모되고 토스트는 1회만 뜹니다. 온라인 게스트의 `respawn` 원격 이벤트·`authRespawn` 중복도 같은 창으로 막습니다.
- **구출 직후 상태 정리 확인**: 매달린 원숭이가 발판에 착지해 구출되는 그 스텝에 `hanging=false · wasHanging=false · onGround=true`로 즉시 정리됩니다(발판 충돌로 끌려 올라와 착지하는 경로에서도 즉시 해제). 플레이 중 `hanging && onGround`(구해줘!! 잔류) 상태 0프레임 확인.
- **캐시 버스팅**: `?v=20261219v17b`.
- **검증**: QuickJS 회귀 19건(동반 추락 bothFell 1회·하트 1개·부활 1회·구출 직후 상태·부활 초기화) + 기존 v17 QuickJS 65건 + Playwright 48건(모바일 390×844·데스크톱 1280×800 — 결정적 카메라 시나리오[후퇴 90px에도 cam.x 후퇴 0·전진 추적·P2 추월 시 전진만·화면 왼쪽 끝 안전 후퇴] · 실제 포인터 봇 22초[cam.x 후진 0px·방향 반전 0회·선두 오프셋 평균 0.49·표준편차 0.03·cam.y 총 변동 607px/반전 4회 — v17은 2024px/42회] · 동반 추락 하트 1개·토스트 1회·게임 오버 · 구출 직후 상태 · 에러 0) + 온라인 2인 9건 통과.

## 게임 규칙 (v17)

### 🆕 v17 변경점 — 무한 스테이지 · 거리 점수 · 구간별 난이도 · 슬링샷 로프 · 기둥 벽 충돌 수정
- **무한 스테이지(골인 없음)**: v16의 0~약 1,000점 구간(25,200px, 발판 90개)은 원본 그대로 유지하고, 그 뒤로 발판·바나나·숨겨진 체크포인트가 끝없이 절차 생성됩니다. 방 시드(`mulberry32`)를 호스트가 만들어 게스트와 공유하므로 온라인 2인도 완전히 같은 맵을 봅니다. 지나온 먼 뒤쪽 발판·바나나는 정리하되 현재 부활 체크포인트 주변(뒤 1,800px 포함)은 절대 보존합니다.
- **거리 점수 HUD**: `score = floor(max(0, maxX - 220) / 25)` (1점 = 25px). 상단 중앙에 큰 점수, `Lv.1` 난이도 배지, `최고 기록`(localStorage `mj_best_score_v17`), 바나나 수·시간, 하트 3개를 표시합니다.
- **구간별 난이도**: 0~999 Lv.1 · 1,000~2,999 Lv.2 · 3,000~4,999 Lv.3 · 5,000~6,999 Lv.4 · 이후 2,000점마다 +1(Lv.8 이후 최대 난이도로 포화). 단계가 오를수록 발판이 좁아지고 간격·고저차가 커지며 crumble·수평/수직/사선 무빙·점프 버섯·좁은 기둥·윗길/아랫길 분기 루트가 늘어납니다. 모든 생성 발판은 실제 점프 물리(+고무줄 매달림 한계)로 도달 가능함을 배치마다 검증합니다.
- **난이도 돌파 연출**: 1,000점·3,000점… 경계에서 배경 테마가 ±700px 구간에 걸쳐 크로스페이드(`golden → blossom → autumn → dusk → mist → night …` 6가지 순환, 신규 **벚꽃 숲 `blossom`** 테마 추가)되고, `🔥 1,000점 돌파 · 난이도 Lv.2` 배지가 잠시 표시됩니다.
- **게임 오버 화면**: 최종 거리 점수 · 최고 기록 · 달성 난이도 · 모은 바나나 · 생존 시간 · 낙하 횟수.
- **슬링샷 로프 물리**: 줄이 팽팽해지면 앞선 주자는 거의 안 당겨지고 뒤처진 친구(서 있거나 공중이거나 매달린 상태)가 줄 방향(앞·위 양력 포함)으로 포물선을 그리며 던져집니다. 매달린 친구 구출도 더 높고 길게 튕겨 오릅니다.
- **기둥 벽 충돌 수정(v16 제보 버그)**: 시각적으로는 지면까지 깊은 흙 기둥 몸통으로 그려지지만 충돌 높이가 26px에 불과했던 낮은 흙 발판(예: b3l1/b3l2)을 포함해 흙·기둥 발판의 몸통 전체(`platEffH` = 1,600px)를 충돌체로 사용하고, 매달림·진자 스윙·공중·구출·로프 당김·온라인 원격 위치에도 최소 침투 방향 AABB 밀어내기(`resolveMonkeyWalls`)를 적용해 벽을 통과하지 않습니다.
- **캐시 버스팅**: `?v=20261219v17` (v17b에서 `?v=20261219v17b`로 갱신).
- **검증**: QuickJS 단위·통합 테스트 65건 통과(점수·구간 경계·테마 순환·시드 결정론·12,000점까지 생성·생성 발판 도달성 0 미도달·정리 안전성·기둥 벽 충돌·슬링샷·하트 회귀·온라인 스냅샷·봇 3,000점 주행) + Playwright 43건(모바일 390×844 · 데스크톱 · 실제 포인터 봇 1,000점 Lv.2 돌파 · 배지/테마 · 게임오버/재도전 · 기둥 관통 0 · 에러 0) + 온라인 2인 시드 동기화 9건 통과.

## 게임 규칙 (v16)

### 🆕 v16 변경점 — 더 심플하고 재미있고 더 길게 (25,200px 대장정 · 사라지는 발판 · 점프 버섯 · 심플 HUD)
- **더 길게 — 25,200px 대장정 Stage 1**: 기존 9,000px(발판 32·바나나 115)에서 **약 2.8배** 확장 — 발판 **90개**(수평 무빙 6·수직 리프트 4·좁은 기둥 8·판자 18·**사라지는 발판 13**·**점프 버섯 4**), 바나나 **297개**, 고저차 448px(y 92~540), 숨겨진 체크포인트 **26개**(화면 표시·토스트 없음 유지). 5개 테마 구간(`autumn → dusk → mist → night → golden`)이 20%씩 이어지는 심리스 크로스페이드 구조와 골인 지점(x=24,565)은 그대로.
- **바나나 297개**: 봇 주행 궤적(기본·윗길 강제·아랫길 강제)에서 뽑아 배치 — 윗길(하이리스크)은 촘촘히, 아랫길(안정)은 드물게. 전량 도달 가능(297/297) 검증.
- **하트 3개 밸런스 재조정(10분=600초 기준)**: `drainRate(t) = 0.0020 × (1 + 0.0023 × t)` (누적 소모 = 0.0020t + 0.0023t²). 바나나 없이 **618.9초** 생존(580~650초 목표 — 10분을 살짝 못 버팀), 바나나 1개 회복 = `clamp(drainRate × 10, 0.03, 0.14)` (초반 +3.0% → 10분 시점 +7.5%). 12초마다 1개(600초에 ~50개 = 전체의 17%)를 먹으면 10분을 넘겨서도 생존. 추락 부활 시 하트 1개 소모는 유지.
- **사라지는 발판 (`type: 'crumble'`)**: 금 간 낡은 회색빛 나무판자. 착지하면 부들부들 흔들리며 **0.95초 카운트다운**(금이 점점 벌어지고 부스러기 낙하) → 아래로 부서지며 사라짐(충돌 해제, `crumbleBreak`) → **2.8초 뒤 반투명에서 서서히 재생**(0.45초 페이드, `crumbleRevive`). 카운트다운은 착지할 때마다 새로 시작. 상태는 `world.time` 기반 결정론 타이머이며 온라인 스냅샷 `cr` 필드로 게스트에 동기화됩니다.
- **점프 버섯 (`type: 'mushroom'`)**: 통통한 주황/빨강 갓의 정글 버섯. 밟는 순간 `playMushroomBounce()`(통통~ 신스음) + 갓이 찌그러졌다 펴지는 애니메이션(`State.mushAnim`)과 함께 **vy −1030·vx 440**으로 튕겨 오릅니다 — 상승 **195px**(홀드 풀점프 최대 181px보다 높다), 같은 높이에서 **약 345px** 전진. 턴·매달림·고무줄 물리와 그대로 어우러지고, 버섯 위에는 설 수 없습니다.
- **윗길 vs 아랫길 분기 4곳**: 분기 1(plateau1 뒤)·2(g12 뒤)·3(m5 뒤)·5(g20 뒤). 아랫길은 넓은 안정 발판(바나나 드묾), 윗길은 사라지는 판자·좁은 판자·점프 버섯으로 이어지는 하이리스크 루트(바나나 촘촘). 두 길 모두 골인까지 완주 가능 검증.
- **더 심플한 HUD**: 상단을 **스테이지 번호 배지 · 🍌 바나나 · ⏱ 시간 · ❤️ 하트 3개**만 남긴 컴팩트한 두 줄로 정리(고무줄 미니 바 장식 제거, 안내 문구·도움말 축약).
- **캐시 버스팅**: `?v=20261219v16`.
- **검증**: QuickJS 단위·통합 테스트 57건 통과(구조·crumble 21건·mushroom 9건·하트 밸런스 8건·봇 완주 3회·분기 4곳 양방향·체크포인트 26곳 재출발·바나나 297/297) + Playwright headless Chromium 모바일 390×844 DPR2 + 데스크톱 1280×800 36건 통과(심플 HUD·crumble 착지→shake→gone→revive→solid·mushroom 튕김/사운드/찌그러짐·실제 포인터 입력 봇 진행·콘솔/페이지 에러 0·네트워크 실패 0).

### v15 변경점 (유지) — 하트 3개 생명력 · 시간 가속 감소 · 바나나 회복 · 게임 오버
- **하트 3개 생명력**: `world.hp = 3.0` (하트 1개 = `1.0`, `MAX_HP = 3.0`).
- **시간 경과 감소 + 가속**: 게임이 진행 중일 때만(로비·클리어·게임오버 제외) 매 프레임 `dt`만큼 줄어들고, 시간이 지날수록 빨라집니다 — `drainRate(t) = 0.0022 × (1 + 0.0045 × t)` (t = 시작 후 경과 초).
  - 시작 ≈ 7.5분에 1하트 속도 → **2분간 아무것도 안 먹고 서 있어도 hp 2.665** (여유) → 5분 시점 2.35배(0.00517/초) → 10분 시점 3.7배(0.00814/초, 2분에 1하트).
  - 바나나를 하나도 못 먹으면 약 **587초(9분 47초)**에 생명력이 다해 게임 오버 — 평균 10분 플레이 기준 밸런스.
- **바나나 회복**: 바나나 1개 = 현재 감소 속도의 약 14초 분량을 회복 — `heal = clamp(drainRate × 14, 0.035, 0.18)`. 초반엔 소량(+3.5%), 후반 감소가 빨라지면 더 크게 회복(+7.2% at 5분, +11.4% at 10분)해 후반 역전·생존이 가능합니다. 하트가 이미 가득(3.0)이면 3.0 유지.
- **부활 & 게임 오버**: 두 원숭이가 모두 떨어져 부활(`applyRespawn`)할 때 **하트 1개(1.0)를 소모**하고 체크포인트에서 부활합니다. 남은 하트가 **1개 미만(hp < 1.0)**이면 부활 불가 → `world.gameOver = true`. 시간 경과로 `hp <= 0`이 되어도 즉시 게임 오버.
- **상단 하트 3개 실시간 게이지**: HUD 중앙(스테이지 숫자·바나나/시간 아래)에 하트 3칸이 놓이고, 각 하트는 SVG 클리핑으로 **아래에서부터 현재 생명력 비율만큼만 빨갛게 채워집니다** (hp 2.65 → 하트1 100% · 하트2 100% · 하트3 65%). 시간이 지나면 3번째 하트가 서서히 비워지고, 바나나를 먹으면 반짝이며 부드럽게 차오릅니다. 하트 1개 미만이 되면 마지막 하트가 은은하게 맥박칩니다.
- **게임 오버 화면**: `💔 생명력이 다했어요!` + 현재 기록(진행도·모은 바나나·플레이 시간·낙하 횟수) + **`🔁 다시 도전` / `🏠 로비로`** 버튼. 다시 도전하면 hp 3.0으로 초기화됩니다.
- **온라인 동기화**: 스냅샷에 `hp`·`go`(gameOver)·`dr`(drainRate)·`gr`(게임 오버 사유)를 실어 호스트 권위로 게스트에 실시간 반영합니다.
- **캐시 버스팅**: `?v=20261218v15`.
- **검증**: QuickJS 엔진 단위 테스트 40건(초기값·감소/가속·2분 2.665 유지·587초 사망·바나나 회복/캡·부활 소모/게임오버·스냅샷) + 기존 v14 통합 Stage 1 회귀 테스트 57건(봇 완주 포함) 통과, Playwright headless Chromium 모바일 390×844 DPR2 + 데스크톱 51건 통과(하트 3개 렌더링·실시간 게이지 감소·바나나 회복·위험 맥박·게임 오버 화면·다시 도전·에러 0).

### v14 변경점 (유지) — 고저차·긴장감 리뉴얼 & 1~5구간 심리스 통합 Stage 1
- **Stage 1~5를 하나의 연속된 거대한 `Stage 1`('빛깔 정글 대장정')로 통합**:
  - 흩어져 있던 비슷한 반복 구간(발판 70개 → 32개, 맵 폭 24,620px → 9,000px)을 과감히 덜어내고 5개 구간의 핵심 재미와 퍼즐만 압축·재배치했습니다. `STAGES = [ Stage 1 ]` 배열 구조는 그대로라 추후 Stage 2를 덧붙일 수 있습니다.
  - 상단 HUD 숫자는 항상 `1`이고, 골인하면 `🏁`로 바뀝니다. `STAGE N CLEAR!` 자동 전환 없이 정상 광장 골인 시 바로 결과 화면이 뜹니다.
  - 결과 화면 버튼은 **`🔁 다시 도전`** / **`🏠 로비로`** 두 개로 정리했습니다(온라인 2인 재도전·리셋도 호스트 권위 스냅샷으로 동기화). 게스트는 호스트 스냅샷의 `cleared`로 결과 화면을 표시합니다.
- **고저차와 긴장감이 살아있는 코스** (y=200~540, 고저차 약 340px):

  | 구간 | X 위치 | 테마 | 핵심 내용 |
  | --- | --- | --- | --- |
  | **구간 1 · 가을 낮 숲** | 0~20% | `autumn` | 출발(540) → 계단식 판자 오르막 4단(505→468→430→388) → 좁은 기둥(345) → 고지대 발판(300) |
  | **구간 2 · 황혼 노을 숲** | 20~40% | `dusk` | 고지대 판자·**최고 고지대(205)** 등반 → **우회/장력 절벽(간격 340 · 위쪽 판자 +80)** → **3단 계단 낙하(205→310→415→500)** → 저지대(500) |
  | **구간 3 · 안개 청록 숲** | 40~60% | `mist` | 우회 절벽 건너편 좁은 기둥(500) → **수평 무빙(60px) · 좁은 기둥 · 수직 리프트(460↔380) · 좁은 기둥(400)** → **매달림→구출 절벽(간격 330)** |
  | **구간 4 · 별빛 밤 숲** | 60~80% | `night` | **밤 협곡 낙하(530)** → **수직 리프트(520↔440)** → 판자·좁은 기둥 오르막(470→420→370) → **장거리 수평 무빙 발판 다리(170px 이동)**로 건너는 400px 절벽 |
  | **구간 5 · 황금 구름 정상** | 80~100% | `golden` | 좁은 기둥(370) → 판자(320) → 좁은 기둥(275) → 수평 무빙(60px) → **최고봉 판자(200)** → **정상 광장(225) 골인** |

  - **숨겨진 체크포인트 11개**(출발 포함): 구간 전환부(20/40/60/80% 경계 300px 내)와 우회 절벽 앞·절벽 건너편·구출 절벽 앞/뒤·무빙 다리 앞/뒤·정상 광장마다 배치. 화면에는 예전처럼 깃발/토스트 없이 조용히 저장되고, 추락 시 그곳에서 부활합니다.
  - **바나나 115개**: 시뮬레이션 봇의 주행 동선과 플랫폼 위를 따라 자연스럽게 배치했고, 전량 도달 가능(115/115)을 검증했습니다.
- **구간별 심리스 배경 테마 크로스페이드**: X 진행률(`초점 원숭이 x / 맵 폭`)이 20/40/60/80% 경계의 ±5.5%(≈±495px) 구간에 들어오면 이웃 테마 사이를 스무스스텝으로 색 보간합니다 — 하늘·햇살/노을·별·반딧불·안개·나무 레이어·나뭇잎·흙/잔디 색까지 모두. 경계에서 배경이 뚝 끊기거나 멈추지 않습니다.
- **고저차 대응 카메라 Y 추적**: 세로 목표를 원숭이 중심이 아니라 **발밑 발판(지면)의 높이**로 잡습니다. 같은 발판 위 점프 중에는 목표가 변하지 않아 camY가 절대 출렁이지 않고(구간 1 오르막에서 방향 반전 0회), 더 높은/낮은 발판으로 건너가거나 낙하할 때만 지수 스무딩(시정수 0.30초)과 속도 상한(상승 520px/s · 하강 820px/s)으로 부드럽게 따라갑니다. 매달린 친구가 있으면 화면을 조금 더 내려 둘 다 보이게 합니다.
- **v13 규칙 유지**: 구출 후에는 발이 붙은 구출한 원숭이에게 턴이 남고, 체크포인트 깃발/안내 그래픽·토스트는 숨깁니다.
- **캐시 버스팅**: v14 당시 `?v=20261218v14` (v15에서 `?v=20261218v15`로 갱신).
- **검증**: QuickJS 엔진 테스트 57건 통과(구조·체크포인트·구출 후 턴·온라인 스냅샷·봇 완주·바나나 115/115), Playwright headless Chromium 모바일 390×844 DPR2 테스트 64건 통과(실제 포인터 입력 봇으로 통합 Stage 1 완주 42.9초 · 카메라 이탈 0프레임 · 테마 크로스페이드 스윕 · 버튼 동작), 온라인 2인 동기화 테스트 7건 통과.

### v13 변경점 (유지)
- **체크포인트 비노출**: 체크포인트 도달 판정·부활 위치 저장은 엔진에서 그대로 동작하지만, 화면에 깃발/표지판/안내 그래픽을 그리지 않고 도달 토스트·소리·파티클도 띄우지 않습니다(조용히 저장만). 출발 지점의 START 표지판만 남아 있습니다.
- **구출 후 턴 판정**: 턴은 **발이 땅에 닿아 있는(grounded) 원숭이**의 것입니다. 구출에 성공하면 `lastJumper`를 피구출자로 두어, 구출된 원숭이가 착지한 순간 턴이 그쪽으로 넘어가지 않고 **발을 붙인 구출한 원숭이가 다음 점프를 이어 갑니다**(구출되어 튕겨 오르는 동안에는 절대 턴을 갖지 못함). 그 다음 점프부터는 정상 교대로 돌아갑니다.
- (v13 당시 Stage 1~5 멀티 스테이지는 v14에서 위의 단일 통합 Stage 1로 합쳐졌습니다.)

### v12 변경점 (유지)
- **고퀄 카툰 원숭이 일러스트 스프라이트 교체**: 코드 도형 드로잉 대신 AI로 생성한 **2등신 치비 원숭이 일러스트**(큰 둥근 귀·하트형 크림 얼굴 마스크·초롱초롱한 까만 눈·작은 코와 미소·동그란 몸통과 팔다리·말린 꼬리·머리 위 초록 네잎클로버)를 256×256 투명 PNG로 후처리해 적용했습니다. P1은 따뜻한 황금 카라멜, P2는 부드러운 코코아/밀크초코. 배경은 가장자리부터 Flood-fill로 투명화하고 외곽선 안쪽 얼굴·눈은 그대로 보존, 안티앨리어싱 페더링으로 흰 테두리(halo)를 제거했습니다.
- **상태별 모션 연출**: 정지 시 귀여운 숨쉬기 바운스, 홀드 상승 시 앞으로 기울임 + 위로 늘어난 스트레치, 하강 시 아래로 기울임 + 떨림 + `!` 표시, 매달림 시 밧줄을 쥔 손을 피벗으로 스윙 + 땀방울, 착지 시 통통 튀는 스쿼시.
- **밧줄 손 위치 맞춤**: `ropeHand()`를 스프라이트의 양손 비율 위치로 맞춰 밧줄 매듭이 자연스럽게 손에 연결됩니다.
- **이미지 로드 전/실패 폴백**: 이미지가 준비되지 않았거나 로드에 실패하면 기존 벡터 치비 원숭이 스프라이트가 그대로 그려집니다.

### v11 변경점 (유지)
- **상단 가이드 토스트 제거**: 게임 시작·플레이 중 상단을 가리던 안내/가이드 토스트("1인 플레이! 누르면…", "손 떼면 턴이…", 조작 안내 등)가 자동으로 뜨지 않습니다. 도움말은 우상단 `?` 버튼을 눌렀을 때만 열립니다. (`구해줘!!`·`어이!!` 같은 캐릭터 말풍선 연출은 그대로)
- **무빙 발판 공중 레일 제거**: 수직 리프트 위로 그려지던 공중 줄(레일)을 없애 발판만 깔끔하게 공중에 떠 있습니다.
- **발판 방향 표시 제거**: 움직이는 발판 위 `↔` / `↕` 방향 배지도 없앴습니다.
- **Stage 1 → Stage 2 멀티 스테이지**:
  - **Stage 1 · 가을 낮 숲**: 11개 발판의 입문 코스(흙 기둥·나무 판자·수평 무빙 발판 1개, 체크포인트 2개, 고지대 보너스 바나나 루트, 골인). 바나나 29개.
  - **Stage 2 · 노을 숲**: 완전히 새로운 15개 발판 지형 — 연속 나무판자 오르막, 수평 무빙 + 수직 리프트 조합, 2인용 넓은 무빙 발판, 고지대 보너스 루트, 리드미컬한 절벽 점프 구간, 체크포인트 3개. 바나나 40개(총 69개). 배경이 보랏빛 노을 하늘·반딧불·에메랄드 잔디로 바뀝니다.
  - Stage 1 골인 시 **`STAGE 1 CLEAR!`** 배너 연출(약 1.6초) 후 **자동으로 Stage 2**로 이동하고 상단 중앙 숫자가 `1` → `2`로 바뀝니다. Stage 2 진행 중 추락하면 Stage 2의 체크포인트에서 부활합니다.
  - Stage 2까지 골인하면 최종 결과 화면이 뜨고, **`🔁 Stage 1부터`** 또는 **`⏭ Stage 2 재도전`**을 고를 수 있습니다.
  - 온라인 2인도 호스트 권위 스냅샷(`sg` 스테이지 필드)으로 Stage 1→2 전환이 양쪽에 동기화됩니다.

### v10 변경점 (유지)
- **측면 카툰 원숭이 재드로잉**: 참고 영상의 원숭이처럼 오른쪽을 바라보는 둥글고 앙증맞은 **3/4 측면 2등신 치비**로 새로 그렸습니다. 큰 머리 + 크림빛 얼굴 마스크 안의 **까맘 세로 타원형 눈 2개**(작은 윗부분 하이라이트만), 작은 코·입, 머리 위 초록 네잎클로버, 말린 꼬리, 짙은 갈색(`#3d2415`) 외곽선. P1은 따뜻한 황금빛 카라멜, P2는 부드러운 소프트 코코아/밀크초코. 5배 슈퍼샘플링(`400×430`) 유지.
- **1인 플레이 모드**: 로비의 `🐵 1인 플레이 (혼자 두 마리 조작)` — AI 봇 없이 혼자서 **P1·P2를 번갈아 직접 조작**합니다. 화면을 누르면 지금 차례인 원숭이가 점프하고, 손을 떼면 턴이 즉시 다음 원숭이에게 넘어가 다시 누르면 바로 그 원숭이가 점프합니다. 둘 다 공중이면 입력은 조용히 무시됩니다(“어이!” 없음).
- **플레이어별 중앙 카메라**: 카메라 가로(`cam.x`)는 두 원숭이의 중간이 아니라 **내가 보는 원숭이가 화면 가로 45% 지점**에 오도록 부드럽게 따라갑니다. 2인 온라인에서는 호스트 폰은 P1, 게스트 폰은 P2가 각자 중앙에 오고, 1인 플레이에서는 앞선 주자(`max(x)`)가 중앙에 옵니다. 세로(`cam.y`) 공중 고정은 v9 그대로입니다.
- **매달림 문구**: 절벽에 매달리면 원숭이 위에 간단명료한 **`구해줘!!`** 말풍선이 뜹니다.

### v9 변경점 (유지)
- **카메라 안정화**: 세로 카메라(`cam.y`)는 스테이지 높이에 고정되고 **가로로만 스무딩 스크롤**됩니다. 점프·하강 등 공중에 뜬 동안 `cam.y` 변동은 0.00px이며, 착지해 있을 때만 아주 느리게(시정수 1.6초·최대 26px/s) 높이를 보정합니다. 렌더 흔들림도 가로 방향만 적용됩니다.
- **고화질 카툰 리마스터**: 도트 픽셀 배경/지형을 버리고 따뜻한 가을 숲 배경(레이어드 나무·캐노피·햇살·단풍잎 프레임·떨어지는 나뭇잎), 매끄러운 카툰 발판(황금빛 잔디 캡·흙 기둥·나무 판자·파란 무빙 발판), 새 카툰 원숭이(짙은 갈색 `#3d2415` 라운드 외곽선, 큰 반짝이는 눈, 크림 얼굴/배, 볼터치, 초록 네잎클로버, P1 황갈색·P2 초코색)로 전면 교체. `devicePixelRatio`를 최대 3까지 반영하고 `imageSmoothingQuality = 'high'`로 렌더링합니다.
- **효과음 전면 개선**: Web Audio 신스 엔진(컴프레서 포함)으로 점프 '뾱~!', 손 떼기 '휘익', 착지(재질별 ground/plank/pillar/blue '톡·통'), 줄 팽팽 '띠용~'(`twang` 장력 피치), 바나나 '띠링!'(콤보 음계 상승), 매달림 '어어-', 구출 팡파르 '따단!', 추락 '어어어-'를 새로 구성했습니다. "어이!"는 기존 `eoi.mp3`를 유지합니다.
- **줄 장력·점프 각도 보완**: 완만한 아치(초기 38.4°, 홀드 궤적 36°, 사선 하강 56.8°)는 유지하면서, 팽팽함 구간을 넓히고(0.24→0.58) 강성(TAUT_K 4.8·K2 0.032·BOUNCE 1.62)을 키웠습니다. 팽팽한 줄에서 점프하면 줄 방향 탄성 킥(`TAUT_LAUNCH_BOOST 120`)이 붙어 뒤처진 원숭이는 더 멀리 튕겨 오르고(+60.9px) 앞선 원숭이는 뒤로 당겨지며(−41.8px), 공중에서 줄에 걸린 원숭이는 호를 그리며 되돌아옵니다. `simulateJump`/`ropePairStep`이 같은 함수를 써서 예측 오차는 0.00px입니다.

### 👆 화면 아무 곳이나 누르면 바로 점프 · 완만한 사선 상승 → 사선 아치 낙하
- 좌/우 이동은 없습니다. **화면(캔버스) 아무 곳이나 누르면** 점프합니다(PC는 `Space` / `↑` / `W` 또는 마우스 누르기). 상단 소리/나가기/`?` 아이콘은 제외.
- 모바일 점프 버튼은 없앴습니다 — 상단 아이콘을 뺀 **게임 화면 어디든** 터치/홀드하면 됩니다.
- **누르는 그 순간 즉시 이륙**합니다(차지 게이지 없음).
- **누르고 있는 동안**(최대 `0.50s`)에는 중력이 아주 약해(`HOLD_GRAVITY=120`) 가로 등속(`JUMP_VX=460`)으로 **완만한 대각선 위로** 일정하게 상승합니다(`JUMP_VY=365`, 초기 상승각 약 38.4°, 홀드 궤적 기울기 약 36°).
- **손을 떼는 순간**(또는 최대 홀드 시간 도달)에도 궤적은 꼭짓점을 살리되 수직 추락은 아닙니다: 가로 속도 ×0.68 유지(`RELEASE_VX_MULT`), 아직 상승 중이면 상승 속도를 ×0.32로 부드럽게 꺾고(`RELEASE_VY_MULT`, 최소 40px/s 하강 `RELEASE_VY_MIN`). 이후 중력 2600으로 꼭짓점→착지까지 약 57°의 **사선 아치**를 그리며 앞으로 미끄러지듯 내려옵니다. 짧게 톡 누르면 작은 점프, 길게 누르면 높이·멀리!
- AI 예측(`MJ.simulateJump`)과 `MJ.jumpReach`는 같은 꺾임 함수(`kinkOnRelease`)를 그대로 적용해 실제 물리와 100% 일치합니다.
- **하단 바 없음**: v8에서 화면 아래 홀드 게이지 바를 없앴습니다. 추진 중 느낌은 머리 위 `▼` 턴 인디케이터, 원숭이 자세·흰 테이퍼드 궤적, 고무줄 색/진동만으로 전달합니다.
- **미니멀 HUD**: 좌상단 소리/나가기 아이콘, 중앙 상단 큰 스테이지 숫자(`1`→`2`, 완주 시 `🏁`)와 작은 바나나·시간, 우상단 `?` 도움말 버튼뿐입니다. 고무줄 장력은 얇은 미니 바로 은은하게 표시됩니다.
- **모바일 세로 화면**: 세로형 시야(450px 폭)가 화면을 가득 채워 여백 없이 플레이합니다.
- **손을 뗀 뒤의 낙하는 사선으로**: 추진이 끝나면 일반 중력(2600)과 남은 가로 탄력(×0.68)으로 앞으로 전진하며 사선 아치로 내려옵니다. 매달린 원숭이는 고무줄이 무게를 받쳐 주어 유효 중력이 50%로 줄어 구출 점프가 가능합니다.
- **착지 스쿼시**: 발판에 닿는 순간 몸이 납작하게 눌렸다가 복원되는 탄성 애니메이션이 들어갑니다.
- **흰색 테이퍼드 공중 궤적**: 원숭이가 공중에 떠 있는 동안 몸 뒤로 이어지는 **깨끗한 흰색 리본 궤적**이 꼬리 끝은 뾰족하고 가늘게, 원숭이 쪽은 부드럽게 넓어지며 남아 속도감과 포물선을 보여 줍니다.

### 🔁 턴 교대
- **착지한 원숭이만** 점프할 수 있습니다. 공중에 있거나 줄에 매달린 원숭이는 턴을 갖지 못합니다.
- A가 누르고(추진 중) 있는 동안 B는 점프할 수 없고, **A가 손을 뗀 때부터**(B가 발판에 착지해 있으면) B가 점프할 수 있습니다.
- 시작은 P1(호스트/플레이어)부터. 둘 다 착지해 있으면 마지막으로 점프한 쪽의 상대에게 턴이 갑니다.
- 한 명이 떨어져 매달리면 턴은 **착지해 있는 원숭이**에게 돌아가며, 그 원숭이가 점프해 고무줄 탄성으로 매달린 친구를 끌어올려 구출합니다.
- **v13 구출 후 턴**: 구출이 성공해 피구출자가 발판에 착지해도, 턴은 **발이 땅에 붙어 있는 구출한 원숭이**에게 남습니다(구출되어 날아오는 동안 피구출자는 절대 턴을 갖지 못함). 구출한 원숭이가 다음 점프를 마치면 그때부터 정상 교대로 넘어갑니다.
- 현재 턴인 원숭이 머리 위에 **주황색 역삼각형(▼)** 인디케이터가 표시됩니다.

### 😤 성급하면 “어이!!”
- 1P가 아직 손을 안 뗐거나 턴이 아직 넘어오지 않았는데 다른 플레이어가 성급하게 점프 버튼/화면을 누르면, 누른 원숭이 위로 **큼직한 “어이!!” 말풍선**이 팝업되고 **실제 “어이!” 소리**(`eoi.mp3`, 실패 시 Web Audio 폴백)가 울립니다. 점프는 되지 않습니다.
- 온라인 멀티플레이에서도 Broadcast로 전파되어 양쪽 화면에 말풍선과 소리가 함께 울립니다.

### 🚀 선/후발 보정 (체감용 — 화면에 수치 비표시)
- **앞선 원숭이 −10%**: 상대보다 앞서 있으면 줄에 끌려 점프력이 0.90배로 줄어듭니다.
- **뒤처진 원숭이 +10%**: 뒤처져 있으면 줄이 끌어줘 점프력이 1.10배가 됩니다. 나란히 있으면 100%.
- 보정 수치는 화면에 표시하지 않습니다(머리 위 배지·HUD 칩 없음 — 이름표만 표시). 플레이 체감으로만 느껴집니다.

### 🪢 고무줄 장력 · 매달림 · 구출
- 평소 줄은 기본 길이 230으로 자연스럽게 처져 출렁입니다. 일정 거리 이상 벌어지면 점점 팽팽해지며 강성이 커지고(**v9: 비율 0.24→0.58에서 추가 강성, 하드 캡 380px 반발 계수 1.62**), 줄이 **주황→빨강빛으로 조여들며** 글로우·진동·스파크·‘탱-’ 부챗살 표시가 살아납니다(시각 텐션은 비율 0.08부터 시작). 팽팽해지는 순간 `twang` 이벤트가 발생해 장력에 따라 피치가 오르는 탄성음이 납니다.
- 점프가 짧아 절벽 아래로 떨어지면 **고무줄에 대롱대롱 매달려** 출렁입니다. 매달린 원숭이는 스스로 점프할 수 없고, 머리 위에 **`구해줘!!`** 말풍선이 뜹니다.
- 위 원숭이가 점프해 끌어당기면 고무줄 탄성이 매달린 친구를 튕겨 올려 발판에 착지시킵니다(**구출**).
- 둘 다 데드존으로 떨어졌을 때만 가장 최근 통과한 체크포인트에서 함께 부활합니다.

### 🗺 코스 (v14 · 통합 Stage 1 '빛깔 정글 대장정')
가을 낮 숲 → 황혼 노을 숲 → 안개 청록 숲 → 별빛 밤 숲 → 황금 구름 정상이 하나로 이어진 코스 — 발판 32개, 바나나 115개, 숨겨진 체크포인트 11개. 체크포인트는 화면에 표시되지 않고, 추락 시 가장 최근 통과한 체크포인트에서 조용히 부활합니다.

### 🎨 디자인 (v9 고화질 카툰)
- **배경**: 따뜻한 크림·복숭아 하늘 + 햇살 광원/빔 + 4겹 레이어드 가을 숲(연한 복숭아 → 금빛 → 주황 → 진한 단풍빛 나무 줄기·가지·캐노피), 위쪽을 감싸는 단풍잎 프레임, 살랑살랑 떨어지는 나뭇잎 파티클.
- **발판**: 황금빛 잔디 캡(물결 스캘럽·풀잎·작은 단풍잎)과 부드러운 흙결 줄무늬·자갈이 있는 흙 기둥, 둥근 나무 판자, 그라데이션 파란 무빙 발판/리프트.
- **원숭이 (v10 측면 카툰)**: 오른쪽을 바라보는 3/4 측면 2등신 치비 — 큰 머리, 크림빛 얼굴 마스크, 깔끔한 까맘 세로 타원형 눈 2개, 작은 코·입, 볼터치, 머리 위 초록 네잎클로버, 말린 꼬리, 짙은 갈색(`#3d2415`) 라운드 외곽선. P1은 따뜻한 황금빛 카라멜 브라운, P2는 부드러운 소프트 코코아/밀크초코. 디자인 단위당 5px 슈퍼샘플링(`400×430` 스프라이트)으로 상승(rise)·하강(fall)·매달림(hang)·정지(idle) 포즈를 미리 그려 고해상도로 렌더링합니다.
- **고해상도**: `devicePixelRatio`를 최대 3까지 반영, `imageSmoothingEnabled = true`, `imageSmoothingQuality = 'high'`. 픽셀 렌더링(`pixelated`)은 사용하지 않습니다.
- 꼬인 황갈색 고무줄 질감(장력이 높아지면 주황→빨강으로 변하며 진동). 코스 중간에 두 캐릭터가 나란히 설 수 있는 **폭 120px 파란 무빙 발판 2개**가 있습니다(13→14 구간, 15→16 구간).

## 조작 요약
- **PC**: `Space` / `↑` / `W` 또는 마우스 누르기 → 누르면 바로 점프 · 누르고 있으면 추진 · `R` 체크포인트 복귀 · `M` 음소거
- **모바일**: **화면 아무 곳이나 누르기** → 누르면 바로 점프 · 누르고 있으면 완만한 사선 상승, 손 떼면 앞으로 미끄러지듯 사선 하강 (상단 소리/나가기/`?` 아이콘 제외)

## 멀티플레이

- Supabase Realtime의 **Broadcast + Presence** 채널만 사용합니다 (DB 테이블 없음).
  - URL: `https://rettmzrijjietdugtjmf.supabase.co`
  - Publishable key: `sb_publishable_n5ut68CDrErDFgV-VaWGEA_3JWt_81V`
- 로비에서 **⚡ 빠른 매칭**(v19 자동매칭 — 코드 없이 대기열에서 자동 연결) 또는 **방 만들기**(4자리 코드 + `?room=XXXX` 초대 링크 복사) → 친구가 코드나 링크로 참가.
- 호스트가 체크포인트·바나나·구출·리셋·클리어와 **턴 상태(`lastJumper`·점프 카운터)**를 권위 값으로 동기화하고, 각자 자기 원숭이의 위치·상태·**홀드 추진 여부**를 20Hz로 보내 서로의 추진 상태와 턴을 공유합니다. 점프/홀드 종료/“어이!”는 즉시 Broadcast로 전파됩니다.
- **🐵 1인 플레이 (혼자 두 마리 조작)**: 방 없이 바로 플레이. AI 없이 혼자서 P1·P2를 번갈아 조작합니다 — 누르면 차례인 원숭이가 점프, 손을 떼면 턴이 바로 상대에게 넘어가 다시 누르면 다음 원숭이가 점프합니다.
- 구 버전의 `🤖 혼자 연습하기 (AI 파트너)` 모드(엔진 `mode: 'practice'`)는 테스트용으로 엔진에 남아 있지만, 게임 UI는 v10부터 1인 플레이(`mode: 'solo'`)만 제공합니다.
- v14 통합 Stage 1도 호스트 권위 스냅샷(`sg` 스테이지 · `tj` 턴 · `c` 클리어 · `cp` 체크포인트 · `b` 바나나 · v15 `hp`/`go`/`dr`/`gr` 생명력 · v19 `rs`/`sm`/`mx`/`tr`)으로 동기화됩니다. 골인 시 호스트 스냅샷의 `cleared`로 게스트도 결과 화면을 띄우고, v19부터 **다시 도전은 두 사람이 모두 *(둘 다 동의)*해야** 호스트가 새 시드로 `resetRun` 후 스냅샷·`rematchStart` 이벤트로 양쪽을 동시에 리셋합니다(한쪽만 누르면 투표 대기 상태만 표시).
- 로컬(`localhost`/Safari 등 `navigator.clipboard` 불가)에서는 초대 링크 복사가 `execCommand('copy')` 폴백을 사용합니다.

## 테스트용 훅
- 엔진(`MJ`)은 QuickJS/Node에서 그대로 불러 단위·완주 시뮬레이션을 돌릴 수 있습니다 (`MJ.simulateJump`, `MJ.planJump`, `MJ.computeTurn`, `MJ.step`).
- 브라우저에서는 `window.__MJ`로 상태 확인이 가능합니다 (`State.lastEoi`, `audio.eoiCount`, `eoiAudio`, `cam`, `view`, `spriteSize` 등).

## 배포

1. GitHub에 `monkey-jump` 공개 저장소를 만들고 이 폴더 내용을 `main` 브랜치 루트에 푸시
2. 저장소 **Settings → Pages → Build and deployment → Branch: `main` / `/ (root)` → Save**
3. 1~2분 뒤 `https://jinsoo-ai.github.io/monkey-jump/` 확인
