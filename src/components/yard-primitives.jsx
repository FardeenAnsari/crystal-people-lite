import { cn } from "@/lib/utils";
import { ReeferUnit } from "@/components/graphics/containers";
import { Rivet } from "@/components/graphics/ornaments";

export function LcdReadout({
  value,
  unit,
  label,
  tone = "green",
  size = "md",
  className,
}) {
  const toneClass =
    tone === "amber"
      ? "lcd-num-amber"
      : tone === "red"
        ? "lcd-num-red"
        : "lcd-num-green";

  const sizeClass =
    size === "xl"
      ? "text-4xl sm:text-5xl px-4 py-3"
      : size === "lg"
        ? "text-2xl sm:text-3xl px-3 py-2"
        : size === "sm"
          ? "text-base px-2.5 py-1"
          : "text-xl px-2.5 py-1.5";

  return (
    <div className={cn("inline-flex flex-col", className)}>
      {label ? (
        <span className="mb-1 font-display text-xs font-bold tracking-[0.1em] uppercase text-[#b8c4c9]">
          {label}
        </span>
      ) : null}
      <div className={cn("lcd-screen inline-flex items-baseline gap-1 rounded-[2px]", sizeClass)}>
        <span className={cn("font-lcd font-bold leading-none tabular-nums", toneClass)}>
          {value}
        </span>
        {unit ? (
          <span className="font-lcd text-xs font-bold text-[#c8d4d9]">{unit}</span>
        ) : null}
      </div>
    </div>
  );
}

export function StencilLabel({ children, tone = "ink", className }) {
  const tones = {
    ink: "bg-steel-ink text-frost-paper border-steel-ink",
    muted: "bg-rime text-steel-ink border-steel-ink/70",
    red: "bg-container-red text-frost-paper border-steel-ink",
    blue: "bg-reefer-blue text-frost-paper border-steel-ink",
    yellow: "bg-hivis-yellow text-steel-ink border-steel-ink",
    positive: "bg-positive-soft text-positive border-positive",
    warning: "bg-warning-soft text-warning border-[#9a6300]",
    destructive: "bg-destructive-soft text-destructive border-destructive",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] border px-1.5 py-0.5 font-stencil text-[10px] tracking-[0.1em] uppercase whitespace-nowrap",
        tones[tone] ?? tones.ink,
        className
      )}
    >
      {children}
    </span>
  );
}

export function Plate({
  children,
  dark = false,
  rivets = false,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        "relative rounded-[2px] border-2 border-steel-ink plate-shadow",
        dark ? "bg-steel-ink text-frost-paper" : "manifest-sheet text-steel-ink",
        className
      )}
      {...props}
    >
      {rivets ? (
        <>
          <Rivet className="absolute left-1.5 top-1.5" />
          <Rivet className="absolute right-1.5 top-1.5" />
          <Rivet className="absolute bottom-1.5 left-1.5" />
          <Rivet className="absolute bottom-1.5 right-1.5" />
        </>
      ) : null}
      {children}
    </div>
  );
}

export function LoadingYard({ label = "Pulling yard manifest...", blocks = 4 }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <div className="flex items-center gap-4 rounded-[2px] border-2 border-steel-ink bg-steel-ink p-4 text-frost-paper plate-shadow">
        <ReeferUnit size={58} spinning tempLabel="SYNC" />
        <div className="space-y-1">
          <p className="font-display text-xl font-extrabold tracking-[0.06em] uppercase">
            {label}
          </p>
          <p className="font-stencil text-[11px] tracking-[0.12em] uppercase text-lockbar-steel">
            Crystal cold-chain terminal
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: blocks }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-[2px] border-2 border-steel-ink bg-rime plate-shadow"
          >
            <div className="h-6 border-b-2 border-steel-ink ribbed-light" />
            <div className="space-y-2.5 p-4">
              <div className="h-4 w-2/3 bg-steel-ink/15" />
              <div className="h-3 w-1/2 bg-steel-ink/10" />
              <div className="h-8 w-full bg-steel-ink/15" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
