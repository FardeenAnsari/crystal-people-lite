"use client";

import { useState, useSyncExternalStore } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { ContainerDoors } from "@/components/graphics/containers";
import { Tile } from "@/components/yard-primitives";
import { cn, formatPeriod } from "@/lib/utils";

function subscribeReducedMotion(cb) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const SERIES = [
  { key: "output_quality", label: "Output quality", shortLabel: "Output", color: "#306f98", dash: undefined },
  { key: "attendance", label: "Attendance", shortLabel: "Attendance", color: "#287c42", dash: "6 4" },
  { key: "teamwork", label: "Teamwork", shortLabel: "Teamwork", color: "#ae3d3a", dash: "2 4" },
];

function BentoTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-[10px] border border-line bg-tile px-3 py-2.5 text-xs shadow-popover">
      <p className="font-display text-sm font-semibold text-ink">{label}</p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-strong">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums text-ink">{entry.value}/5</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScoreTrendChart({ reviews = [], className }) {
  const [hidden, setHidden] = useState({});
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true
  );
  const animateLines = !reducedMotion;

  const chartData = [...reviews].reverse().map((review) => ({
    period: formatPeriod(review.period, { short: true, omitYear: reviews.length <= 12 }),
    output_quality: review.output_quality,
    attendance: review.attendance,
    teamwork: review.teamwork,
  }));

  function toggleSeries(key) {
    setHidden((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <Tile motion className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
            Performance trend
          </h2>
          <p className="text-sm text-muted-text">
            Output quality, attendance, and teamwork over time (1 to 5 scale).
          </p>
        </div>

        {chartData.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle chart series">
            {SERIES.map((dim) => {
              const isHidden = Boolean(hidden[dim.key]);
              return (
                <button
                  key={dim.key}
                  type="button"
                  aria-pressed={!isHidden}
                  onClick={() => toggleSeries(dim.key)}
                  className={cn(
                    "t-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-xs font-medium",
                    isHidden
                      ? "border-line bg-frost text-muted-text opacity-60"
                      : "border-line bg-tile text-ink hover:bg-frost"
                  )}
                >
                  <span
                    className="inline-block h-0 w-3.5"
                    style={{
                      borderTop:
                        dim.key === "attendance"
                          ? `2px dashed ${dim.color}`
                          : dim.key === "teamwork"
                            ? `2px dotted ${dim.color}`
                            : `2px solid ${dim.color}`,
                    }}
                    aria-hidden="true"
                  />
                  {dim.shortLabel}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[10px] border border-dashed border-line bg-frost/60 py-10 text-center">
          <ContainerDoors paint="blue" ajar width={120} />
          <p className="font-display text-base font-semibold text-ink">No trend data yet</p>
          <p className="max-w-xs text-sm text-muted-text">
            Your chart updates once your manager logs your first monthly check-in.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div
            className="h-64 w-full min-w-0"
            role="img"
            aria-label={`Monthly trend across ${chartData.length} check-ins`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 14, right: 16, left: -18, bottom: 4 }}>
                <CartesianGrid stroke="#d5dce0" strokeDasharray="3 4" vertical={false} />
                <XAxis
                  dataKey="period"
                  padding={{ left: 10, right: 10 }}
                  tick={{ fill: "#626a6e", fontSize: 12 }}
                  axisLine={{ stroke: "#d5dce0" }}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#626a6e", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine y={3} stroke="#bac2c7" strokeDasharray="4 4" />
                <Tooltip content={<BentoTooltip />} />
                {SERIES.map((dim) =>
                  hidden[dim.key] ? null : (
                    <Line
                      key={dim.key}
                      type="monotone"
                      dataKey={dim.key}
                      name={dim.label}
                      stroke={dim.color}
                      strokeWidth={2.25}
                      strokeDasharray={dim.dash}
                      dot={{ r: 3.5, fill: dim.color, stroke: "#ffffff", strokeWidth: 1.5 }}
                      activeDot={{ r: 5.5, fill: dim.color, stroke: "#ffffff", strokeWidth: 2 }}
                      isAnimationActive={animateLines}
                      animationDuration={650}
                      animationEasing="ease-out"
                    />
                  )
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-text">
            Dashed line at 3 marks Meets expectations. Click legend tags to isolate a dimension.
          </p>
        </div>
      )}
    </Tile>
  );
}
