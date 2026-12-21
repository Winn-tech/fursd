import type { ChatProductCard } from "./cards";

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  streaming?: boolean;
  /** Set when the reply failed; failed replies are not sent back as history. */
  error?: boolean;
  /** Products the reply recommends, shown as cards under it. */
  products?: ChatProductCard[];
}

/** A message as sent to /api/chat. */
export interface ChatTurn {
  role: MessageRole;
  content: string;
}
