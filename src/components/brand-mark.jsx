export function BrandMark({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        aria-hidden="true"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L4 7v10l8 5 8-5V7l-8-5z" />
          <path d="M12 22V12" />
          <path d="M20 7l-8 5-8-5" className="stroke-[#67e8f9]" />
        </svg>
      </div>
      {!compact ? (
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Crystal People
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Cold-chain check-ins
          </span>
        </div>
      ) : null}
    </div>
  );
}
