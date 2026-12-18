"use client";

import { useEffect, useState } from "react";
import { Sparkles, RefreshCw, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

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

  if (reviewCount === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="border-b border-border pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              <CardTitle>Your growth summary</CardTitle>
            </div>
            <CardDescription className="mt-0.5">
              Strengths and practical next steps drawn only from your check-ins.
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge variant="accent">AI suggestion</Badge>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={refreshGrowth}
              disabled={state.loading}
              aria-label="Refresh growth summary"
              title="Refresh growth summary"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${state.loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        {state.loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="grid gap-3 pt-2 md:grid-cols-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        ) : state.error ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              <span>{state.error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={refreshGrowth}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <p className="max-w-[70ch] text-sm leading-relaxed text-foreground">
              {state.summary}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-border bg-positive-soft/40 p-4">
                <p className="text-xs font-semibold text-positive">What is working well</p>
                <ul className="space-y-2">
                  {state.strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 rounded-lg border border-border bg-accent-soft/60 p-4">
                <p className="text-xs font-semibold text-accent">Next-month focus</p>
                <ul className="space-y-2">
                  {state.nextMonthActions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm leading-snug text-foreground">
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
