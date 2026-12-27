"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

/** Opens the device's share sheet, or copies the link where there isn't one. */
export function ShareStory({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    const url = window.location.href.split("#")[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Couldn't copy. The link is in your address bar.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-2 rounded-full border border-primary-700/30 px-4 py-2 text-sm font-semibold text-typography transition-colors hover:border-primary-700 hover:bg-primary-700 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
      >
        {message === "Link copied" ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Share2 aria-hidden="true" className="size-4" />
        )}
        Share story
      </button>
      <span role="status" className="text-sm text-typography/70">
        {message}
      </span>
    </div>
  );
}
