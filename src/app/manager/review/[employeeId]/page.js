import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { z } from "zod";
import { getEmployeeWithReviews } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { ReviewForm } from "@/components/review-form";
import { ReviewHistoryList } from "@/components/review-history-list";
import { PreReviewBrief } from "@/components/pre-review-brief";
import { calcAverage, formatPeriod, getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

export default async function EmployeeReviewPage({ params }) {
  const { employeeId } = await params;
  if (!uuidSchema.safeParse(employeeId).success) {
    notFound();
  }

  const data = await getEmployeeWithReviews(employeeId);
  if (!data) {
    notFound();
  }

  const { employee, reviews, currentReview, period } = data;
  const latestReview = reviews[0] ?? null;
  const latestAverage = calcAverage(latestReview);

  return (
    <div className="space-y-6">
      <Link
        href="/manager"
        className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to team overview
      </Link>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="order-1 space-y-5 lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                {getInitials(employee.name)}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                  {employee.name}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {employee.title ?? "Team member"}
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{employee.email}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Latest score</p>
                <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                  {latestAverage !== null ? (
                    <>
                      {latestAverage.toFixed(1)}
                      <span className="text-xs font-normal text-muted-foreground">/5</span>
                    </>
                  ) : (
                    "—"
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Logged reviews</p>
                <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                  {reviews.length}
                  {latestReview ? (
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                      (last {formatPeriod(latestReview.period, { short: true })})
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          </Card>

          <PreReviewBrief employeeId={employee.id} reviewCount={reviews.length} />
        </div>

        <div className="order-2 lg:col-span-7 lg:row-span-2">
          <ReviewForm
            employee={employee}
            period={period}
            existingReview={currentReview}
          />
        </div>

        <div className="order-3 lg:col-span-5">
          <ReviewHistoryList reviews={reviews} currentPeriod={period} />
        </div>
      </div>
    </div>
  );
}
