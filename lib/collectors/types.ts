import type { Point } from "@/lib/types";

// 수집기(collector) 하나 = 지표 하나를 외부 API에서 가져오는 코드
export type Collector = {
  code: string; // indicators.code 와 같아야 합니다
  // 필요한 환경변수가 없으면 이유를 돌려주고, 수집을 건너뜁니다.
  missingConfig: () => string | null;
  // from~to 기간의 값을 가져옵니다. (YYYY-MM-DD)
  collect: (from: string, to: string) => Promise<Point[]>;
};

// 일부 API는 User-Agent가 없거나 기본값인 요청을 차단하므로, 이 프로젝트를 나타내는 값을 붙입니다.
const USER_AGENT = "energy-market-dashboard/0.1 (study project)";

// secrets: 오류 메시지에 섞여 나오면 안 되는 값(API 키 등). 로그에 남기기 전에 가립니다.
export async function fetchJson(url: string, secrets: string[] = []): Promise<unknown> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    // 실패 이유를 알 수 있도록 응답 본문 앞부분을 함께 남깁니다.
    let body = (await res.text().catch(() => "")).slice(0, 300).replace(/\s+/g, " ");
    for (const s of secrets) if (s) body = body.replaceAll(s, "***");
    throw new Error(`HTTP ${res.status} ${res.statusText} ${body}`.trim());
  }
  return res.json();
}

export function toPoint(date: unknown, value: unknown): Point | null {
  const v = typeof value === "string" ? Number(value) : value;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return { date, value: v };
}
