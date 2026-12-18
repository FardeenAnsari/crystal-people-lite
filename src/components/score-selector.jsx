"use client";

import { SCORE_LABELS, cn } from "@/lib/utils";

const SCORE_VALUES = [1, 2, 3, 4, 5];

export function ScoreSelector({ id, label, value, onChange, disabled = false }) {
  const selectedLabel = SCORE_LABELS[value] ?? "";

  function handleKeyDown(event) {
    if (disabled) return;
    const digit = Number(event.key);
    if (digit >= 1 && digit <= 5) {
      event.preventDefault();
      onChange(digit);
    }
  }

  return (
    <fieldset className="space-y-2" disabled={disabled} onKeyDown={handleKeyDown}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <legend className="font-display text-lg font-extrabold uppercase tracking-[0.05em] text-steel-ink">
          {label}
        </legend>
        <span className="font-stencil text-[11px] tracking-[0.08em] uppercase text-reefer-blue">
          {value ? `${value} · ${selectedLabel}` : "Press 1–5"}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-5 gap-2"
      >
        {SCORE_VALUES.map((score) => {
          const active = value === score;
          const ledClass =
            score >= 4
              ? "bg-lcd-green border-[#0e3f27]"
              : score === 3
                ? "bg-lcd-amber border-[#5c3900]"
                : "bg-lcd-red border-[#5b1610]";
          return (
            <button
              key={score}
              id={`${id}-${score}`}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${score} - ${SCORE_LABELS[score]}`}
              onClick={() => onChange(score)}
              disabled={disabled}
              className={cn(
                "relative flex min-h-[58px] cursor-pointer flex-col items-center justify-center rounded-[2px] border-2 border-steel-ink px-1 py-2 text-center transition-transform duration-100 active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50",
                active
                  ? "bg-steel-ink text-frost-paper plate-shadow-sm"
                  : "bg-frost-paper text-steel-ink shadow-[inset_0_-3px_0_rgba(18,23,26,0.12)] hover:bg-rime"
              )}
            >
              {/* Mechanical key LED indicator */}
              <span
                className={cn(
                  "absolute right-1.5 top-1.5 h-2 w-2 rounded-[1px] border",
                  active ? ledClass : "border-steel-ink/30 bg-rime-deep"
                )}
                aria-hidden="true"
              />
              <span className="font-stencil text-lg font-bold leading-none tabular-nums">
                {score}
              </span>
              <span
                className={cn(
                  "mt-1 hidden text-[10px] font-medium leading-tight sm:block",
                  active ? "text-rime" : "text-muted-foreground"
                )}
              >
                {SCORE_LABELS[score].split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        {selectedLabel} <span className="hidden sm:inline">· Press keys 1–5 while focused</span>
      </p>
    </fieldset>
  );
}
