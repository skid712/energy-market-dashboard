import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseClient } from "./supabase";
import { sampleIndicators } from "./sample-indicators";
import type { DashboardData, Indicator } from "./types";

const DAYS = 30;

type IndicatorRow = {
  code: string;
  name: string;
  unit: string;
  source: string;
  indicator_values: { observed_on: string; value: number | string }[];
};

export async function getDashboardData(): Promise<DashboardData> {
  "use cache";
  // 결과를 잠깐 저장해 두고 재사용합니다. 'minutes'는 약 1분마다 새로 읽습니다.
  // SQL Editor에서 값을 넣고 1분쯤 뒤 새로고침하면 화면에 반영됩니다.
  cacheLife("minutes");
  // Cron이 새 값을 저장한 뒤 revalidateTag("indicators")로 이 캐시를 바로 비울 수 있게 이름표를 붙입니다.
  cacheTag("indicators");

  const supabase = createSupabaseClient();
  if (!supabase) {
    return { origin: "sample", reason: "not-configured", indicators: sampleIndicators };
  }

  // indicators 테이블과, 외래키로 연결된 indicator_values를 한 번에 가져옵니다.
  // 값은 최근 날짜부터 DAYS개만 가져온 뒤 아래에서 오래된 순으로 뒤집습니다.
  const { data, error } = await supabase
    .from("indicators")
    .select("code, name, unit, source, indicator_values(observed_on, value)")
    .order("sort_order")
    .order("observed_on", { referencedTable: "indicator_values", ascending: false })
    .limit(DAYS, { referencedTable: "indicator_values" })
    .overrideTypes<IndicatorRow[], { merge: false }>();

  if (error) {
    console.error("Supabase 조회 실패:", error.message);
    return { origin: "sample", reason: "error", indicators: sampleIndicators };
  }

  const indicators: Indicator[] = data.map((row) => ({
    code: row.code,
    name: row.name,
    unit: row.unit,
    source: row.source,
    series: row.indicator_values
      .map((v) => ({ date: v.observed_on, value: Number(v.value) }))
      .reverse(),
  }));

  return { origin: "supabase", indicators };
}
