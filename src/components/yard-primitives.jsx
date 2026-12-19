import { cn } from "@/lib/utils";

const TINTS = {
  white: "bg-tile",
  ink: "surface-ink has-grid",
  sky: "bg-tint-sky border-brand-200",
  sage: "bg-tint-sage border-good-200",
  sand: "bg-tint-sand border-pending-200",
  clay: "bg-tint-clay border-attention-200",
};

export function Tile({
  children,
  tint = "white",
  interactive = false,
  motion = false,
  className,
  ...props
}) {
  return (
    <div
      data-motion-tile={motion ? "" : undefined}
      className={cn(
        "bento-tile p-5 sm:p-6",
        TINTS[tint] ?? TINTS.white,
        interactive && "bento-tile-interactive",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Tag({ children, tone = "neutral", className }) {
  const tones = {
    neutral: "bg-muted text-muted-strong border-line",
    sky: "bg-tint-sky text-brand-700 border-brand-200",
    sage: "bg-tint-sage text-status-good-text border-good-200",
    sand: "bg-tint-sand text-status-pending-text border-pending-200",
    clay: "bg-tint-clay text-status-attention-text border-attention-200",
    orange: "bg-accent-50 text-accent-700 border-accent-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] border px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] whitespace-nowrap",
        tones[tone] ?? tones.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

export function StencilEyebrow({ children, className }) {
  return (
    <span
      className={cn(
        "font-stencil text-[10px] tracking-[0.1em] uppercase text-muted-text",
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatTile({
  label,
  value,
  sub,
  tint = "white",
  motion = false,
  valueClassName,
  className,
}) {
  return (
    <Tile
      tint={tint}
      motion={motion}
      className={cn("flex flex-col justify-between gap-2 p-5", className)}
    >
      <span className="text-xs font-medium text-muted-strong">{label}</span>
      <div>
        <p
          className={cn(
            "font-display text-3xl font-bold leading-none tracking-tight text-ink tabular-nums",
            valueClassName
          )}
        >
          {value}
        </p>
        {sub ? <p className="mt-1.5 text-xs text-muted-text">{sub}</p> : null}
      </div>
    </Tile>
  );
}

export function BentoSkeleton({ tiles = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12" role="status" aria-label="Loading">
      <div className="bento-tile surface-ink t-skeleton h-40 p-6 md:col-span-12" />
      {Array.from({ length: tiles }).map((_, idx) => (
        <div
          key={idx}
          className="bento-tile t-skeleton h-32 bg-tile p-5 md:col-span-6 lg:col-span-4"
        />
      ))}
    </div>
  );
}

/* Tile header: stencil index, title, optional meta on the right, hairline rule below. */
export function TileHeader({ index, title, meta, as: Heading = "h2", className }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3 border-b border-line pb-3", className)}>
      <div className="flex min-w-0 items-baseline gap-2.5">
        {index ? (
          <span className="font-stencil text-[11px] tracking-[0.1em] text-muted-text tabular-nums">{index}</span>
        ) : null}
        <Heading className="truncate font-display text-[17px] font-semibold tracking-tight text-ink">{title}</Heading>
      </div>
      {meta ? <div className="shrink-0 text-xs text-muted-text">{meta}</div> : null}
    </div>
  );
}

/* Five-cell score meter, like the charge cells on a reefer panel. The number is always
   shown next to it, so the cells are a second reading, never the only one. */
export function ScoreCells({ value, max = 5, size = "sm", label, className }) {
  const filled = Math.round(Number(value) || 0);
  const cell = size === "lg" ? "h-2.5 w-6" : size === "md" ? "h-2 w-4" : "h-1.5 w-2.5";
  return (
    <span
      role="img"
      aria-label={label ?? `${value ?? "no"} of ${max}`}
      className={cn("inline-flex items-center gap-[3px]", className)}
    >
      {Array.from({ length: max }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "rounded-[2px]",
            cell,
            idx < filled ? (filled <= 2 ? "bg-status-attention" : "bg-reefer-blue") : "bg-line"
          )}
        />
      ))}
    </span>
  );
}

/* One cell per person in the cycle: lit when that review is logged. */
export function CycleCells({ done, total, className }) {
  return (
    <div
      role="img"
      aria-label={`${done} of ${total} reviews logged`}
      className={cn("grid gap-1", className)}
      style={{ gridTemplateColumns: `repeat(${Math.max(total, 1)}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          data-cycle-cell=""
          style={{ transitionDelay: `${idx * Math.min(20, 400 / Math.max(total, 1))}ms` }}
          className={cn(
            "t-cell h-7 rounded-[3px] border",
            idx < done ? "border-cta-edge bg-cta" : "border-line-strong bg-transparent"
          )}
        />
      ))}
    </div>
  );
}
