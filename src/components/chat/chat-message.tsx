import Link from "next/link";

import { splitLinks } from "@/lib/chat/links";
import type { ChatMessage as Message } from "@/lib/chat/types";

import { ChatProductCards } from "./chat-product-cards";

/** One message. The assistant's product and shop links become real links. */
export function ChatMessage({ message, onNavigate }: { message: Message; onNavigate: () => void }) {
  const isUser = message.role === "user";

  if (!isUser && message.streaming && !message.content) {
    return (
      <div className="flex justify-start">
        <span
          className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-primary-50 px-4 py-3.5"
          aria-label="The assistant is typing"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="size-1.5 animate-pulse rounded-full bg-primary-600"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2.5 ${isUser ? "items-end" : "items-start"}`}>
      <p
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "rounded-br-md bg-typography text-cream"
            : message.error
              ? "rounded-bl-md border border-primary-700/20 bg-white text-typography/80"
              : "rounded-bl-md bg-primary-50 text-typography"
        }`}
      >
        {isUser
          ? message.content
          : splitLinks(message.content).map((segment, i) =>
              segment.type === "text" ? (
                segment.text
              ) : (
                <Link
                  key={i}
                  href={segment.href}
                  onClick={onNavigate}
                  className="font-semibold text-primary-700 underline decoration-primary-700/30 underline-offset-[3px] hover:decoration-primary-700"
                >
                  {segment.label}
                </Link>
              ),
            )}
      </p>
      {message.products && message.products.length > 0 && (
        <ChatProductCards products={message.products} onNavigate={onNavigate} />
      )}
    </div>
  );
}
