import { ContainerDoors } from "@/components/graphics/containers";
import { Tile, Tag, TileHeader, ScoreCells } from "@/components/yard-primitives";
import { calcAverage, formatPeriod } from "@/lib/utils";

export function ReviewHistoryList({ reviews = [], currentPeriod }) {
  if (reviews.length === 0) {
    return (
      <Tile className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <ContainerDoors paint="sage" ajar width={120} />
        <p className="font-display text-base font-semibold text-ink">No past reviews yet</p>
        <p className="max-w-xs text-xs text-muted-text">
          Submit the first check-in to start this person&apos;s monthly history.
        </p>
      </Tile>
    );
  }

  const recentStrip = [...reviews].slice(0, 6).reverse();

  return (
    <Tile motion className="space-y-4">
      <TileHeader title="Review history" meta={`${reviews.length} logged`} />

      {/* Compact bar strip */}
      <div className="grid grid-cols-6 gap-2 rounded-[10px] border border-line bg-frost p-3">
        {recentStrip.map((rev) => {
          const avg = calcAverage(rev) ?? 0;
          const pct = Math.max(18, Math.round((avg / 5) * 100));
          const color =
            avg >= 4 ? "bg-status-good" : avg >= 3 ? "bg-reefer-blue" : "bg-status-attention";
          return (
            <div key={rev.id} className="flex flex-col items-center gap-1">
              <div className="flex h-12 w-full items-end rounded-[4px] bg-tile p-0.5">
                <div className={`w-full rounded-[3px] ${color}`} style={{ height: `${pct}%` }} />
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-ink">
                {avg.toFixed(1)}
              </span>
              <span className="text-[10px] text-muted-text">
                {formatPeriod(rev.period, { short: true, omitYear: true })}
              </span>
            </div>
          );
        })}
      </div>

      <div className="divide-y divide-line">
        {reviews.map((review) => {
          const avg = calcAverage(review);
          const isCurrent = review.period === currentPeriod;
          const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];

          return (
            <article key={review.id} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="font-display text-sm font-semibold text-ink">
                    {formatPeriod(review.period)}
                  </h3>
                  {isCurrent ? <Tag tone="sky">Current</Tag> : null}
                </div>
                <span className="font-display text-sm font-bold tabular-nums text-ink">
                  {avg?.toFixed(1)}
                  <span className="text-xs font-normal text-muted-text">/5</span>
                </span>
              </div>

              <dl className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-strong tabular-nums">
                {[
                  ["Output", review.output_quality],
                  ["Attendance", review.attendance],
                  ["Teamwork", review.teamwork],
                ].map(([name, score]) => (
                  <div key={name} className="flex items-center gap-1.5">
                    <dt>{name}</dt>
                    <dd className="flex items-center gap-1.5">
                      <ScoreCells value={score} label={`${name} ${score} of 5`} />
                      <span className="font-semibold text-ink">{score}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-sm leading-relaxed text-ink">{review.comment}</p>

              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {tags.map((tag) => (
                    <Tag key={tag} tone="neutral">
                      {tag}
                    </Tag>
                  ))}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </Tile>
  );
}
