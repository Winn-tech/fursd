"use client";

import { ArrowUp, Square } from "lucide-react";
import { useId, type KeyboardEvent, type RefObject } from "react";

import { MAX_MESSAGE_CHARS } from "@/lib/chat/constants";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  streaming: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
};

/** The message box. Enter sends, Shift+Enter adds a line. */
export function ChatComposer({ value, onChange, onSend, onStop, streaming, inputRef }: Props) {
  const id = useId();
  const canSend = value.trim().length > 0 && !streaming;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (canSend) onSend();
    }
  }

  return (
    <div className="border-t border-primary-700/10 bg-white px-4 pb-3 pt-3">
      <div className="flex items-end gap-2 rounded-2xl border border-primary-700/20 bg-cream px-3 py-2 transition-colors focus-within:border-primary-700/60">
        <label htmlFor={id} className="sr-only">
          Your question
        </label>
        <textarea
          ref={inputRef}
          id={id}
          rows={1}
          value={value}
          maxLength={MAX_MESSAGE_CHARS}
          placeholder="Ask about scents, spaces or gifts…"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className="max-h-28 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm text-typography [field-sizing:content] placeholder:text-typography/45 focus:outline-none"
        />
        {streaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop the reply"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-typography text-cream outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2"
          >
            <Square aria-hidden="true" className="size-3 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Send"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-typography text-cream outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-primary-200 disabled:text-primary-600"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      <p className="mt-2 text-center text-[11px] text-typography/55">
        AI answers can be wrong. Check product details before you buy.
      </p>
    </div>
  );
}
