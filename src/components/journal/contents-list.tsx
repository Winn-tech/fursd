"use client";

import { ArrowDownRight } from "lucide-react";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

type Row = {
  id: string;
  numeral: string;
  title: string;
  count: number;
  /** Title of the chapter's newest story, shown with the preview. */
  latest: string;
  preview: ReactNode;
};

/**
 * The table of contents. A floating cover follows a mouse pointer over the
 * list; touch, keyboard and reduced-motion users get the plain list.
 */
export function ContentsList({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const follow = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview) return;
    const rect = list.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      preview.style.setProperty("--px", `${x}px`);
      preview.style.setProperty("--py", `${y}px`);
    });
  };

  return (
    <div
      ref={listRef}
      className="relative"
      onPointerMove={follow}
      onPointerLeave={() => setActive(null)}
    >
      <ol className="border-t border-primary-200">
        {rows.map((row, i) => (
          <li key={row.id} className="border-b border-primary-200">
            <a
              href={`#${row.id}`}
              onPointerEnter={(event) => event.pointerType === "mouse" && setActive(i)}
              className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 py-5 outline-none focus-visible:bg-primary-50 sm:grid-cols-[4rem_1fr_auto] sm:py-6"
            >
              <span className="text-xl font-extralight text-primary-600 transition-colors duration-300 group-hover:text-primary-700 sm:text-2xl">
                {row.numeral}
              </span>
              <span className="min-w-0">
                <span className="block text-xl font-light leading-tight tracking-[-0.02em] text-typography transition-transform duration-500 ease-out group-hover:translate-x-3 sm:text-2xl lg:text-3xl">
                  {row.title}
                </span>
              </span>
              <span className="flex items-center gap-3 text-sm text-typography/70">
                <span className="hidden tabular-nums sm:inline">
                  {row.count} {row.count === 1 ? "story" : "stories"}
                </span>
                <span className="grid size-9 place-items-center rounded-full border border-primary-300 transition-colors duration-300 group-hover:border-primary-700 group-hover:bg-primary-700 group-hover:text-cream">
                  <ArrowDownRight aria-hidden="true" className="size-4" />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>

      {/* Floating preview (mouse only; hidden for reduced motion) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 hidden w-44 motion-reduce:!hidden lg:block"
        style={{
          transform: "translate3d(calc(var(--px, 0px) + 2.5rem), calc(var(--py, 0px) - 50%), 0)",
          transition: "transform 450ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div
          className={`transition duration-300 ease-out ${
            active === null ? "scale-75 -rotate-6 opacity-0" : "rotate-3 scale-100 opacity-100"
          }`}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full shadow-[0_24px_50px_-20px_rgb(48_37_28/0.55)]">
            {rows.map((row, i) => (
              <div
                key={row.id}
                className={`absolute inset-0 transition-opacity duration-300 ${active === i ? "opacity-100" : "opacity-0"}`}
              >
                {row.preview}
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-full bg-cream/95 px-4 py-2 text-center text-xs font-medium leading-snug text-typography shadow-sm">
            Latest: {active !== null ? rows[active].latest : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
