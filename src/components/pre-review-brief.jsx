"use client";

import { useEffect, useState } from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HazardStripe, WaybillPerforation } from "@/components/graphics/ornaments";
import { ReeferUnit } from "@/components/graphics/containers";
import { Plate, StencilLabel } from "@/components/yard-primitives";

function DeltaTag({ label, stat }) {
  if (!stat) return null;
  const deltaText = stat.delta > 0 ? `+${stat.delta}` : String(stat.delta);
  const tone = stat.delta > 0 ? "positive" : stat.delta < 0 ? "destructive" : "muted";
  return (
    <StencilLabel tone={tone} className="tabular-nums">
      {label} {stat.avg} ({deltaText})
    </StencilLabel>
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
            error: data.error ?? "Could not load Inspector's note right now.",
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
          error: "Network error loading note. Try again.",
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
          error: data.error ?? "Could not load Inspector's note right now.",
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
        error: "Network error loading note. Try again.",
      }));
    }
  }

  if (reviewCount === 0) return null;

  return (
    <Plate className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b-2 border-steel-ink bg-rime px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.05em] leading-none">
            Inspector&apos;s Note
          </h2>
          <StencilLabel tone="blue">AI suggestion</StencilLabel>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={refreshBrief}
          disabled={state.loading}
          aria-label="Refresh Inspector's note"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="space-y-3 p-4">
        {state.stats ? (
          <div className="flex flex-wrap gap-1.5">
            <DeltaTag label="O" stat={state.stats.output_quality} />
            <DeltaTag label="A" stat={state.stats.attendance} />
            <DeltaTag label="T" stat={state.stats.teamwork} />
          </div>
        ) : null}

        {state.loading ? (
          <div className="flex items-center gap-3 py-2" role="status">
            <ReeferUnit size={42} spinning tempLabel="AI" />
            <p className="text-xs font-medium text-muted-foreground">Reading prior manifests...</p>
          </div>
        ) : state.error ? (
          <div className="overflow-hidden rounded-[2px] border-2 border-steel-ink">
            <HazardStripe height={5} />
            <div className="flex flex-wrap items-center justify-between gap-2 bg-warning-soft px-3 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#9a6300]" aria-hidden="true" />
                {state.error}
              </span>
              <Button variant="steel" size="sm" onClick={refreshBrief}>
                Try again
              </Button>
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {state.lines.map((line, index) => (
              <li key={`${line.label}-${index}`} className="text-xs leading-relaxed text-steel-ink">
                <span className="font-display text-sm font-bold uppercase tracking-[0.04em]">
                  {line.label}:{" "}
                </span>
                <span>{line.text}</span>
              </li>
            ))}
          </ul>
        )}

        <WaybillPerforation />
        <p className="font-stencil text-[10px] tracking-[0.08em] uppercase text-muted-foreground">
          Computed stats verified in code · {state.cached ? "Cached" : "Generated"}
        </p>
      </div>
    </Plate>
  );
}
