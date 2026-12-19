"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function SlidingTabs({ items, value, onChange, ariaLabel, className }) {
  const barRef = useRef(null);
  const btnRefs = useRef({});
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  const measure = useCallback(() => {
    const bar = barRef.current;
    const btn = btnRefs.current[value];
    if (!bar || !btn) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setPill({
      left: btnRect.left - barRect.left,
      width: btnRect.width,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <div
      ref={barRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn("t-tabs w-fit gap-1", className)}
    >
      <span
        aria-hidden="true"
        className="t-tabs-pill"
        style={{
          width: `${pill.width}px`,
          transform: `translateX(${pill.left}px)`,
          opacity: pill.ready ? 1 : 0,
        }}
      />
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              "t-tab-item inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-[7px] px-3 py-1 text-xs font-semibold whitespace-nowrap",
              active ? "text-white" : "text-muted-strong hover:text-ink"
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span className={cn("tabular-nums", active ? "text-brand-100" : "text-muted-text")}>
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
