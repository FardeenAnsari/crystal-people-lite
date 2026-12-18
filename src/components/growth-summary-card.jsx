"use client";

import { useEffect, useState } from "react";
import { RefreshCw, AlertTriangle, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HazardStripe, WaybillPerforation, Stamp } from "@/components/graphics/ornaments";
import { ReeferUnit } from "@/components/graphics/containers";
import { Plate, StencilLabel } from "@/components/yard-primitives";

export function GrowthSummaryCard({ reviewCount }) {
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
            error: data.error ?? "Could not load Inspector's report right now.",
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
          error: "Network error while loading report. Try again.",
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
          error: data.error ?? "Could not load Inspector's report right now.",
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
        error: "Network error while loading report. Try again.",
      }));
    }
  }

  if (reviewCount === 0) return null;

  return (
    <Plate className="overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b-2 border-steel-ink bg-rime px-5 py-3.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[0.04em] leading-none">
              Inspector&apos;s Report
            </h2>
            <StencilLabel tone="blue">AI suggestion</StencilLabel>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Strengths and next-month actions drawn only from your logged check-ins.
          </p>
        </div>

        <Button
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0"
          onClick={refreshGrowth}
          disabled={state.loading}
          aria-label="Refresh Inspector's report"
          title="Refresh report"
        >
          <RefreshCw className={`h-4 w-4 ${state.loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="p-5">
        {state.loading ? (
          <div className="flex items-center gap-4 py-3" role="status">
            <ReeferUnit size={50} spinning tempLabel="SCAN" />
            <div>
              <p className="font-display text-lg font-bold uppercase tracking-[0.05em]">
                Compiling report from manifest...
              </p>
              <p className="text-xs text-muted-foreground">Grounded in your check-in history.</p>
            </div>
          </div>
        ) : state.error ? (
          <div className="overflow-hidden rounded-[2px] border-2 border-steel-ink">
            <HazardStripe height={6} />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-warning-soft px-4 py-3 text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-steel-ink">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#9a6300]" aria-hidden="true" />
                {state.error}
              </span>
              <Button variant="steel" size="sm" onClick={refreshGrowth}>
                Try again
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="max-w-[68ch] text-[15px] leading-relaxed text-steel-ink">
                {state.summary}
              </p>
              <Stamp label={state.cached ? "FILED" : "FRESH"} tone="blue" className="hidden sm:inline-block" />
            </div>

            <WaybillPerforation />

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[2px] border-2 border-steel-ink bg-positive-soft/65 p-4">
                <p className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-positive">
                  Working well
                </p>
                <ul className="mt-2.5 space-y-2">
                  {state.strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-steel-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2px] border-2 border-steel-ink bg-accent-soft p-4">
                <p className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-reefer-blue">
                  Next-month focus
                </p>
                <ul className="mt-2.5 space-y-2">
                  {state.nextMonthActions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-steel-ink">
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-reefer-blue" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </Plate>
  );
}
