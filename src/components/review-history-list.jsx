import { History } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calcAverage, formatPeriod } from "@/lib/utils";

export function ReviewHistoryList({ reviews = [], currentPeriod }) {
  if (reviews.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <History className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-foreground">No past reviews yet</p>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          Once you submit the first check-in on the right, monthly history will appear here.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-border pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm">Review history</CardTitle>
          <span className="text-xs tabular-nums text-muted-foreground">
            {reviews.length} {reviews.length === 1 ? "month" : "months"}
          </span>
        </div>
      </CardHeader>
      <CardContent className="divide-y divide-border p-0">
        {reviews.map((review) => {
          const avg = calcAverage(review);
          const isCurrent = review.period === currentPeriod;
          const tags = Array.isArray(review.ai_tags?.tags) ? review.ai_tags.tags : [];

          return (
            <article key={review.id} className="space-y-2.5 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {formatPeriod(review.period)}
                  </h3>
                  {isCurrent ? <Badge variant="accent">Current</Badge> : null}
                </div>
                <span className="text-sm font-semibold tabular-nums text-primary">
                  {avg?.toFixed(1)}
                  <span className="text-xs font-normal text-muted-foreground">/5</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs tabular-nums">
                <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">
                  Output <strong className="font-semibold text-foreground">{review.output_quality}</strong>
                </span>
                <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">
                  Attendance <strong className="font-semibold text-foreground">{review.attendance}</strong>
                </span>
                <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">
                  Teamwork <strong className="font-semibold text-foreground">{review.teamwork}</strong>
                </span>
              </div>

              <p className="text-sm leading-relaxed text-foreground/90">{review.comment}</p>

              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </article>
          );
        })}
      </CardContent>
    </Card>
  );
}
