"use server";

import { createHash } from "crypto";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  addVerificationRequest,
  newVerificationId,
  setVerificationStatus,
} from "@/lib/data/repository";
import { store } from "@/lib/data/store";
import type { VerificationRequest } from "@/lib/types";

// Never store raw credential numbers. We keep only a salted hash (for matching)
// and a redacted value (last 4 chars) for admin display.
function hashCredential(raw: string): string {
  const salt = process.env.CREDENTIAL_HASH_SALT ?? "cadet-sea-report-dev-salt";
  return createHash("sha256").update(`${salt}:${raw}`).digest("hex");
}

function redact(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length <= 4) return "••••";
  return `••••${trimmed.slice(-4)}`;
}

function emailDomain(raw: string): string | null {
  const at = raw.indexOf("@");
  if (at === -1) return null;
  return raw.slice(at + 1).trim().toLowerCase() || null;
}

export async function submitVerificationAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/verify");

  const country = (String(formData.get("country") ?? "us") === "non_us" ? "non_us" : "us") as
    | "us"
    | "non_us";
  const verificationType = String(formData.get("verification_type") ?? "").trim();
  const credentialType = String(formData.get("credential_type") ?? "").trim();
  const credentialRaw = String(formData.get("credential_number") ?? "").trim();
  const emailRaw = String(formData.get("verification_email") ?? "").trim();
  const requestManual = formData.get("request_manual") === "on";

  const schoolDomain =
    verificationType.includes("school") || verificationType.includes("academy")
      ? emailDomain(emailRaw)
      : null;
  const companyDomain = verificationType.includes("company") ? emailDomain(emailRaw) : null;

  const req: VerificationRequest = {
    id: newVerificationId(),
    user_id: user!.user_id,
    verification_type: verificationType || (requestManual ? "manual_review" : "unspecified"),
    country,
    credential_type: credentialType || null,
    credential_hash: credentialRaw ? hashCredential(credentialRaw) : null,
    credential_redacted: credentialRaw ? redact(credentialRaw) : null,
    school_email_domain: schoolDomain,
    company_email_domain: companyDomain,
    document_upload_status: "placeholder",
    admin_status: "pending",
    admin_notes: "",
    created_at: new Date().toISOString(),
  };

  await addVerificationRequest(req);

  // Move the user's profile to "pending" so they can submit reviews that will
  // still go through moderation.
  const profile = store.profiles.find((p) => p.user_id === user!.user_id);
  if (profile) {
    profile.verified_status = "pending";
    profile.verification_method = req.verification_type;
  }

  redirect("/verify?submitted=1");
}

export async function decideVerificationAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin?.is_admin) redirect("/login");

  const id = String(formData.get("request_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const notes = String(formData.get("admin_notes") ?? "").trim();
  if (decision === "verified" || decision === "rejected") {
    await setVerificationStatus(id, decision, notes);
  }
  redirect("/admin?tab=verification");
}
