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
import { TrendingUp } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DIMENSIONS, cn, formatPeriod } from "@/lib/utils";

const LINE_STYLES = {
  output_quality: undefined,
  attendance: "6 3",
  teamwork: "2 3",
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2.5 text-xs shadow-card">
      <p className="font-semibold text-foreground">{label}</p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums text-foreground">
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

  const chartData = [...reviews]
    .reverse()
    .map((review) => ({
      period: formatPeriod(review.period, { short: true, omitYear: reviews.length <= 12 }),
      fullPeriod: formatPeriod(review.period),
      output_quality: review.output_quality,
      attendance: review.attendance,
      teamwork: review.teamwork,
    }));

  function toggleSeries(key) {
    setHidden((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Score trend over time</CardTitle>
            <CardDescription className="mt-0.5">
              Monthly ratings across output quality, attendance, and teamwork (1–5 scale).
            </CardDescription>
          </div>
          {chartData.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle chart series">
              {DIMENSIONS.map((dim) => {
                const isHidden = Boolean(hidden[dim.key]);
                return (
                  <button
                    key={dim.key}
                    type="button"
                    aria-pressed={!isHidden}
                    onClick={() => toggleSeries(dim.key)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-opacity duration-150",
                      isHidden
                        ? "border-border bg-muted text-muted-foreground opacity-60"
                        : "border-border bg-card text-foreground hover:bg-muted/50"
                    )}
                  >
                    <span
                      className="inline-block h-0.5 w-3.5"
                      style={{
                        backgroundColor: dim.color,
                        borderTop:
                          dim.key === "attendance"
                            ? `2px dashed ${dim.color}`
                            : dim.key === "teamwork"
                              ? `2px dotted ${dim.color}`
                              : undefined,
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
      </CardHeader>

      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-6 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <TrendingUp className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No score history yet</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Your monthly trend lines will appear here after your manager logs your first check-in.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="h-64 w-full min-w-0" role="img" aria-label={`Monthly trend across ${chartData.length} check-in${chartData.length === 1 ? "" : "s"}`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 14, right: 16, left: -16, bottom: 4 }}>
                  <CartesianGrid stroke="#e6ecf2" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="period"
                    padding={{ left: 10, right: 10 }}
                    tick={{ fill: "#526277", fontSize: 12 }}
                    axisLine={{ stroke: "#dce3ec" }}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fill: "#526277", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={3} stroke="#cbd5e1" strokeDasharray="4 4" />
                  <Tooltip content={<ChartTooltip />} />
                  {DIMENSIONS.map((dim) =>
                    hidden[dim.key] ? null : (
                      <Line
                        key={dim.key}
                        type="monotone"
                        dataKey={dim.key}
                        name={dim.label}
                        stroke={dim.color}
                        strokeWidth={2}
                        strokeDasharray={LINE_STYLES[dim.key]}
                        dot={{ r: 3.5, fill: dim.color, strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: dim.color, stroke: "#ffffff", strokeWidth: 2 }}
                        isAnimationActive={false}
                      />
                    )
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
            {chartData.length === 1 ? (
              <p className="text-xs text-muted-foreground">
                One check-in recorded so far. Trend lines connect once next month&apos;s review is added.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Dashed line at 3 marks Meets expectations. Click legend pills to isolate a dimension.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
