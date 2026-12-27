"use client";

import { useEffect, useState } from "react";

import type { StoryHeading } from "@/lib/journal/story";

/** A page's contents ("In this story"): links to its headings, marking the one being read. */
export function StoryContents({ headings, title = "In this story" }: { headings: StoryHeading[]; title?: string }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    // A heading becomes current as it passes through the upper part of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    for (const { id } of headings) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-labelledby="story-contents-heading">
      <h2 id="story-contents-heading" className="text-sm font-semibold text-typography">
        {title}
      </h2>
      <ol className="mt-3">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
              className="block py-1.5 text-sm leading-snug text-typography/70 transition-colors hover:text-typography aria-[current]:font-semibold aria-[current]:text-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
