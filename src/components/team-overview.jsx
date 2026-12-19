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
import { Tile, Tag, StencilEyebrow, TileHeader, ScoreCells, CycleCells } from "@/components/yard-primitives";
import { CountUpNumber } from "@/components/motion-primitives";
import { SlidingTabs } from "@/components/sliding-tabs";
import { Sparkline } from "@/components/sparkline";
import { createScope, revealTiles } from "@/lib/motion";
import { getContainerId, getContainerPaint } from "@/lib/container-id";
import { cn, formatPeriod } from "@/lib/utils";

// Team card trend line: red when the latest score dropped, green when it rose, blue when flat.
function trendColor(delta) {
  if (delta < 0) return "#c13c3b";
  if (delta > 0) return "#298646";
  return "#1c65c8";
}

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
      {/* Row 1: ink control panel + team average */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Tile motion tint="ink" className="flex flex-col justify-between gap-6 lg:col-span-8">
          <div className="flex items-start justify-between gap-5">
            <div className="space-y-2">
              <StencilEyebrow>{monthLabel} · review cycle</StencilEyebrow>
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Good morning, {managerFirstName}
              </h1>
            </div>
            <div className="hidden w-72 shrink-0 sm:block">
              <ContainerSide unitId={`TEAM OF ${data.totalCount}`} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-end justify-between gap-4">
              <p className="font-display leading-none tabular-nums">
                <span className="readout text-6xl font-bold tracking-tight">
                  <CountUpNumber value={data.reviewedCount} decimals={0} />
                </span>
                <span className="ml-1.5 text-2xl font-semibold text-muted-text">/ {data.totalCount}</span>
              </p>
              <p className="pb-1 text-right text-sm text-muted-strong">
                {data.pendingCount === 0
                  ? "Every review is logged"
                  : `${data.pendingCount} still to log before close`}
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${data.reviewedCount} of ${data.totalCount} employees reviewed`}
            >
              <CycleCells done={barReady ? data.reviewedCount : 0} total={data.totalCount} />
            </div>
            <p className="font-stencil text-[11px] uppercase tracking-[0.1em] text-muted-text">
              One cell per person · {progressPct}% logged
            </p>
          </div>
        </Tile>

        <Tile motion className="flex flex-col justify-between gap-5 lg:col-span-4">
          <TileHeader index="01" title="Team average" meta="Latest reviews" />
          <div>
            <p className="font-display text-6xl font-bold leading-none tracking-tight text-ink tabular-nums">
              {teamAvgNum === null ? "--" : <CountUpNumber value={teamAvgNum} decimals={1} />}
              <span className="ml-1 text-xl font-semibold text-muted-text">/5</span>
            </p>
            {teamAvgNum !== null ? <ScoreCells value={teamAvgNum} size="lg" className="mt-4" /> : null}
          </div>
          <p className="text-sm text-muted-strong">
            {teamAvgNum === null
              ? "No reviews logged yet."
              : teamAvgNum >= 4
                ? "Most of the team is exceeding expectations."
                : teamAvgNum >= 3
                  ? "The team is meeting expectations overall."
                  : "The team is below expectations overall."}
          </p>
        </Tile>
      </div>

      {/* Row 2: status counts + needs attention */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <Tile motion className="flex flex-col justify-between gap-4 lg:col-span-3">
          <TileHeader index="02" title="Reviewed" />
          <div className="flex items-end justify-between gap-3">
            <p className="font-display text-5xl font-bold leading-none tracking-tight text-ink tabular-nums">
              <CountUpNumber value={data.reviewedCount} decimals={0} />
            </p>
            <StatusDot state="good" label="Logged" />
          </div>
        </Tile>

        <Tile motion tint="sand" className="flex flex-col justify-between gap-4 lg:col-span-3">
          <TileHeader index="03" title="Pending" />
          <div className="flex items-end justify-between gap-3">
            <p className="font-display text-5xl font-bold leading-none tracking-tight text-ink tabular-nums">
              <CountUpNumber value={data.pendingCount} decimals={0} />
            </p>
            <StatusDot state="pending" label={data.pendingCount === 0 ? "All caught up" : "Waiting"} />
          </div>
        </Tile>

        <Tile motion className="flex flex-col gap-1 sm:col-span-2 lg:col-span-6">
          <TileHeader
            index="04"
            title="Needs attention"
            meta={<Tag tone="clay">Score drop</Tag>}
          />
          {needsAttention.length === 0 ? (
            <p className="py-3 text-sm text-muted-strong">Nobody shows a declining trend right now.</p>
          ) : (
            <ul className="divide-y divide-line">
              {needsAttention.map((member) => (
                <li key={member.id}>
                  <Link
                    href={`/manager/review/${member.id}`}
                    className="t-field group -mx-2 flex min-h-[48px] items-center justify-between gap-3 rounded-[8px] px-2 py-2 hover:bg-frost"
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
                      <p className="truncate text-sm font-semibold text-ink">{member.name}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <span className="hidden text-xs text-muted-text tabular-nums sm:inline">
                        {member.latestAverage?.toFixed(1)}/5 latest
                      </span>
                      <span className="inline-flex w-14 items-center justify-end gap-0.5 text-sm font-semibold text-status-attention-text tabular-nums">
                        <ArrowDownRight className="h-3.5 w-3.5" weight="regular" aria-hidden="true" />
                        {member.trendDelta.toFixed(1)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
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
              className="t-press inline-flex h-10 items-center gap-1.5 rounded-[9px] border border-cta-edge bg-cta px-4 text-xs font-semibold text-on-cta hover:bg-cta-hover"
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
            const lineColor = trendColor(member.trendDelta);

            return (
              <Link
                key={member.id}
                data-motion-tile=""
                href={`/manager/review/${member.id}`}
                className="bento-tile bento-tile-interactive group flex flex-col justify-between gap-3.5 p-5"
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

                <div className="grid grid-cols-[auto_1fr] items-end gap-x-5 border-t border-line pt-3.5">
                  <p className="font-display text-4xl font-bold leading-none tracking-tight text-ink tabular-nums">
                    {member.latestAverage !== null ? member.latestAverage.toFixed(1) : "--"}
                    <span className="ml-0.5 text-xs font-medium text-muted-text">/5</span>
                  </p>
                  {member.latestScores ? (
                    <dl className="grid gap-1 justify-self-end text-[11px] text-muted-strong">
                      {[
                        ["Output", member.latestScores.output_quality],
                        ["Attendance", member.latestScores.attendance],
                        ["Teamwork", member.latestScores.teamwork],
                      ].map(([name, score]) => (
                        <div key={name} className="flex items-center justify-end gap-2">
                          <dt className="w-[68px] text-right">{name}</dt>
                          <dd className="flex items-center gap-1.5">
                            <ScoreCells value={score} label={`${name} ${score} of 5`} />
                            <span className="w-2 font-semibold text-ink tabular-nums">{score}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="justify-self-end text-[11px] text-muted-text">No reviews yet</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Sparkline
                    points={member.sparkline}
                    stroke={lineColor}
                    width={120}
                    height={26}
                    label={`${member.name} trend`}
                  />
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-strong group-hover:text-ink">
                    {member.reviewedThisMonth ? "View" : "Review"}
                    <CaretRight
                      className="t-field h-3.5 w-3.5 group-hover:translate-x-0.5"
                      weight="regular"
                      aria-hidden="true"
                    />
                  </span>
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
                <tr className="surface-ink text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-strong">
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
                        {member.latestScores ? (
                          <span className="inline-flex items-center gap-2">
                            <ScoreCells value={member.latestScores.output_quality} label={`Output ${member.latestScores.output_quality} of 5`} />
                            <ScoreCells value={member.latestScores.attendance} label={`Attendance ${member.latestScores.attendance} of 5`} />
                            <ScoreCells value={member.latestScores.teamwork} label={`Teamwork ${member.latestScores.teamwork} of 5`} />
                          </span>
                        ) : (
                          "--"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Sparkline
                          points={member.sparkline}
                          stroke={trendColor(member.trendDelta)}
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
