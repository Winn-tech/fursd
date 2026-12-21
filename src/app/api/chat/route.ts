import { z } from "zod";

import { getArticlesForAssistant, getCatalogueForAssistant } from "@/lib/chat/catalog";
import {
  MAX_HISTORY_MESSAGES,
  MAX_MESSAGE_CHARS,
  RATE_LIMIT,
  RATE_LIMIT_WINDOW_MS,
} from "@/lib/chat/constants";
import { ChatError } from "@/lib/chat/errors";
import { streamAssistantReply } from "@/lib/chat/gemini";
import { clientIp, rateLimit } from "@/lib/chat/rate-limit";
import { buildSystemPrompt } from "@/lib/chat/system-prompt";

const turn = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS) }),
  // Assistant replies are longer than customer messages; this only bounds abuse.
  z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(8000) }),
]);

const schema = z.object({ messages: z.array(turn).min(1).max(100) });

/**
 * The scent assistant. Stateless: conversations are not stored. Each request
 * carries the recent conversation, and the reply streams back as plain text.
 */
export async function POST(request: Request) {
  try {
    await rateLimit(`chat:${clientIp(request)}`, RATE_LIMIT, RATE_LIMIT_WINDOW_MS);

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ChatError(422, "That message couldn't be sent.");

    const turns = parsed.data.messages.slice(-MAX_HISTORY_MESSAGES);
    // The model expects the conversation to open with the customer.
    while (turns[0]?.role === "assistant") turns.shift();
    if (turns.at(-1)?.role !== "user") throw new ChatError(422, "The last message must come from the customer.");

    const [catalogue, articles] = await Promise.all([getCatalogueForAssistant(), getArticlesForAssistant()]);
    const reply = streamAssistantReply(buildSystemPrompt(catalogue, articles), turns);

    // Wait for the first piece of the reply so provider errors (quota, bad key)
    // come back as a proper error status instead of a broken stream.
    const first = await reply.next();
    const encoder = new TextEncoder();

    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        if (first.done) controller.close();
        else controller.enqueue(encoder.encode(first.value));
      },
      async pull(controller) {
        try {
          const { value, done } = await reply.next();
          if (done) controller.close();
          else controller.enqueue(encoder.encode(value));
        } catch (error) {
          console.error("Chat stream failed", error);
          controller.error(error);
        }
      },
      async cancel() {
        await reply.return(undefined);
      },
    });

    return new Response(body, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof ChatError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("Chat request failed", error);
    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
}
