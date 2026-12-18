// ISO-6346 letter-to-number map (multiples of 11 skipped per standard).
const ISO_VALUES = {
  A: 10, B: 12, C: 13, D: 14, E: 15, F: 16, G: 17, H: 18, I: 19, J: 20,
  K: 21, L: 23, M: 24, N: 25, O: 26, P: 27, Q: 28, R: 29, S: 30, T: 31,
  U: 32, V: 34, W: 35, X: 36, Y: 37, Z: 38,
};

const PAINT_OPTIONS = [
  { id: "red", fill: "#B3392B", rib: "#932D22", rail: "#7A231A", text: "#F4F6F5", bgHex: "B3392B" },
  { id: "blue", fill: "#2C6B9E", rib: "#225580", rail: "#1A4263", text: "#F4F6F5", bgHex: "2C6B9E" },
  { id: "yellow", fill: "#D9A300", rib: "#BD8E00", rail: "#9A7200", text: "#12171A", bgHex: "F0B400" },
  { id: "sage", fill: "#5B6E68", rib: "#4A5A55", rail: "#3A4743", text: "#F4F6F5", bgHex: "5B6E68" },
  { id: "white", fill: "#E4ECEC", rib: "#C9D7D9", rail: "#AEBEC2", text: "#12171A", bgHex: "D6E2E4" },
];

export const PAINT_MAP = Object.fromEntries(PAINT_OPTIONS.map((p) => [p.id, p]));

function hashSeed(input) {
  const str = String(input ?? "CRYSTAL");
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function computeIsoCheckDigit(prefix4, digits6) {
  const chars = `${prefix4}${digits6}`;
  let sum = 0;
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const value = ISO_VALUES[ch] ?? Number(ch);
    sum += value * (1 << i);
  }
  return (sum % 11) % 10;
}

export function getContainerId(userId) {
  const h = hashSeed(userId);
  const serial = String(h % 1000000).padStart(6, "0");
  const prefix = "CRYU";
  const check = computeIsoCheckDigit(prefix, serial);
  return `${prefix} ${serial} ${check}`;
}

export function getContainerShortId(userId) {
  const full = getContainerId(userId);
  return full.replace(/\s+/g, "");
}

export function getContainerPaint(userId) {
  const h = hashSeed(`${userId}-paint`);
  return PAINT_OPTIONS[h % PAINT_OPTIONS.length];
}

export function getPaintByName(name) {
  return PAINT_MAP[name] ?? PAINT_OPTIONS[1];
}

export { PAINT_OPTIONS };
