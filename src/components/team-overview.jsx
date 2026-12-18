"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ChevronRight,
  RotateCcw,
  LayoutGrid,
  List,
  ArrowRight,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ContainerDoors,
  FrostEdge,
  IndicatorLed,
} from "@/components/graphics";
import { LcdReadout, Plate, StencilLabel } from "@/components/yard-primitives";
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

export function TeamOverview({ data }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("status");
  const [viewMode, setViewMode] = useState("grid");

  const monthLabel = formatPeriod(data.period);

  const teamAvg = useMemo(() => {
    const scored = data.members.filter((m) => m.latestAverage !== null);
    if (scored.length === 0) return "--";
    const sum = scored.reduce((acc, m) => acc + m.latestAverage, 0);
    return (sum / scored.length).toFixed(1);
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
      if (sortBy === "score_asc") {
        return (a.latestAverage ?? 99) - (b.latestAverage ?? 99);
      }
      if (sortBy === "score_desc") {
        return (b.latestAverage ?? -1) - (a.latestAverage ?? -1);
      }
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (a.reviewedThisMonth !== b.reviewedThisMonth) {
        return a.reviewedThisMonth ? 1 : -1;
      }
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
    <div className="space-y-6">
      {/* Dark Yard Status Header Band */}
      <Plate dark rivets className="relative overflow-hidden p-5 sm:p-6">
        <FrostEdge className="absolute right-0 top-0" flip />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="font-display text-4xl font-black uppercase leading-none tracking-[0.04em] text-frost-paper sm:text-5xl">
              Yard Status
            </h1>
            <p className="text-sm text-rime">
              {monthLabel} check-in cycle · {data.totalCount} active reefer units on terminal floor.
            </p>

            {/* 20 small container silhouettes progress strip */}
            <div className="pt-3">
              <div
                className="flex flex-wrap gap-1.5"
                role="progressbar"
                aria-valuenow={data.reviewedCount}
                aria-valuemin={0}
                aria-valuemax={data.totalCount}
                aria-label={`${data.reviewedCount} of ${data.totalCount} units reviewed in ${monthLabel}`}
              >
                {data.members.map((unit) => (
                  <span
                    key={unit.id}
                    title={`${unit.name}: ${unit.reviewedThisMonth ? "Reviewed" : "Pending"}`}
                    className={cn(
                      "inline-flex h-4 w-6 items-center justify-center rounded-[1px] border",
                      unit.reviewedThisMonth
                        ? "border-lcd-green/80 bg-lcd-green/85"
                        : "border-lockbar-steel/60 bg-steel-panel"
                    )}
                    aria-hidden="true"
                  >
                    <span
                      className={cn(
                        "h-2.5 w-[2px]",
                        unit.reviewedThisMonth ? "bg-steel-ink/40" : "bg-lcd-amber/75"
                      )}
                    />
                  </span>
                ))}
              </div>
              <p className="mt-1.5 font-stencil text-[10px] tracking-[0.12em] uppercase text-[#b8c4c9]">
                {data.pendingCount === 0
                  ? "All units logged for this cycle"
                  : `${data.pendingCount} pending unit${data.pendingCount === 1 ? "" : "s"} remaining`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <LcdReadout
              label="Units Reviewed"
              value={`${data.reviewedCount}/${data.totalCount}`}
              tone={data.pendingCount === 0 ? "green" : "green"}
              size="lg"
            />
            <LcdReadout
              label="Pending"
              value={String(data.pendingCount).padStart(2, "0")}
              tone={data.pendingCount > 0 ? "amber" : "green"}
              size="lg"
            />
            <LcdReadout
              label="Team Avg"
              value={teamAvg}
              unit="/5"
              tone={teamAvg === "--" ? "amber" : Number(teamAvg) >= 3.5 ? "green" : "amber"}
              size="lg"
            />
          </div>
        </div>
      </Plate>

      {/* Controls Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-ink/70"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, role, or CRYU ID"
              aria-label="Search units"
              className="pl-9"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-[2px] border-2 border-steel-ink bg-manifest-paper p-1"
            role="tablist"
            aria-label="Filter units by status"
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
                    "min-h-[32px] cursor-pointer rounded-[2px] px-2.5 py-1 font-stencil text-[11px] tracking-[0.06em] uppercase transition-colors",
                    active
                      ? "bg-steel-ink text-frost-paper"
                      : "text-steel-ink hover:bg-rime"
                  )}
                >
                  {filter.label}{" "}
                  <span className={cn("ml-0.5 tabular-nums", active ? "text-lcd-green" : "text-muted-foreground")}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex h-10 items-center">
            <ArrowUpDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-steel-ink" aria-hidden="true" />
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort units"
              className="h-10 cursor-pointer rounded-[2px] border-2 border-steel-ink bg-manifest-paper pl-8 pr-3 text-xs font-semibold uppercase tracking-[0.04em] text-steel-ink focus-visible:border-reefer-blue appearance-auto"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex rounded-[2px] border-2 border-steel-ink bg-manifest-paper p-0.5"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Unit tile grid"
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[1px]",
                viewMode === "grid" ? "bg-steel-ink text-frost-paper" : "text-steel-ink hover:bg-rime"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              aria-label="Compact list view"
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-[1px]",
                viewMode === "list" ? "bg-steel-ink text-frost-paper" : "text-steel-ink hover:bg-rime"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {nextPending ? (
            <Link
              href={`/manager/review/${nextPending.id}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-[2px] border-2 border-steel-ink bg-container-red px-3.5 font-display text-base font-extrabold uppercase tracking-[0.06em] text-frost-paper plate-shadow-sm transition-colors hover:bg-[#9c2f23]"
            >
              Next pending
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Empty states */}
      {data.members.length === 0 ? (
        <Plate className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <ContainerDoors paint="blue" ajar width={160} />
          <p className="font-display text-2xl font-extrabold uppercase tracking-[0.04em]">
            No units in the yard
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Run schema.sql in Supabase to populate the 20 employee units.
          </p>
        </Plate>
      ) : filtered.length === 0 ? (
        <Plate className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <ContainerDoors paint="white" ajar width={150} />
          <p className="font-display text-2xl font-extrabold uppercase tracking-[0.04em]">
            No matching units found
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Clear your search query or switch status filter to inspect all units.
          </p>
          <Button variant="steel" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset yard view
          </Button>
        </Plate>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => {
            const paint = getContainerPaint(member.id);
            const unitId = getContainerId(member.id);
            const scoreTone =
              member.latestAverage === null
                ? "amber"
                : member.latestAverage >= 4
                  ? "green"
                  : member.latestAverage >= 3
                    ? "amber"
                    : "red";
            const ledState = member.reviewedThisMonth
              ? "reviewed"
              : member.latestAverage !== null && member.latestAverage < 3
                ? "alert"
                : "pending";
            const ledLabel = member.reviewedThisMonth
              ? "Reviewed"
              : ledState === "alert"
                ? "Pending · Attention"
                : "Pending";

            return (
              <Link
                key={member.id}
                href={`/manager/review/${member.id}`}
                className="yard-tile group flex flex-col rounded-[2px] border-2 border-steel-ink manifest-sheet plate-shadow"
              >
                {/* Corrugated painted top rail */}
                <div
                  className="flex items-center justify-between gap-2 border-b-2 border-steel-ink px-3.5 py-1.5"
                  style={{
                    backgroundColor: paint.fill,
                    color: paint.text,
                    backgroundImage: `repeating-linear-gradient(90deg, transparent 0px, transparent 8px, rgba(0,0,0,0.12) 8px, rgba(0,0,0,0.12) 12px)`,
                  }}
                >
                  <span className="font-stencil text-[11px] font-bold tracking-[0.1em]">
                    {unitId}
                  </span>
                  <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.08em] opacity-90">
                    45R1
                  </span>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-[2px] border-2 border-steel-ink"
                      style={{ backgroundColor: paint.fill }}
                    >
                      {member.avatarUri ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.avatarUri}
                          alt={`${member.name} avatar`}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : null}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-2xl font-extrabold uppercase leading-none tracking-[0.02em] text-steel-ink group-hover:text-reefer-blue">
                        {member.name}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {member.title ?? member.email}
                      </p>
                      <div className="mt-1.5">
                        <IndicatorLed
                          state={ledState}
                          label={ledLabel}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dark LCD readout strip */}
                  <div className="lcd-screen flex items-center justify-between gap-3 rounded-[2px] px-3 py-2">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={cn(
                          "font-lcd text-xl font-bold leading-none tabular-nums",
                          scoreTone === "green"
                            ? "lcd-num-green"
                            : scoreTone === "amber"
                              ? "lcd-num-amber"
                              : "lcd-num-red"
                        )}
                      >
                        {member.latestAverage !== null ? member.latestAverage.toFixed(1) : "--"}
                      </span>
                      <span className="font-lcd text-[11px] font-bold text-[#c8d4d9]">/5</span>
                    </div>

                    <Sparkline points={member.sparkline} label={`${member.name} trend`} />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    {member.latestScores ? (
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <StencilLabel tone="muted">O:{member.latestScores.output_quality}</StencilLabel>
                        <StencilLabel tone="muted">A:{member.latestScores.attendance}</StencilLabel>
                        <StencilLabel tone="muted">T:{member.latestScores.teamwork}</StencilLabel>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">No reviews yet</span>
                    )}

                    <span className="inline-flex items-center gap-0.5 font-display text-sm font-extrabold uppercase tracking-[0.05em] text-steel-ink group-hover:text-container-red">
                      {member.reviewedThisMonth ? "Open" : "Review"}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        /* Dense Table List View */
        <Plate className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-steel-ink bg-steel-ink font-display text-xs font-extrabold uppercase tracking-[0.08em] text-frost-paper">
                  <th className="px-4 py-3">Unit ID</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Avg</th>
                  <th className="px-4 py-3 whitespace-nowrap">O / A / T</th>
                  <th className="px-4 py-3 whitespace-nowrap">6-Mo Trend</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-ink/25">
                {filtered.map((member) => {
                  const unitId = getContainerId(member.id);
                  const paint = getContainerPaint(member.id);
                  return (
                    <tr key={member.id} className="transition-colors hover:bg-rime/55">
                      <td className="px-4 py-3 font-stencil text-xs tracking-[0.06em] whitespace-nowrap">
                        {unitId}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/manager/review/${member.id}`} className="flex items-center gap-2.5">
                          <div
                            className="h-8 w-8 shrink-0 overflow-hidden rounded-[2px] border border-steel-ink"
                            style={{ backgroundColor: paint.fill }}
                          >
                            {member.avatarUri ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={member.avatarUri} alt="" width={32} height={32} className="h-full w-full object-cover" loading="lazy" />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-steel-ink hover:text-reefer-blue">{member.name}</p>
                            <p className="text-xs text-muted-foreground">{member.title ?? member.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <IndicatorLed
                          state={member.reviewedThisMonth ? "reviewed" : "pending"}
                          label={member.reviewedThisMonth ? "Reviewed" : "Pending"}
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-stencil text-sm font-bold tabular-nums">
                          {member.latestAverage !== null ? `${member.latestAverage.toFixed(1)}/5` : "--"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-stencil text-xs tabular-nums whitespace-nowrap">
                        {member.latestScores
                          ? `${member.latestScores.output_quality} / ${member.latestScores.attendance} / ${member.latestScores.teamwork}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-block rounded-[2px] bg-steel-ink px-2 py-1">
                          <Sparkline points={member.sparkline} label={`${member.name} trend`} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/manager/review/${member.id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-[2px] border-2 border-steel-ink bg-manifest-paper px-2.5 text-xs font-bold uppercase tracking-[0.04em] hover:bg-hivis-yellow"
                        >
                          {member.reviewedThisMonth ? "Open" : "Review"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Plate>
      )}
    </div>
  );
}
