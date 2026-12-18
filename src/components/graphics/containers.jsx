import { cn } from "@/lib/utils";
import { getPaintByName } from "@/lib/container-id";

export function ContainerSide({
  paint = "blue",
  unitId = "CRYU 004217 3",
  className,
  width = "100%",
  height,
}) {
  const p = typeof paint === "string" ? getPaintByName(paint) : paint;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 320 96"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={`Refrigerated container ${unitId}`}
    >
      <rect x="6" y="10" width="308" height="76" rx="4" fill={p.fill} />
      <rect x="6" y="10" width="308" height="8" rx="2" fill={p.rail} />
      <rect x="6" y="78" width="308" height="8" rx="2" fill={p.rail} />

      {/* Corrugated ribs */}
      {Array.from({ length: 16 }).map((_, idx) => {
        const x = 68 + idx * 15;
        if (x > 300) return null;
        return <rect key={idx} x={x} y="18" width="6" height="60" rx="1" fill={p.rib} opacity="0.7" />;
      })}

      {/* Stencil ID */}
      <text
        x="84"
        y="46"
        fill={p.text}
        fontSize="12"
        fontWeight="600"
        letterSpacing="1"
        opacity="0.95"
        style={{ fontFamily: "var(--font-stencil), monospace" }}
      >
        {unitId}
      </text>
      <text
        x="84"
        y="62"
        fill={p.text}
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="1.2"
        opacity="0.78"
        style={{ fontFamily: "var(--font-sans), sans-serif" }}
      >
        COLD CHAIN · 45R1
      </text>

      {/* Reefer unit */}
      <rect x="6" y="10" width="52" height="76" rx="3" fill="#1F303D" />
      <circle cx="32" cy="40" r="15" fill="#14202A" stroke="#7A93A5" strokeWidth="1.5" />
      <circle cx="32" cy="40" r="8" fill="none" stroke="#5E788A" strokeWidth="1" />
      <path d="M32 25v30M17 40h30" stroke="#5E788A" strokeWidth="1" />
      <rect x="17" y="64" width="30" height="8" rx="2" fill="#2E8B57" opacity="0.75" />

      {/* Corner castings */}
      {[
        [2, 6],
        [308, 6],
        [2, 80],
        [308, 80],
      ].map(([cx, cy], idx) => (
        <rect key={idx} x={cx} y={cy} width="10" height="9" rx="1.5" fill="#14202A" opacity="0.85" />
      ))}
    </svg>
  );
}

export function ContainerDoors({
  paint = "blue",
  ajar = false,
  width = 180,
  className,
}) {
  const p = typeof paint === "string" ? getPaintByName(paint) : paint;

  return (
    <svg
      width={width}
      viewBox="0 0 200 176"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={ajar ? "Open container doors" : "Closed container doors"}
    >
      <rect x="14" y="10" width="172" height="156" rx="6" fill="#14202A" />
      <rect x="22" y="18" width="156" height="140" rx="2" fill={ajar ? "#253440" : p.fill} />

      {ajar ? (
        <g opacity="0.45">
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={i} x1={40 + i * 24} y1="22" x2={40 + i * 24} y2="154" stroke="#5E788A" strokeWidth="2" />
          ))}
        </g>
      ) : null}

      {/* Left door */}
      <g transform={ajar ? "translate(22,18) skewY(-7) scale(0.55,1) translate(-22,-18)" : ""}>
        <rect x="22" y="18" width="76" height="140" rx="2" fill={p.fill} stroke="#14202A" strokeWidth="2" />
        <rect x="68" y="18" width="4" height="140" fill="#DDE5E8" opacity="0.85" />
        <rect x="83" y="18" width="4" height="140" fill="#DDE5E8" opacity="0.85" />
        <rect x="64" y="104" width="12" height="6" rx="1" fill="#14202A" />
      </g>

      {/* Right door */}
      <g transform={ajar ? "translate(178,18) skewY(8) scale(0.5,1) translate(-178,-18)" : ""}>
        <rect x="102" y="18" width="76" height="140" rx="2" fill={p.fill} stroke="#14202A" strokeWidth="2" />
        <rect x="112" y="18" width="4" height="140" fill="#DDE5E8" opacity="0.85" />
        <rect x="127" y="18" width="4" height="140" fill="#DDE5E8" opacity="0.85" />
        <rect x="123" y="96" width="12" height="6" rx="1" fill="#14202A" />
        <rect x="138" y="34" width="32" height="14" rx="2" fill="#14202A" opacity="0.9" />
        <text
          x="154"
          y="44"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="6.5"
          letterSpacing="0.8"
          style={{ fontFamily: "var(--font-stencil), monospace" }}
        >
          CRYSTAL
        </text>
      </g>
    </svg>
  );
}

export function ContainerStack({ className }) {
  return (
    <svg
      viewBox="0 0 380 284"
      className={cn("block h-auto w-full", className)}
      role="img"
      aria-label="Stacked refrigerated shipping containers"
    >
      <rect x="0" y="274" width="380" height="3" rx="1.5" fill="#9FB0B8" opacity="0.6" />

      <g transform="translate(8, 178)">
        <ContainerSide paint="blue" unitId="CRYU 001842 6" width={320} height={96} />
      </g>
      <g transform="translate(52, 92)">
        <ContainerSide paint="sage" unitId="CRYU 004217 3" width={320} height={96} />
      </g>
      <g transform="translate(28, 6)">
        <ContainerSide paint="clay" unitId="CRYU 009104 8" width={320} height={96} />
      </g>
    </svg>
  );
}
