"use client";

import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { MAX_CHAT_CARDS } from "@/lib/chat/cards";
import { chatErrorMessage, fetchProductCards, streamChat } from "@/lib/chat/client";
import { SUGGESTED_PROMPTS } from "@/lib/chat/constants";
import { productHandles } from "@/lib/chat/links";
import { OPEN_CHAT_EVENT, type OpenChatDetail } from "@/lib/chat/open-chat";
import type { ChatMessage as Message, ChatTurn } from "@/lib/chat/types";

import { ChatComposer } from "./chat-composer";
import { ChatMessage } from "./chat-message";

let idCounter = 0;
const nextId = () => `msg-${++idCounter}`;

const MOBILE = "(max-width: 639px)";
const isMobile = () => window.matchMedia(MOBILE).matches;

/**
 * The scent assistant: a button in the corner of every page that opens a chat
 * panel over the page (full screen on phones). It lives in the root layout, so
 * the conversation carries on as the visitor moves between pages.
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => () => abortRef.current?.abort(), []);

  // Opening moves focus to the message box; on phones the page behind stops scrolling.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    if (!isMobile()) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  // Keep the newest message in view as the reply streams in.
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [messages]);

  // Closing hands focus back to the button that opened the panel.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  function close() {
    setOpen(false);
  }

  // Escape closes the panel wherever focus is (non-modal, so focus can leave it).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function stop() {
    abortRef.current?.abort();
  }

  function reset() {
    stop();
    setMessages([]);
    setInput("");
    setAnnouncement("");
    inputRef.current?.focus();
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const userMessage: Message = { id: nextId(), role: "user", content: trimmed };
    const reply: Message = { id: nextId(), role: "assistant", content: "", streaming: true };

    // Failed replies stay on screen but are not sent back to the model.
    const history: ChatTurn[] = [...messages, userMessage]
      .filter((m) => !m.error && m.content.trim())
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMessage, reply]);
    setInput("");
    setStreaming(true);
    // A suggested question disappears once clicked; keep focus in the panel.
    inputRef.current?.focus();
    setAnnouncement("");

    const update = (patch: Partial<Message>) =>
      setMessages((prev) => prev.map((m) => (m.id === reply.id ? { ...m, ...patch } : m)));

    const controller = new AbortController();
    abortRef.current = controller;
    let latest = "";

    try {
      await streamChat(history, {
        signal: controller.signal,
        onChunk: (partial) => {
          latest = partial;
          update({ content: partial });
        },
      });
      update({ streaming: false });
      setAnnouncement(latest);
      setStreaming(false);
      const products = await fetchProductCards(productHandles(latest, MAX_CHAT_CARDS));
      if (products.length > 0) update({ products });
    } catch (error) {
      if (controller.signal.aborted) {
        // Stopped by the visitor: keep what arrived, or drop an empty bubble.
        if (latest) update({ streaming: false });
        else setMessages((prev) => prev.filter((m) => m.id !== reply.id));
      } else {
        const message = chatErrorMessage(error);
        update({ content: message, streaming: false, error: true });
        setAnnouncement(message);
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setStreaming(false);
    }
  }

  // Other parts of the site can open the panel, optionally with a question
  // (see openChat). The ref always holds the latest send.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  useEffect(() => {
    const onOpen = (event: Event) => {
      const { prompt } = (event as CustomEvent<OpenChatDetail>).detail ?? {};
      setOpen(true);
      if (prompt) void sendRef.current(prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <button
            ref={launcherRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={`${open ? "invisible scale-90 opacity-0" : "scale-100 opacity-100"} fixed bottom-6 right-6 z-40 flex h-14 items-center gap-2.5 rounded-full bg-typography pl-4 pr-5 text-sm font-semibold text-cream shadow-[0_18px_40px_-12px_rgb(48_37_28/0.6)] outline-none transition duration-200 hover:bg-primary-800 focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2`}
          >
            <span className="grid size-8 place-items-center rounded-full bg-accent-400 text-typography">
              <Sparkles aria-hidden="true" className="size-4" strokeWidth={1.8} />
            </span>
            Ask FURSD
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(40rem,calc(100dvh-3rem))] sm:w-[25rem] sm:rounded-[1.75rem] sm:shadow-[0_40px_80px_-30px_rgb(48_37_28/0.55)] sm:ring-1 sm:ring-primary-700/10"
          >
            <header className="luxe-backdrop relative flex items-center gap-3 px-5 py-4 text-cream">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-400 text-typography">
                <Sparkles aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-sm font-semibold">
                  FURSD scent assistant
                </h2>
                <p className="text-xs text-cream/70">Scents, spaces and gifts</p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Start a new conversation"
                  title="New conversation"
                  className="grid size-9 place-items-center rounded-full text-cream/80 outline-none transition-colors hover:bg-white/10 hover:text-cream focus-visible:ring-2 focus-visible:ring-cream"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={close}
                aria-label="Close the assistant"
                className="grid size-9 place-items-center rounded-full text-cream/80 outline-none transition-colors hover:bg-white/10 hover:text-cream focus-visible:ring-2 focus-visible:ring-cream"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </header>

            <div ref={threadRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col justify-end">
                  <p className="text-xl font-light leading-snug tracking-[-0.02em] text-typography">
                    Hello. <span className="font-semibold">Where would you like a little freshness?</span>
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-typography/70">
                    Tell me about the space or the scents you love, and I&apos;ll suggest a bag.
                  </p>
                  <ul className="mt-5 flex flex-col items-start gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <li key={prompt}>
                        <button
                          type="button"
                          onClick={() => send(prompt)}
                          className="rounded-full border border-primary-700/20 px-4 py-2 text-left text-sm text-typography outline-none transition-colors hover:border-primary-700 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-700"
                        >
                          {prompt}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {messages.map((message) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      onNavigate={() => {
                        if (isMobile()) setOpen(false);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <p className="sr-only" aria-live="polite">
              {announcement}
            </p>

            <ChatComposer
              value={input}
              onChange={setInput}
              onSend={() => send(input)}
              onStop={stop}
              streaming={streaming}
              inputRef={inputRef}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
