"use client";

import {
  animate,
  stagger,
  createScope,
  createSpring,
  createDrawable,
  onScroll,
} from "animejs";

export { createScope };

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Tile entrance on page load: opacity 0->1, translateY 8->0, 40ms stagger capped at 400ms.
 * Call inside createScope({ root }) -> scope.add(...) so React cleanup calls scope.revert().
 */
export function revealTiles(root, selector = "[data-motion-tile]") {
  if (!root) return null;
  const targets = root.querySelectorAll(selector);
  if (!targets.length) return null;
  if (prefersReducedMotion()) {
    targets.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return null;
  }

  const perItem = Math.min(40, Math.floor(400 / Math.max(targets.length, 1)));
  return animate(targets, {
    opacity: [0, 1],
    translateY: [8, 0],
    duration: 300,
    delay: stagger(perItem),
    ease: "outQuart",
  });
}

/**
 * One-shot count-up animation for stat counters and hero overall score.
 */
export function countUp(el, target, options = {}) {
  if (!el) return null;
  const numeric = Number(target);
  if (!Number.isFinite(numeric)) return null;

  const {
    decimals = 0,
    prefix = "",
    suffix = "",
    duration = 600,
    from = 0,
  } = options;

  const format = (val) => `${prefix}${val.toFixed(decimals)}${suffix}`;

  if (prefersReducedMotion()) {
    el.textContent = format(numeric);
    return null;
  }

  const state = { value: from };
  return animate(state, {
    value: numeric,
    duration,
    ease: "outExpo",
    onUpdate: () => {
      el.textContent = format(state.value);
    },
    onComplete: () => {
      el.textContent = format(numeric);
    },
  });
}

/**
 * Stroke-draw animation using Anime.js v4 createDrawable (supports optional onScroll trigger).
 */
export function drawPath(target, options = {}) {
  if (!target) return null;
  const { duration = 650, delay = 0, useScroll = false, scrollTarget = null } = options;

  if (prefersReducedMotion()) return null;

  const drawables = createDrawable(target);
  const config = {
    draw: "0 1",
    duration,
    delay,
    ease: "outCubic",
  };

  if (useScroll) {
    config.autoplay = onScroll({
      target: scrollTarget ?? target,
      enter: "bottom-=80 top",
      leave: "top top",
      sync: false,
    });
  }

  return animate(drawables, config);
}

/**
 * Subtle spring pop on selected score buttons and the Logged stamp.
 */
export function popIn(el, options = {}) {
  if (!el) return null;
  const { fromScale = 0.95, stiffness = 340, damping = 20 } = options;

  if (prefersReducedMotion()) {
    el.style.transform = "none";
    el.style.opacity = "1";
    return null;
  }

  return animate(el, {
    scale: [fromScale, 1],
    opacity: [0.85, 1],
    duration: 280,
    ease: createSpring({ stiffness, damping, mass: 1 }),
  });
}

/**
 * Staggered micro-reveal for AI flags or brief narrative lines.
 */
/**
 * Route stops pop in one after another on mount, keeping pace with the route
 * line draw (total capped at ~700ms). Not scroll-bound: a stop must never stay hidden.
 */
export function popStops(root, selector = "[data-stop]") {
  if (!root) return null;
  const targets = root.querySelectorAll(selector);
  if (!targets.length || prefersReducedMotion()) return null;
  return animate(targets, {
    opacity: [0, 1],
    scale: [0.6, 1],
    duration: 320,
    delay: stagger(Math.min(90, Math.floor(600 / targets.length))),
    ease: createSpring({ stiffness: 260, damping: 18 }),
  });
}

export function revealStagger(root, selector, options = {}) {
  if (!root) return null;
  const targets = root.querySelectorAll(selector);
  if (!targets.length) return null;

  if (prefersReducedMotion()) {
    targets.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return null;
  }

  const { step = 45, duration = 260 } = options;
  return animate(targets, {
    opacity: [0, 1],
    translateY: [6, 0],
    duration,
    delay: stagger(Math.min(step, Math.floor(320 / Math.max(targets.length, 1)))),
    ease: "outCubic",
  });
}
