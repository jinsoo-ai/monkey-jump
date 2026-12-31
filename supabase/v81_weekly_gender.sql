-- ============================================================================
--  🐒 몽키 점프 v81 — 🏆 주간 랭킹 성별(gender) 컬럼 (⚠️ 미적용 · 파일만 준비)
--
--  ▶ 상태: **⚠️ 2026-12-31 작성 · 프로덕션 DB 미적용**
--          (Supabase SQL Editor 에서 이 파일을 실행하기 전까지 실서버에는 gender 컬럼/인자가 없다)
--          · v81 클라이언트는 이 SQL 없이도 100% 정상 동작한다.
--              - 주간 제출: 10인자(p_gender)로 POST → 404/400(함수 시그니처 없음)이면
--                RANK.weeklyHasGender = false 로 캐시하고 즉시 기존 9인자 payload 로 자동 폴백 재시도.
--              - 랭킹 표시: row.gender 가 있으면 그 값, 없으면 내 행은 내 성별(spGender),
--                남의 행은 'm' 폴백(예전 mode==='coop' → 여캐 하드코딩 제거).
--          · v80 이하 구버전 앱은 이 SQL 전후 모두 9인자 RPC 를 그대로 호출한다 → 정상.
--
--  ▶ 적용 후 기대 동작
--      - v81 앱 게임오버 제출: p_gender ('m' | 'f' | null) — 소문자 m/f 만 저장, 그 외(빈값·미상)는 null 저장.
--      - v80 이하 앱(9인자 호출): p_gender 가 기본값 null → gender 는 null 로 남는다.
--        (단, 기존 행을 덮어쓸 때 score 가 같거나 크면 gender = coalesce(null, 기존 gender) 로 기존 값을 보존)
--      - 기존 행(id 1~51 등)은 NULL — "미확인 과거 기록"과 "실제 기록된 'm'/'f'"를 구분한다.
--      - 랭킹 조회 get_monkey_weekly_leaderboard 반환에 gender text 추가(기존 컬럼·순서 유지, 맨 뒤 gender).
--      - 랭킹 화면: 남/여 캐릭터가 실제 성별대로 그려진다(2인 협동 행도 남캐/여캐 구분).
--
--  ▶ 안전 원칙
--      - 한 트랜잭션(begin ~ commit), 재실행 안전(add column if not exists · 제약 do-block if not exists ·
--        이전 9인자 함수 drop if exists → 10인자 create · returns table 함수 drop → create).
--      - 기존 데이터 삭제 없음 · 기존 RLS 정책 변경 없음 · 컬럼 기본값은 NULL(not null 아님).
--      - 10인자 함수는 p_gender 기본 null 이라 9인자 호출도 그대로 성공한다.
--        (9인자 함수를 먼저 지우지 않으면 9개 인자 호출이 9인자/10인자 사이에서 모호(ambiguous)해지므로 drop 필수)
--
--  ▶ 적용: Supabase 대시보드 → 프로젝트(rettmzrijjietdugtjmf) → SQL Editor → 이 파일 전체 실행
--
--  ▶ (선택 · 참고용 주석) 과거 행 성별 보정 — 실제 성별을 확인한 행에만 실행할 것.
--      · 짜이(본인) 행 예시: id 36 (2026-W53 solo), id 39 (2026-W53 coop) → 남('m')
--      -- update public.monkey_weekly_scores set gender = 'm' where id in (36, 39);
--      · 몰리(id 35, 38)·승조(id 51) 등 다른 유저의 성별은 단정하지 말 것 — NULL 로 두어도
--        클라이언트가 'm' 폴백으로 안전하게 그린다.
-- ============================================================================

begin;

-- 1) 성별 컬럼 추가 (기존 행은 NULL = 미확인) ---------------------------------
alter table public.monkey_weekly_scores
  add column if not exists gender text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'monkey_weekly_scores_gender_check'
       and conrelid = 'public.monkey_weekly_scores'::regclass
  ) then
    alter table public.monkey_weekly_scores
      add constraint monkey_weekly_scores_gender_check
      check (gender is null or gender in ('m', 'f'));
  end if;
end $$;

comment on column public.monkey_weekly_scores.gender is
  '몽키 점프 v81 랭킹 캐릭터 성별 — ''m'' 남 / ''f'' 여 / NULL 미확인(과거 기록·구버전 앱 제출) · 클라이언트가 표시용으로만 보내며 서버 검증용 아님';

-- 2) 주간 점수 제출 RPC — 9인자 시그니처 → 10인자(p_gender 기본 null)로 교체 -------
--    · 이전 9인자 함수를 먼저 지워야 9개 인자 호출이 모호(ambiguous)해지지 않는다.
--    · 10인자 함수의 p_gender 기본값이 null 이라 구버전(9인자) 호출도 그대로 성공한다.
drop function if exists public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer, integer);

create function public.submit_monkey_weekly_score(
  p_season        text,
  p_mode          text,
  p_nickname      text,
  p_skin_id       text    default 'explorer',
  p_fur_id        text    default 'auto',
  p_score         integer default 0,
  p_tier          integer default 1,
  p_bananas       integer default 0,
  p_account_level integer default 1,
  p_gender        text    default null
)
returns public.monkey_weekly_scores
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nick   text := left(btrim(coalesce(p_nickname, '')), 10);
  v_skin   text := left(lower(btrim(coalesce(p_skin_id, 'explorer'))), 40);
  v_fur    text := left(lower(btrim(coalesce(p_fur_id, 'auto'))), 24);
  v_score  integer := coalesce(p_score, 0);
  v_gender text := lower(btrim(coalesce(p_gender, '')));
  v_row    public.monkey_weekly_scores;
begin
  if p_season is null or p_season !~ '^[0-9]{4}-W[0-9]{2}$' then
    raise exception 'invalid weekly season: %', p_season using errcode = '22023';
  end if;
  if p_mode is null or p_mode not in ('solo', 'coop') then
    raise exception 'invalid mode: %', p_mode using errcode = '22023';
  end if;
  if char_length(v_nick) < 1 then
    raise exception 'nickname required' using errcode = '22023';
  end if;
  if v_score < 0 or v_score > 100000000 then
    raise exception 'invalid score: %', v_score using errcode = '22023';
  end if;
  if v_skin = '' then v_skin := 'explorer'; end if;
  if v_fur = '' then v_fur := 'auto'; end if;
  -- v81: 'm' / 'f' 소문자만 저장, 그 외 값(빈값·미상·이상값)은 NULL
  if v_gender not in ('m', 'f') then v_gender := null; end if;

  insert into public.monkey_weekly_scores
    (season, mode, nickname, skin_id, fur_id, score, tier, bananas, account_level, gender, created_at, updated_at)
  values
    (p_season, p_mode, v_nick, v_skin, v_fur, v_score,
     greatest(1, least(coalesce(p_tier, 1), 999)),
     greatest(0, least(coalesce(p_bananas, 0), 10000000)),
     greatest(1, least(coalesce(p_account_level, 1), 9999)),
     v_gender,
     now(), now())
  on conflict on constraint monkey_weekly_scores_unique do update
    set score         = excluded.score,
        skin_id       = excluded.skin_id,
        fur_id        = excluded.fur_id,
        tier          = excluded.tier,
        bananas       = excluded.bananas,
        account_level = excluded.account_level,
        gender        = coalesce(excluded.gender, public.monkey_weekly_scores.gender),
        updated_at    = now()
    where excluded.score >= public.monkey_weekly_scores.score
  returning * into v_row;

  if v_row.id is null then
    select * into v_row
      from public.monkey_weekly_scores s
     where s.season = p_season and s.mode = p_mode and s.nickname = v_nick;
  end if;

  return v_row;
end;
$$;

-- 3) 주간 랭킹 조회 RPC — 반환 컬럼 맨 뒤에 gender 추가 --------------------------
--    · returns table 의 OUT 컬럼 목록이 바뀌므로 drop → create (같은 이름·같은 인자)
--    · 기존 컬럼과 순서는 그대로 두고 맨 뒤에 gender text 만 덧붙인다.
drop function if exists public.get_monkey_weekly_leaderboard(text, text, integer);

create function public.get_monkey_weekly_leaderboard(
  p_season text,
  p_mode   text    default null,
  p_limit  integer default 50
)
returns table (
  rank          bigint,
  id            bigint,
  season        text,
  mode          text,
  nickname      text,
  skin_id       text,
  fur_id        text,
  score         integer,
  tier          integer,
  account_level integer,
  bananas       integer,
  created_at    timestamptz,
  updated_at    timestamptz,
  gender        text
)
language sql
security definer
set search_path = public
stable
as $$
  select row_number() over (order by s.score desc, s.updated_at asc, s.id asc) as rank,
         s.id, s.season, s.mode, s.nickname, s.skin_id, s.fur_id, s.score, s.tier, s.account_level, s.bananas,
         s.created_at, s.updated_at, s.gender
    from public.monkey_weekly_scores s
   where s.season = p_season
     and (p_mode is null or s.mode = p_mode)
   order by s.score desc, s.updated_at asc, s.id asc
   limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

-- 4) 실행 권한 -----------------------------------------------------------------
revoke all on function public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer, integer, text) from public;
revoke all on function public.get_monkey_weekly_leaderboard(text, text, integer) from public;

grant execute on function public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer, integer, text) to anon, authenticated;
grant execute on function public.get_monkey_weekly_leaderboard(text, text, integer) to anon, authenticated;

commit;

-- 확인용 (선택): 실행 후 아래 주석을 풀고 돌려 보세요.
-- select column_name, data_type, column_default
--   from information_schema.columns
--  where table_schema = 'public' and table_name = 'monkey_weekly_scores' and column_name = 'gender';
-- select p.proname, pg_get_function_identity_arguments(p.oid) as args
--   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--  where n.nspname = 'public' and p.proname in ('submit_monkey_weekly_score', 'get_monkey_weekly_leaderboard');
-- select * from public.get_monkey_weekly_leaderboard(to_char(now() at time zone 'Asia/Seoul', 'IYYY-"W"IW'), null, 10);
