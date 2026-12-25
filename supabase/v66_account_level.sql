-- ============================================================================
--  🐒 몽키 점프 v66 — 🏆 주간 랭킹 account_level 컬럼 (✅ 2026-12-25 프로덕션 적용 완료)
--
--  ▶ 상태: **✅ 2026-12-25 프로덕션 적용 완료 (v67 · 사용자 승인 #29425 "레벨 보일수있도록 해줘")**
--          Supabase SQL Editor(rettmzrijjietdugtjmf)에서 실행 → "Success. No rows returned" 확인.
--          (다시 실행해도 안전: add column if not exists · 이전 8인자 함수 drop→9인자 create · 한 트랜잭션)
--
--  · v66 클라이언트는 이 SQL 없이도 100% 정상 동작한다(기존 RPC 시그니처 그대로 호출).
--      - 서버 응답에 account_level 이 있으면 랭킹에 `Lv.N` 으로 표시
--      - 없으면 기존 tier 를 `구간 N` 으로 정직하게 표시 (내 행은 내 계정 Lv.N)
--  · 이 SQL을 실행하면 랭킹의 다른 유저 행에도 각자의 계정 Lv. 가 표시된다.
--      - v67 클라이언트부터 submit_monkey_weekly_score 에 9번째 인자 p_account_level 을 전송한다.
--  · 기존 `monkey_weekly_scores` 데이터는 보존된다(새 컬럼 기본값 1).
--  · 안전 원칙: 기존 RLS 정책 유지(정책 삭제 없음), 데이터 삭제 없음,
--               전체를 한 트랜잭션(begin ~ commit)으로 실행한다.
--
--  ▶ 적용: Supabase 대시보드 → 프로젝트(rettmzrijjietdugtjmf) → SQL Editor → 이 파일 전체 실행
-- ============================================================================

begin;

-- 1) 계정 레벨 컬럼 추가 (기존 행은 1) ----------------------------------------
alter table public.monkey_weekly_scores
  add column if not exists account_level integer not null default 1;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'monkey_weekly_scores_account_level_range'
       and conrelid = 'public.monkey_weekly_scores'::regclass
  ) then
    alter table public.monkey_weekly_scores
      add constraint monkey_weekly_scores_account_level_range
      check (account_level between 1 and 9999);
  end if;
end $$;

comment on column public.monkey_weekly_scores.account_level is
  '몽키 점프 v66 계정 레벨 — 누적 점수 EXP(+20% 복리)로 계산한 영구 Lv. (1~9999) · 클라이언트가 표시만 하며 서버 검증용 아님';

-- 2) 주간 점수 제출 RPC — 8인자 시그니처 → 9인자(기본값 1)로 교체 -----------------
--    · 기존 클라이언트의 8인자 호출도 기본값 덕분에 그대로 성공한다.
--    · 이전 8인자 함수를 먼저 지워야 8인자 호출이 모호(ambiguous)해지지 않는다.
drop function if exists public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer);

create function public.submit_monkey_weekly_score(
  p_season        text,
  p_mode          text,
  p_nickname      text,
  p_skin_id       text    default 'explorer',
  p_fur_id        text    default 'auto',
  p_score         integer default 0,
  p_tier          integer default 1,
  p_bananas       integer default 0,
  p_account_level integer default 1
)
returns public.monkey_weekly_scores
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nick text := left(btrim(coalesce(p_nickname, '')), 10);
  v_skin text := left(lower(btrim(coalesce(p_skin_id, 'explorer'))), 40);
  v_fur  text := left(lower(btrim(coalesce(p_fur_id, 'auto'))), 24);
  v_score integer := coalesce(p_score, 0);
  v_row public.monkey_weekly_scores;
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

  insert into public.monkey_weekly_scores
    (season, mode, nickname, skin_id, fur_id, score, tier, bananas, account_level, created_at, updated_at)
  values
    (p_season, p_mode, v_nick, v_skin, v_fur, v_score,
     greatest(1, least(coalesce(p_tier, 1), 999)),
     greatest(0, least(coalesce(p_bananas, 0), 10000000)),
     greatest(1, least(coalesce(p_account_level, 1), 9999)),
     now(), now())
  on conflict on constraint monkey_weekly_scores_unique do update
    set score         = excluded.score,
        skin_id       = excluded.skin_id,
        fur_id        = excluded.fur_id,
        tier          = excluded.tier,
        bananas       = excluded.bananas,
        account_level = excluded.account_level,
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

-- 3) 주간 랭킹 조회 RPC — 반환 컬럼에 account_level 추가 -------------------------
--    · returns table 의 OUT 컬럼 목록이 바뀌므로 drop → create (같은 이름·같은 인자)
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
  updated_at    timestamptz
)
language sql
security definer
set search_path = public
stable
as $$
  select row_number() over (order by s.score desc, s.updated_at asc, s.id asc) as rank,
         s.id, s.season, s.mode, s.nickname, s.skin_id, s.fur_id, s.score, s.tier, s.account_level, s.bananas,
         s.created_at, s.updated_at
    from public.monkey_weekly_scores s
   where s.season = p_season
     and (p_mode is null or s.mode = p_mode)
   order by s.score desc, s.updated_at asc, s.id asc
   limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

-- 4) 실행 권한 -----------------------------------------------------------------
revoke all on function public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer, integer) from public;
revoke all on function public.get_monkey_weekly_leaderboard(text, text, integer) from public;

grant execute on function public.submit_monkey_weekly_score(text, text, text, text, text, integer, integer, integer, integer) to anon, authenticated;
grant execute on function public.get_monkey_weekly_leaderboard(text, text, integer) to anon, authenticated;

commit;

-- 확인용 (선택): 실행 후 아래 주석을 풀고 돌려 보세요.
-- select column_name, data_type, column_default
--   from information_schema.columns
--  where table_schema = 'public' and table_name = 'monkey_weekly_scores' and column_name = 'account_level';
-- select * from public.get_monkey_weekly_leaderboard(to_char(now() at time zone 'Asia/Seoul', 'IYYY-"W"IW'), null, 10);
