import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeSupabaseUrl } from "./env";

// Server-only Supabase client using the service-role key. It bypasses Row Level
// Security and MUST never be imported into client components. Use it for
// server-side data access, admin actions, and generating signed Storage URLs.
let cached: SupabaseClient | null = null;

export function createSupabaseAdminClient(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them in .env.local (local) and in Vercel (production).",
    );
  }
  cached = createClient(normalizeSupabaseUrl(url), serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return cached;
}

export const DOCUMENT_BUCKET = "document_uploads";
