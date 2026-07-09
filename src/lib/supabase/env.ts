// Returns the Supabase project URL, tolerating a common misconfiguration where
// the value includes a trailing "/rest/v1/" (copied from the API docs page).
// The Supabase clients expect the bare project origin.
export function supabaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL. Set it in .env.local (local) and in Vercel (production).",
    );
  }
  return normalizeSupabaseUrl(raw);
}

export function normalizeSupabaseUrl(raw: string): string {
  return raw.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
}
