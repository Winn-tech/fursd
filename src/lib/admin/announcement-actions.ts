"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { ANNOUNCEMENT_TAG } from "../announcement/get-announcement";
import { AnnouncementSchema } from "../announcement/schema";
import { saveAdminAnnouncement } from "./announcement-store";
import { firstErrors, invalid, type FormState } from "./form-state";
import { requireAdmin } from "./session";

export async function saveAnnouncement(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const text = (name: string) => String(formData.get(name) ?? "");
  const parsed = AnnouncementSchema.safeParse({
    isActive: text("isActive") === "on",
    content: text("content"),
    link: text("link"),
    speed: text("speed"),
    background: text("background"),
    textColor: text("textColor"),
    direction: text("direction"),
  });
  if (!parsed.success) return invalid(firstErrors(parsed.error));

  await saveAdminAnnouncement(parsed.data);
  updateTag(ANNOUNCEMENT_TAG);
  redirect("/admin/announcement?saved=1");
}
