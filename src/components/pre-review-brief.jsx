"use client";

import { useEffect, useState } from "react";
import { ArrowsClockwise, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tile, Tag } from "@/components/yard-primitives";

function DeltaTag({ label, stat }) {
  if (!stat) return null;
  const deltaText = stat.delta > 0 ? `+${stat.delta}` : String(stat.delta);
  const tone = stat.delta > 0 ? "sage" : stat.delta < 0 ? "clay" : "neutral";
  return (
    <Tag tone={tone} className="tabular-nums">
      {label} {stat.avg} ({deltaText})
    </Tag>
  );
}

export function PreReviewBrief({ employeeId, reviewCount }) {
  const [state, setState] = useState({
    loading: reviewCount > 0,
    error: "",
    lines: [],
    stats: null,
    cached: false,
  });

  useEffect(() => {
    if (reviewCount === 0) return;
    let active = true;

    async function fetchInitial() {
      try {
        const response = await fetch(
          `/api/ai/brief?employeeId=${encodeURIComponent(employeeId)}`
        );
        const data = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setState((prev) => ({
            ...prev,
            loading: false,
            stats: data.stats ?? prev.stats,
            error: data.error ?? "Could not load brief right now.",
          }));
          return;
        }
        setState({
          loading: false,
          error: "",
          lines: Array.isArray(data.lines) ? data.lines : [],
          stats: data.stats ?? null,
          cached: Boolean(data.cached),
        });
      } catch {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Network error loading brief. Try again.",
        }));
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [employeeId, reviewCount]);

  async function refreshBrief() {
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const response = await fetch(
        `/api/ai/brief?employeeId=${encodeURIComponent(employeeId)}&refresh=1`
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          stats: data.stats ?? prev.stats,
          error: data.error ?? "Could not load brief right now.",
        }));
        return;
      }
      setState({
        loading: false,
        error: "",
        lines: Array.isArray(data.lines) ? data.lines : [],
        stats: data.stats ?? null,
        cached: Boolean(data.cached),
      });
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: "Network error loading brief. Try again.",
      }));
    }
  }

  if (reviewCount === 0) return null;

  return (
    <Tile motion tint="sky" className="space-y-3.5">
      <div className="flex items-start justify-between gap-2 border-b border-brand-200 pb-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-stencil text-[11px] tracking-[0.1em] text-brand-700">AI</span>
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-ink">Pre-review brief</h2>
          <Tag tone="sky">AI suggestion</Tag>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0 bg-tile"
          onClick={refreshBrief}
          disabled={state.loading}
          aria-label="Refresh pre-review brief"
        >
          <ArrowsClockwise
            className={state.loading ? "t-spin h-3.5 w-3.5" : "h-3.5 w-3.5"}
            weight="regular"
          />
        </Button>
      </div>

      {state.stats ? (
        <div className="flex flex-wrap gap-1.5">
          <DeltaTag label="Output" stat={state.stats.output_quality} />
          <DeltaTag label="Attendance" stat={state.stats.attendance} />
          <DeltaTag label="Teamwork" stat={state.stats.teamwork} />
        </div>
      ) : null}

      {state.loading ? (
        <div className="space-y-2" role="status" aria-label="Loading brief">
          <p className="t-shimmer text-xs font-medium">Summarizing review history...</p>
          <div className="t-skeleton h-3.5 w-full rounded-[5px] bg-tile/80" />
          <div className="t-skeleton h-3.5 w-11/12 rounded-[5px] bg-tile/80" />
          <div className="t-skeleton h-3.5 w-4/5 rounded-[5px] bg-tile/80" />
        </div>
      ) : state.error ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-attention-200 bg-tile px-3 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <WarningCircle className="h-3.5 w-3.5 shrink-0 text-status-attention" weight="regular" aria-hidden="true" />
            {state.error}
          </span>
          <Button variant="outline" size="sm" onClick={refreshBrief}>
            Try again
          </Button>
        </div>
      ) : (
        <dl className="t-stream-in divide-y divide-brand-200">
          {state.lines.map((line, index) => (
            <div key={`${line.label}-${index}`} className="grid gap-1 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[112px_1fr] sm:gap-3">
              <dt className="pt-0.5 font-stencil text-[10.5px] uppercase leading-snug tracking-[0.08em] text-brand-700">
                {line.label}
              </dt>
              <dd className="text-sm leading-relaxed text-ink">{line.text}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="border-t border-brand-200 pt-2.5 text-[11px] text-muted-strong">
        Numbers computed in code · {state.cached ? "Cached until reviews change." : "Generated from review history."}
      </p>
    </Tile>
  );
}
