import type { Metadata } from "next";
import { Suspense } from "react";

import { AnnouncementForm } from "@/components/admin/announcement-form";
import { DummyDataNote, PageHeader } from "@/components/admin/page-header";
import { getAdminAnnouncement } from "@/lib/admin/announcement-store";
import { getLinkSuggestions } from "@/lib/admin/link-suggestions";
import { requireAdmin } from "@/lib/admin/session";

import { LoadingPanel } from "../loading-panel";

export const metadata: Metadata = { title: "Announcement bar" };

async function Editor({ searchParams }: { searchParams: PageProps<"/admin/announcement">["searchParams"] }) {
  await requireAdmin();
  const [{ version, ...announcement }, pages, { saved }] = await Promise.all([
    getAdminAnnouncement(),
    getLinkSuggestions(),
    searchParams,
  ]);
  return (
    <AnnouncementForm
      key={version}
      announcement={announcement}
      pages={pages}
      notice={saved === "1" ? "Saved. It’s on the site now." : undefined}
    />
  );
}

export default function AnnouncementPage({ searchParams }: PageProps<"/admin/announcement">) {
  return (
    <div className="space-y-6">
      <PageHeader title="Announcement bar" description="The moving message at the top of the shop." />
      <DummyDataNote subject="live" />
      <Suspense fallback={<LoadingPanel />}>
        <Editor searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
