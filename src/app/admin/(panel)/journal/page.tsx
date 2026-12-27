import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { FolderOpen, Plus, Search, X } from "lucide-react";
import { Suspense } from "react";

import { input, primaryButton, secondaryButton } from "@/components/admin/form-parts";
import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { StoryPill } from "@/components/admin/story-pill";
import { formatStoryDate } from "@/components/journal/format";
import { STORY_STATE_LABELS, STORY_STATES, type StoryState } from "@/lib/admin/journal-schema";
import { listAdminStories, listCategories } from "@/lib/admin/journal-store";
import { shortId } from "@/lib/admin/product-schema";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../loading-panel";

export const metadata: Metadata = { title: "Journal" };

async function StoryList({ searchParams }: { searchParams: PageProps<"/admin/journal">["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const [stored, categories] = await Promise.all([listAdminStories(), listCategories()]);

  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const state = STORY_STATES.includes(params.state as StoryState) ? (params.state as StoryState) : null;
  const category = categories.find((c) => c.handle === params.category) ?? null;

  const titles = new Map(categories.map((c) => [c.handle, c.title]));
  const needle = q.toLowerCase();
  const matching = stored.filter(
    (s) =>
      (!category || s.categoryHandle === category.handle) &&
      (!needle || s.title.toLowerCase().includes(needle) || s.excerpt.toLowerCase().includes(needle)),
  );
  const stories = matching.filter((s) => !state || s.state === state);

  const href = (change: { state?: StoryState | null; category?: null }) => {
    const sp = new URLSearchParams();
    const nextState = change.state === undefined ? state : change.state;
    if (q) sp.set("q", q);
    if (category && change.category === undefined) sp.set("category", category.handle);
    if (nextState) sp.set("state", nextState);
    const qs = sp.toString();
    return `/admin/journal${qs ? `?${qs}` : ""}`;
  };
  const tabs = [
    { label: "All", value: null, count: matching.length },
    ...STORY_STATES.map((s) => ({
      label: STORY_STATE_LABELS[s],
      value: s,
      count: matching.filter((story) => story.state === s).length,
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Journal"
        description="Stories, guides and notes from the studio."
        actions={
          <>
            <Link href="/admin/journal/categories" className={secondaryButton}>
              <FolderOpen aria-hidden="true" className="size-4" />
              Categories
            </Link>
            <Link href="/admin/journal/new" className={primaryButton}>
              <Plus aria-hidden="true" className="size-4" />
              New story
            </Link>
          </>
        }
      />
      <DummyDataNote subject="journal" />
      {params.deleted === "1" && (
        <p role="status" className="text-sm font-medium text-[#3f5a2c]">
          Story deleted.
        </p>
      )}

      <div className="rounded-2xl border border-primary-700/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-primary-700/10 p-3 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Filter by status" className="flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <Link
                key={t.label}
                href={href({ state: t.value })}
                aria-current={t.value === state ? "page" : undefined}
                className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-typography/65 transition hover:bg-primary-50 hover:text-typography aria-[current=page]:bg-primary-100 aria-[current=page]:text-typography focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-700"
              >
                {t.label} <span className="tabular-nums text-typography/60">{t.count}</span>
              </Link>
            ))}
          </nav>
          <Form action="/admin/journal" role="search" className="relative lg:w-72">
            {state && <input type="hidden" name="state" value={state} />}
            {category && <input type="hidden" name="category" value={category.handle} />}
            <label htmlFor="story-search" className="sr-only">
              Search stories
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-typography/40" />
            <input
              id="story-search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Search by title or summary"
              className={`${input} pl-9`}
            />
          </Form>
        </div>

        {category && (
          <p className="border-b border-primary-700/10 px-5 py-2.5 text-sm text-typography/70">
            In <span className="font-medium text-typography">{category.title}</span>
            <Link
              href={href({ category: null })}
              className="ml-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-primary-700 hover:bg-primary-100"
            >
              <X aria-hidden="true" className="size-3" />
              Show all categories
            </Link>
          </p>
        )}

        <p aria-live="polite" className="sr-only">
          {stories.length} {stories.length === 1 ? "story" : "stories"} shown
        </p>

        {stories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-medium text-typography">
              {stored.length === 0 ? "No stories yet." : `No stories match ${q ? `“${q}”` : "this filter"}.`}
            </p>
            <Link
              href={stored.length === 0 ? "/admin/journal/new" : "/admin/journal"}
              className="mt-2 inline-block text-sm font-medium text-primary-700 hover:underline"
            >
              {stored.length === 0 ? "Write the first one" : "Clear filters"}
            </Link>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="hidden text-xs text-typography/65 md:table-header-group">
              <tr className="border-b border-primary-700/10">
                <th scope="col" className="px-5 py-2.5 font-medium">Story</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Category</th>
                <th scope="col" className="px-5 py-2.5 text-right font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary-700/10">
              {stories.map((s) => (
                <tr
                  key={s.id}
                  className="relative flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5 transition hover:bg-primary-50 md:table-row md:p-0"
                >
                  <td className="w-full md:w-auto md:max-w-0 md:px-5 md:py-3.5 lg:w-1/2">
                    <Link
                      href={`/admin/journal/${shortId(s.id)}`}
                      className="block font-medium text-typography after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-700 md:truncate"
                    >
                      {s.title}
                    </Link>
                    {s.excerpt && <span className="mt-0.5 block truncate text-xs text-typography/60">{s.excerpt}</span>}
                  </td>
                  <td className="md:px-3 md:py-3.5">
                    <StoryPill state={s.state} />
                  </td>
                  <td className="text-xs text-typography/70 md:px-3 md:py-3.5 md:text-sm">
                    {(s.categoryHandle && titles.get(s.categoryHandle)) || "No category"}
                  </td>
                  <td className="ml-auto whitespace-nowrap text-xs tabular-nums text-typography/70 md:px-5 md:py-3.5 md:text-right md:text-sm">
                    {s.publishedAt ? <time dateTime={s.publishedAt}>{formatStoryDate(s.publishedAt)}</time> : "Not dated"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function JournalAdminPage({ searchParams }: PageProps<"/admin/journal">) {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <StoryList searchParams={searchParams} />
    </Suspense>
  );
}
