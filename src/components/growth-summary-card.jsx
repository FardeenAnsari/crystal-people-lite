"use client";

import { useEffect, useState } from "react";
import { WarningCircle, CheckCircle, ArrowRight } from "@phosphor-icons/react";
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

  async function retryOnError() {
    setState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const response = await fetch("/api/ai/growth");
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
    <Tile motion tint="sky" className={cn("flex flex-col gap-4", className)}>
      <div className="border-b border-brand-200 pb-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-stencil text-[11px] tracking-[0.1em] text-brand-700">AI</span>
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-ink">Growth summary</h2>
          <Tag tone="sky">AI suggestion</Tag>
        </div>
        <p className="mt-1 text-sm text-muted-strong">Refreshes when a new review is saved.</p>
      </div>

      {state.loading ? (
        <div className="space-y-3" role="status" aria-label="Loading growth summary">
          <p className="t-shimmer text-sm font-medium">Reviewing your logged check-ins...</p>
          <div className="t-skeleton h-4 w-full rounded-[6px] bg-tile/80" />
          <div className="t-skeleton h-4 w-4/5 rounded-[6px] bg-tile/80" />
          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="t-skeleton h-24 rounded-[10px] bg-tile/80" />
            <div className="t-skeleton h-24 rounded-[10px] bg-tile/80" />
          </div>
        </div>
      ) : state.error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-attention-200 bg-tile px-4 py-3 text-sm">
          <span className="inline-flex items-center gap-2 text-ink">
            <WarningCircle className="h-4 w-4 shrink-0 text-status-attention" weight="regular" aria-hidden="true" />
            {state.error}
          </span>
          <Button variant="outline" size="sm" onClick={retryOnError}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="t-stream-in space-y-4">
          <p className="max-w-[70ch] text-[15px] leading-relaxed text-ink">{state.summary}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-[10px] border border-line bg-tile p-4">
              <p className="font-stencil text-[10.5px] uppercase tracking-[0.1em] text-status-good-text">Strengths</p>
              <ul className="mt-2.5 space-y-2">
                {state.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-ink">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-status-good" weight="regular" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[10px] border border-line bg-tile p-4">
              <p className="font-stencil text-[10.5px] uppercase tracking-[0.1em] text-brand-700">Next month</p>
              <ul className="mt-2.5 space-y-2">
                {state.nextMonthActions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-ink">
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-reefer-blue" weight="regular" aria-hidden="true" />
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
