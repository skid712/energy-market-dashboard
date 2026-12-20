import { toPoint, type Collector } from "./types";
import type { Point } from "@/lib/types";

// 공공데이터포털: 한국전력거래소_계통한계가격 및 수요예측(하루전 발전계획용)
// https://apis.data.go.kr/B552115/SmpWithForecastDemand/getSmpWithForecastDemand
//
// 응답 특징:
// - 1시간 단위 행: date(YYYYMMDD), hour(1~24), areaName('육지'|'제주'), smp(원/kWh)
// - 하루 = 48행(24시간 × 육지/제주). 1페이지가 가장 최근이고, 하루전 계획이라 "내일" 값도 들어 있습니다.
// - 개발계정은 하루 호출 100회 제한 → 한 번 실행에 최대 2회만 호출합니다.
// 대시보드에는 육지 24시간 값의 산술평균(일평균)을 저장합니다.

const URL = "https://apis.data.go.kr/B552115/SmpWithForecastDemand/getSmpWithForecastDemand";
const ROWS_PER_PAGE = 1000; // 약 20일치
const MAX_PAGES = 2;

type SmpRow = { date?: unknown; hour?: unknown; areaName?: unknown; smp?: unknown };

function serviceKey() {
  const raw = process.env.DATA_GO_KR_API_KEY!.trim();
  // 포털은 Encoding/Decoding 두 가지 키를 줍니다. Encoding 키(%가 들어간 값)를 넣어도 되도록
  // 한 번 풀어 둔 뒤, 아래 URLSearchParams가 다시 한 번만 인코딩하게 합니다.
  return raw.includes("%") ? decodeURIComponent(raw) : raw;
}

async function fetchPage(pageNo: number): Promise<{ rows: SmpRow[]; totalCount: number }> {
  const params = new URLSearchParams({
    serviceKey: serviceKey(),
    pageNo: String(pageNo),
    numOfRows: String(ROWS_PER_PAGE),
    dataType: "JSON",
  });
  const res = await fetch(`${URL}?${params}`, { cache: "no-store", signal: AbortSignal.timeout(25_000) });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);

  // 인증키 오류 등은 dataType과 상관없이 XML로 오는 경우가 있어서, 먼저 JSON인지 확인합니다.
  let json: {
    response?: {
      header?: { resultCode?: string; resultMsg?: string };
      body?: { items?: { item?: SmpRow[] | SmpRow } | ""; totalCount?: number };
    };
  };
  try {
    json = JSON.parse(text);
  } catch {
    const reason = text.match(/<returnAuthMsg>(.*?)<\/returnAuthMsg>/)?.[1] ?? text.slice(0, 200);
    throw new Error(`공공데이터포털 오류: ${reason}`);
  }

  const header = json.response?.header;
  if (header?.resultCode !== "00") {
    throw new Error(`공공데이터포털 resultCode=${header?.resultCode}: ${header?.resultMsg}`);
  }
  const items = json.response?.body?.items;
  const item = items && typeof items === "object" ? items.item : undefined;
  const rows = Array.isArray(item) ? item : item ? [item] : [];
  return { rows, totalCount: Number(json.response?.body?.totalCount ?? rows.length) };
}

// 'YYYYMMDD' → 'YYYY-MM-DD'
const isoDate = (d: unknown) =>
  typeof d === "string" && /^\d{8}$/.test(d) ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}` : null;

export function dailyLandAverage(rows: SmpRow[], from: string): Point[] {
  const byDate = new Map<string, Map<number, number>>();
  for (const r of rows) {
    const date = isoDate(r.date);
    const hour = Number(r.hour);
    const smp = Number(r.smp);
    if (r.areaName !== "육지" || !date || date < from) continue;
    if (!Number.isInteger(hour) || hour < 1 || hour > 24 || !Number.isFinite(smp)) continue;
    if (!byDate.has(date)) byDate.set(date, new Map());
    byDate.get(date)!.set(hour, smp); // 같은 시간이 중복되면 마지막 값 사용
  }

  const points: Point[] = [];
  for (const [date, hours] of byDate) {
    if (hours.size !== 24) continue; // 24시간이 다 있는 날만 평균을 냅니다.
    const avg = [...hours.values()].reduce((a, b) => a + b, 0) / 24;
    const p = toPoint(date, Math.round(avg * 100) / 100);
    if (p) points.push(p);
  }
  return points.sort((a, b) => a.date.localeCompare(b.date));
}

export const smpLand: Collector = {
  code: "SMP_LAND",

  missingConfig: () =>
    process.env.DATA_GO_KR_API_KEY ? null : "DATA_GO_KR_API_KEY 환경변수가 없습니다.",

  async collect(from) {
    const rows: SmpRow[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      const { rows: pageRows, totalCount } = await fetchPage(page);
      rows.push(...pageRows);

      const dates = pageRows.map((r) => isoDate(r.date)).filter((d) => d !== null).sort();
      if (page === 1 && dates.length > 0 && dates.at(-1)! < from) {
        // 1페이지가 최신이라는 가정이 깨진 경우: 엉뚱한 옛날 데이터를 저장하지 않도록 멈춥니다.
        throw new Error(`1페이지의 최신 날짜(${dates.at(-1)})가 수집 시작일(${from})보다 이릅니다. 정렬 순서를 확인해 주세요.`);
      }
      const reachedFrom = dates.length > 0 && dates[0] <= from;
      if (pageRows.length === 0 || rows.length >= totalCount || reachedFrom) break;
    }
    return dailyLandAverage(rows, from);
  },
};
