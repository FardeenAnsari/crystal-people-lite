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
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { StatusDot } from "@/components/graphics";
import { Tile, Tag } from "@/components/yard-primitives";
import { ScoreSelector } from "@/components/score-selector";
import { SCORE_LABELS, formatPeriod } from "@/lib/utils";

const FLAG_TONES = {
  vague: "sand",
  personality: "clay",
  mismatch: "clay",
  other: "neutral",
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
  const avgNum = (scores.output_quality + scores.attendance + scores.teamwork) / 3;
  const average = avgNum.toFixed(1);
  const roundedAvg = Math.round(avgNum);
  const isEditing = Boolean(existingReview);

  async function handleImproveWithAi() {
    setAiError("");
    setError("");
    setDismissedFlags({});

    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      setAiError("Write a short rough note first so AI has something to review.");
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
        setAiError(data.error ?? "AI suggestion is unavailable right now.");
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
    toast.success("AI draft copied to notes. Edit before submitting.");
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
          ? `${monthLabel} review updated for ${employee.name}.${tagNote}`
          : `${monthLabel} review saved for ${employee.name}.${tagNote}`
      );
      router.refresh();
    } catch {
      setError("Network error while saving review. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Overall live score tile */}
      <Tile className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            {monthLabel} <span className="whitespace-nowrap">check-in</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-text">
            {isEditing
              ? "Updating the review saved for this month."
              : "Score each dimension and add specific, observable notes."}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <StatusDot
            state={isEditing || justLogged ? "good" : "pending"}
            label={justLogged || isEditing ? "Reviewed" : "Pending"}
          />
          <div className="rounded-[10px] border border-line bg-frost px-3.5 py-2 text-right">
            <p className="text-[11px] font-medium text-muted-text">Overall</p>
            <p className="font-display text-2xl font-bold leading-none text-ink tabular-nums">
              {average}
              <span className="text-xs font-normal text-muted-text">/5</span>
            </p>
            <p className="mt-0.5 text-[11px] text-muted-strong">{SCORE_LABELS[roundedAvg]}</p>
          </div>
        </div>
      </Tile>

      {/* One tile per dimension */}
      <ScoreSelector
        id="output-quality"
        label="Output quality"
        tint="sky"
        value={scores.output_quality}
        onChange={(val) => setScores((prev) => ({ ...prev, output_quality: val }))}
        disabled={submitting}
      />
      <ScoreSelector
        id="attendance"
        label="Attendance"
        tint="sage"
        value={scores.attendance}
        onChange={(val) => setScores((prev) => ({ ...prev, attendance: val }))}
        disabled={submitting}
      />
      <ScoreSelector
        id="teamwork"
        label="Teamwork"
        tint="sand"
        value={scores.teamwork}
        onChange={(val) => setScores((prev) => ({ ...prev, teamwork: val }))}
        disabled={submitting}
      />

      {/* Notes & AI Copilot tile */}
      <Tile className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="review-comment" className="font-display text-base font-semibold">
            Feedback notes
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-text tabular-nums">
              {comment.trim().length}/2000
            </span>
            <Button
              type="button"
              variant="subtle"
              size="sm"
              onClick={handleImproveWithAi}
              disabled={aiLoading || submitting}
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Improve with AI
                </>
              )}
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
          placeholder="Note specific wins, operational events, and one concrete focus for next month."
          className="min-h-[144px]"
        />

        {aiError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e3c3ba] bg-tint-clay px-3.5 py-2.5 text-xs"
          >
            <span className="inline-flex items-center gap-2 font-medium text-ink">
              <AlertTriangle className="h-4 w-4 shrink-0 text-status-attention" aria-hidden="true" />
              {aiError}
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleImproveWithAi} disabled={aiLoading}>
              Try again
            </Button>
          </div>
        ) : null}

        {suggestion ? (
          <div className="space-y-3 rounded-[12px] border border-[#c8dbe8] bg-tint-sky/75 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-sm font-semibold text-ink">AI check</span>
                <Tag tone="sky">AI suggestion</Tag>
              </div>
              <button
                type="button"
                onClick={() => setSuggestion(null)}
                aria-label="Dismiss AI suggestion"
                className="cursor-pointer rounded-[6px] p-1 text-muted-strong hover:bg-tile hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {suggestion.scoreMismatch && suggestion.mismatchNote ? (
              <div className="flex items-start gap-2.5 rounded-[9px] border border-[#e3c3ba] bg-tint-clay px-3.5 py-2.5 text-xs text-ink">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-status-attention" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-status-attention-text">Score mismatch: </span>
                  <span>{suggestion.mismatchNote}</span>
                </div>
              </div>
            ) : null}

            {suggestion.flags.length > 0 ? (
              <ul className="space-y-2">
                {suggestion.flags.map((flag, idx) => {
                  if (dismissedFlags[idx]) return null;
                  return (
                    <li
                      key={`${flag.type}-${idx}`}
                      className="flex flex-col gap-2 rounded-[9px] border border-line bg-tile p-3 text-xs sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Tag tone={FLAG_TONES[flag.type] ?? "neutral"} className="capitalize">
                            {flag.type}
                          </Tag>
                          {flag.quote ? (
                            <mark className="rounded-[4px] bg-tint-sand px-1.5 py-0.5 font-medium text-ink">
                              &ldquo;{flag.quote}&rdquo;
                            </mark>
                          ) : null}
                        </div>
                        <p className="text-muted-strong">{flag.suggestion}</p>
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
                          onClick={() => setDismissedFlags((prev) => ({ ...prev, [idx]: true }))}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Tag tone="sage">No flags found</Tag>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5 rounded-[9px] border border-line bg-tile/70 p-3">
                <p className="text-xs font-medium text-muted-text">Your notes</p>
                <p className="text-xs leading-relaxed text-ink">{comment}</p>
              </div>
              <div className="space-y-1.5 rounded-[9px] border border-line bg-tile p-3">
                <Label htmlFor="ai-draft" className="text-xs text-reefer-blue">
                  Suggested draft (editable)
                </Label>
                <Textarea
                  id="ai-draft"
                  value={suggestion.draft}
                  onChange={(event) =>
                    setSuggestion((prev) => ({ ...prev, draft: event.target.value }))
                  }
                  className="min-h-[92px] text-xs"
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
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-[9px] border border-[#e3c3ba] bg-tint-clay px-3.5 py-2 text-xs font-semibold text-status-attention-text"
          >
            {error}
          </p>
        ) : null}
      </Tile>

      {justLogged && nextPending ? (
        <Tile tint="sage" className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <StatusDot state="good" label="Saved" />
            <span className="text-sm font-medium text-ink">
              Review saved for {employee.name}.
            </span>
          </div>
          <Link
            href={`/manager/review/${nextPending.id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-ink px-3.5 text-xs font-semibold text-white hover:bg-[#1f3140]"
          >
            Review {nextPending.name.split(" ")[0]}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Tile>
      ) : null}

      {/* Sticky Submit bar */}
      <div className="bento-tile sticky bottom-3 z-20 flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-text">
          Visible to {employee.name} after saving. AI tags run in the background.
        </p>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : isEditing ? (
            "Update review"
          ) : (
            "Submit review"
          )}
        </Button>
      </div>
    </form>
  );
}
