// ISO-6346 letter-to-number map (multiples of 11 skipped per standard).
const ISO_VALUES = {
  A: 10, B: 12, C: 13, D: 14, E: 15, F: 16, G: 17, H: 18, I: 19, J: 20,
  K: 21, L: 23, M: 24, N: 25, O: 26, P: 27, Q: 28, R: 29, S: 30, T: 31,
  U: 32, V: 34, W: 35, X: 36, Y: 37, Z: 38,
};

const PAINT_OPTIONS = [
  { id: "blue", fill: "#2F6F9F", rib: "#255A82", rail: "#1E4B6E", tint: "#E3EEF5", bgHex: "E3EEF5", text: "#FFFFFF" },
  { id: "sage", fill: "#4B7F62", rib: "#3B664E", rail: "#2E503D", tint: "#E4EEE6", bgHex: "E4EEE6", text: "#FFFFFF" },
  { id: "sand", fill: "#B88B4A", rib: "#9C7338", rail: "#7D5B2B", tint: "#F3EBDD", bgHex: "F3EBDD", text: "#14202A" },
  { id: "clay", fill: "#C25941", rib: "#A34733", rail: "#853827", tint: "#F3E3DE", bgHex: "F3E3DE", text: "#FFFFFF" },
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

export function getContainerPaint(userId) {
  const h = hashSeed(`${userId}-paint`);
  return PAINT_OPTIONS[h % PAINT_OPTIONS.length];
}

export function getPaintByName(name) {
  return PAINT_MAP[name] ?? PAINT_OPTIONS[0];
}

export { PAINT_OPTIONS };
