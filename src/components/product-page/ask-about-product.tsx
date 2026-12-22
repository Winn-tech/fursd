"use client";

import { MessageCircle } from "lucide-react";

import { openChat } from "@/lib/chat/open-chat";

/** Opens the scent assistant with a question about this bag already asked. */
export function AskAboutProduct({ title }: { title: string }) {
  return (
    <button
      type="button"
      onClick={() => openChat(`Tell me about ${title}. Which space suits it best, and what is it like?`)}
      className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800 underline decoration-primary-700/30 underline-offset-4 transition hover:decoration-primary-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-700"
    >
      <MessageCircle aria-hidden="true" className="size-4" />
      Ask our scent assistant about this bag
    </button>
  );
}
