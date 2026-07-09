import type { Profile, ReviewerType } from "./types";
import { createSupabaseServerClient } from "./supabase/server";
import { createSupabaseAdminClient } from "./supabase/admin";
import { getActiveAllowedDomain } from "./data/repository";

// ---------------------------------------------------------------------------
// Authentication backed by Supabase Auth.
//
// Pages call only `getCurrentUser()`, which resolves the signed-in Supabase
// user, ensures a matching `profiles` row exists, and applies the allowed
// email-domain rule (auto-granting cadet access for approved domains).
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

function mapProfile(r: Row): Profile {
  return {
    id: String(r.id ?? ""),
    user_id: String(r.user_id ?? ""),
    email: String(r.email ?? ""),
    display_type: String(r.display_type ?? "cadet") as ReviewerType,
    verified_status: String(r.verified_status ?? "unverified") as Profile["verified_status"],
    verification_method: r.verification_method == null ? null : String(r.verification_method),
    is_admin: r.is_admin === true,
    is_company_rep: r.is_company_rep === true,
    created_at: String(r.created_at ?? ""),
  };
}

function emailDomain(email: string): string | null {
  const at = email.indexOf("@");
  if (at === -1) return null;
  return email.slice(at + 1).trim().toLowerCase() || null;
}

export async function getCurrentUser(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !user.email) return null;
  const metaType =
    typeof user.user_metadata?.display_type === "string"
      ? (user.user_metadata.display_type as ReviewerType)
      : "cadet";
  return ensureProfile(user.id, user.email, metaType);
}

// Ensures a profile row exists for the authenticated user. On first creation it
// applies the allowed email-domain rule: a matching active domain auto-verifies
// the user with that reviewer type; otherwise they start unverified.
async function ensureProfile(
  userId: string,
  email: string,
  requestedType: ReviewerType,
): Promise<Profile> {
  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) return mapProfile(existing);

  const domain = emailDomain(email);
  const allowed = domain ? await getActiveAllowedDomain(domain) : null;

  const insert = {
    user_id: userId,
    email,
    display_type: allowed ? allowed.reviewer_type : requestedType,
    verified_status: allowed ? "verified" : "unverified",
    verification_method: allowed ? "email_domain" : null,
    is_company_rep: requestedType === "company_representative",
  };

  const { data, error } = await admin.from("profiles").insert(insert).select("*").single();
  if (error) {
    // If a concurrent request already created it, read it back.
    const { data: again } = await admin
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (again) return mapProfile(again);
    throw new Error(`ensureProfile: ${error.message}`);
  }
  return mapProfile(data);
}
