"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScoreSelector } from "@/components/score-selector";
import { formatPeriod } from "@/lib/utils";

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

  const monthLabel = formatPeriod(period);
  const average = (
    (scores.output_quality + scores.attendance + scores.teamwork) /
    3
  ).toFixed(1);
  const isEditing = Boolean(existingReview);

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

      toast.success(
        isEditing
          ? `${monthLabel} review updated for ${employee.name}`
          : `${monthLabel} review saved for ${employee.name}`
      );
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
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="review-comment">Monthly feedback</Label>
              <span className="text-xs tabular-nums text-muted-foreground">
                {comment.trim().length}/2000
              </span>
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
              Visible to {employee.name} immediately after saving.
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
