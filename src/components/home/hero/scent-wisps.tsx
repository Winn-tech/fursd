/** Fine curls of scent rising from the sachet. Purely decorative. */
const WISPS = [
  { d: "M70 150 C 50 120 90 100 70 70 C 55 48 78 30 70 10", delay: "0s", width: 2.2 },
  { d: "M100 160 C 120 130 84 110 104 80 C 120 56 96 36 108 12", delay: "-1.1s", width: 1.7 },
  { d: "M130 156 C 112 126 148 108 128 78 C 112 54 138 38 128 14", delay: "-2.3s", width: 2.5 },
  { d: "M160 150 C 180 124 146 102 166 74 C 182 50 158 34 168 10", delay: "-3.4s", width: 1.7 },
  { d: "M190 160 C 172 132 204 112 186 84 C 172 62 194 44 186 20", delay: "-4.4s", width: 2 },
];

export function ScentWisps({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 170" className={className} aria-hidden="true" fill="none">
      {WISPS.map((wisp) => (
        <path
          key={wisp.d}
          d={wisp.d}
          pathLength={1}
          className="wisp"
          stroke="#c5aa83"
          strokeWidth={wisp.width}
          strokeLinecap="round"
          style={{ animationDelay: wisp.delay }}
        />
      ))}
    </svg>
  );
}
