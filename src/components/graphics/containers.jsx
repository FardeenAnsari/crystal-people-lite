import { cn } from "@/lib/utils";
import { getPaintByName } from "@/lib/container-id";

// Side view of a white 40ft reefer, drawn after the real Crystal fleet: white corrugated
// body, ink reefer unit with a lime status display, blue door-end wedge with a snowflake.
export function ContainerSide({ unitId = "CRYSTAL", accent = "#1c65c8", className, width = "100%", height }) {
  const ribs = Array.from({ length: 30 }, (_, i) => 74 + i * 8).filter((x) => x < 284);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 320 112"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={`Refrigerated container ${unitId}`}
    >
      <ellipse cx="160" cy="106" rx="150" ry="4" fill="#000" opacity="0.18" />

      {/* Body */}
      <rect x="6" y="8" width="308" height="92" rx="3" fill="#f5f8f9" stroke="#c4cdd1" strokeWidth="1.2" />
      <rect x="6" y="8" width="308" height="6" fill="#e1e7ea" />
      <rect x="6" y="94" width="308" height="6" fill="#e1e7ea" />
      {ribs.map((x) => (
        <rect key={x} x={x} y="14" width="3" height="80" fill="#e6ecee" />
      ))}

      {/* Door end: wedge, snowflake, locking bars */}
      <path d="M314 14 V94 H262 Z" fill={accent} />
      <g stroke="#fff" strokeWidth="1.6" strokeLinecap="round" transform="translate(299 78)">
        <path d="M0 -7 V7 M-6 -3.5 L6 3.5 M-6 3.5 L6 -3.5" />
      </g>
      {[290, 302].map((x) => (
        <g key={x}>
          <rect x={x} y="14" width="2.4" height="80" fill="#aeb9be" />
          <rect x={x - 2} y="50" width="6.4" height="9" rx="1.2" fill="#8c989e" />
        </g>
      ))}

      {/* Reefer unit */}
      <rect x="6" y="8" width="60" height="92" rx="3" fill="#16233a" />
      <circle cx="36" cy="40" r="17" fill="#0d1928" stroke="#3a4a63" strokeWidth="1.5" />
      <g fill="#5b6f8e">
        {[0, 90, 180, 270].map((deg) => (
          <path key={deg} d="M36 40 C40 30 46 28 48 33 C44 36 40 38 36 40 Z" transform={`rotate(${deg} 36 40)`} />
        ))}
      </g>
      <circle cx="36" cy="40" r="3" fill="#8597b3" />
      <rect x="16" y="66" width="40" height="14" rx="2" fill="#0d1928" stroke="#3a4a63" />
      <text x="36" y="76.5" textAnchor="middle" fill="#c5ee37" fontSize="9" style={{ fontFamily: "var(--font-stencil), monospace" }}>
        -18°C
      </text>
      <circle cx="58" cy="89" r="2.4" fill="#c5ee37" />

      {/* Brand + ID */}
      <text x="84" y="50" fill="#0d1928" fontSize="17" fontWeight="800" letterSpacing="1.5" style={{ fontFamily: "var(--font-display), sans-serif" }}>
        CRYSTAL
      </text>
      <text x="85" y="64" fill="#5d6b73" fontSize="7.5" letterSpacing="1.4" style={{ fontFamily: "var(--font-stencil), monospace" }}>
        COLD CHAIN · {unitId}
      </text>

      {/* Corner castings */}
      {[[3, 5], [307, 5], [3, 93], [307, 93]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="10" height="10" rx="1.5" fill="#0d1928" />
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
        <ContainerSide unitId="CRY-1842" width={320} height={112} />
      </g>
      <g transform="translate(52, 92)">
        <ContainerSide unitId="CRY-4217" accent="#008665" width={320} height={112} />
      </g>
      <g transform="translate(28, 6)">
        <ContainerSide unitId="CRY-9104" accent="#d55c13" width={320} height={112} />
      </g>
    </svg>
  );
}
