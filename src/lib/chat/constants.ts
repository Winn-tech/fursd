/** Only the most recent messages are sent to the model, which keeps each request cheap. */
export const MAX_HISTORY_MESSAGES = 10;
export const MAX_MESSAGE_CHARS = 1000;

/** Messages per visitor (by IP address) in each window. */
export const RATE_LIMIT = 30;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

/** Starting questions shown in an empty chat. */
export const SUGGESTED_PROMPTS = [
  "Which bag is best for my closet?",
  "I want something fresh for my car",
  "Help me choose a gift",
  "How do I use a fragrance bag?",
];
