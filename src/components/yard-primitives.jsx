import { cn } from "@/lib/utils";

const TINTS = {
  white: "bg-tile",
  sky: "bg-tint-sky border-[#cfe0eb]",
  sage: "bg-tint-sage border-[#cfe0d3]",
  sand: "bg-tint-sand border-[#e5dac6]",
  clay: "bg-tint-clay border-[#e7cec7]",
};

export function Tile({
  children,
  tint = "white",
  interactive = false,
  className,
  ...props
}) {
  return (
    <div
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
    sky: "bg-tint-sky text-[#1f5075] border-[#c8dbe8]",
    sage: "bg-tint-sage text-status-good-text border-[#c5dcc9]",
    sand: "bg-tint-sand text-status-pending-text border-[#e0d0b4]",
    clay: "bg-tint-clay text-status-attention-text border-[#e3c3ba]",
    orange: "bg-[#fdeae4] text-[#a33314] border-[#f2c4b6]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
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
  valueClassName,
  className,
}) {
  return (
    <Tile tint={tint} className={cn("flex flex-col justify-between gap-2 p-5", className)}>
      <span className="text-xs font-medium text-muted-strong">{label}</span>
      <div>
        <p className={cn("font-display text-3xl font-bold leading-none tracking-tight text-ink tabular-nums", valueClassName)}>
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
      <div className="bento-tile h-36 animate-pulse bg-tile p-6 md:col-span-12" />
      {Array.from({ length: tiles }).map((_, idx) => (
        <div
          key={idx}
          className="bento-tile h-32 animate-pulse bg-tile p-5 md:col-span-6 lg:col-span-4"
        />
      ))}
    </div>
  );
}
