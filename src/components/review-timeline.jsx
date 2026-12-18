"use client";

import { useState } from "react";
import { ChevronDown, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SCORE_LABELS, cn, formatPeriod } from "@/lib/utils";

const SENTIMENT_VARIANTS = {
  positive: "positive",
  mixed: "warning",
  negative: "destructive",
};

export function ReviewTimeline({ reviews = [] }) {
  const [expandedId, setExpandedId] = useState(reviews[0]?.id ?? null);

  if (reviews.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <CalendarDays className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-foreground">No reviews posted yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Check back after your manager completes this month&apos;s check-in to read feedback and next-month goals.
        </p>
      </Card>
    );
  }

  return (
    <section className="space-y-4" aria-labelledby="timeline-heading">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="timeline-heading" className="text-base font-semibold tracking-tight text-foreground">
          Monthly review timeline
        </h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {reviews.length} {reviews.length === 1 ? "check-in" : "check-ins"}
        </span>
      </div>

      <ol className="relative space-y-3 border-l border-border pl-5">
        {reviews.map((review, index) => {
          const isOpen = expandedId === review.id;
          const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];
          const sentiment = review.ai_tags?.sentiment;
          const panelId = `review-panel-${review.id}`;

          return (
            <li key={review.id} className="relative">
              <span
                className={cn(
                  "absolute -left-[25px] top-5 h-2.5 w-2.5 rounded-full border-2 border-card",
                  index === 0 ? "bg-accent" : "bg-slate-300"
                )}
                aria-hidden="true"
              />

              <Card className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isOpen ? null : review.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/30"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {formatPeriod(review.period)}
                      </span>
                      {index === 0 ? <Badge variant="accent">Latest</Badge> : null}
                      {sentiment && SENTIMENT_VARIANTS[sentiment] ? (
                        <Badge variant={SENTIMENT_VARIANTS[sentiment]} className="capitalize">
                          {sentiment}
                        </Badge>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Reviewed by {review.managerName}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="text-base font-semibold tabular-nums text-primary">
                        {review.average?.toFixed(1)}
                        <span className="text-xs font-normal text-muted-foreground">/5</span>
                      </p>
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform duration-150",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isOpen ? (
                  <div id={panelId} className="space-y-4 border-t border-border bg-muted/20 px-5 py-4">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div className="rounded-lg border border-border bg-card px-3 py-2">
                        <p className="text-[11px] font-medium text-muted-foreground">Output quality</p>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums text-primary">
                          {review.output_quality}/5
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            {SCORE_LABELS[review.output_quality]}
                          </span>
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card px-3 py-2">
                        <p className="text-[11px] font-medium text-muted-foreground">Attendance</p>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums text-accent">
                          {review.attendance}/5
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            {SCORE_LABELS[review.attendance]}
                          </span>
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-card px-3 py-2">
                        <p className="text-[11px] font-medium text-muted-foreground">Teamwork</p>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#2563eb]">
                          {review.teamwork}/5
                          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                            {SCORE_LABELS[review.teamwork]}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">Manager feedback</p>
                      <p className="max-w-[70ch] text-sm leading-relaxed text-foreground">
                        {review.comment}
                      </p>
                    </div>

                    {tags.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tags.map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
