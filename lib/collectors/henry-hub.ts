import { fetchJson, toPoint, type Collector } from "./types";

// Henry Hub 천연가스 현물 가격 (일별, USD/MMBtu)
// 원자료는 미국 EIA이지만, EIA API는 서울 리전 서버의 요청을 차단(Access Denied)해서
// 같은 데이터를 다시 제공하는 FRED(미국 세인트루이스 연준) API로 가져옵니다.
// 시리즈 ID: DHHNGSP  https://fred.stlouisfed.org/series/DHHNGSP
export const henryHub: Collector = {
  code: "HENRY_HUB",

  missingConfig: () => (process.env.FRED_API_KEY ? null : "FRED_API_KEY 환경변수가 없습니다."),

  async collect(from, to) {
    const key = process.env.FRED_API_KEY!.trim();
    const params = new URLSearchParams({
      series_id: "DHHNGSP",
      api_key: key,
      file_type: "json",
      observation_start: from,
      observation_end: to,
      sort_order: "desc",
    });

    const json = (await fetchJson(
      `https://api.stlouisfed.org/fred/series/observations?${params}`,
      [key],
    )) as { observations?: { date?: unknown; value?: unknown }[] };

    if (!Array.isArray(json.observations)) {
      throw new Error(`FRED 응답 형식이 예상과 다릅니다: ${JSON.stringify(json).slice(0, 200)}`);
    }
    // 값은 문자열이고, 휴일 등 값이 없는 날은 "."로 옵니다. toPoint가 숫자가 아닌 값을 걸러 냅니다.
    return json.observations.map((o) => toPoint(o.date, o.value)).filter((p) => p !== null);
  },
};
