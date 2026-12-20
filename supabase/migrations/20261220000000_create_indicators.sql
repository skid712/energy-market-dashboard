-- 2주차: 시장지표 테이블
-- Supabase 대시보드 > SQL Editor에 붙여 넣고 Run 하세요.

-- 1) 지표 목록 (어떤 지표를 보여 줄지)
create table public.indicators (
  code        text primary key,               -- 예: SMP_LAND
  name        text not null,                  -- 화면에 보이는 이름
  unit        text not null,                  -- 단위
  source      text not null,                  -- 출처
  sort_order  integer not null default 0,     -- 화면에 나오는 순서
  created_at  timestamptz not null default now()
);

-- 2) 지표 값 (날짜별 1개)
create table public.indicator_values (
  id              bigint generated always as identity primary key,
  indicator_code  text not null references public.indicators (code) on delete cascade,
  observed_on     date not null,              -- 기준일
  value           numeric not null,
  created_at      timestamptz not null default now(),
  unique (indicator_code, observed_on)        -- 같은 지표·같은 날짜는 한 번만
);

-- 3) RLS 켜기: 켜는 순간 정책이 없으면 아무도 접근할 수 없습니다.
alter table public.indicators enable row level security;
alter table public.indicator_values enable row level security;

-- 4) 정책: 시장지표는 공개 데이터이므로 누구나 "조회"만 가능
--    쓰기 정책은 일부러 만들지 않습니다.
--    지금은 SQL Editor(관리자 권한)로 넣고, 3주차에는 서버의 비밀키로 넣습니다.
create policy "누구나 지표 목록 조회"
  on public.indicators for select
  to anon, authenticated
  using (true);

create policy "누구나 지표 값 조회"
  on public.indicator_values for select
  to anon, authenticated
  using (true);

-- 5) API(Data API)로 읽을 수 있도록 조회 권한 부여
--    RLS가 "어떤 행"을, grant가 "어떤 테이블"을 허용합니다. 둘 다 필요합니다.
grant select on public.indicators to anon, authenticated;
grant select on public.indicator_values to anon, authenticated;
