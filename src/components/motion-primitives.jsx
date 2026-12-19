"use client";

import { useEffect, useRef } from "react";
import { createScope, countUp, revealTiles } from "@/lib/motion";

export function MotionTilesScope({ children, className }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const scope = createScope({ root }).add(() => {
      revealTiles(root, "[data-motion-tile]");
    });

    return () => scope.revert();
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

export function CountUpNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 600,
  className,
}) {
  const elRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el || doneRef.current) return undefined;
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return undefined;

    doneRef.current = true;
    const scope = createScope({ root: el }).add(() => {
      countUp(el, numeric, { decimals, prefix, suffix, duration });
    });

    return () => scope.revert();
  }, [value, decimals, prefix, suffix, duration]);

  const numeric = Number(value);
  const formatted = Number.isFinite(numeric)
    ? `${prefix}${numeric.toFixed(decimals)}${suffix}`
    : `${value ?? "--"}`;

  return (
    <span ref={elRef} className={className}>
      {formatted}
    </span>
  );
}
