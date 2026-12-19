import { ArrowUpRight, ArrowDownRight, Minus } from "@phosphor-icons/react/dist/ssr";
import { getSession } from "@/lib/auth";
import { getEmployeeDashboard } from "@/lib/data";
import { StatusDot } from "@/components/graphics";
import { YardAvatar } from "@/components/yard-avatar";
import { Tile, Tag, StencilEyebrow, TileHeader, ScoreCells } from "@/components/yard-primitives";
import { MotionTilesScope, CountUpNumber } from "@/components/motion-primitives";
import { Sparkline } from "@/components/sparkline";
import { ScoreTrendChart } from "@/components/score-trend-chart";
import { GrowthSummaryCard } from "@/components/growth-summary-card";
import { ReviewTimeline } from "@/components/review-timeline";
import { formatPeriod } from "@/lib/utils";
import { getContainerId } from "@/lib/container-id";

export const dynamic = "force-dynamic";

function calcDelta(reviews, key) {
  if (reviews.length < 2) return null;
  return reviews[0][key] - reviews[1][key];
}

function DeltaTag({ delta }) {
  if (delta === null) return null;
  const tone = delta > 0 ? "sage" : delta < 0 ? "clay" : "neutral";
  return (
    <Tag tone={tone} className="tabular-nums">
      {delta > 0 ? (
        <ArrowUpRight className="h-3 w-3" weight="regular" aria-hidden="true" />
      ) : delta < 0 ? (
        <ArrowDownRight className="h-3 w-3" weight="regular" aria-hidden="true" />
      ) : (
        <Minus className="h-3 w-3" weight="regular" aria-hidden="true" />
      )}
      {delta > 0 ? `+${delta}` : delta} vs prior
    </Tag>
  );
}

export default async function EmployeePage() {
  const session = await getSession();
  const { reviews } = await getEmployeeDashboard(session.id);

  const latest = reviews[0] ?? null;
  const previous = reviews[1] ?? null;
  const overallDelta =
    latest && previous
      ? Number((latest.average - previous.average).toFixed(1))
      : null;

  const unitId = getContainerId(session.id);
  const ordered = [...reviews].reverse();

  const dimensionCards = [
    {
      label: "Output quality",
      index: "01",
      key: "output_quality",
      tint: "sky",
      stroke: "#1c65c8",
    },
    {
      label: "Attendance",
      index: "02",
      key: "attendance",
      tint: "sage",
      stroke: "#008665",
    },
    {
      label: "Teamwork",
      index: "03",
      key: "teamwork",
      tint: "sand",
      stroke: "#d55c13",
    },
  ];

  return (
    <MotionTilesScope className="grid grid-cols-1 gap-4 md:grid-cols-12">
      {/* Hero tile */}
      <Tile motion tint="ink" className="relative overflow-hidden md:col-span-12">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <YardAvatar userId={session.id} name={session.name} size="lg" />
            <div>
              <StencilEyebrow>{unitId}</StencilEyebrow>
              <h1 className="mt-0.5 font-display text-3xl font-bold tracking-tight text-ink">
                Welcome back, {session.name.split(" ")[0]}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-text">
                <span>{session.title ?? "Team member"}</span>
                {latest ? (
                  <StatusDot state="good" label={`Latest ${formatPeriod(latest.period, { short: true })}`} />
                ) : (
                  <StatusDot state="pending" label="Awaiting first review" />
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1.5">
            <p className="text-xs font-medium text-muted-text">Latest overall</p>
            {latest ? (
              <div className="flex items-baseline gap-1.5">
                <CountUpNumber
                  value={latest.average}
                  decimals={1}
                  className="readout font-display text-6xl font-bold leading-none tracking-tight tabular-nums"
                />
                <span className="text-sm text-muted-text">/5</span>
              </div>
            ) : (
              <span className="font-display text-2xl font-semibold text-muted-text">--</span>
            )}
            {overallDelta !== null ? (
              <Tag tone={overallDelta > 0 ? "sage" : overallDelta < 0 ? "clay" : "neutral"} className="tabular-nums">
                {overallDelta > 0 ? `+${overallDelta.toFixed(1)}` : overallDelta.toFixed(1)} vs last month
              </Tag>
            ) : null}
          </div>
        </div>
      </Tile>

      {/* Three tinted dimension tiles */}
      {latest
        ? dimensionCards.map((dim) => (
            <Tile
              key={dim.key}
              motion
              tint={dim.tint}
              className="flex flex-col justify-between gap-3 md:col-span-4"
            >
              <TileHeader
                index={dim.index}
                title={dim.label}
                meta={<DeltaTag delta={calcDelta(reviews, dim.key)} />}
                className="border-ink/10"
              />
              <div className="flex items-end justify-between gap-3">
                <div className="space-y-2.5">
                  <p className="font-display text-5xl font-bold leading-none text-ink tabular-nums">
                    <CountUpNumber value={latest[dim.key]} decimals={0} duration={500} />
                    <span className="ml-0.5 text-sm font-normal text-muted-strong">/5</span>
                  </p>
                  <ScoreCells value={latest[dim.key]} size="md" label={`${dim.label} ${latest[dim.key]} of 5`} />
                </div>
                <Sparkline
                  points={ordered.map((r) => r[dim.key])}
                  stroke={dim.stroke}
                  label={`${dim.label} trend`}
                />
              </div>
            </Tile>
          ))
        : null}

      {/* Main bento body: wide chart + growth summary on left, tall timeline on right */}
      <div className="flex flex-col gap-4 md:col-span-12 lg:col-span-7">
        <ScoreTrendChart reviews={reviews} />
        <GrowthSummaryCard reviewCount={reviews.length} />
      </div>

      <div className="md:col-span-12 lg:col-span-5">
        <ReviewTimeline reviews={reviews} className="h-full" />
      </div>
    </MotionTilesScope>
  );
}
