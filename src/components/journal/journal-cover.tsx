import { Leaf } from "lucide-react";

const TONES = [
  { from: "#e9ddc9", to: "#d6c3a3", ink: "#6c502d" },
  { from: "#6c502d", to: "#42301a", ink: "#e9ddc9" },
  { from: "#f1e9dd", to: "#c5aa83", ink: "#573f22" },
];

/**
 * Stand-in cover for a story without a photo: a linen arch in one of the
 * brand tones, chosen by the story's position so neighbours differ. The
 * label (the story's category) is shown on large covers only.
 */
export function JournalCover({ index, label }: { index: number; label: string | null }) {
  const tone = TONES[index % TONES.length];

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden"
      style={{ background: `linear-gradient(150deg, ${tone.from}, ${tone.to})`, color: tone.ink }}
    >
      <div className="linen-texture absolute inset-0 opacity-80" />
      <div className="absolute inset-x-[22%] top-[14%] bottom-[-20%] rounded-t-full border border-current opacity-30" />
      <div className="absolute inset-x-[30%] top-[26%] bottom-[-20%] rounded-t-full bg-current opacity-[0.07]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <Leaf className="size-8 opacity-70" strokeWidth={1.3} />
          {label && (
            <span className="px-6 text-[10px] font-semibold uppercase tracking-[0.4em] opacity-75">
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
