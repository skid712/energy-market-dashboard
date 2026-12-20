"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Point } from "@/lib/types";

// 지표 하나의 최근 추이를 보여 주는 작은 선 그래프입니다.
// 마우스를 올리거나, 그래프에 포커스(Tab)한 뒤 ←/→ 키로 날짜별 값을 볼 수 있습니다.

const W = 300; // viewBox 기준 크기 (실제 화면에서는 카드 폭에 맞춰 늘어납니다)
const H = 80;

type Props = { series: Point[]; unit: string; label: string };

export function IndicatorChart({ series, unit, label }: Props) {
  const [active, setActive] = useState<number | null>(null);

  if (series.length < 2) {
    return <p className="mt-4 text-xs text-zinc-500">그래프를 그리기에 데이터가 부족합니다.</p>;
  }

  const values = series.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.1 || 1;
  const lo = min - pad;
  const hi = max + pad;

  const x = (i: number) => (i / (series.length - 1)) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const path = series.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(p.value).toFixed(2)}`).join(" ");

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    setActive(Math.round(ratio * (series.length - 1)));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = series.length - 1;
    if (e.key === "ArrowLeft") setActive((a) => Math.max((a ?? last) - 1, 0));
    else if (e.key === "ArrowRight") setActive((a) => Math.min((a ?? last) + 1, last));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const point = active === null ? null : series[active];
  const leftPct = active === null ? 0 : (active / (series.length - 1)) * 100;
  const topPct = point ? (y(point.value) / H) * 100 : 0;
  // 툴팁이 카드 밖으로 나가지 않도록 양 끝에서는 정렬 기준을 바꿉니다.
  const tooltipShift = leftPct < 20 ? "0%" : leftPct > 80 ? "-100%" : "-50%";
  const fmt = (v: number) => v.toLocaleString("ko-KR", { maximumFractionDigits: 2 });

  return (
    <div className="mt-4">
      <div className="flex gap-2">
        {/* y축: 최댓값·최솟값만 흐리게 표시 */}
        <div className="flex w-12 shrink-0 flex-col justify-between py-0.5 text-right font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
          <span>{fmt(max)}</span>
          <span>{fmt(min)}</span>
        </div>

        <div
          className="relative h-20 flex-1 cursor-crosshair touch-none rounded outline-none focus-visible:ring-2 focus-visible:ring-[var(--series-1)]"
          tabIndex={0}
          role="img"
          aria-label={`${label} 최근 ${series.length}일 추이. ${series[0].date} ${fmt(series[0].value)}${unit}에서 ${series.at(-1)!.date} ${fmt(series.at(-1)!.value)}${unit}. 좌우 화살표로 날짜별 값을 볼 수 있습니다.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive((a) => a ?? series.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={onKey}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
            {/* 최댓값·최솟값 위치의 흐린 가이드선 */}
            <line x1="0" x2={W} y1={y(max)} y2={y(max)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line x1="0" x2={W} y1={y(min)} y2={y(min)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d={path} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {point && (
            <>
              {/* 세로 기준선(crosshair)과 현재 점 */}
              <div className="pointer-events-none absolute inset-y-0 w-px bg-zinc-400 dark:bg-zinc-500" style={{ left: `${leftPct}%` }} />
              <div
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[var(--series-1)] dark:border-zinc-900"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              />
              {/* 툴팁: 값이 크게, 날짜가 작게 */}
              <div
                className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 shadow-sm dark:border-zinc-700 dark:bg-zinc-800"
                style={{ left: `${leftPct}%`, transform: `translate(${tooltipShift}, -100%)` }}
                aria-live="polite"
              >
                <span className="font-mono text-sm font-semibold tabular-nums">{fmt(point.value)}</span>
                <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-400">{unit}</span>
                <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">{point.date}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* x축: 시작일·마지막 날짜 */}
      <div className="ml-14 mt-1 flex justify-between font-mono text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
        <span>{series[0].date.slice(5)}</span>
        <span>{series.at(-1)!.date.slice(5)}</span>
      </div>

      {/* 표로 보기: 그래프를 볼 수 없는 경우에도 값을 확인할 수 있게 */}
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
          표로 보기
        </summary>
        <div className="mt-2 max-h-48 overflow-y-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-zinc-500 dark:text-zinc-400">
                <th className="py-1 font-medium">날짜</th>
                <th className="py-1 text-right font-medium">값 ({unit})</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {[...series].reverse().map((p) => (
                <tr key={p.date} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="py-1">{p.date}</td>
                  <td className="py-1 text-right">{fmt(p.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
