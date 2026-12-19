import { cn } from "@/lib/utils";
import { getPaintByName } from "@/lib/container-id";

const MARK_PATHS = [
  "M50 8L24.5 28.5C22.4 30.2 21.8 33 23.4 34.4C24.8 35.6 27.6 34.6 30.4 32.3L50 16.5L69.6 32.3C72.4 34.6 75.2 35.6 76.6 34.4C78.2 33 77.6 30.2 75.5 28.5L50 8Z",
  "M48 22.5L13 48.2C8.5 51.5 6.8 55.2 8.2 59.8L10.4 66.2C11.1 68.1 13.1 68.8 14.8 67.6L39.8 50.8C44.8 47.4 48 42.2 48 35.8V22.5Z",
  "M52 22.5L87 48.2C91.5 51.5 93.2 55.2 91.8 59.8L89.6 66.2C88.9 68.1 86.9 68.8 85.2 67.6L60.2 50.8C55.2 47.4 52 42.2 52 35.8V22.5Z",
];

// Side view of a white 40ft reefer, drawn after the real Crystal fleet. Ribs alternate a lit
// and a shaded face for depth; the door end has its own panels, locking rods and keepers.
export function ContainerSide({ unitId = "CRYSTAL", accent = "#1c65c8", className, width = "100%", height }) {
  const ribs = Array.from({ length: 22 }, (_, i) => 82 + i * 10).filter((x) => x < 296);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 130"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={`Crystal refrigerated container, ${unitId}`}
    >
      <ellipse cx="182" cy="122" rx="170" ry="5" fill="#000" opacity="0.22" />

      {/* Rails */}
      <rect x="8" y="10" width="344" height="9" rx="2" fill="#dfe6e9" />
      <rect x="8" y="10" width="344" height="2" rx="1" fill="#ffffff" />
      <rect x="8" y="103" width="344" height="11" rx="2" fill="#b9c4c9" />
      {[150, 214].map((x) => (
        <rect key={x} x={x} y="105.5" width="26" height="6" rx="1" fill="#16233a" opacity="0.75" />
      ))}

      {/* Corrugated side: lit face + shaded face per rib */}
      <rect x="78" y="19" width="222" height="84" fill="#eef3f5" />
      {ribs.map((x) => (
        <g key={x}>
          <rect x={x} y="19" width="5" height="84" fill="#ffffff" />
          <rect x={x + 5} y="19" width="1.5" height="84" fill="#d3dce0" />
        </g>
      ))}
      <rect x="78" y="93" width="222" height="10" fill="#0d1928" opacity="0.05" />

      {/* Brand wedge with snowflake */}
      <path d="M300 19 V103 H226 Z" fill={accent} />
      <g stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" transform="translate(284 86)">
        <path d="M0 -8 V8 M-7 -4 L7 4 M-7 4 L7 -4" />
        <path d="M-2.5 -6 L0 -3.5 L2.5 -6 M-2.5 6 L0 3.5 L2.5 6" />
      </g>

      {/* Door end */}
      <rect x="300" y="19" width="52" height="84" fill="#f2f6f7" stroke="#c4cdd1" strokeWidth="1" />
      <line x1="326" y1="19" x2="326" y2="103" stroke="#aab6bc" strokeWidth="1.2" />
      {[306, 318, 332, 344].map((x) => (
        <g key={x}>
          <rect x={x - 1.2} y="21" width="2.4" height="80" rx="1" fill="#8e9ba2" />
          <rect x={x - 3} y="20" width="6" height="4" rx="1" fill="#6f7d85" />
          <rect x={x - 3} y="98" width="6" height="4" rx="1" fill="#6f7d85" />
        </g>
      ))}
      {[312, 338].map((x) => (
        <rect key={x} x={x - 4.5} y="58" width="9" height="13" rx="2" fill="#5d6b73" />
      ))}

      {/* Reefer machinery */}
      <rect x="8" y="10" width="70" height="104" rx="3" fill="#16233a" />
      <rect x="12" y="14" width="62" height="96" rx="2" fill="none" stroke="#2c3b55" />
      <circle cx="43" cy="44" r="23" fill="#0d1928" />
      <g fill="#3d5172">
        {[0, 90, 180, 270].map((deg) => (
          <path key={deg} d="M43 44 C45 30 56 26 59 32 C54 37 48 41 43 44 Z" transform={`rotate(${deg} 43 44)`} />
        ))}
      </g>
      <g fill="none" stroke="#5f7394" strokeWidth="0.9">
        <circle cx="43" cy="44" r="22" strokeWidth="1.6" />
        <circle cx="43" cy="44" r="15" />
        <circle cx="43" cy="44" r="8" />
        {[0, 45, 90, 135].map((deg) => (
          <line key={deg} x1="21" y1="44" x2="65" y2="44" transform={`rotate(${deg} 43 44)`} />
        ))}
      </g>
      <circle cx="43" cy="44" r="3.2" fill="#8ea1bf" />

      <rect x="16" y="74" width="54" height="22" rx="2.5" fill="#0d1928" stroke="#2c3b55" />
      <rect x="20" y="78" width="32" height="14" rx="1.5" fill="#101e14" />
      <text x="36" y="88.5" textAnchor="middle" fill="#c5ee37" fontSize="8.5" style={{ fontFamily: "var(--font-stencil), monospace" }}>
        -18°C
      </text>
      <circle cx="59" cy="81" r="2.3" fill="#c5ee37" />
      <rect x="56" y="87" width="7" height="4" rx="1" fill="#3d5172" />
      {[100, 104, 108].map((y) => (
        <rect key={y} x="18" y={y - 1} width="50" height="1.6" rx="0.8" fill="#2c3b55" />
      ))}

      {/* Brand */}
      <g transform="translate(94 33) scale(0.3)" fill="#0d1928">
        {MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <text x="128" y="50" fill="#0d1928" fontSize="18" fontWeight="800" letterSpacing="1.6" style={{ fontFamily: "var(--font-display), sans-serif" }}>
        CRYSTAL
      </text>
      <text x="129" y="61" fill="#5d6b73" fontSize="6.4" letterSpacing="0.6" style={{ fontFamily: "var(--font-sans), sans-serif" }}>
        Cold Chain Solution Company
      </text>
      <rect x="94" y="74" width="74" height="13" rx="2" fill="#ffffff" stroke="#c4cdd1" strokeWidth="0.8" />
      <text x="131" y="83.2" textAnchor="middle" fill="#16233a" fontSize="6.8" letterSpacing="1.1" style={{ fontFamily: "var(--font-stencil), monospace" }}>
        {unitId}
      </text>

      {/* Corner castings */}
      {[[4, 7], [344, 7], [4, 104], [344, 104]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="12" height="11" rx="1.5" fill="#0d1928" />
          <rect x={x + 3.5} y={y + 3.5} width="5" height="4" rx="1.6" fill="#3d5172" />
        </g>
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
        <ContainerSide unitId="CRY-1842" width={360} height={130} />
      </g>
      <g transform="translate(52, 92)">
        <ContainerSide unitId="CRY-4217" accent="#008665" width={360} height={130} />
      </g>
      <g transform="translate(28, 6)">
        <ContainerSide unitId="CRY-9104" accent="#d55c13" width={360} height={130} />
      </g>
    </svg>
  );
}
