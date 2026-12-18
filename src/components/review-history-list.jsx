import { ContainerDoors } from "@/components/graphics/containers";
import { Stamp, WaybillPerforation } from "@/components/graphics/ornaments";
import { LcdReadout, Plate, StencilLabel } from "@/components/yard-primitives";
import { calcAverage, formatPeriod } from "@/lib/utils";

export function ReviewHistoryList({ reviews = [], currentPeriod }) {
  if (reviews.length === 0) {
    return (
      <Plate className="flex flex-col items-center justify-center gap-2.5 px-5 py-8 text-center">
        <ContainerDoors paint="white" ajar width={120} />
        <p className="font-display text-xl font-extrabold uppercase tracking-[0.04em]">
          No past manifests
        </p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Submit the first check-in to start this unit&apos;s tracking history.
        </p>
      </Plate>
    );
  }

  // Mini 6-month LCD strip chart
  const recentStrip = [...reviews].slice(0, 6).reverse();

  return (
    <div className="space-y-4">
      <div className="lcd-screen rounded-[2px] border-2 border-steel-ink p-3 plate-shadow-sm">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="font-stencil text-[10px] tracking-[0.12em] uppercase text-[#c8d4d9]">
            6-mo LCD strip
          </span>
          <span className="font-stencil text-[10px] tracking-[0.1em] uppercase text-lcd-green">
            {reviews.length} logged
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {recentStrip.map((rev) => {
            const avg = calcAverage(rev) ?? 0;
            const pct = Math.max(20, Math.round((avg / 5) * 100));
            const barClass =
              avg >= 4 ? "bg-lcd-green" : avg >= 3 ? "bg-lcd-amber" : "bg-lcd-red";
            return (
              <div key={rev.id} className="flex flex-col items-center gap-1">
                <div className="flex h-12 w-full items-end bg-[#182226] p-0.5">
                  <div className={`w-full ${barClass}`} style={{ height: `${pct}%` }} />
                </div>
                <span className="font-lcd text-[10px] font-bold text-[#c8d4d9]">
                  {avg.toFixed(1)}
                </span>
                <span className="font-stencil text-[9px] uppercase text-[#b8c4c9]">
                  {formatPeriod(rev.period, { short: true, omitYear: true })}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <Plate className="overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-steel-ink bg-rime px-4 py-2.5">
          <h2 className="font-display text-lg font-extrabold uppercase tracking-[0.05em] leading-none">
            Past Manifests
          </h2>
          <span className="font-stencil text-[10px] uppercase text-muted-foreground tabular-nums">
            {reviews.length} total
          </span>
        </div>

        <div className="divide-y divide-steel-ink/25">
          {reviews.map((review) => {
            const avg = calcAverage(review);
            const isCurrent = review.period === currentPeriod;
            const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];

            return (
              <article key={review.id} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-display text-lg font-extrabold uppercase tracking-[0.04em] leading-none">
                      {formatPeriod(review.period)}
                    </h3>
                    {isCurrent ? <StencilLabel tone="yellow">Current</StencilLabel> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <LcdReadout
                      value={avg?.toFixed(1)}
                      unit="/5"
                      tone={avg >= 4 ? "green" : avg >= 3 ? "amber" : "red"}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1 tabular-nums">
                    <StencilLabel tone="muted">O:{review.output_quality}</StencilLabel>
                    <StencilLabel tone="muted">A:{review.attendance}</StencilLabel>
                    <StencilLabel tone="muted">T:{review.teamwork}</StencilLabel>
                  </div>
                  <Stamp label={isCurrent ? "LOGGED" : "FILED"} tone={avg >= 3 ? "green" : "red"} className="scale-90" />
                </div>

                <p className="text-sm leading-relaxed text-steel-ink">{review.comment}</p>

                {tags.length > 0 ? (
                  <>
                    <WaybillPerforation />
                    <div className="flex flex-wrap gap-1">
                      {tags.map((tag) => (
                        <StencilLabel key={tag} tone="muted">
                          #{tag}
                        </StencilLabel>
                      ))}
                    </div>
                  </>
                ) : null}
              </article>
            );
          })}
        </div>
      </Plate>
    </div>
  );
}
