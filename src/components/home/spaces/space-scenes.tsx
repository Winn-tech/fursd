import type { Space } from "@/lib/shopify/schema";

/**
 * Hairline drawings of each space, each with a small FURSD bag in it.
 * Decorative: the tile's text says what the space is.
 */

const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** A small linen bag hanging from (x, y) on a cord of the given length. */
function MiniSachet({ x, y, cord = 14 }: { x: number; y: number; cord?: number }) {
  const top = y + cord;
  return (
    <g className="card-sway" style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}>
      <line x1={x} y1={y} x2={x} y2={top} {...LINE} strokeWidth={1} />
      {/* ruffle */}
      <path
        d={`M${x - 6} ${top + 3} q1.5 -4 3 0 q1.5 -4 3 0 q1.5 -4 3 0 q1.5 -4 3 0`}
        {...LINE}
        strokeWidth={1}
        fill="#fbf8f2"
      />
      {/* pouch */}
      <path
        d={`M${x - 7} ${top + 6} C${x - 13} ${top + 16} ${x - 10} ${top + 29} ${x} ${top + 30} C${x + 10} ${top + 29} ${x + 13} ${top + 16} ${x + 7} ${top + 6} Z`}
        {...LINE}
        strokeWidth={1.1}
        fill="#fbf8f2"
      />
      {/* ribbon and bow */}
      <path d={`M${x - 7} ${top + 6} H${x + 7}`} stroke="#6c502d" strokeWidth={2.2} strokeLinecap="round" />
      <path
        d={`M${x} ${top + 6} l-4 -3 v6 z M${x} ${top + 6} l4 -3 v6 z M${x} ${top + 6} l-2 7 M${x} ${top + 6} l2 7`}
        stroke="#6c502d"
        strokeWidth={1.1}
        fill="#6c502d"
        strokeLinejoin="round"
      />
      {/* sewn label */}
      <rect x={x - 3.5} y={top + 15} width={7} height={4} rx={0.8} {...LINE} strokeWidth={0.7} />
    </g>
  );
}

function Closets() {
  return (
    <>
      <rect x="34" y="22" width="132" height="168" rx="5" {...LINE} />
      <path d="M100 22 V190" {...LINE} strokeOpacity={0.35} />
      <line x1="44" y1="46" x2="156" y2="46" {...LINE} strokeWidth={2} />
      {[62, 88].map((x) => (
        <g key={x}>
          <path d={`M${x} 46 q0 -6 4 -6`} {...LINE} strokeWidth={1.1} />
          <path d={`M${x} 52 L${x - 16} 62 H${x + 16} Z`} {...LINE} strokeWidth={1.1} />
          <path
            d={`M${x - 15} 62 L${x - 18} 76 L${x - 12} 78 V128 H${x + 12} V78 L${x + 18} 76 L${x + 15} 62`}
            {...LINE}
            strokeWidth={1.1}
          />
          <path d={`M${x - 4} 62 L${x} 70 L${x + 4} 62`} {...LINE} strokeWidth={0.9} />
        </g>
      ))}
      <g>
        <path d="M140 46 q0 -6 4 -6" {...LINE} strokeWidth={1.1} />
        <path d="M140 52 L126 62 H154 Z" {...LINE} strokeWidth={1.1} />
        <path d="M127 62 V150 Q140 156 153 150 V62" {...LINE} strokeWidth={1.1} />
      </g>
      <MiniSachet x={114} y={46} cord={22} />
      <path d="M44 172 H156" {...LINE} strokeOpacity={0.35} />
      <rect x="50" y="176" width="22" height="10" rx="2" {...LINE} strokeWidth={1} />
      <rect x="78" y="176" width="22" height="10" rx="2" {...LINE} strokeWidth={1} />
    </>
  );
}

function Drawers() {
  return (
    <>
      <path d="M30 96 H170 V174 H30 Z" {...LINE} />
      <path d="M30 135 H170" {...LINE} />
      <rect x="88" y="150" width="24" height="5" rx="2.5" {...LINE} strokeWidth={1.1} />
      {/* open top drawer with folded linen */}
      <path d="M22 70 H178 V100 H22 Z" {...LINE} />
      <rect x="88" y="84" width="24" height="5" rx="2.5" {...LINE} strokeWidth={1.1} />
      <path d="M32 70 V60 q0 -4 4 -4 H72 q4 0 4 4 V70" {...LINE} strokeWidth={1.1} />
      <path d="M36 62 H72" {...LINE} strokeWidth={0.8} strokeOpacity={0.6} />
      <path d="M80 70 V54 q0 -4 4 -4 H116 q4 0 4 4 V70" {...LINE} strokeWidth={1.1} />
      <path d="M84 58 H116 M84 63 H116" {...LINE} strokeWidth={0.8} strokeOpacity={0.6} />
      <MiniSachet x={146} y={30} cord={8} />
      <path d="M36 174 V182 M164 174 V182" {...LINE} />
    </>
  );
}

function Dressers() {
  return (
    <>
      <path d="M72 96 V52 a28 28 0 0 1 56 0 V96" {...LINE} />
      <path d="M78 96 V53 a22 22 0 0 1 44 0 V96" {...LINE} strokeOpacity={0.4} />
      <path d="M34 96 H166 V160 H34 Z" {...LINE} />
      <path d="M34 128 H166 M100 96 V128" {...LINE} />
      <rect x="58" y="110" width="18" height="4" rx="2" {...LINE} strokeWidth={1.1} />
      <rect x="124" y="110" width="18" height="4" rx="2" {...LINE} strokeWidth={1.1} />
      <rect x="90" y="142" width="20" height="4" rx="2" {...LINE} strokeWidth={1.1} />
      <path d="M42 160 L38 180 M158 160 L162 180" {...LINE} />
      {/* bud vase */}
      <path d="M150 96 q-6 -8 0 -16 h4 q6 8 0 16 Z" {...LINE} strokeWidth={1.1} />
      <path d="M152 80 C150 66 156 58 160 52 M153 70 q-8 -4 -10 -10 q8 0 10 10" {...LINE} strokeWidth={1} />
      <MiniSachet x={124} y={66} cord={10} />
    </>
  );
}

function Cars() {
  return (
    <>
      {/* windscreen, seen from the driver's seat */}
      <path d="M8 70 Q100 30 192 70" {...LINE} />
      <path d="M2 92 Q100 52 198 92" {...LINE} strokeOpacity={0.35} />
      <path d="M100 41 V52" {...LINE} />
      <rect x="70" y="52" width="60" height="16" rx="8" {...LINE} />
      <MiniSachet x={100} y={68} cord={18} />
      {/* dashboard and wheel */}
      <path d="M0 178 Q100 150 200 178" {...LINE} />
      <path d="M26 200 a34 34 0 0 1 68 0" {...LINE} strokeOpacity={0.8} />
    </>
  );
}

function EveryRoom() {
  return (
    <>
      <path d="M58 186 V82 a42 42 0 0 1 84 0 V186" {...LINE} />
      <path d="M66 186 V84 a34 34 0 0 1 68 0 V186" {...LINE} strokeOpacity={0.4} />
      <circle cx="124" cy="132" r="3" {...LINE} strokeWidth={1.1} />
      <MiniSachet x={124} y={135} cord={6} />
      <path d="M16 186 H184" {...LINE} />
      {/* plant */}
      <path d="M160 186 l-4 -22 h20 l-4 22 Z" {...LINE} strokeWidth={1.1} />
      <path
        d="M166 164 C162 146 156 138 148 132 M166 164 C168 146 174 136 182 130 M166 164 V128 M152 142 q8 -2 10 8 M178 140 q-8 0 -10 10"
        {...LINE}
        strokeWidth={1}
      />
    </>
  );
}

const SCENES: Record<Space, () => React.JSX.Element> = {
  closets: Closets,
  drawers: Drawers,
  dressers: Dressers,
  cars: Cars,
  home: EveryRoom,
};

export function SpaceScene({ space, className }: { space: Space; className?: string }) {
  const Scene = SCENES[space];
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <Scene />
    </svg>
  );
}
