export function Sparkline({ points = [], label = "Score trend" }) {
  if (!points || points.length === 0) {
    return (
      <span className="font-stencil text-[10px] uppercase tracking-[0.08em] text-[#b8c4c9]">
        No data
      </span>
    );
  }

  const width = 94;
  const height = 28;
  const padX = 5;
  const padY = 4;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const coords = points.map((point, index) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (index / (points.length - 1)) * usableW;
    const clamped = Math.max(1, Math.min(5, Number(point.average ?? 3)));
    const y = padY + ((5 - clamped) / 4) * usableH;
    return { x, y, value: clamped };
  });

  const baselineY = padY + ((5 - 3) / 4) * usableH;
  const path = coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const last = coords[coords.length - 1];
  const strokeColor = last.value >= 4 ? "#7df5b0" : last.value >= 3 ? "#ffb547" : "#ff6b5b";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block overflow-visible"
      role="img"
      aria-label={`${label}: ${coords.map((pt) => pt.value.toFixed(1)).join(", ")}`}
    >
      <line
        x1={padX}
        y1={baselineY}
        x2={width - padX}
        y2={baselineY}
        stroke="#4a575f"
        strokeDasharray="2 3"
        strokeWidth="1"
      />
      {coords.length > 1 ? (
        <path
          d={path}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      ) : null}
      <rect
        x={last.x - 2.5}
        y={last.y - 2.5}
        width="5"
        height="5"
        fill={strokeColor}
        stroke="#0b1012"
        strokeWidth="1"
      />
    </svg>
  );
}
