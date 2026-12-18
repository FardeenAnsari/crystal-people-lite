import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getEmployeeDashboard } from "@/lib/data";
import { FrostEdge, IndicatorLed } from "@/components/graphics/ornaments";
import { YardAvatar } from "@/components/yard-avatar";
import { LcdReadout, Plate, StencilLabel } from "@/components/yard-primitives";
import { ScoreTrendChart } from "@/components/score-trend-chart";
import { GrowthSummaryCard } from "@/components/growth-summary-card";
import { ReviewTimeline } from "@/components/review-timeline";
import { formatPeriod } from "@/lib/utils";
import { getContainerId } from "@/lib/container-id";

export const dynamic = "force-dynamic";

export default async function EmployeePage() {
  const session = await getSession();
  const { reviews } = await getEmployeeDashboard(session.id);

  const latest = reviews[0] ?? null;
  const previous = reviews[1] ?? null;
  const delta =
    latest && previous
      ? Number((latest.average - previous.average).toFixed(1))
      : null;

  const unitId = getContainerId(session.id);
  const overallTone =
    !latest ? "amber" : latest.average >= 4 ? "green" : latest.average >= 3 ? "amber" : "red";

  return (
    <div className="space-y-6">
      {/* Dark terminal unit header */}
      <Plate dark rivets className="relative overflow-hidden p-5 sm:p-6">
        <FrostEdge className="absolute right-0 top-0" flip />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <YardAvatar
              userId={session.id}
              name={session.name}
              size="lg"
              lanyard
              showId
            />

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[0.03em] text-frost-paper sm:text-4xl">
                  {session.name}
                </h1>
                {latest ? (
                  <IndicatorLed state="reviewed" label="Active log" dark />
                ) : (
                  <IndicatorLed state="pending" label="Awaiting check-in" dark />
                )}
              </div>
              <p className="text-sm text-rime">
                {session.title ?? "Operations unit"} · {unitId}
              </p>
              <p className="font-stencil text-[11px] tracking-[0.1em] uppercase text-[#b8c4c9]">
                {latest
                  ? `Latest manifest ${formatPeriod(latest.period)} · ${reviews.length} logged`
                  : "My Journey · pending first monthly check-in"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            {latest ? (
              <>
                <LcdReadout
                  label="Output"
                  value={latest.output_quality}
                  unit="/5"
                  tone={latest.output_quality >= 4 ? "green" : latest.output_quality >= 3 ? "amber" : "red"}
                  size="md"
                />
                <LcdReadout
                  label="Attendance"
                  value={latest.attendance}
                  unit="/5"
                  tone={latest.attendance >= 4 ? "green" : latest.attendance >= 3 ? "amber" : "red"}
                  size="md"
                />
                <LcdReadout
                  label="Teamwork"
                  value={latest.teamwork}
                  unit="/5"
                  tone={latest.teamwork >= 4 ? "green" : latest.teamwork >= 3 ? "amber" : "red"}
                  size="md"
                />
                <div className="flex flex-col items-start gap-1.5 pl-0 sm:pl-2">
                  <LcdReadout
                    label="Overall"
                    value={latest.average.toFixed(1)}
                    unit="/5"
                    tone={overallTone}
                    size="xl"
                  />
                  {delta !== null ? (
                    <StencilLabel tone={delta > 0 ? "positive" : delta < 0 ? "destructive" : "muted"}>
                      {delta > 0 ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : delta < 0 ? (
                        <ArrowDownRight className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                      {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs prior
                    </StencilLabel>
                  ) : null}
                </div>
              </>
            ) : (
              <LcdReadout label="Overall" value="--" unit="/5" tone="amber" size="xl" />
            )}
          </div>
        </div>
      </Plate>

      <ScoreTrendChart reviews={reviews} />
      <GrowthSummaryCard reviewCount={reviews.length} />
      <ReviewTimeline reviews={reviews} />
    </div>
  );
}
