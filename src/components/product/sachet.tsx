import { useId } from "react";

/**
 * A FURSD fragrance bag: linen pouch, gathered ruffle, bronze ribbon and a
 * sewn label, hanging from a cord. Drawn as SVG so the hero needs no photo.
 * The cord's top is the top centre of the box, so the bag can sway from it.
 */
export function Sachet({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const linen = `${id}-linen`;
  const weave = `${id}-weave`;
  const ribbon = `${id}-ribbon`;
  const shade = `${id}-shade`;

  return (
    <svg
      viewBox="0 0 240 400"
      className={className}
      role="img"
      aria-label="A FURSD linen fragrance bag tied with a bronze ribbon"
    >
      <defs>
        <linearGradient id={linen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbf8f2" />
          <stop offset="0.55" stopColor="#efe5d4" />
          <stop offset="1" stopColor="#dccab0" />
        </linearGradient>
        <radialGradient id={shade} cx="0.35" cy="0.35" r="0.8">
          <stop offset="0.5" stopColor="#30251c" stopOpacity="0" />
          <stop offset="1" stopColor="#30251c" stopOpacity="0.16" />
        </radialGradient>
        <pattern id={weave} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 2.5h5M2.5 0v5" stroke="#6c502d" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
        <linearGradient id={ribbon} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6a42" />
          <stop offset="1" stopColor="#5a4225" />
        </linearGradient>
      </defs>

      {/* Cord */}
      <path d="M120 0 V138" stroke="#8a6a42" strokeWidth="2" strokeLinecap="round" />

      <g transform="translate(0 80)">
        {/* Body */}
        <path
          d="M72 104 C 46 130 30 178 32 228 C 34 280 72 308 120 308 C 168 308 206 280 208 228 C 210 178 194 130 168 104 Z"
          fill={`url(#${linen})`}
        />
        <path
          d="M72 104 C 46 130 30 178 32 228 C 34 280 72 308 120 308 C 168 308 206 280 208 228 C 210 178 194 130 168 104 Z"
          fill={`url(#${weave})`}
        />
        <path
          d="M72 104 C 46 130 30 178 32 228 C 34 280 72 308 120 308 C 168 308 206 280 208 228 C 210 178 194 130 168 104 Z"
          fill={`url(#${shade})`}
        />

        {/* Soft gathers falling from the tie */}
        <g stroke="#b8996f" strokeOpacity="0.45" strokeWidth="1.4" fill="none" strokeLinecap="round">
          <path d="M92 112 C 80 150 74 190 78 232" />
          <path d="M120 114 C 118 160 118 200 120 240" />
          <path d="M148 112 C 160 150 166 190 162 232" />
        </g>

        {/* Stitched hem */}
        <path
          d="M46 236 C 52 280 84 296 120 296 C 156 296 188 280 194 236"
          stroke="#a88660"
          strokeWidth="1.4"
          strokeDasharray="5 5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Ruffle above the tie */}
        <path
          d="M76 106 C 64 86 70 62 90 66 C 92 48 110 42 120 58 C 130 42 148 48 150 66 C 170 62 176 86 164 106 Z"
          fill={`url(#${linen})`}
        />
        <path
          d="M76 106 C 64 86 70 62 90 66 C 92 48 110 42 120 58 C 130 42 148 48 150 66 C 170 62 176 86 164 106 Z"
          fill={`url(#${weave})`}
        />
        <g stroke="#b8996f" strokeOpacity="0.5" strokeWidth="1.2" fill="none" strokeLinecap="round">
          <path d="M98 100 C 96 88 94 78 92 70" />
          <path d="M120 100 V64" />
          <path d="M142 100 C 144 88 146 78 148 70" />
        </g>

        {/* Ribbon band */}
        <path
          d="M70 98 C 100 110 140 110 170 98 L 172 112 C 140 124 100 124 68 112 Z"
          fill={`url(#${ribbon})`}
        />

        {/* Bow loops, knot and tails */}
        <path d="M120 106 C 96 84 76 92 82 108 C 88 122 108 116 120 106 Z" fill="#6c502d" />
        <path d="M120 106 C 144 84 164 92 158 108 C 152 122 132 116 120 106 Z" fill="#6c502d" />
        <path d="M120 106 C 104 96 92 100 92 106" stroke="#8a6a42" strokeWidth="1.2" fill="none" />
        <path d="M120 106 C 136 96 148 100 148 106" stroke="#8a6a42" strokeWidth="1.2" fill="none" />
        <path d="M112 112 C 104 132 98 148 92 162 L 102 160 L 108 168 C 112 150 116 132 120 114 Z" fill="#5a4225" />
        <path d="M128 112 C 136 132 142 148 148 162 L 138 160 L 132 168 C 128 150 124 132 120 114 Z" fill="#5a4225" />
        <ellipse cx="120" cy="107" rx="9" ry="8" fill="#4a3520" />

        {/* Sewn label */}
        <g transform="rotate(-4 120 214)">
          <rect x="84" y="196" width="72" height="34" rx="2" fill="#f8f5ef" stroke="#c5aa83" strokeWidth="1" />
          <rect
            x="88"
            y="200"
            width="64"
            height="26"
            rx="1"
            fill="none"
            stroke="#c5aa83"
            strokeWidth="0.8"
            strokeDasharray="2.5 2.5"
          />
          <text
            x="120"
            y="218"
            textAnchor="middle"
            fontFamily="var(--font-inter), system-ui, sans-serif"
            fontSize="11"
            fontWeight="600"
            letterSpacing="3.2"
            fill="#30251c"
          >
            FURSD
          </text>
        </g>
      </g>
    </svg>
  );
}
