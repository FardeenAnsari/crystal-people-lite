import { cn } from "@/lib/utils";

export function CornerCasting({ className, size = 12, color = "#12171a", holeColor = "#8b969c" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="0.5" y="0.5" width="11" height="11" fill={color} stroke="#2a353b" strokeWidth="1" />
      <rect x="3" y="3" width="6" height="6" fill={holeColor} opacity="0.65" />
    </svg>
  );
}

export function Rivet({ className, size = 6 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="4" cy="4" r="3" fill="#8b969c" stroke="#12171a" strokeWidth="1" />
      <circle cx="3.1" cy="3.1" r="0.9" fill="#d6e2e4" opacity="0.7" />
    </svg>
  );
}

export function HazardStripe({ className, height = 8 }) {
  return (
    <div
      className={cn("hazard-stripe w-full border-y border-steel-ink", className)}
      style={{ height }}
      aria-hidden="true"
    />
  );
}

export function WaybillPerforation({ className }) {
  return (
    <div className={cn("relative h-3 w-full overflow-hidden", className)} aria-hidden="true">
      <svg width="100%" height="12" preserveAspectRatio="none" viewBox="0 0 400 12">
        <line
          x1="0"
          y1="6"
          x2="400"
          y2="6"
          stroke="#4a575f"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
      </svg>
    </div>
  );
}

export function Stamp({ label = "LOGGED", tone = "red", className, animate = false }) {
  const toneClasses = {
    red: "border-container-red text-container-red",
    green: "border-positive text-positive",
    blue: "border-reefer-blue text-reefer-blue",
    ink: "border-steel-ink text-steel-ink",
    amber: "border-[#9a6300] text-[#9a6300]",
  };

  return (
    <span
      className={cn(
        "inline-block select-none rounded-[2px] border-2 px-2.5 py-0.5 font-stencil text-xs tracking-[0.14em] uppercase -rotate-6 bg-manifest-paper/80",
        toneClasses[tone] ?? toneClasses.red,
        animate && "stamp-animate",
        className
      )}
    >
      {label}
    </span>
  );
}

export function FrostCrystal({ size = 24, color = "#d6e2e4", className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={cn("shrink-0", className)}
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M20 3v34M3 20h34M8 8l24 24M32 8L8 32" />
      <path d="M20 9l-3.5-3M20 9l3.5-3M20 31l-3.5 3M20 31l3.5 3" />
      <path d="M9 20l-3-3.5M9 20l-3 3.5M31 20l3-3.5M31 20l3 3.5" />
      <polygon points="20,15 25,20 20,25 15,20" fill={color} fillOpacity="0.18" />
    </svg>
  );
}

export function FrostEdge({ className, color = "#d6e2e4", flip = false }) {
  return (
    <svg
      width="84"
      height="52"
      viewBox="0 0 84 52"
      fill="none"
      className={cn("pointer-events-none select-none", flip && "scale-x-[-1]", className)}
      aria-hidden="true"
    >
      <path
        d="M0 0H84L70 8L62 4L48 16L36 10L26 24L18 18L10 38L4 32L0 52V0Z"
        fill={color}
        fillOpacity="0.16"
      />
      <path
        d="M0 0H66L54 6L42 4L30 14L20 12L12 26L6 22L0 38V0Z"
        fill={color}
        fillOpacity="0.22"
      />
      <path
        d="M2 10L12 12L16 6M22 6L28 16L36 12M44 4L48 12"
        stroke={color}
        strokeOpacity="0.45"
        strokeWidth="1"
      />
    </svg>
  );
}

export function IndicatorLed({ state = "pending", label, dark = false, className }) {
  const styles = {
    reviewed: {
      dot: "bg-lcd-green border-[#0e3f27] shadow-[0_0_6px_rgba(125,245,176,0.75)]",
      text: dark ? "text-lcd-green" : "text-positive",
      defaultLabel: "Reviewed",
    },
    pending: {
      dot: "bg-lcd-amber border-[#5c3900] shadow-[0_0_6px_rgba(255,181,71,0.65)]",
      text: dark ? "text-lcd-amber" : "text-warning",
      defaultLabel: "Pending",
    },
    alert: {
      dot: "bg-lcd-red border-[#5b1610] shadow-[0_0_6px_rgba(255,107,91,0.7)]",
      text: dark ? "text-lcd-red" : "text-destructive",
      defaultLabel: "Needs attention",
    },
  };
  const cfg = styles[state] ?? styles.pending;

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em]", className)}>
      <span
        className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] border", cfg.dot)}
        aria-hidden="true"
      />
      <span className={cfg.text}>{label ?? cfg.defaultLabel}</span>
    </span>
  );
}

export function CrystalWordmark({ light = false, showSub = true, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="2"
          fill={light ? "#b3392b" : "#12171a"}
          stroke={light ? "#f4f6f5" : "#12171a"}
          strokeWidth="2"
        />
        <path
          d="M16 6v20M7 11l18 10M25 11L7 21"
          stroke={light ? "#f4f6f5" : "#d6e2e4"}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <rect x="13" y="13" width="6" height="6" fill={light ? "#12171a" : "#b3392b"} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-2xl font-black tracking-[0.08em] uppercase",
            light ? "text-frost-paper" : "text-steel-ink"
          )}
        >
          CRYSTAL
        </span>
        {showSub ? (
          <span
            className={cn(
              "mt-0.5 font-stencil text-[10px] tracking-[0.14em] uppercase",
              light ? "text-[#b8c4c9]" : "text-muted-foreground"
            )}
          >
            Reefer Yard
          </span>
        ) : null}
      </span>
    </span>
  );
}
