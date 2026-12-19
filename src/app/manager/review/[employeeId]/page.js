import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { z } from "zod";
import { getEmployeeWithReviews, getTeamOverview } from "@/lib/data";
import { StatusDot } from "@/components/graphics";
import { YardAvatar } from "@/components/yard-avatar";
import { Tile, StencilEyebrow } from "@/components/yard-primitives";
import { MotionTilesScope } from "@/components/motion-primitives";
import { ReviewForm } from "@/components/review-form";
import { ReviewHistoryList } from "@/components/review-history-list";
import { PreReviewBrief } from "@/components/pre-review-brief";
import { calcAverage, formatPeriod } from "@/lib/utils";
import { getContainerId } from "@/lib/container-id";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

export default async function EmployeeReviewPage({ params }) {
  const { employeeId } = await params;
  if (!uuidSchema.safeParse(employeeId).success) {
    notFound();
  }

  const [data, overview] = await Promise.all([
    getEmployeeWithReviews(employeeId),
    getTeamOverview(),
  ]);
  if (!data) {
    notFound();
  }

  const { employee, reviews, currentReview, period } = data;
  const latestReview = reviews[0] ?? null;
  const latestAverage = calcAverage(latestReview);
  const unitId = getContainerId(employee.id);
  const nextPending =
    overview.members.find((m) => !m.reviewedThisMonth && m.id !== employee.id) ?? null;

  return (
    <MotionTilesScope className="space-y-4">
      <Link
        href="/manager"
        className="t-press inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-line bg-tile px-3 text-xs font-semibold text-ink hover:bg-frost hover:border-line-strong"
      >
        <ArrowLeft className="h-3.5 w-3.5" weight="regular" aria-hidden="true" />
        Back to overview
      </Link>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        <div className="order-1 space-y-4 lg:col-span-5">
          {/* Profile tile */}
          <Tile motion tint="ink" className="space-y-5">
            <div className="flex items-start gap-4">
              <YardAvatar userId={employee.id} name={employee.name} size="lg" />
              <div className="min-w-0 flex-1 space-y-1">
                <StencilEyebrow>{unitId}</StencilEyebrow>
                <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                  {employee.name}
                </h1>
                <p className="text-sm text-muted-text">{employee.title ?? "Team member"}</p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-text">
                  <EnvelopeSimple className="h-3.5 w-3.5 shrink-0" weight="regular" aria-hidden="true" />
                  <span className="truncate">{employee.email}</span>
                </p>
              </div>
            </div>

            <div className="flex items-end justify-between gap-4 border-t border-line pt-4">
              <div className="space-y-2">
                <StatusDot
                  state={currentReview ? "good" : "pending"}
                  label={currentReview ? "Reviewed this month" : "Pending this month"}
                />
                <p className="text-xs text-muted-text">
                  {latestReview
                    ? `Latest logged ${formatPeriod(latestReview.period, { short: true })}`
                    : "No reviews logged yet"}
                </p>
              </div>
              <p className="font-display leading-none tabular-nums">
                <span className="readout text-5xl font-bold tracking-tight">
                  {latestAverage !== null ? latestAverage.toFixed(1) : "--"}
                </span>
                <span className="ml-1 text-lg font-semibold text-muted-text">/5</span>
              </p>
            </div>
          </Tile>

          <PreReviewBrief employeeId={employee.id} reviewCount={reviews.length} />
        </div>

        <div className="order-2 lg:col-span-7 lg:row-span-2">
          <ReviewForm
            employee={employee}
            period={period}
            existingReview={currentReview}
            nextPending={nextPending}
          />
        </div>

        <div className="order-3 lg:col-span-5">
          <ReviewHistoryList reviews={reviews} currentPeriod={period} />
        </div>
      </div>
    </MotionTilesScope>
  );
}
