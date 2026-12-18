"use client";

import { useEffect, useState } from "react";
import { Sparkles, RefreshCw, AlertCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function DeltaChip({ label, stat }) {
  if (!stat) return null;
  const deltaText = stat.delta > 0 ? `+${stat.delta}` : String(stat.delta);
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground">
      {label} <strong className="font-semibold text-foreground">{stat.avg} avg</strong>
      <span className={stat.delta > 0 ? "text-positive" : stat.delta < 0 ? "text-destructive" : ""}>
        ({deltaText})
      </span>
    </span>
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
          error: "Network error while loading brief. Try again.",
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
        error: "Network error while loading brief. Try again.",
      }));
    }
  }

  if (reviewCount === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="border-b border-border pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            <CardTitle className="text-sm">Pre-review brief</CardTitle>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="accent">AI suggestion</Badge>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={refreshBrief}
              disabled={state.loading}
              aria-label="Refresh pre-review brief"
              title="Refresh brief"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-4">
        {state.stats ? (
          <div className="flex flex-wrap gap-1.5">
            <DeltaChip label="Output" stat={state.stats.output_quality} />
            <DeltaChip label="Attendance" stat={state.stats.attendance} />
            <DeltaChip label="Teamwork" stat={state.stats.teamwork} />
          </div>
        ) : null}

        {state.loading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-10/12" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : state.error ? (
          <div className="flex items-start justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              <span>{state.error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={refreshBrief}>
              Try again
            </Button>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {state.lines.map((line, index) => (
              <li key={`${line.label}-${index}`} className="text-xs leading-relaxed">
                <span className="font-semibold text-foreground">{line.label}: </span>
                <span className="text-muted-foreground">{line.text}</span>
              </li>
            ))}
          </ul>
        )}

        <p className="border-t border-border pt-2.5 text-[11px] text-muted-foreground">
          Numbers are computed from logged reviews. {state.cached ? "Cached until reviews change." : "Generated from review history."}
        </p>
      </CardContent>
    </Card>
  );
}
