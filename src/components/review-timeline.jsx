"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ContainerDoors } from "@/components/graphics/containers";
import { Stamp, WaybillPerforation } from "@/components/graphics/ornaments";
import { LcdReadout, Plate, StencilLabel } from "@/components/yard-primitives";
import { YardAvatar } from "@/components/yard-avatar";
import { SCORE_LABELS, cn, formatPeriod } from "@/lib/utils";

const SENTIMENT_TONES = {
  positive: "positive",
  mixed: "warning",
  negative: "destructive",
};

export function ReviewTimeline({ reviews = [] }) {
  const [expandedId, setExpandedId] = useState(reviews[0]?.id ?? null);

  if (reviews.length === 0) {
    return (
      <Plate className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <ContainerDoors paint="white" ajar width={150} />
        <p className="font-display text-2xl font-extrabold uppercase tracking-[0.04em]">
          No manifests posted yet
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Check back after your manager completes this month&apos;s check-in to inspect feedback and waybill tags.
        </p>
      </Plate>
    );
  }

  return (
    <section className="space-y-4" aria-labelledby="journey-heading">
      <div className="flex items-baseline justify-between gap-2 border-b-2 border-steel-ink pb-2">
        <h2
          id="journey-heading"
          className="font-display text-3xl font-black uppercase tracking-[0.04em] leading-none"
        >
          Tracking Journey
        </h2>
        <span className="font-stencil text-xs tracking-[0.1em] uppercase text-muted-foreground tabular-nums">
          {reviews.length} {reviews.length === 1 ? "checkpoint" : "checkpoints"}
        </span>
      </div>

      {/* Vertical route line */}
      <ol className="relative space-y-4 pl-7 sm:pl-9">
        <span
          className="absolute bottom-4 left-[11px] top-4 w-[3px] bg-steel-ink sm:left-[13px]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(180deg, #12171a 0px, #12171a 10px, transparent 10px, transparent 16px)",
          }}
          aria-hidden="true"
        />

        {reviews.map((review, index) => {
          const isOpen = expandedId === review.id;
          const isLatest = index === 0;
          const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];
          const sentiment = review.ai_tags?.sentiment;
          const panelId = `waybill-${review.id}`;
          const lcdTone =
            review.average >= 4 ? "green" : review.average >= 3 ? "amber" : "red";

          return (
            <li key={review.id} className="relative">
              {/* Route checkpoint marker */}
              <span
                className={cn(
                  "absolute -left-[25px] top-5 flex items-center justify-center border-2 border-steel-ink sm:-left-[31px]",
                  isLatest
                    ? "h-6 w-6 bg-container-red text-frost-paper plate-shadow-sm"
                    : "h-4 w-4 translate-x-1 bg-frost-paper"
                )}
                aria-hidden="true"
              >
                {isLatest ? (
                  <span className="h-2 w-2 bg-hivis-yellow" />
                ) : null}
              </span>

              <Plate className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setExpandedId(isOpen ? null : review.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors sm:px-5",
                    isLatest ? "bg-steel-ink text-frost-paper hover:bg-steel-panel" : "bg-rime/55 text-steel-ink hover:bg-rime"
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] leading-none">
                        {formatPeriod(review.period)}
                      </span>
                      {isLatest ? (
                        <StencilLabel tone="yellow">Latest unit stop</StencilLabel>
                      ) : null}
                      {sentiment && SENTIMENT_TONES[sentiment] ? (
                        <StencilLabel tone={SENTIMENT_TONES[sentiment]}>
                          {sentiment}
                        </StencilLabel>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <YardAvatar
                        userId={review.manager_id}
                        name={review.managerName}
                        size="xs"
                      />
                      <span className={isLatest ? "text-[#b8c4c9]" : "text-muted-foreground"}>
                        Inspected by <strong className={isLatest ? "text-frost-paper" : "text-steel-ink"}>{review.managerName}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                    <LcdReadout
                      value={review.average?.toFixed(1)}
                      unit="/5"
                      tone={lcdTone}
                      size="sm"
                    />
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 transition-transform duration-150",
                        isLatest ? "text-frost-paper" : "text-steel-ink",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isOpen ? (
                  <div id={panelId} className="manifest-sheet border-t-2 border-steel-ink px-4 py-4 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                      <span className="font-stencil text-[10px] tracking-[0.14em] uppercase text-muted-foreground">
                        Waybill manifest · {review.period}
                      </span>
                      <Stamp label="LOGGED" tone={review.average >= 3 ? "green" : "red"} />
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {[
                        ["Output quality", review.output_quality, "text-container-red"],
                        ["Attendance", review.attendance, "text-reefer-blue"],
                        ["Teamwork", review.teamwork, "text-positive"],
                      ].map(([label, score, color]) => (
                        <div
                          key={label}
                          className="rounded-[2px] border-2 border-steel-ink bg-frost-paper px-3 py-2"
                        >
                          <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                            {label}
                          </p>
                          <p className={cn("mt-0.5 font-stencil text-lg font-bold tabular-nums", color)}>
                            {score}/5{" "}
                            <span className="font-sans text-xs font-medium text-steel-ink">
                              {SCORE_LABELS[score]}
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>

                    <WaybillPerforation className="my-3" />

                    <div className="space-y-1.5">
                      <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                        Manager remarks
                      </p>
                      <p className="max-w-[68ch] text-[15px] leading-relaxed text-steel-ink">
                        {review.comment}
                      </p>
                    </div>

                    {tags.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <StencilLabel key={tag} tone="muted">
                            #{tag}
                          </StencilLabel>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </Plate>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
