import { fetchJson, toPoint, type Collector } from "./types";

// Frankfurter API v2: 각국 중앙은행이 발표하는 기준환율을 모아 주는 무료 공개 API (키 불필요)
// 주말·휴일에는 값이 없습니다.
export const usdKrw: Collector = {
  code: "USD_KRW",

  missingConfig: () => null,

  async collect(from, to) {
    const params = new URLSearchParams({ from, to, base: "USD", quotes: "KRW" });
    const rows = (await fetchJson(`https://api.frankfurter.dev/v2/rates?${params}`)) as {
      date?: unknown;
      quote?: unknown;
      rate?: unknown;
    }[];

    if (!Array.isArray(rows)) {
      throw new Error(`Frankfurter 응답 형식이 예상과 다릅니다: ${JSON.stringify(rows).slice(0, 200)}`);
    }
    return rows
      .filter((r) => r.quote === "KRW")
      .map((r) => toPoint(r.date, r.rate))
      .filter((p) => p !== null);
  },
};
