"use client";

import { useEffect, useState } from "react";
import { RefreshCw, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tile, Tag } from "@/components/yard-primitives";
import { cn } from "@/lib/utils";

export function GrowthSummaryCard({ reviewCount, className }) {
  const [state, setState] = useState({
    loading: reviewCount > 0,
    error: "",
    summary: "",
    strengths: [],
    nextMonthActions: [],
    cached: false,
  });

  useEffect(() => {
    if (reviewCount === 0) return;
    let active = true;

    async function fetchInitial() {
      try {
        const response = await fetch("/api/ai/growth");
        const data = await response.json().catch(() => ({}));
        if (!active) return;
        if (!response.ok) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: data.error ?? "Could not load your growth summary right now.",
          }));
          return;
        }
        setState({
          loading: false,
          error: "",
          summary: data.summary ?? "",
          strengths: Array.isArray(data.strengths) ? data.strengths : [],
          nextMonthActions: Array.isArray(data.nextMonthActions) ? data.nextMonthActions : [],
          cached: Boolean(data.cached),
        });
      } catch {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "Network error while loading your summary. Try again.",
        }));
      }
    }

    fetchInitial();
    return () => {
      active = false;
    };
  }, [reviewCount]);

  async function refreshGrowth() {
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const response = await fetch("/api/ai/growth?refresh=1");
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: data.error ?? "Could not load your growth summary right now.",
        }));
        return;
      }
      setState({
        loading: false,
        error: "",
        summary: data.summary ?? "",
        strengths: Array.isArray(data.strengths) ? data.strengths : [],
        nextMonthActions: Array.isArray(data.nextMonthActions) ? data.nextMonthActions : [],
        cached: Boolean(data.cached),
      });
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: "Network error while loading your summary. Try again.",
      }));
    }
  }

  if (reviewCount === 0) return null;

  return (
    <Tile tint="sand" className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
              Growth summary
            </h2>
            <Tag tone="sky">AI suggestion</Tag>
          </div>
          <p className="mt-0.5 text-sm text-muted-strong">
            Grounded only in your logged check-ins.
          </p>
        </div>

        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 bg-tile"
          onClick={refreshGrowth}
          disabled={state.loading}
          aria-label="Refresh growth summary"
          title="Refresh growth summary"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {state.loading ? (
        <div className="space-y-3" role="status" aria-label="Loading growth summary">
          <div className="h-4 w-full animate-pulse rounded-[6px] bg-tile/80" />
          <div className="h-4 w-4/5 animate-pulse rounded-[6px] bg-tile/80" />
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="h-24 animate-pulse rounded-[10px] bg-tile/80" />
            <div className="h-24 animate-pulse rounded-[10px] bg-tile/80" />
          </div>
        </div>
      ) : state.error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e3c3ba] bg-tile px-4 py-3 text-sm">
          <span className="inline-flex items-center gap-2 text-ink">
            <AlertCircle className="h-4 w-4 shrink-0 text-status-attention" aria-hidden="true" />
            {state.error}
          </span>
          <Button variant="outline" size="sm" onClick={refreshGrowth}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="max-w-[70ch] text-[15px] leading-relaxed text-ink">{state.summary}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[10px] border border-line bg-tile p-4">
              <p className="text-xs font-semibold text-status-good-text">Strengths</p>
              <ul className="mt-2.5 space-y-2">
                {state.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-ink">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-good" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[10px] border border-line bg-tile p-4">
              <p className="text-xs font-semibold text-reefer-blue">Next-month actions</p>
              <ul className="mt-2.5 space-y-2">
                {state.nextMonthActions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-ink">
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-reefer-blue" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Tile>
  );
}
