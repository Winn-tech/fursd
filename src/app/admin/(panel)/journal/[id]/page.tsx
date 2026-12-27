import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { Suspense } from "react";

import { BackLink } from "@/components/admin/back-link";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { secondaryButton } from "@/components/admin/form-parts";
import { PageHeader } from "@/components/admin/page-header";
import { StoryForm } from "@/components/admin/story-form";
import { StoryPill } from "@/components/admin/story-pill";
import { deleteStory } from "@/lib/admin/journal-actions";
import { getAdminStory, listCategories } from "@/lib/admin/journal-store";
import { getLinkSuggestions } from "@/lib/admin/link-suggestions";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "Edit story" };

async function EditStory({ params, searchParams }: PageProps<"/admin/journal/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^\d{1,20}$/.test(id)) notFound();
  const story = await getAdminStory(`gid://shopify/Article/${id}`);
  if (!story) notFound();

  const [categories, linkSuggestions, { created, saved }] = await Promise.all([
    listCategories(),
    getLinkSuggestions(),
    searchParams,
  ]);
  const notice = created === "1" ? "Story created" : saved === "1" ? "Changes saved" : undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title={story.title}
        description={<StoryPill state={story.state} />}
        actions={
          <>
            <ConfirmDelete action={deleteStory.bind(null, story.id)} question="Delete this story for good?" />
            <Link href={`/admin/journal/${id}/preview`} target="_blank" className={secondaryButton}>
              <Eye aria-hidden="true" className="size-4" />
              Preview saved version
            </Link>
          </>
        }
      />
      <StoryForm
        key={story.updatedAt}
        story={story}
        categories={categories}
        linkSuggestions={linkSuggestions}
        notice={notice}
      />
    </div>
  );
}

export default function EditStoryPage(props: PageProps<"/admin/journal/[id]">) {
  return (
    <div className="space-y-6">
      <BackLink href="/admin/journal">Journal</BackLink>
      <Suspense fallback={<LoadingPanel />}>
        <EditStory {...props} />
      </Suspense>
    </div>
  );
}
