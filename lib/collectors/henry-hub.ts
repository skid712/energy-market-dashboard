import { fetchJson, toPoint, type Collector } from "./types";

// 미국 EIA Open Data API v2: Henry Hub 천연가스 현물 가격 (일별, USD/MMBtu)
// 시리즈 ID: RNGWHHD
export const henryHub: Collector = {
  code: "HENRY_HUB",

  missingConfig: () => (process.env.EIA_API_KEY ? null : "EIA_API_KEY 환경변수가 없습니다."),

  async collect(from, to) {
    const params = new URLSearchParams({
      api_key: process.env.EIA_API_KEY!,
      frequency: "daily",
      "data[0]": "value",
      "facets[series][]": "RNGWHHD",
      start: from,
      end: to,
      "sort[0][column]": "period",
      "sort[0][direction]": "desc",
      length: "100",
    });

    const json = (await fetchJson(
      `https://api.eia.gov/v2/natural-gas/pri/fut/data/?${params}`,
      [process.env.EIA_API_KEY!],
    )) as { response?: { data?: { period?: unknown; value?: unknown }[] }; error?: unknown };

    const rows = json.response?.data;
    if (!Array.isArray(rows)) {
      throw new Error(`EIA 응답 형식이 예상과 다릅니다: ${JSON.stringify(json).slice(0, 200)}`);
    }
    return rows.map((r) => toPoint(r.period, r.value)).filter((p) => p !== null);
  },
};
