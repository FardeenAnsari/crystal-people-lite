"use client";

import { useEffect, useRef, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { ContainerDoors } from "@/components/graphics/containers";
import { Tile, Tag, TileHeader, ScoreCells } from "@/components/yard-primitives";
import { YardAvatar } from "@/components/yard-avatar";
import { createScope, drawPath, popStops } from "@/lib/motion";
import { SCORE_LABELS, cn, formatPeriod } from "@/lib/utils";

const SENTIMENT_TONES = {
  positive: "sage",
  mixed: "sand",
  negative: "clay",
};

export function ReviewTimeline({ reviews = [], className }) {
  const [expandedId, setExpandedId] = useState(reviews[0]?.id ?? null);
  const listRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    if (!lineRef.current || !listRef.current || reviews.length < 2) return undefined;
    const scope = createScope({ root: listRef.current }).add(() => {
      drawPath(lineRef.current, {
        duration: 700,
        useScroll: true,
        scrollTarget: listRef.current,
      });
      popStops(listRef.current);
    });
    return () => scope.revert();
  }, [reviews.length]);

  if (reviews.length === 0) {
    return (
      <Tile motion className={cn("flex flex-col items-center justify-center gap-3 py-12 text-center", className)}>
        <ContainerDoors paint="blue" ajar width={140} />
        <p className="font-display text-lg font-semibold text-ink">No reviews posted yet</p>
        <p className="max-w-sm text-sm text-muted-text">
          Feedback and tags appear here after your manager completes this month&apos;s check-in.
        </p>
      </Tile>
    );
  }

  return (
    <Tile motion className={cn("flex flex-col gap-4", className)}>
      <TileHeader
        index="05"
        title="Monthly route"
        meta={`${reviews.length} ${reviews.length === 1 ? "stop" : "stops"}`}
      />

      <div ref={listRef} className="relative pl-12">
        {reviews.length > 1 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-[15px] top-6 h-[calc(100%-3rem)] w-[2px] overflow-visible"
            preserveAspectRatio="none"
            viewBox="0 0 2 100"
          >
            <line
              x1="1"
              y1="0"
              x2="1"
              y2="100"
              stroke="var(--line)"
              strokeWidth="2"
            />
            <line
              ref={lineRef}
              x1="1"
              y1="0"
              x2="1"
              y2="100"
              stroke="var(--reefer-blue)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : null}

        <ol className="space-y-2.5">
          {reviews.map((review, index) => {
            const isOpen = expandedId === review.id;
            const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];
            const sentiment = review.ai_tags?.sentiment;
            const panelId = `month-panel-${review.id}`;

            return (
              <li key={review.id} className="relative">
                <span
                  aria-hidden="true"
                  data-stop=""
                  className={cn(
                    "absolute -left-12 top-2.5 flex h-8 w-8 items-center justify-center rounded-[9px] border-2 font-stencil text-[10px] uppercase tracking-[0.04em]",
                    index === 0
                      ? "t-stop-pulse border-cta-edge bg-cta text-on-cta"
                      : review.average >= 4
                        ? "border-tile bg-tint-sage text-status-good-text ring-1 ring-good-200"
                        : review.average >= 3
                          ? "border-tile bg-tint-sky text-brand-700 ring-1 ring-brand-200"
                          : "border-tile bg-tint-clay text-status-attention-text ring-1 ring-attention-200"
                  )}
                >
                  {formatPeriod(review.period, { short: true, omitYear: true })}
                </span>

                <div
                  className={cn(
                    "t-field overflow-hidden rounded-[10px] border bg-tile",
                    isOpen ? "border-line-strong" : "border-line"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setExpandedId(isOpen ? null : review.id)}
                    className="t-field flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-frost"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-stencil text-[12px] uppercase tracking-[0.1em] text-ink">
                          {formatPeriod(review.period)}
                        </span>
                        {index === 0 ? <Tag tone="sky">Latest</Tag> : null}
                        {sentiment && SENTIMENT_TONES[sentiment] ? (
                          <Tag tone={SENTIMENT_TONES[sentiment]}>
                            {sentiment}
                          </Tag>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-text">
                        <YardAvatar userId={review.manager_id} name={review.managerName} size="xs" />
                        <span>Reviewed by {review.managerName}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-display text-lg font-bold tabular-nums text-ink">
                        {review.average?.toFixed(1)}
                        <span className="text-xs font-normal text-muted-text">/5</span>
                      </span>
                      <CaretDown
                        data-open={isOpen}
                        className="t-acc-chevron h-4 w-4 text-muted-text"
                        weight="regular"
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <div
                    id={panelId}
                    className="t-acc-panel"
                    data-open={isOpen}
                    aria-hidden={!isOpen}
                  >
                    <div className="t-acc-inner">
                      <div className="space-y-3 border-t border-line bg-tile px-4 py-4">
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            ["Output", review.output_quality, "bg-tint-sky"],
                            ["Attendance", review.attendance, "bg-tint-sage"],
                            ["Teamwork", review.teamwork, "bg-tint-sand"],
                          ].map(([label, score, bg]) => (
                            <div key={label} className={cn("rounded-[8px] px-2.5 py-2", bg)}>
                              <p className="text-[11px] font-medium text-muted-strong">{label}</p>
                              <p className="mt-0.5 font-display text-base font-bold tabular-nums text-ink">
                                {score}/5
                              </p>
                              <ScoreCells value={score} className="mt-1" label={`${label} ${score} of 5`} />
                              <p className="hidden text-[11px] text-muted-strong sm:block">
                                {SCORE_LABELS[score]}
                              </p>
                            </div>
                          ))}
                        </div>

                        <p className="max-w-[68ch] text-[15px] leading-relaxed text-ink">
                          {review.comment}
                        </p>

                        {tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {tags.map((tag) => (
                              <Tag key={tag} tone="neutral">
                                {tag}
                              </Tag>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Tile>
  );
}
