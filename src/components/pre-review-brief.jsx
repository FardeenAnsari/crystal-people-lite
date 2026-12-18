"use client";

import { useEffect, useState } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";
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
    <Tile tint="sky" className="space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-base font-semibold text-ink">Pre-review brief</h2>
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
          <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? "animate-spin" : ""}`} />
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
          <div className="h-3.5 w-full animate-pulse rounded-[5px] bg-tile/80" />
          <div className="h-3.5 w-11/12 animate-pulse rounded-[5px] bg-tile/80" />
          <div className="h-3.5 w-4/5 animate-pulse rounded-[5px] bg-tile/80" />
        </div>
      ) : state.error ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#e3c3ba] bg-tile px-3 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-status-attention" aria-hidden="true" />
            {state.error}
          </span>
          <Button variant="outline" size="sm" onClick={refreshBrief}>
            Try again
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {state.lines.map((line, index) => (
            <li key={`${line.label}-${index}`} className="text-sm leading-relaxed text-ink">
              <span className="font-semibold">{line.label}: </span>
              <span className="text-muted-strong">{line.text}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="border-t border-[#c8dbe8] pt-2.5 text-[11px] text-muted-strong">
        Numbers computed in code · {state.cached ? "Cached until reviews change." : "Generated from review history."}
      </p>
    </Tile>
  );
}
