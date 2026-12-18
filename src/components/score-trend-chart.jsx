"use client";

import { useState } from "react";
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
import { Plate } from "@/components/yard-primitives";
import { cn, formatPeriod } from "@/lib/utils";

const YARD_SERIES = [
  { key: "output_quality", label: "Output quality", shortLabel: "Output", color: "#b3392b", dash: undefined },
  { key: "attendance", label: "Attendance", shortLabel: "Attendance", color: "#2c6b9e", dash: "7 4" },
  { key: "teamwork", label: "Teamwork", shortLabel: "Teamwork", color: "#156641", dash: "2 4" },
];

function LcdTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="lcd-screen rounded-[2px] border-2 border-hivis-yellow px-3 py-2.5 text-xs plate-shadow-sm">
      <p className="font-stencil text-[10px] tracking-[0.12em] uppercase text-hivis-yellow">
        {label}
      </p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 font-sans text-frost-paper">
              <span
                className="inline-block h-2 w-2 rounded-[1px]"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-lcd text-sm font-bold text-lcd-green tabular-nums">
              {entry.value}/5
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ScoreTrendChart({ reviews = [] }) {
  const [hidden, setHidden] = useState({});

  const chartData = [...reviews].reverse().map((review) => ({
    period: formatPeriod(review.period, { short: true, omitYear: reviews.length <= 12 }).toUpperCase(),
    output_quality: review.output_quality,
    attendance: review.attendance,
    teamwork: review.teamwork,
  }));

  function toggleSeries(key) {
    setHidden((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <Plate className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b-2 border-steel-ink bg-rime px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-[0.04em] leading-none">
            Unit Telemetry Log
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Monthly ratings on 1–5 scale. Graph line at 3 marks Meets expectations.
          </p>
        </div>

        {chartData.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle chart series">
            {YARD_SERIES.map((dim) => {
              const isHidden = Boolean(hidden[dim.key]);
              return (
                <button
                  key={dim.key}
                  type="button"
                  aria-pressed={!isHidden}
                  onClick={() => toggleSeries(dim.key)}
                  className={cn(
                    "inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[2px] border-2 border-steel-ink px-2.5 py-1 font-stencil text-[10px] tracking-[0.08em] uppercase transition-opacity",
                    isHidden
                      ? "bg-frost-paper text-muted-foreground opacity-55"
                      : "bg-manifest-paper text-steel-ink plate-shadow-sm"
                  )}
                >
                  <span
                    className="inline-block h-0 w-4"
                    style={{
                      borderTop:
                        dim.key === "attendance"
                          ? `2.5px dashed ${dim.color}`
                          : dim.key === "teamwork"
                            ? `2.5px dotted ${dim.color}`
                            : `2.5px solid ${dim.color}`,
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

      <div className="p-4 sm:p-5">
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
            <ContainerDoors paint="blue" ajar width={140} />
            <p className="font-display text-xl font-extrabold uppercase tracking-[0.04em]">
              No readings logged yet
            </p>
            <p className="max-w-xs text-sm text-muted-foreground">
              Telemetry starts once your manager records your first monthly check-in.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div
              className="h-64 w-full min-w-0 rounded-[2px] border-2 border-steel-ink bg-[#f8faf9] p-2"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(18,23,26,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(18,23,26,0.06) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
              role="img"
              aria-label={`Monthly trend across ${chartData.length} check-ins`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 14, right: 16, left: -18, bottom: 4 }}>
                  <CartesianGrid stroke="#8b969c" strokeOpacity={0.35} strokeDasharray="3 4" vertical={false} />
                  <XAxis
                    dataKey="period"
                    padding={{ left: 10, right: 10 }}
                    tick={{ fill: "#12171a", fontSize: 11, fontWeight: 700, fontFamily: "var(--font-stencil)" }}
                    axisLine={{ stroke: "#12171a", strokeWidth: 2 }}
                    tickLine={{ stroke: "#12171a" }}
                    dy={6}
                  />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fill: "#12171a", fontSize: 12, fontWeight: 700, fontFamily: "var(--font-lcd)" }}
                    axisLine={{ stroke: "#12171a", strokeWidth: 2 }}
                    tickLine={{ stroke: "#12171a" }}
                  />
                  <ReferenceLine y={3} stroke="#f0b400" strokeWidth={2} strokeDasharray="6 4" />
                  <Tooltip content={<LcdTooltip />} />
                  {YARD_SERIES.map((dim) =>
                    hidden[dim.key] ? null : (
                      <Line
                        key={dim.key}
                        type="linear"
                        dataKey={dim.key}
                        name={dim.label}
                        stroke={dim.color}
                        strokeWidth={2.75}
                        strokeDasharray={dim.dash}
                        dot={{ r: 4, fill: dim.color, stroke: "#12171a", strokeWidth: 1.5 }}
                        activeDot={{ r: 6, fill: dim.color, stroke: "#f0b400", strokeWidth: 2 }}
                        isAnimationActive={false}
                      />
                    )
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="font-stencil text-[10px] tracking-[0.1em] uppercase text-muted-foreground">
              {chartData.length === 1
                ? "Single checkpoint logged · line connects on next cycle"
                : "Click legend tags to isolate dimension · yellow dashed line = 3 meets expectations"}
            </p>
          </div>
        )}
      </div>
    </Plate>
  );
}
