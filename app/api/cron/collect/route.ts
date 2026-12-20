import { revalidateTag } from "next/cache";
import { collectors } from "@/lib/collectors";
import { createSupabaseAdmin } from "@/lib/supabase-admin";

// Vercel Cron이 매일 이 주소(GET /api/cron/collect)를 호출합니다. (vercel.json 참고)
// 외부 API 여러 개를 부르므로 넉넉하게 최대 60초까지 실행을 허용합니다.
export const maxDuration = 60;

const LOOKBACK_DAYS = 30; // 매번 최근 30일을 다시 가져와 덮어씁니다. 빠진 날이 있어도 자동으로 채워집니다.

export async function GET(request: Request) {
  // 1) 아무나 이 주소를 호출하지 못하게 막기
  //    Vercel은 Cron을 실행할 때 "Authorization: Bearer <CRON_SECRET>" 헤더를 붙여 보냅니다.
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return Response.json({ error: "CRON_SECRET 환경변수가 없습니다." }, { status: 500 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseAdmin();
  if (!supabase) {
    return Response.json({ error: "SUPABASE_SECRET_KEY 환경변수가 없습니다." }, { status: 500 });
  }

  const to = new Date();
  const from = new Date(to.getTime() - LOOKBACK_DAYS * 86_400_000);
  const ymd = (d: Date) => d.toISOString().slice(0, 10);

  // 2) 지표별로 수집 → 저장. 하나가 실패해도 나머지는 계속 진행합니다.
  const results = await Promise.all(
    collectors.map(async (c) => {
      const missing = c.missingConfig();
      if (missing) return { code: c.code, status: "skipped", reason: missing };

      try {
        const points = await c.collect(ymd(from), ymd(to));
        if (points.length === 0) return { code: c.code, status: "empty" };

        const rows = points.map((p) => ({
          indicator_code: c.code,
          observed_on: p.date,
          value: p.value,
        }));
        // upsert: 같은 지표·같은 날짜가 이미 있으면 값을 덮어쓰고, 없으면 새로 넣습니다.
        const { error } = await supabase
          .from("indicator_values")
          .upsert(rows, { onConflict: "indicator_code,observed_on" });
        if (error) throw new Error(`Supabase 저장 실패: ${error.message}`);

        const latest = points.reduce((a, b) => (a.date > b.date ? a : b));
        return { code: c.code, status: "ok", saved: rows.length, latest };
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        console.error(`[collect] ${c.code} 실패:`, message);
        return { code: c.code, status: "error", error: message };
      }
    }),
  );

  // 3) 화면 캐시를 비워서 새 값이 바로 보이게 합니다.
  revalidateTag("indicators", "max");

  const ok = results.every((r) => r.status === "ok" || r.status === "skipped");
  console.log("[collect] 결과:", JSON.stringify(results));
  return Response.json({ ranAt: to.toISOString(), results }, { status: ok ? 200 : 500 });
}
