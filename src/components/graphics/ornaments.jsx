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

export function CrystalMark({ size = 34, className }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.72)}
      viewBox="0 0 100 72"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Upper chevron */}
      <path
        d="M50 8L24.5 28.5C22.4 30.2 21.8 33 23.4 34.4C24.8 35.6 27.6 34.6 30.4 32.3L50 16.5L69.6 32.3C72.4 34.6 75.2 35.6 76.6 34.4C78.2 33 77.6 30.2 75.5 28.5L50 8Z"
        fill="currentColor"
      />
      {/* Left wing */}
      <path
        d="M48 22.5L13 48.2C8.5 51.5 6.8 55.2 8.2 59.8L10.4 66.2C11.1 68.1 13.1 68.8 14.8 67.6L39.8 50.8C44.8 47.4 48 42.2 48 35.8V22.5Z"
        fill="currentColor"
      />
      {/* Right wing */}
      <path
        d="M52 22.5L87 48.2C91.5 51.5 93.2 55.2 91.8 59.8L89.6 66.2C88.9 68.1 86.9 68.8 85.2 67.6L60.2 50.8C55.2 47.4 52 42.2 52 35.8V22.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CrystalWordmark({ size = "md", className }) {
  const isLg = size === "lg";
  return (
    <span className={cn("inline-flex items-center", isLg ? "gap-3" : "gap-2.5", className)}>
      <CrystalMark size={isLg ? 44 : 32} className="text-ink" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-extrabold tracking-[0.04em] text-ink",
            isLg ? "text-[26px]" : "text-[18px]"
          )}
        >
          CRYSTAL
        </span>
        <span
          className={cn(
            "mt-0.5 font-sans font-medium text-muted-text",
            isLg ? "text-xs" : "text-[10.5px]"
          )}
        >
          People (Lite)
        </span>
      </span>
    </span>
  );
}
