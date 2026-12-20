import { IndicatorChart } from "@/components/indicator-chart";
import { getDashboardData } from "@/lib/indicators";
import type { DashboardData, Indicator } from "@/lib/types";

function IndicatorCard({ indicator }: { indicator: Indicator }) {
  const latest = indicator.series.at(-1);
  const previous = indicator.series.at(-2);

  if (!latest) {
    return (
      <article className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{indicator.name}</h2>
        <p className="mt-2 text-sm text-zinc-500">아직 값이 없습니다.</p>
      </article>
    );
  }

  const diff = previous ? latest.value - previous.value : 0;
  const pct = previous ? (diff / previous.value) * 100 : 0;
  const up = diff > 0;
  const flat = diff === 0;

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {indicator.name}
      </h2>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tabular-nums">
          {latest.value.toLocaleString("ko-KR")}
        </span>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {indicator.unit}
        </span>
      </p>
      {previous && (
        <p
          className={`mt-1 font-mono text-sm tabular-nums ${
            flat
              ? "text-zinc-500"
              : up
                ? "text-red-600 dark:text-red-400"
                : "text-blue-600 dark:text-blue-400"
          }`}
        >
          {flat ? "변동 없음" : `${up ? "▲" : "▼"} ${Math.abs(diff).toFixed(2)} (${up ? "+" : ""}${pct.toFixed(2)}%)`}
          <span className="ml-1 font-sans text-zinc-500 dark:text-zinc-400">
            전일 대비
          </span>
        </p>
      )}

      <IndicatorChart series={indicator.series} unit={indicator.unit} label={indicator.name} />

      <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
        {indicator.source} · {latest.date} 기준
      </p>
    </article>
  );
}

function DataNotice({ data }: { data: DashboardData }) {
  const message =
    data.origin === "supabase" ? (
      <>
        <strong>Supabase</strong>에서 읽어 온 값입니다. 지금은 SQL로 직접 넣은{" "}
        <strong>연습용 값</strong>이며 실제 시세가 아닙니다. 3주차에 실제 데이터를
        자동으로 모으도록 바꿉니다.
      </>
    ) : data.reason === "not-configured" ? (
      <>
        Supabase 접속 정보(환경변수)가 아직 없어서 <strong>샘플 값</strong>을
        보여 주고 있습니다. 실제 시세가 아닙니다.
      </>
    ) : (
      <>
        Supabase에서 값을 읽지 못해 <strong>샘플 값</strong>을 보여 주고
        있습니다. 실제 시세가 아닙니다. 서버 로그를 확인해 주세요.
      </>
    );

  return (
    <div
      role="note"
      className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
    >
      {message}
    </div>
  );
}

export default async function Home() {
  const data = await getDashboardData();

  // Vercel이 배포할 때 자동으로 넣어 주는 시스템 환경변수입니다.
  // 로컬에서는 값이 없으므로 "local"로 표시됩니다.
  const env = process.env.VERCEL_ENV ?? "local";
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 dark:bg-black">
      <main className="w-full max-w-5xl px-6 py-12">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">
            전력·LNG 시장지표 대시보드
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            매일 아침 확인하는 시장지표를 한 화면에 모아 봅니다.
          </p>
        </header>

        <DataNotice data={data} />

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.indicators.map((indicator) => (
            <IndicatorCard key={indicator.code} indicator={indicator} />
          ))}
        </section>

        <footer className="mt-12 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          배포 환경: <span className="font-mono">{env}</span>
          {commit && (
            <>
              {" "}· 커밋: <span className="font-mono">{commit}</span>
            </>
          )}
          {" "}· 데이터: <span className="font-mono">{data.origin}</span>
        </footer>
      </main>
    </div>
  );
}
