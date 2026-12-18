"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2,
  AlertTriangle,
  ArrowRight,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import {
  HazardStripe,
  Stamp,
  WaybillPerforation,
} from "@/components/graphics/ornaments";
import { ReeferUnit } from "@/components/graphics/containers";
import { LcdReadout, Plate, StencilLabel } from "@/components/yard-primitives";
import { ScoreSelector } from "@/components/score-selector";
import { cn, formatPeriod } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Scores" },
  { id: 2, label: "Notes" },
  { id: 3, label: "AI check" },
  { id: 4, label: "Submit" },
];

const FLAG_TONES = {
  vague: "warning",
  personality: "destructive",
  mismatch: "destructive",
  other: "muted",
};

export function ReviewForm({ employee, period, existingReview, nextPending }) {
  const router = useRouter();
  const [scores, setScores] = useState({
    output_quality: existingReview?.output_quality ?? 3,
    attendance: existingReview?.attendance ?? 3,
    teamwork: existingReview?.teamwork ?? 3,
  });
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [justLogged, setJustLogged] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [dismissedFlags, setDismissedFlags] = useState({});

  const monthLabel = formatPeriod(period);
  const averageNum = (scores.output_quality + scores.attendance + scores.teamwork) / 3;
  const average = averageNum.toFixed(1);
  const lcdTone = averageNum >= 4 ? "green" : averageNum >= 3 ? "amber" : "red";
  const isEditing = Boolean(existingReview);

  const activeStep = justLogged
    ? 4
    : suggestion
      ? 3
      : comment.trim().length >= 10
        ? 2
        : 1;

  async function handleImproveWithAi() {
    setAiError("");
    setError("");
    setDismissedFlags({});

    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      setAiError("Write a short rough note first so AI has something to inspect.");
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/improve-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: employee.name,
          scores,
          notes: trimmed,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setAiError(data.error ?? "AI Copilot is temporarily unavailable.");
        return;
      }

      setSuggestion({
        draft: data.draft ?? "",
        flags: Array.isArray(data.flags) ? data.flags : [],
        scoreMismatch: Boolean(data.scoreMismatch),
        mismatchNote: data.mismatchNote ?? "",
      });
    } catch {
      setAiError("Network error reaching AI Copilot. Try again.");
    } finally {
      setAiLoading(false);
    }
  }

  function applyDraft() {
    if (!suggestion?.draft?.trim()) return;
    setComment(suggestion.draft.trim());
    setSuggestion(null);
    toast.success("AI draft copied to waybill. Edit before submitting.");
  }

  function handleDismissFlag(index) {
    setDismissedFlags((prev) => ({ ...prev, [index]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmed = comment.trim();
    if (trimmed.length < 10) {
      setError("Write at least 10 characters of specific feedback.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: employee.id,
          period,
          output_quality: scores.output_quality,
          attendance: scores.attendance,
          teamwork: scores.teamwork,
          comment: trimmed,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Could not save review. Try again.");
        return;
      }

      const tagNote = data.aiTagsStatus === "applied" ? " AI tags added." : "";
      setJustLogged(true);
      setSuggestion(null);
      toast.success(
        isEditing
          ? `${monthLabel} manifest updated for ${employee.name}.${tagNote}`
          : `${monthLabel} manifest logged for ${employee.name}.${tagNote}`
      );
      router.refresh();
    } catch {
      setError("Network error while saving review. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Plate>
      {/* Dark manifest header + live LCD overall */}
      <div className="border-b-2 border-steel-ink bg-steel-ink px-5 py-4 text-frost-paper">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-black uppercase leading-none tracking-[0.04em]">
              {monthLabel} <span className="whitespace-nowrap">Check-in</span>
            </h2>
            <p className="text-xs text-rime">
              {isEditing
                ? "Editing logged manifest for this unit."
                : "Score all three dimensions and enter specific, observable remarks."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {justLogged || isEditing ? (
              <Stamp
                label={justLogged ? "LOGGED" : "FILED"}
                tone="green"
                animate={justLogged}
                className="bg-steel-ink border-lcd-green text-lcd-green"
              />
            ) : null}
            <LcdReadout label="Live Avg" value={average} unit="/5" tone={lcdTone} size="lg" />
          </div>
        </div>

        {/* 4-step stepper */}
        <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Review progress steps">
          {STEPS.map((step) => {
            const done = activeStep > step.id;
            const current = activeStep === step.id;
            return (
              <li
                key={step.id}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-[2px] border px-2 py-1.5 font-stencil text-[10px] tracking-[0.08em] uppercase",
                  current
                    ? "border-hivis-yellow bg-hivis-yellow text-steel-ink"
                    : done
                      ? "border-lcd-green/60 bg-steel-panel text-lcd-green"
                      : "border-lockbar-steel/35 bg-steel-panel text-[#b8c4c9]"
                )}
              >
                <span>{step.id}</span>
                <span className="text-[9px] sm:text-[10px]">
                  {step.id === 3 ? (
                    <>
                      <span className="sm:hidden">AI</span>
                      <span className="hidden sm:inline">AI check</span>
                    </>
                  ) : step.id === 4 ? (
                    <>
                      <span className="sm:hidden">Log</span>
                      <span className="hidden sm:inline">Submit</span>
                    </>
                  ) : (
                    step.label
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-5" noValidate>
        {/* Step 1: Mechanical score keys */}
        <div className="space-y-5">
          <ScoreSelector
            id="output-quality"
            label="Output quality"
            value={scores.output_quality}
            onChange={(val) => setScores((prev) => ({ ...prev, output_quality: val }))}
            disabled={submitting}
          />
          <ScoreSelector
            id="attendance"
            label="Attendance"
            value={scores.attendance}
            onChange={(val) => setScores((prev) => ({ ...prev, attendance: val }))}
            disabled={submitting}
          />
          <ScoreSelector
            id="teamwork"
            label="Teamwork"
            value={scores.teamwork}
            onChange={(val) => setScores((prev) => ({ ...prev, teamwork: val }))}
            disabled={submitting}
          />
        </div>

        <WaybillPerforation />

        {/* Step 2: Waybill remarks */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="review-comment">Waybill remarks</Label>
            <div className="flex items-center gap-2">
              <span className="font-stencil text-[11px] text-muted-foreground tabular-nums">
                {comment.trim().length}/2000
              </span>
              <Button
                type="button"
                variant="accent"
                size="sm"
                onClick={handleImproveWithAi}
                disabled={aiLoading || submitting}
              >
                {aiLoading ? "Checking..." : "Improve with AI"}
              </Button>
            </div>
          </div>

          <Textarea
            id="review-comment"
            name="comment"
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              setJustLogged(false);
            }}
            disabled={submitting}
            maxLength={2000}
            placeholder="Record specific wins, operational events, and one concrete focus for next month."
            className="min-h-[144px]"
          />
        </div>

        {/* AI Loading */}
        {aiLoading ? (
          <div className="flex items-center gap-3 rounded-[2px] border-2 border-steel-ink bg-rime px-4 py-3" role="status">
            <ReeferUnit size={42} spinning tempLabel="AI" />
            <p className="text-sm font-medium text-steel-ink">
              Inspecting draft for vague language, bias, and score mismatch...
            </p>
          </div>
        ) : null}

        {/* AI Error */}
        {aiError ? (
          <div role="alert" className="overflow-hidden rounded-[2px] border-2 border-steel-ink">
            <HazardStripe height={6} />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-warning-soft px-4 py-3 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-steel-ink">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#9a6300]" aria-hidden="true" />
                {aiError}
              </span>
              <Button type="button" variant="steel" size="sm" onClick={handleImproveWithAi} disabled={aiLoading}>
                Try again
              </Button>
            </div>
          </div>
        ) : null}

        {/* Step 3: AI Check Comparison Panel */}
        {suggestion ? (
          <div className="panel-enter overflow-hidden rounded-[2px] border-2 border-steel-ink bg-frost-paper plate-shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b-2 border-steel-ink bg-reefer-blue px-4 py-2 text-frost-paper">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold uppercase tracking-[0.06em]">
                  AI Copilot Check
                </span>
                <StencilLabel tone="yellow">AI suggestion</StencilLabel>
              </div>
              <button
                type="button"
                onClick={() => setSuggestion(null)}
                aria-label="Dismiss AI suggestion"
                className="cursor-pointer p-1 text-frost-paper hover:text-hivis-yellow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {suggestion.scoreMismatch && suggestion.mismatchNote ? (
              <div className="border-b-2 border-steel-ink">
                <HazardStripe height={8} />
                <div className="flex items-start gap-2.5 bg-warning-soft px-4 py-3 text-xs font-semibold text-steel-ink">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-container-red" aria-hidden="true" />
                  <div>
                    <span className="font-stencil uppercase tracking-[0.08em] text-container-red">
                      Score mismatch:{" "}
                    </span>
                    <span>{suggestion.mismatchNote}</span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-4 p-4">
              {suggestion.flags.length > 0 ? (
                <div className="space-y-2">
                  <p className="font-display text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                    Inline flags ({suggestion.flags.filter((_, i) => !dismissedFlags[i]).length} active)
                  </p>
                  <ul className="space-y-2">
                    {suggestion.flags.map((flag, idx) => {
                      if (dismissedFlags[idx]) return null;
                      return (
                        <li
                          key={`${flag.type}-${idx}`}
                          className="flex flex-col gap-2 rounded-[2px] border-2 border-steel-ink bg-manifest-paper p-3 text-xs sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <StencilLabel tone={FLAG_TONES[flag.type] ?? "muted"}>
                                {flag.type}
                              </StencilLabel>
                              {flag.quote ? (
                                <mark className="rounded-[1px] bg-hivis-yellow/45 px-1 font-semibold text-steel-ink">
                                  &ldquo;{flag.quote}&rdquo;
                                </mark>
                              ) : null}
                            </div>
                            <p className="text-steel-ink">{flag.suggestion}</p>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            {flag.type !== "mismatch" ? (
                              <Button type="button" variant="accent" size="sm" onClick={applyDraft}>
                                Apply
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleDismissFlag(idx)}
                            >
                              Dismiss
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <StencilLabel tone="positive">No flags found · balanced draft</StencilLabel>
              )}

              {/* Comparison view */}
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1.5 rounded-[2px] border-2 border-steel-ink/40 bg-rime/45 p-3">
                  <p className="font-display text-xs font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                    Your notes
                  </p>
                  <p className="text-xs leading-relaxed text-steel-ink">{comment}</p>
                </div>

                <div className="space-y-1.5 rounded-[2px] border-2 border-steel-ink bg-manifest-paper p-3">
                  <Label htmlFor="ai-draft" className="text-xs text-reefer-blue">
                    AI suggestion (editable)
                  </Label>
                  <Textarea
                    id="ai-draft"
                    value={suggestion.draft}
                    onChange={(event) =>
                      setSuggestion((prev) => ({ ...prev, draft: event.target.value }))
                    }
                    className="min-h-[96px] text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSuggestion(null)}>
                  Keep mine
                </Button>
                <Button type="button" variant="accent" size="sm" onClick={applyDraft}>
                  <Check className="h-3.5 w-3.5" />
                  Use draft
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {error ? (
          <div role="alert" className="overflow-hidden rounded-[2px] border-2 border-steel-ink">
            <HazardStripe height={6} />
            <p className="bg-destructive-soft px-3 py-2 text-xs font-semibold text-destructive">
              {error}
            </p>
          </div>
        ) : null}

        {/* Post-submit Next Pending confirmation */}
        {justLogged && nextPending ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border-2 border-steel-ink bg-positive-soft px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Stamp label="LOGGED" tone="green" animate />
              <p className="text-sm font-semibold text-steel-ink">
                Manifest filed for {employee.name}.
              </p>
            </div>
            <Link
              href={`/manager/review/${nextPending.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border-2 border-steel-ink bg-steel-ink px-3 font-display text-sm font-extrabold uppercase tracking-[0.06em] text-frost-paper hover:bg-[#223036]"
            >
              Review {nextPending.name.split(" ")[0]}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : null}

        {/* Sticky bottom submit bar */}
        <div className="sticky bottom-0 z-10 -mx-5 -mb-5 flex flex-col gap-3 border-t-2 border-steel-ink bg-steel-ink px-5 py-3.5 text-frost-paper sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#b8c4c9]">
            Visible to {employee.name} on save. Auto-tagging runs without blocking.
          </p>
          <Button type="submit" size="lg" disabled={submitting} className="font-display text-lg font-extrabold uppercase tracking-[0.08em]">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Logging...
              </>
            ) : isEditing ? (
              "Update manifest"
            ) : (
              "Log manifest"
            )}
          </Button>
        </div>
      </form>
    </Plate>
  );
}
