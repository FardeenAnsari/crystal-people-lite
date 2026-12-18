export function Sparkline({
  points = [],
  label = "Score trend",
  stroke = "#2F6F9F",
  width = 86,
  height = 26,
}) {
  if (!points || points.length === 0) {
    return <span className="text-[11px] text-muted-text">No data</span>;
  }

  const padX = 4;
  const padY = 4;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const coords = points.map((point, index) => {
    const val = typeof point === "number" ? point : Number(point.average ?? 3);
    const clamped = Math.max(1, Math.min(5, val));
    const x =
      points.length === 1
        ? width / 2
        : padX + (index / (points.length - 1)) * usableW;
    const y = padY + ((5 - clamped) / 4) * usableH;
    return { x, y, value: clamped };
  });

  const path = coords
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const last = coords[coords.length - 1];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block overflow-visible"
      role="img"
      aria-label={`${label}: ${coords.map((pt) => pt.value.toFixed(1)).join(", ")}`}
    >
      {coords.length > 1 ? (
        <path
          d={path}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      <circle cx={last.x} cy={last.y} r="3" fill={stroke} />
    </svg>
  );
}
