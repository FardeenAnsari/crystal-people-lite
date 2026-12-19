import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const SCORE_LABELS = {
  1: "Needs improvement",
  2: "Below expectations",
  3: "Meets expectations",
  4: "Exceeds",
  5: "Outstanding",
};

export const DIMENSIONS = [
  { key: "output_quality", label: "Output quality", shortLabel: "Output", color: "#1c65c8" },
  { key: "attendance", label: "Attendance", shortLabel: "Attendance", color: "#008665" },
  { key: "teamwork", label: "Teamwork", shortLabel: "Teamwork", color: "#d55c13" },
];

export function getCurrentPeriod() {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function formatPeriod(period, options = {}) {
  if (!period) return "—";
  const [year, month] = period.slice(0, 7).split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat("en-US", {
    month: options.short ? "short" : "long",
    year: options.omitYear ? undefined : "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function calcAverage(review) {
  if (!review) return null;
  const total =
    Number(review.output_quality) +
    Number(review.attendance) +
    Number(review.teamwork);
  return Number((total / 3).toFixed(1));
}

export function getInitials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
