export type Point = {
  date: string; // YYYY-MM-DD
  value: number;
};

export type Indicator = {
  code: string;
  name: string;
  unit: string;
  source: string;
  series: Point[]; // 오래된 날짜 → 최근 날짜 순
};

export type DashboardData =
  | { origin: "supabase"; indicators: Indicator[] }
  | { origin: "sample"; reason: "not-configured" | "error"; indicators: Indicator[] };
