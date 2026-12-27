import type { Metadata } from "next";
import { Suspense } from "react";

import { BackLink } from "@/components/admin/back-link";
import { PageHeader } from "@/components/admin/page-header";
import { StoryForm } from "@/components/admin/story-form";
import { listCategories } from "@/lib/admin/journal-store";
import { getLinkSuggestions } from "@/lib/admin/link-suggestions";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../../loading-panel";

export const metadata: Metadata = { title: "New story" };

async function NewStory() {
  await requireAdmin();
  const [categories, linkSuggestions] = await Promise.all([listCategories(), getLinkSuggestions()]);
  return <StoryForm categories={categories} linkSuggestions={linkSuggestions} />;
}

export default function NewStoryPage() {
  return (
    <div className="space-y-6">
      <BackLink href="/admin/journal">Journal</BackLink>
      <PageHeader title="New story" description="Starts as a draft, so readers won't see it until you publish it." />
      <Suspense fallback={<LoadingPanel />}>
        <NewStory />
      </Suspense>
    </div>
  );
}
