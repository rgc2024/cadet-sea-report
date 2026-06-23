import { cookies } from "next/headers";
import type { Profile, ReviewerType } from "./types";
import { store } from "./data/store";

// ---------------------------------------------------------------------------
// Demo authentication for the MVP.
//
// This is intentionally simple so the app runs locally with no external auth:
// a signed-in user is just a cookie holding a profile id, and profiles live in
// the in-memory store. It is NOT secure and is for local development only.
//
// To switch to real auth later, replace these functions with Supabase Auth
// (see src/lib/supabase/*). The UI calls only `getCurrentUser`, so swapping the
// implementation will not require changing pages.
// ---------------------------------------------------------------------------

const COOKIE_NAME = "cadet_uid";

export const AUTH_COOKIE = COOKIE_NAME;

export async function getCurrentUser(): Promise<Profile | null> {
  const jar = await cookies();
  const uid = jar.get(COOKIE_NAME)?.value;
  if (!uid) return null;
  return store.profiles.find((p) => p.user_id === uid) ?? null;
}

function genUserId(): string {
  return `user_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDemoUser(email: string, displayType: ReviewerType): Profile {
  const existing = store.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
  if (existing) return existing;
  const profile: Profile = {
    id: genUserId(),
    user_id: genUserId(),
    email,
    display_type: displayType,
    verified_status: "unverified",
    verification_method: null,
    is_admin: false,
    is_company_rep: displayType === "company_representative",
    created_at: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return profile;
}

export function findProfileByEmail(email: string): Profile | null {
  return store.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export function getAdminProfile(): Profile {
  const admin = store.profiles.find((p) => p.is_admin);
  if (admin) return admin;
  const profile: Profile = {
    id: genUserId(),
    user_id: "user_admin",
    email: "admin@cadetseareport.example",
    display_type: "admin",
    verified_status: "verified",
    verification_method: "internal",
    is_admin: true,
    is_company_rep: false,
    created_at: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return profile;
}
