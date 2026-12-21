"use client";

import Link from "next/link";
import { useState } from "react";

import type { PublicAnnouncement } from "@/lib/announcement/schema";

/**
 * The track holds two identical halves and scrolls by 50%, so the loop is
 * seamless. Several copies per half keep short messages filling wide screens.
 */
const COPIES_PER_HALF = 4;

export function AnnouncementBarClient({
  announcement,
}: {
  announcement: PublicAnnouncement;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const { content, link, background, textColor, speed, direction } =
    announcement;

  const copies = Array.from({ length: COPIES_PER_HALF * 2 }, (_, i) => {
    // Only the first copy is announced to screen readers and focusable.
    const hidden = i > 0;
    const message = (
      <span className="inline-flex items-center gap-8 whitespace-nowrap px-8 text-xs font-semibold uppercase tracking-[0.16em]">
        <span
          className="h-1.5 w-1.5 rounded-full bg-current opacity-60"
          aria-hidden="true"
        />
        {content}
      </span>
    );
    return link ? (
      <Link
        key={i}
        href={link}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        className="hover:underline"
      >
        {message}
      </Link>
    ) : (
      <span key={i} aria-hidden={hidden || undefined}>
        {message}
      </span>
    );
  });

  return (
    <aside
      aria-label="Announcement"
      className="relative flex min-h-10 items-center overflow-hidden"
      style={{ backgroundColor: background, color: textColor }}
    >
      <div
        className="announcement-track flex min-w-max py-3"
        style={{
          // `speed` is the time for one message to pass, as in the editor.
          animationDuration: `${speed * COPIES_PER_HALF}s`,
          animationDirection: direction === "right" ? "reverse" : "normal",
        }}
      >
        {copies}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute inset-y-0 right-0 z-10 flex items-center px-4 transition-opacity hover:opacity-70"
        style={{ backgroundColor: background }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </aside>
  );
}
