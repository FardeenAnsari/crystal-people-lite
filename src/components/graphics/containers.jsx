import { cn } from "@/lib/utils";
import { getPaintByName } from "@/lib/container-id";

export function ContainerSide({
  paint = "blue",
  unitId = "CRYU 004217 3",
  className,
  width = "100%",
  height,
  showReefer = true,
  ledState,
}) {
  const p = typeof paint === "string" ? getPaintByName(paint) : paint;
  const ledColor =
    ledState === "reviewed"
      ? "#7df5b0"
      : ledState === "pending"
        ? "#ffb547"
        : ledState === "alert"
          ? "#ff6b5b"
          : "#7df5b0";

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 360 112"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={`Refrigerated container ${unitId}`}
    >
      {/* Ground line */}
      <rect x="0" y="106" width="360" height="4" fill="#12171a" opacity="0.22" />

      {/* Main corrugated body */}
      <rect x="8" y="12" width="344" height="90" fill={p.fill} stroke="#12171a" strokeWidth="2.5" />

      {/* Top and bottom structural rails */}
      <rect x="8" y="12" width="344" height="10" fill={p.rail} stroke="#12171a" strokeWidth="2" />
      <rect x="8" y="92" width="344" height="10" fill={p.rail} stroke="#12171a" strokeWidth="2" />

      {/* Vertical corrugated ribs */}
      {Array.from({ length: 19 }).map((_, idx) => {
        const x = (showReefer ? 76 : 22) + idx * 14;
        if (x > 336) return null;
        return (
          <g key={idx}>
            <rect x={x} y="22" width="6" height="70" fill={p.rib} opacity="0.88" />
            <line x1={x + 6} y1="22" x2={x + 6} y2="92" stroke="#12171a" strokeOpacity="0.22" strokeWidth="1" />
          </g>
        );
      })}

      {/* Stencil ID patch */}
      <rect x="92" y="34" width="150" height="24" fill={p.fill} opacity="0.92" stroke={p.text} strokeOpacity="0.35" strokeWidth="1" />
      <text
        x="100"
        y="51"
        fill={p.text}
        fontSize="14"
        fontWeight="700"
        letterSpacing="1.2"
        style={{ fontFamily: "var(--font-stencil), monospace" }}
      >
        {unitId}
      </text>
      <text
        x="100"
        y="74"
        fill={p.text}
        fontSize="9"
        fontWeight="600"
        opacity="0.8"
        letterSpacing="2"
        style={{ fontFamily: "var(--font-display), sans-serif" }}
      >
        45R1 · CRYSTAL COLD CHAIN
      </text>

      {/* Reefer machinery unit on left end */}
      {showReefer ? (
        <g>
          <rect x="10" y="14" width="58" height="86" fill="#1b2429" stroke="#12171a" strokeWidth="2" />
          {/* Fan grille */}
          <circle cx="39" cy="48" r="18" fill="#0d1316" stroke="#8b969c" strokeWidth="2" />
          <circle cx="39" cy="48" r="12" fill="none" stroke="#4a575f" strokeWidth="1.2" />
          <circle cx="39" cy="48" r="6" fill="none" stroke="#4a575f" strokeWidth="1.2" />
          <path d="M39 30v36M21 48h36" stroke="#8b969c" strokeWidth="1.2" opacity="0.65" />
          {/* Small LCD strip */}
          <rect x="20" y="75" width="38" height="14" fill="#090d0f" stroke="#4a575f" strokeWidth="1.5" />
          <rect x="23" y="79" width="20" height="6" fill={ledColor} opacity="0.85" />
          <circle cx="51" cy="82" r="2.5" fill={ledColor} />
        </g>
      ) : null}

      {/* Four corner castings */}
      {[
        [4, 8],
        [344, 8],
        [4, 94],
        [344, 94],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <rect x={cx} y={cy} width="12" height="10" fill="#12171a" stroke="#8b969c" strokeWidth="1" />
          <rect x={cx + 3} y={cy + 3} width="6" height="4" fill="#6b777d" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

export function ContainerDoors({
  paint = "blue",
  ajar = false,
  className,
  width = 220,
  label = "CRYSTAL",
}) {
  const p = typeof paint === "string" ? getPaintByName(paint) : paint;

  return (
    <svg
      width={width}
      viewBox="0 0 220 200"
      className={cn("block h-auto", className)}
      role="img"
      aria-label={ajar ? "Open container doors" : "Closed container doors"}
    >
      {/* Outer steel frame */}
      <rect x="16" y="12" width="188" height="174" fill="#12171a" stroke="#12171a" strokeWidth="3" />
      <rect x="26" y="22" width="168" height="154" fill={ajar ? "#0b1012" : p.fill} stroke="#2a353b" strokeWidth="1.5" />

      {/* Interior ribs visible when ajar */}
      {ajar ? (
        <g opacity="0.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <line
              key={i}
              x1={42 + i * 22}
              y1="26"
              x2={42 + i * 22}
              y2="172"
              stroke="#46535b"
              strokeWidth="2"
            />
          ))}
          <rect x="26" y="150" width="168" height="26" fill="#182024" />
        </g>
      ) : null}

      {/* Left door */}
      <g transform={ajar ? "translate(26,22) skewY(-8) scale(0.56,1) translate(-26,-22)" : ""}>
        <rect x="26" y="22" width="82" height="154" fill={p.fill} stroke="#12171a" strokeWidth="2.5" />
        <rect x="36" y="34" width="62" height="130" fill={p.rib} opacity="0.32" />
        {/* Lock bars */}
        <rect x="78" y="22" width="5" height="154" fill="#8b969c" stroke="#12171a" strokeWidth="1.2" />
        <rect x="94" y="22" width="5" height="154" fill="#8b969c" stroke="#12171a" strokeWidth="1.2" />
        {/* Cam handles */}
        <rect x="74" y="114" width="14" height="7" fill="#12171a" />
        <rect x="90" y="106" width="14" height="7" fill="#12171a" />
        {/* Hinges */}
        {[40, 95, 150].map((hy) => (
          <rect key={hy} x="23" y={hy} width="9" height="8" fill="#12171a" />
        ))}
        {/* Rivets */}
        {[34, 62, 128, 162].map((ry) => (
          <circle key={ry} cx="32" cy={ry} r="1.5" fill="#d6e2e4" opacity="0.7" />
        ))}
      </g>

      {/* Right door */}
      <g transform={ajar ? "translate(194,22) skewY(10) scale(0.48,1) translate(-194,-22)" : ""}>
        <rect x="112" y="22" width="82" height="154" fill={p.fill} stroke="#12171a" strokeWidth="2.5" />
        <rect x="122" y="34" width="62" height="130" fill={p.rib} opacity="0.32" />
        {/* Lock bars */}
        <rect x="121" y="22" width="5" height="154" fill="#8b969c" stroke="#12171a" strokeWidth="1.2" />
        <rect x="137" y="22" width="5" height="154" fill="#8b969c" stroke="#12171a" strokeWidth="1.2" />
        {/* Cam handles */}
        <rect x="116" y="106" width="14" height="7" fill="#12171a" />
        <rect x="132" y="114" width="14" height="7" fill="#12171a" />
        {/* Hinges */}
        {[40, 95, 150].map((hy) => (
          <rect key={hy} x="188" y={hy} width="9" height="8" fill="#12171a" />
        ))}
        {/* Name plate */}
        <rect x="148" y="42" width="38" height="18" fill="#12171a" />
        <text
          x="167"
          y="54"
          textAnchor="middle"
          fill="#edf1ef"
          fontSize="7.5"
          letterSpacing="1"
          style={{ fontFamily: "var(--font-stencil), monospace" }}
        >
          {label}
        </text>
      </g>

      {/* Corner castings */}
      {[
        [10, 8],
        [194, 8],
        [10, 178],
        [194, 178],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <rect x={cx} y={cy} width="16" height="14" fill="#12171a" stroke="#8b969c" strokeWidth="1.2" />
          <rect x={cx + 4} y={cy + 4} width="8" height="6" fill="#5e6b72" />
        </g>
      ))}
    </svg>
  );
}

export function ReeferUnit({
  size = 68,
  spinning = false,
  tempLabel = "-18°C",
  className,
  tone = "green",
}) {
  const lcdColor = tone === "amber" ? "#ffb547" : tone === "red" ? "#ff6b5b" : "#7df5b0";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={spinning ? "Loading refrigeration unit" : "Refrigeration unit"}
    >
      <rect x="3" y="3" width="74" height="74" rx="2" fill="#182024" stroke="#12171a" strokeWidth="3" />
      {/* Corner screws */}
      {[
        [9, 9],
        [71, 9],
        [9, 71],
        [71, 71],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.2" fill="#8b969c" />
      ))}

      {/* Fan housing */}
      <circle cx="40" cy="34" r="22" fill="#0c1113" stroke="#8b969c" strokeWidth="2.5" />
      <g className={spinning ? "reefer-fan-spin" : ""}>
        <path d="M40 34 C33 22, 47 16, 44 26 Z" fill="#6b777d" />
        <path d="M40 34 C52 27, 58 41, 48 38 Z" fill="#6b777d" />
        <path d="M40 34 C47 46, 33 52, 36 42 Z" fill="#6b777d" />
        <path d="M40 34 C28 41, 22 27, 32 30 Z" fill="#6b777d" />
        <circle cx="40" cy="34" r="5" fill="#d6e2e4" stroke="#12171a" strokeWidth="1.5" />
      </g>
      {/* Wire grille */}
      <circle cx="40" cy="34" r="15" fill="none" stroke="#3c484f" strokeWidth="1.2" />
      <path d="M40 12v44M18 34h44" stroke="#3c484f" strokeWidth="1.1" />

      {/* LCD readout window */}
      <rect x="14" y="60" width="52" height="12" fill="#080c0e" stroke="#4a575f" strokeWidth="1.5" />
      <text
        x="40"
        y="69"
        textAnchor="middle"
        fill={lcdColor}
        fontSize="8.5"
        fontWeight="700"
        style={{ fontFamily: "var(--font-lcd), monospace" }}
      >
        {tempLabel}
      </text>
    </svg>
  );
}

export function ContainerStack({ className }) {
  return (
    <div className={cn("relative w-full select-none", className)} aria-hidden="true">
      <svg viewBox="0 0 460 322" className="block h-auto w-full">
        {/* Yard horizon ground */}
        <rect x="0" y="302" width="460" height="4" fill="#8b969c" />
        <line x1="0" y1="314" x2="460" y2="314" stroke="#344047" strokeWidth="1.5" strokeDasharray="8 8" />

        {/* Bottom tier: white reefer (centered left) */}
        <g transform="translate(18, 198) scale(0.94)">
          <ContainerSide paint="white" unitId="CRYU 001842 6" ledState="reviewed" width={360} height={112} />
        </g>

        {/* Middle tier: container red (offset right) */}
        <g transform="translate(78, 100) scale(0.94)">
          <ContainerSide paint="red" unitId="CRYU 004217 3" ledState="reviewed" width={360} height={112} />
        </g>

        {/* Top tier: reefer blue (offset middle) */}
        <g transform="translate(46, 4) scale(0.92)">
          <ContainerSide paint="blue" unitId="CRYU 009104 8" ledState="pending" width={360} height={112} />
        </g>

        {/* Safety bollard on terminal floor */}
        <rect x="424" y="268" width="12" height="34" fill="#f0b400" stroke="#12171a" strokeWidth="2" />
        <rect x="424" y="276" width="12" height="6" fill="#12171a" />
        <rect x="424" y="288" width="12" height="6" fill="#12171a" />
      </svg>
    </div>
  );
}
