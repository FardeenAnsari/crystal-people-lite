"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  MagnifyingGlass,
  CaretRight,
  CaretDown,
  ArrowCounterClockwise,
  SquaresFour,
  List,
  ArrowRight,
  ArrowDownRight,
  ArrowsDownUp,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Menu, MenuTrigger, MenuContent, MenuItem } from "@/components/ui/menu";
import { ContainerSide, ContainerDoors, StatusDot } from "@/components/graphics";
import { Tile, Tag, StencilEyebrow } from "@/components/yard-primitives";
import { CountUpNumber } from "@/components/motion-primitives";
import { SlidingTabs } from "@/components/sliding-tabs";
import { Sparkline } from "@/components/sparkline";
import { createScope, revealTiles } from "@/lib/motion";
import { getContainerId, getContainerPaint } from "@/lib/container-id";
import { cn, formatPeriod } from "@/lib/utils";

const SORTS = [
  { id: "status", label: "Pending first" },
  { id: "score_asc", label: "Score low to high" },
  { id: "score_desc", label: "Score high to low" },
  { id: "name", label: "Name A-Z" },
];

export function TeamOverview({ data, managerFirstName = "Manager" }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("status");
  const [viewMode, setViewMode] = useState("grid");
  const [barReady, setBarReady] = useState(false);
  const rootRef = useRef(null);

  const monthLabel = formatPeriod(data.period);
  const progressPct =
    data.totalCount > 0 ? Math.round((data.reviewedCount / data.totalCount) * 100) : 0;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const scope = createScope({ root }).add(() => {
      revealTiles(root, "[data-motion-tile]");
    });
    const frame = requestAnimationFrame(() => {
      setBarReady(true);
    });
    return () => {
      cancelAnimationFrame(frame);
      scope.revert();
    };
  }, []);

  const teamAvgNum = useMemo(() => {
    const scored = data.members.filter((m) => m.latestAverage !== null);
    if (scored.length === 0) return null;
    return scored.reduce((acc, m) => acc + m.latestAverage, 0) / scored.length;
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

  const filterItems = useMemo(
    () => [
      { id: "all", label: "All", count: data.totalCount },
      { id: "pending", label: "Pending", count: data.pendingCount },
      { id: "reviewed", label: "Reviewed", count: data.reviewedCount },
    ],
    [data.totalCount, data.pendingCount, data.reviewedCount]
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
    <div ref={rootRef} className="space-y-4">
      {/* Bento Row 1: Welcome & Progress + Needs Attention */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Tile motion tint="sky" className="flex flex-col justify-between gap-5 lg:col-span-8">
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
                className="t-progress-fill h-full w-full rounded-[6px] bg-reefer-blue"
                style={{ transform: `scaleX(${barReady ? progressPct / 100 : 0})` }}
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
        <Tile motion tint="clay" className="flex flex-col gap-3 lg:col-span-4">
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
                    className="t-field group flex items-center justify-between gap-3 rounded-[10px] border border-attention-200 bg-tile px-3 py-2.5 hover:bg-frost"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div
                        className="t-avatar-lift h-8 w-8 shrink-0 overflow-hidden rounded-[7px] border border-line"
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
                      <ArrowDownRight className="h-3.5 w-3.5" weight="regular" aria-hidden="true" />
                      {member.trendDelta.toFixed(1)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tile>
      </div>

      {/* Bento Row 2: 3 Stat tiles with count-up (white surface for 60/30/10 calm) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Tile motion tint="white" className="flex flex-col justify-between gap-2 p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-strong">
            <span className="h-2 w-2 rounded-full bg-status-good" aria-hidden="true" />
            Reviewed
          </span>
          <div>
            <p className="font-display text-3xl font-bold leading-none tracking-tight text-status-good-text tabular-nums">
              <CountUpNumber value={data.reviewedCount} decimals={0} />
            </p>
            <p className="mt-1.5 text-xs text-muted-text">Of {data.totalCount} team members</p>
          </div>
        </Tile>

        <Tile motion tint="white" className="flex flex-col justify-between gap-2 p-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-strong">
            <span className="h-2 w-2 rounded-full bg-status-pending" aria-hidden="true" />
            Pending
          </span>
          <div>
            <p
              className={cn(
                "font-display text-3xl font-bold leading-none tracking-tight tabular-nums",
                data.pendingCount > 0 ? "text-status-pending-text" : "text-ink"
              )}
            >
              <CountUpNumber value={data.pendingCount} decimals={0} />
            </p>
            <p className="mt-1.5 text-xs text-muted-text">
              {data.pendingCount === 0 ? "All caught up" : "Waiting for check-in"}
            </p>
          </div>
        </Tile>

        <Tile motion tint="white" className="flex flex-col justify-between gap-2 p-5">
          <span className="text-xs font-medium text-muted-strong">Team average</span>
          <div>
            <p className="font-display text-3xl font-bold leading-none tracking-tight text-ink tabular-nums">
              {teamAvgNum === null ? (
                "--"
              ) : (
                <CountUpNumber value={teamAvgNum} decimals={1} suffix="/5" />
              )}
            </p>
            <p className="mt-1.5 text-xs text-muted-text">Across latest logged reviews</p>
          </div>
        </Tile>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-col gap-3 pt-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text"
              weight="regular"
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

          <SlidingTabs
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            items={filterItems}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Menu>
            <MenuTrigger
              aria-label="Sort team members"
              className="inline-flex h-10 items-center gap-2 rounded-[9px] border border-line bg-tile px-3 text-xs font-semibold text-ink hover:bg-frost hover:border-line-strong"
            >
              <ArrowsDownUp className="h-3.5 w-3.5 text-muted-text" weight="regular" aria-hidden="true" />
              <span>{SORTS.find((s) => s.id === sortBy)?.label ?? "Sort"}</span>
              <CaretDown className="h-3.5 w-3.5 text-muted-text" weight="regular" aria-hidden="true" />
            </MenuTrigger>
            <MenuContent align="end" sideOffset={6} className="min-w-[172px]">
              {SORTS.map((option) => (
                <MenuItem
                  key={option.id}
                  onClick={() => setSortBy(option.id)}
                  className={cn(
                    sortBy === option.id &&
                      "bg-tint-sky font-semibold text-brand-700 data-[highlighted]:bg-tint-sky"
                  )}
                >
                  {option.label}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>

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
                "t-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px]",
                viewMode === "grid" ? "bg-ink text-white" : "text-muted-strong hover:bg-frost"
              )}
            >
              <SquaresFour className="h-4 w-4" weight="regular" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              className={cn(
                "t-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-[7px]",
                viewMode === "list" ? "bg-ink text-white" : "text-muted-strong hover:bg-frost"
              )}
            >
              <List className="h-4 w-4" weight="regular" />
            </button>
          </div>

          {nextPending ? (
            <Link
              href={`/manager/review/${nextPending.id}`}
              className="t-press inline-flex h-10 items-center gap-1.5 rounded-[9px] bg-signal-orange-cta px-4 text-xs font-semibold text-white hover:bg-signal-orange-hover"
            >
              Next pending
              <ArrowRight className="h-3.5 w-3.5" weight="regular" aria-hidden="true" />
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
            <ArrowCounterClockwise className="h-3.5 w-3.5" weight="regular" />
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
                ? "#ae3d3a"
                : member.latestAverage >= 4
                  ? "#287c42"
                  : "#306f98";

            return (
              <Link
                key={member.id}
                data-motion-tile=""
                href={`/manager/review/${member.id}`}
                className="bento-tile bento-tile-interactive group flex flex-col justify-between gap-4 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="t-avatar-lift h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-line"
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
                    <CaretRight
                      className="t-field h-4 w-4 text-muted-text group-hover:translate-x-0.5 group-hover:text-ink"
                      weight="regular"
                      aria-hidden="true"
                    />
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
                    <tr key={member.id} className="t-field hover:bg-frost/60">
                      <td className="px-5 py-3">
                        <Link href={`/manager/review/${member.id}`} className="group flex items-center gap-2.5">
                          <div
                            className="t-avatar-lift h-8 w-8 shrink-0 overflow-hidden rounded-[7px] border border-line"
                            style={{ backgroundColor: getContainerPaint(member.id).tint }}
                          >
                            {member.avatarUri ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={member.avatarUri} alt="" width={32} height={32} className="h-full w-full object-cover" loading="lazy" />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-ink group-hover:text-reefer-blue">{member.name}</p>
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
                          : "--"}
                      </td>
                      <td className="px-4 py-3">
                        <Sparkline
                          points={member.sparkline}
                          stroke={statusState === "attention" ? "#ae3d3a" : "#306f98"}
                          width={72}
                          height={22}
                          animate={false}
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/manager/review/${member.id}`}
                          className="t-press inline-flex h-8 items-center rounded-[7px] border border-line bg-tile px-3 text-xs font-semibold text-ink hover:bg-frost"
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
