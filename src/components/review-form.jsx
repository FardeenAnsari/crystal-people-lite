"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  X,
  Check,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScoreSelector } from "@/components/score-selector";
import { formatPeriod } from "@/lib/utils";

const FLAG_VARIANTS = {
  vague: "warning",
  personality: "destructive",
  mismatch: "destructive",
  other: "default",
};

export function ReviewForm({ employee, period, existingReview }) {
  const router = useRouter();
  const [scores, setScores] = useState({
    output_quality: existingReview?.output_quality ?? 3,
    attendance: existingReview?.attendance ?? 3,
    teamwork: existingReview?.teamwork ?? 3,
  });
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [suggestion, setSuggestion] = useState(null);

  const monthLabel = formatPeriod(period);
  const average = (
    (scores.output_quality + scores.attendance + scores.teamwork) /
    3
  ).toFixed(1);
  const isEditing = Boolean(existingReview);

  async function handleImproveWithAi() {
    setAiError("");
    setError("");

    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      setAiError("Write a short rough note first so AI has something to improve.");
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

  function applySuggestion() {
    if (!suggestion?.draft?.trim()) return;
    setComment(suggestion.draft.trim());
    setSuggestion(null);
    toast.success("AI draft copied into feedback box. Review before saving.");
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

      const tagNote =
        data.aiTagsStatus === "applied" ? " AI tags added." : "";
      toast.success(
        isEditing
          ? `${monthLabel} review updated for ${employee.name}.${tagNote}`
          : `${monthLabel} review saved for ${employee.name}.${tagNote}`
      );
      setSuggestion(null);
      router.refresh();
    } catch {
      setError("Network error while saving review. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{monthLabel} check-in</CardTitle>
            <CardDescription className="mt-1">
              {isEditing
                ? "Editing the review already submitted for this month."
                : "Score all three dimensions and add specific, observable feedback."}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Badge variant="positive">
                <CheckCircle2 className="h-3 w-3" />
                Submitted
              </Badge>
            ) : (
              <Badge variant="warning">Pending</Badge>
            )}
            <div className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold tabular-nums text-accent">
              Avg {average}/5
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

          <div className="border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
            Scale: 1 Needs improvement · 2 Below expectations · 3 Meets expectations · 4 Exceeds · 5 Outstanding
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="review-comment">Monthly feedback</Label>
              <div className="flex items-center gap-2">
                <span className="text-xs tabular-nums text-muted-foreground">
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
                      Drafting...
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
              onChange={(event) => setComment(event.target.value)}
              disabled={submitting}
              maxLength={2000}
              placeholder="Note specific wins, operational incidents, and one clear focus for next month."
              className="min-h-[140px]"
            />
          </div>

          {aiError ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/60 px-3.5 py-2.5 text-xs text-foreground"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                <span>{aiError}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleImproveWithAi}
                disabled={aiLoading}
              >
                Try again
              </Button>
            </div>
          ) : null}

          {suggestion ? (
            <div className="space-y-3 rounded-lg border border-accent/30 bg-accent-soft/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="text-xs font-semibold text-foreground">
                    AI suggestion
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    Edit before saving
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuggestion(null)}
                  aria-label="Dismiss AI suggestion"
                  className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-card hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {suggestion.scoreMismatch && suggestion.mismatchNote ? (
                <div className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive-soft px-3 py-2 text-xs text-destructive">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-semibold">Score mismatch: </span>
                    <span>{suggestion.mismatchNote}</span>
                  </div>
                </div>
              ) : null}

              {suggestion.flags.length > 0 ? (
                <ul className="space-y-1.5">
                  {suggestion.flags.map((flag, index) => (
                    <li
                      key={`${flag.type}-${index}`}
                      className="rounded-lg border border-border bg-card px-3 py-2 text-xs leading-relaxed"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={FLAG_VARIANTS[flag.type] ?? "default"} className="capitalize">
                          {flag.type}
                        </Badge>
                        {flag.quote ? (
                          <span className="font-medium text-foreground">&ldquo;{flag.quote}&rdquo;</span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-muted-foreground">{flag.suggestion}</p>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="ai-draft" className="text-xs text-muted-foreground">
                  Suggested rewrite
                </Label>
                <Textarea
                  id="ai-draft"
                  value={suggestion.draft}
                  onChange={(event) =>
                    setSuggestion((prev) => ({ ...prev, draft: event.target.value }))
                  }
                  className="min-h-[96px] bg-card"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSuggestion(null)}
                >
                  Dismiss
                </Button>
                <Button type="button" variant="accent" size="sm" onClick={applySuggestion}>
                  <Check className="h-3.5 w-3.5" />
                  Use this draft
                </Button>
              </div>
            </div>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive-soft px-3 py-2 text-xs font-medium text-destructive"
            >
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Visible to {employee.name} immediately after saving. AI tags run automatically.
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
      </CardContent>
    </Card>
  );
}
