"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  CheckCircle2,
  Clock,
  ChevronRight,
  RotateCcw,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkline } from "@/components/sparkline";
import { cn, formatPeriod, getInitials } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "reviewed", label: "Reviewed" },
];

export function TeamOverview({ data }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const monthLabel = formatPeriod(data.period);
  const progressPct =
    data.totalCount > 0
      ? Math.round((data.reviewedCount / data.totalCount) * 100)
      : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.members.filter((member) => {
      if (statusFilter === "pending" && member.reviewedThisMonth) return false;
      if (statusFilter === "reviewed" && !member.reviewedThisMonth) return false;
      if (!q) return true;
      return (
        member.name.toLowerCase().includes(q) ||
        (member.title ?? "").toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q)
      );
    });
  }, [data.members, query, statusFilter]);

  function resetFilters() {
    setQuery("");
    setStatusFilter("all");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Team overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {monthLabel} check-in cycle across {data.totalCount} operations staff.
          </p>
        </div>

        <Card className="w-full p-4 md:w-80">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-medium text-foreground">Reviewed this month</span>
            <span className="font-semibold tabular-nums text-primary">
              {data.reviewedCount}/{data.totalCount}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                ({progressPct}%)
              </span>
            </span>
          </div>
          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-lg bg-muted"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${data.reviewedCount} of ${data.totalCount} employees reviewed in ${monthLabel}`}
          >
            <div
              className="h-full rounded-lg bg-accent transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {data.pendingCount === 0
              ? "All check-ins submitted for this month."
              : `${data.pendingCount} pending before cycle close.`}
          </p>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, role, or email"
            aria-label="Search employees"
            className="pl-9"
          />
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1"
          role="tablist"
          aria-label="Filter by review status"
        >
          {FILTERS.map((filter) => {
            const count =
              filter.id === "all"
                ? data.totalCount
                : filter.id === "pending"
                  ? data.pendingCount
                  : data.reviewedCount;
            const active = statusFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(filter.id)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {filter.label}{" "}
                <span className={cn("ml-1 tabular-nums", active ? "text-slate-200" : "text-muted-foreground")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {data.members.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Users className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">No employees found</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Seed your team in Supabase using schema.sql to start monthly reviews.
          </p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">No matching team members</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Adjust your search text or status filter to see more employees.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-xs font-medium text-muted-foreground">
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Latest avg</th>
                    <th className="px-4 py-3">Dimensions (O / A / T)</th>
                    <th className="px-4 py-3">6-mo trend</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((member) => (
                    <tr
                      key={member.id}
                      className="transition-colors duration-150 hover:bg-muted/35"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/manager/review/${member.id}`}
                          className="group flex items-center gap-3"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-semibold text-accent">
                            {getInitials(member.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground group-hover:text-accent">
                              {member.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {member.title ?? member.email}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        {member.reviewedThisMonth ? (
                          <Badge variant="positive">
                            <CheckCircle2 className="h-3 w-3" />
                            Reviewed
                          </Badge>
                        ) : (
                          <Badge variant="warning">
                            <Clock className="h-3 w-3" />
                            Pending
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {member.latestAverage !== null ? (
                          <div className="leading-tight">
                            <span className="font-semibold tabular-nums text-foreground">
                              {member.latestAverage.toFixed(1)}
                            </span>
                            <span className="text-xs text-muted-foreground">/5</span>
                            <p className="text-[11px] text-muted-foreground">
                              {formatPeriod(member.latestPeriod, { short: true })}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">No reviews</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {member.latestScores ? (
                          <div className="flex items-center gap-1.5 text-xs tabular-nums">
                            <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-primary" title="Output quality">
                              {member.latestScores.output_quality}
                            </span>
                            <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-accent" title="Attendance">
                              {member.latestScores.attendance}
                            </span>
                            <span className="rounded bg-muted px-1.5 py-0.5 font-medium text-[#2563eb]" title="Teamwork">
                              {member.latestScores.teamwork}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Sparkline
                          points={member.sparkline}
                          label={`${member.name} average score trend`}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/manager/review/${member.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                        >
                          {member.reviewedThisMonth ? "View / edit" : "Review"}
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid gap-3 md:hidden">
            {filtered.map((member) => (
              <Link
                key={member.id}
                href={`/manager/review/${member.id}`}
                className="block rounded-lg border border-border bg-card p-4 shadow-card transition-colors active:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-xs font-semibold text-accent">
                      {getInitials(member.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {member.title ?? member.email}
                      </p>
                    </div>
                  </div>
                  {member.reviewedThisMonth ? (
                    <Badge variant="positive">
                      <CheckCircle2 className="h-3 w-3" />
                      Reviewed
                    </Badge>
                  ) : (
                    <Badge variant="warning">
                      <Clock className="h-3 w-3" />
                      Pending
                    </Badge>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
                  <div className="flex items-baseline gap-2">
                    {member.latestAverage !== null ? (
                      <>
                        <span className="text-base font-semibold tabular-nums text-foreground">
                          {member.latestAverage.toFixed(1)}
                          <span className="text-xs font-normal text-muted-foreground">/5</span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatPeriod(member.latestPeriod, { short: true })}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-muted-foreground">No reviews yet</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkline
                      points={member.sparkline}
                      label={`${member.name} trend`}
                    />
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
