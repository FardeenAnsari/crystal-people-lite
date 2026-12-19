"use client";

import { useRef } from "react";
import { SCORE_LABELS, cn } from "@/lib/utils";
import { Tile } from "@/components/yard-primitives";
import { popIn } from "@/lib/motion";

const SCORE_VALUES = [1, 2, 3, 4, 5];

export function ScoreSelector({ id, label, value, onChange, tint = "white", disabled = false }) {
  const selectedLabel = SCORE_LABELS[value] ?? "";
  const btnRefs = useRef({});

  function selectValue(score) {
    onChange(score);
    const el = btnRefs.current[score];
    if (el) {
      popIn(el, { fromScale: 0.94, stiffness: 360, damping: 20 });
    }
  }

  function handleKeyDown(event) {
    if (disabled) return;
    const digit = Number(event.key);
    if (digit >= 1 && digit <= 5) {
      event.preventDefault();
      selectValue(digit);
      btnRefs.current[digit]?.focus();
    }
  }

  return (
    <Tile motion tint={tint} className="p-5">
      <fieldset className="space-y-3" disabled={disabled} onKeyDown={handleKeyDown}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <legend className="font-display text-base font-semibold text-ink">
            {label}
          </legend>
          <span className="text-xs font-semibold text-brand-700">
            {value ? `${value} · ${selectedLabel}` : "Select 1 to 5"}
          </span>
        </div>

        <div role="radiogroup" aria-label={label} className="grid grid-cols-5 gap-2">
          {SCORE_VALUES.map((score) => {
            const active = value === score;
            return (
              <button
                key={score}
                ref={(el) => {
                  btnRefs.current[score] = el;
                }}
                id={`${id}-${score}`}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${score} - ${SCORE_LABELS[score]}`}
                onClick={() => selectValue(score)}
                disabled={disabled}
                className={cn(
                  "t-press flex min-h-[52px] cursor-pointer flex-col items-center justify-center rounded-[9px] border px-1 py-2 text-center disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-cta-edge bg-cta text-on-cta"
                    : "border-line bg-tile text-ink hover:border-line-strong hover:bg-frost"
                )}
              >
                <span className="font-display text-lg font-bold leading-none tabular-nums">
                  {score}
                </span>
                <span
                  className={cn(
                    "mt-0.5 hidden text-[10px] leading-tight sm:block",
                    active ? "text-on-cta" : "text-muted-text"
                  )}
                >
                  {SCORE_LABELS[score].split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted-strong">
          {selectedLabel} <span className="hidden sm:inline">· Press keys 1 to 5 while focused</span>
        </p>
      </fieldset>
    </Tile>
  );
}
