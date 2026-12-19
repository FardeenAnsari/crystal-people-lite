"use client";

import { useEffect, useRef, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { ContainerDoors } from "@/components/graphics/containers";
import { Tile, Tag } from "@/components/yard-primitives";
import { YardAvatar } from "@/components/yard-avatar";
import { createScope, drawPath } from "@/lib/motion";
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
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink">
          Monthly history
        </h2>
        <span className="text-xs font-medium text-muted-text tabular-nums">
          {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
        </span>
      </div>

      <div ref={listRef} className="relative pl-6">
        {reviews.length > 1 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-[7px] top-4 h-[calc(100%-2rem)] w-[2px] overflow-visible"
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
              strokeDasharray="3 3"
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
                  className={cn(
                    "absolute -left-[22px] top-[18px] h-2.5 w-2.5 rounded-full border-2 border-tile",
                    index === 0 ? "bg-reefer-blue" : "bg-neutral-400"
                  )}
                />

                <div className="overflow-hidden rounded-[10px] border border-line bg-frost/55">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setExpandedId(isOpen ? null : review.id)}
                    className="t-field flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left hover:bg-frost"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-[15px] font-semibold text-ink">
                          {formatPeriod(review.period)}
                        </span>
                        {index === 0 ? <Tag tone="sky">Latest</Tag> : null}
                        {sentiment && SENTIMENT_TONES[sentiment] ? (
                          <Tag tone={SENTIMENT_TONES[sentiment]} className="capitalize">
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
