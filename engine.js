/* =========================================================================
 *  🐒 몽키 점프 v35 — 게임 엔진 (물 푹 빠짐·부력 리바운드 · 털 색 테스트 전체 해금 · 로열 백작 커플 라벨)
 *
 *  v35 핵심 — 사용자 요청: 물에 빠졌을 때 뗏목 가장자리에 겹쳐 보이지 않게 "푹 빠졌으면 좋겠어" /
 *   "퐁당해서 꼬르륵거리는 걸루" / 점프·하강은 "팔을 벌려서 자연스럽게 내려오는 모습이었으면 좋겠어" /
 *   "지금은 테스트니까 색상도 풀어주라"
 *   1) 물 웅덩이 수영 깊이: WATER_FLOAT_DEPTH 18 · WATER_BUOY_K 38 · WATER_DRAG_Y 3.4 · WATER_SURF_DAMP 24 —
 *      입수 시 가상 바닥(WATER_MAX_DEPTH 118px)까지 푹 잠겼다가 부드럽게 리바운드해 가슴·목 높이(발끝 수면 아래 약 38px)에서 잔잔히 떠오른다.
 *      물은 그대로 무사망 — 탈출 점프 배율·물리 판정식은 변경 없음. (물속 클리핑·앞면 수면 레이어·퐁당/꼬르륵은 game.js)
 *   2) 스페셜 스킨 카드 라벨: sp_royal name '로열 백작·공작부인 커플' → '로열 백작 커플'(한 줄). (리본·버스트·잔상은 game.js)
 *   3) FUR_UNLOCK_TEST_MODE = true — 테스트 기간 20색 전체 해금(해금 단계 1000~19000·누적 기록 로직 유지, false 로 출시 복귀).
 *
 *  (v34 이하 기록)
 *  🐒 몽키 점프 v34 — 게임 엔진 (털 색 20색 누적 바나나 해금 · 스페셜 커플 스킨 6종 성별(gd) 동기화 · 바나나 간격 140px · 황금 바나나 2%)
 *
 *  v34 핵심 — 사용자 요청: 털 색 20색 가로 스크롤 + 누적 바나나 1,000개마다 해금 / 스페셜 스킨 6종 남·여 성별 /
 *   "바나나가 두개 연속으로 있지 않았으면 좋겠고" / "황금바나나도 너무 많아"
 *   1) FUR_COLORS 20색(brown 무료 + 19색 unlockBananas 1000~19000) · furUnlocked/effectiveFurId/nextFurLocked.
 *   2) SPECIAL_SKINS 6종(sp_dracula·sp_hanbok·sp_rudolph·sp_gentleman·sp_royal·sp_astro_sp) — isSpecial·price·unlockedForTest·variants(m/f).
 *      createWorld({ g0, g1 }) · makeSnapshot().gd · applySnapshot 성별 동기화. soloGenders/onlineGenderFor.
 *   3) BANANA_MIN_DIST 140 · addRowBananas 항상 1개 · dedupeBananas 가까운 바나나 제거 · GOLDEN_EVERY 45(약 2%).
 *
 *  (v31 이하 기록)
 *  🐒 몽키 점프 v31 — 게임 엔진 (바나나 겹침 정리 · 황금 바나나 & 로프 피버 · 바이옴 순서 개편)
 *
 *  v31 핵심 — 사용자 요청: "늘리는것이 아니라 겹쳐지지 않도록 정리해주고" / "안전장치 할수 있는 부분들 만들어주고,
 *   시비 걸리지 않게 하자" / "우리만의 고유 기믹도 넣어주면 좋을 것 같구"
 *   1) 바나나 겹침 정리: 배치 가드 BANANA_MIN_DIST(34px) + 반올림 좌표 검사 + dedupeBananas 최종 안전 패스.
 *      줄 간격(36px)과 전체 배치는 그대로 — 겹침만 없앤다.
 *   2) 바이옴 순환 개편(오리지널 진행): 초록 정글 → 노을 화산 → 빙하 협곡 → 단풍 계곡 → 구름 벚꽃봉 → 달빛 유적.
 *      기존 일러스트 배경 자산을 그대로 쓰고 순서·이름(BIOME_LABELS)·유도 단락만 다시 맞춘다.
 *   3) 고유 기믹 ✨ 황금 바나나 & 로프 피버: id % 8 === 7 (휴식 단독 제외) 바나나가 황금 바나나가 되며,
 *      먹으면 회복 3배(cap) · +50 보너스 점수 · 5초 피버(줄 황금 발광). 시드·id 기반 결정적이라 온라인 2인 동기화.
 *
 *  (v30 이하 기록)
 *  🐒 몽키 점프 v30 — 게임 엔진 (원숭이 털 색깔 시스템 · 롤러 전원 이동 · 웅덩이 경계 정리)
 *
 *  v30 핵심 — 사용자 요청: "원숭이 색깔도 개성있었으면 좋겠어" → "🔥 둘 다! (스킨마다 어울리는 기본 털 색깔 + 원하면 팔레트로 내 맘대로 변경)"
 *   1) 원숭이 털 색깔(Fur Color): SKINS 각 스킨에 어울리는 defaultFur + 자유 팔레트 FUR_COLORS(10색) 추가.
 *      · 실제 색 변환은 game.js 의 tintSkinCanvas(런타임 캔버스 캐시)가 assets/skin_{id}_p{1,2}_mask.png 털 마스크로만 수행 —
 *        의상·얼굴·윤곽선은 보존하고 물리·기믹·맵은 무변경.
 *      · createWorld({ fur0, fur1 }) · makeSnapshot().fur · applySnapshot — 온라인 2인 털 색 동기화(미지값 'auto' 폴백).
 *   2) 롤러(컨베이어) 뗏목: 차례(world.turnOwner)와 무관하게 롤러 위에 서 있는 모든 활성 원숭이가
 *      CONVEYOR_SPEED(96px/s)로 벨트 방향으로 밀린다. 반대 방향 걷기 저항(inputs[i].dir)은 입력이 있는 원숭이만.
 *   3) 웅덩이(pool) 경계: secAddFloorPool 이 웅덩이 좌우 끝을 인접한 고정 기둥(흙·기둥 발판)의 벽면에 빈 틈 없이 맞물리게 스냅한다
 *      (뗏목·얇은 판자·무빙 발판은 벽이 아니므로 그 너머의 가까운 고정 기둥 벽까지 연장). 물리 판정식은 그대로.
 *
 *  (v28 이하 기록)
 *  🐒 몽키 점프 v28 — 게임 엔진 (버섯↔도깨비불 완전 분리 · 양방향 롤러(컨베이어) 뗏목 · 낙석 두 명 트리거)
 *
 *  v28 핵심 — 사용자 제보: "1. 맵이 겹쳐서 계속 바뀌는 현상 2. 버섯 통과 후 도깨비불 궤적코스라 죽을 수 밖에 없음
 *   3. 영상에서 나왔던 화살표 그려진 발판은 롤러식으로 움직이는거였는데 그냥 땟목이네.." + "롤러 발판은 양방향으로
 *   만들어 배치해줘" + "낙석은 두플레이어가 돌 근처로 갔을때 부터 흔들리기 시작할 수 있도록 변경!"
 *   1) 버섯 바운스 궤적 ↔ 도깨비불(airFloater) 완전 분리:
 *      - mushroomBounceBox(p): 버섯에서 튕겨 오르는 포물선(MUSHROOM_VY=1030 · 중력 2600 · 여러 수평 속도
 *        ±440~±640 표본 · 착지 위치 표본)이 지나는 원숭이 몸통 영역을 하나의 상자로 계산한다.
 *      - addFloater(): 이 상자와 겹치는 도깨비불은 아예 배치하지 않는다(배치 시 차단).
 *      - sanitizeFloaters(lv): 생성 후 후처리 살균 — 모든 버섯의 바운스 상자와 겹치는 도깨비불을 자동 제거.
 *        초반부 시드(buildPrefixTemplate)·무한 구간 단락(genFeature)·월드 복사(buildWorldLevel)마다 실행.
 *   2) 양방향 롤러(컨베이어) 뗏목(conveyor: +1 오른쪽 >>> · -1 왼쪽 <<<):
 *      - surfaceRaft(kind 'raft')에 conveyor 필드를 두고, 차례인 원숭이가 그 위에 서 있는 동안
 *        CONVEYOR_SPEED(96px/s)로 화살표 방향으로 밀린다(step() 안에서 결정적 처리 → 호스트·게스트 동일).
 *      - 반대 방향 입력(inputs[i].dir)으로 걷기 저항(CONVEYOR_WALK_SPEED 150px/s) 가능, 점프(460px/s)로 탈출 가능.
 *      - 롤러 뗏목은 일반 뗏목보다 넓다(192~236px) — 밀려도 점프할 여유. 용암 위에서도 뗏목 윗면은 안전(무피격).
 *      - raftCrossing(+1/-1 교대) · thinPillarRun(-1/+1) · skyRaftCombo(+1/-1) 단락에 양방향으로 배치한다.
 *      - 일반 뗏목(conveyor 0)은 화살표 없는 깔끔한 통나무·내화 현무암 판으로 그린다(game.js).
 *   3) 낙석(fallingRock) 트리거 변경: 한 명만 근처에 와도 흔들리던 것을 → 활성 원숭이 '두 명 모두' 트리거 범위
 *      (가로 ROCK_TRIGGER_X 이내 + 세로 밴드) 안에 들어왔을 때부터 흔들리도록 변경(혼자만 오면 그대로 idle).
 *   4) v24~v27 기능(6종 일러스트 배경·물 수영·추락선·불덩이·낙석 완화·밤송이/도깨비불 완화·뗏목·5스킨·
 *      KST 월간 랭킹·온라인 2인 빠른 매칭)은 100% 유지.
 *
 *  (v27 이하 기록)
 *  🐒 몽키 점프 v27 — 게임 엔진 (수면·용암 뗏목 surfaceRaft · 2층 판자 구조물 · 밤송이/도깨비불 여유 완화)
 *
 *  v27 핵심 — 사용자 요청: "이 구조도 추가해줘. 그리고 밤송이랑 공중부유 방해물은 구도상 딜레이타임까지 하면
 *   타이트 한부분이 있어 조금 여유가 있었으면 좋겠어" (첨부 영상 2개 분석 → 아래 구조물·단락)
 *   1) 수면/용암 뗏목(surfaceRaft): 넓은 waterPool·lavaPool 의 수면/용암 표면 바로 위(6px)에 떠 있는 가로 납작한
 *      뗏목 발판(kind 'raft', style 'raftWater'|'raftLava'). 밟으면 안전하게 서서 점프할 수 있고, 고정형과 느린
 *      좌우 왕복형(p.move · world.time 결정적)을 함께 쓴다. 원숭이가 뗏목 위에 서 있으면(standingPlat=raft) 절대
 *      용암 피격이 나지 않도록 용암 판정에서 raftSupport 를 먼저 확인하고, 물 웅덩이 수영 판정에서도 제외한다.
 *      뗏목은 일방통행(위에서 착지) 발판 — 옆면·머리 충돌이 없어 물속에서 탈출할 때 걸리지 않는다.
 *   2) 신규 단락 4종(18 → 22종):
 *      raftCrossing — 긴 물/용암 웅덩이 표면 위 surfaceRaft 징검다리 건너기
 *      doubleDeckPlanks — 높은 쪽/낮은 쪽 2층으로 엇갈리게 놓인 얇은 나무 판자 브릿지(위/아래 루트 선택)
 *      thinPillarRun — 아주 좁고 높은 기둥 4~6개가 리듬감 있게 이어진 뒤 넓은 물/용암 웅덩이 + 뗏목
 *      skyRaftCombo — 높낮이 다른 무빙 슬랩 2개 + 공중 얇은 나무 판자 + 수면/용암 뗏목 복합 단락
 *      초반부 시드(prefix)에는 바이옴별로 raftCrossing(정글)·doubleDeckPlanks(단풍)·thinPillarRun(핑크)·
 *      skyRaftCombo(설산)을 한 번씩 섞고, 물 웅덩이도 정글에 한 번 유도한다.
 *   3) 지상 패트롤(groundPatrol) 여유 확대: 최소 기둥 폭 140→184 · 끝 여백 24→48 · 속도 58~104 → 40~72(약 30% 감속) ·
 *      양 끝 방향 전환 시 0.45~0.55초 잠깐 멈춤(world.time 결정적) · 피격 반경 13→11.
 *   4) 공중 부유 방해물(airFloater) 여유 확대: 주기 4.2~6.0s → 6.5~8.5s · 진폭 축소(±22~36 / ±12~22, 짝수 눈금) ·
 *      피격 반경 12→10 · 최소 틈 폭 148px + 좌우 여백 24px(이륙·착지 지점 침범 금지) · 기본 높이 188~234px(메인
 *      점프 궤적 정중앙을 비워 일반 점프는 아래로 통과).
 *   5) v24~v26 기능(6종 일러스트 배경·크리스프 경계·물 수영·추락선·불덩이·낙석·복어·바나나 축소·고무줄·구출·
 *      5스킨·월간 랭킹·온라인 2인)은 100% 유지.
 *
 *  (v26 이하 기록)
 *  🐒 몽키 점프 v26 — 게임 엔진 (오리지널 구조물·방해물 3종 + 다채로운 단락 확장 · 6종 일러스트 배경은 game.js)
 *
 *  v26 핵심 — 사용자 피드백: "구조물 같은거 이야기한거야 / 구조물 배치 등등"
 *   1) 지상 패트롤(groundPatrol): 넓은 기둥(w>=140) 위를 좌우로 순찰하는 가시 방해물. 체크포인트(휴식) 발판 금지.
 *   2) 물속 헤엄 방해물(waterSwimmer): 넓은 waterPool(폭>=240) 수면 아래를 좌우로 헤엄. 물은 여전히 무사망, 이 방해물에 닿을 때만 사망.
 *   3) 공중 부유 방해물(airFloater): 틈 위 공중을 8자·사인파로 떠다니는 도깨비불/유령 램프. 밝은 본체 중심 반경으로 공정 판정.
 *   4) 세 방해물 모두 world.time 만의 결정적 함수(삼각파/사인·8자) — 온라인 호스트·게스트 위상이 정확히 일치.
 *   5) 단락 확장(18종): patrolPillars(넓은 기둥 순찰→좁은 기둥) · swimmerCrossing(긴 물 위 얇은 징검다리·무빙) ·
 *      ghostGap(도깨비불 틈) · skyTower(초고층 좁은 기둥 연속 점프) · gauntlet(넓은 기둥 순찰→좁은 기둥→긴 용암/물 구간 콤보, Lv.2+).
 *      rockAmbush 는 Lv.2+ 에서 이동 발판을 섞고, 밤 묘지·고난도 구간에는 틈 위 공중 부유 방해물을 가끔 추가한다.
 *   6) 초반부 시드(prefix)는 바이옴별 대표 방해물 단락을 한 번씩 거치도록 유도(정글=물속 헤엄 · 단풍=기둥 순찰 ·
 *      밤 묘지=도깨비불 · 핑크 산맥=하늘 기둥 탑 · 설산=물속 헤엄).
 *   7) v25의 크리스프 바이옴 경계·단락 믹스·물리·수영·추락선·낙석·불덩이·온라인·랭킹은 100% 유지.
 *
 *  (v25 이하 기록)
 *  🐒 몽키 점프 v25 — 게임 엔진 (바이옴 전환 연출 개선: 긴 크로스페이드 제거 · 경계 X 크리스프 존)
 *
 *  v25 핵심 — 사용자 피드백: "이맵으로 바뀔때 너무 부자연스러워 300대 ~ 600대 전환 / 7000대 9000대 전환"
 *   1) 20% 길이(나무·하늘·색 보간)의 반투명 크로스페이드 제거 — 어두운 밤 묘지와 밝은 핑크 산맥이 섞여 탁한 회색/자주색이 되던 문제.
 *   2) zoneThemeNameAtX(x, startX, mult): 세계 X 기준 크리스프 존(경계 왼쪽=이전 바이옴 · 경계부터=새 바이옴).
 *      초반부 경계는 20/40/60/80%(5040·10080·15120·20160px), 무한 구간은 난이도 경계(1,000·3,000·5,000·7,000·9,000점…).
 *   3) themeBoundaries(fromX, toX, startX, mult): 화면에 들어온 경계 목록 { x, left, right } — game.js 가 경계 왼쪽/오른쪽을
 *      서로 다른 바이옴 슬래브로 클리핑 렌더해 하늘·나무·장식·파티클이 섞이지 않게 한다.
 *   4) 2인 1.25배에서 1,000점 경계(20,220px)가 초반 80% 경계(20,160px)와 60px 차로 붙는 경우 뒤 경계를 생략해 눈 조각을 방지(ZONE_MIN_GAP_PX).
 *   5) 게임플레이·물리·기믹·수치(v24의 모든 밸런스)는 100% 유지.
 *
 *  v24 핵심 — 사용자 피드백: "물에서는 죽는게 아닌데 빠져버리면 죽네.. 그리고 공중에서 두명이 다 떠있을때
 *   다 떨어지지도 않았는데 죽는경우들이 있어. 공중에서는 두명 모두 아래로 끝까지 떨어졌을때 죽는걸로하자"
 *   + "불이랑 돌떨어지는 속도가 넘 빨라 그리고 돌은 크기도 조금더 컸으면 좋겠어! 불은 영상속처럼 불꼬리가
 *   왔다갔다 할 수 있도록 했으면 좋겠구"
 *   1) 물 웅덩이(waterPool) 사망 판정 완전 제거 — 물속 부력·항력·가상 바닥(수영)으로 수면 근처에 머물고,
 *      물속에서도 점프(터치 차지/이륙)로 탈출할 수 있다. 물보라(waterSplash)만 띄우고 절대 죽지 않는다.
 *      용암(lava)·불덩이(fireball)·낙석(rock) 직접 피격만 즉사 유지.
 *   2) 공중 추락 사망선(fallY) — 화면 하단 바깥(뷰포트 하단+여유)까지 두 원숭이 모두 머리끝까지 떨어졌을 때만 사망.
 *      한 명만 떨어지면 기존 매달림/구출 메커니즘 유지. (v23은 레벨 고정 deathY=700에서 죽어 모바일 세로 화면에서
 *      아직 화면 안인데도 죽었고, 물 웅덩이에 발이 닿기만 해도 공중에서 조기 사망했다.)
 *   3) 불덩이 완화: FIRE_VY 900→560 · FIRE_GRAVITY 1550→600 (체공 약 1.87초, 정점 261px 유지) · 주기 3.1~4.1초.
 *      불꼬리는 이동 반대 방향으로 길게 뻗어 좌우로 흔들린다(그리기: game.js drawFireball, 판정은 밝은 코어 FIRE_RADIUS).
 *   4) 낙석 완화: ROCK_GRAV 2150→840 · ROCK_MAX_VY 1050→640 (약 40% 느리게) · 크기 ROCK_W/H 44×36→58×48 (약 +32%).
 *
 *  v23 핵심 — 사용자 피드백: "패턴 파악해서 몽키점프에 추가해줘 1. 공중에서 떨어지는 돌 2. 바닥에 불이랑 튀어오르는 불
 *   3. 여러가지 유형의 맵들 / 그리고 바나나 갯수좀 줄여줘.. 금방 하트가 차서 재미가 없고 / 맵도 너무 단순해서 더 재미있게"
 *   1) 낙석(fallingRock): 좁은 기둥·틈 위 공중에 떠 있는 각진 바위. 원숭이가 트리거 범위(ROCK_TRIGGER_X) 안에 들면
 *      흔들림(wobble) 0.65~0.85초 예고(그림자·먼지·균열 전조) 뒤 수직 낙하한다. 맞으면 즉시 사망(하트 1개 차감 → 체크포인트 부활,
 *      RESPAWN_PROTECT 0.8초 동안 재피격 방지). 바닥·용암에 부딪히면 부서지고 2.8~3.6초 뒤 원래 자리로 재생성된다.
 *      체크포인트(휴식) 발판 바로 위에는 절대 배치하지 않는다. 온라인 2인은 호스트 권위 상태를 스냅샷 rk 로 동기화한다.
 *   2) 용암/물 웅덩이(lavaPool·waterPool): 기둥·발판 사이 구덩이를 채우는 출렁이는 바닥 — 닿으면 즉시 사망(용암=불꽃, 물=물보라).
 *   3) 불덩이(fireball): 용암 바닥의 간헐천이 주기(2.6~3.4초)마다 기포·붉은 빛 전조(FIRE_WARN 0.5초) 뒤 수직으로 포물선 분사한다.
 *      world.time 만의 결정적 주기 함수(fireballStateAt)라 호스트·게스트의 위상이 자동으로 일치한다.
 *   4) 바이옴 테마 6종 순환: 초록 정글(jungle) → 단풍 숲(maple) → 밤 묘지(graveyard) → 핑크 하트 산맥(pinkpeaks) →
 *      설산·빙하(snowglacier) → 화산/노을(volcano). 초반부 5구간도 같은 순서로 크로스페이드한다(그리기 스타일·재질은 game.js).
 *   5) 단락 13종: 기존 7종(warmup·mushroom·smallMoving·crumble·mushMoving·crumbleMush·stairs) +
 *      waterPool(물 웅덩이 + 징검다리/무빙) · lavaCrossing(용암 위 좁은 기둥·크럼블·무빙) · fireGeyser(불덩이 분출을 넘는 구간) ·
 *      rockAmbush(흔들리다 떨어지는 낙석 회피) · pillarRun(폭이 다른 기둥 고저차 리듬) · mixedHazard(Lv.2+: 물/용암 + 낙석 + 무빙 콤보).
 *      연속 동일 단락 금지 · Lv.가 오를수록 위험 단락 비중 증가 · 표지판 없이 물리·시각 전조만으로 읽히게.
 *   6) 바나나 대폭 축소(약 70% 감축): 쉬운 발판 일렬(행) · 무빙 중앙 · 버섯 대량 아치를 제거하고, 고위험 디딤 발판·
 *      단락 끝에 가끔 1개(드물게 2개)만 둔다. 회복량(반비례 0.12→0.03)은 v21 그대로.
 *   7) v20·v21·v22 안전장치·물리·온라인 2인·랭킹은 100% 유지.
 *
 *  v22 핵심 — 사용자 피드백: "몽키 분기는 없어도 될 것 같아 / 가르키는 표지판 없어도 돼 /
 *   반복되지 않아도 이런 패턴이 나오겠구나 하는 느낌이 오도록, 패턴이 뒤섞여도 돼 다채로웠으면 좋겠어"
 *   1) 분기(branch) 구간 완전 제거 — 상·하단 갈림길 없이 단일 경로의 깔끔한 흐름.
 *   2) 표지판(hint) 완전 제거 — plat.hint·SECTION_HINT·game.js drawHintSign 삭제.
 *   3) 고정 순환 탈피 — 시드(mulberry32) 기반 섹션 믹스(연속 동일 섹션 금지):
 *      warmup · mushroom · smallMoving · crumble + 콤보 mushMoving(버섯→무빙 착지) ·
 *      crumbleMush(크럼블→버섯 탈출) · stairs(고저차 계단 도약)가 뒤섞여 나온다.
 *   4) 표지판 없는 물리·시각 전조 —
 *      · 버섯: 진입 발판 끝 입구 버섯 1개 + 위로 솟는 바나나 아치(mushRiseBananas) → 버섯 바운스/콤보
 *      · 소형 무빙: 먼저 왕복하는 예고용 무빙 발판 1개 → 92~104px 상하·좌우·대각 무빙 조합
 *      · 크럼블: 여유 있는 안전 발판 뒤 첫 단독 크럼블 1개 → 리듬 체인
 *   5) v20·v21 안전장치·물리는 100% 유지 (지면 원숭이 줄 고정 0px · 바나나 반비례 회복·정렬 · 구출 튕김 제거/턴=피구출자 ·
 *      체크포인트 안전 발판 · pruneWorld 보존 · RESPAWN_PROTECT).
 *
 *  v21 핵심 — 사용자 피드백 6가지 (v22에서 섹션 순환·분기·표지판은 위처럼 개편)
 *   1) 발이 땅에 닿아 있는 원숭이는 줄이 아무리 팽팽하게 당겨져도 이동 0px (applyRopeSpring·applyRopeCap·ropePairStep):
 *      지면 원숭이에 스프링 힘·슬링샷 팝(SLING_GROUND_POP)·위치 보정 가중치를 모두 0으로 — 한쪽만 공중이면 공중인 쪽이
 *      초과분 전부를 가져가고, 둘 다 공중일 때만 줄 탄성·포물선 스윙이 작용한다.
 *   2) 생명력 감소 가속 강화(drainRate(t)=BASE*(1+0.005t) → 5분 2.5배·10분 4.0배·무바나나 600초 생존) +
 *      바나나 회복량을 반비례로 수정(heal(t)=0.12/(1+0.0028t), 0.03 하한 → 초반 12%·5분 6.5%·10분 4.5%) +
 *      바나나 정렬 배치(발판 위 중앙 일렬 2~4개 · 무빙 중앙 1개 · 점프 포물선 아치 3개 · 버섯 바운드 궤적 아치 4개).
 *   3) 구출 후 통통 튕김 제거(매달림 하드캡 반동 0·착지 시 vx=vy=0·지면 고정) + 구출 후 턴 판정 수정:
 *      A(구출자)가 B(피구출자)를 구출하고 둘 다 착지하면 다음 턴은 반드시 피구출자 B — lastJumper = 구출자(1-i).
 *      (v13~v20 은 lastJumper=피구출자로 두어 구출자가 연속 턴을 받았다)
 *   4) 점프 버섯 적극 활용 — 입구 버섯 + 연속 버섯 바운스 체인, 높은 발판/상단 지름길로 튕겨 올리는 도약 버섯,
 *      버섯 궤적을 따라 이어지는 바나나 아치.
 *   5) 캐릭터 두 마리가 딱 서는 96~104px 소형 무빙 발판(상하·좌우·대각 조합) 구간 — 예고 왕복 발판 1개 뒤에 배치.
 *   6) 맵 전체(손제작 초반부 0~25,200px + 무한 생성 구간)를 단락(섹션) 구조로 구성 —
 *      (v21은 5종 고정 순환이었으나 v22에서 시드 기반 다채로운 믹스로 개편하고 분기·표지판을 없앴다.)
 *      난이도(Lv.)가 오를수록 sectionParams(tier) 로 간격·속도·조합 밀도가 체계적으로 상승한다.
 *
 *  v20 핵심 — 2인 모드 부활 직후 연속 추락 버그 수정 · 리스폰 안전 발판 보장 · 부활 안정화 창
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
 *  v16 핵심(v21 이전 손제작 구간을 대체) — "더 심플하고 재미있고 더 길게"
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
    /* v21: 발이 땅에 닿아 있는 원숭이는 줄이 아무리 팽팽해져도 절대 끌려가지 않는다.
     *  (아래 세 상수는 v17 슬링샷 시절의 값 — v21부터는 지면 원숭이에 적용하지 않는다. 호환용으로만 남김) */
    SLING_GROUND_TAUT: 0.46,  // (v21 미사용) 지면 원숭이 슬링샷 임계값
    SLING_GROUND_POP: 460,    // (v21 미사용) 지면에서 튀어 오르던 상승 속도(px/s)
    SLING_KICK_VX: 180,       // (v21 미사용) 뒤처진 원숭이 전진 탄성 킥(px/s)
    SLING_MAX_V: 900,         // 슬링샷으로 얻는 속도 안전 상한(px/s)
    HANG_CAP_BOUNCE: 0,       // v21: 구출(매달림) 중 줄 최대 길이에서의 반동 계수 0 — 통통 튕기는 모션 제거(한 번 부드럽게 올라와 착지)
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
    TEST_START_MAX: 500000,    // v37: ?start=<점수> 테스트 시작 모드의 안전 상한(0..500000) — 랭킹·최고기록 미반영
    /* ── v38: 후반(10,000점+) 초소형 '반마리' 정밀 발판 · 신규 구도 5종 ── */
    MICRO_W_MIN: 36,           // v38: 초소형 정밀 발판 최소 폭(px) — 원숭이 스프라이트 70px(IMG_SPR)의 약 0.51배(반마리)
    MICRO_W_MAX: 48,           // v38: 초소형 정밀 발판 최대 폭(px) — 스프라이트의 약 0.69배(~0.8배 이내)
    MICRO_TIER_MIN: 6,         // v38: 초소형 발판·신규 구도는 Lv.6(9,000점~, 10,000점 포함) 이상에서만 등장
    MICRO_TIER_PEAK: 8,        // v38: Lv.8(13,000점~)부터 신규 구도 비중이 더 커진다
    /* v19: 2인 협동(온라인 host/guest · 로컬 2인)은 거리 점수 1.25배 — 1인은 그대로 1.0배 */
    SOLO_SCORE_MULT: 1.0,
    COOP_SCORE_MULT: 1.25,
    TIER1_END_SCORE: 1000,     // 0~1,000점 = Lv.1 (v16 손제작 구간)
    TIER_STEP_SCORE: 2000,     // 1,000점 이후 2,000점마다 Lv.2 → Lv.3 → ...
    GEN_AHEAD: 3200,           // 현재 최대 x보다 이만큼 앞까지 무한 발판을 미리 생성
    KEEP_BEHIND: 1800,         // 현재 체크포인트보다 이만큼 뒤쪽 발판만 정리(그 앞·체크포인트 주변은 절대 보존)
    TIER_BLEND_X: 700,         // (v24 이하 호환용) 난이도 구간 경계 크로스페이드 폭 — v25부터는 경계에서 선명하게 분리
    ZONE_MIN_GAP_PX: 900,      // v25: 바이옴 경계가 너무 붙으면(예: 2인 1.25배 1,000점과 초반 80% 경계 60px 차) 뒤 경계를 생략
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

    /* ── v15: 생명력(하트 3개) — v21: 감소 가속 체감 강화 + 바나나 회복량 반비례(갈수록 감소) ── */
    MAX_HP: 3.0,               // 최대·초기 생명력 (하트 1칸 = 1.0)
    HP_BASE_DRAIN: 0.0020,     // 시작 시 초당 감소량(/초) — 무바나나 생존 정확히 600초(10분)
    HP_DRAIN_ACCEL: 0.0050,    // v21: 시간 가속 계수: drainRate(t) = BASE * (1 + 0.005 * t) — 5분 2.5배, 10분 4.0배
    HP_HEAL_START: 0.12,       // v21: 바나나 1개 회복량 — 초반 0.12 하트(최대 캡)부터 시작해 시간이 갈수록 줄어든다
    HP_HEAL_DECAY: 0.0028,     // v21: 회복량 감소 계수: heal(t) = START / (1 + DECAY * t) — 5분 ≈0.065, 10분 ≈0.045, 18분≈0.03
    HP_HEAL_MIN: 0.03,         // 후반 최소 회복량 하한
    HP_HEAL_MAX: 0.12,         // 최대 회복량 캡(초반)
    HP_REVIVE_COST: 1.0,       // 부활 1회에 소모하는 하트

    /* ── v16: 사라지는 발판( crumbe ) · 점프 버섯( mushroom ) ────── */
    CRUMBLE_DELAY: 0.95,       // 착지 후 부들부들 흔들리다 아래로 부서지기까지(초) — 착지할 때마다 새로 시작
    CRUMBLE_REVIVE: 2.8,       // 사라진 뒤 다시 반투명으로 재생되기까지(초)
    CRUMBLE_REVIVE_FADE: 0.45, // 반투명 → 원래 모습으로 서서히 재생되는 시간(초)
    MUSHROOM_VY: 1030,         // 점프 버섯이 튕겨 올리는 상승 속도(px/s) — 상승 약 195px(홀드 점프 최대 184.4를 넘는 높이)
    MUSHROOM_VX: 440,          // 점프 버섯에 밟힌 순간 보장되는 전진 속도(px/s) — 높고 멀리

    /* ── v23: 낙석(fallingRock) · 용암/물 웅덩이(lavaPool/waterPool) · 불덩이(fireball) ── */
    ROCK_W: 58,                // v24: 44 → 58 (약 +32%) 낙석 충돌 박스 폭(각진 바위) — 그려지는 바위 본체와 일치
    ROCK_H: 48,                // v24: 36 → 48 (약 +33%) 낙석 충돌 박스 높이
    ROCK_TRIGGER_X: 135,       // v28: 활성 원숭이 '두 명 모두' 이 가로 거리 안에 들면 흔들림 예고 시작(한 명만 오면 idle)
    ROCK_WOBBLE_MIN: 0.65,     // 흔들림 예고 최소(초) — 돌마다 0.65~0.85 사이 결정적 값
    ROCK_WOBBLE_MAX: 0.85,
    ROCK_GRAV: 840,            // v24: 2150 → 840 (약 40% 느린 낙하 — 같은 높이 낙하 시간 약 1.6배)
    ROCK_MAX_VY: 640,          // v24: 1050 → 640 (최대 낙하 속도도 함께 낮춤)
    ROCK_RESPAWN_MIN: 2.8,     // 부서진 뒤 재생성까지 최소(초)
    ROCK_RESPAWN_MAX: 3.6,     // 부서진 뒤 재생성까지 최대(초)
    POOL_SURFACE_GAP: 56,      // 웅덩이 표면은 통과 발판 중 가장 낮은 발판 윗면보다 이만큼 아래
    POOL_MAX_Y: 648,           // 웅덩이 표면 최대 y (데드존 700 위)
    FIRE_PERIOD_MIN: 3.1,      // v24: 2.6 → 3.1 (느려진 체공 1.87초 + 전조 0.5초에 맞춘 주기)
    FIRE_PERIOD_MAX: 4.1,      // v24: 3.4 → 4.1
    FIRE_WARN: 0.5,            // 분사 직전 기포·붉은 빛 전조(초)
    FIRE_VY: 560,              // v24: 900 → 560 (약 38% 느린 분사 — 체공 약 1.87초)
    FIRE_GRAVITY: 600,         // v24: 1550 → 600 (정점 높이 약 261px 유지 · 호스트·게스트 동일)
    FIRE_RADIUS: 17,           // 불덩이 밝은 코어(본체) 충돌 반경(px) — 꼬리 끝은 판정 제외

    /* ── v24: 물 웅덩이 수영(부력·항력) · 공중 추락 사망선 ── */
    WATER_GRAVITY_MULT: 0.30,  // 물속 중력 배율(0.30×2600=780px/s²)
    WATER_DRAG_X: 3.4,         // 물속 수평 항력(1/s)
    WATER_DRAG_Y: 3.4,         // v35: 물속 수직 항력(1/s) — 4.6 → 3.4로 낮춰 입수 시 더 깊게 푹 잠긴다
    WATER_FLOAT_DEPTH: 18,     // v35: 부력 평형 기준 깊이(수면 아래 발끝 px) — 10 → 18, 평형 수심 ≈ 38px(가슴·목 높이, 머리는 수면 위)
    WATER_BUOY_K: 38,          // v35: 부력 스프링(1/s²) — 44 → 38, 부드러운 리바운드 후 잔잔히 안정
    WATER_BUOY_MAX: 6000,      // 부력 가속 상한(px/s²)
    WATER_SURF_DAMP: 24,       // v35: 부력 평형 근처(위로 떠오를 때) 추가 감쇠(1/s) — 수면 밖으로 튀지 않고 잔잔히 가슴 높이로 복귀
    WATER_MAX_DEPTH: 118,      // 웅덩이 가상 바닥(발끝 최대 깊이) — 이보다 깊이 가라앉지 않는다
    WATER_JUMP_VY_MULT: 1.15,  // (v24~v35 물속 탈출 점프 — v36부터 물속 자기 점프 불가로 미사용, 호환용)
    WATER_JUMP_VX_MULT: 0.50,
    /* ── v36: 물 빠짐 = 물속 매달림(구해줘) ── */
    WATER_TRAP_SNAP: 760,      // 파트너가 점프해 줄을 당길 때 물속 원숭이가 물 밖으로 튀어 오르는 상승 속도(px/s)
    WATER_TRAP_FWD_SHARE: 0.62,// 그때 앞쪽으로 받는 전진 속도 비율(파트너 점프 vx 대비)
    WATER_TRAP_EXIT_GRACE: 0.22, // 물 밖으로 튀어 오른 직후 물 저항을 풀어 주는 시간(초) — 수면을 뚫고 나오기 쉽게
    WATER_BOTH_RESET_TIME: 0.55, // 둘 다 물에 빠져 구출자가 없을 때 체크포인트로 안전 리셋까지 기다리는 시간(초, 하트 소모 없음)
    FALL_Y: 1060,              // v24: 공중 추락 사망선(월드 y) 기본값 — 화면 하단 바깥. 게임은 뷰포트 하단+여유로 더 내린다
    FALL_MARGIN: 90,           // 뷰포트 하단보다 이만큼 더 아래까지 떨어지면 사망
    FALL_CLAMP_EXTRA: 240,     // 사망선 아래 좌표 안전 클램프 여유(무한 낙하 방지)

    /* ── v26: 움직이는 방해물 3종 — 지상 패트롤 · 물속 헤엄 · 공중 부유 ── */
    /* v27: 여유 완화 — 밤송이(지상 패트롤)는 넓은 기둥·끝 여백 확대·감속·끝점 멈춤, 도깨비불(공중 부유)은 느린 주기·작은 진폭·높고 여유 있는 배치 */
    PATROL_MIN_W: 184,         // v27: 140 → 184 — 지상 패트롤을 놓을 수 있는 발판 최소 폭(px)
    PATROL_PAD: 48,            // v27: 24 → 48 — 패트롤이 발판 좌우 끝에서 방향을 바꾸는 여유(px) — 끝에 착지해도 여유
    PATROL_R: 11,              // v27: 13 → 11 — 지상 패트롤 피격 반경(중심 기준, 공정한 스침 허용)
    PATROL_SPEED_MIN: 40,      // v27: 58 → 40 — Lv.1 순찰 속도(px/s), Lv.1 실제 40~48 (약 30% 감속)
    PATROL_SPEED_MAX: 72,      // v27: 104 → 72 — 고난도 순찰 속도(px/s)
    PATROL_HOLD: 0.5,          // v27: 양 끝 방향 전환 시 잠깐 멈추는 시간(초) — 개체별 0.45~0.55 (world.time 결정적)
    SWIMMER_MIN_POOL_W: 240,   // 헤엄 방해물을 놓을 수 있는 물 웅덩이 최소 폭(px)
    SWIMMER_PAD: 36,           // 웅덩이 좌우 끝 여유(px)
    SWIMMER_DEPTH: 12,         // 수면 아래 중심 깊이(px)
    SWIMMER_R: 13,             // 물속 헤엄 방해물 피격 반경
    SWIMMER_SPEED_MIN: 34,     // Lv.1 헤엄 속도(px/s) — 천천히
    SWIMMER_SPEED_MAX: 64,     // 고난도 헤엄 속도
    FLOATER_R: 10,             // v27: 12 → 10 — 공중 부유 방해물의 밝은 본체 중심 피격 반경(글로우 제외)
    FLOATER_AMP_X: 36,         // v27: 38 → 36 — 좌우 흔들림 최대 폭(±22~36, 짝수 눈금)
    FLOATER_AMP_Y: 22,         // v27: 24 → 22 — 상하 흔들림 최대 폭(±12~22, 짝수 눈금)
    FLOATER_PERIOD_MIN: 6.5,   // v27: 4.2 → 6.5 — 공중 부유 주기 최소(초)
    FLOATER_PERIOD_MAX: 8.5,   // v27: 6.0 → 8.5 — 공중 부유 주기 최대(초)
    FLOATER_MIN_GAP_W: 148,    // v27: 부유 방해물을 놓을 수 있는 틈 최소 폭(px) — 좁은 틈 제외
    FLOATER_SIDE_MARGIN: 24,   // v27: 이륙·착지 지점(틈 좌우 끝)에서 부유 궤적까지 최소 수평 여백(px)
    FLOATER_CLEAR_MIN: 188,    // v27: 발판 윗면에서 부유 중심까지 기본 높이 최소(px) — 일반 점프 궤적 정중앙을 비운다
    FLOATER_CLEAR_MAX: 234,    // v27: 발판 윗면에서 부유 중심까지 기본 높이 최대(px)

    /* ── v27: 수면·용암 뗏목(surfaceRaft) ── */
    RAFT_W_MIN: 104,           // 뗏목 폭 최소(px)
    RAFT_W_MAX: 138,           // 뗏목 폭 최대(px)
    RAFT_H: 20,                // 뗏목 충돌 두께(px)
    RAFT_HOVER: 6,             // 뗏목 윗면은 웅덩이 표면보다 이만큼 위 — 표면에 떠 있는 모양
    RAFT_DROP: 50,             // 단락 기준선(휴식 발판 높이)에서 뗏목 윗면까지 내려앉는 높이(웅덩이 표면 = 기준선+56 → 뗏목 = 표면-6)
    RAFT_MOVE_DX_MIN: 34,      // 느린 좌우 왕복형 뗏목 왕복 폭 최소(px)
    RAFT_MOVE_DX_MAX: 64,      // 느린 좌우 왕복형 뗏목 왕복 폭 최대(px)
    RAFT_MOVE_PERIOD_MIN: 5.0, // 느린 좌우 왕복형 뗏목 주기 최소(초) — 소형 무빙보다 느리다
    RAFT_MOVE_PERIOD_MAX: 6.6, // 느린 좌우 왕복형 뗏목 주기 최대(초)

    /* ── v28: 롤러(컨베이어) 뗏목 — 화살표 방향으로 흐르는 양방향 벨트 ── */
    CONVEYOR_SPEED: 96,        // v28: 서 있는(차례인) 원숭이를 화살표 방향으로 미는 속도(px/s, 95~120 범위) — 점프 460px/s 보다 훨씬 느리다
    CONVEYOR_WALK_SPEED: 150,  // v28: 반대 방향 걷기 저항 속도(px/s) — 컨베이어보다 빨라 반대로 걸어 버틸 수 있다
    CONVEYOR_W_MIN: 192,       // v28: 롤러 뗏목 폭 최소(px) — 밀려도 점프할 여유(일반 뗏목 104~138보다 넓다)
    CONVEYOR_W_MAX: 236,       // v28: 롤러 뗏목 폭 최대(px)
    FLOATER_MUSH_PAD: 8,       // v28: 도깨비불 궤적 박스 ↔ 버섯 바운스 상자 금지 여유(px)

    /* ── v23: 바나나 대폭 축소 확률(생성 결정적 rng) ── */
    BANANA_SPARSE_P1: 0.72,    // 고위험 디딤 발판 위 1개 확률
    BANANA_SPARSE_P2: 0.10,    // 2개(드묾) 추가 확률
    BANANA_REST_P1: 0.70,      // 단락 끝 휴식(체크포인트) 발판 위 1개 확률
    BANANA_REST_P2: 0.08,      // 2개(드묾) 추가 확률
    BANANA_JUMPARC_P: 0.75,    // 점프 아치 1개 확률
    BANANA_MUSHARC_P: 0.60,    // 버섯 궤적 위 1개 확률
    /* ── v31: 바나나 겹침 방지 · 황금 바나나 & 로프 피버 ── */
    BANANA_MIN_DIST: 140,      // v34: 바나나 중심 간 최소 간격(px) — 두 개가 나란히/연속으로 붙지 않게 아주 넓게
    GOLDEN_EVERY: 45,          // v34: 황금 바나나 주기 — id % 45 === 44 (약 2%, 아주 드문 잭팟)
    GOLDEN_HEAL_MULT: 3,       // 황금 바나나 하트 회복 3배(최대 하트 cap)
    FEVER_TIME: 5.0,           // 황금 바나나 피버 지속(초)
    GOLDEN_BONUS_SCORE: 50     // 황금 바나나 보너스 점수(+50)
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
  /* v31: 바이옴 테마 6종 순환(오리지널 진행) — 초록 정글 → 노을 화산 → 빙하 협곡 → 단풍 계곡 → 구름 벚꽃봉 → 달빛 유적.
   *  초반부 5구간(jungle → volcano → snowglacier → maple → pinkpeaks)이 각 20%씩 이어지고,
   *  무한 구간은 pinkpeaks(정상 광장 끝) → graveyard → jungle → volcano … 순으로 계속된다. */
  var PREFIX_THEME_SEQ = ['jungle', 'volcano', 'snowglacier', 'maple', 'pinkpeaks'];
  var THEME_CYCLE = ['jungle', 'volcano', 'snowglacier', 'maple', 'pinkpeaks', 'graveyard'];
  /* v31: 플레이어에게 보여 줄 오리지널 바이옴 이름 */
  var BIOME_LABELS = { jungle: '초록 정글', volcano: '노을 화산', snowglacier: '빙하 협곡', maple: '단풍 계곡', pinkpeaks: '구름 벚꽃봉', graveyard: '달빛 유적' };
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
    /* v31: 거리 점수 + 황금 바나나 보너스(+50) */
    var bonus = Math.max(0, Math.round(world.bonusScore || 0));
    return scoreForX(world.maxX, world.startX == null ? CFG.START_X : world.startX, m) + bonus;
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

  /* 구간별 테마 순환(6가지): Lv.1 끝 pinkpeaks → Lv.2 graveyard → Lv.3 jungle → volcano → snowglacier → maple ... */
  function tierThemeName(tier) {
    tier = Math.max(1, Math.floor(tier || 1));
    return THEME_CYCLE[(4 + (tier - 1)) % THEME_CYCLE.length];
  }
  /* v25: 초반부 5바이옴 중 마지막 경계(80%)가 Lv.2 경계와 ZONE_MIN_GAP_PX 안으로 붙으면 뒤 경계 생략(2인 1.25배 60px 조각 방지) */
  function prefixZoneMaxIdx(B2) {
    var n = PREFIX_THEME_SEQ.length, unit = CFG.PREFIX_WIDTH / n;
    return (unit * (n - 1) > B2 - CFG.ZONE_MIN_GAP_PX) ? n - 2 : n - 1;
  }
  /* v25: x 위치의 바이옴 이름 — 색 보간 없이 경계 X 기준으로 왼쪽=이전 바이옴, 오른쪽=새 바이옴 (크리스프 존)
   *  초반부는 20/40/60/80% 경계(5040·10080·15120·20160px), 이후는 난이도 경계(1,000·3,000·5,000·7,000·9,000점…). */
  function zoneThemeNameAtX(x, startX, mult) {
    var sx = (startX == null) ? CFG.START_X : startX;
    var m = (typeof mult === 'number' && mult > 0 && isFinite(mult)) ? mult : 1;
    var B2 = xForScore(tierStartScore(2), sx, m);
    if (x < B2) {
      var unit = CFG.PREFIX_WIDTH / PREFIX_THEME_SEQ.length;
      var idx = Math.floor(Math.max(0, x) / unit);
      var maxIdx = prefixZoneMaxIdx(B2);
      if (idx > maxIdx) idx = maxIdx;
      if (idx < 0) idx = 0;
      return PREFIX_THEME_SEQ[idx];
    }
    var stepPx = CFG.TIER_STEP_SCORE * CFG.SCORE_PX / m;
    var k = 2 + Math.floor((x - B2) / stepPx);
    return tierThemeName(k);
  }
  /* v25: [fromX, toX] 안에 있는 바이옴 경계 목록 [{ x, left, right }] — 배경/기둥을 경계에서 선명하게 나누는 데 쓴다 */
  function themeBoundaries(fromX, toX, startX, mult) {
    var sx = (startX == null) ? CFG.START_X : startX;
    var m = (typeof mult === 'number' && mult > 0 && isFinite(mult)) ? mult : 1;
    var B2 = xForScore(tierStartScore(2), sx, m);
    var out = [], n = PREFIX_THEME_SEQ.length, unit = CFG.PREFIX_WIDTH / n;
    var maxIdx = prefixZoneMaxIdx(B2);
    for (var i = 1; i <= maxIdx; i++) {
      var bx = unit * i;
      if (bx > B2 - CFG.ZONE_MIN_GAP_PX) continue;
      if (bx >= fromX && bx <= toX) out.push({ x: bx, left: PREFIX_THEME_SEQ[i - 1], right: PREFIX_THEME_SEQ[i] });
    }
    if (toX >= B2) {
      var stepPx = CFG.TIER_STEP_SCORE * CFG.SCORE_PX / m;
      var lo = Math.max(fromX, B2);
      var k = 2 + Math.max(0, Math.floor((lo - B2) / stepPx));
      for (var guard = 0; guard < 64; guard++) {
        var Bk = B2 + (k - 2) * stepPx;
        if (Bk > toX) break;
        if (Bk >= fromX) out.push({ x: Bk, left: zoneThemeNameAtX(Bk - 0.01, sx, m), right: tierThemeName(k) });
        k++;
      }
    }
    out.sort(function (a, b) { return a.x - b.x; });
    return out;
  }
  /* v25: 기존 호환 { a, b, t } — 크리스프 존에서는 한 위치가 언제나 단일 바이옴(a === b, t === 0)이다 */
  function themeAtX(x, startX, mult) {
    var nm = zoneThemeNameAtX(x, startX, mult);
    return { a: nm, b: nm, t: 0 };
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
  /* v38: 초소형(반마리) 발판 전용 도달 판정 — 착지 중심이 발판 안쪽(가장자리 여유 6px · 폭의 18% 이내)에 오도록 확인.
   *  실제 moveBody 착지 판정은 원숭이 반폭(HALF_W=14)이 발판에 0.5px 라도 걸치면 성립하므로 플레이보다 훨씬 보수적이다. */
  function canReachRectMicro(from, to) {
    var startCx = from.x + from.w - CFG.HALF_W;
    var dy = Math.round(to.y - from.y);
    if (dy < -200 || dy > 420) return false;
    var mar = Math.min(6, Math.max(2, Math.floor(to.w * 0.18)));
    var lo = to.x + mar, hi = to.x + to.w - mar;
    if (hi < lo) { var mid = to.x + to.w / 2; lo = mid - 4; hi = mid + 4; }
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
    /* v27: 뗏목(raft)은 수면/용암 위에 뜬 일방통행 발판 — 부활 스폰·패트롤 기둥으로 쓰지 않는다 */
    return !!(p && !p.move && p.type !== 'crumble' && p.type !== 'mushroom' && p.kind !== 'crumble' && p.kind !== 'mushroom' && p.kind !== 'raft' && p.type !== 'raft');
  }
  /* v27: 수면·용암 뗏목 발판인가? */
  function isRaftPlat(p) {
    return !!(p && (p.kind === 'raft' || p.type === 'raft'));
  }
  /* v38: 초소형(반마리) 정밀 발판인가? — 부활 스폰·패트롤 자리로는 쓰지 않는다 */
  function isMicroPlat(p) {
    return !!(p && p.style === 'micro');
  }
  /* v27: 원숭이 발밑에 뗏목이 받쳐 주고 있는가? — 뗏목 위에 서 있으면 용암 피격을 절대 내지 않는다 */
  function raftSupportAt(lv, m) {
    if (!lv || !m) return null;
    var plats = lv.platforms || [], feet = m.y + m.halfH;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      if (!isRaftPlat(p)) continue;
      if (m.x + m.halfW < p.x + 1 || m.x - m.halfW > p.x + p.w - 1) continue;
      if (feet >= p.y - 3 && feet <= p.y + 10) return p;
    }
    return null;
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
        if (isRaftPlat(p)) continue;   // v27: 뗏목은 일방통행 — 옆면·아래 몸통이 원숭이를 밀어내지 않는다(물속 탈출 방해 금지)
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
      if (!isSafeStatic(p) || isMicroPlat(p)) continue;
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
      if (!isSafeStatic(p) || isMicroPlat(p)) continue;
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
      id: 1, name: tpl.name, theme: tpl.theme || 'jungle', infinite: true,
      deathY: tpl.deathY || CFG.DEATH_Y,
      zones: tpl.zones,
      platforms: [], platMap: {}, checkpoints: [],
      pools: [], geysers: [], rocks: [], patrols: [], swimmers: [], floaters: [],
      nextPoolId: 0, nextGeyserId: 0, nextRockId: 0, nextPatrolId: 0, nextSwimmerId: 0, nextFloaterId: 0,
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
        conveyor: t.conveyor || 0,                     // v28: 롤러(컨베이어) 방향
        role: t.role || null,                          // v22: 단락 역할 (표지판 hint 없음)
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
        x: tc.x, y: tc.y, name: tc.name, platId: tc.platId != null ? tc.platId : null,
        spawn: [{ x: tc.spawn[0].x, y: tc.spawn[0].y }, { x: tc.spawn[1].x, y: tc.spawn[1].y }]
      });
    }
    /* v23: 웅덩이·간헐천·낙석도 템플릿에서 월드별로 복사한다(상태는 항상 idle로 시작) */
    var tpools = tpl.pools || [], tgey = tpl.geysers || [], trocks = tpl.rocks || [];
    for (i = 0; i < tpools.length; i++) { var tpo = tpools[i]; lv.pools.push({ id: tpo.id, kind: tpo.kind, x: tpo.x, y: tpo.y, w: tpo.w, h: tpo.h }); }
    for (i = 0; i < tgey.length; i++) { var tg = tgey[i]; lv.geysers.push({ id: tg.id, x: tg.x, y: tg.y, period: tg.period, phase: tg.phase, warn: tg.warn, vy: tg.vy, grav: tg.grav }); }
    for (i = 0; i < trocks.length; i++) {
      var tr = trocks[i];
      lv.rocks.push({ id: tr.id, x: tr.x, y0: tr.y0, y: tr.y0, w: tr.w, h: tr.h, st: 'idle', wobbleAt: 0, wobbleDur: tr.wobbleDur, fallAt: 0, goneAt: 0, recycleAt: 0, respawnDelay: tr.respawnDelay, vy: 0 });
    }
    lv.nextPoolId = tpools.length; lv.nextGeyserId = tgey.length; lv.nextRockId = trocks.length;
    /* v26: 움직이는 방해물 3종도 템플릿에서 월드별로 복사한다 */
    var tpat = tpl.patrols || [], tsw = tpl.swimmers || [], tfl = tpl.floaters || [];
    for (i = 0; i < tpat.length; i++) { var tp = tpat[i]; lv.patrols.push({ id: tp.id, platId: tp.platId, x0: tp.x0, x1: tp.x1, y: tp.y, speed: tp.speed, phase: tp.phase, hold: tp.hold, r: tp.r }); }
    for (i = 0; i < tsw.length; i++) { var ts = tsw[i]; lv.swimmers.push({ id: ts.id, poolId: ts.poolId, x0: ts.x0, x1: ts.x1, y: ts.y, speed: ts.speed, phase: ts.phase, bob: ts.bob, r: ts.r }); }
    for (i = 0; i < tfl.length; i++) { var tf = tfl[i]; lv.floaters.push({ id: tf.id, x: tf.x, y: tf.y, cx: tf.cx, cy: tf.cy, ax: tf.ax, ay: tf.ay, period: tf.period, phase: tf.phase, mode: tf.mode, r: tf.r }); }
    lv.nextPatrolId = tpat.length; lv.nextSwimmerId = tsw.length; lv.nextFloaterId = tfl.length;
    sanitizeFloaters(lv);   // v28: 템플릿 복사 뒤에도 버섯↔도깨비불 충돌 0 보장
    var last = tpl.platforms[tpl.platforms.length - 1];
    var lastX = last.x + last.w, lastY = last.y;
    var lastCp = tpl.checkpoints[tpl.checkpoints.length - 1];
    lv.gen = {
      seed: seed, rng: mulberry32(seed),
      prevId: tpl.platforms.length - 1,
      nextX: lastX, frontierX: lastX, steps: 0,
      lastCpX: lastCp.x, nextCpX: lastCp.x + CFG.CP_SPACING_MIN,
      secIdx: tpl.secIdx || 0, secCount: 0, prevSec: tpl.lastSection || null,   // v22: 무한 구간이 이어받을 섹션 카운터·직전 섹션
      recent: []                                                               // v26: 최근 4단락 기록(연속 반복 완화)
    };
    if (lastX > lv.width) lv.width = lastX;
    world.level = lv;
    world.bananas = [];
    world.bananaMap = {};
    var raw = tpl.bananasRaw || [];
    for (i = 0; i < raw.length; i++) {
      var bsrc = (tpl.bananasSrc && tpl.bananasSrc[i]) || null;
      var bn = {
        id: i, x: raw[i][0], y: raw[i][1], taken: false, src: bsrc,
        golden: (i % CFG.GOLDEN_EVERY === CFG.GOLDEN_EVERY - 1) && bsrc !== 'rest'   // v31: 결정적 황금 바나나
      };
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
      conveyor: spec.conveyor ? (spec.conveyor > 0 ? 1 : -1) : 0,   // v28: 롤러(컨베이어) 방향 — +1 오른쪽 >>> · -1 왼쪽 <<<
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
    var bid = lv.nextBananaId++;
    var bn = { id: bid, x: Math.round(x), y: Math.round(y), taken: false, src: null,
               golden: (bid % CFG.GOLDEN_EVERY === CFG.GOLDEN_EVERY - 1) };
    world.bananas.push(bn); world.bananaMap[bn.id] = bn;
    return bn;
  }

  /* =====================================================================
   *  v23: 위험 지형(hazard) 생성기 — 웅덩이(pool) · 불덩이 간헐천(geyser) · 낙석(rock)
   *   - 모두 섹션 생성 시드 rng 로 만들어 시드가 같으면 호스트·게스트가 같은 위치·주기를 갖는다.
   * ===================================================================== */
  function addPool(world, kind, x, w, surfaceY) {
    var lv = world && world.level;
    if (!lv) return null;
    if (!lv.pools) lv.pools = [];
    x = Math.round(x); w = Math.round(w);
    if (w < 70) return null;
    var y = Math.round(clampN(surfaceY, 230, CFG.POOL_MAX_Y));
    var deathY = lv.deathY || CFG.DEATH_Y;
    var pool = { id: lv.nextPoolId++, kind: kind === 'water' ? 'water' : 'lava', x: x, y: y, w: w, h: Math.max(60, deathY + 120 - y) };
    lv.pools.push(pool);
    return pool;
  }

  function addGeyser(world, x, surfaceY, opts) {
    var lv = world && world.level;
    if (!lv) return null;
    if (!lv.geysers) lv.geysers = [];
    if (lv.nextGeyserId == null) lv.nextGeyserId = 0;
    opts = opts || {};
    x = Math.round(x);
    for (var i = 0; i < lv.geysers.length; i++) if (Math.abs(lv.geysers[i].x - x) < 88) return null;   // 간헐천끼리 너무 가깝지 않게
    var rng = opts.rng || (lv.gen && lv.gen.rng) || Math.random;
    var period = opts.period != null ? opts.period : Math.round((CFG.FIRE_PERIOD_MIN + (CFG.FIRE_PERIOD_MAX - CFG.FIRE_PERIOD_MIN) * rng()) * 100) / 100;
    var phase = opts.phase != null ? opts.phase : Math.round(rng() * period * 100) / 100;
    var g = {
      id: lv.nextGeyserId++, x: x, y: Math.round(surfaceY), period: period, phase: phase,
      warn: CFG.FIRE_WARN, vy: CFG.FIRE_VY, grav: CFG.FIRE_GRAVITY
    };
    lv.geysers.push(g);
    return g;
  }

  /* 낙석 추가 — 체크포인트(휴식) 발판 바로 위에는 절대 배치하지 않는다 */
  function addRock(world, x, y, opts) {
    var lv = world && world.level;
    if (!lv) return null;
    if (!lv.rocks) lv.rocks = [];
    if (lv.nextRockId == null) lv.nextRockId = 0;
    opts = opts || {};
    x = Math.round(x); y = Math.round(y);
    for (var ci = 0; ci < lv.checkpoints.length; ci++) {
      var cp = lv.checkpoints[ci];
      var cpp = cp.platId != null ? platById(lv, cp.platId) : null;
      var cl = cpp ? cpp.baseX - 40 : (cp.x != null ? cp.x - 70 : 0);
      var cr = cpp ? cpp.baseX + cpp.w + 40 : (cp.x != null ? cp.x + 70 : 0);
      if (x > cl && x < cr) return null;
    }
    for (var i = 0; i < lv.rocks.length; i++) if (Math.abs(lv.rocks[i].x - x) < 70) return null;   // 돌끼리 중복 방지
    var rng = opts.rng || (lv.gen && lv.gen.rng) || Math.random;
    var wob = opts.wobble != null ? opts.wobble : Math.round((CFG.ROCK_WOBBLE_MIN + (CFG.ROCK_WOBBLE_MAX - CFG.ROCK_WOBBLE_MIN) * rng()) * 100) / 100;
    var rsp = opts.respawn != null ? opts.respawn : Math.round((CFG.ROCK_RESPAWN_MIN + (CFG.ROCK_RESPAWN_MAX - CFG.ROCK_RESPAWN_MIN) * rng()) * 100) / 100;
    var rock = {
      id: lv.nextRockId++, x: x, y0: y, y: y, w: CFG.ROCK_W, h: CFG.ROCK_H,
      st: 'idle', wobbleAt: 0, wobbleDur: wob, fallAt: 0, goneAt: 0, recycleAt: 0, respawnDelay: rsp, vy: 0
    };
    lv.rocks.push(rock);
    return rock;
  }

  /* =====================================================================
   *  v26: 움직이는 방해물 3종 — 지상 패트롤(groundPatrol) · 물속 헤엄(waterSwimmer) · 공중 부유(airFloater)
   *   - 모두 world.time 만의 결정적 함수(삼각파·사인/8자)라 호스트·게스트 위치가 정확히 일치한다.
   *   - 피격 시 즉시 사망(하트 1개 차감 → 체크포인트 부활) — updateHazards 파이프라인 재사용.
   *   - 체크포인트(휴식) 발판 위에는 절대 배치하지 않는다.
   * ===================================================================== */
  function isCheckpointPlat(lv, plat) {
    if (!lv || !plat) return true;
    if (plat.role === 'rest' || plat.role === 'start' || plat.role === 'plaza') return true;
    var cps = lv.checkpoints || [];
    for (var i = 0; i < cps.length; i++) if (cps[i].platId === plat.id) return true;
    return false;
  }

  /* 지상 패트롤 — 넓은 고체 기둥(흙/기둥 발판, v27: w>=184) 위를 좌우로 순찰한다. 체크포인트 발판에는 절대 배치하지 않는다.
   *  v27 여유 완화: 양 끝 여백 48px · 감속(Lv.1 40~48, 최대 72) · 양 끝에서 0.45~0.55초 잠깐 멈춤 · 피격 반경 11. */
  function addPatrol(world, plat, opts) {
    var lv = world && world.level;
    if (!lv || !plat) return null;
    if (!lv.patrols) lv.patrols = [];
    if (lv.nextPatrolId == null) lv.nextPatrolId = 0;
    opts = opts || {};
    if (!isSafeStatic(plat) || plat.move || plat.type === 'crumble' || plat.type === 'mushroom') return null;
    if (plat.kind !== 'ground') return null;
    if (plat.w < CFG.PATROL_MIN_W) return null;
    if (isCheckpointPlat(lv, plat)) return null;
    for (var i = 0; i < lv.patrols.length; i++) if (lv.patrols[i].platId === plat.id) return null;   // 발판당 1마리
    var pad = opts.pad != null ? opts.pad : CFG.PATROL_PAD;
    var x0 = Math.round(plat.baseX + pad), x1 = Math.round(plat.baseX + plat.w - pad);
    if (x1 - x0 < 44) return null;
    var rng = opts.rng || (lv.gen && lv.gen.rng) || Math.random;
    var g01 = clampN(((opts.tier || 1) - 1) / 6, 0, 1);
    var speed = opts.speed != null ? opts.speed : Math.round(Math.min(CFG.PATROL_SPEED_MAX, lerpN(CFG.PATROL_SPEED_MIN, CFG.PATROL_SPEED_MAX, g01) + rng() * 8) * 10) / 10;
    var phase = opts.phase != null ? opts.phase : Math.round(rng() * 200) / 100;
    var hold = opts.hold != null ? opts.hold : Math.round((CFG.PATROL_HOLD - 0.05 + rng() * 0.10) * 100) / 100;   // 0.45~0.55초
    var h = {
      id: lv.nextPatrolId++, platId: plat.id, x0: x0, x1: x1, y: Math.round(plat.baseY),
      speed: speed, phase: phase, hold: hold, r: CFG.PATROL_R
    };
    lv.patrols.push(h);
    return h;
  }
  /* 지상 패트롤 위치 — world.time 만의 결정적 함수(왕복 + 양 끝 잠깐 멈춤).
   *  반주기 = 이동 시간(span/speed) + 정지 시간(hold). u∈[0,2) 반주기 단위(phase 도 같은 단위). */
  function patrolPosAt(h, t) {
    if (!h) return { x: 0, dir: 1, u: 0, hold: false };
    var span = Math.max(1, h.x1 - h.x0);
    var trav = span / (h.speed || 56);
    var hold = h.hold != null ? h.hold : CFG.PATROL_HOLD;
    var half = trav + hold;
    var u = ((t || 0) / half) + (h.phase || 0);
    u = u - Math.floor(u / 2) * 2;
    if (u < 0) u += 2;
    var k = (u < 1 ? u : u - 1) * half;   // 이번 반주기 안에서 경과한 시간(초)
    if (u < 1) {
      if (k < trav) return { x: h.x0 + span * (k / trav), dir: 1, u: u, hold: false };
      return { x: h.x1, dir: -1, u: u, hold: true };       // 오른쪽 끝에서 잠깐 멈춤
    }
    if (k < trav) return { x: h.x1 - span * (k / trav), dir: -1, u: u, hold: false };
    return { x: h.x0, dir: 1, u: u, hold: true };           // 왼쪽 끝에서 잠깐 멈춤
  }

  /* 물속 헤엄 방해물 — 물 웅덩이(pool.kind==='water', 폭>=240) 안에서 레인별로 좌우 왕복. 물 자체는 무사망 유지. */
  function addSwimmersForPool(world, pool, count, opts) {
    var lv = world && world.level;
    if (!lv || !pool || pool.kind !== 'water') return [];
    if (!lv.swimmers) lv.swimmers = [];
    if (lv.nextSwimmerId == null) lv.nextSwimmerId = 0;
    opts = opts || {};
    if (pool.w < CFG.SWIMMER_MIN_POOL_W) return [];
    var pad = opts.pad != null ? opts.pad : CFG.SWIMMER_PAD;
    var span = pool.w - pad * 2;
    if (span < 80) return [];
    var maxLanes = Math.max(1, Math.floor(span / 150));   // 레인당 최소 150px
    var n = Math.min(count || 1, maxLanes, opts.max != null ? opts.max : 4);
    if (n < 1) return [];
    var rng = opts.rng || (lv.gen && lv.gen.rng) || Math.random;
    var g01 = clampN(((opts.tier || 1) - 1) / 6, 0, 1);
    var laneW = span / n;
    var out = [];
    for (var i = 0; i < n; i++) {
      var lx0 = Math.round(pool.x + pad + laneW * i + 14);
      var lx1 = Math.round(pool.x + pad + laneW * (i + 1) - 14);
      if (lx1 - lx0 < 44) continue;
      var speed = Math.round(Math.min(CFG.SWIMMER_SPEED_MAX, lerpN(CFG.SWIMMER_SPEED_MIN, CFG.SWIMMER_SPEED_MAX, g01) + rng() * 10) * 10) / 10;
      var sw = {
        id: lv.nextSwimmerId++, poolId: pool.id, x0: lx0, x1: lx1,
        y: Math.round(pool.y + (opts.depth != null ? opts.depth : CFG.SWIMMER_DEPTH)),
        speed: opts.speed != null ? opts.speed : speed,
        phase: opts.phase != null ? opts.phase : Math.round(rng() * 200) / 100,
        bob: opts.bob != null ? opts.bob : Math.round(rng() * 628) / 100, r: CFG.SWIMMER_R
      };
      lv.swimmers.push(sw); out.push(sw);
    }
    return out;
  }
  /* 물속 헤엄 방해물 위치 — world.time 만의 결정적 삼각파(x0 ↔ x1) + 잔잔한 상하 보빙 */
  function swimmerPosAt(s, t) {
    if (!s) return { x: 0, y: 0, dir: 1, u: 0 };
    var span = Math.max(1, s.x1 - s.x0);
    var u = ((t || 0) * (s.speed || 44)) / span + (s.phase || 0);
    u = u - Math.floor(u / 2) * 2;
    if (u < 0) u += 2;
    var tri = u < 1 ? u : 2 - u;
    return { x: s.x0 + span * tri, dir: u < 1 ? 1 : -1, y: (s.y || 0) + Math.sin((t || 0) * 1.6 + (s.bob || 0)) * 3, u: u };
  }

  /* ----------------------------------------------------------------------
   *  v28: 버섯 바운스 궤적 ↔ 도깨비불(airFloater) 완전 분리
   *   - 버섯을 밟으면 MUSHROOM_VY(1030)로 솟구쳐 정점 약 204px 위까지 오른 뒤
   *     수평 속도(최소 440, 최대 ~640)로 날아간다. 도깨비불은 발판 위 188~234px 구간에 놓이므로
   *     버섯 뒤쪽 궤적과 정면으로 겹치면 피할 방법이 없다.
   *   - mushroomBounceBox(p): 여러 수평 속도·출발 위치 표본의 포물선이 지나는 원숭이 몸통 영역을 상자로 계산.
   *   - addFloater(): 이 상자와 겹치는 도깨비불은 배치 자체를 거부.
   *   - sanitizeFloaters(lv): 생성 뒤 후처리 살균 — 초반부·무한 구간·월드 복사 뒤 남은 충돌을 자동 제거.
   * -------------------------------------------------------------------- */
  function floaterBoxOf(f) {
    return { x0: f.x - f.ax - f.r, x1: f.x + f.ax + f.r, y0: f.y - f.ay - f.r, y1: f.y + f.ay + f.r };
  }
  function boxOverlap(a, b, pad) {
    pad = pad || 0;
    return (a.x0 - pad) < b.x1 && (a.x1 + pad) > b.x0 && (a.y0 - pad) < b.y1 && (a.y1 + pad) > b.y0;
  }
  function mushroomBounceBox(p) {
    if (!p || !(p.type === 'mushroom' || p.kind === 'mushroom')) return null;
    var hw = CFG.HALF_W, hh = CFG.HALF_H, dtB = 1 / 60;
    var v0 = CFG.MUSHROOM_VX;
    /* 수평 속도 표본: 앞으로(+)=보장 440 ~ 최대 640(홀드 상한·줄 탄성), 뒤로(-)는 드문 줄 반동 경우만 (440) */
    var vxs = [v0, 500, 570, 640, -v0];
    var starts = [p.baseX + p.w * 0.5, p.baseX + 6, p.baseX + p.w - 6];
    var bb = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
    for (var vi = 0; vi < vxs.length; vi++) {
      for (var si = 0; si < starts.length; si++) {
        var x = starts[si], y = p.baseY - hh, vx = vxs[vi], vy = -CFG.MUSHROOM_VY;
        var topY = p.baseY - hh;
        for (var s = 0; s < 200; s++) {
          vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dtB);
          x += vx * dtB; y += vy * dtB;
          if (x - hw < bb.x0) bb.x0 = x - hw;
          if (x + hw > bb.x1) bb.x1 = x + hw;
          if (y - hh < bb.y0) bb.y0 = y - hh;
          if (y + hh > bb.y1) bb.y1 = y + hh;
          if (vy > 0 && y >= topY) break;   // 버섯 윗면 높이로 되돌아오면 착지 구간
        }
      }
    }
    return bb;
  }
  /* lv의 모든 버섯 바운스 상자와 겹치는 도깨비불을 제거한다(후처리 살균). 반환: 제거 개수 */
  function sanitizeFloaters(lv) {
    if (!lv || !lv.floaters || !lv.floaters.length) return 0;
    var plats = lv.platforms || [];
    var boxes = [];
    for (var i = 0; i < plats.length; i++) {
      var b = mushroomBounceBox(plats[i]);
      if (b) boxes.push(b);
    }
    if (!boxes.length) return 0;
    var pad = CFG.FLOATER_MUSH_PAD || 0;
    var out = [], removed = 0;
    for (var k = 0; k < lv.floaters.length; k++) {
      var f = lv.floaters[k], fb = floaterBoxOf(f), hit = false;
      for (var j = 0; j < boxes.length; j++) { if (boxOverlap(fb, boxes[j], pad)) { hit = true; break; } }
      if (hit) { removed++; continue; }
      out.push(f);
    }
    if (removed) lv.floaters = out;
    return removed;
  }
  /* 도깨비불 후보(상자)가 어떤 버섯 바운스 상자와 겹치는가 */
  function floaterHitsMushroom(lv, box, pad) {
    var plats = (lv && lv.platforms) || [];
    var pd = pad != null ? pad : (CFG.FLOATER_MUSH_PAD || 0);
    for (var i = 0; i < plats.length; i++) {
      var b = mushroomBounceBox(plats[i]);
      if (b && boxOverlap(box, b, pd)) return true;
    }
    return false;
  }

  /* 공중 부유 방해물 — 틈 위 공중을 8자(fig8)·사인파(sine)로 느긋하게 떠다닌다. 밝은 본체 중심 반경으로 공정 판정.
   *  v27 여유 완화: 주기 6.5~8.5초 · 진폭 축소(±22~36 / ±12~22, 짝수 눈금) · 피격 반경 10 ·
   *  opts.gap { x0, x1 } 을 주면 틈 최소 폭(FLOATER_MIN_GAP_W)과 좌우 여백(FLOATER_SIDE_MARGIN)을 보장한다.
   *  v28: 버섯 바운스 궤적 상자와 겹치면 배치하지 않는다(버섯 통과 후 도깨비불에 부딪히는 불가능 코스 제거). */
  function addFloater(world, x, y, opts) {
    var lv = world && world.level;
    if (!lv) return null;
    if (!lv.floaters) lv.floaters = [];
    if (lv.nextFloaterId == null) lv.nextFloaterId = 0;
    opts = opts || {};
    x = Math.round(x); y = Math.round(y);
    var rng = opts.rng || (lv.gen && lv.gen.rng) || Math.random;
    /* v27: 진폭은 짝수 눈금으로 작게 — 좌우 ±22~36 · 상하 ±12~22 */
    var ax = opts.ax != null ? opts.ax : 22 + 2 * Math.floor(rng() * 8);     // ±22~36
    var ay = opts.ay != null ? opts.ay : 12 + 2 * Math.floor(rng() * 6);     // ±12~22
    var r = CFG.FLOATER_R;
    /* v27: 틈 폭 제약 — 너무 좁은 틈과 이륙·착지 지점 근처에는 놓지 않는다(수평 여백 FLOATER_SIDE_MARGIN) */
    if (opts.gap) {
      var gw = opts.gap.x1 - opts.gap.x0;
      if (gw < CFG.FLOATER_MIN_GAP_W) return null;
      var maxAx = Math.floor(gw / 2 - r - CFG.FLOATER_SIDE_MARGIN);
      if (maxAx < 14) return null;
      if (ax > maxAx) ax = maxAx;
    }
    var bx0 = x - ax - r, bx1 = x + ax + r, by0 = y - ay - r, by1 = y + ay + r;
    if (by0 < 30) return null;
    /* v28: 버섯 바운스 궤적과 겹치는 자리는 절대 배치 금지(버섯 통과 직후 도깨비불 = 피할 수 없는 죽음) */
    if (floaterHitsMushroom(lv, { x0: bx0, x1: bx1, y0: by0, y1: by1 })) return null;
    /* 체크포인트 발판 금지: 궤적 상자가 체크포인트 발판 가로 범위와 겹치면 배치하지 않는다 */
    var cps = lv.checkpoints || [];
    for (var ci = 0; ci < cps.length; ci++) {
      var cpp = cps[ci].platId != null ? platById(lv, cps[ci].platId) : null;
      if (cpp) { if (bx1 > cpp.baseX - 4 && bx0 < cpp.baseX + cpp.w + 4) return null; }
      else { var ccx = cps[ci].x; if (bx1 > ccx - 70 && bx0 < ccx + 70) return null; }
    }
    /* 발판 몸통과 겹치면 금지(발판 위/몸통 안) */
    var plats = lv.platforms || [];
    for (var pi = 0; pi < plats.length; pi++) {
      var p = plats[pi];
      var px1 = p.baseX + p.w + ((p.move && p.move.dx > 0) ? p.move.dx : 0);
      if (bx1 > p.baseX - 8 && bx0 < px1 + 8 && by1 > p.baseY - 8) return null;
    }
    /* 웅덩이 위/속 금지 */
    var pools = lv.pools || [];
    for (var qi = 0; qi < pools.length; qi++) {
      var pl = pools[qi];
      if (bx1 > pl.x - 8 && bx0 < pl.x + pl.w + 8 && by1 > pl.y - 8) return null;
    }
    /* 다른 부유 방해물과 겹침 금지 */
    for (var fi = 0; fi < lv.floaters.length; fi++) {
      var f = lv.floaters[fi];
      if (Math.abs(f.x - x) < (f.ax + ax + r * 2 + 10) && Math.abs(f.y - y) < (f.ay + ay + r * 2 + 10)) return null;
    }
    var period = opts.period != null ? opts.period : Math.round((CFG.FLOATER_PERIOD_MIN + (CFG.FLOATER_PERIOD_MAX - CFG.FLOATER_PERIOD_MIN) * rng()) * 100) / 100;
    var phase = opts.phase != null ? opts.phase : Math.round(rng() * 628) / 100;
    var mode = opts.mode || (rng() < 0.55 ? 'fig8' : 'sine');
    var h = { id: lv.nextFloaterId++, x: x, y: y, cx: x, cy: y, ax: ax, ay: ay, period: period, phase: phase, mode: mode, r: r };
    lv.floaters.push(h);
    return h;
  }
  /* 공중 부유 방해물 위치 — world.time 만의 결정적 8자(fig8)·사인(sine) 궤적 */
  function floaterPosAt(h, t) {
    if (!h) return { x: 0, y: 0 };
    var u = ((t || 0) / (h.period || 5)) * Math.PI * 2 + (h.phase || 0);
    if (h.mode === 'sine') return { x: h.x + Math.sin(u) * h.ax * 0.30, y: h.y + Math.sin(u) * h.ay };
    return { x: h.x + Math.sin(u) * h.ax, y: h.y + Math.sin(u * 2) * h.ay };
  }
  /* 원숭이 몸(사각형)과 원형 방해물의 공정한 피격 판정 — 원 숨돌이와 가장 가까운 점 거리 */
  function hazardCircleHit(m, hx, hy, r) {
    if (!m) return false;
    var cx = clampN(hx, m.x - m.halfW, m.x + m.halfW);
    var cy = clampN(hy, m.y - m.halfH, m.y + m.halfH);
    var dx = hx - cx, dy = hy - cy;
    return dx * dx + dy * dy <= r * r;
  }

  /* 불덩이(간헐천) 위상 — world.time 만의 결정적 주기 함수(호스트·게스트 동일)
   *  반환: { phase: 'idle'|'warn'|'fly', y, u, k } — warn 은 기포·붉은 빛 전조, fly 는 포물선 상승·하강 */
  function fireballStateAt(g, t) {
    if (!g) return { phase: 'idle', y: 0, u: 0, k: 0 };
    var period = g.period || 3;
    var warn = g.warn != null ? g.warn : CFG.FIRE_WARN;
    var u = (t || 0) + (g.phase || 0);
    u = u - Math.floor(u / period) * period;
    if (u < 0) u += period;
    if (u < warn) return { phase: 'warn', y: g.y, u: u, k: u / warn };
    var ft = u - warn;
    var vy = g.vy || CFG.FIRE_VY, gr = g.grav || CFG.FIRE_GRAVITY;
    var flight = 2 * vy / gr;
    if (ft < flight) {
      var y = g.y - (vy * ft - 0.5 * gr * ft * ft);
      return { phase: 'fly', y: y, u: u, ft: ft, k: ft / flight, vy: gr * ft - vy };   // v24: 캔버스 좌표 수직 속도(음수=상승, 양수=하강) — 불꼬리 방향 렌더링용
    }
    return { phase: 'idle', y: g.y, u: u, k: 0 };
  }
  /* =====================================================================
   * v22: 시드 기반 다채로운 단락(섹션) 믹스 — 맵 전체(손제작 초반부 0~25,200px + 무한 생성 구간)
   *
   *  고정 순환(v21: warmup→mushroom→smallMoving→crumble→branch)을 버리고, 시드 난수로 다음 단락을
   *  고른다(연속 동일 단락만 금지). 각 단락은 넓은 '휴식 발판'(체크포인트)에서 시작해 다음 휴식 발판에서
   *  끝나며, 표지판(hint)은 없다 — 발판 배치 자체가 전조다:
   *    1) warmup     : 워밍업/기본 도약 단락 → 체크포인트(휴식)
   *    2) mushroom   : 진입 발판 끝 입구 버섯 1개 + 위로 솟는 바나나 아치 → 연속 버섯 바운스(+높은 절벽 도약 버섯)
   *    3) smallMoving: 예고(왕복하는 작은 무빙 발판 1개) → 92~104px 소형 상하·좌우·대각 무빙 조합
   *    4) crumble    : 여유 있는 안전 발판 뒤 첫 단독 크럼블 1개 → 안전 판자 → 리듬 크럼블 체인
   *    5) mushMoving : 콤보 — 버섯 도약(입구 버섯+상승 바나나 아치·바운스) → 소형 무빙 발판 착지
   *    6) crumbleMush: 콤보 — 크럼블 리듬 → 버섯 탈출(상승 바나나 아치) → 휴식
   *    7) stairs     : 콤보 — 오르내림이 번갈아 이어지는 고저차 계단 도약
   *  - 난이도(Lv.)가 오를수록 워밍업 비중은 줄고 콤보·계단 비중이 늘며, 간격·속도·밀도가 sectionParams(tier)
   *    로 체계적으로 상승한다. 분기(branch) 단락과 hint 표지판은 완전히 제거됐다.
   *  - 바나나는 발판 위 중앙 일렬(2~4개) · 무빙 발판 중앙 포인트(1개) · 점프 포물선 아치(3개) ·
   *    버섯 바운스 궤적 아치(4개+상승 전조) 로만 정렬 배치한다.
   * ===================================================================== */
  var SECTION_TYPES = ['warmup', 'mushroom', 'smallMoving', 'crumble', 'mushMoving', 'crumbleMush', 'stairs', 'waterPool', 'lavaCrossing', 'fireGeyser', 'rockAmbush', 'pillarRun', 'mixedHazard', 'patrolPillars', 'swimmerCrossing', 'ghostGap', 'skyTower', 'gauntlet', 'raftCrossing', 'doubleDeckPlanks', 'thinPillarRun', 'skyRaftCombo', 'zigzagClimb', 'rollerMicroLaunch', 'elevatorSteps', 'skyDropShaft', 'hazardMicroChain'];
  /* v38: 10,000점+(Lv.6+) · 13,000점+(Lv.8+) 전용 신규 구도 5종 — 초소형 '반마리' 발판이 주인공 */
  var MICRO_SECTIONS = ['zigzagClimb', 'rollerMicroLaunch', 'elevatorSteps', 'skyDropShaft', 'hazardMicroChain'];
  var SECTION_WEIGHT = { warmup: 1.6, mushroom: 2.0, smallMoving: 2.0, crumble: 2.0, mushMoving: 1.5, crumbleMush: 1.5, stairs: 1.5, waterPool: 1.8, lavaCrossing: 1.9, fireGeyser: 1.8, rockAmbush: 1.9, pillarRun: 1.7, mixedHazard: 1.4, patrolPillars: 1.8, swimmerCrossing: 1.7, ghostGap: 1.5, skyTower: 1.5, gauntlet: 1.2, raftCrossing: 1.8, doubleDeckPlanks: 1.6, thinPillarRun: 1.7, skyRaftCombo: 1.4, zigzagClimb: 1.7, rollerMicroLaunch: 1.7, elevatorSteps: 1.7, skyDropShaft: 1.7, hazardMicroChain: 1.7 };
  var SECTION_NAME = {
    warmup: '기본 도약', mushroom: '버섯 바운스', smallMoving: '작은 무빙', crumble: '사라지는 발판',
    mushMoving: '버섯→무빙 콤보', crumbleMush: '크럼블→버섯 탈출', stairs: '고저차 계단 도약',
    waterPool: '물 웅덩이 건너기', lavaCrossing: '용암 건너기', fireGeyser: '불덩이 분출',
    rockAmbush: '낙석 회피', pillarRun: '기둥 러시', mixedHazard: '복합 위험 지형',
    patrolPillars: '기둥 위 순찰', swimmerCrossing: '물속 헤엄 방해물', ghostGap: '도깨비불 틈', skyTower: '하늘 기둥 탑', gauntlet: '종합 장애 코스',
    raftCrossing: '수면 뗏목 건너기', doubleDeckPlanks: '2층 판자 다리', thinPillarRun: '좁은 기둥→웅덩이', skyRaftCombo: '하늘 발판→뗏목 콤보',
    zigzagClimb: '수직 지그재그 타워', rollerMicroLaunch: '롤러 → 반마리 도약', elevatorSteps: '엇박자 상하 미니 스텝', skyDropShaft: '하늘 낙하 샤프트', hazardMicroChain: '위험물 위 징검다리'
  };
  function isMicroSection(type) { return MICRO_SECTIONS.indexOf(type) >= 0; }
  function sectionAvailable(type, tier) {
    if (isMicroSection(type)) return (tier || 1) >= CFG.MICRO_TIER_MIN;   // v38: Lv.6(9,000점~ · 10,000점 포함) 전용
    if (type === 'mixedHazard' || type === 'gauntlet') return (tier || 1) >= 2;   // Lv.2+ 전용
    return true;
  }
  function sectionWeight(type, g01, biome, tier) {
    var t = Math.max(1, Math.floor(tier == null ? Math.round(1 + (g01 || 0) * 7) : tier));
    var w = SECTION_WEIGHT[type] || 1;
    /* v38: 후반 시그니처 구도 5종 — Lv.6부터 크게 솟고 Lv.8(13,000점+)부터 더 무겁게. Lv.1~5는 0. */
    if (isMicroSection(type)) {
      if (t < CFG.MICRO_TIER_MIN) return 0;
      var mul = (t >= CFG.MICRO_TIER_PEAK ? 6.7 : 4.1) + 0.3 * (g01 || 0);
      w = w * mul;
      if (biome) {
        if (type === 'zigzagClimb' && (biome === 'snowglacier' || biome === 'graveyard')) w *= 1.12;
        else if (type === 'rollerMicroLaunch' && (biome === 'jungle' || biome === 'maple')) w *= 1.12;
        else if (type === 'elevatorSteps' && (biome === 'pinkpeaks' || biome === 'maple')) w *= 1.12;
        else if (type === 'skyDropShaft' && (biome === 'snowglacier' || biome === 'pinkpeaks')) w *= 1.12;
        else if (type === 'hazardMicroChain' && (biome === 'volcano' || biome === 'graveyard')) w *= 1.18;
      }
      return w;
    }
    if (type === 'warmup') return Math.max(0.7, w - 0.7 * g01);
    if (type === 'mushMoving' || type === 'crumbleMush' || type === 'stairs') return w + 0.8 * g01;
    if (type === 'mixedHazard') return w + 1.4 * g01;
    if (type === 'waterPool' || type === 'lavaCrossing' || type === 'fireGeyser' || type === 'rockAmbush' || type === 'pillarRun') w = w + 0.5 * g01;
    /* v26: 새 방해물 단락 — 바이옴 맞춤 가중치(밤 묘지=도깨비불, 설산=물속 헤엄, 단풍/정글/핑크=기둥 순찰) + 난이도 소폭 상승 */
    if (type === 'patrolPillars' || type === 'swimmerCrossing' || type === 'ghostGap' || type === 'skyTower') w += 0.35 * g01;
    /* v27: 수면·용암 뗏목·2층 판자·좁은 기둥 단락 — 고난도에서 소폭 상승 + 바이옴 맞춤 */
    if (type === 'raftCrossing' || type === 'doubleDeckPlanks' || type === 'thinPillarRun' || type === 'skyRaftCombo') w += 0.35 * g01;
    if (biome) {
      if (type === 'ghostGap') { if (biome === 'graveyard') w *= 2.8; else if (biome === 'volcano') w *= 1.5; }
      else if (type === 'patrolPillars') { if (biome === 'maple' || biome === 'pinkpeaks' || biome === 'jungle') w *= 1.25; }
      else if (type === 'swimmerCrossing') { if (biome === 'snowglacier') w *= 1.5; else if (biome === 'jungle') w *= 1.2; }
      else if (type === 'skyTower') { if (biome === 'snowglacier' || biome === 'volcano') w *= 1.3; }
      else if (type === 'raftCrossing' || type === 'skyRaftCombo') { if (biome === 'snowglacier' || biome === 'volcano' || biome === 'jungle') w *= 1.25; }
      else if (type === 'thinPillarRun') { if (biome === 'pinkpeaks' || biome === 'maple' || biome === 'snowglacier') w *= 1.25; }
      else if (type === 'doubleDeckPlanks') { if (biome === 'maple' || biome === 'pinkpeaks' || biome === 'graveyard') w *= 1.2; }
    }
    return w;
  }
  function sectionFamily(t) {
    if (isMicroSection(t)) return 'micro:' + t;   // v38: 신규 구도끼리는 서로 다른 계열(연속 중복 완화는 같은 타입 규칙으로)
    if (t === 'waterPool' || t === 'swimmerCrossing') return 'water';
    if (t === 'lavaCrossing' || t === 'fireGeyser') return 'lava';
    if (t === 'ghostGap') return 'ghost';
    if (t === 'patrolPillars' || t === 'gauntlet') return 'patrol';
    if (t === 'rockAmbush') return 'rock';
    if (t === 'skyTower' || t === 'pillarRun' || t === 'stairs' || t === 'thinPillarRun') return 'pillar';
    if (t === 'raftCrossing' || t === 'skyRaftCombo') return 'raft';
    if (t === 'doubleDeckPlanks') return 'deck';
    return t;
  }
  function pickSectionType(g, tier, prevType, biome) {
    var t = Math.max(1, Math.floor(tier || 1));
    var g01 = clampN((t - 1) / 7, 0, 1);
    var recent = g.recent || (g.recent = []);
    var w = [], total = 0, i;
    for (i = 0; i < SECTION_TYPES.length; i++) {
      var ty = SECTION_TYPES[i];
      var wt = (ty === prevType || !sectionAvailable(ty, t)) ? 0 : sectionWeight(ty, g01, biome, t);
      /* v26: 최근 4단락 안에 같은 단락·같은 계열이 반복되면 비중을 크게 낮춘다(물·용암 단락 연속 방지) */
      if (wt > 0 && recent.length) {
        for (var ri = 0; ri < recent.length; ri++) {
          if (recent[ri] === ty) wt *= 0.20;
          else if (ri >= recent.length - 3 && sectionFamily(recent[ri]) === sectionFamily(ty)) wt *= 0.5;
        }
      }
      w.push(wt); total += wt;
    }
    if (total <= 0) return 'warmup';
    var r = g.rng() * total, acc = 0;
    for (i = 0; i < SECTION_TYPES.length; i++) {
      if (w[i] <= 0) continue;
      acc += w[i];
      if (r <= acc) return SECTION_TYPES[i];
    }
    for (i = 0; i < SECTION_TYPES.length; i++) if (w[i] > 0) return SECTION_TYPES[i];
    return 'warmup';
  }

  function sectionParams(tier) {
    var t = Math.max(1, Math.floor(tier || 1));
    var g = clampN((t - 1) / 7, 0, 1);
    var P = tierParams(t);
    return {
      tier: t, g: g, P: P,
      nWarm: 3 + (t >= 3 ? 1 : 0),
      nMush: 3 + (t >= 3 ? 1 : 0) + (t >= 6 ? 1 : 0),
      mushCliff: t >= 2 && (t % 2 === 0 || t >= 5),
      nSmall: 2 + (t >= 2 ? 1 : 0) + (t >= 4 ? 1 : 0),
      nCrumble: 3 + (t >= 2 ? 1 : 0) + (t >= 4 ? 1 : 0),
      nLower: 2 + (t >= 3 ? 1 : 0),
      restW: Math.round(lerpN(250, 190, g)),
      gapMin: Math.round(lerpN(96, 132, g)),
      gapMax: Math.round(lerpN(168, 248, g)),
      smallGapMax: Math.round(lerpN(118, 200, g)),
      smallPeriod: Math.round(lerpN(4.2, 3.3, g) * 100) / 100,
      smallDx: Math.round(lerpN(50, 78, g)),
      smallDy: Math.round(lerpN(60, 88, g)),
      crumbleGap: Math.round(lerpN(106, 150, g)),
      warmUp: Math.round(lerpN(32, 52, g)),
      warmDrop: Math.round(lerpN(36, 62, g))
    };
  }

  /* 발판 오른쪽 끝(무빙 발판은 오른쪽 최대 이동 위치까지 포함) */
  function rightExtent(p) {
    return p.baseX + p.w + ((p.move && p.move.dx > 0) ? p.move.dx : 0);
  }
  /* 점프 도달 판정용 시작 사각형 — 무빙 발판은 목표 쪽에 가장 가까운(오른쪽·아래) 위치 기준 */
  function reachRectOf(p) {
    var ox = (p.move && p.move.dx > 0) ? p.move.dx : 0;
    return { x: p.baseX + ox, y: p.baseY, w: p.w };
  }

  /* --- 바나나 정렬 도우미 --------------------------------------------------- */
  /* v34: 황금 바나나 판정 — id % 45 === 44 (약 2%, 아주 드문 잭팟). 휴식 발판 단독 바나나(src 'rest')는 제외해
   *      보상이 더 값지게 느껴지도록 한다. id·src 만의 순수 함수라 호스트·게스트가 항상 일치한다. */
  function isGoldenBanana(bn) {
    if (!bn) return false;
    if (bn.golden != null) return !!bn.golden;
    return (bn.id % CFG.GOLDEN_EVERY === CFG.GOLDEN_EVERY - 1) && bn.src !== 'rest';
  }
  function secBananaNear(world, x, y, minD) {
    var bs = world && world.bananas;
    if (!bs) return false;
    var md = minD || CFG.BANANA_MIN_DIST, d2 = md * md;
    for (var i = 0; i < bs.length; i++) {
      var dx = bs[i].x - x, dy = bs[i].y - y;
      if (dx * dx + dy * dy < d2) return true;
    }
    return false;
  }
  /* v34: 좌표를 먼저 반올림한 뒤 140px 가드로 검사 — 두 바나나가 연속/나란히 붙지 않는다 */
  function secAddBananaAt(world, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (y < 24) y = 24;
    if (y > 640) return null;
    if (secBananaNear(world, x, y, CFG.BANANA_MIN_DIST)) return null;
    return addGenBanana(world, x, y);
  }
  /* v34: 최종 겹침 안전 패스 — BANANA_MIN_DIST(140px) 미만으로 가까운 바나나는 뒤쪽을 버려
   *      어떤 경우에도 두 바나나가 연속으로 붙어 나오지 않는다. 초반부 템플릿 직후 한 번 돌린다. */
  function dedupeBananas(world) {
    var bs = (world && world.bananas) || [];
    var md = CFG.BANANA_MIN_DIST, md2 = md * md, out = [];
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], ok = true;
      for (var j = 0; j < out.length; j++) {
        var o = out[j];
        var ddx = b.x - o.x, ddy = b.y - o.y;
        if (ddx * ddx + ddy * ddy < md2) { ok = false; break; }
      }
      if (ok) out.push(b);
    }
    if (out.length !== bs.length) {
      world.bananas = out;
      world.bananaMap = {};
      for (var k = 0; k < out.length; k++) world.bananaMap[out[k].id] = out[k];
    }
    return bs.length - out.length;
  }
  /* v34: 발판 위 바나나는 항상 딱 1개 — 연속으로 붙은 2개 이상은 두지 않는다(간격 140px 가드와 함께) */
  function addRowBananas(world, p, count, srcName) {
    var mx = p.baseX + p.w / 2 + ((p.move && p.move.dx > 0) ? p.move.dx / 2 : 0);
    var my = p.baseY + ((p.move && p.move.dy < 0) ? p.move.dy / 2 : 0);
    var y = my - 54;
    if (y < 26) y = p.baseY - 34;
    var src = srcName || 'row';
    var rb = secAddBananaAt(world, mx, y);
    if (rb) { rb.src = src; if (src === 'rest') { rb.golden = false; rb.src = src; } }   // 휴식 단독은 황금 제외
  }
  /* 무빙 발판 위 중앙 포인트 1개 (왕복 범위의 한가운데 위) */
  function addCenterBanana(world, p) {
    var mx = p.baseX + p.w / 2 + ((p.move && p.move.dx > 0) ? p.move.dx / 2 : 0);
    var my = p.baseY + ((p.move && p.move.dy < 0) ? p.move.dy / 2 : 0);
    var cb = secAddBananaAt(world, mx, my - 54);
    if (cb) cb.src = 'center';
  }
  /* 버섯 바운스 궤적을 따라 이어지는 바나나 아치 (n개) */
  function mushArcBananas(world, mush, target, n) {
    if (!mush || !target) return 0;
    var dt = CFG.STEP;
    var cx = mush.baseX + mush.w / 2;
    var x = cx, y = mush.baseY - CFG.HALF_H;
    var targetY = target.baseY - CFG.HALF_H;
    var vx = CFG.MUSHROOM_VX, vy = -CFG.MUSHROOM_VY;
    var pts = [];
    for (var s = 0; s < 400; s++) {
      vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      x += vx * dt; y += vy * dt;
      if (s > 2) pts.push({ x: x, y: y });
      if (vy > 0 && y >= targetY) break;
    }
    if (pts.length < 8) return 0;
    var count = n || 4, added = 0;
    for (var i = 0; i < count; i++) {
      var u = 0.14 + 0.76 * (count === 1 ? 0.5 : i / (count - 1));
      var idx = Math.min(pts.length - 1, Math.max(0, Math.round(u * (pts.length - 1))));
      var pt = pts[idx];
      if (pt.y < 26) continue;
      var mb = secAddBananaAt(world, pt.x, pt.y);
      if (mb != null) { mb.src = 'mushArc'; added++; }
    }
    return added;
  }
  /* 점프 포물선 아치 — 실제 점프 궤적(센터) 위에 3개를 나란히 (발판 위쪽 아치) */
  function jumpArcBananas(world, prev, p, n) {
    if (!prev || !p || prev.move || p.move) return 0;
    if (isMushroom(prev) || isMushroom(p)) return 0;
    var dy = Math.round(p.baseY - prev.baseY);
    if (dy < -200 || dy > 420) return 0;
    var startCx = prev.baseX + prev.w - CFG.HALF_W;
    var lo = p.baseX + 8, hi = p.baseX + p.w - 22;
    if (hi < lo) return 0;
    var centerX = p.baseX + p.w / 2;
    var bestHold = null, bestSc = 1e9;
    for (var h = 0.02; h <= CFG.HOLD_TIME + 1e-6; h += 0.02) {
      var hh = Math.min(CFG.HOLD_TIME, Math.round(h * 100) / 100);
      var dxx = landingDx(hh, 1.0, dy);
      if (dxx == null) continue;
      var lx = startCx + dxx;
      if (lx < lo || lx > hi) continue;
      var sc = Math.abs(lx - centerX);
      if (sc < bestSc) { bestSc = sc; bestHold = hh; }
    }
    if (bestHold == null) return 0;
    var dt = CFG.STEP, vx = CFG.JUMP_VX, vy = -CFG.JUMP_VY;
    var steps = Math.max(1, Math.round(bestHold / dt));
    var x = startCx, y = prev.baseY - CFG.HALF_H;
    var pts = [], released = false;
    for (var s = 0; s < 500; s++) {
      if (s < steps) { vy = Math.min(CFG.HOLD_MAX_VY, vy + CFG.HOLD_GRAVITY * dt); }
      else {
        if (!released) { released = true; vx *= CFG.RELEASE_VX_MULT; if (vy < 0) vy = Math.max(vy * CFG.RELEASE_VY_MULT, CFG.RELEASE_VY_MIN); }
        vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      }
      x += vx * dt; y += vy * dt;
      if (released) pts.push({ x: x, y: y });
      if (released && vy > 0 && y + CFG.HALF_H >= p.baseY) break;
    }
    if (pts.length < 12) return 0;
    var topLimit = Math.min(prev.baseY, p.baseY) - 24;
    var cand = [];
    for (var k = 0; k < pts.length; k++) if (pts[k].y <= topLimit) cand.push(pts[k]);
    if (cand.length < 2) return 0;
    var count = n || 3, added = 0;
    for (var i = 0; i < count; i++) {
      var idx = Math.round((i + 0.5) / count * (cand.length - 1));
      var pt = cand[idx];
      var jb = secAddBananaAt(world, pt.x, pt.y);
      if (jb != null) { jb.src = 'jumpArc'; added++; }
    }
    return added;
  }

  /* 새 발판에 바나나를 배치 — v23 대폭 축소: 쉬운 발판 일렬(행)·무빙 중앙·버섯 대량 아치를 없앴다.
   *  - spec.bananas === 'sparse' : 고위험 디딤 발판 위 가끔 1개(드물게 2개)
   *  - spec.bananas === 'rest'   : 단락 끝 휴식(체크포인트) 발판 위 가끔 1개(드물게 2개)
   *  - 점프 아치·버섯 궤적 아치는 낮은 확률로 1개만 */
  function secFillBananas(world, prev, p, spec) {
    var g = world.level && world.level.gen;
    var rng = g ? g.rng : Math.random;
    if (spec.bananas === 'sparse' && !p.move && !isMushroom(p)) {
      var r = rng();
      if (r < CFG.BANANA_SPARSE_P1) addRowBananas(world, p, 1);
      else if (r < CFG.BANANA_SPARSE_P1 + CFG.BANANA_SPARSE_P2) addRowBananas(world, p, 2);
    } else if (spec.bananas === 'rest' && !p.move && !isMushroom(p)) {
      var r2 = rng();
      if (r2 < CFG.BANANA_REST_P1) addRowBananas(world, p, 1, 'rest');
      else if (r2 < CFG.BANANA_REST_P1 + CFG.BANANA_REST_P2) addRowBananas(world, p, 2, 'rest');
    }
    if (isMushroom(prev) && !isMushroom(p) && rng() < CFG.BANANA_MUSHARC_P) mushArcBananas(world, prev, p, 1);
    if (isMushroom(prev) && isMushroom(p) && rng() < CFG.BANANA_MUSHARC_P) mushArcBananas(world, prev, p, 1);
    if (spec.arc && prev && !isMushroom(prev) && !isMushroom(p) && !prev.move && !p.move && rng() < CFG.BANANA_JUMPARC_P) jumpArcBananas(world, prev, p, 1);
  }

  function secMove(g, dx, dy, period) {
    return { dx: dx, dy: dy, period: period, phase: Math.round(g.rng() * 628) / 100 };
  }
  /* v31: 같은 높이(±16px)에서 기존 발판과 가로로 겹치는 후보를 걸러 낸다.
   *  (2층 판자 다리의 드문 폴백 배치가 위층 판자와 겹치던 사례를 원천 차단 — 정상 배치에는 영향 없음) */
  function platOverlapAt(lv, x, y, w) {
    var ps = lv.platforms;
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      var px = p.baseX, pw = p.w + ((p.move && p.move.dx > 0) ? p.move.dx : 0);
      if (x < px + pw && px < x + w && Math.abs(p.baseY - y) < 16) return true;
    }
    return false;
  }

  /* 현재 발판(prev) 뒤에 규칙을 지켜 다음 발판 하나를 배치한다.
   * spec: { kind, style, type, w | (wMin,wMax), h, move, gapMin, gapMax, upMax, dropMax, dy, yMin, yMax,
   *         tier, role, bananas:'none'|..., arc:bool, attempts } */
  function secPlace(world, prev, spec) {
    if (!prev) return null;
    var lv = world.level, g = lv.gen;
    var fromReach = reachRectOf(prev);
    var fromMush = isMushroom(prev);
    var fromRight = rightExtent(prev);
    var attempts = spec.attempts || 60;
    var yLo = spec.yMin == null ? 190 : spec.yMin;
    var yHi = spec.yMax == null ? 550 : spec.yMax;
    var gapLo = spec.gapMin, gapHi = spec.gapMax;
    var h = spec.h != null ? spec.h : (spec.kind === 'ground' ? 420 : (spec.kind === 'mushroom' ? 24 : 26));
    for (var at = 0; at < attempts; at++) {
      var shrink = at / attempts;
      var dy = (spec.dy != null) ? spec.dy : Math.round(randRange(g, -(spec.upMax || 0), (spec.dropMax || 0)));
      var ny = Math.round(clampN(prev.baseY + dy, yLo, yHi));
      var w = spec.w != null ? spec.w : randInt(g, spec.wMin, spec.wMax);
      var gap;
      if (fromMush) {
        // 버섯 바운스 궤적에서 역산 — 착지점이 다음 발판 안쪽(왼쪽+100px 부근)에 오도록
        var bdx = bounceDx(Math.round(ny - prev.baseY));
        if (bdx == null) continue;
        gap = Math.round(clampN(bdx - 138 + randRange(g, -16, 16), gapLo, gapHi));
      } else {
        var hi = lerpN(gapHi, Math.max(gapLo, gapLo + 14), shrink * 0.85);
        gap = Math.round(randRange(g, gapLo, Math.max(gapLo + 1, hi)));
      }
      var x = Math.round(fromRight + gap);
      if (spec.minX && x < spec.minX) x = Math.round(spec.minX);   // v21: 다른 경로 발판과 겹치지 않게 최소 x 보장
      var to = { x: x, y: ny, w: w };
      var reachOk = fromMush ? canReachFromMushroom(fromReach, to) : (spec.micro ? canReachRectMicro(fromReach, to) : canReachRect(fromReach, to));
      if (!reachOk) continue;
      /* v38: 상하 무빙 미니 스텝은 가장 높은 위치(top)에서도 도달 가능해야 통과 */
      if (spec.verifyTop) {
        var topY = ny + Math.min(0, (spec.move && spec.move.dy) || 0);
        if (!canReachRect(fromReach, { x: x, y: topY, w: w })) continue;
      }
      if (platOverlapAt(lv, x, ny, w)) continue;   // v31: 기존 발판과 같은 높이 겹침 방지
      var p = addGenPlatform(world, {
        x: x, y: ny, w: w, h: h, kind: spec.kind, style: spec.style || null, type: spec.type || null,
        move: spec.move || null, conveyor: spec.conveyor || 0, tier: spec.tier, role: spec.role || null
      });
      secFillBananas(world, prev, p, spec);
      g.prevId = p.id; g.nextX = p.baseX + p.w; g.steps += 1;
      return p;
    }
    return null;
  }

  /* 어떤 배치도 실패했을 때의 안전 폴백 — 작은 간격부터 격자 탐색 */
  function secFallback(world, prev, tier, w, role, kind, yMinLimit, yMaxLimit) {
    var lv = world.level, g = lv.gen;
    if (!prev) return null;
    var fromReach = reachRectOf(prev), fromMush = isMushroom(prev), fromRight = rightExtent(prev);
    var kk = kind || 'ground';
    var isMicroFb = (kk === 'micro');
    var widths = isMicroFb ? [44, 48, 40, 36] : [w || 180, 190, 170, 150];
    var dys = [0, -20, 20, -40, 40, -60, 60, -90, 90, -120, 120];
    for (var wi = 0; wi < widths.length; wi++) {
      var ww = widths[wi];
      for (var gap = 56; gap <= 250; gap += 8) {
        for (var k = 0; k < dys.length; k++) {
          var ny = Math.round(clampN(prev.baseY + dys[k], yMinLimit != null ? yMinLimit : 160, yMaxLimit != null ? yMaxLimit : 552));
          var to = { x: Math.round(fromRight + gap), y: ny, w: ww };
          if (!(fromMush ? canReachFromMushroom(fromReach, to) : (isMicroFb ? canReachRectMicro(fromReach, to) : canReachRect(fromReach, to)))) continue;
          if (platOverlapAt(lv, to.x, ny, ww)) continue;   // v31: 폴백도 기존 발판과 겹치지 않게
          var spec = { kind: 'ground', style: null, type: null, h: 420 };
          if (kk === 'mushroom') spec = { kind: 'mushroom', style: 'mushroom', type: 'mushroom', h: 24 };
          else if (kk === 'crumble') spec = { kind: 'crumble', style: 'crumble', type: 'crumble', h: 26 };
          else if (kk === 'plank') spec = { kind: 'stone', style: 'plank', type: null, h: 26 };
          else if (kk === 'micro') spec = { kind: 'stone', style: 'micro', type: null, h: 26 };
          else if (kk === 'small' || kk === 'log') spec = { kind: 'log', style: 'blue', type: null, h: 26, move: secMove(g, 44, 0, 4.0) };
          var p = addGenPlatform(world, {
            x: to.x, y: ny, w: ww, h: spec.h, kind: spec.kind, style: spec.style, type: spec.type,
            move: spec.move || null, tier: tier, role: role || 'secFallback'
          });
          secFillBananas(world, prev, p, { arc: false, bananas: isMushroom(p) ? 'none' : 'row' });
          g.prevId = p.id; g.nextX = p.baseX + p.w; g.steps += 1;
          return p;
        }
      }
    }
    return null;
  }

  /* 섹션 끝 휴식 발판 = 체크포인트. 두 원숭이 스폰은 발판 중앙에 나란히(장애물과 겹치지 않게 검증) */
  function secAddCheckpoint(lv, g, p, name) {
    var sp = spawnsOnPlat(p);
    if (!spawnPointClear(lv, sp[0].x, p.baseY, p) || !spawnPointClear(lv, sp[1].x, p.baseY, p)) {
      var alt = clearSpawnsOnPlat(lv, p);
      if (alt) sp = alt;
    }
    var cp = { x: p.baseX + 8, y: p.baseY, name: name || '휴식', platId: p.id, spawn: sp };
    lv.checkpoints.push(cp);
    g.lastCpX = p.baseX;
    g.nextCpX = p.baseX + CFG.CP_SPACING_MIN;
    return cp;
  }

  /* 단락 끝 휴식(체크포인트) 발판 — 넓은 고체 흙 발판 + 중앙 바나나 한 줄 + 점프 아치.
   *  opt 로 접근 범위(특히 버섯 바운드로 착지하는 휴식)를 바꿀 수 있다. */
  function secFinishRest(world, prev, tier, cpName, opt) {
    var sp = sectionParams(tier), o = opt || {};
    var g = world.level.gen;
    var p = secPlace(world, prev, {
      kind: 'ground', w: sp.restW,
      gapMin: o.gapMin != null ? o.gapMin : 84,
      gapMax: o.gapMax != null ? o.gapMax : Math.round(126 + 62 * sp.g),
      upMax: o.upMax != null ? o.upMax : 34,
      dropMax: o.dropMax != null ? o.dropMax : 44,
      dy: o.dy != null ? o.dy : null,   // v27: 뗏목 단락 — 기준선 높이로 정확히 돌아오기
      yMin: o.yMin != null ? o.yMin : 190,
      yMax: o.yMax != null ? o.yMax : 546,
      tier: tier, role: 'rest', arc: o.arc !== false, attempts: o.attempts || 70, bananas: 'rest'
    });
    if (!p) p = secFallback(world, prev, tier, sp.restW, 'rest');
    if (!p) return false;
    secAddCheckpoint(world.level, world.level.gen, p, cpName);
    g.lastRest = p;   // v23: 섹션 끝 휴식 발판(웅덩이 범위·낙석 금지 구역 계산용)
    return true;
  }
  function sectionRest(world, prev, tier, cpName) {
    return secFinishRest(world, prev, tier, cpName);
  }

  /* 1) 워밍업/기본 도약 단락 */
  function buildWarmup(world, prev, tier) {
    var sp = sectionParams(tier), cur = prev;
    for (var i = 0; i < sp.nWarm; i++) {
      var frac = sp.nWarm > 1 ? i / (sp.nWarm - 1) : 0;
      var gLo = Math.round(lerpN(sp.gapMin, sp.gapMax - 28, frac * 0.8));
      var gHi = Math.round(gLo + 34);
      var usePlank = (i === sp.nWarm - 1 && tier >= 2);
      var p = secPlace(world, cur, {
        kind: usePlank ? 'stone' : 'ground', style: usePlank ? 'plank' : null,
        wMin: usePlank ? 106 : Math.max(124, sp.P.wMin + 10),
        wMax: usePlank ? 142 : Math.max(162, sp.P.wMax + 6),
        h: usePlank ? 26 : 420,
        gapMin: gLo, gapMax: gHi, upMax: sp.warmUp, dropMax: sp.warmDrop,
        yMin: 220, yMax: 548, tier: tier, role: 'warmup', arc: true
      });
      if (!p) p = secFallback(world, cur, tier, usePlank ? 130 : 170, 'warmup', usePlank ? 'plank' : 'ground');
      if (!p) return false;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.warmup + ' 휴식');
  }

  /* 2) 예고 + 버섯 바운스 단락 */
  function buildMushroom(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var chain = sp.nMush;
    // 입구 버섯 — 진입(휴식) 발판에서 일반 점프로 닿는 첫 버섯
    var cur = secPlace(world, prev, {
      kind: 'mushroom', style: 'mushroom', type: 'mushroom', w: 108, h: 24,
      gapMin: 72, gapMax: Math.round(96 + 26 * sp.g), upMax: 16, dropMax: 52,
      yMin: sp.mushCliff ? 320 : 292, yMax: 548, tier: tier, role: 'mushEntry', bananas: 'none', arc: false
    });
    if (!cur) cur = secFallback(world, prev, tier, 108, 'mushEntry', 'mushroom');
    if (!cur) return false;
    // v22 물리 전조: 입구 버섯 위로 솟는 바나나 아치 (v23: 가끔 1개만)
    if (g.rng() < CFG.BANANA_MUSHARC_P) mushRiseBananas(world, cur, 1);
    // 연속 버섯 바운스 체인 (버섯 궤적 아치는 바나나가 따라붙는다)
    for (var i = 1; i < chain; i++) {
      var p = secPlace(world, cur, {
        kind: 'mushroom', style: 'mushroom', type: 'mushroom', w: randInt(g, 104, 112), h: 24,
        gapMin: 140, gapMax: 320, upMax: 46, dropMax: 46,
        yMin: sp.mushCliff ? 320 : 292, yMax: 548, tier: tier, role: 'mushChain', bananas: 'none', arc: false, attempts: 80
      });
      if (!p) break;
      cur = p;
    }
    // 높은 절벽/상단 지름길을 여는 도약 버섯 — 마지막 버섯이 위쪽 휴식 발판으로 튕겨 올린다
    if (sp.mushCliff) {
      var cliff = secPlace(world, cur, {
        kind: 'ground', w: sp.restW, gapMin: 52, gapMax: 195,
        dy: -randInt(g, 122, 158), yMin: 160, yMax: 430, tier: tier, role: 'rest', arc: false, attempts: 90
      });
      if (cliff) {
        secAddCheckpoint(world.level, g, cliff, SECTION_NAME.mushroom + ' 절벽 휴식');
        return true;
      }
    }
    // 일반 착지 발판 → 휴식
    var land = secPlace(world, cur, {
      kind: 'ground', wMin: Math.max(150, sp.P.wMin + 18), wMax: Math.max(178, sp.P.wMax),
      h: 420, gapMin: 96, gapMax: 244, upMax: 30, dropMax: 64,
      yMin: 220, yMax: 548, tier: tier, role: 'mushLand', arc: false
    });
    if (!land) land = secFallback(world, cur, tier, 170, 'mushLand');
    if (!land) return false;
    return sectionRest(world, land, tier, SECTION_NAME.mushroom + ' 휴식');
  }

  /* 3) 예고 + 작은 무빙 발판(상하·좌우 조합) 단락 — 캐릭터 2마리가 딱 서는 96px급 */
  function buildSmallMoving(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    // 예고: 작은 왕복 발판 1개
    var cur = secPlace(world, prev, {
      kind: 'log', style: 'blue', w: 96, h: 26,
      move: secMove(g, randInt(g, 42, 54), 0, sp.smallPeriod + 0.2),
      gapMin: 76, gapMax: Math.round(96 + 28 * sp.g), upMax: 8, dropMax: 28,
      yMin: 230, yMax: 546, tier: tier, role: 'smallPreview', bananas: 'center', arc: false
    });
    if (!cur) cur = secFallback(world, prev, tier, 96, 'smallPreview', 'small');
    if (!cur) return false;
    var kinds = sp.nSmall >= 4 ? ['h', 'v', 'd', 'h'] : (sp.nSmall === 3 ? ['v', 'h', 'd'] : ['h', 'v']);
    for (var i = 0; i < kinds.length; i++) {
      var kk = kinds[i], mdx = 0, mdy = 0, kind = 'log';
      if (kk === 'h') { mdx = randInt(g, 46, sp.smallDx); }
      else if (kk === 'v') { mdy = -randInt(g, 52, sp.smallDy); kind = 'lift'; }
      else { mdx = randInt(g, 36, Math.round(44 + 16 * sp.g)); mdy = -randInt(g, 32, Math.round(40 + 16 * sp.g)); }
      var w = randInt(g, 96, 104);
      var p = secPlace(world, cur, {
        kind: kind, style: 'blue', w: w, h: 26, move: secMove(g, mdx, mdy, sp.smallPeriod),
        gapMin: 74, gapMax: sp.smallGapMax, upMax: 12, dropMax: 30,
        yMin: 220, yMax: 548, tier: tier, role: 'smallMoving', bananas: 'center', arc: false
      });
      if (!p) p = secPlace(world, cur, {
        kind: kind, style: 'blue', w: w, h: 26, move: secMove(g, mdx, mdy, sp.smallPeriod),
        gapMin: 60, gapMax: 140, upMax: 8, dropMax: 22,
        yMin: 220, yMax: 548, tier: tier, role: 'smallMoving', bananas: 'center', arc: false
      });
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.smallMoving + ' 휴식');
  }

  /* 4) 예고 + 사라지는 발판(크럼블) 리듬 단락 */
  function buildCrumble(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    // 예고: 진입 발판 직후 첫 단독 크럼블
    var cur = secPlace(world, prev, {
      kind: 'crumble', style: 'crumble', type: 'crumble', w: 112, h: 26,
      gapMin: 88, gapMax: Math.round(104 + 22 * sp.g), upMax: 14, dropMax: 32,
      yMin: 230, yMax: 548, tier: tier, role: 'crumblePreview', arc: false
    });
    if (!cur) cur = secFallback(world, prev, tier, 112, 'crumblePreview', 'crumble');
    if (!cur) return false;
    // 리듬 쉼표 — 안전한 나무 판자
    var pl = secPlace(world, cur, {
      kind: 'stone', style: 'plank', w: randInt(g, 140, 168), h: 26,
      gapMin: 94, gapMax: Math.round(112 + 30 * sp.g), upMax: 22, dropMax: 32,
      yMin: 230, yMax: 548, tier: tier, role: 'crumbleRest', arc: true
    });
    if (!pl) pl = secFallback(world, cur, tier, 150, 'crumbleRest', 'plank');
    if (!pl) return false;
    cur = pl;
    // 리듬 체인 — 같은 간격·같은 리듬의 사라지는 발판
    for (var i = 0; i < sp.nCrumble; i++) {
      var zig = (i % 2 === 0) ? -10 : 10;
      var p = secPlace(world, cur, {
        kind: 'crumble', style: 'crumble', type: 'crumble', w: randInt(g, 110, 118), h: 26,
        gapMin: sp.crumbleGap - 6, gapMax: sp.crumbleGap + 12, dy: zig,
        yMin: 230, yMax: 545, tier: tier, role: 'crumbleRhythm', arc: false
      });
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.crumble + ' 휴식');
  }

  /* v22 물리 전조: 버섯 바운스 상승 궤적을 따라 위로 솟는 바나나 아치 — 입구·탈출 버섯 위 정점까지 3개 */
  function mushRiseBananas(world, mush, n) {
    if (!mush || !isMushroom(mush)) return 0;
    var dt = CFG.STEP;
    var x = mush.baseX + mush.w / 2, y = mush.baseY - CFG.HALF_H;
    var vx = CFG.MUSHROOM_VX, vy = -CFG.MUSHROOM_VY;
    var pts = [];
    for (var s = 0; s < 120; s++) {
      vy = Math.min(CFG.MAX_FALL, vy + CFG.GRAVITY * dt);
      x += vx * dt; y += vy * dt;
      pts.push({ x: x, y: y });
      if (vy >= 0) break;    // 정점까지 (상승 구간)
    }
    if (pts.length < 6) return 0;
    var count = n || 3, added = 0;
    for (var i = 0; i < count; i++) {
      var u = (i + 1) / (count + 1);   // 상승 구간 25% · 50% · 75%
      var idx = Math.min(pts.length - 1, Math.max(0, Math.round(u * (pts.length - 1))));
      var pt = pts[idx];
      if (pt.y < 26) continue;
      var mb = secAddBananaAt(world, pt.x, pt.y);
      if (mb != null) { mb.src = 'mushArc'; added++; }
    }
    return added;
  }

  /* 5) 콤보 — 버섯 도약 후 소형 무빙 착지 */
  function buildMushMoving(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    // 전조: 진입 발판 끝 입구 버섯 + 위로 솟는 바나나 아치
    var cur = secPlace(world, prev, {
      kind: 'mushroom', style: 'mushroom', type: 'mushroom', w: 108, h: 24,
      gapMin: 72, gapMax: Math.round(96 + 26 * sp.g), upMax: 16, dropMax: 52,
      yMin: 292, yMax: 548, tier: tier, role: 'mushEntry', bananas: 'none', arc: false
    });
    if (!cur) cur = secFallback(world, prev, tier, 108, 'mushEntry', 'mushroom');
    if (!cur) return false;
    if (g.rng() < CFG.BANANA_MUSHARC_P) mushRiseBananas(world, cur, 1);
    // 버섯 바운스 1~2회
    var hops = 1 + (tier >= 3 ? 1 : 0);
    for (var i = 0; i < hops; i++) {
      var m = secPlace(world, cur, {
        kind: 'mushroom', style: 'mushroom', type: 'mushroom', w: randInt(g, 104, 112), h: 24,
        gapMin: 140, gapMax: 300, upMax: 40, dropMax: 40,
        yMin: 292, yMax: 548, tier: tier, role: 'mushChain', bananas: 'none', arc: false, attempts: 80
      });
      if (!m) break;
      cur = m;
    }
    // 착지: 96~104px 소형 무빙 발판 (좌우·상하 조합)
    var kinds = sp.nSmall >= 3 ? ['h', 'v'] : ['h'];
    for (var k = 0; k < kinds.length; k++) {
      var kk = kinds[k], mdx = 0, mdy = 0, mk = 'log';
      if (kk === 'h') { mdx = randInt(g, 46, sp.smallDx); }
      else { mdy = -randInt(g, 52, sp.smallDy); mk = 'lift'; }
      var w = randInt(g, 96, 104);
      var mv = secMove(g, mdx, mdy, sp.smallPeriod + 0.12);
      var sm = secPlace(world, cur, {
        kind: mk, style: 'blue', w: w, h: 26, move: mv,
        gapMin: 56, gapMax: 230, upMax: 26, dropMax: 54,
        yMin: 220, yMax: 548, tier: tier, role: 'mushMoving', bananas: 'center', arc: false, attempts: 95
      });
      if (!sm) {
        // 무빙 착지 실패 시 단단한 착지 발판으로 대체
        var alt = secPlace(world, cur, {
          kind: 'ground', wMin: Math.max(150, sp.P.wMin + 14), wMax: Math.max(176, sp.P.wMax), h: 420,
          gapMin: 96, gapMax: 236, upMax: 30, dropMax: 60,
          yMin: 220, yMax: 548, tier: tier, role: 'mushLand', arc: false, attempts: 90
        });
        if (alt) cur = alt;
        break;
      }
      cur = sm;
    }
    // 착지 뒤 여유 발판 → 휴식
    var land = secPlace(world, cur, {
      kind: 'ground', wMin: Math.max(150, sp.P.wMin + 14), wMax: Math.max(176, sp.P.wMax), h: 420,
      gapMin: 78, gapMax: Math.round(116 + 44 * sp.g), upMax: 26, dropMax: 46,
      yMin: 220, yMax: 548, tier: tier, role: 'mushLand', arc: true, attempts: 75
    });
    if (!land) land = secFallback(world, cur, tier, 168, 'mushLand');
    if (!land) return false;
    return sectionRest(world, land, tier, SECTION_NAME.mushMoving + ' 휴식');
  }

  /* 6) 콤보 — 사라지는 발판 리듬 끝에 버섯 탈출 */
  function buildCrumbleMush(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    // 전조: 여유 있는 안전 발판(진입 휴식) 뒤 첫 단독 크럼블 1개
    var cur = secPlace(world, prev, {
      kind: 'crumble', style: 'crumble', type: 'crumble', w: 112, h: 26,
      gapMin: 88, gapMax: Math.round(104 + 22 * sp.g), upMax: 14, dropMax: 32,
      yMin: 230, yMax: 548, tier: tier, role: 'crumblePreview', arc: false
    });
    if (!cur) cur = secFallback(world, prev, tier, 112, 'crumblePreview', 'crumble');
    if (!cur) return false;
    var pl = secPlace(world, cur, {
      kind: 'stone', style: 'plank', w: randInt(g, 140, 168), h: 26,
      gapMin: 94, gapMax: Math.round(112 + 30 * sp.g), upMax: 22, dropMax: 32,
      yMin: 230, yMax: 548, tier: tier, role: 'crumbleRest', arc: true
    });
    if (!pl) pl = secFallback(world, cur, tier, 150, 'crumbleRest', 'plank');
    if (!pl) return false;
    cur = pl;
    var nR = Math.max(2, sp.nCrumble - 1);
    for (var i = 0; i < nR; i++) {
      var zig = (i % 2 === 0) ? -10 : 10;
      var p = secPlace(world, cur, {
        kind: 'crumble', style: 'crumble', type: 'crumble', w: randInt(g, 110, 118), h: 26,
        gapMin: sp.crumbleGap - 6, gapMax: sp.crumbleGap + 12, dy: zig,
        yMin: 230, yMax: 545, tier: tier, role: 'crumbleRhythm', arc: false
      });
      if (!p) break;
      cur = p;
    }
    // 마지막 크럼블에서 일반 점프로 닿는 탈출 버섯 → 버섯 바운드로 휴식 발판
    var esc = secPlace(world, cur, {
      kind: 'mushroom', style: 'mushroom', type: 'mushroom', w: 108, h: 24,
      gapMin: 68, gapMax: Math.round(96 + 28 * sp.g), upMax: 14, dropMax: 34,
      yMin: 300, yMax: 548, tier: tier, role: 'mushEscape', bananas: 'none', arc: false, attempts: 80
    });
    if (!esc) return sectionRest(world, cur, tier, SECTION_NAME.crumbleMush + ' 휴식');
    // 탈출 버섯 위로 솟는 바나나 아치(v23: 가끔 1개) + 버섯 바운드 궤적 위 휴식 발판
    if (g.rng() < CFG.BANANA_MUSHARC_P) mushRiseBananas(world, esc, 1);
    return secFinishRest(world, esc, tier, SECTION_NAME.crumbleMush + ' 휴식', {
      gapMin: 56, gapMax: 230, upMax: 30, dropMax: 60, yMin: 180, yMax: 548, arc: false, attempts: 95
    });
  }

  /* 7) 콤보 — 고저차 계단 도약: 오르내림이 번갈아 이어지는 계단식 판자·디딤 발판 */
  function buildStairs(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var nSteps = 3 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    var cur = prev;
    for (var i = 0; i < nSteps; i++) {
      var up = (i % 2 === 0);
      var mag = Math.round(lerpN(46, 78, sp.g) + randRange(g, 0, 18));
      var dy = up ? -mag : Math.round(mag * 0.82);
      var narrow = (i < nSteps - 1);
      var spec = {
        kind: narrow ? 'stone' : 'ground', style: narrow ? 'plank' : null,
        w: narrow ? randInt(g, 104, 132) : randInt(g, 150, 176), h: narrow ? 26 : 420,
        gapMin: Math.round(lerpN(70, 94, sp.g)), gapMax: Math.round(lerpN(98, 148, sp.g)),
        dy: dy, yMin: 200, yMax: 545, tier: tier, role: 'stairsStep', arc: true, attempts: 75
      };
      var p = secPlace(world, cur, spec);
      if (!p) {
        // 실패하면 반대 방향의 완만한 높이차로 한 번 더 시도
        spec.dy = -Math.round(dy * 0.55);
        spec.gapMax = Math.round(spec.gapMax + 30);
        spec.attempts = 65;
        p = secPlace(world, cur, spec);
      }
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.stairs + ' 휴식');
  }

  /* =====================================================================
   *  v23: 새 단락 6종 — 물 웅덩이 · 용암 건너기 · 불덩이 분출 · 낙석 회피 · 기둥 러시 · 복합 위험 지형
   *   공통 도우미: 섹션 안의 발판 사이 간격 목록 · 바닥 웅덩이(출발 휴식 오른쪽 ~ 도착 휴식 왼쪽)
   * ===================================================================== */
  function secGaps(prev, plats, minGap) {
    var out = [], cur = prev;
    for (var i = 0; i < plats.length; i++) {
      var p = plats[i];
      var gapL = rightExtent(cur), gapR = p.baseX;
      if (gapR - gapL >= (minGap || 80)) out.push({ a: cur, b: p, x: (gapL + gapR) / 2, w: gapR - gapL });
      cur = p;
    }
    return out;
  }
  /* v30: 웅덩이 좌우 벽으로 삼을 수 있는 '고정 기둥(지형)' 발판인가?
   *  - 흙·기둥(kind ground / style ground·pillar) 본체가 웅덩이 수면 높이 아래까지 내려오는 벽이어야 한다.
   *  - 뗏목·얇은 판자·무빙 발판은 벽이 아니다(웅덩이 끝이 허공에 뜨는 원인). */
  function isPoolWallPlat(p, sy) {
    if (!p || p.move || isRaftPlat(p)) return false;
    if (!(p.kind === 'ground' || p.style === 'ground' || p.style === 'pillar')) return false;
    return (p.baseY <= sy - 4) && (p.baseY + platEffH(p) >= sy + 120);
  }
  function secAddFloorPool(world, prev, restPlat, startIdx, kind) {
    if (!restPlat) return null;
    var lv = world.level;
    var startX0 = rightExtent(prev);          // v30: +8 여유 제거 — 벽에 딱 붙인다
    var endX = restPlat.baseX;                // v30: 도착 휴식(흙 기둥) 왼쪽 벽면에 딱 붙인다
    var w = endX - startX0;
    if (w < 90) return null;
    var plats = lv.platforms.slice(startIdx);
    var maxY = 0;
    /* v27: 수면 뗏목(surfaceRaft)은 웅덩이 표면 위에 떠 있는 발판이므로 표면 높이 계산에서 제외한다 */
    for (var i = 0; i < plats.length; i++) if (!isRaftPlat(plats[i]) && plats[i].baseY > maxY) maxY = plats[i].baseY;
    var sy = Math.min(CFG.POOL_MAX_Y, maxY + CFG.POOL_SURFACE_GAP);
    sy = Math.max(sy, prev.baseY + 34, restPlat.baseY + 34);
    sy = Math.min(sy, CFG.POOL_MAX_Y);

    /* v30: 웅덩이 좌우 끝을 인접 고정 기둥(지형) 벽면에 빈 틈 없이 딱 맞물리게 스냅한다.
     *  - v28까지는 좌우로 8px 여유를 둬 기둥 벽과의 사이로 배경이 비쳐 웅덩이가 허공에 동강 나 보였다(사용자 제보 837점·600점).
     *  - 오른쪽 끝 = 도착 휴식 발판(흙 기둥)의 왼쪽 벽면(baseX).
     *  - 왼쪽 끝 = startX 왼쪽에서 가장 가까운 고정 기둥 벽면(얇은 기둥·앞 휴식 기둥). 단, 그 벽까지 수면을 연장한 구간 위를 지나는
     *    비-뗏목 발판이 수면에 30px 이내로 잠기거나 다른 체크포인트 발판과 겹치면 연장하지 않는다
     *    (하늘 뗏목 단락의 얇은 판자처럼 벽이 없는 경우 → 그 끝은 game.js drawPoolEdgeCap 수직 바위 테두리 캡이 막는다).
     *  - 물리 판정식(용암 피격·물 수영)은 그대로 — 웅덩이 사각형의 좌우 끝만 보정한다. */
    var wallL = null;
    for (var wi = 0; wi < lv.platforms.length; wi++) {
      var wp = lv.platforms[wi];
      if (wp.id >= restPlat.id) break;
      if (!isPoolWallPlat(wp, sy)) continue;
      var wr = wp.baseX + wp.w;
      if (wr > startX0 + 2) continue;
      if (!wallL || wr > wallL.baseX + wallL.w) wallL = wp;
    }
    if (wallL) {
      var wallEdge = Math.round(wallL.baseX + wallL.w);
      var okSpan = true;
      for (var qi = 0; qi < lv.platforms.length; qi++) {
        var qp = lv.platforms[qi];
        if (qp.id >= restPlat.id) break;
        if (isRaftPlat(qp)) continue;
        if (qp.baseX + qp.w <= wallEdge || qp.baseX >= endX) continue;
        if (qp.baseY > sy - 30 && qp.baseY < sy + 400 && qp.type !== 'mushroom') { okSpan = false; break; }
      }
      if (okSpan) {
        for (var ci2 = 0; ci2 < lv.checkpoints.length; ci2++) {
          var cp = lv.checkpoints[ci2];
          if (cp.platId == null) continue;
          var cpp = platById(lv, cp.platId);
          if (!cpp || cpp === restPlat || cpp === wallL) continue;
          if (cpp.baseX + cpp.w > wallEdge && cpp.baseX < endX) { okSpan = false; break; }
        }
      }
      if (okSpan) startX0 = wallEdge;
    }
    /* v38: ?start= 테스트 시작 발판 주변(오른쪽 60px)은 위험물 0 보장 — 웅덩이가 바로 털에 붙지 않게 */
    if (lv.startSafeR && endX > lv.startSafeR && startX0 < lv.startSafeR) startX0 = lv.startSafeR;
    w = endX - startX0;
    if (w < 90) return null;
    return addPool(world, kind, startX0, w, sy);
  }

  /* 8) 물 웅덩이 건너기 — 푸른 물 위 엷은 판자 징검다리 + 작은 무빙 발판 */
  function buildWaterPool(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var n = 3 + (tier >= 3 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var isMove = (i === 1 && tier >= 2);
      var p;
      if (isMove) {
        p = secPlace(world, cur, {
          kind: 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, randInt(g, 42, sp.smallDx), 0, sp.smallPeriod + 0.15),
          gapMin: 84, gapMax: Math.round(114 + 30 * sp.g), upMax: 14, dropMax: 26,
          yMin: 250, yMax: 540, tier: tier, role: 'waterStep', bananas: 'none', arc: false
        });
      } else {
        p = secPlace(world, cur, {
          kind: 'stone', style: 'plank', w: randInt(g, 104, 136), h: 26,
          gapMin: 100, gapMax: Math.round(132 + 46 * sp.g), upMax: 22, dropMax: 30,
          yMin: 250, yMax: 540, tier: tier, role: 'waterStep', bananas: 'sparse', arc: true
        });
      }
      if (!p) p = secFallback(world, cur, tier, isMove ? 100 : 124, 'waterStep', isMove ? 'small' : 'plank');
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.waterPool + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, prev, g.lastRest, startIdx, 'water');
      if (pool) addSwimmersForPool(world, pool, pool.w > 780 ? 2 : 1, { rng: g.rng, tier: tier });   // v26: 물속 헤엄 방해물(물 자체는 무사망)
    }
    return okRest;
  }

  /* 9) 용암 건너기 — 용암 바닥 위 좁은 기둥 · 사라지는 발판 · 작은 무빙으로 건너기 */
  function buildLavaCrossing(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var seq = ['pillar', 'crumble', 'pillar', 'move'];
    var n = tier >= 4 ? 4 : 3;
    for (var i = 0; i < n; i++) {
      var kk = seq[i % seq.length], p;
      if (kk === 'pillar') {
        p = secPlace(world, cur, {
          kind: 'ground', style: 'pillar', w: randInt(g, 76, 96), h: 420,
          gapMin: 104, gapMax: Math.round(134 + 40 * sp.g), upMax: 26, dropMax: 34,
          yMin: 230, yMax: 530, tier: tier, role: 'lavaStep', bananas: 'sparse', arc: true
        });
      } else if (kk === 'crumble') {
        p = secPlace(world, cur, {
          kind: 'crumble', style: 'crumble', type: 'crumble', w: 114, h: 26,
          gapMin: 94, gapMax: Math.round(116 + 30 * sp.g), upMax: 16, dropMax: 30,
          yMin: 230, yMax: 530, tier: tier, role: 'lavaStep', bananas: 'sparse', arc: true
        });
      } else {
        p = secPlace(world, cur, {
          kind: 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, randInt(g, 44, sp.smallDx), 0, sp.smallPeriod + 0.12),
          gapMin: 84, gapMax: Math.round(116 + 28 * sp.g), upMax: 12, dropMax: 26,
          yMin: 230, yMax: 530, tier: tier, role: 'lavaStep', bananas: 'none', arc: false
        });
      }
      if (!p) p = secFallback(world, cur, tier, kk === 'pillar' ? 86 : (kk === 'crumble' ? 112 : 100), 'lavaStep', kk === 'pillar' ? 'ground' : (kk === 'crumble' ? 'crumble' : 'small'));
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.lavaCrossing + ' 휴식');
    if (okRest && g.lastRest) secAddFloorPool(world, prev, g.lastRest, startIdx, 'lava');
    return okRest;
  }

  /* 10) 불덩이 분출 — 용암 바닥 간헐천이 주기적으로 수직 분사하는 불덩이를 타이밍 맞춰 넘는 구간 */
  function buildFireGeyser(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var n = 3 + (tier >= 4 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var p = secPlace(world, cur, {
        kind: 'stone', style: 'plank', w: randInt(g, 110, 140), h: 26,
        gapMin: 112, gapMax: Math.round(144 + 52 * sp.g), upMax: 20, dropMax: 26,
        yMin: 260, yMax: 520, tier: tier, role: 'geyserStep', bananas: 'sparse', arc: true
      });
      if (!p) p = secFallback(world, cur, tier, 124, 'geyserStep', 'plank');
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.fireGeyser + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, prev, g.lastRest, startIdx, 'lava');
      if (pool) {
        var plats = lv.platforms.slice(startIdx);
        var gaps = secGaps(prev, plats, 92);
        var want = Math.min(gaps.length, 2 + (tier >= 4 ? 1 : 0));
        var chosen = 0;
        for (var gi = 0; gi < gaps.length && chosen < want; gi++) {
          var gp = gaps[gi];
          if (gp.w < 96) continue;
          if (chosen >= 1 && g.rng() < 0.15) continue;
          if (addGeyser(world, gp.x, pool.y, { rng: g.rng })) chosen++;
        }
      }
    }
    return okRest;
  }

  /* 11) 낙석 회피 — 좁은 기둥·계단 위에 흔들리다 떨어지는 돌(간격 위주, 가끔 좁은 디딤 발판 위). v26: Lv.2+는 이동 발판을 섞는다 */
  function buildRockAmbush(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var n = 3 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var narrow = (i % 2 === 0);
      var p = null;
      /* v26: 기둥 위 낙석 + 발판 이동 조합 — Lv.2+ 의 두 번째(넓은) 디딤 발판을 좌우 무빙 발판으로 */
      if (!narrow && tier >= 2 && i === 1) {
        p = secPlace(world, cur, {
          kind: 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, randInt(g, 42, sp.smallDx), 0, sp.smallPeriod + 0.14),
          gapMin: Math.round(lerpN(92, 116, sp.g)), gapMax: Math.round(lerpN(124, 168, sp.g)),
          upMax: 34, dropMax: 38, yMin: 220, yMax: 540, tier: tier, role: 'rockStep', bananas: 'none', arc: false, attempts: 80
        });
      }
      if (!p) {
        p = secPlace(world, cur, {
          kind: narrow ? 'ground' : 'stone', style: narrow ? 'pillar' : 'plank',
          w: narrow ? randInt(g, 82, 102) : randInt(g, 104, 128), h: narrow ? 420 : 26,
          gapMin: Math.round(lerpN(92, 116, sp.g)), gapMax: Math.round(lerpN(124, 168, sp.g)),
          upMax: 34, dropMax: 38, yMin: 220, yMax: 540, tier: tier, role: 'rockStep', bananas: 'sparse', arc: true
        });
      }
      if (!p) p = secFallback(world, cur, tier, narrow ? 92 : 116, 'rockStep', narrow ? 'ground' : 'plank');
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.rockAmbush + ' 휴식');
    if (okRest && g.lastRest) {
      var plats = lv.platforms.slice(startIdx);
      var gaps = secGaps(prev, plats, 84);
      var placed = 0, want = 2 + (tier >= 4 ? 1 : 0) + (tier >= 6 ? 1 : 0);
      for (var gi = 0; gi < gaps.length && placed < want; gi++) {
        var gp = gaps[gi];
        if (g.rng() < 0.25) continue;
        var ry = Math.max(40, Math.min(gp.a.baseY, gp.b.baseY) - randInt(g, 190, 230));
        if (addRock(world, gp.x, ry, { rng: g.rng })) placed++;
      }
      for (var pi = 0; pi < plats.length - 1 && placed < want; pi++) {
        var pp = plats[pi];
        if (pp === g.lastRest || pp.move || pp.type === 'crumble' || pp.w > 112) continue;
        if (g.rng() < 0.4) continue;
        var py = Math.max(40, pp.baseY - randInt(g, 225, 265));
        if (addRock(world, pp.baseX + pp.w / 2, py, { rng: g.rng })) placed++;
      }
    }
    return okRest;
  }

  /* 12) 기둥 러시 — 폭이 다른 기둥들 + 오르내림 리듬 점프 */
  function buildPillarRun(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var cur = prev;
    var nSteps = 4 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    for (var i = 0; i < nSteps; i++) {
      var up = (i % 2 === 0);
      var mag = Math.round(lerpN(42, 74, sp.g) + randRange(g, 0, 16));
      var dy = up ? -mag : Math.round(mag * 0.85);
      var w = randInt(g, 74, 98);
      var spec = {
        kind: 'ground', style: 'pillar', w: w, h: 420,
        gapMin: Math.round(lerpN(92, 118, sp.g)), gapMax: Math.round(lerpN(122, 164, sp.g)),
        dy: dy, yMin: 210, yMax: 540, tier: tier, role: 'pillarStep', bananas: 'sparse', arc: true, attempts: 80
      };
      var p = secPlace(world, cur, spec);
      if (!p) {
        spec.gapMin = 84; spec.gapMax = 150; spec.dy = -Math.round(dy * 0.5); spec.attempts = 70;
        p = secPlace(world, cur, spec);
      }
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.pillarRun + ' 휴식');
  }

  /* 13) 복합 위험 지형(Lv.2+) — 물/용암 + 낙석 + 무빙·크럼블 콤보 */
  function buildMixedHazard(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var useLava = g.rng() < 0.55;
    var seq = ['pillar', 'move', 'crumble', 'pillar', 'move2', 'plank'];
    var n = 5 + (tier >= 4 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var kk = seq[i % seq.length], p;
      if (kk === 'pillar') {
        p = secPlace(world, cur, {
          kind: 'ground', style: 'pillar', w: randInt(g, 78, 98), h: 420,
          gapMin: 100, gapMax: Math.round(126 + 36 * sp.g), upMax: 30, dropMax: 34,
          yMin: 230, yMax: 530, tier: tier, role: 'mixStep', bananas: 'sparse', arc: true
        });
      } else if (kk === 'crumble') {
        p = secPlace(world, cur, {
          kind: 'crumble', style: 'crumble', type: 'crumble', w: 112, h: 26,
          gapMin: 92, gapMax: Math.round(114 + 28 * sp.g), upMax: 16, dropMax: 30,
          yMin: 230, yMax: 530, tier: tier, role: 'mixStep', bananas: 'sparse', arc: true
        });
      } else if (kk === 'move' || kk === 'move2') {
        var vertical = (kk === 'move2' && tier >= 3);
        p = secPlace(world, cur, {
          kind: vertical ? 'lift' : 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, vertical ? 0 : randInt(g, 44, sp.smallDx), vertical ? -randInt(g, 52, sp.smallDy) : 0, sp.smallPeriod + 0.1),
          gapMin: 82, gapMax: Math.round(112 + 28 * sp.g), upMax: 14, dropMax: 26,
          yMin: 230, yMax: 530, tier: tier, role: 'mixStep', bananas: 'none', arc: false
        });
      } else {
        p = secPlace(world, cur, {
          kind: 'stone', style: 'plank', w: randInt(g, 108, 132), h: 26,
          gapMin: 96, gapMax: Math.round(124 + 36 * sp.g), upMax: 24, dropMax: 30,
          yMin: 230, yMax: 530, tier: tier, role: 'mixStep', bananas: 'sparse', arc: true
        });
      }
      if (!p) p = secFallback(world, cur, tier, 104, 'mixStep', kk === 'crumble' ? 'crumble' : ((kk === 'move' || kk === 'move2') ? 'small' : (kk === 'pillar' ? 'ground' : 'plank')));
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.mixedHazard + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, prev, g.lastRest, startIdx, useLava ? 'lava' : 'water');
      var plats = lv.platforms.slice(startIdx);
      var gaps = secGaps(prev, plats, 84);
      var placed = 0, wantR = 1 + (tier >= 4 ? 1 : 0);
      for (var gi = 0; gi < gaps.length && placed < wantR; gi++) {
        var gp = gaps[gi];
        if (gi > 0 && g.rng() < 0.35) continue;
        if (addRock(world, gp.x, Math.max(40, Math.min(gp.a.baseY, gp.b.baseY) - randInt(g, 200, 240)), { rng: g.rng })) placed++;
      }
      if (pool && pool.kind === 'lava') {
        for (var gj = gaps.length - 1; gj >= 0; gj--) {
          if (gaps[gj].w >= 96) { addGeyser(world, gaps[gj].x, pool.y, { rng: g.rng }); break; }
        }
      } else if (pool && pool.kind === 'water' && pool.w >= 400) {
        addSwimmersForPool(world, pool, 1, { rng: g.rng, tier: tier });   // v26: 복합 위험 지형의 물 웅덩이에도 헤엄 방해물 1마리
      }
    }
    return okRest;
  }

  /* =====================================================================
   *  v26: 새 단락 5종 — 참고 영상의 구조물 배치·움직이는 방해물을 오리지널 카툰 스타일로
   *   14) patrolPillars   : 넓은 기둥(지상 패트롤) → 좁은 기둥 연속 점프 → 휴식
   *   15) swimmerCrossing : 긴 물 웅덩이 위 얇은 판자·무빙·크럼블 징검다리 + 물속 헤엄 방해물 → 휴식
   *   16) ghostGap        : 틈 위 공중을 8자·사인파로 떠다니는 도깨비불 틈 → 휴식 (밤 묘지·후반·고난도)
   *   17) skyTower        : 초고층 좁은 기둥 연속 점프(고저차 큰 오르내림) → 휴식
   *   18) gauntlet(Lv.2+): 넓은 기둥(지상 패트롤) → 좁은 기둥 → 긴 용암/물 위 얇은 징검다리·무빙 콤보 → 휴식
   * ===================================================================== */
  function buildPatrolPillars(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var cur = prev;
    var nWide = 2 + (tier >= 2 ? 1 : 0) + (tier >= 4 ? 1 : 0);
    for (var i = 0; i < nWide; i++) {
      /* v27: 패트롤 기둥 최소 폭 184 + 끝 여백 48 — 넓은 기둥(200~244px)으로 올려 좌우 착지 안전 구역을 확보 */
      var p = secPlace(world, cur, {
        kind: 'ground', style: 'pillar', w: randInt(g, 200, 244), h: 420,
        gapMin: Math.round(lerpN(88, 116, sp.g)), gapMax: Math.round(lerpN(120, 158, sp.g)),
        upMax: 34, dropMax: 38, yMin: 220, yMax: 540, tier: tier, role: 'patrolPillar', bananas: 'sparse', arc: true, attempts: 90
      });
      if (!p) p = secFallback(world, cur, tier, 204, 'patrolPillar', 'ground');
      if (!p) return sectionRest(world, cur, tier, SECTION_NAME.patrolPillars + ' 휴식');
      addPatrol(world, p, { rng: g.rng, tier: tier });
      cur = p;
    }
    var nNarrow = 2 + (tier >= 3 ? 1 : 0);
    for (var j = 0; j < nNarrow; j++) {
      var up = (j % 2 === 0);
      var mag = Math.round(lerpN(36, 62, sp.g) + randRange(g, 0, 14));
      var dy = up ? -mag : Math.round(mag * 0.8);
      var np = secPlace(world, cur, {
        kind: 'ground', style: 'pillar', w: randInt(g, 74, 94), h: 420,
        gapMin: Math.round(lerpN(92, 118, sp.g)), gapMax: Math.round(lerpN(122, 160, sp.g)),
        dy: dy, yMin: 220, yMax: 540, tier: tier, role: 'patrolNarrow', bananas: 'sparse', arc: true, attempts: 85
      });
      if (!np) np = secPlace(world, cur, {
        kind: 'ground', style: 'pillar', w: randInt(g, 76, 94), h: 420,
        gapMin: 84, gapMax: 140, dy: -Math.round(dy * 0.5), yMin: 220, yMax: 540, tier: tier, role: 'patrolNarrow', bananas: 'sparse', arc: true, attempts: 75
      });
      if (!np) break;
      cur = np;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.patrolPillars + ' 휴식');
  }

  function buildSwimmerCrossing(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var seq = ['plank', 'move', 'plank', 'crumble', 'plank'];
    var n = 3 + (tier >= 2 ? 1 : 0) + (tier >= 4 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var kk = seq[i % seq.length], p = null;
      if (kk === 'move') {
        p = secPlace(world, cur, {
          kind: 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, randInt(g, 42, sp.smallDx), 0, sp.smallPeriod + 0.14),
          gapMin: 92, gapMax: Math.round(124 + 34 * sp.g), upMax: 12, dropMax: 24,
          yMin: 250, yMax: 530, tier: tier, role: 'swimStep', bananas: 'none', arc: false
        });
      } else if (kk === 'crumble') {
        p = secPlace(world, cur, {
          kind: 'crumble', style: 'crumble', type: 'crumble', w: 112, h: 26,
          gapMin: 98, gapMax: Math.round(130 + 34 * sp.g), upMax: 14, dropMax: 26,
          yMin: 250, yMax: 530, tier: tier, role: 'swimStep', bananas: 'sparse', arc: true
        });
      } else {
        p = secPlace(world, cur, {
          kind: 'stone', style: 'plank', w: randInt(g, 98, 120), h: 26,
          gapMin: 104, gapMax: Math.round(136 + 40 * sp.g), upMax: 20, dropMax: 28,
          yMin: 250, yMax: 530, tier: tier, role: 'swimStep', bananas: 'sparse', arc: true
        });
      }
      if (!p) p = secFallback(world, cur, tier, kk === 'move' ? 100 : (kk === 'crumble' ? 112 : 110), 'swimStep', kk === 'move' ? 'small' : (kk === 'crumble' ? 'crumble' : 'plank'));
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.swimmerCrossing + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, prev, g.lastRest, startIdx, 'water');
      if (pool) addSwimmersForPool(world, pool, pool.w > 1050 ? 3 : (pool.w > 560 ? 2 : 1), { rng: g.rng, tier: tier });
    }
    return okRest;
  }

  function buildGhostGap(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var n = 3 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var plankStep = (i % 2 === 1);
      /* v27: 틈을 넓혀 공중 부유 방해물이 최소 틈 폭(FLOATER_MIN_GAP_W=148)과 좌우 여백을 지켜 들어갈 수 있게
       * v28: 최소 간격을 150px 이상으로 올려(가장 좁은 틈도 148px 이상) 도깨비불이 실제로 놓일 자리를 보장한다. */
      var p = secPlace(world, cur, {
        kind: plankStep ? 'stone' : 'ground', style: plankStep ? 'plank' : 'pillar',
        w: plankStep ? randInt(g, 106, 130) : randInt(g, 88, 116), h: plankStep ? 26 : 420,
        gapMin: Math.round(lerpN(150, 160, sp.g)), gapMax: Math.round(lerpN(176, 208, sp.g)),
        upMax: 36, dropMax: 40, yMin: 230, yMax: 540, tier: tier, role: 'ghostStep', bananas: 'sparse', arc: true, attempts: 90
      });
      if (!p) p = secFallback(world, cur, tier, plankStep ? 118 : 104, 'ghostStep', plankStep ? 'plank' : 'ground');
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.ghostGap + ' 휴식');
    if (okRest && g.lastRest) {
      var plats = lv.platforms.slice(startIdx);
      var gaps = secGaps(prev, plats, 84);
      var want = 2 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
      var placed = 0;
      for (var gi = 0; gi < gaps.length && placed < want; gi++) {
        var gp = gaps[gi];
        if (gi > 0 && g.rng() < 0.18) continue;
        if (gp.w < CFG.FLOATER_MIN_GAP_W) continue;   // v27: 좁은 틈에는 놓지 않는다
        /* v27: 기본 높이를 올려(188~234px) 메인 점프 궤적 정중앙을 비운다 — 일반 점프는 아래로 통과.
         *  발판이 너무 높아 화면 위로 벗어나면(by0<30) addFloater 가 null — 억지로 내리지 않는다. */
        var cy = Math.round(Math.min(gp.a.baseY, gp.b.baseY) - randInt(g, CFG.FLOATER_CLEAR_MIN, CFG.FLOATER_CLEAR_MAX));
        if (addFloater(world, gp.x, cy, { rng: g.rng, gap: { x0: gp.a.baseX + gp.a.w, x1: gp.b.baseX } })) placed++;
      }
    }
    return okRest;
  }

  function buildSkyTower(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var cur = prev;
    var nSteps = 4 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    for (var i = 0; i < nSteps; i++) {
      var up = (i % 2 === 0);
      var mag = Math.round(lerpN(46, 84, sp.g) + randRange(g, 0, 16));
      var dy = up ? -mag : Math.round(mag * 0.92);
      var w = randInt(g, 70, 90);
      var spec = {
        kind: 'ground', style: 'pillar', w: w, h: 420,
        gapMin: Math.round(lerpN(96, 122, sp.g)), gapMax: Math.round(lerpN(126, 168, sp.g)),
        dy: dy, yMin: 165, yMax: 545, tier: tier, role: 'towerStep', bananas: 'sparse', arc: true, attempts: 85
      };
      var p = secPlace(world, cur, spec);
      if (!p) { spec.gapMin = 84; spec.gapMax = 148; spec.dy = -Math.round(dy * 0.5); spec.attempts = 75; p = secPlace(world, cur, spec); }
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.skyTower + ' 휴식');
  }

  function buildGauntlet(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var cur = prev;
    for (var i = 0; i < 2; i++) {
      var wp = secPlace(world, cur, {
        kind: 'ground', style: 'pillar', w: randInt(g, 200, 240), h: 420,
        gapMin: Math.round(lerpN(90, 116, sp.g)), gapMax: Math.round(lerpN(120, 156, sp.g)),
        upMax: 32, dropMax: 36, yMin: 220, yMax: 540, tier: tier, role: 'gauntletPillar', bananas: 'sparse', arc: true, attempts: 90
      });
      if (!wp) wp = secFallback(world, cur, tier, 204, 'gauntletPillar', 'ground');
      if (!wp) return sectionRest(world, cur, tier, SECTION_NAME.gauntlet + ' 휴식');
      addPatrol(world, wp, { rng: g.rng, tier: tier });
      cur = wp;
    }
    for (var j = 0; j < 2; j++) {
      var np = secPlace(world, cur, {
        kind: 'ground', style: 'pillar', w: randInt(g, 76, 94), h: 420,
        gapMin: Math.round(lerpN(92, 118, sp.g)), gapMax: Math.round(lerpN(122, 158, sp.g)),
        upMax: 30, dropMax: 34, yMin: 220, yMax: 540, tier: tier, role: 'gauntletNarrow', bananas: 'sparse', arc: true, attempts: 85
      });
      if (!np) break;
      cur = np;
    }
    var poolPrev = cur;
    var startIdx = lv.platforms.length;
    var useLava = g.rng() < 0.55;
    var seq = ['plank', 'move', 'plank', 'move'];
    var n = 3 + (tier >= 4 ? 1 : 0);
    for (var k2 = 0; k2 < n; k2++) {
      var kk = seq[k2 % seq.length], pp = null;
      if (kk === 'move') {
        pp = secPlace(world, cur, {
          kind: 'log', style: 'blue', w: randInt(g, 96, 104), h: 26,
          move: secMove(g, randInt(g, 44, sp.smallDx), 0, sp.smallPeriod + 0.12),
          gapMin: 90, gapMax: Math.round(122 + 30 * sp.g), upMax: 12, dropMax: 24,
          yMin: 240, yMax: 525, tier: tier, role: 'gauntletStep', bananas: 'none', arc: false
        });
      } else {
        pp = secPlace(world, cur, {
          kind: 'stone', style: 'plank', w: randInt(g, 96, 116), h: 26,
          gapMin: 100, gapMax: Math.round(130 + 40 * sp.g), upMax: 18, dropMax: 26,
          yMin: 240, yMax: 525, tier: tier, role: 'gauntletStep', bananas: 'sparse', arc: true
        });
      }
      if (!pp) pp = secFallback(world, cur, tier, kk === 'move' ? 100 : 106, 'gauntletStep', kk === 'move' ? 'small' : 'plank');
      if (!pp) break;
      cur = pp;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.gauntlet + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, poolPrev, g.lastRest, startIdx, useLava ? 'lava' : 'water');
      if (pool) {
        if (useLava) {
          var gaps2 = secGaps(poolPrev, lv.platforms.slice(startIdx), 92);
          var placedG = 0;
          for (var gi2 = 0; gi2 < gaps2.length && placedG < 2; gi2++) {
            if (gaps2[gi2].w >= 96 && addGeyser(world, gaps2[gi2].x, pool.y, { rng: g.rng })) placedG++;
          }
        } else {
          addSwimmersForPool(world, pool, pool.w > 800 ? 2 : 1, { rng: g.rng, tier: tier });
        }
      }
    }
    return okRest;
  }

  /* =====================================================================
   *  v27: 수면·용암 뗏목(surfaceRaft) · 신규 단락 4종(18 → 22종)
   *   19) raftCrossing     : 긴 물/용암 웅덩이 표면 위 수면 뗏목(surfaceRaft) 징검다리 건너기
   *   20) doubleDeckPlanks : 높은/낮은 2층으로 엇갈린 얇은 나무 판자 브릿지(위/아래 루트 선택)
   *   21) thinPillarRun    : 좁고 높은 기둥 4~6개 리듬 점프 → 넓은 물/용암 웅덩이 + 수면 뗏목
   *   22) skyRaftCombo     : 높낮이 다른 무빙 슬랩 2개 → 공중 얇은 판자 → 수면/용암 뗏목 → 휴식
   *   - 수면 뗏목 윗면은 모두 웅덩이 표면보다 RAFT_HOVER(6px) 위:
   *     pool.y = 기준선 + 56(POOL_SURFACE_GAP) · 뗏목 y = 기준선 + RAFT_DROP(50) = pool.y - 6.
   *   - 고정형과 느린 좌우 왕복형(주기 5.0~6.6초, p.move · world.time 결정적)을 함께 쓴다.
   * ===================================================================== */
  function secPickPoolKind(g) { return g.rng() < 0.5 ? 'lava' : 'water'; }
  function secRaftStyle(kind) { return kind === 'lava' ? 'raftLava' : 'raftWater'; }

  /* 수면/용암 뗏목 한 칸 — cur 뒤 절대 높이 yAbs 에 놓는다(웅덩이 표면은 나중에 secAddFloorPool 이 만든다).
   *  v28: spec.conveyor(+1/-1) 를 주면 '롤러(컨베이어) 뗏목' — 더 넓은 고정 발판(192~236px)에 벨트 방향을 단다.
   *   롤러 뗏목은 이동(move)과 겹치지 않는다(고정 벨트 — 예측 가능한 물리). */
  function secPlaceRaft(world, cur, tier, kind, yAbs, spec) {
    spec = spec || {};
    var g = world.level.gen;
    var conv = spec.conveyor ? (spec.conveyor > 0 ? 1 : -1) : 0;
    var move = null;
    if (spec.move && !conv) {
      var dx = randInt(g, CFG.RAFT_MOVE_DX_MIN, CFG.RAFT_MOVE_DX_MAX);
      var period = Math.round((CFG.RAFT_MOVE_PERIOD_MIN + (CFG.RAFT_MOVE_PERIOD_MAX - CFG.RAFT_MOVE_PERIOD_MIN) * g.rng()) * 100) / 100;
      move = secMove(g, dx, 0, period);
    }
    var rw = conv ? randInt(g, CFG.CONVEYOR_W_MIN, CFG.CONVEYOR_W_MAX) : randInt(g, CFG.RAFT_W_MIN, CFG.RAFT_W_MAX);
    return secPlace(world, cur, {
      kind: 'raft', style: secRaftStyle(kind), w: rw, h: CFG.RAFT_H, conveyor: conv,
      dy: Math.round(yAbs - cur.baseY),
      gapMin: spec.gapMin != null ? spec.gapMin : 92,
      gapMax: spec.gapMax != null ? spec.gapMax : 150,
      yMin: 200, yMax: 602, tier: tier, role: spec.role || 'raftStep',
      bananas: 'none', arc: false, move: move, attempts: spec.attempts || 95
    });
  }

  /* 19) 수면 뗏목 건너기 — 넓은 물/용암 웅덩이 표면에 떠 있는 뗏목 징검다리(일부 느린 좌우 왕복)
   *  v28: 첫 뗏목은 화살표 없는 일반 뗏목(느린 왕복) · 이후는 양방향 롤러(>>>/+1, <<</-1)가 교대로 놓인다. */
  function buildRaftCrossing(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var kind = secPickPoolKind(g);
    /* v28: 정글 바이옴의 뗏목 단락은 물 웅덩이로 고정 — 초반부에 물·용암 뗏목이 모두 나오게 한다 */
    var biomeRC = zoneThemeNameAtX(rightExtent(prev), world.startX == null ? CFG.START_X : world.startX, world.scoreMult || 1);
    if (biomeRC === 'jungle') kind = 'water';
    var n = 3 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0);
    var baseY = Math.round(clampN(prev.baseY, 240, 540));
    var yR = baseY + CFG.RAFT_DROP;
    for (var i = 0; i < n; i++) {
      var cdir = (i === 0) ? 0 : ((i % 2 === 1) ? 1 : -1);   // v28: i=1 → +1(>>>) · i=2 → -1(<<<) · i=3 → +1 ...
      var p = secPlaceRaft(world, cur, tier, kind, yR, {
        gapMin: 92, gapMax: Math.round(136 + 28 * sp.g), move: (i === 0), conveyor: cdir, role: 'raftStep'
      });
      if (!p) p = secFallback(world, cur, tier, 112, 'raftStep', 'plank');
      if (!p) return sectionRest(world, cur, tier, SECTION_NAME.raftCrossing + ' 휴식');
      cur = p;
    }
    var okRest = secFinishRest(world, cur, tier, SECTION_NAME.raftCrossing + ' 휴식', {
      dy: baseY - cur.baseY, gapMin: 88, gapMax: Math.round(132 + 34 * sp.g)
    });
    if (okRest && g.lastRest) secAddFloorPool(world, prev, g.lastRest, startIdx, kind);
    return okRest;
  }

  /* 20) 2층 판자 다리 — 위층(높은 얇은 판자)과 아랫층(낮은 얇은 판자)을 엇갈리게 배치해 위/아래 루트를 고를 수 있다 */
  function buildDoubleDeckPlanks(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen;
    var curUp = prev, curLo = prev;
    var n = 2 + (tier >= 3 ? 1 : 0);   // 층당 판자 2~3장
    var upY = Math.round(clampN(prev.baseY - 76, 190, 500));
    var loY = Math.round(clampN(prev.baseY + 4, 220, 545));
    if (loY - upY < 64) loY = Math.min(545, upY + 64);   // v28: 두 층 간격 최소 64px 보장(상단 클램프로 좁아지는 경우 방지)
    for (var i = 0; i < n; i++) {
      var p = secPlace(world, curUp, {
        kind: 'stone', style: 'plank', w: randInt(g, 110, 132), h: 26,
        dy: i === 0 ? Math.round(upY - curUp.baseY) : 0,
        gapMin: Math.round(lerpN(88, 106, sp.g)), gapMax: Math.round(lerpN(116, 138, sp.g)),
        yMin: 190, yMax: 500, tier: tier, role: 'deckUpper', bananas: 'sparse', arc: true, attempts: 90, minX: prev.baseX + prev.w + 78
      });
      if (!p) p = secFallback(world, curUp, tier, 118, 'deckUpper', 'plank', upY, upY);
      if (!p) break;
      curUp = p;
    }
    for (var j = 0; j < n; j++) {
      var q = secPlace(world, curLo, {
        kind: 'stone', style: 'plank', w: randInt(g, 110, 132), h: 26,
        dy: j === 0 ? Math.round(loY - curLo.baseY) : 0,
        gapMin: j === 0 ? Math.round(lerpN(188, 218, sp.g)) : Math.round(lerpN(88, 106, sp.g)),
        gapMax: j === 0 ? Math.round(lerpN(226, 262, sp.g)) : Math.round(lerpN(116, 138, sp.g)),
        yMin: 220, yMax: 545, tier: tier, role: 'deckLower', bananas: 'sparse', arc: true, attempts: 95
      });
      if (!q) q = secFallback(world, curLo, tier, 118, 'deckLower', 'plank', loY, loY);
      if (!q) break;
      curLo = q;
    }
    var front = curUp.baseX + curUp.w >= curLo.baseX + curLo.w ? curUp : curLo;
    var restY = Math.round(clampN(prev.baseY - 38, 200, 540));
    return secFinishRest(world, front, tier, SECTION_NAME.doubleDeckPlanks + ' 휴식', {
      dy: restY - front.baseY, gapMin: 88, gapMax: Math.round(126 + 34 * sp.g), attempts: 95
    });
  }

  /* 21) 좁은 기둥 → 웅덩이 — 아주 좁고 높은 기둥 4~6개 리듬 점프 뒤 넓은 물/용암 구간을 수면 뗏목으로 건넌다 */
  function buildThinPillarRun(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var cur = prev;
    var nP = 4 + (tier >= 3 ? 1 : 0) + (tier >= 5 ? 1 : 0) + (tier >= 7 ? 1 : 0);
    if (nP > 6) nP = 6;
    for (var i = 0; i < nP; i++) {
      var up = (i % 2 === 0);
      var mag = Math.round(lerpN(34, 60, sp.g) + randRange(g, 0, 12));
      var dy = up ? -mag : Math.round(mag * 0.85);
      var spec = {
        kind: 'ground', style: 'pillar', w: randInt(g, 56, 68), h: 420,
        gapMin: Math.round(lerpN(88, 110, sp.g)), gapMax: Math.round(lerpN(116, 140, sp.g)),
        dy: dy, yMin: 220, yMax: 540, tier: tier, role: 'thinPillar', bananas: 'sparse', arc: true, attempts: 110
      };
      var p = secPlace(world, cur, spec);
      if (!p) { spec.gapMin = 80; spec.gapMax = 124; spec.dy = -Math.round(dy * 0.45); spec.attempts = 110; p = secPlace(world, cur, spec); }
      if (!p) p = secFallback(world, cur, tier, 62, 'thinPillar', 'ground');
      if (!p) break;
      cur = p;
    }
    var poolPrev = cur, startIdx = lv.platforms.length;
    var kind = secPickPoolKind(g);
    var baseY = Math.round(clampN(poolPrev.baseY, 240, 540));
    var yR = baseY + CFG.RAFT_DROP;
    var nR = 2 + (tier >= 4 ? 1 : 0);
    for (var j = 0; j < nR; j++) {
      var cdir2 = (j % 2 === 0) ? -1 : 1;   // v28: 첫 뗏목은 왼쪽 롤러(<<<), 다음은 오른쪽 롤러(>>>) — 양방향
      var rp = secPlaceRaft(world, cur, tier, kind, yR, {
        gapMin: 96, gapMax: Math.round(140 + 28 * sp.g), move: false, conveyor: cdir2, role: 'raftStep'
      });
      if (!rp) rp = secFallback(world, cur, tier, 112, 'raftStep', 'plank');
      if (!rp) return sectionRest(world, cur, tier, SECTION_NAME.thinPillarRun + ' 휴식');
      cur = rp;
    }
    var okRest = secFinishRest(world, cur, tier, SECTION_NAME.thinPillarRun + ' 휴식', {
      dy: baseY - cur.baseY, gapMin: 88, gapMax: Math.round(132 + 34 * sp.g)
    });
    if (okRest && g.lastRest) secAddFloorPool(world, poolPrev, g.lastRest, startIdx, kind);
    return okRest;
  }

  /* 22) 하늘 발판→뗏목 콤보 — 높낮이 다른 무빙 슬랩 2개 + 공중 얇은 나무 판자 2장 + 수면/용암 뗏목 2~3개 */
  function buildSkyRaftCombo(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var cur = prev;
    var slabA = secPlace(world, cur, {
      kind: 'lift', style: 'blue', w: randInt(g, 96, 108), h: 26,
      move: secMove(g, 0, -randInt(g, 54, 80), sp.smallPeriod + 0.24),
      gapMin: 92, gapMax: Math.round(124 + 30 * sp.g), upMax: 24, dropMax: 24,
      yMin: 240, yMax: 520, tier: tier, role: 'skySlab', bananas: 'none', arc: false, attempts: 90
    });
    if (!slabA) slabA = secFallback(world, cur, tier, 100, 'skySlab', 'small');
    if (!slabA) return sectionRest(world, cur, tier, SECTION_NAME.skyRaftCombo + ' 휴식');
    cur = slabA;
    var slabB = secPlace(world, cur, {
      kind: 'log', style: 'blue', w: randInt(g, 96, 108), h: 26,
      move: secMove(g, randInt(g, 40, 62), 0, sp.smallPeriod + 0.3),
      gapMin: 96, gapMax: Math.round(128 + 30 * sp.g), upMax: 30, dropMax: 28,
      yMin: 230, yMax: 520, tier: tier, role: 'skySlab', bananas: 'none', arc: false, attempts: 90
    });
    if (!slabB) slabB = secFallback(world, cur, tier, 100, 'skySlab', 'small');
    if (!slabB) return sectionRest(world, cur, tier, SECTION_NAME.skyRaftCombo + ' 휴식');
    cur = slabB;
    for (var i = 0; i < 2; i++) {
      var up = (i === 0);
      var mag = Math.round(lerpN(40, 64, sp.g) + randRange(g, 0, 12));
      var pk = secPlace(world, cur, {
        kind: 'stone', style: 'plank', w: randInt(g, 106, 126), h: 26,
        dy: up ? -mag : Math.round(mag * 0.8),
        gapMin: Math.round(lerpN(92, 112, sp.g)), gapMax: Math.round(lerpN(124, 146, sp.g)),
        yMin: 200, yMax: 520, tier: tier, role: 'skyPlank', bananas: 'sparse', arc: true, attempts: 90
      });
      if (!pk) pk = secFallback(world, cur, tier, 118, 'skyPlank', 'plank');
      if (!pk) break;
      cur = pk;
    }
    var poolPrev = cur, startIdx = lv.platforms.length;
    var kind = secPickPoolKind(g);
    var baseY = Math.round(clampN(poolPrev.baseY, 240, 540));
    var yR = baseY + CFG.RAFT_DROP;
    var nR = 2 + (tier >= 4 ? 1 : 0);
    for (var j = 0; j < nR; j++) {
      var cdir3 = (j % 2 === 0) ? 1 : -1;   // v28: 첫 뗏목은 오른쪽 롤러(>>>), 다음은 왼쪽 롤러(<<<) — 양방향
      var rp = secPlaceRaft(world, cur, tier, kind, yR, {
        gapMin: 94, gapMax: Math.round(138 + 28 * sp.g), move: false, conveyor: cdir3, role: 'raftStep'
      });
      if (!rp) rp = secFallback(world, cur, tier, 112, 'raftStep', 'plank');
      if (!rp) return sectionRest(world, cur, tier, SECTION_NAME.skyRaftCombo + ' 휴식');
      cur = rp;
    }
    var okRest = secFinishRest(world, cur, tier, SECTION_NAME.skyRaftCombo + ' 휴식', {
      dy: baseY - cur.baseY, gapMin: 88, gapMax: Math.round(132 + 34 * sp.g)
    });
    if (okRest && g.lastRest) secAddFloorPool(world, poolPrev, g.lastRest, startIdx, kind);
    return okRest;
  }

  /* =====================================================================
   *  v38: 후반(10,000점+ · Lv.6+) 전용 신규 구도 5종 — '반마리' 초소형 발판(micro)
   *   · 초소형 발판 폭 36~48px (원숭이 스프라이트 70px의 0.51~0.69배, 몸통 반폭 14px보다는 넉넉)
   *   · 모든 배치는 canReachRectMicro 로 실제 점프 물리(0.9/1.0/1.1배) 도달을 매번 검증한다.
   *   23) zigzagClimb       : 수직 지그재그 타워 — 가파른 오르내림 반복(초소형 펙 + 얇은 옆판자)
   *   24) rollerMicroLaunch : 롤러(컨베이어)로 밀려가며 반마리 발판 연속 도약
   *   25) elevatorSteps     : 엇박자 상·하 무빙 미니 스텝(세로 진동 lift)
   *   26) skyDropShaft      : 하늘 펙을 타고 높이 올라갔다가 좁은 쿠션 착지판으로 대낙하
   *   27) hazardMicroChain  : 용암/물·불덩이 위 초소형 징검다리
   * ===================================================================== */
  function secMicroSpec(g, w, role, extra) {
    var spec = {
      kind: 'stone', style: 'micro', w: (w != null ? w : randInt(g, CFG.MICRO_W_MIN, CFG.MICRO_W_MAX)), h: 26,
      micro: true, role: role, bananas: 'none', arc: false
    };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) spec[k] = extra[k];
    return spec;
  }

  /* 23) 수직 지그재그 타워 — 오르내림이 번갈아 이어지며 위로 솟는 초소형 펙·얇은 옆판자 등반 */
  function buildZigzagClimb(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, cur = prev;
    var n = 5 + (tier >= 8 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var up = (i % 2 === 0);
      var ledge = (i % 3 === 2);   // 3번째마다 얇은 옆 판자(숨 돌리기)
      var mag = Math.round(lerpN(56, 84, sp.g) + randRange(g, 0, 10));
      var dy = up ? -mag : Math.round(mag * 0.58);
      var spec;
      if (ledge) {
        spec = {
          kind: 'stone', style: 'plank', w: randInt(g, 62, 78), h: 26, dy: dy,
          gapMin: Math.round(lerpN(82, 98, sp.g)), gapMax: Math.round(lerpN(112, 128, sp.g)), yMin: 165, yMax: 540,
          tier: tier, role: 'zigzagLedge', bananas: 'none', arc: false, attempts: 100
        };
      } else {
        spec = secMicroSpec(g, null, 'zigzagPeg', {
          dy: dy, gapMin: Math.round(lerpN(84, 98, sp.g)), gapMax: Math.round(lerpN(110, 124, sp.g)),
          yMin: 165, yMax: 540, tier: tier, attempts: 130
        });
      }
      var p = secPlace(world, cur, spec);
      if (!p) {
        spec.dy = -Math.round(dy * 0.5);
        spec.gapMin = Math.round(spec.gapMin - 8);
        spec.gapMax = Math.round(spec.gapMax + 18);
        spec.attempts = 120;
        p = secPlace(world, cur, spec);
      }
      if (!p) p = secFallback(world, cur, tier, ledge ? 70 : 44, 'zigzagStep', ledge ? 'plank' : 'micro', 165, 540);
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.zigzagClimb + ' 휴식');
  }

  /* 24) 롤러 가속 → 반마리 발판 — 컨베이어 롤러 위에서 밀려가며 타이밍 점프 → 초소형 발판 연속 */
  function buildRollerMicroLaunch(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, cur = prev;
    var roller = secPlace(world, cur, {
      kind: 'stone', style: 'roller', w: randInt(g, 136, 166), h: 26, conveyor: 1,
      gapMin: 64, gapMax: 88, upMax: 14, dropMax: 18,
      yMin: 250, yMax: 535, tier: tier, role: 'rollerLaunch', bananas: 'none', arc: false, attempts: 90
    });
    if (!roller) roller = secFallback(world, cur, tier, 148, 'rollerLaunch', 'plank');
    if (!roller) return sectionRest(world, cur, tier, SECTION_NAME.rollerMicroLaunch + ' 휴식');
    cur = roller;
    var nM = 2 + (tier >= 8 ? 1 : 0);
    for (var i = 0; i < nM; i++) {
      var dy = (i === 0) ? randInt(g, -10, 10) : randInt(g, -22, 18);
      var spec = secMicroSpec(g, null, 'rollerMicro', {
        dy: dy, gapMin: Math.round(lerpN(92, 104, sp.g)), gapMax: Math.round(lerpN(120, 132, sp.g)),
        yMin: 220, yMax: 542, tier: tier, attempts: 130
      });
      var p = secPlace(world, cur, spec);
      if (!p) { spec.dy = 0; spec.gapMin = 76; spec.gapMax = 112; spec.attempts = 120; p = secPlace(world, cur, spec); }
      if (!p) p = secFallback(world, cur, tier, 44, 'rollerMicro', 'micro', 220, 542);
      if (!p) break;
      cur = p;
      /* v38: 높은 단계(Lv.8+)에선 롤러를 한 번 더 놓아 리듬을 바꾼다 */
      if (i === 0 && tier >= 8) {
        var r2 = secPlace(world, cur, {
          kind: 'stone', style: 'roller', w: randInt(g, 120, 144), h: 26, conveyor: 1,
          gapMin: 70, gapMax: 96, upMax: 12, dropMax: 14,
          yMin: 230, yMax: 530, tier: tier, role: 'rollerLaunch2', bananas: 'none', arc: false, attempts: 90
        });
        if (r2) cur = r2;
      }
    }
    return sectionRest(world, cur, tier, SECTION_NAME.rollerMicroLaunch + ' 휴식');
  }

  /* 25) 엇박자 상·하 무빙 미니 스텝 — 세로로만 오르내리는 좁은 리프트를 엇박자로 건넌다 */
  function buildElevatorSteps(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, cur = prev;
    var n = 3 + (tier >= 8 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var amp = randInt(g, 56, 80);
      var period = Math.round((sp.smallPeriod + 0.25 + (i % 2) * 0.55 + g.rng() * 0.25) * 100) / 100;
      var w = randInt(g, 60, 76);
      var up = (i % 2 === 0);
      var spec = {
        kind: 'lift', style: 'blue', w: w, h: 26,
        move: { dx: 0, dy: -amp, period: period, phase: Math.round((i * 0.9 + g.rng() * 0.5) * 100) / 100 },
        dy: up ? -randInt(g, 8, 26) : randInt(g, 8, 22),
        gapMin: Math.round(lerpN(104, 118, sp.g)), gapMax: Math.round(lerpN(134, 150, sp.g)),
        yMin: 232, yMax: 520, tier: tier, role: 'elevStep', bananas: 'none', arc: false, attempts: 140,
        verifyTop: true
      };
      var p = secPlace(world, cur, spec);
      if (!p) {
        spec.move.dy = -Math.round(amp * 0.65);
        spec.dy = 0;
        spec.gapMin = 96; spec.gapMax = 146; spec.attempts = 140;
        p = secPlace(world, cur, spec);
      }
      if (!p) p = secFallback(world, cur, tier, 76, 'elevStep', 'small', 232, 520);
      if (!p) break;
      cur = p;
    }
    return sectionRest(world, cur, tier, SECTION_NAME.elevatorSteps + ' 휴식');
  }

  /* 26) 하늘 낙하 샤프트 — 초소형 하늘 펙을 타고 꼭대기까지 솟았다가 좁은 쿠션 착지판으로 대낙하 */
  function buildSkyDropShaft(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, cur = prev;
    var nP = 3 + (tier >= 8 ? 1 : 0);
    for (var i = 0; i < nP; i++) {
      var mag = Math.round(lerpN(58, 82, sp.g) + randRange(g, 0, 10));
      var spec = secMicroSpec(g, null, 'skyPeg', {
        dy: -mag, gapMin: Math.round(lerpN(84, 96, sp.g)), gapMax: Math.round(lerpN(108, 122, sp.g)),
        yMin: 158, yMax: 520, tier: tier, attempts: 130
      });
      var p = secPlace(world, cur, spec);
      if (!p) { spec.dy = -Math.round(mag * 0.6); spec.gapMin = 76; spec.gapMax = 116; spec.attempts = 120; p = secPlace(world, cur, spec); }
      if (!p) p = secFallback(world, cur, tier, 44, 'skyPeg', 'micro', 158, 520);
      if (!p) break;
      cur = p;
    }
    /* 꼭대기에서 좁은 쿠션 착지판으로 대낙하 — 낙하 거리 최대 198px(실제 물리 도달 한계) */
    var drop = Math.min(randInt(g, 150, 198), Math.max(120, 542 - cur.baseY));
    var catchSpec = {
      kind: 'stone', style: 'cushion', w: randInt(g, 86, 108), h: 26, dy: drop,
      gapMin: 84, gapMax: Math.round(lerpN(100, 114, sp.g)),
      yMin: 320, yMax: 544, tier: tier, role: 'shaftCatch', bananas: 'sparse', arc: false, attempts: 160
    };
    var cp = secPlace(world, cur, catchSpec);
    if (!cp) { catchSpec.dy = Math.min(140, drop); catchSpec.gapMin = 76; catchSpec.gapMax = 108; catchSpec.attempts = 160; cp = secPlace(world, cur, catchSpec); }
    if (!cp) cp = secFallback(world, cur, tier, 96, 'shaftCatch', 'plank', 320, 544);
    if (!cp) return sectionRest(world, cur, tier, SECTION_NAME.skyDropShaft + ' 휴식');
    return sectionRest(world, cp, tier, SECTION_NAME.skyDropShaft + ' 휴식');
  }

  /* 27) 위험물 위 정밀 징검다리 — 용암/물·불덩이 간헐천 바로 위를 초소형 발판으로 건넌다 */
  function buildHazardMicroChain(world, prev, tier) {
    var sp = sectionParams(tier), g = world.level.gen, lv = world.level;
    var startIdx = lv.platforms.length, cur = prev;
    var xHere = rightExtent(prev);
    var biome = zoneThemeNameAtX(xHere, world.startX == null ? CFG.START_X : world.startX, world.scoreMult || 1);
    var kind = (biome === 'volcano') ? 'lava' : (biome === 'snowglacier' ? 'water' : secPickPoolKind(g));
    var n = 4 + (tier >= 8 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var dy = (i === 0) ? randInt(g, -8, 10) : randInt(g, -18, 16);
      var spec = secMicroSpec(g, null, 'hazardMicro', {
        dy: dy, gapMin: Math.round(lerpN(86, 96, sp.g)), gapMax: Math.round(lerpN(108, 118, sp.g)),
        yMin: 250, yMax: 530, tier: tier, bananas: 'sparse', arc: true, attempts: 130
      });
      var p = secPlace(world, cur, spec);
      if (!p) { spec.dy = 0; spec.gapMin = 76; spec.gapMax = 112; spec.attempts = 120; p = secPlace(world, cur, spec); }
      if (!p) p = secFallback(world, cur, tier, 44, 'hazardMicro', 'micro', 250, 530);
      if (!p) break;
      cur = p;
    }
    var okRest = sectionRest(world, cur, tier, SECTION_NAME.hazardMicroChain + ' 휴식');
    if (okRest && g.lastRest) {
      var pool = secAddFloorPool(world, prev, g.lastRest, startIdx, kind);
      if (pool) {
        if (kind === 'lava') {
          var gaps = secGaps(prev, lv.platforms.slice(startIdx), 90);
          var want = 1 + (tier >= 8 ? 1 : 0);
          var placed = 0, lastGi = -99;
          for (var gi = 0; gi < gaps.length && placed < want; gi++) {
            var gp = gaps[gi];
            if (gp.w < 96 || gi - lastGi < 2) continue;
            if (g.rng() < 0.2) continue;
            if (addGeyser(world, gp.x, pool.y, { rng: g.rng })) { placed++; lastGi = gi; }
          }
        } else {
          addSwimmersForPool(world, pool, pool.w > 760 ? 2 : 1, { rng: g.rng, tier: tier });
        }
      }
    }
    return okRest;
  }

  /* v26: 밤 묘지·고난도 구간의 일반 단락에도 틈 위 공중 부유 방해물을 가끔(1마리) 추가한다 */
  function maybeAddAmbientFloaters(world, prev, type, tier) {
    if (!world || !world.level || !world.level.gen) return 0;
    /* v27: 뗏목·2층 판자·좁은 기둥·하늘 뗏목 콤보 단락에도 넣지 않는다(여유 있는 배치) */
    if (type === 'ghostGap' || type === 'swimmerCrossing' || type === 'waterPool' || type === 'lavaCrossing' || type === 'fireGeyser' || type === 'gauntlet' || type === 'raftCrossing' || type === 'doubleDeckPlanks' || type === 'thinPillarRun' || type === 'skyRaftCombo') return 0;
    if (isMicroSection(type)) return 0;   // v38: 후반 시그니처 구도 5종은 전용 위험물 배치만 쓴다
    var g = world.level.gen, lv = world.level;
    if (!g.lastRest) return 0;
    var x = g.lastRest.baseX;
    var biome = zoneThemeNameAtX(x, world.startX == null ? CFG.START_X : world.startX, world.scoreMult || 1);
    var graveyard = (biome === 'graveyard');
    if (!graveyard && (tier || 1) < 4) return 0;
    if (g.rng() > (graveyard ? 0.85 : 0.4)) return 0;
    var plats = [];
    for (var i = 0; i < lv.platforms.length; i++) {
      var p = lv.platforms[i];
      if (p !== g.lastRest && p.id > (prev ? prev.id : -1)) plats.push(p);
    }
    var gaps = secGaps(prev, plats, 90);
    if (!gaps.length) return 0;
    var best = null;
    for (var gi = 0; gi < gaps.length; gi++) if ((!best || gaps[gi].w > best.w) && gaps[gi].w >= CFG.FLOATER_MIN_GAP_W) best = gaps[gi];
    if (!best) return 0;
    var cy = Math.round(Math.min(best.a.baseY, best.b.baseY) - randInt(g, CFG.FLOATER_CLEAR_MIN, CFG.FLOATER_CLEAR_MIN + 16));
    return addFloater(world, best.x, cy, { rng: g.rng, gap: { x0: best.a.baseX + best.a.w, x1: best.b.baseX } }) ? 1 : 0;
  }

  /* 단락 하나를 통째로 만든다 — v23: 표지판 없이 발판·위험 지형 배치 자체가 전조이고, 끝 휴식(체크포인트) 발판에서 닫는다 */
  function buildSection(world, prev, type, tier) {
    var g = world.level.gen;
    g.curSection = type;
    var ok;
    if (type === 'mushroom') ok = buildMushroom(world, prev, tier);
    else if (type === 'smallMoving') ok = buildSmallMoving(world, prev, tier);
    else if (type === 'crumble') ok = buildCrumble(world, prev, tier);
    else if (type === 'mushMoving') ok = buildMushMoving(world, prev, tier);
    else if (type === 'crumbleMush') ok = buildCrumbleMush(world, prev, tier);
    else if (type === 'stairs') ok = buildStairs(world, prev, tier);
    else if (type === 'waterPool') ok = buildWaterPool(world, prev, tier);
    else if (type === 'lavaCrossing') ok = buildLavaCrossing(world, prev, tier);
    else if (type === 'fireGeyser') ok = buildFireGeyser(world, prev, tier);
    else if (type === 'rockAmbush') ok = buildRockAmbush(world, prev, tier);
    else if (type === 'pillarRun') ok = buildPillarRun(world, prev, tier);
    else if (type === 'mixedHazard') ok = buildMixedHazard(world, prev, tier);
    else if (type === 'patrolPillars') ok = buildPatrolPillars(world, prev, tier);
    else if (type === 'swimmerCrossing') ok = buildSwimmerCrossing(world, prev, tier);
    else if (type === 'ghostGap') ok = buildGhostGap(world, prev, tier);
    else if (type === 'skyTower') ok = buildSkyTower(world, prev, tier);
    else if (type === 'gauntlet') ok = buildGauntlet(world, prev, tier);
    else if (type === 'raftCrossing') ok = buildRaftCrossing(world, prev, tier);
    else if (type === 'doubleDeckPlanks') ok = buildDoubleDeckPlanks(world, prev, tier);
    else if (type === 'thinPillarRun') ok = buildThinPillarRun(world, prev, tier);
    else if (type === 'skyRaftCombo') ok = buildSkyRaftCombo(world, prev, tier);
    else if (type === 'zigzagClimb') ok = buildZigzagClimb(world, prev, tier);
    else if (type === 'rollerMicroLaunch') ok = buildRollerMicroLaunch(world, prev, tier);
    else if (type === 'elevatorSteps') ok = buildElevatorSteps(world, prev, tier);
    else if (type === 'skyDropShaft') ok = buildSkyDropShaft(world, prev, tier);
    else if (type === 'hazardMicroChain') ok = buildHazardMicroChain(world, prev, tier);
    else ok = buildWarmup(world, prev, tier);
    if (ok) maybeAddAmbientFloaters(world, prev, type, tier);
    sanitizeFloaters(world.level);   // v28: 단락 생성 뒤 버섯 바운스 궤적과 겹치는 도깨비불 제거(무한 구간)
    return ok;
  }

  /* 무한 생성 1스텝: 다음 단락 하나를 통째로 붙인다 (호스트·게스트가 같은 순서로 결정론적 생성) */
  function genFeature(world) {
    var lv = world.level, g = lv.gen;
    var prev = platById(lv, g.prevId);
    if (!prev) return false;
    if (g.secIdx == null) g.secIdx = 0;
    var xHere = rightExtent(prev);
    var tier = tierForScore(scoreForX(xHere + 12, world.startX, world.scoreMult));
    var biome = zoneThemeNameAtX(xHere + 12, world.startX == null ? CFG.START_X : world.startX, world.scoreMult || 1);
    var type = pickSectionType(g, tier, g.prevSec || null, biome);
    var ok = buildSection(world, prev, type, tier);
    if (!ok) {
      // 극단적 폴백 — 안전한 넓은 흙 발판 + 체크포인트로 단락을 닫는다
      var fb = secFallback(world, prev, tier, 200, 'secFallback');
      if (!fb) return false;
      secAddCheckpoint(lv, g, fb, '휴식');
    }
    g.prevSec = type;
    g.secIdx = (g.secIdx || 0) + 1;
    g.secCount = (g.secCount || 0) + 1;
    if (!g.recent) g.recent = [];
    g.recent.push(type); if (g.recent.length > 4) g.recent.shift();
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
    // v23: 지나온 위험 지형(웅덩이·간헐천·낙석)도 같은 경계 뒤로 정리
    if (lv.pools && lv.pools.length) {
      var pout = [];
      for (var pi3 = 0; pi3 < lv.pools.length; pi3++) if (lv.pools[pi3].x + lv.pools[pi3].w >= cutoff) pout.push(lv.pools[pi3]);
      if (pout.length !== lv.pools.length) lv.pools = pout;
    }
    if (lv.geysers && lv.geysers.length) {
      var gout = [];
      for (var gi3 = 0; gi3 < lv.geysers.length; gi3++) if (lv.geysers[gi3].x >= cutoff) gout.push(lv.geysers[gi3]);
      if (gout.length !== lv.geysers.length) lv.geysers = gout;
    }
    if (lv.rocks && lv.rocks.length) {
      var rout = [];
      for (var ri3 = 0; ri3 < lv.rocks.length; ri3++) if (lv.rocks[ri3].x >= cutoff - 120) rout.push(lv.rocks[ri3]);
      if (rout.length !== lv.rocks.length) lv.rocks = rout;
    }
    // v26: 지나온 움직이는 방해물(지상 패트롤·물속 헤엄·공중 부유)도 같은 경계 뒤로 정리
    if (lv.patrols && lv.patrols.length) {
      var paout = [];
      for (var pai = 0; pai < lv.patrols.length; pai++) if (lv.patrols[pai].x1 >= cutoff - 120) paout.push(lv.patrols[pai]);
      if (paout.length !== lv.patrols.length) lv.patrols = paout;
    }
    if (lv.swimmers && lv.swimmers.length) {
      var swout = [];
      for (var swi = 0; swi < lv.swimmers.length; swi++) if (lv.swimmers[swi].x1 >= cutoff - 120) swout.push(lv.swimmers[swi]);
      if (swout.length !== lv.swimmers.length) lv.swimmers = swout;
    }
    if (lv.floaters && lv.floaters.length) {
      var flout = [];
      for (var fli = 0; fli < lv.floaters.length; fli++) if (lv.floaters[fli].x >= cutoff - 160) flout.push(lv.floaters[fli]);
      if (flout.length !== lv.floaters.length) lv.floaters = flout;
    }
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
    platforms: [],
    checkpoints: [],
    goal: null,      // v17: 무한 스테이지 — 골인 지점 없음 (이후 구간은 절차 생성으로 끝없이 이어진다)
    bananasRaw: []
  }
  ];

  /* v22: 손제작 초반부(0~25,200px)도 무한 구간과 같은 시드 기반 '섹션 믹스' 생성기로 만든다.
   *  - 고정 시드('mj-v22-prefix-20261220')로 모듈 로드 시 한 번만 만들어 모든 월드·클라이언트가 같은 맵을 공유한다.
   *  - 시작 발판(출발 체크포인트) → 7종 단락이 시드 난수로 뒤섞여 반복 없이(연속 동일 금지) → 정상 광장(체크포인트)까지.
   *  - 무한 구간은 이 정상 광장 오른쪽부터 이어서 각 월드 시드로 다시 섞인 믹스를 계속한다. */
  /* v31: 초반부 바이옴별 대표 방해물 단락을 한 번씩 거치도록 유도한다(새 순서: 정글 → 화산 → 빙하 → 단풍 → 벚꽃봉).
   *  정글=물속 헤엄·수면 뗏목 · 화산=용암·불덩이·낙석 · 빙하=하늘 뗏목·헤엄·낙석 · 단풍=2층 판자·순찰·낙석 · 벚꽃봉=좁은 기둥·하늘 탑 */
  function prefixSteer(g, xHere, prevType) {
    if (!g.steer) g.steer = {};
    var biome = zoneThemeNameAtX(xHere, CFG.START_X, 1);
    var plans = {
      jungle:      [{ key: 'jungleRaft',  type: 'raftCrossing',     lo: 300, hi: 2200 },   // 첫 단락부터 수면 뗏목 체험
                    { key: 'jungleSwim',  type: 'swimmerCrossing',  lo: 1200, hi: 3000 },
                    { key: 'junglePool',  type: 'waterPool',        lo: 3400, hi: 4900 }],
      volcano:     [{ key: 'volFire',     type: 'fireGeyser',       lo: 5200, hi: 7200 },   // 노을 화산: 불덩이 간헐천
                    { key: 'volLava',     type: 'lavaCrossing',     lo: 6200, hi: 9200 },   // 용암 건너기
                    { key: 'volRock',     type: 'rockAmbush',       lo: 7600, hi: 9600 }],
      snowglacier: [{ key: 'snowSkyRaft', type: 'skyRaftCombo',     lo: 10200, hi: 11900 }, // 빙하 협곡: 하늘 발판→뗏목 콤보
                    { key: 'snowSwim',    type: 'swimmerCrossing',  lo: 10200, hi: 12600 },
                    { key: 'snowRock',    type: 'rockAmbush',       lo: 13000, hi: 14800 }],
      maple:       [{ key: 'mapleDeck',   type: 'doubleDeckPlanks', lo: 15200, hi: 16900 }, // 단풍 계곡: 2층 판자 다리
                    { key: 'maplePatrol', type: 'patrolPillars',    lo: 15200, hi: 17000 },
                    { key: 'mapleRock',   type: 'rockAmbush',       lo: 17400, hi: 19600 }],
      pinkpeaks:   [{ key: 'pinkThin',    type: 'thinPillarRun',    lo: 20200, hi: 22500 }, // 구름 벚꽃봉: 좁은 기둥→웅덩이
                    { key: 'pinkTower',   type: 'skyTower',         lo: 20600, hi: 24200 }]
    };
    var slots = plans[biome];
    if (!slots) return null;
    for (var i = 0; i < slots.length; i++) {
      var pl = slots[i];
      if (g.steer[pl.key]) continue;
      if (xHere > pl.hi) { g.steer[pl.key] = true; continue; }   // 기회가 지남
      if (xHere < pl.lo) return null;                             // 아직 이르면 일반 믹스로 진행
      if (prevType === pl.type) return null;
      g.steer[pl.key] = true;
      return pl.type;
    }
    return null;
  }

  function buildPrefixTemplate(tpl) {
    var lv = {
      id: 1, name: tpl.name, theme: tpl.theme, infinite: true,
      deathY: tpl.deathY || CFG.DEATH_Y, zones: tpl.zones,
      platforms: [], platMap: {}, checkpoints: [], goal: null,
      pools: [], geysers: [], rocks: [], patrols: [], swimmers: [], floaters: [],
      nextPoolId: 0, nextGeyserId: 0, nextRockId: 0, nextPatrolId: 0, nextSwimmerId: 0, nextFloaterId: 0,
      width: tpl.width || CFG.PREFIX_WIDTH, nextPlatId: 0, nextBananaId: 0, gen: null
    };
    var g = {
      seed: normSeed('mj-v23-prefix-20261222-30'), rng: mulberry32(normSeed('mj-v23-prefix-20261222-30')),
      prevId: 0, nextX: 0, frontierX: 0, steps: 0, lastCpX: 0, nextCpX: 0, secIdx: 0, secCount: 0, prevSec: null, steer: {}, recent: []
    };
    lv.gen = g;
    var world = { level: lv, bananas: [], bananaMap: {}, startX: CFG.START_X, scoreMult: 1, tier: 1 };
    var start = addGenPlatform(world, { x: 0, y: 540, w: 480, h: 420, kind: 'ground', style: null, type: null, tier: 1, role: 'start' });
    g.prevId = start.id; g.nextX = start.w; g.frontierX = start.w;
    secAddCheckpoint(lv, g, start, '출발');
    var guard = 0;
    while (rightExtent(platById(lv, g.prevId)) < 24000 && guard++ < 60) {
      var prev = platById(lv, g.prevId);
      var xHere = rightExtent(prev);
      var biome = zoneThemeNameAtX(xHere, CFG.START_X, 1);
      var steerType = prefixSteer(g, xHere, g.prevSec || null);
      var type = steerType || pickSectionType(g, 1, g.prevSec || null, biome);
      var ok = buildSection(world, prev, type, 1);
      if (!ok) {
        var fb = secFallback(world, prev, 1, 200, 'secFallback');
        if (!fb) break;
        secAddCheckpoint(lv, g, fb, '휴식');
      }
      g.prevSec = type;
      g.secIdx = (g.secIdx || 0) + 1;
      g.secCount += 1;
      g.recent.push(type); if (g.recent.length > 4) g.recent.shift();
    }
    // 정상 광장 — 넓은 휴식 발판(체크포인트)으로 손제작 구간을 닫고 무한 구간이 이어질 자리를 만든다
    var last = platById(lv, g.prevId);
    var remain = Math.max(360, Math.min(920, (tpl.width || CFG.PREFIX_WIDTH) - (rightExtent(last) + 110)));
    var plaza = secPlace(world, last, {
      kind: 'ground', w: remain, gapMin: 96, gapMax: 132, upMax: 26, dropMax: 34,
      yMin: 200, yMax: 520, tier: 1, role: 'plaza', arc: true
    });
    if (!plaza) plaza = secFallback(world, last, 1, remain, 'plaza');
    if (plaza) {
      secAddCheckpoint(lv, g, plaza, '정상 광장');
    }
    if (lv.width < (tpl.width || CFG.PREFIX_WIDTH)) lv.width = tpl.width || CFG.PREFIX_WIDTH;
    sanitizeFloaters(lv);   // v28: 버섯 바운스 궤적과 겹치는 도깨비불 후처리 제거(초반부)
    dedupeBananas(world);   // v31: 바나나 겹침 최종 안전 패스(34px 미만 쌍 정리)
    tpl.platforms = lv.platforms;
    tpl.platMap = lv.platMap;
    tpl.checkpoints = lv.checkpoints;
    tpl.pools = lv.pools;
    tpl.geysers = lv.geysers;
    tpl.rocks = lv.rocks;
    tpl.patrols = lv.patrols;      // v26: 지상 패트롤
    tpl.swimmers = lv.swimmers;    // v26: 물속 헤엄 방해물
    tpl.floaters = lv.floaters;    // v26: 공중 부유 방해물
    tpl.bananasRaw = world.bananas.map(function (b) { return [b.x, b.y]; });
    tpl.bananasSrc = world.bananas.map(function (b) { return b.src || ''; });
    tpl.secIdx = g.secIdx;          // 무한 구간이 이어받을 단락 카운터
    tpl.lastSection = g.prevSec;    // 무한 구간이 이어받을 직전 섹션 (연속 동일 금지용)
    tpl.secCount = g.secCount;
    tpl.prefixPlatforms = lv.platforms.length;
    tpl.prefixCheckpoints = lv.checkpoints.length;
    tpl.prefixBananas = world.bananas.length;
    return lv;
  }
  STAGES.forEach(buildPrefixTemplate);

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
    st.bananas = st.bananasRaw.map(function (b, i) { return { id: i, x: b[0], y: b[1], taken: false, src: (st.bananasSrc && st.bananasSrc[i]) || null }; });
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
  /* =====================================================================
   *  v37: 테스트 시작 점수 모드 (?start=10000 · ?start=13000 …) — 랭킹·최고기록을 건드리지 않는 체험용
   *   · startScore > 0 이면 그 점수의 난이도 구간(tierForScore)과 바이옴(zoneThemeNameAtX)에서
   *     레벨 생성을 시작한다 — 일반 게임의 실제 단락 생성기(genFeature)와 구간 파라미터를 그대로 쓴다.
   *   · 초반부 프리픽스를 비우고, 안전한 평지 시작 발판(고정 흙 · 위험물 없음)을 첫 발판으로 삼는다.
   *   · 시작 발판 위 앞선 원숭이의 x 가 목표 점수 위치(targetX)와 정확히 일치해 HUD 점수 = startScore.
   *   · startScore 가 0/없음이면 이 함수들을 부르지 않는다 → v36과 100% 동일.
   * ===================================================================== */
  function normStartScore(v) {
    if (v == null || v === '') return 0;
    if (typeof v === 'string' && !/^\s*\d+\s*$/.test(v)) return 0;   // 음수·NaN·문자열 쓰레기는 무시
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return 0;
    n = Math.floor(n);
    if (n > CFG.TEST_START_MAX) n = CFG.TEST_START_MAX;           // 안전 상한 500,000
    return n;
  }

  function buildTestStart(world, startScore) {
    startScore = normStartScore(startScore);
    if (!world || !(startScore > 0)) return false;
    var lv = world.level, g = lv && lv.gen;
    if (!lv || !g) return false;
    var mult = (typeof world.scoreMult === 'number' && world.scoreMult > 0 && isFinite(world.scoreMult)) ? world.scoreMult : 1;
    var targetX = Math.round(xForScore(startScore, CFG.START_X, mult));   // 이 x 에서 scoreForX === startScore
    var tier = tierForScore(startScore);
    /* 초반부 프리픽스(0~25,200px)와 그 위험물·바나나를 모두 비우고 테스트 시작 지점을 새 출발점으로 삼는다 */
    lv.platforms = []; lv.platMap = {}; lv.checkpoints = [];
    lv.pools = []; lv.geysers = []; lv.rocks = []; lv.patrols = []; lv.swimmers = []; lv.floaters = [];
    lv.goal = null; lv.width = 0;
    world.bananas = []; world.bananaMap = {}; world.bananaSet = new Set();
    world.bananasCollected = 0; world.bonusScore = 0; world.goldenCollected = 0; world.feverUntil = 0;
    /* 생성기 상태: 시드 난수 스트림은 초반부 프리픽스와 무관하게 그대로(무한 구간 스트림) 이어 쓴다 */
    g.prevId = -1; g.nextX = 0; g.frontierX = 0; g.steps = 0;
    g.prevSec = (STAGES[0] && STAGES[0].lastSection) || g.prevSec || null;
    g.steer = {}; g.recent = []; g.lastRest = null;
    /* 안전한 평평한 시작 발판 — 고정된 넓은 흙 기둥(움직임·크럼블·버섯 아님) · 주변에 위험물 0 */
    var startY = 430, startW = 420;
    var probe = addGenPlatform(world, { x: Math.round(targetX + 200), y: startY, w: startW, h: 420, kind: 'ground', style: null, type: null, tier: tier, role: 'testStart' });
    /* 앞선 원숭이(P1 오른쪽) 스폰 x 가 targetX + 8 이 되도록 발판 x 를 맞춘다 → 점수 = startScore */
    var spProbe = spawnsOnPlat(probe);
    var leadOff = spProbe[1].x - probe.x;
    var px = Math.round(targetX + 8 - leadOff);
    probe.x = px; probe.baseX = px; probe.prevX = px;
    var pright = rightExtent(probe);
    lv.width = pright;
    lv.startSafeR = px + probe.w + 60;   // v38: 테스트 시작 안전 구역(이 앞에는 웅덩이·위험물 생성 금지)
    g.prevId = probe.id; g.nextX = probe.x + probe.w; g.frontierX = pright; g.steps = 1; g.lastRest = probe;
    secAddCheckpoint(lv, g, probe, '테스트 시작');
    world.checkpoint = lv.checkpoints.length - 1;
    /* 시작 발판 언저리에 위험물이 남지 않도록 한 번 더 보장(위에서 초기화했으므로 보통 빈 목록) */
    var zl = px - 140, zr = px + probe.w + 140;
    lv.pools = lv.pools.filter(function (o) { return o.x + o.w < zl || o.x > zr; });
    lv.geysers = lv.geysers.filter(function (o) { return o.x < zl || o.x > zr; });
    lv.rocks = lv.rocks.filter(function (o) { return o.x < zl || o.x > zr; });
    lv.patrols = lv.patrols.filter(function (o) { return o.x1 < zl || o.x0 > zr; });
    lv.swimmers = lv.swimmers.filter(function (o) { return o.x1 < zl || o.x0 > zr; });
    lv.floaters = lv.floaters.filter(function (o) { return o.x < zl || o.x > zr; });
    world.tier = tier; world.tierShown = tier;
    world.maxX = targetX;   // createWorld/resetRun 이 resetPositions 뒤 실제 스폰 x 로 다시 맞춘다
    return true;
  }

  function createMonkey(i, name, skinId, furId, gender) {
    return {
      idx: i, name: name || ('P' + (i + 1)),
      skinId: skinById(skinId).id,   // v18: 오리지널 캐릭터 스킨 id (기본 explorer) · v34: 스페셜 스킨 포함
      furId: normFurId(furId),       // v30: 선택 털 색 id ('auto' = 스킨 고유 기본색)
      gender: (gender === 'f' || gender === 'm') ? gender : (i === 1 ? 'f' : 'm'),   // v34: 스페셜 스킨 성별('m' 남 / 'f' 여)
      x: 0, y: 0, vx: 0, vy: 0,
      halfW: CFG.HALF_W, halfH: CFG.HALF_H,
      onGround: false, standingPlat: -1,
      facing: 1,
      hanging: false, hangTime: 0, hangCooldown: 0, wasHanging: false, rescuedAt: 0,
      jumpSeq: 0, airTime: 0, lastFallVy: 0,
      boost: 1, boostState: 'even', boostMultApplied: 1,
      kinematic: false, respawnInvuln: 0, jumpFromWater: false,
      /* v24: 물 웅덩이 수영 상태 */
      inWater: false, waterId: -1, waterY: 0, waterDepth: 0,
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
      /* v31: 황금 바나나 피버 · 보너스 점수 */
      feverUntil: 0,
      bonusScore: 0,
      goldenCollected: 0,
      /* v17: 무한 스테이지 · 거리 점수 · 구간 난이도 */
      seed: normSeed(opts.seed),
      startX: CFG.START_X,
      maxX: CFG.START_X,
      tier: 1, tierShown: 1,
      /* v19: 모드별 점수 배율(1인 1.0× · 2인 협동 1.25×) · 판(런) 일련번호(재시작 구분용) */
      scoreMult: scoreMultForMode(mode),
      /* v37: ?start=<점수> 테스트 시작 모드 — 0이면 일반 시작(v36과 100% 동일) */
      testStartScore: 0,
      runSerial: 0,
      slingGrace: 0,
      monkeys: [createMonkey(0, opts.name0, opts.skin0, opts.fur0, opts.g0), createMonkey(1, opts.name1, opts.skin1, opts.fur1, opts.g1)],
      events: [],
      ai: createAI(),
      rope: { dist: 0, stretchPx: 0, ratio: 0, pct: 0, taut: false, tautT: 0, tension: 0, hanging: false },
      respawnCooldown: 0,
      fellLatch: false,
      hazardLatch: false,
      respawnProtect: 0,
      fallY: CFG.FALL_Y,          // v24: 공중 추락 사망선(게임이 뷰포트 하단+여유로 갱신, 기본은 화면 하단 바깥)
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
    /* v37: 테스트 시작 점수(?start=) — 그 점수의 난이도 구간·바이옴에서 레벨 생성을 시작한다 */
    var startScore = normStartScore(opts.startScore);
    world.testStartScore = startScore;
    if (startScore > 0) buildTestStart(world, startScore);
    updatePlatforms(world);
    resetPositions(world, world.checkpoint);
    if (startScore > 0) {
      world.maxX = Math.max(world.monkeys[0].x, world.monkeys[1].x);
      world.tier = tierForScore(scoreForX(world.maxX, world.startX, world.scoreMult));
      world.tierShown = world.tier;
    }
    ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
    /* v37: 최종 좌표(2인 1.25× 포함) 바나나 간격 140px 최종 안전 패스 */
    dedupeBananas(world);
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
        m.inWater = false; m.waterId = -1; m.waterY = 0; m.waterDepth = 0;   // v24: 물 상태 초기화
        m.trapExitGrace = 0;   // v36: 물속 매달림 탈출 유예 초기화
      }
    }
    world.fellLatch = false;
    world.hazardLatch = false;   // v23: 위험 지형 피격 레치 초기화
    world.bothWaterTime = 0;     // v36: 둘 다 물 빠짐 타이머 초기화
    restoreAllHazards(world);    // v23: 낙석을 모두 원래 자리로 되돌린다(부활 직후 재피격 방지)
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
    world.feverUntil = 0;
    world.bonusScore = 0;
    world.goldenCollected = 0;
    world.ai = createAI();
    /* v17: 같은 시드로 무한 레벨을 처음부터 다시 만든다 (거리 점수 0 · Lv.1) */
    if (typeof opts.seed === 'number' && isFinite(opts.seed)) world.seed = normSeed(opts.seed);
    buildWorldLevel(world, world.seed);
    /* v37: 테스트 시작 모드(world.testStartScore > 0)면 다시 도전도 같은 시작 점수에서 */
    var startScore = normStartScore(world.testStartScore);
    if (startScore > 0) buildTestStart(world, startScore);
    world.events.push({ type: 'reset', stage: 1 });
    resetPositions(world, world.checkpoint);
    if (startScore > 0) {
      world.maxX = Math.max(world.monkeys[0].x, world.monkeys[1].x);
      world.tier = tierForScore(scoreForX(world.maxX, world.startX, world.scoreMult));
      world.tierShown = world.tier;
    }
    ensureGenerated(world, world.maxX + CFG.GEN_AHEAD);
    dedupeBananas(world);   // v37: 다시 도전 후에도 최종 좌표 바나나 간격 140px 보장
  }

  /* v15: 드레인 감소 속도(초당) — 플레이 경과 시간 t(초)에 따라 가속 (v21: 계수 0.005 → 5분 2.5배 · 10분 4.0배) */
  function drainRateAt(t) {
    t = Math.max(0, t || 0);
    return CFG.HP_BASE_DRAIN * (1 + CFG.HP_DRAIN_ACCEL * t);
  }
  /* v21: 바나나 1개 회복량 — 시간이 지날수록 회복량이 줄어드는 반비례 설계.
   *  heal(t) = HP_HEAL_START / (1 + HP_HEAL_DECAY * t), 하한 0.03·상한 0.12 (초반 12% → 5분 ~6.5% → 10분 ~4.5% → 18분~ 3%) */
  function bananaHealAmountAt(t) {
    t = Math.max(0, t || 0);
    var v = CFG.HP_HEAL_START / (1 + CFG.HP_HEAL_DECAY * t);
    return Math.max(CFG.HP_HEAL_MIN, Math.min(CFG.HP_HEAL_MAX, v));
  }
  /* v21: 바나나 1개 회복 — 시간 경과에 반비례해 줄어드는 회복량(하한 0.03·최대 3.0 하트 캡)
   *  v31: mult 를 주면 그 배수만큼 회복(황금 바나나 3배). 최대 하트에서 캡. */
  function bananaHeal(world, mult) {
    if (!world || world.gameOver) return 0;
    var elapsed = world.started ? Math.max(0, (world.time || 0) - (world.startAt || 0)) : 0;
    var m = (typeof mult === 'number' && mult > 0) ? mult : 1;
    var heal = bananaHealAmountAt(elapsed) * m;
    var before = world.hp == null ? CFG.MAX_HP : world.hp;
    if (before >= CFG.MAX_HP) { world.hp = CFG.MAX_HP; return 0; }
    world.hp = Math.min(CFG.MAX_HP, before + heal);
    return world.hp - before;
  }
  /* v31: 황금 바나나 피버 — 5초 지속 · +50 보너스 점수. world.time 결정적이라 2인도 같은 타이밍. */
  function goldenFeverActive(world) {
    return !!(world && world.feverUntil && world.time < world.feverUntil);
  }
  function goldenFeverLeft(world) {
    if (!world || !world.feverUntil) return 0;
    return Math.max(0, world.feverUntil - world.time);
  }
  function triggerGoldenFever(world) {
    if (!world) return 0;
    world.feverUntil = (world.time || 0) + CFG.FEVER_TIME;
    world.bonusScore = (world.bonusScore || 0) + CFG.GOLDEN_BONUS_SCORE;
    world.goldenCollected = (world.goldenCollected || 0) + 1;
    return CFG.GOLDEN_BONUS_SCORE;
  }

  /* v36: 둘 다 물에 빠졌을 때의 안전 리셋 — 하트 소모·falls 증가 없이 현재 체크포인트로 돌아간다. */
  function applyWaterReset(world) {
    if (!world || world.gameOver) return false;
    world.bothWaterTime = 0;
    world.epoch += 1;
    world.waterResets = (world.waterResets || 0) + 1;
    world.slingGrace = 0;
    world.fellLatch = false;
    restoreAllCrumbles(world);
    resetPositions(world, world.checkpoint);
    world.respawnCooldown = 0.6;
    world.respawnProtect = CFG.RESPAWN_PROTECT;
    world.events.push({ type: 'waterReset', hp: world.hp });
    return true;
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
    var waterResetEvt = false;
    if (snap.ep !== world.epoch) {
      epochChanged = true;
      world.epoch = snap.ep;
      if (typeof snap.wr === 'number' && snap.wr > (world.waterResets || 0)) waterResetEvt = true;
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
      } else if (waterResetEvt) {
        world.events.push({ type: 'waterReset' });   // v36: 둘 다 물 빠짐 안전 리셋(하트 소모 없음)
      } else {
        world.events.push({ type: 'authRespawn' });
      }
    }
    if (typeof snap.rs === 'number') world.runSerial = snap.rs;
    if (typeof snap.wr === 'number') world.waterResets = snap.wr;
    world.checkpoint = typeof snap.cp === 'number' ? snap.cp : world.checkpoint;
    world.rescues = snap.r;
    world.falls = snap.f;

    /* v17: 호스트와 같은 기준(현재 체크포인트 - KEEP_BEHIND)으로 뒤쪽 발판·바나나 정리 */
    pruneWorld(world);

    if (snap.b) {
      var set = new Set(snap.b);
      /* v37: 2인 온라인 고스트 바나나 방지 — 게스트가 방금 직접 주운 바나나(호스트 클레임 처리 전)가
       *  옛 스냅샷에 덮여 되살아나지 않도록, 같은 판(재시작 아님) 동안은 게스트의 수집 키를 합집합으로 유지한다. */
      var keepRun = !(world.mode === 'guest' && typeof snap.rs === 'number' && snap.rs !== prevRun) && !reseeded;
      if (world.mode === 'guest' && keepRun && world.bananaSet && world.bananaSet.size) {
        var kpx = world.stage + ':';
        world.bananaSet.forEach(function (k) { if (k.indexOf(kpx) === 0) set.add(k); });
      }
      world.bananaSet = set;
      for (var i = 0; i < world.bananas.length; i++) world.bananas[i].taken = set.has(world.stage + ':' + world.bananas[i].id);
      if (world.mode === 'guest') {
        var localN = 0, lpx = world.stage + ':';
        set.forEach(function (k) { if (k.indexOf(lpx) === 0) localN++; });
        world.bananasCollected = keepRun ? Math.max(typeof snap.bc === 'number' ? snap.bc : 0, localN) : (typeof snap.bc === 'number' ? snap.bc : world.bananasCollected);
      }
    }
    if (typeof snap.bc === 'number' && world.mode !== 'guest') world.bananasCollected = snap.bc;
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
    // v23: 낙석 상태 동기화 (호스트 권위) — 게스트는 스냅샷 rk 로 받은 상태를 그대로 따라간다
    if (snap.rk) {
      var gRocks = world.level.rocks || [];
      var ri, rj, rk, re;
      for (ri = 0; ri < gRocks.length; ri++) {
        if (gRocks[ri].st !== 'idle') { gRocks[ri].st = 'idle'; gRocks[ri].y = gRocks[ri].y0; gRocks[ri].vy = 0; }
      }
      for (rj = 0; rj < snap.rk.length; rj++) {
        re = snap.rk[rj];
        rk = null;
        for (ri = 0; ri < gRocks.length; ri++) if (gRocks[ri].id === re[0]) { rk = gRocks[ri]; break; }
        if (!rk) continue;
        var prevSt = rk.st;
        var nst = re[1] === 1 ? 'wobble' : (re[1] === 2 ? 'fall' : 'gone');
        rk.st = nst;
        rk.wobbleAt = re[2] || 0;
        if (typeof re[3] === 'number' && re[3] > 0) rk.wobbleDur = re[3];
        rk.fallAt = re[4] || 0;
        rk.recycleAt = re[5] || 0;
        if (typeof re[6] === 'number' && re[6] > 0) rk.respawnDelay = re[6];
        if (nst === 'wobble') rk.y = rk.y0;
        else if (nst === 'fall') { var ftg = Math.max(0, world.time - rk.fallAt); rk.y = rk.y0 + 0.5 * CFG.ROCK_GRAV * ftg * ftg; }
        else { rk.y = Math.min(rk.y0 + 320, rk.y); }
        if (prevSt === 'idle' && nst === 'wobble') world.events.push({ type: 'rockWobble', id: rk.id, x: rk.x, y: rk.y0 });
        else if (prevSt === 'wobble' && nst === 'fall') world.events.push({ type: 'rockFall', id: rk.id, x: rk.x, y: rk.y0 });
        else if (prevSt !== 'gone' && nst === 'gone') world.events.push({ type: 'rockShatter', id: rk.id, x: rk.x, y: rk.y, ground: rk.y + rk.h * 0.5 });
      }
    }
    // v18: 호스트 권위 스킨 동기화 — 상대 화면에도 상대가 고른 스킨이 보인다
    if (snap.sk && snap.sk.length === 2) {
      for (var ski = 0; ski < 2; ski++) {
        if (world.monkeys[ski].kinematic) world.monkeys[ski].skinId = skinById(snap.sk[ski]).id;
      }
    }
    // v30: 털 색 동기화 — 온라인 상대 화면에도 내 털 색이 보인다(미지·undefined 는 'auto' 폴백)
    if (snap.fur && snap.fur.length === 2) {
      for (var fki = 0; fki < 2; fki++) {
        if (world.monkeys[fki].kinematic) world.monkeys[fki].furId = normFurId(snap.fur[fki]);
      }
    }
    /* v34: 스페셜 스킨 성별 동기화('m'/'f' 외 값은 무시) */
    if (snap.gd && snap.gd.length === 2) {
      for (var gdi = 0; gdi < 2; gdi++) {
        if (world.monkeys[gdi].kinematic && (snap.gd[gdi] === 'm' || snap.gd[gdi] === 'f')) world.monkeys[gdi].gender = snap.gd[gdi];
      }
    }
    // v15: 호스트 권위 생명력·게임오버·감소 속도 동기화
    if (typeof snap.hp === 'number') world.hp = Math.max(0, Math.min(CFG.MAX_HP, snap.hp));
    // v31: 황금 바나나 보너스 점수·피버 동기화 (호스트 권위)
    if (typeof snap.bs === 'number') world.bonusScore = Math.max(0, snap.bs);
    if (typeof snap.gc === 'number') world.goldenCollected = snap.gc;
    if (typeof snap.fv === 'number') world.feverUntil = snap.fv > 0 ? (world.time || 0) + snap.fv : 0;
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
  /* v37: 사라지는 발판 유지(흔들→부서짐까지) 시간 — 초반(Lv.1~2)은 여유 있게, Lv.7~8 은 기존 빠른 속도
   *   · Lv.1 ×1.70(약 1.62초) → Lv.2 ×1.56(+56%) → Lv.6 ×1.11 → Lv.7 ×1.04 → Lv.8 ×1.0(0.95초)
   *   · 2인 온라인(host/guest/practice · 점수 1.25×)은 네트워크 지연을 고려해 1.3× 추가 완충 */
  function crumbleDelayFor(world) {
    var tier = Math.max(1, Math.floor((world && world.tier) || 1));
    var g = clampN((tier - 1) / 7, 0, 1);
    var slow = 1 + 0.70 * Math.pow(1 - g, 1.5);
    var coop = (world && (world.mode === 'host' || world.mode === 'guest' || world.mode === 'practice' || (world.scoreMult && world.scoreMult > 1))) ? 1.3 : 1;
    return CFG.CRUMBLE_DELAY * slow * coop;
  }
  function touchCrumble(world, p, m) {
    if (!p || p.type !== 'crumble' || !p.crumble) return;
    var c = p.crumble;
    if (c.s === 'gone') return;
    c.s = 'shake';
    c.breakAt = world.time + crumbleDelayFor(world);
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
   *  v24: 물 웅덩이(water) — 절대 사망하지 않는 수영 구역 + 공중 추락 사망선
   *   - 물에 빠지면 물보라(waterSplash)만 띄우고 부력·항력으로 수면 근처에 머문다(가상 바닥 WATER_MAX_DEPTH).
   *   - 물속에서도 점프(터치 차지/이륙) 가능 — 물 밖 발판으로 탈출하거나 매달린 파트너를 구출한다.
   *   - 용암(lava)·불덩이(fireball)·낙석(rock) 피격은 즉시 사망 유지.
   *   - 일반 공중 추락은 두 원숭이 모두(1인 모드도 두 캐릭터 모두) 화면 하단 바깥 추락선(fallY) 아래로
   *     머리끝까지 완전히 떨어졌을 때만 사망한다.
   * ------------------------------------------------------------------- */
  /* 공중 추락 사망선 — 월드 fallY(게임 쪽에서 매 프레임 뷰포트 하단+여유로 갱신) 또는 기본 CFG.FALL_Y */
  function fallLineY(world) {
    return (world && typeof world.fallY === 'number' && world.fallY > 0) ? world.fallY : CFG.FALL_Y;
  }
  /* 머리끝까지 추락선 아래로 완전히 떨어진 상태인지 */
  function isFullyBelowFall(world, m) {
    return !!m && (m.y - m.halfH) > fallLineY(world);
  }

  /* 원숭이 몸이 수면 아래로 들어간 물 웅덩이를 찾는다(용암은 절대 반환하지 않는다).
   *  v27: 뗏목(surfaceRaft) 위에 서 있으면 수면 아래로 치지 않는다 — 뗏목은 물 위에 떠 있는 안전 발판. */
  function waterPoolFor(world, m) {
    var lv = world && world.level;
    var pools = lv && lv.pools;
    if (!pools || !pools.length) return null;
    if (m.onGround && m.standingPlat >= 0) {
      var sup = platById(lv, m.standingPlat);
      if (isRaftPlat(sup)) return null;
    }
    var feet = m.y + m.halfH;
    for (var k = 0; k < pools.length; k++) {
      var p = pools[k];
      if (p.kind !== 'water') continue;
      if (m.x + m.halfW < p.x || m.x - m.halfW > p.x + p.w) continue;
      if (feet > p.y + 1.5) return p;
    }
    return null;
  }

  /* 물 상태 갱신 — 이동 뒤에 호출해 inWater/수심을 최신 위치로 맞추고, 웅덩이 가상 바닥을 넘지 않게 막는다.
   * 처음 들어오는 순간 waterSplash 이벤트(물보라)를 1회 발생시킨다. 절대 hazardKill(사망)을 부르지 않는다. */
  function refreshWater(world) {
    var monkeys = world.monkeys, ev = world.events;
    for (var i = 0; i < 2; i++) {
      var m = monkeys[i];
      if (!m) continue;
      var was = !!m.inWater;
      var pool = waterPoolFor(world, m);
      m.inWater = !!pool;
      m.waterId = pool ? pool.id : -1;
      m.waterY = pool ? pool.y : 0;
      if (pool) {
        var feet = m.y + m.halfH;
        var bed = pool.y + Math.min(CFG.WATER_MAX_DEPTH, Math.max(24, (pool.h || 400) - 14));
        if (!m.kinematic && feet > bed) {
          m.y = bed - m.halfH;
          if (m.vy > 0) m.vy = 0;
          feet = bed;
        }
        m.waterDepth = Math.max(0, feet - pool.y);
        if (!was && !m.kinematic) {
          ev.push({ type: 'waterSplash', idx: i, x: m.x, y: pool.y, vy: m.vy, depth: m.waterDepth });
          if (m.propelling) {
            m.propelling = false; m.lastHold = m.holdTime;
            kinkOnRelease(m);
            ev.push({ type: 'holdEnd', idx: i, hold: m.lastHold, x: m.x, y: m.y });
          }
        }
      } else {
        m.waterDepth = 0;
      }
    }
  }

  /* ---------------------------------------------------------------------
   *  v23: 위험 지형(hazard) 업데이트 — 웅덩이(용암) · 불덩이(간헐천) · 낙석
   *   - 피격 시 즉시 사망(하트 1개 차감 → 체크포인트 부활) — 기존 bothFell 파이프라인을 재사용한다.
   *   - v24: 물 웅덩이(water)는 사망 판정에서 제외한다(수영·부력·점프 탈출). 용암(lava)만 즉사 유지.
   *   - RESPAWN_PROTECT(0.8초) 동안에는 어떤 위험에도 피격되지 않는다.
   *   - 낙석 트리거 → 흔들림(0.65~0.85초) → 수직 낙하. 부서진 뒤 2.8~3.6초 후 원래 자리로 재생성.
   *   - 온라인: 낙석 트리거/전이는 호스트가 결정하고 스냅샷 rk 로 게스트에 동기화한다.
   *     불덩이는 world.time 만의 결정적 주기 함수라 양쪽이 자동으로 같은 위상이다.
   * ------------------------------------------------------------------- */
  function hazardKill(world, idx, cause, x, y) {
    if (!world || world.gameOver || world.hazardLatch) return false;
    if (world.respawnProtect > 0) return false;
    world.hazardLatch = true;
    world.events.push({ type: 'hazardHit', idx: idx, cause: cause || 'hazard', x: x, y: y });
    world.events.push({ type: 'bothFell', idx: idx, cause: cause || 'hazard' });
    return true;
  }

  /* 사라지는 발판 복구와 함께 모든 낙석을 원래 자리(idle)로 돌린다 — 부활·리셋 때 재피격 방지 */
  function restoreAllHazards(world) {
    var lv = world && world.level;
    if (!lv) return 0;
    var rocks = lv.rocks || [], n = 0;
    for (var i = 0; i < rocks.length; i++) {
      var r = rocks[i];
      if (r.st !== 'idle' || r.y !== r.y0) n++;
      r.st = 'idle'; r.y = r.y0; r.vy = 0; r.wobbleAt = 0; r.fallAt = 0; r.goneAt = 0; r.recycleAt = 0;
    }
    return n;
  }

  function updateHazards(world, dt) {
    var lv = world.level;
    if (!lv) return;
    var t = world.time;
    var dm = lv.deathY || CFG.DEATH_Y;
    var monkeys = world.monkeys, ev = world.events;
    var i, k, m;
    var protect = world.respawnProtect > 0 || !!world.hazardLatch;

    /* ── 1) 웅덩이: 용암(lava)만 표면 아래로 들어가면 즉시 사망 — v24: 물(water)은 절대 사망시키지 않는다 ── */
    var pools = lv.pools || [];
    if (pools.length && !protect) {
      for (i = 0; i < 2; i++) {
        m = monkeys[i];
        if (!m || m.kinematic) continue;
        var feet = m.y + m.halfH;
        for (k = 0; k < pools.length; k++) {
          var pool = pools[k];
          if (pool.kind !== 'lava') continue;   // v24: 물 웅덩이는 사망 판정 제외(수영·부력·탈출)
          if (m.x + m.halfW < pool.x || m.x - m.halfW > pool.x + pool.w) continue;
          if (feet >= pool.y + 2 && m.y < pool.y + 420) {
            /* v27: 용암 위 뗏목(surfaceRaft) 위에 서 있으면 절대 용암 피격을 내지 않는다 —
             *  뗏목 윗면은 표면보다 6px 위이고, 뗏목이 받쳐 주는 동안은 무피격(안전 표면 판정) */
            if (m.onGround && m.standingPlat >= 0 && isRaftPlat(platById(lv, m.standingPlat))) continue;
            if (raftSupportAt(lv, m)) continue;
            hazardKill(world, i, 'lava', m.x, pool.y);
            break;
          }
        }
        if (world.hazardLatch) break;
      }
    }

    /* ── 2) 불덩이(용암 간헐천) — world.time 결정적 주기 함수 ── */
    var geysers = lv.geysers || [];
    for (k = 0; k < geysers.length; k++) {
      var gy = geysers[k];
      var fs = fireballStateAt(gy, t);
      if (gy._ph !== fs.phase) {
        if (fs.phase === 'warn') ev.push({ type: 'fireWarn', id: gy.id, x: gy.x, y: gy.y });
        else if (fs.phase === 'fly') ev.push({ type: 'fireLaunch', id: gy.id, x: gy.x, y: gy.y });
        else if (fs.phase === 'idle' && gy._ph === 'fly') ev.push({ type: 'fireSplash', id: gy.id, x: gy.x, y: gy.y });
        gy._ph = fs.phase;
      }
      if (fs.phase === 'fly' && !(world.respawnProtect > 0 || world.hazardLatch)) {
        for (i = 0; i < 2; i++) {
          m = monkeys[i];
          if (!m || m.kinematic) continue;
          var cx = clampN(gy.x, m.x - m.halfW, m.x + m.halfW);
          var cy = clampN(fs.y, m.y - m.halfH, m.y + m.halfH);
          var fdx = gy.x - cx, fdy = fs.y - cy;
          if (fdx * fdx + fdy * fdy <= CFG.FIRE_RADIUS * CFG.FIRE_RADIUS) {
            hazardKill(world, i, 'fireball', gy.x, fs.y);
            break;
          }
        }
      }
    }

    /* ── 3) 낙석 — 트리거(호스트/솔로) → 흔들림 → 낙하 → 부서짐 → 재생성 ── */
    var rocks = lv.rocks || [];
    for (k = 0; k < rocks.length; k++) {
      var r = rocks[k];
      if (r.st === 'idle') {
        if (world.mode !== 'guest' && !(world.respawnProtect > 0 || world.hazardLatch)) {
          /* v28: 낙석은 활성 원숭이 '두 명 모두' 트리거 범위 안에 들어왔을 때부터 흔들린다.
           *  - 한 명만 돌 근처로 가면 흔들리지 않는다(기존 OR 트리거 제거).
           *  - 추라선 아래로 완전히 떨어진 원숭이나 미참여(inactive) 원숭이는 제외 — 남은 활성 원숭이 전원이 범위 안이면 발동.
           *  - 범위: 가로 |m.x - r.x| <= ROCK_TRIGGER_X + 세로 밴드(r.y0-20 .. r.y0+330) + 추라선 위. */
          var act = 0, allNear = true;
          for (i = 0; i < 2; i++) {
            m = monkeys[i];
            if (!m || m.inactive || isFullyBelowFall(world, m)) continue;
            act++;
            var rNear = Math.abs(m.x - r.x) <= CFG.ROCK_TRIGGER_X && m.y > r.y0 - 20 && m.y < r.y0 + 330 && m.y + m.halfH < dm;
            if (!rNear) { allNear = false; break; }
          }
          if (act > 0 && allNear) {
            r.st = 'wobble'; r.wobbleAt = t;
            ev.push({ type: 'rockWobble', id: r.id, x: r.x, y: r.y0 });
          }
        }
      } else if (r.st === 'wobble') {
        if (t >= r.wobbleAt + r.wobbleDur) {
          r.st = 'fall'; r.fallAt = t; r.y = r.y0; r.vy = 0;
          ev.push({ type: 'rockFall', id: r.id, x: r.x, y: r.y0 });
        }
      } else if (r.st === 'fall') {
        var prevY = r.y;
        var ft = Math.max(0, t - r.fallAt);
        r.y = r.y0 + 0.5 * CFG.ROCK_GRAV * ft * ft;
        r.vy = Math.min(CFG.ROCK_MAX_VY, CFG.ROCK_GRAV * ft);
        var rl = r.x - r.w * 0.5, rr = r.x + r.w * 0.5;
        var prevTop = prevY - r.h * 0.5, prevBot = prevY + r.h * 0.5;
        var newTop = r.y - r.h * 0.5, newBot = r.y + r.h * 0.5;
        /* 원숭이 피격(쓸기 판정) — 발판 부서짐보다 먼저 검사해 발판 위 원숭이도 맞게 한다 */
        if (!(world.respawnProtect > 0 || world.hazardLatch)) {
          for (i = 0; i < 2; i++) {
            m = monkeys[i];
            if (!m || m.kinematic) continue;
            if (rl < m.x + m.halfW && rr > m.x - m.halfW && newTop < m.y + m.halfH && newBot > m.y - m.halfH) {
              hazardKill(world, i, 'rock', r.x, r.y);
              break;
            }
          }
        }
        /* 바닥·발판·웅덩이 충돌 → 부서짐 */
        var hitY = null;
        for (i = 0; i < lv.platforms.length; i++) {
          var p = lv.platforms[i];
          if (crGone(p)) continue;
          if (rr < p.x + 2 || rl > p.x + p.w - 2) continue;
          if (prevBot <= p.y + 2 && newBot >= p.y) { if (hitY == null || p.y < hitY) hitY = p.y; }
        }
        for (i = 0; i < pools.length; i++) {
          var pl = pools[i];
          if (rr < pl.x || rl > pl.x + pl.w) continue;
          if (prevBot <= pl.y + 2 && newBot >= pl.y) { if (hitY == null || pl.y < hitY) hitY = pl.y; }
        }
        if (newBot >= dm + 80) { if (hitY == null || dm + 80 < hitY) hitY = dm + 80; }
        if (hitY != null) {
          r.st = 'gone'; r.goneAt = t; r.recycleAt = t + r.respawnDelay; r.y = hitY - r.h * 0.5;
          ev.push({ type: 'rockShatter', id: r.id, x: r.x, y: r.y, ground: hitY });
        }
      } else if (r.st === 'gone') {
        if (t >= r.recycleAt) {
          r.st = 'idle'; r.y = r.y0; r.vy = 0;
          ev.push({ type: 'rockRespawn', id: r.id, x: r.x, y: r.y0 });
        }
      }
    }

    /* ── 4) v26: 지상 패트롤(groundPatrol) — 넓은 기둥 위를 좌우로 순찰하는 가시 방해물 ── */
    var patrols = lv.patrols || [];
    for (k = 0; k < patrols.length; k++) {
      if (world.respawnProtect > 0 || world.hazardLatch) break;
      var pt = patrols[k];
      var pps = patrolPosAt(pt, t);
      var pr = pt.r || CFG.PATROL_R;
      var pcy = pt.y - pr;                       // 발판 윗면에 딱 닿는 본체 중심
      for (i = 0; i < 2; i++) {
        m = monkeys[i];
        if (!m || m.kinematic) continue;
        if (hazardCircleHit(m, pps.x, pcy, pr)) {
          hazardKill(world, i, 'patrol', pps.x, pcy);
          break;
        }
      }
    }

    /* ── 5) v26: 물속 헤엄 방해물(waterSwimmer) — 물은 무사망 유지, 이 방해물에 직접 닿을 때만 사망 ── */
    var swimmers = lv.swimmers || [];
    for (k = 0; k < swimmers.length; k++) {
      if (world.respawnProtect > 0 || world.hazardLatch) break;
      var sw = swimmers[k];
      var sps = swimmerPosAt(sw, t);
      var sr = sw.r || CFG.SWIMMER_R;
      for (i = 0; i < 2; i++) {
        m = monkeys[i];
        if (!m || m.kinematic) continue;
        if (hazardCircleHit(m, sps.x, sps.y, sr)) {
          hazardKill(world, i, 'swimmer', sps.x, sps.y);
          break;
        }
      }
    }

    /* ── 6) v26: 공중 부유 방해물(airFloater) — 밝은 본체 중심(반경 FLOATER_R) 기준 공정 판정 ── */
    var floaters = lv.floaters || [];
    for (k = 0; k < floaters.length; k++) {
      if (world.respawnProtect > 0 || world.hazardLatch) break;
      var fl = floaters[k];
      var fps = floaterPosAt(fl, t);
      var fr = fl.r || CFG.FLOATER_R;
      for (i = 0; i < 2; i++) {
        m = monkeys[i];
        if (!m || m.kinematic) continue;
        if (hazardCircleHit(m, fps.x, fps.y, fr)) {
          hazardKill(world, i, 'floater', fps.x, fps.y);
          break;
        }
      }
    }
  }

  /* 호스트 → 게스트 낙석 상태 스냅샷 (idle 은 생략, crumbleSnapshot 과 같은 형식) */
  function rockSnapshot(world) {
    var out = [], rocks = world && world.level && world.level.rocks;
    if (!rocks) return out;
    for (var i = 0; i < rocks.length; i++) {
      var r = rocks[i];
      if (r.st === 'idle') continue;
      out.push([r.id, r.st === 'wobble' ? 1 : (r.st === 'fall' ? 2 : 3),
        Math.round(r.wobbleAt * 1000) / 1000, Math.round(r.wobbleDur * 1000) / 1000,
        Math.round(r.fallAt * 1000) / 1000, Math.round(r.recycleAt * 1000) / 1000,
        Math.round(r.respawnDelay * 1000) / 1000]);
    }
    return out;
  }

  /* ---------------------------------------------------------------------
   *  턴 규칙
   * ------------------------------------------------------------------- */
  /* v36: 물에 빠진 원숭이는 스스로 점프할 수 없다(물속 매달림 = 구해줘) — 땅에 서 있고 매달리지 않은 원숭이만 점프 가능 */
  function isEligible(m) { return !!m && !!m.onGround && !m.inWater && !m.hanging && !m.propelling; }
  /* v36: 물속 매달림 상태(물에 빠져 구출을 기다리는 중) */
  function isWaterTrapped(m) { return !!(m && m.hanging && m.inWater); }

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

    // ── v30: 롤러(컨베이어) 뗏목 — 차례와 무관하게 그 위에 서 있는 모든 활성 원숭이를 화살표 방향으로 민다 ──
    //  · world.time·입력만의 결정적 처리 → 온라인 호스트·게스트 동일.
    //  · v28 은 '차례인 원숭이'만 밀었는데, 사용자 요청으로 턴과 무관하게 롤러 위의 P1·P2 모두가 벨트 방향으로 이동한다.
    //  · 반대 방향 걷기 입력(inputs[i].dir = ∓1)이 있으면 CONVEYOR_WALK_SPEED(150px/s)로 저항 — 차례인 원숭이(또는 해당 입력이 있는 쪽)만 입력이 들어온다.
    //    점프(JUMP_VX 460px/s)로 탈출할 수도 있다.
    //  · kinematic(온라인 원격 미러)은 건드리지 않는다 — 각 클라이언트가 자기 원숭이만 시뮬레이션한다.
    for (i = 0; i < 2; i++) {
      m = monkeys[i];
      if (m.kinematic) continue;
      if (!m.onGround || m.standingPlat < 0) continue;
      var cvp = platById(world.level, m.standingPlat);
      if (!cvp || !cvp.conveyor) continue;
      var cdirIn = 0;
      if (inputs[i] && typeof inputs[i].dir === 'number') cdirIn = inputs[i].dir > 0 ? 1 : (inputs[i].dir < 0 ? -1 : 0);
      m.x += (cvp.conveyor * CFG.CONVEYOR_SPEED + cdirIn * CFG.CONVEYOR_WALK_SPEED) * dt;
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
        /* v24: 물속 탈출 점프 중에는 벽 충돌로 0이 된 전진 속도를 유지 — 수면 위 발판 옆면에 붙어도 윗면을 넘으면 올라탈 수 있다 */
        if (m.jumpFromWater) {
          var wjvx = CFG.JUMP_VX * bm * CFG.WATER_JUMP_VX_MULT;
          if (m.vx < wjvx) m.vx = wjvx;
        }
      } else if (m.inWater) {
        /* v24/v35: 물속 — 낮은 중력 + 부력(수면 아래 평형 수심으로 되밀기) + 강한 항력. 절대 사망하지 않는다
         * v36: 물속 매달림(구해줘)도 같은 물리로 수면에 떠서 구출을 기다린다(줄 스프링은 applyRopeSpring에서 제외). */
        var trapExiting = (m.trapExitGrace || 0) > 0;
        if (trapExiting) m.trapExitGrace = Math.max(0, m.trapExitGrace - dt);
        m.vy = Math.min(CFG.MAX_FALL, m.vy + CFG.GRAVITY * (trapExiting ? 1 : CFG.WATER_GRAVITY_MULT) * dt);
        var wDepth = (m.y + m.halfH) - (m.waterY || 0);
        if (!trapExiting && wDepth > CFG.WATER_FLOAT_DEPTH) {
          var buoy = CFG.WATER_BUOY_K * (wDepth - CFG.WATER_FLOAT_DEPTH);
          if (buoy > CFG.WATER_BUOY_MAX) buoy = CFG.WATER_BUOY_MAX;
          m.vy -= buoy * dt;
        }
        if (!trapExiting) {
          /* v35: 평형 수심 근처에서 위로 떠오를 때 추가 감쇠 — 푹 잠겼다가 수면 밖으로 튀지 않고 가슴·목 높이로 잔잔히 복귀 */
          if (m.vy < 0 && wDepth < CFG.WATER_FLOAT_DEPTH + 10) m.vy *= Math.exp(-CFG.WATER_SURF_DAMP * dt);
          m.vx *= Math.exp(-CFG.WATER_DRAG_X * dt);
          m.vy *= Math.exp(-CFG.WATER_DRAG_Y * dt);
        } else {
          m.vx *= Math.exp(-CFG.WATER_DRAG_X * 0.25 * dt);
        }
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
    // v24: 물 웅덩이 수영 상태(부력·가상 바닥·물보라) — 매달림/위험 판정보다 먼저 갱신
    refreshWater(world);

    // 줄 · 부스트 상태 지표
    updateRopeMetrics(world);

    // 매달림 · 구출 · 추락
    handleHang(world, dt);
    // v23: 위험 지형(낙석 · 용암/물 웅덩이 · 불덩이) — 피격 시 하트 1개 차감 후 체크포인트 부활
    updateHazards(world, dt);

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
      // v28: 롤러(컨베이어) 뗏목에서 뛰면 벨트 방향 속도를 절반만큼 실어준다
      if (sp && sp.conveyor) vx += sp.conveyor * CFG.CONVEYOR_SPEED * 0.5;
    }

    /* v24: 물속 탈출 점프 — 수직으로 힘차게 솟구치고 전진은 줄여, 수면 위 발판 모서리·기둥으로 오를 수 있게 */
    var fromWater = !!m.inWater;
    if (fromWater) { vy *= CFG.WATER_JUMP_VY_MULT; vx *= CFG.WATER_JUMP_VX_MULT; }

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
    m.jumpFromWater = fromWater;   // v24: 물속 탈출 점프 — 벽에 막혀도 전진 의도를 유지(발판 윗면을 넘는 순간 올라탐)

    // v9: 줄이 이미 팽팽하면 그 탄성으로 줄 방향 킥이 붙는다 (뒤처진 쪽은 앞으로·위로 튕겨 오르고, 앞선 쪽은 당겨진다)
    tautLaunchKick(m, o);

    world.lastJumper = i;
    world.jumpCount += 1;

    // 매달린 파트너가 있으면 고무줄이 탄성으로 튕겨준다
    // v7: 단, 파트너가 앵커보다 위(발판 위에 떠 내려앉을 상황)라면 튕겨 올리지 않고 그대로 떨어뜨려 착지시킨다
    if (o.hanging && !o.kinematic && o.y > m.y - 10) {
      // v17: 매달린 친구를 고무줄 슬링샷처럼 앞·위로 크게 튕겨 보낸다 (구출 호가 더 길고 높아진다)
      /* v36: 물속 매달림은 더 힘차게 위로 튀어나오고 앞으로도 더 실어 보낸다(물 저항을 뚫고 물 밖으로) */
      var oTrap = !!o.inWater;
      var snapV = oTrap ? CFG.WATER_TRAP_SNAP : CFG.HANG_SNAP;
      if (o.vy > -snapV) o.vy = -snapV;
      o.vx += vx * (oTrap ? CFG.WATER_TRAP_FWD_SHARE : CFG.HANG_FORWARD_SHARE);
      if (o.vx > CFG.SLING_MAX_V) o.vx = CFG.SLING_MAX_V;
      if (oTrap) o.trapExitGrace = CFG.WATER_TRAP_EXIT_GRACE;
      world.events.push({ type: 'hangSnap', idx: o.idx, x: o.x, y: o.y });
    }

    world.events.push({
      type: 'jump', idx: i, mult: b.mult, state: b.state,
      vx: vx, vy: vy, jc: world.jumpCount, fromWater: fromWater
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
        // v18: 단방향 구출 물리 — 매달린 쪽만 줄에 끌려오고, 구출자(위, hanging=false)는 힘을 받지 않는다
        if (!m.hanging) continue;
        // v21: 지면에 닿은 원숭이는 매달림 상태라도 움직이지 않는다
        if (m.onGround) continue;
        /* v36: 물속 매달림(구해줘)은 줄이 늘어져 있으므로 스프링에 끌려나오지 않는다 — 수면에 떠서 구출을 기다린다 */
        if (m.inWater) continue;
        m.vx += ax * dt; m.vy += ay * dt;
        continue;
      }
      /* v21: 발이 땅에 닿아 있는 원숭이는 줄이 아무리 팽팽하게 당겨져도 절대 위치·속도가 움직이지 않는다.
       *  - 지면 원숭이에는 스프링 힘(위·앞 당김)과 슬링샷 팝(SLING_GROUND_POP)을 모두 적용하지 않는다.
       *  - 둘 다 공중일 때만 줄 탄성·포물선 스윙이 작용한다. */
      /* v24: 물속 원숭이도 줄 스프링에 끌려가지 않는다(pool 안에서 파트너 쪽으로 계속 미끄러지지 않게) —
       *  대신 줄이 380px를 넘으면 applyRopeCap 위치 보정으로만 부드럽게 당겨진다 */
      if (m.onGround || m.inWater) continue;
      var isFollower = i !== leadIdx;
      // v17: 팽팽해지만 앞선 주자는 덜 당겨지고, 뒤처진 주자가 줄에 크게 끌려온다(공중 스윙)
      if (tautT > 0.3) {
        var k = isFollower ? (1 + 0.35 * tautT) : CFG.SLING_LEAD_REACT;
        ax *= k; ay *= k;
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
      // v18/v21: 단방향 구출 — 매달린 원숭이 중 '공중인 쪽'만 앵커 쪽으로 끌려오고,
      //          구출자(앵커)·지면에 닿은 원숭이는 위치 보정 0
      // v36: 물속 매달림은 줄이 최대 길이를 넘을 때만 물 위로 살짝 끌려온다(수면 아래에서 수평으로 따라옴)
      wa = (a.hanging && !a.onGround && !a.kinematic) ? 1 : 0;
      wb = (b.hanging && !b.onGround && !b.kinematic) ? 1 : 0;
      if (a.hanging && a.inWater) { wa = 1; }
      if (b.hanging && b.inWater) { wb = 1; }
    } else {
      /* v21: 지면에 선 원숭이 고정 —
       *   · 한쪽만 onGround → 그쪽 0, 공중인 쪽이 초과분 전부(1)를 가져간다
       *   · 둘 다 onGround → 둘 다 0 (아무도 끌려가지 않는다 — 줄은 느슨하게 처진 채 유지)
       *   · 둘 다 공중 → 기존 슬링샷 분배(뒤처진 쪽 SLING_FOLLOW_CARRY) 유지 */
      /* v24: 물속(inWater) 원숭이도 지면 원숭이처럼 줄 위치 보정에서 고정 — 수영 중 파트너 쪽으로 끌려가지 않는다 */
      var afix = a.onGround || a.inWater, bfix = b.onGround || b.inWater;
      if (afix && bfix) { wa = 0; wb = 0; }
      else if (afix) { wa = 0; wb = 1; }
      else if (bfix) { wb = 0; wa = 1; }
      else if (leadIdx === 0) { wa = 1 - CFG.SLING_FOLLOW_CARRY; wb = CFG.SLING_FOLLOW_CARRY; }
      else { wb = 1 - CFG.SLING_FOLLOW_CARRY; wa = CFG.SLING_FOLLOW_CARRY; }
      wa *= a.kinematic ? 0 : 1; wb *= b.kinematic ? 0 : 1;
    }
    var sum = wa + wb;
    if (sum <= 0) return;
    wa /= sum; wb /= sum;

    a.x += ux * excess * wa; a.y += uy * excess * wa;
    b.x -= ux * excess * wb; b.y -= uy * excess * wb;

    // v17: 줄 방향 탄성 반동 — v21: 구출(매달림) 중에는 반동(통통 튕김)을 적용하지 않는다.
    var rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    var rv = rvx * ux + rvy * uy;
    if (!anyHang && rv > 0) {
      var j = rv * CFG.SLING_BOUNCE;
      // 앞선 원숭이의 몫은 LEAD_REACT로 줄인다 (뒤처진 쪽에 더 많이 전달) — 지면 원숭이는 가중치 0이라 반동 없음
      var waK = (leadIdx === 0) ? CFG.SLING_LEAD_REACT : 1;
      var wbK = (leadIdx === 1) ? CFG.SLING_LEAD_REACT : 1;
      a.vx += ux * j * wa * waK; a.vy += uy * j * wa * waK;
      b.vx -= ux * j * wb * wbK; b.vy -= uy * j * wb * wbK;
      // 안전 상한
      for (var qi = 0; qi < 2; qi++) {
        var qm = world.monkeys[qi];
        if (qm.kinematic || qm.onGround) continue;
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
    var anyHang = !!(a.hanging || b.hanging);
    var waterTrap = isWaterTrapped(a) || isWaterTrapped(b);
    var rest = anyHang ? CFG.HANG_REST : CFG.ROPE_REST;
    var stretchPx = Math.max(0, dist - rest);
    var ratio = stretchPx / rest;
    var wasTaut = !!world.rope.taut;
    world.rope.dist = dist;
    /* v36: 물속 매달림(느슨하게 축 늘어진 줄) 동안에는 텐션·경고색을 0으로 — 팽팽한 줄 연출이 붙지 않는다 */
    if (waterTrap) { stretchPx = 0; ratio = 0; }
    world.rope.stretchPx = stretchPx;
    world.rope.ratio = ratio;
    world.rope.pct = Math.min(100, Math.round(ratio * 100));
    world.rope.tautT = ropeTautT(ratio);
    world.rope.tension = ropeTensionVis(ratio);   // v7: 시각 텐션 0..1 (붉은/오렌지빛·진동·글로우)
    world.rope.taut = (ratio > CFG.ROPE_TAUT_START);
    world.rope.hanging = anyHang;
    world.rope.waterTrap = waterTrap;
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
      /* v24: 물속 탈출 점프 중에는 발판 옆면이 윗면까지 이어지도록 막는다 —
       *  수면 위로 솟는 동안 발판 아랫면에 머리를 박지 않고, 발이 윗면을 넘는 순간 올라탈 수 있다 */
      var wjWater = !!(m.jumpFromWater && m.propelling);
      for (k = 0; k < plats.length; k++) {
        p = plats[k];
        if (crGone(p)) continue;
        if (isRaftPlat(p)) continue;   // v27: 뗏목은 일방통행 — 옆면이 원숭이를 막지 않는다
        if (nx + hw > p.x && nx - hw < p.x + p.w && m.y + hh > p.y + 1.5 && (wjWater || m.y - hh < p.y + platEffH(p))) {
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
      /* v27: 뗏목(surfaceRaft) — 위에서 내려와 닿을 때만 착지(일방통행). 아래에서 올라올 때 머리 충돌·옆면 밀기 없음 */
      if (isRaftPlat(p)) {
        if (m.vy >= 0 && oldFeet <= p.y + 2.5 && ny + hh >= p.y) { ny = p.y - hh; m.vy = 0; landedOn = p.id; break; }
        continue;
      }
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
    // v24: 추락 사망선(fallY) 아래로도 좌표가 사라지지 않게 안전 클램프(무한 낙하 방지)
    var fy = fallLineY(world);
    if (m.y > fy + CFG.FALL_CLAMP_EXTRA) { m.y = fy + CFG.FALL_CLAMP_EXTRA; if (m.vy > 0) m.vy = 0; }
  }

  /* ---------------------------------------------------------------------
   *  매달림 · 구출 · 추락
   * ------------------------------------------------------------------- */
  function handleHang(world, dt) {
    /* v24: 죽음 판정 기준을 공중 추락 사망선(fallY)으로 — 화면 하단 바깥까지 두 명 모두 떨어졌을 때만 사망.
     *  레벨의 deathY(700)는 발판 생성·낙석 트리거 등 지형 기준선으로만 남겨 둔다. */
    var dm = fallLineY(world);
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

      /* v36: 물에 빠진 원숭이는 스스로 점프할 수 없는 '물속 매달림(구해줘)' 상태가 된다.
       *  - 파트너가 물 밖(땅·공중)에 있으면 hanging=true로 붙잡혀 구출을 기다린다(공중 매달림과 같은 상태).
       *  - 물리·부력은 step의 물 분기가 처리하고, 줄 스프링·진자·벽 밀치기는 여기서 건너뛴다. */
      if (m.inWater && !m.hanging) {
        m.hanging = true; m.hangTime = 0; m.wasHanging = true; m.onGround = false; m.standingPlat = -1; m.trapExitGrace = 0;
        if (m.propelling) {
          m.propelling = false; m.lastHold = m.holdTime; kinkOnRelease(m);
          ev.push({ type: 'holdEnd', idx: i, hold: m.lastHold, x: m.x, y: m.y });
        }
        ev.push({ type: 'hang', idx: i, water: true });
      }

      /* v36: 물속 매달림 — 수면에 잔잔히 떠서 파트너의 구출 점프를 기다린다(자력 탈출 불가).
       *  파트너가 점프하면 startJump가 위로 튀겨 주고, 물 밖으로 나가면 기존 매달림·구출 흐름을 그대로 탄다. */
      if (m.hanging && m.inWater) {
        m.hangTime += dt;
        m.standingPlat = -1;
        m.onGround = false;
        continue;
      }

      if (m.hanging) {
        m.hangTime += dt;
        // 펜듈럼 최대 줄 길이 유지 (v21: 지면에 닿은 원숭이는 끌어당기지 않는다)
        var dx = m.x - o.x, dy = m.y - o.y;
        var d = Math.hypot(dx, dy) || 1;
        if (d > CFG.HANG_LEN && !m.onGround) {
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
            } else if (!isRaftPlat(p)) {
              // v17: 최소 침투 방향으로 밀어낸다 (진자·구출 중에도 기둥 몸통 벽을 뚫지 않음) — v27: 뗏목은 밀어내지 않는다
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
          /* v24: 매달린 원숭이와 파트너 둘 다 추락선 아래로 머리끝까지 완전히 떨어졌을 때만 사망.
           *  한 명이라도 화면 안 공중·발판·매달림 상태면 구출 메커니즘을 유지한다. */
          if (isFullyBelowFall(world, m) && isFullyBelowFall(world, o)) pushBothFell(i);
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
        /* v24: 물속에서는 매달리지 않는다(수영·부력으로 안전하고 언제든 점프 탈출 가능) */
        var catchNow = !m.onGround && !m.inWater && below && partnerSafe && (m.y > dm || hangByDist) && m.vy > -150;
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
        } else if (isFullyBelowFall(world, m) && isFullyBelowFall(world, o)) {
          /* v24: 두 원숭이 모두(1인 모드도 두 캐릭터 모두) 화면 하단 바깥 추락선(fallY) 아래로
           *  머리끝까지 완전히 떨어졌을 때만 사망 — 한 명이라도 화면 안 공중에 떠 있거나
           *  발판에 서 있거나 매달려 있으면 절대 죽지 않는다. */
          pushBothFell(i);
        }
      }

      // 구출: 매달렸다가 발판에 착지
      if (m.wasHanging && m.onGround && !m.hanging) {
        m.wasHanging = false;
        m.hanging = false; m.hangTime = 0;
        // v21: 구출 착지는 한 번에 안정적으로 — 남은 속도를 0으로 지우고 통통 튕김 없이 서 있는다
        m.vx = 0; m.vy = 0;
        world.rescues += 1;
        /* v21 구출 후 턴 판정 (사용자 피드백으로 수정):
         *  A(구출자, 앞사람)가 점프해 매달린 B(피구출자, 뒤쪽)를 구출하고 둘 다 착지하면
         *  다음 턴은 반드시 '방금 구출된 뒤쪽 원숭이(B)'의 차례다.
         *  computeTurn 은 lastJumper 의 상대편에게 턴을 주므로 lastJumper = 구출자(1 - i) 로 둔다.
         *  → 둘 다 지면일 때 다음 턴 = 피구출자(i). (v13~v20 은 lastJumper = 피구출자로 두어 구출자가 연속 턴을 가졌다) */
        world.lastJumper = 1 - i;
        m.rescuedAt = world.time;
        ev.push({ type: 'rescue', by: 1 - i, victim: i });
      }
    }
    /* v36: 둘 다 물에 빠져 구출자가 없으면(둘 다 물속 매달림) 잠시 뒤 체크포인트로 안전하게 돌아간다.
     *  물은 무사망 — 하트도 깎지 않는다. 온라인은 호스트가 결정하고 스냅샷 epoch로 게스트에 전파된다. */
    var wa0 = world.monkeys[0], wb0 = world.monkeys[1];
    if (wa0 && wb0 && wa0.inWater && wb0.inWater && world.mode !== 'guest') {
      world.bothWaterTime = (world.bothWaterTime || 0) + dt;
      if (world.bothWaterTime >= CFG.WATER_BOTH_RESET_TIME) applyWaterReset(world);
    } else {
      world.bothWaterTime = 0;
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
          /* v31: 황금 바나나는 회복 3배 + 5초 피버 + +50 보너스. 일반 바나나는 그대로. */
          var _gold = isGoldenBanana(bn);
          var heal = bananaHeal(world, _gold ? CFG.GOLDEN_HEAL_MULT : 1);
          var bonus = _gold ? triggerGoldenFever(world) : 0;
          ev.push({ type: 'banana', id: bn.id, idx: i, x: bn.x, y: bn.y, heal: heal,
                    golden: _gold || undefined, bonus: bonus || undefined, fever: _gold ? CFG.FEVER_TIME : undefined });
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
    var aliveY = fallLineY(world);
    if (world.mode !== 'guest' && next && !a.hanging && !b.hanging &&
        a.y < aliveY && b.y < aliveY &&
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
      // v28: 롤러(컨베이어) 뗏목에서 뛰는 경우 벨트 방향 속도 절반을 미리 반영
      if (sp0 && sp0.conveyor) sm.vx += sp0.conveyor * CFG.CONVEYOR_SPEED * 0.5;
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
          if (m.onGround) continue;   // v21: 지면 원숭이 고정
          m.vx += ax * dt; m.vy += ay * dt;
          continue;
        }
        // v21: 지면에 선 원숭이는 줄 힘·슬링샷 팝을 받지 않는다 (applyRopeSpring과 동일)
        if (m.onGround) continue;
        var isFollower = i !== leadIdx;
        if (tautT > 0.3) {
          var k = isFollower ? (1 + 0.35 * tautT) : CFG.SLING_LEAD_REACT;
          ax *= k; ay *= k;
        }
        m.vx += ax * dt; m.vy += ay * dt;
        if (m.vx > CFG.SLING_MAX_V) m.vx = CFG.SLING_MAX_V;
        if (m.vx < -CFG.SLING_MAX_V) m.vx = -CFG.SLING_MAX_V;
        if (m.vy < -CFG.SLING_MAX_V) m.vy = -CFG.SLING_MAX_V;
      }
    }
    // 하드 캡 (v21: 지면 원숭이 고정 · 한쪽만 공중이면 공중인 쪽이 전부 당겨진다 · 구출 중엔 반동 없음)
    var maxLen = anyHang ? CFG.HANG_LEN : CFG.ROPE_MAX;
    if (d > maxLen) {
      var ux2 = dx / d, uy2 = dy / d;
      var excess = d - maxLen;
      var wa, wb;
      if (anyHang) {
        // v18: 단방향 구출 — 매달린 공중 원숭이만 초과분을 가져간다 (구출자·지면 원숭이 0)
        wa = (a.hanging && !a.onGround) ? 1 : 0; wb = (b.hanging && !b.onGround) ? 1 : 0;
      } else if (a.onGround && b.onGround) { wa = 0; wb = 0; }
      else if (a.onGround) { wa = 0; wb = 1; }
      else if (b.onGround) { wb = 0; wa = 1; }
      else if (leadIdx === 0) { wa = 1 - CFG.SLING_FOLLOW_CARRY; wb = CFG.SLING_FOLLOW_CARRY; }
      else { wb = 1 - CFG.SLING_FOLLOW_CARRY; wa = CFG.SLING_FOLLOW_CARRY; }
      var sum = wa + wb;
      if (sum > 0) {
        wa /= sum; wb /= sum;
        a.x += ux2 * excess * wa; a.y += uy2 * excess * wa;
        b.x -= ux2 * excess * wb; b.y -= uy2 * excess * wb;
        var rv2 = (b.vx - a.vx) * ux2 + (b.vy - a.vy) * uy2;
        if (!anyHang && rv2 > 0) {
          var j = rv2 * CFG.SLING_BOUNCE;
          var waK = (leadIdx === 0) ? CFG.SLING_LEAD_REACT : 1;
          var wbK = (leadIdx === 1) ? CFG.SLING_LEAD_REACT : 1;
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
      goldenBananas: world.goldenCollected || 0,
      bonusScore: Math.max(0, Math.round(world.bonusScore || 0)),
      fever: goldenFeverLeft(world),
      feverActive: goldenFeverActive(world),
      totalBananas: lv.infinite ? null : stageTotalBananas(world.startStage || 1),
      infinite: !!lv.infinite, score: scoreFor(world), scoreMult: (typeof world.scoreMult === 'number' && world.scoreMult > 0) ? world.scoreMult : scoreMultForMode(world.mode), tier: world.tier || 1, tierStartScore: tierStartScore(world.tier || 1), maxX: world.maxX || 0, startX: world.startX == null ? CFG.START_X : world.startX, seed: world.seed || 0, testStart: world.testStartScore || 0,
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
      bs: Math.max(0, Math.round(world.bonusScore || 0)),        // v31: 황금 바나나 보너스 점수
      fv: Math.round(goldenFeverLeft(world) * 1000) / 1000,      // v31: 남은 피버 시간(초)
      gc: world.goldenCollected || 0,                            // v31: 모은 황금 바나나 수
      cr: crumbleSnapshot(world),     // v16: 사라지는 발판 상태 [[id, 1=shake|2=gone|3=revive, breakAt, reviveAt], ...]
      rk: rockSnapshot(world),         // v23: 낙석 상태 [[id, 1=wobble|2=fall|3=gone, wobbleAt, wobbleDur, fallAt, recycleAt, respawnDelay], ...]
      sk: [skinById(world.monkeys[0].skinId).id, skinById(world.monkeys[1].skinId).id],   // v18: 플레이어별 장착 스킨 동기화
      fur: [normFurId(world.monkeys[0].furId), normFurId(world.monkeys[1].furId)],   // v30: 플레이어별 털 색 동기화
      gd: [world.monkeys[0].gender === 'f' ? 'f' : 'm', world.monkeys[1].gender === 'f' ? 'f' : 'm'],   // v34: 스페셜 스킨 성별 동기화
      rs: world.runSerial || 0,       // v19: 판(런) 일련번호 — 재시작(새 판)과 부활을 구분, 늦게 온 옛 판 스냅샷 무시
      wr: world.waterResets || 0,     // v36: 물 빠짐 안전 리셋 횟수 — 부활(authRespawn)과 구분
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
  /* v30: 스킨별 고유 기본 털 색깔(defaultFur) — 의상과 대비가 좋고 개성이 뚜렷한 10색 */
  /* v32: 우주비행사(astro)는 스페셜(유료) 스킨으로 예약 — 무료 점수 해금 10종 사다리에서는 빠지고 3,000점 자리를 '밀짚모자'(strawhat)가 대신한다. (skin_astro_* 자산은 assets/에 그대로 보존) */
  var SKINS = [
    { id: 'explorer', name: '탐험가', emoji: '🧭', unlock: 0, defaultFur: 'brown', tagline: '고글과 스카프를 멘 정글 탐험가', desc: 'P1 황금 카라멜 + 빨간 스카프 · P2 코코아 + 파란 스카프' },
    { id: 'pirate', name: '해적 캡틴', emoji: '🏴‍☠️', unlock: 500, defaultFur: 'cocoa', tagline: '해적 모자와 안대를 쓴 카리브해의 원숭이 선장', desc: '500점 달성 시 해금' },
    { id: 'frog', name: '개구리 우비', emoji: '🐸', unlock: 800, defaultFur: 'gold', tagline: '초록 개구리 우비와 눈망울 후드를 쓴 빗속의 원숭이', desc: '800점 달성 시 해금 · P1 연두 우비 / P2 하늘 우비' },
    { id: 'chef', name: '요리사', emoji: '👨‍🍳', unlock: 1200, defaultFur: 'peach', tagline: '하얀 셰프 모자와 앞치마를 두른 주방 원숭이', desc: '1,200점 달성 시 해금 · P1 빨간 넥타이 / P2 하늘 넥타이' },
    { id: 'ninja', name: '닌자', emoji: '🥷', unlock: 1500, defaultFur: 'charcoal', tagline: '머리띠와 복면을 쓴 그림자 원숭이', desc: '1,500점 달성 시 해금' },
    { id: 'wizard', name: '마법사', emoji: '🧙', unlock: 2200, defaultFur: 'lavender', tagline: '별빛 마법 모자와 망토를 두른 원숭이 마법사', desc: '2,200점 달성 시 해금 · P1 보라 별빛 / P2 파랑 별빛' },
    { id: 'strawhat', name: '밀짚모자', emoji: '👒', unlock: 3000, defaultFur: 'gold', tagline: '밀짚모자와 목 스카프를 멘 햇살 가득한 정글 원숭이', desc: '3,000점 달성 시 해금 · P1 빨간 리본 / P2 파란 리본' },
    { id: 'knight', name: '기사', emoji: '🛡️', unlock: 3800, defaultFur: 'cream', tagline: '은빛 투구와 망토를 걸친 충성스러운 원숭이 기사', desc: '3,800점 달성 시 해금 · P1 붉은 깃털 / P2 푸른 깃털' },
    { id: 'santa', name: '산타', emoji: '🎅', unlock: 4500, defaultFur: 'cream', tagline: '산타 모자와 목도리를 한 겨울 원숭이', desc: '4,500점 달성 시 해금 · P1 빨간 산타 / P2 파란 산타' },
    { id: 'royal', name: '황금 왕관', emoji: '👑', unlock: 5000, defaultFur: 'pink', tagline: '황금 왕관과 망토를 두른 정글의 왕', desc: '5,000점 달성 시 해금' }
  ];
  /* ---------------------------------------------------------------------
   *  v34: 스페셜 커플 스킨 6종 — 남·여 성별 전용 스프라이트(assets/sp_{id}_{m,f}.png)
   *   · 출시 전 체험용으로 전부 해금(unlockedForTest: true). 나중에 유료(IAP)로 전환할 때는
   *     unlockedForTest:false 로 바꾸고 owned/구매 검사만 붙이면 된다.
   * ------------------------------------------------------------------- */
  var SPECIAL_SKINS = [
    { id: 'sp_dracula', spriteBase: 'sp_dracula', name: '드라큘라 커플', emoji: '🧛', tagline: '핏빛 루비 눈동자와 고딕 망토의 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '드라큘라 백작', emoji: '🧛' }, f: { name: '드라큘라 백작부인', emoji: '🧛‍♀️' } } },
    { id: 'sp_hanbok', spriteBase: 'sp_hanbok', name: '한복 커플', emoji: '🎎', tagline: '갓과 쪽빛 도포, 꽃비녀와 붉은 치마의 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '한복 선비', emoji: '🎎' }, f: { name: '한복 아가씨', emoji: '🎎' } } },
    { id: 'sp_rudolph', spriteBase: 'sp_rudolph', name: '루돌프 커플', emoji: '🦌', tagline: '황금 뿔과 초록 오로라 망토의 겨울 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '루돌프 소년', emoji: '🦌' }, f: { name: '루돌프 소녀', emoji: '🦌' } } },
    { id: 'sp_gentleman', spriteBase: 'sp_gentleman', name: '신사·숙녀 커플', emoji: '🎩', tagline: '실크 해트와 에메랄드 눈동자의 빅토리아 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '신사', emoji: '🎩' }, f: { name: '숙녀', emoji: '👒' } } },
    { id: 'sp_royal', spriteBase: 'sp_royal', name: '로열 백작 커플', emoji: '💎', tagline: '깃털 모자와 사파이어 눈동자의 18세기 귀족 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '로열 백작', emoji: '🎩' }, f: { name: '로열 공작부인', emoji: '👒' } } },
    { id: 'sp_astro_sp', spriteBase: 'sp_astro_sp', name: '별빛 우주비행사 커플', emoji: '🪐', tagline: '은하빛 눈동자와 버블 헬멧의 우주 커플', isSpecial: true, defaultFur: 'brown', priceSingle: 2900, priceCouple: 4900, unlockedForTest: true,
      variants: { m: { name: '별빛 우주비행사', emoji: '🚀' }, f: { name: '별빛 우주비행사 (로즈)', emoji: '🪐' } } }
  ];
  function specialSkinById(id) {
    for (var spi = 0; spi < SPECIAL_SKINS.length; spi++) if (SPECIAL_SKINS[spi].id === id) return SPECIAL_SKINS[spi];
    return null;
  }
  function isSpecialSkin(id) { return !!specialSkinById(id); }
  function specialSkinUnlocked(id) {
    var sp = specialSkinById(id);
    if (!sp) return false;
    return !!(sp.unlockedForTest || sp.owned);
  }
  function specialSpriteKey(id, gender) {
    var sp = specialSkinById(id);
    if (!sp) return null;
    return (sp.spriteBase || sp.id) + '_' + (gender === 'f' ? 'f' : 'm');
  }
  /* 성별 선택값: 'm' 남자 | 'f' 여자 | 'couple' 남·여 커플(기본) */
  function normGender(g) { return (g === 'm' || g === 'f' || g === 'couple') ? g : 'couple'; }
  /* 1인 모드: 'couple' → P1 남·P2 여 / 'm' → 둘 다 남 / 'f' → 둘 다 여 */
  function soloGenders(sel) {
    sel = normGender(sel);
    if (sel === 'm') return ['m', 'm'];
    if (sel === 'f') return ['f', 'f'];
    return ['m', 'f'];
  }
  /* 온라인 2인: 내가 고른 성별('couple' 이면 호스트 남·게스트 여) */
  function onlineGenderFor(sel, localIndex) {
    sel = normGender(sel);
    if (sel === 'm') return 'm';
    if (sel === 'f') return 'f';
    return localIndex === 1 ? 'f' : 'm';
  }
  function skinById(id) {
    for (var si = 0; si < SKINS.length; si++) if (SKINS[si].id === id) return SKINS[si];
    var sp = specialSkinById(id);
    if (sp) return sp;
    return SKINS[0];
  }
  function skinIndex(id) {
    for (var si2 = 0; si2 < SKINS.length; si2++) if (SKINS[si2].id === id) return si2;
    return 0;
  }
  function skinUnlocked(id, bestScore) {
    if (specialSkinById(id)) return specialSkinUnlocked(id);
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
    if (sk.isSpecial || sk.unlock <= 0) return 1;
    var p = (Number(bestScore) || 0) / sk.unlock;
    return p < 0 ? 0 : (p > 1 ? 1 : p);
  }

  /* ---------------------------------------------------------------------
   *  v30: 원숭이 털 색깔(Fur Color) 팔레트 — 'auto'(스킨 고유 기본색) + 자유 10색
   *   · 실제 픽셀 리컬러링(명암 보존 HSL)은 game.js tintSkinCanvas 가 털 마스크로 수행한다.
   *   · colors 의 hex 는 UI 스와치·리컬러 기준색. normFurId() 로 미지값은 'auto' 로 안전 폴백.
   * ------------------------------------------------------------------- */
  /* v34: 털 색 20색 — brown(갈색)은 언제나 무료, 나머지는 누적 바나나 1,000개마다 어두운 계열부터 해금 */
  var FUR_UNLOCK_TEST_MODE = true;    // v35: 테스트 기간 전체 20색 해금(출시 시 false 한 줄이면 1,000개당 누적 해금 복귀)
  var FUR_UNLOCK_STEP = 1000;
  var FUR_COLORS = [
    { id: 'auto',     name: '스킨 기본',     hex: null,      unlockBananas: 0 },
    { id: 'brown',    name: '클래식 브라운', hex: '#c87838', unlockBananas: 0 },
    /* 어두운 계열 7 */
    /* 어두운 계열 6 */
    { id: 'charcoal', name: '차콜 블랙',     hex: '#33363f', unlockBananas: 1000 },
    { id: 'espresso', name: '에스프레소',   hex: '#4a2f24', unlockBananas: 2000 },
    { id: 'midnight', name: '미드나잇 네이비', hex: '#2c3550', unlockBananas: 3000 },
    { id: 'forest',   name: '딥 포레스트',   hex: '#2f4a3a', unlockBananas: 4000 },
    { id: 'cocoa',    name: '다크 코코아',   hex: '#6b4226', unlockBananas: 5000 },
    { id: 'wine',     name: '와인 버건디',   hex: '#5e2433', unlockBananas: 6000 },
    /* 진한 중간색 6 */
    { id: 'chestnut', name: '체스트넛',     hex: '#8c5a2b', unlockBananas: 7000 },
    { id: 'sapphire', name: '로열 블루',     hex: '#2f5d9e', unlockBananas: 8000 },
    { id: 'ruby',     name: '루비 레드',     hex: '#b23a48', unlockBananas: 9000 },
    { id: 'emerald',  name: '에메랄드',     hex: '#2f7d5b', unlockBananas: 10000 },
    { id: 'gold',     name: '골든 허니',     hex: '#f3b43a', unlockBananas: 11000 },
    { id: 'berry',    name: '베리 마젠타',   hex: '#c45a8e', unlockBananas: 12000 },
    /* 파스텔·밝은 계열 7 */
    { id: 'peach',    name: '피치 오렌지',   hex: '#ff9a66', unlockBananas: 13000 },
    { id: 'pink',     name: '딸기 핑크',     hex: '#ff8db4', unlockBananas: 14000 },
    { id: 'lavender', name: '라벤더 퍼플',   hex: '#b79af0', unlockBananas: 15000 },
    { id: 'sky',      name: '스카이 블루',   hex: '#6fc3f2', unlockBananas: 16000 },
    { id: 'mint',     name: '민트 그린',     hex: '#7fdcab', unlockBananas: 17000 },
    { id: 'cream',    name: '밀크 크림',     hex: '#f8e6c8', unlockBananas: 18000 },
    { id: 'pearl',    name: '펄 화이트',     hex: '#f2ede0', unlockBananas: 19000 }
  ];
  function furUnlocked(id, totalBananas) {
    var c = furById(id);
    if (c.id === 'auto') return true;
    if (FUR_UNLOCK_TEST_MODE) return true;
    return (Number(totalBananas) || 0) >= (c.unlockBananas || 0);
  }
  /* 잠긴 색이면 'brown'(무료 기본색)으로 안전 폴백 */
  function effectiveFurId(id, totalBananas) {
    var nid = normFurId(id);
    if (nid === 'auto') return 'auto';
    if (furUnlocked(nid, totalBananas)) return nid;
    return 'brown';
  }
  /* 다음에 해금할 색(모두 해금/체험모드면 null) */
  function nextFurLocked(totalBananas) {
    if (FUR_UNLOCK_TEST_MODE) return null;
    var t = Number(totalBananas) || 0;
    for (var fi3 = 0; fi3 < FUR_COLORS.length; fi3++) {
      var fc = FUR_COLORS[fi3];
      if (fc.id !== 'auto' && (fc.unlockBananas || 0) > t) return fc;
    }
    return null;
  }
  function furUnlockAfter(id) { return furById(id).unlockBananas || 0; }
  function normFurId(id) {
    if (typeof id !== 'string' || !id) return 'auto';
    for (var fi = 0; fi < FUR_COLORS.length; fi++) if (FUR_COLORS[fi].id === id) return id;
    return 'auto';
  }
  function furById(id) {
    var nid = normFurId(id);
    for (var fi2 = 0; fi2 < FUR_COLORS.length; fi2++) if (FUR_COLORS[fi2].id === nid) return FUR_COLORS[fi2];
    return FUR_COLORS[0];
  }
  function defaultFurForSkin(skinId) {
    return normFurId((skinById(skinId) || SKINS[0]).defaultFur || 'brown');
  }
  /* 스킨 + 선택 털 id → 실제 적용 색 엔트리 ('auto' 는 그 스킨의 고유 defaultFur 로 해석) */
  function resolveFurColor(skinId, furId, totalBananas) {
    var fid = normFurId(furId);
    if (fid === 'auto') {
      fid = defaultFurForSkin(skinId);
      if (fid === 'auto') fid = 'brown';
      return furById(fid);   /* 'auto' = 스킨 고유 기본색(잠금 대상 아님) */
    }
    if (totalBananas != null && !furUnlocked(fid, totalBananas)) fid = 'brown';
    return furById(fid);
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
  /* 시즌 배지 문구(v32 초간결형): '2026.12 · D-8' (마지막 날은 'D-DAY') */
  function seasonBadgeText(ts) {
    var left = seasonDaysLeft(ts);
    var p = _kstParts(ts);
    return p.y + '.' + (p.m < 10 ? '0' : '') + p.m + ' · ' + (left <= 0 ? 'D-DAY' : 'D-' + left);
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
    applyWaterReset: applyWaterReset,
    isWaterTrapped: isWaterTrapped,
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
    bananaHealAmountAt: bananaHealAmountAt,
    supportNear: supportNear,
    platformUnderFoot: platformUnderFoot,
    jumpReach: jumpReach,
    simulateJump: simulateJump,
    planJump: planJump,
    kinkOnRelease: kinkOnRelease,
    tautLaunchKick: tautLaunchKick,
    ropeSpringForce: ropeSpringForce,
    touchCrumble: touchCrumble,
    crumbleDelayFor: crumbleDelayFor,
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
    /* v34: 스페셜 커플 스킨 6종 · 성별 (순수 로직) */
    SPECIAL_SKINS: SPECIAL_SKINS,
    specialSkinById: specialSkinById,
    isSpecialSkin: isSpecialSkin,
    specialSkinUnlocked: specialSkinUnlocked,
    specialSpriteKey: specialSpriteKey,
    normGender: normGender,
    soloGenders: soloGenders,
    onlineGenderFor: onlineGenderFor,
    /* v30/v34: 원숭이 털 색깔 팔레트·기본색·누적 바나나 해금 (순수 로직) */
    FUR_COLORS: FUR_COLORS,
    FUR_UNLOCK_STEP: FUR_UNLOCK_STEP,
    FUR_UNLOCK_TEST_MODE: FUR_UNLOCK_TEST_MODE,
    furUnlocked: furUnlocked,
    effectiveFurId: effectiveFurId,
    nextFurLocked: nextFurLocked,
    furUnlockAfter: furUnlockAfter,
    normFurId: normFurId,
    furById: furById,
    defaultFurForSkin: defaultFurForSkin,
    resolveFurColor: resolveFurColor,
    seasonKey: seasonKey,
    seasonLabel: seasonLabel,
    seasonDaysLeft: seasonDaysLeft,
    seasonEndsAt: seasonEndsAt,
    seasonBadgeText: seasonBadgeText,
    normMode: normMode,
    /* v17: 무한 스테이지 · 점수 · 난이도 · 생성기 (테스트/디버그용) */
    VERSION: 'v39',
    /* v38: 후반 초소형 '반마리' 발판 · 신규 구도 5종 (테스트/디버그용) */
    MICRO_SECTIONS: MICRO_SECTIONS,
    isMicroSection: isMicroSection,
    isMicroPlat: isMicroPlat,
    canReachRectMicro: canReachRectMicro,
    /* v37: 테스트 시작 점수 모드 (?start=10000 등) — 테스트/디버그용 */
    normStartScore: normStartScore,
    buildTestStart: buildTestStart,
    TEST_START_MAX: CFG.TEST_START_MAX,
    /* v31: 황금 바나나 & 로프 피버 · 바이옴 라벨 (테스트/디버그용) */
    isGoldenBanana: isGoldenBanana,
    dedupeBananas: dedupeBananas,
    goldenFeverActive: goldenFeverActive,
    goldenFeverLeft: goldenFeverLeft,
    triggerGoldenFever: triggerGoldenFever,
    BIOME_LABELS: BIOME_LABELS,
    biomeLabel: function (nm) { return BIOME_LABELS[nm] || nm; },
    scoreMultForMode: scoreMultForMode,
    xForScore: xForScore,
    THEME_CYCLE: THEME_CYCLE,
    PREFIX_THEME_SEQ: PREFIX_THEME_SEQ,
    tierForScore: tierForScore,
    tierStartScore: tierStartScore,
    scoreForX: scoreForX,
    scoreFor: scoreFor,
    themeAtX: themeAtX,
    zoneThemeNameAtX: zoneThemeNameAtX,
    themeBoundaries: themeBoundaries,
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
    ensureSafeCheckpointSpawn: ensureSafeCheckpointSpawn,
    isSafeStatic: isSafeStatic,
    /* v22: 시드 기반 섹션 믹스 생성기 (테스트/디버그용) */
    SECTION_TYPES: SECTION_TYPES,
    SECTION_WEIGHT: SECTION_WEIGHT,
    SECTION_NAME: SECTION_NAME,
    sectionWeight: sectionWeight,
    sectionAvailable: sectionAvailable,
    pickSectionType: pickSectionType,
    sectionParams: sectionParams,
    rightExtent: rightExtent,
    reachRectOf: reachRectOf,
    buildSection: buildSection,
    genFeature: genFeature,
    secPlace: secPlace,
    mushArcBananas: mushArcBananas,
    mushRiseBananas: mushRiseBananas,
    jumpArcBananas: jumpArcBananas,
    addRowBananas: addRowBananas,
    /* v23: 위험 지형(낙석·용암/물 웅덩이·불덩이) (테스트/디버그용) */
    addPool: addPool,
    addGeyser: addGeyser,
    addRock: addRock,
    fireballStateAt: fireballStateAt,
    updateHazards: updateHazards,
    hazardKill: hazardKill,
    restoreAllHazards: restoreAllHazards,
    rockSnapshot: rockSnapshot,
    secGaps: secGaps,
    secAddFloorPool: secAddFloorPool,
    /* v24: 물 웅덩이 수영 · 공중 추락선 (테스트/디버그용) */
    fallLineY: fallLineY,
    isFullyBelowFall: isFullyBelowFall,
    waterPoolFor: waterPoolFor,
    refreshWater: refreshWater,
    /* v26: 움직이는 방해물 3종 (테스트/디버그용) */
    addPatrol: addPatrol,
    addSwimmersForPool: addSwimmersForPool,
    addFloater: addFloater,
    /* v28: 버섯↔도깨비불 분리 · 롤러(컨베이어) 뗏목 (테스트/디버그용) */
    mushroomBounceBox: mushroomBounceBox,
    floaterBoxOf: floaterBoxOf,
    boxOverlap: boxOverlap,
    floaterHitsMushroom: floaterHitsMushroom,
    sanitizeFloaters: sanitizeFloaters,
    patrolPosAt: patrolPosAt,
    swimmerPosAt: swimmerPosAt,
    floaterPosAt: floaterPosAt,
    hazardCircleHit: hazardCircleHit,
    isCheckpointPlat: isCheckpointPlat,
    /* v27: 수면·용암 뗏목(surfaceRaft) (테스트/디버그용) */
    isRaftPlat: isRaftPlat,
    raftSupportAt: raftSupportAt,
    secPlaceRaft: secPlaceRaft
  };

  global.MJ = MJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = MJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
