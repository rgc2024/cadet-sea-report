"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { setReviewModeration } from "@/lib/data/repository";
import type { ModerationStatus } from "@/lib/types";

export async function moderateReviewAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin?.is_admin) redirect("/login");

  const id = String(formData.get("review_id") ?? "");
  const status = String(formData.get("status") ?? "") as ModerationStatus;
  const adminNotes = String(formData.get("admin_notes") ?? "");
  const editedText = formData.get("review_text");
  const newText = editedText !== null ? String(editedText) : undefined;

  const allowed: ModerationStatus[] = ["pending", "approved", "rejected", "needs_review"];
  if (!allowed.includes(status)) redirect("/admin");

  await setReviewModeration(id, status, adminNotes, newText);
  redirect("/admin");
}
