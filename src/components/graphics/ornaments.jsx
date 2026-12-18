import { cn } from "@/lib/utils";

export function FrostCorner({ className, flip = false }) {
  return (
    <svg
      width="108"
      height="108"
      viewBox="0 0 108 108"
      fill="none"
      className={cn(
        "pointer-events-none select-none",
        flip && "scale-x-[-1]",
        className
      )}
      aria-hidden="true"
    >
      <path
        d="M108 0H0C14 8 24 14 30 28C42 22 50 28 54 44C68 38 78 46 82 64C94 60 102 72 108 92V0Z"
        fill="#2F6F9F"
        fillOpacity="0.06"
      />
      <path
        d="M108 0H28C40 12 46 22 50 32C62 28 70 36 74 52C88 48 96 60 108 76V0Z"
        fill="#2F6F9F"
        fillOpacity="0.07"
      />
      <g stroke="#2F6F9F" strokeOpacity="0.24" strokeWidth="1.2" strokeLinecap="round">
        <path d="M84 18v20M74 28h20M77 21l14 14M91 21L77 35" />
      </g>
    </svg>
  );
}

export function StatusDot({ state = "pending", label, className }) {
  const styles = {
    good: { dot: "bg-status-good", text: "text-status-good-text", defaultLabel: "Reviewed" },
    reviewed: { dot: "bg-status-good", text: "text-status-good-text", defaultLabel: "Reviewed" },
    pending: { dot: "bg-status-pending", text: "text-status-pending-text", defaultLabel: "Pending" },
    attention: { dot: "bg-status-attention", text: "text-status-attention-text", defaultLabel: "Attention" },
  };
  const cfg = styles[state] ?? styles.pending;

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap", cfg.text, className)}>
      <span className={cn("inline-block h-2 w-2 shrink-0 rounded-full", cfg.dot)} aria-hidden="true" />
      <span>{label ?? cfg.defaultLabel}</span>
    </span>
  );
}

export function CrystalWordmark({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="28" rx="8" fill="#2F6F9F" />
        <path
          d="M14 6.5v15M7.5 10.25l13 7.5M20.5 10.25l-13 7.5"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="14" cy="14" r="2.2" fill="#E3EEF5" />
      </svg>
      <span className="font-display text-[19px] font-bold tracking-[0.04em] text-ink">
        CRYSTAL
      </span>
    </span>
  );
}
