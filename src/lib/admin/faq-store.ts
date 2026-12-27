import "server-only";

import { SAMPLE_QUESTIONS } from "../faq/sample-questions";
import type { Question, QuestionInput } from "../faq/schema";

/**
 * DUMMY DATA. The questions until the Shopify Admin API is connected, kept in
 * this server's memory: edits show on the site but are lost on restart.
 * Replace these functions with Admin API calls (metaobjects, metaobjectCreate,
 * metaobjectUpdate, metaobjectDelete); their signatures stay.
 */
type Store = { questions: Map<string, Question>; nextId: number };
const globalStore = globalThis as typeof globalThis & { __fursdFaq?: Store };

function seed(): Store {
  const list = SAMPLE_QUESTIONS.map((q, i) => ({ ...q, id: String(i + 1), sortOrder: i + 1 }));
  return { questions: new Map(list.map((q) => [q.id, q])), nextId: list.length + 1 };
}

function store(): Store {
  return (globalStore.__fursdFaq ??= seed());
}

export async function listQuestions(): Promise<Question[]> {
  return [...store().questions.values()].sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Adds a question at the end (no id), or updates one in place. False when it no longer exists. */
export async function saveQuestionEntry(input: QuestionInput, id?: string): Promise<boolean> {
  const s = store();
  if (id) {
    const existing = s.questions.get(id);
    if (!existing) return false;
    s.questions.set(id, { ...existing, ...input });
    return true;
  }
  const newId = String(s.nextId++);
  const last = Math.max(0, ...[...s.questions.values()].map((q) => q.sortOrder));
  s.questions.set(newId, { ...input, id: newId, sortOrder: last + 1 });
  return true;
}

/** Moves a question one place up (-1) or down (1). */
export async function moveQuestionEntry(id: string, step: -1 | 1) {
  const list = await listQuestions();
  const from = list.findIndex((q) => q.id === id);
  const to = from + step;
  if (from < 0 || to < 0 || to >= list.length) return;
  [list[from], list[to]] = [list[to], list[from]];
  list.forEach((q, i) => store().questions.set(q.id, { ...q, sortOrder: i + 1 }));
}

export async function deleteQuestionEntry(id: string) {
  store().questions.delete(id);
}
