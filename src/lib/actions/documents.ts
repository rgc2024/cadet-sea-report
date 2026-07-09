"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  addDocumentUpload,
  addPaySummary,
  getShipById,
  getShipByImo,
  setDocumentStatus,
  uploadDocumentFile,
} from "@/lib/data/repository";
import type {
  DocumentStatus,
  DocumentType,
  ReviewerType,
} from "@/lib/types";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/heic",
]);

function safeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "upload";
}

export async function uploadDocumentAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/documents");
  if (user!.verified_status === "unverified" || user!.verified_status === "rejected") {
    redirect("/verify?reason=required");
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    redirect("/documents?error=no_file");
  }
  const upload = file as File;
  if (upload.size > MAX_BYTES) redirect("/documents?error=too_large");
  if (!ALLOWED_TYPES.has(upload.type)) redirect("/documents?error=bad_type");

  const documentType = String(formData.get("document_type") ?? "other") as DocumentType;
  const shipId = String(formData.get("ship_id") ?? "").trim();
  const ship = shipId ? await getShipById(shipId) : null;

  const path = `${user!.user_id}/${randomUUID()}-${safeName(upload.name)}`;
  const bytes = await upload.arrayBuffer();
  await uploadDocumentFile(path, bytes, upload.type || "application/octet-stream");

  await addDocumentUpload({
    user_id: user!.user_id,
    ship_id: ship?.id ?? null,
    company_id: ship?.company_id ?? null,
    storage_path: path,
    original_filename: upload.name,
    content_type: upload.type || "application/octet-stream",
    document_type: documentType,
  });

  redirect("/documents?uploaded=1");
}

export async function decideDocumentAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin?.is_admin) redirect("/login");

  const id = String(formData.get("document_id") ?? "");
  const status = String(formData.get("status") ?? "") as DocumentStatus;
  const adminNotes = String(formData.get("admin_notes") ?? "");
  const imo = String(formData.get("imo_number") ?? "").trim();

  const allowed: DocumentStatus[] = ["pending", "approved", "rejected", "needs_redaction"];
  if (!allowed.includes(status)) redirect("/admin?tab=documents");

  const ship = imo ? await getShipByImo(imo) : null;
  await setDocumentStatus(id, status, adminNotes, {
    ship_id: ship?.id ?? undefined,
    company_id: ship?.company_id ?? undefined,
  });
  redirect("/admin?tab=documents");
}

function numOrNull(formData: FormData, key: string): number | null {
  const raw = formData.get(key);
  if (raw == null || String(raw).trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export async function addPaySummaryAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin?.is_admin) redirect("/login");

  const documentId = String(formData.get("document_id") ?? "") || null;
  const shipId = String(formData.get("ship_id") ?? "").trim();
  const imo = String(formData.get("imo_number") ?? "").trim();
  const ship = shipId ? await getShipById(shipId) : imo ? await getShipByImo(imo) : null;
  if (!ship) redirect("/admin?tab=documents&error=no_ship");

  await addPaySummary({
    document_id: documentId,
    ship_id: ship!.id,
    company_id: ship!.company_id,
    role_label: String(formData.get("role_label") ?? "").trim(),
    reviewer_type: String(formData.get("reviewer_type") ?? "cadet") as ReviewerType,
    sailing_year: numOrNull(formData, "sailing_year"),
    currency: String(formData.get("currency") ?? "USD").trim() || "USD",
    daily_pay_rate: numOrNull(formData, "daily_pay_rate"),
    monthly_pay_rate: numOrNull(formData, "monthly_pay_rate"),
    overtime_available: formData.get("overtime_available") === "on",
    notes: String(formData.get("notes") ?? "").trim(),
    is_published: formData.get("is_published") === "on",
  });
  redirect("/admin?tab=documents");
}
