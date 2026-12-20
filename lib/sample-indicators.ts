// Supabase에 연결되기 전에 화면을 보여 주기 위한 샘플 값입니다. 실제 시세가 아닙니다.
// supabase/seed.sql과 같은 수식으로 만들어서, 연결 전후 화면 모양이 비슷하게 보입니다.
import type { Indicator } from "./types";

const definitions = [
  { code: "SMP_LAND", name: "SMP (육지)", unit: "원/kWh", source: "전력거래소 (공공데이터포털)", base: 120, amp: 6 },
  { code: "HENRY_HUB", name: "Henry Hub 천연가스", unit: "USD/MMBtu", source: "미국 EIA", base: 3.4, amp: 0.25 },
  { code: "USD_KRW", name: "원/달러 환율", unit: "원", source: "한국수출입은행", base: 1400, amp: 15 },
];

const DAYS = 30;
const LAST_DATE = Date.UTC(2026, 11, 19); // 2026-12-19

export const sampleIndicators: Indicator[] = definitions.map(({ base, amp, ...meta }) => ({
  ...meta,
  series: Array.from({ length: DAYS }, (_, i) => {
    const n = DAYS - 1 - i; // n일 전
    const value = base + amp * Math.sin(n / 3) + amp * 0.4 * Math.cos(n / 1.7);
    return {
      date: new Date(LAST_DATE - n * 86_400_000).toISOString().slice(0, 10),
      value: Math.round(value * 100) / 100,
    };
  }),
}));
