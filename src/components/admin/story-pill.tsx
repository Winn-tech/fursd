import { STORY_STATE_LABELS, type StoryState } from "@/lib/admin/journal-schema";

const TONES: Record<StoryState, { pill: string; dot: string }> = {
  published: { pill: "bg-[#e7efe0] text-[#3f5a2c]", dot: "bg-[#5d8a3e]" },
  scheduled: { pill: "bg-[#fbf3e4] text-[#7d5514]", dot: "bg-[#c08a2e]" },
  draft: { pill: "bg-primary-100 text-typography/70", dot: "bg-typography/40" },
};

export function StoryPill({ state }: { state: StoryState }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONES[state].pill}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${TONES[state].dot}`} />
      {STORY_STATE_LABELS[state]}
    </span>
  );
}
