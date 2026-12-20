-- 3주차: 연습용 값을 지우고 실제 데이터 출처로 바꾸기
-- SQL Editor에서 한 번 실행하세요.

-- 1) 2주차에 넣은 연습용 값 모두 삭제 (실제 값과 섞이지 않도록)
delete from public.indicator_values;

-- 2) 출처 표기를 실제 수집 출처에 맞게 수정
update public.indicators set source = '미국 EIA (현물 가격)' where code = 'HENRY_HUB';
update public.indicators set source = 'Frankfurter (중앙은행 기준환율)' where code = 'USD_KRW';
