import type { Point } from "@/lib/types";

// 수집기(collector) 하나 = 지표 하나를 외부 API에서 가져오는 코드
export type Collector = {
  code: string; // indicators.code 와 같아야 합니다
  // 필요한 환경변수가 없으면 이유를 돌려주고, 수집을 건너뜁니다.
  missingConfig: () => string | null;
  // from~to 기간의 값을 가져옵니다. (YYYY-MM-DD)
  collect: (from: string, to: string) => Promise<Point[]>;
};

export async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export function toPoint(date: unknown, value: unknown): Point | null {
  const v = typeof value === "string" ? Number(value) : value;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return { date, value: v };
}
