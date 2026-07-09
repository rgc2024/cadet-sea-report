import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseUrl } from "./env";

// Supabase client for use in Server Components and Server Actions. It reads the
// auth session from cookies. Writing cookies only works inside Server Actions /
// Route Handlers; during a Server Component render the setAll call is ignored
// (the proxy at src/proxy.ts refreshes the session cookie for every request).
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(
    supabaseUrl(),
    requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component render, where cookies are read-only.
            // The proxy refreshes the session so this is safe to ignore.
          }
        },
      },
    },
  );
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Set it in .env.local (local) and in Vercel (production).`,
    );
  }
  return value;
}
