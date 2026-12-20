-- 3주차: SMP 표기를 실제 수집 방식(하루전 계획, 육지 일평균)에 맞게 수정
update public.indicators
set name = 'SMP 육지 (일평균)',
    source = '전력거래소 하루전 계획 (공공데이터포털)'
where code = 'SMP_LAND';
