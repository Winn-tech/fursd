import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { listQuestions } from "../admin/faq-store";
import { getShopifyConfig } from "../shopify/config";
import { storefrontFetch } from "../shopify/client";
import { parseQuestion, QUESTION_TYPE, type FaqPlace, type Question } from "./schema";

/** Expired after the admin changes a question, to show it at once. */
export const FAQ_TAG = "faq";

const QUESTIONS_QUERY = /* GraphQL */ `
  query Questions($type: String!) {
    metaobjects(type: $type, first: 100) {
      nodes {
        id
        fields { key value }
      }
    }
  }
`;

async function fetchQuestions(): Promise<Question[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(FAQ_TAG);

  // Until a store is connected, the site shows the admin's sample questions.
  if (!getShopifyConfig()) return listQuestions();

  const data = await storefrontFetch<{ metaobjects: { nodes: unknown[] } }>(QUESTIONS_QUERY, { type: QUESTION_TYPE });
  return data.metaobjects.nodes
    .map(parseQuestion)
    .filter((q) => q !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** The questions for one page, in the admin's order. An outage returns none, which hides the section. */
export async function getQuestions(place: FaqPlace): Promise<Question[]> {
  try {
    return (await fetchQuestions()).filter((q) => q.places.includes(place));
  } catch (error) {
    console.error("Questions unavailable:", error);
    return [];
  }
}
