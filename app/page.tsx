import { sampleIndicators, type Indicator } from "@/lib/sample-indicators";

function IndicatorCard({ indicator }: { indicator: Indicator }) {
  const diff = indicator.value - indicator.previous;
  const pct = (diff / indicator.previous) * 100;
  const up = diff > 0;
  const flat = diff === 0;

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {indicator.name}
      </h2>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tabular-nums">
          {indicator.value.toLocaleString("ko-KR")}
        </span>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {indicator.unit}
        </span>
      </p>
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
      <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
        {indicator.source} · {indicator.asOf} 기준
      </p>
    </article>
  );
}

export default function Home() {
  // Vercel이 배포할 때 자동으로 넣어 주는 시스템 환경변수입니다.
  // 로컬에서는 값이 없으므로 "local"로 표시됩니다.
  const env = process.env.VERCEL_ENV ?? "local";
  const commit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);

  return (
    <div className="flex flex-1 justify-center bg-zinc-50 dark:bg-black">
      <main className="w-full max-w-4xl px-6 py-12">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">
            전력·LNG 시장지표 대시보드
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            매일 아침 확인하는 시장지표를 한 화면에 모아 봅니다.
          </p>
        </header>

        <div
          role="note"
          className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
        >
          지금 보이는 숫자는 화면 확인용 <strong>샘플 값</strong>이며 실제 시세가
          아닙니다. 2주차에 Supabase에서 데이터를 읽어 오도록 바꿉니다.
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleIndicators.map((indicator) => (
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
        </footer>
      </main>
    </div>
  );
}
