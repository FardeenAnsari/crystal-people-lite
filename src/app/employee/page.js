import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getEmployeeDashboard } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreTrendChart } from "@/components/score-trend-chart";
import { ReviewTimeline } from "@/components/review-timeline";
import { GrowthSummaryCard } from "@/components/growth-summary-card";
import { formatPeriod } from "@/lib/utils";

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, {session.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {latest
              ? `Latest check-in from ${formatPeriod(latest.period)} · ${reviews.length} total logged.`
              : "Your monthly performance reviews and growth notes will appear here."}
          </p>
        </div>

        <Card className="flex w-full items-center justify-between gap-6 p-4 md:w-auto md:min-w-[260px]">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Latest overall score</p>
            {latest ? (
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tabular-nums tracking-tight text-primary">
                  {latest.average.toFixed(1)}
                </span>
                <span className="text-sm text-muted-foreground">/ 5.0</span>
              </div>
            ) : (
              <p className="mt-1 text-sm font-medium text-muted-foreground">Pending first review</p>
            )}
          </div>

          {delta !== null ? (
            <Badge
              variant={delta > 0 ? "positive" : delta < 0 ? "destructive" : "default"}
              className="tabular-nums"
            >
              {delta > 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : delta < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} vs prior
            </Badge>
          ) : null}
        </Card>
      </div>

      {latest ? (
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3.5 sm:p-4">
            <p className="truncate text-xs font-medium text-muted-foreground">
              <span className="sm:hidden">Output</span>
              <span className="hidden sm:inline">Output quality</span>
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-primary">
              {latest.output_quality}
              <span className="text-xs font-normal text-muted-foreground">/5</span>
            </p>
          </Card>
          <Card className="p-3.5 sm:p-4">
            <p className="truncate text-xs font-medium text-muted-foreground">Attendance</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-accent">
              {latest.attendance}
              <span className="text-xs font-normal text-muted-foreground">/5</span>
            </p>
          </Card>
          <Card className="p-3.5 sm:p-4">
            <p className="truncate text-xs font-medium text-muted-foreground">Teamwork</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-[#2563eb]">
              {latest.teamwork}
              <span className="text-xs font-normal text-muted-foreground">/5</span>
            </p>
          </Card>
        </div>
      ) : null}

      <ScoreTrendChart reviews={reviews} />
      <GrowthSummaryCard reviewCount={reviews.length} />
      <ReviewTimeline reviews={reviews} />
    </div>
  );
}
