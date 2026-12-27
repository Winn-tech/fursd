import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BackLink } from "@/components/admin/back-link";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Card } from "@/components/admin/form-parts";
import { MoveButtons } from "@/components/admin/move-buttons";
import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { deleteCategory, moveCategory } from "@/lib/admin/journal-actions";
import { isInSiteMenu } from "@/lib/admin/journal-schema";
import { listAdminStories, listCategories } from "@/lib/admin/journal-store";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "Journal categories" };

function storyCount(count: number) {
  return `${count} ${count === 1 ? "story" : "stories"}`;
}

async function Categories({ searchParams }: { searchParams: PageProps<"/admin/journal/categories">["searchParams"] }) {
  await requireAdmin();
  const [categories, stories, params] = await Promise.all([listCategories(), listAdminStories(), searchParams]);
  const notice = params.saved === "1" ? "Category saved." : params.deleted === "1" ? "Category deleted." : null;

  return (
    <div className="space-y-6">
      {notice && (
        <p role="status" className="text-sm font-medium text-[#3f5a2c]">
          {notice}
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Categories in order" className="rounded-2xl border border-primary-700/10 bg-white">
          {categories.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-typography/65">
              No categories yet. Until you add one, every story appears under “Notes”.
            </p>
          ) : (
            <ol className="divide-y divide-primary-700/10">
              {categories.map((c, i) => {
                const count = stories.filter((s) => s.categoryHandle === c.handle).length;
                if (params.edit === c.handle) {
                  return (
                    <li key={c.handle} className="bg-primary-50/60 p-5">
                      <CategoryForm category={c} />
                    </li>
                  );
                }
                return (
                  <li key={c.handle} className="flex gap-4 p-5">
                    <MoveButtons
                      name={c.title}
                      up={moveCategory.bind(null, c.handle, -1)}
                      down={moveCategory.bind(null, c.handle, 1)}
                      isFirst={i === 0}
                      isLast={i === categories.length - 1}
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-typography">{c.title}</h2>
                      <p className="mt-0.5 text-sm leading-relaxed text-typography/70">{c.description ?? "No description"}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-1 gap-y-1">
                        <Link
                          href={`/admin/journal?category=${c.handle}`}
                          className="mr-2 text-sm font-medium text-primary-700 hover:underline"
                        >
                          {storyCount(count)}
                        </Link>
                        <Link
                          href={`/admin/journal/categories?edit=${c.handle}`}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-typography/65 transition hover:bg-primary-100 hover:text-typography focus-visible:outline-2 focus-visible:outline-primary-700"
                        >
                          Edit<span className="sr-only"> {c.title}</span>
                        </Link>
                        {isInSiteMenu(c.handle) ? (
                          <span className="px-3 py-2 text-xs text-typography/60">In the site menu, so it can’t be deleted</span>
                        ) : (
                          <ConfirmDelete
                            action={deleteCategory.bind(null, c.handle)}
                            subject={c.title}
                            question={count > 0 ? `Delete it? ${storyCount(count)} will move to “Notes”.` : "Delete this category?"}
                          />
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <Card title="New category" description="Added at the end. Move it with the arrows.">
          {/* A new key clears the form after a category is added. */}
          <CategoryForm key={categories.length} />
        </Card>
      </div>
    </div>
  );
}

export default function CategoriesPage({ searchParams }: PageProps<"/admin/journal/categories">) {
  return (
    <div className="space-y-6">
      <BackLink href="/admin/journal">Journal</BackLink>
      <PageHeader title="Categories" description="The Journal’s chapters, in the order readers see them." />
      <DummyDataNote subject="journal" />
      <Suspense fallback={<LoadingPanel />}>
        <Categories searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
