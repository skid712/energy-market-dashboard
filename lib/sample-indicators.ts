// 1주차용 샘플 값입니다. 실제 시세가 아닙니다.
// 2주차에 Supabase 테이블에서 읽어 오도록 바꾸고, 3주차에 Cron으로 자동 수집합니다.

export type Indicator = {
  code: string;
  name: string;
  unit: string;
  value: number;
  previous: number;
  source: string;
  asOf: string; // YYYY-MM-DD
};

export const sampleIndicators: Indicator[] = [
  {
    code: "SMP_LAND",
    name: "SMP (육지)",
    unit: "원/kWh",
    value: 120.5,
    previous: 118.2,
    source: "전력거래소 (공공데이터포털)",
    asOf: "2026-12-19",
  },
  {
    code: "HENRY_HUB",
    name: "Henry Hub 천연가스",
    unit: "USD/MMBtu",
    value: 3.4,
    previous: 3.52,
    source: "미국 EIA",
    asOf: "2026-12-19",
  },
  {
    code: "USD_KRW",
    name: "원/달러 환율",
    unit: "원",
    value: 1400.0,
    previous: 1395.5,
    source: "한국수출입은행",
    asOf: "2026-12-19",
  },
];
