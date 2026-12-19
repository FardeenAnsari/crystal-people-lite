const PAINT_OPTIONS = [
  { id: "blue", fill: "#466f86", rib: "#33576c", rail: "#184258", tint: "#e0f7fc", bgHex: "E0F7FC", text: "#FFFFFF" },
  { id: "sage", fill: "#287c42", rib: "#1a6231", rail: "#144924", tint: "#e2f8ef", bgHex: "E2F8EF", text: "#FFFFFF" },
  { id: "sand", fill: "#ab7900", rib: "#8e5e00", rail: "#724900", tint: "#faf1df", bgHex: "FAF1DF", text: "#141618" },
  { id: "clay", fill: "#ae3d3a", rib: "#8d2d2b", rail: "#682220", tint: "#ffeee8", bgHex: "FFEEE8", text: "#FFFFFF" },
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

// Short, sayable staff ID: "CRY-4152". Derived from the user id so it never changes.
// ponytail: 9,000 codes from a hash; fine for a team of 20, switch to a stored column if it grows.
export function getContainerId(userId) {
  return `CRY-${1000 + (hashSeed(userId) % 9000)}`;
}

export function getContainerPaint(userId) {
  const h = hashSeed(`${userId}-paint`);
  return PAINT_OPTIONS[h % PAINT_OPTIONS.length];
}

export function getPaintByName(name) {
  return PAINT_MAP[name] ?? PAINT_OPTIONS[0];
}

export { PAINT_OPTIONS };
