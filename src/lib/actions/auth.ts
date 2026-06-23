"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, createDemoUser, findProfileByEmail, getAdminProfile } from "@/lib/auth";
import type { ReviewerType } from "@/lib/types";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const displayType = String(formData.get("display_type") ?? "cadet") as ReviewerType;
  if (!email) redirect("/login?error=missing_email");

  const profile = createDemoUser(email, displayType);
  const jar = await cookies();
  jar.set(AUTH_COOKIE, profile.user_id, COOKIE_OPTS);
  redirect("/verify");
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const profile = findProfileByEmail(email);
  if (!profile) redirect("/login?error=not_found");
  const jar = await cookies();
  jar.set(AUTH_COOKIE, profile!.user_id, COOKIE_OPTS);
  redirect("/");
}

export async function signInAsAdminAction() {
  const admin = getAdminProfile();
  const jar = await cookies();
  jar.set(AUTH_COOKIE, admin.user_id, COOKIE_OPTS);
  redirect("/admin");
}

export async function signOutAction() {
  const jar = await cookies();
  jar.delete(AUTH_COOKIE);
  redirect("/");
}
