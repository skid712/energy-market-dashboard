-- 3주차: Henry Hub 수집 경로를 EIA API → FRED로 변경 (원자료는 동일하게 EIA)
update public.indicators
set source = '미국 EIA 현물가격 (FRED 제공)'
where code = 'HENRY_HUB';
