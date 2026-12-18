"use client";

import { SCORE_LABELS, cn } from "@/lib/utils";

const SCORE_VALUES = [1, 2, 3, 4, 5];

export function ScoreSelector({ id, label, value, onChange, disabled = false }) {
  const selectedLabel = SCORE_LABELS[value] ?? "";

  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <div className="flex items-baseline justify-between gap-2">
        <legend className="text-sm font-medium text-foreground">{label}</legend>
        <span className="text-xs font-medium text-accent">
          {value ? `${value} · ${selectedLabel}` : "Select score"}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-5 gap-1.5"
      >
        {SCORE_VALUES.map((score) => {
          const active = value === score;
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
                "flex min-h-[52px] cursor-pointer flex-col items-center justify-center rounded-lg border px-1.5 py-2 text-center transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-slate-300 hover:bg-muted/60"
              )}
            >
              <span className="text-sm font-semibold tabular-nums">{score}</span>
              <span
                className={cn(
                  "mt-0.5 hidden text-[10px] leading-tight sm:block",
                  active ? "text-slate-200" : "text-muted-foreground"
                )}
              >
                {SCORE_LABELS[score].split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground sm:hidden">
        {selectedLabel || "1 Needs improvement · 3 Meets expectations · 5 Outstanding"}
      </p>
    </fieldset>
  );
}
