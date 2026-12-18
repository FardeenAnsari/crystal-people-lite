"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  LayoutGrid,
  List,
  ArrowRight,
  ArrowDownRight,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContainerSide, ContainerDoors, StatusDot } from "@/components/graphics";
import { Tile, StatTile, Tag, StencilEyebrow } from "@/components/yard-primitives";
import { Sparkline } from "@/components/sparkline";
import { getContainerId, getContainerPaint } from "@/lib/container-id";
import { cn, formatPeriod } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "reviewed", label: "Reviewed" },
];

const SORTS = [
  { id: "status", label: "Pending first" },
  { id: "score_asc", label: "Score low → high" },
  { id: "score_desc", label: "Score high → low" },
  { id: "name", label: "Name A–Z" },
];

export function TeamOverview({ data, managerFirstName = "Manager" }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("status");
  const [viewMode, setViewMode] = useState("grid");
  const [sortOpen, setSortOpen] = useState(false);

  const monthLabel = formatPeriod(data.period);
  const progressPct =
    data.totalCount > 0 ? Math.round((data.reviewedCount / data.totalCount) * 100) : 0;

  const teamAvg = useMemo(() => {
    const scored = data.members.filter((m) => m.latestAverage !== null);
    if (scored.length === 0) return "--";
    const sum = scored.reduce((acc, m) => acc + m.latestAverage, 0);
    return (sum / scored.length).toFixed(1);
  }, [data.members]);

  const needsAttention = useMemo(() => {
    return [...data.members]
      .filter((m) => (m.trendDelta ?? 0) < 0 || (m.latestAverage !== null && m.latestAverage < 3.2))
      .sort((a, b) => (a.trendDelta ?? 0) - (b.trendDelta ?? 0))
      .slice(0, 3);
  }, [data.members]);

  const nextPending = useMemo(
    () => data.members.find((m) => !m.reviewedThisMonth) ?? null,
    [data.members]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.members.filter((member) => {
      if (statusFilter === "pending" && member.reviewedThisMonth) return false;
      if (statusFilter === "reviewed" && !member.reviewedThisMonth) return false;
      if (!q) return true;
      const cid = getContainerId(member.id).toLowerCase();
      return (
        member.name.toLowerCase().includes(q) ||
        (member.title ?? "").toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        cid.includes(q)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "score_asc") return (a.latestAverage ?? 99) - (b.latestAverage ?? 99);
      if (sortBy === "score_desc") return (b.latestAverage ?? -1) - (a.latestAverage ?? -1);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (a.reviewedThisMonth !== b.reviewedThisMonth) return a.reviewedThisMonth ? 1 : -1;
      return a.name.localeCompare(b.name);
    });
    return sorted;
  }, [data.members, query, statusFilter, sortBy]);

  function resetFilters() {
    setQuery("");
    setStatusFilter("all");
    setSortBy("status");
  }

  return (
    <div className="space-y-4">
      {/* Bento Row 1: Welcome & Progress + Needs Attention */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Tile tint="sky" className="flex flex-col justify-between gap-5 lg:col-span-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <StencilEyebrow>{monthLabel} cycle</StencilEyebrow>
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
                Good morning, {managerFirstName}
              </h1>
              <p className="text-[15px] text-muted-strong">
                {data.reviewedCount} of {data.totalCount} reviewed this month
              </p>
            </div>

            <div className="hidden w-52 shrink-0 sm:block">
              <ContainerSide paint="blue" unitId="CRYU 004217 3" />
            </div>
          </div>

          <div className="space-y-2">
            <div
              className="h-2.5 w-full overflow-hidden rounded-[6px] bg-tile"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${data.reviewedCount} of ${data.totalCount} employees reviewed`}
            >
              <div
                className="h-full rounded-[6px] bg-reefer-blue transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-strong">
              <span className="tabular-nums">{progressPct}% complete</span>
              <span>
                {data.pendingCount === 0
                  ? "Cycle complete"
                  : `${data.pendingCount} pending before close`}
              </span>
            </div>
          </div>
        </Tile>

        {/* Needs attention tile */}
        <Tile tint="clay" className="flex flex-col gap-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-ink">Needs attention</h2>
            <Tag tone="clay">Score drop</Tag>
          </div>

          {needsAttention.length === 0 ? (
            <p className="text-sm text-muted-strong">No units show a declining trend right now.</p>
          ) : (
            <ul className="space-y-2">
              {needsAttention.map((member) => (
                <li key={member.id}>
                  <Link
                    href={`/manager/review/${member.id}`}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e3c3ba] bg-tile px-3 py-2.5 transition-colors hover:bg-frost"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className="h-8 w-8 shrink-0 overflow-hidden rounded-[7px] border border-line"
                        style={{ backgroundColor: getContainerPaint(member.id).tint }}
                      >
                        {member.avatarUri ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={member.avatarUri} alt="" width={32} height={32} className="h-full w-full object-cover" loading="lazy" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{member.name}</p>
                        <p className="text-xs text-muted-text tabular-nums">
                          {member.latestAverage?.toFixed(1)}/5 latest
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-semibold text-status-attention-text tabular-nums">
                      <ArrowDownRight className="h-3.5 w-3.5" />
                      {member.trendDelta.toFixed(1)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tile>
      </div>

      {/* Bento Row 2: 3 Stat tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Reviewed"
          value={data.reviewedCount}
          sub={`Of ${data.totalCount} team members`}
          tint="sage"
          valueClassName="text-status-good-text"
        />
        <StatTile
          label="Pending"
          value={data.pendingCount}
          sub={data.pendingCount === 0 ? "All caught up" : "Waiting for check-in"}
          tint="sand"
          valueClassName={data.pendingCount > 0 ? "text-status-pending-text" : "text-ink"}
        />
        <StatTile
          label="Team average"
          value={teamAvg === "--" ? "--" : `${teamAvg}/5`}
          sub="Across latest logged reviews"
          tint="white"
        />
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-col gap-3 pt-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, role, or ID"
              aria-label="Search team members"
              className="pl-9"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-[10px] border border-line bg-tile p-1"
            role="tablist"
            aria-label="Filter by status"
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
                    "min-h-[34px] cursor-pointer rounded-[7px] px-3 py-1 text-xs font-semibold transition-colors",
                    active ? "bg-ink text-white" : "text-muted-strong hover:bg-frost hover:text-ink"
                  )}
                >
                  {filter.label}{" "}
                  <span className={cn("ml-1 tabular-nums", active ? "text-tint-sky" : "text-muted-text")}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              onClick={() => setSortOpen((open) => !open)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[9px] border border-line bg-tile px-3 text-xs font-semibold text-ink transition-colors hover:bg-frost"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-text" aria-hidden="true" />
              <span>{SORTS.find((s) => s.id === sortBy)?.label ?? "Sort"}</span>
              <ChevronDown className={cn("h-3.5 w-3.5 text-muted-text transition-transform", sortOpen && "rotate-180")} aria-hidden="true" />
            </button>
            {sortOpen ? (
              <ul
                role="listbox"
                aria-label="Sort team members"
                className="absolute right-0 top-11 z-30 min-w-[164px] rounded-[10px] border border-line bg-tile p-1 shadow-[0_8px_20px_rgba(20,32,42,0.1)]"
              >
                {SORTS.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={sortBy === option.id}
                      onClick={() => {
                        setSortBy(option.id);
                        setSortOpen(false);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-3 py-2 text-left text-xs font-medium transition-colors",
                        sortBy === option.id
                          ? "bg-tint-sky font-semibold text-[#1f5075]"
                          : "text-ink hover:bg-frost"
                      )}
                    >
                      {option.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div
            className="inline-flex rounded-[9px] border border-line bg-tile p-0.5"
            role="group"
            aria-label="Switch view"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px]",
                viewMode === "grid" ? "bg-ink text-white" : "text-muted-strong hover:bg-frost"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px]",
                viewMode === "list" ? "bg-ink text-white" : "text-muted-strong hover:bg-frost"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {nextPending ? (
            <Link
              href={`/manager/review/${nextPending.id}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-[9px] bg-signal-orange-cta px-4 text-xs font-semibold text-white transition-colors hover:bg-signal-orange-hover"
            >
              Next pending
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Empty states */}
      {data.members.length === 0 ? (
        <Tile className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <ContainerDoors paint="blue" ajar width={140} />
          <p className="font-display text-xl font-semibold text-ink">No team members yet</p>
          <p className="max-w-sm text-sm text-muted-text">
            Run schema.sql in Supabase to populate the 20 employees.
          </p>
        </Tile>
      ) : filtered.length === 0 ? (
        <Tile className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <ContainerDoors paint="sage" ajar width={140} />
          <p className="font-display text-xl font-semibold text-ink">No matching results</p>
          <p className="max-w-sm text-sm text-muted-text">
            Adjust your search or status filter to show more team members.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </Tile>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => {
            const unitId = getContainerId(member.id);
            const paint = getContainerPaint(member.id);
            const statusState = member.reviewedThisMonth
              ? "good"
              : member.latestAverage !== null && member.latestAverage < 3
                ? "attention"
                : "pending";
            const statusLabel = member.reviewedThisMonth
              ? "Reviewed"
              : statusState === "attention"
                ? "Attention"
                : "Pending";
            const lineColor =
              statusState === "attention"
                ? "#C2412D"
                : member.latestAverage >= 4
                  ? "#2E8B57"
                  : "#2F6F9F";

            return (
              <Link
                key={member.id}
                href={`/manager/review/${member.id}`}
                className="bento-tile bento-tile-interactive group flex flex-col justify-between gap-4 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-line"
                      style={{ backgroundColor: paint.tint }}
                    >
                      {member.avatarUri ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.avatarUri}
                          alt={`${member.name} avatar`}
                          width={44}
                          height={44}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-ink group-hover:text-reefer-blue">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-muted-text">
                        {member.title ?? member.email}
                      </p>
                      <p className="mt-0.5 font-stencil text-[10px] tracking-[0.06em] text-muted-text">
                        {unitId}
                      </p>
                    </div>
                  </div>
                  <StatusDot state={statusState} label={statusLabel} />
                </div>

                <div className="flex items-end justify-between gap-3 border-t border-line pt-3.5">
                  <div>
                    <p className="font-display text-2xl font-bold leading-none text-ink tabular-nums">
                      {member.latestAverage !== null ? member.latestAverage.toFixed(1) : "--"}
                      <span className="ml-0.5 text-xs font-normal text-muted-text">/5</span>
                    </p>
                    {member.latestScores ? (
                      <div className="mt-1.5 flex gap-1.5 text-[11px] font-medium text-muted-strong tabular-nums">
                        <span>O {member.latestScores.output_quality}</span>
                        <span>·</span>
                        <span>A {member.latestScores.attendance}</span>
                        <span>·</span>
                        <span>T {member.latestScores.teamwork}</span>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-muted-text">No reviews yet</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Sparkline
                      points={member.sparkline}
                      stroke={lineColor}
                      width={76}
                      height={24}
                      label={`${member.name} trend`}
                    />
                    <ChevronRight className="h-4 w-4 text-muted-text transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Tile className="overflow-hidden p-0 sm:p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-frost text-xs font-medium text-muted-strong">
                  <th className="px-5 py-3">Person</th>
                  <th className="px-4 py-3 whitespace-nowrap">Unit ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Latest</th>
                  <th className="px-4 py-3 whitespace-nowrap">O / A / T</th>
                  <th className="px-4 py-3 whitespace-nowrap">6-mo trend</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((member) => {
                  const unitId = getContainerId(member.id);
                  const statusState = member.reviewedThisMonth
                    ? "good"
                    : member.latestAverage !== null && member.latestAverage < 3
                      ? "attention"
                      : "pending";
                  return (
                    <tr key={member.id} className="transition-colors hover:bg-frost/60">
                      <td className="px-5 py-3">
                        <Link href={`/manager/review/${member.id}`} className="flex items-center gap-2.5">
                          <div
                            className="h-8 w-8 shrink-0 overflow-hidden rounded-[7px] border border-line"
                            style={{ backgroundColor: getContainerPaint(member.id).tint }}
                          >
                            {member.avatarUri ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={member.avatarUri} alt="" width={32} height={32} className="h-full w-full object-cover" loading="lazy" />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-ink hover:text-reefer-blue">{member.name}</p>
                            <p className="text-xs text-muted-text">{member.title ?? member.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-stencil text-[11px] text-muted-text whitespace-nowrap">
                        {unitId}
                      </td>
                      <td className="px-4 py-3">
                        <StatusDot
                          state={statusState}
                          label={
                            member.reviewedThisMonth
                              ? "Reviewed"
                              : statusState === "attention"
                                ? "Attention"
                                : "Pending"
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-right font-display font-bold tabular-nums">
                        {member.latestAverage !== null ? `${member.latestAverage.toFixed(1)}/5` : "--"}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-strong tabular-nums whitespace-nowrap">
                        {member.latestScores
                          ? `${member.latestScores.output_quality} / ${member.latestScores.attendance} / ${member.latestScores.teamwork}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Sparkline
                          points={member.sparkline}
                          stroke={statusState === "attention" ? "#C2412D" : "#2F6F9F"}
                          width={72}
                          height={22}
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/manager/review/${member.id}`}
                          className="inline-flex h-8 items-center rounded-[7px] border border-line bg-tile px-3 text-xs font-semibold text-ink hover:bg-frost"
                        >
                          {member.reviewedThisMonth ? "View" : "Review"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Tile>
      )}
    </div>
  );
}
