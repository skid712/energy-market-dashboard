-- 2주차: 연습용 샘플 데이터 (실제 시세가 아닙니다)
-- 테이블을 만든 뒤 SQL Editor에서 실행하세요. 여러 번 실행해도 중복되지 않습니다.

insert into public.indicators (code, name, unit, source, sort_order) values
  ('SMP_LAND',  'SMP (육지)',        '원/kWh',    '전력거래소 (공공데이터포털)', 1),
  ('HENRY_HUB', 'Henry Hub 천연가스', 'USD/MMBtu', '미국 EIA',                    2),
  ('USD_KRW',   '원/달러 환율',       '원',        '한국수출입은행',              3)
on conflict (code) do nothing;

-- 최근 30일치 값을 수식으로 만들어 넣습니다.
-- generate_series(0, 29)가 0~29 숫자 30개를 만들고, 숫자마다 날짜와 값을 계산합니다.
insert into public.indicator_values (indicator_code, observed_on, value)
select
  i.code,
  current_date - n,
  round((i.base + i.amp * sin(n / 3.0) + i.amp * 0.4 * cos(n / 1.7))::numeric, 2)
from generate_series(0, 29) as n
cross join (values
  ('SMP_LAND',  120.0,  6.0),
  ('HENRY_HUB',   3.4,  0.25),
  ('USD_KRW',  1400.0, 15.0)
) as i(code, base, amp)
on conflict (indicator_code, observed_on) do nothing;
