import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { z } from "zod";
import { getEmployeeWithReviews, getTeamOverview } from "@/lib/data";
import { FrostEdge, IndicatorLed } from "@/components/graphics/ornaments";
import { YardAvatar } from "@/components/yard-avatar";
import { LcdReadout, Plate } from "@/components/yard-primitives";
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
    <div className="space-y-5">
      <Link
        href="/manager"
        className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border-2 border-steel-ink bg-manifest-paper px-3 font-display text-sm font-extrabold uppercase tracking-[0.06em] text-steel-ink plate-shadow-sm transition-colors hover:bg-rime"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Yard
      </Link>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="order-1 space-y-5 lg:col-span-5">
          {/* Dark Unit Profile Plate */}
          <Plate dark rivets className="relative overflow-hidden p-5">
            <FrostEdge className="absolute right-0 top-0" flip />

            <div className="relative z-10 flex items-start gap-4">
              <YardAvatar
                userId={employee.id}
                name={employee.name}
                size="lg"
                lanyard
                showId
              />
              <div className="min-w-0 flex-1 space-y-1">
                <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[0.03em] text-frost-paper">
                  {employee.name}
                </h1>
                <p className="text-sm text-rime">{employee.title ?? "Team member"}</p>
                <p className="flex items-center gap-1.5 truncate text-xs text-[#b8c4c9]">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{employee.email}</span>
                </p>
                <div className="pt-1">
                  <IndicatorLed
                    state={currentReview ? "reviewed" : "pending"}
                    label={currentReview ? "Reviewed" : "Pending"}
                    dark
                  />
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-lockbar-steel/35 pt-4">
              <LcdReadout
                label="Latest Score"
                value={latestAverage !== null ? latestAverage.toFixed(1) : "--"}
                unit="/5"
                tone={
                  latestAverage === null
                    ? "amber"
                    : latestAverage >= 4
                      ? "green"
                      : latestAverage >= 3
                        ? "amber"
                        : "red"
                }
                size="lg"
              />
              <div className="text-right">
                <p className="font-stencil text-xs uppercase text-[#b8c4c9]">{unitId}</p>
                <p className="mt-0.5 text-xs text-rime">
                  {reviews.length} logged
                  {latestReview ? ` · ${formatPeriod(latestReview.period, { short: true })}` : ""}
                </p>
              </div>
            </div>
          </Plate>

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
    </div>
  );
}
