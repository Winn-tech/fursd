/**
 * Opens the scent assistant from anywhere on the page, optionally asking a
 * question straight away. The chat widget in the root layout listens for it.
 */
export const OPEN_CHAT_EVENT = "fursd:open-chat";

export type OpenChatDetail = { prompt?: string };

export function openChat(prompt?: string) {
  window.dispatchEvent(new CustomEvent<OpenChatDetail>(OPEN_CHAT_EVENT, { detail: { prompt } }));
}
