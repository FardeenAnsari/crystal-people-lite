"use client";

import { useRef } from "react";
import { SCORE_LABELS, cn } from "@/lib/utils";
import { Tile } from "@/components/yard-primitives";
import { popIn } from "@/lib/motion";

const SCORE_VALUES = [1, 2, 3, 4, 5];

export function ScoreSelector({ id, index, label, value, onChange, tint = "white", disabled = false }) {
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
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
          <legend className="flex items-baseline gap-2.5">
            {index ? (
              <span className="font-stencil text-[11px] tracking-[0.1em] text-muted-text tabular-nums">{index}</span>
            ) : null}
            <span className="font-display text-[17px] font-semibold tracking-tight text-ink">{label}</span>
          </legend>
          <span className="font-display text-sm font-semibold text-ink tabular-nums">
            {value ? `${value}/5` : "Not scored"}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={label}
          className="grid grid-cols-5 overflow-hidden rounded-[10px] border border-line-strong"
        >
          {SCORE_VALUES.map((score) => {
            const active = value === score;
            const below = value && score < value;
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
                  "t-press relative flex min-h-[60px] cursor-pointer flex-col items-start justify-between border-l border-line-strong px-2.5 py-2 text-left first:border-l-0 focus-visible:z-10 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3",
                  active
                    ? "bg-cta text-on-cta"
                    : below
                      ? "bg-tint-sky text-ink hover:bg-brand-100"
                      : "bg-tile text-ink hover:bg-frost"
                )}
              >
                <span className="font-display text-xl font-bold leading-none tabular-nums">{score}</span>
                <span
                  className={cn(
                    "hidden text-[10.5px] font-medium leading-tight sm:block",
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
          <span className="font-semibold text-ink">{selectedLabel || "Pick a score"}</span>
          <span className="hidden sm:inline"> · keys 1 to 5 work while focused</span>
        </p>
      </fieldset>
    </Tile>
  );
}
