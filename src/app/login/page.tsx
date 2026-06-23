import type { Metadata } from "next";
import Link from "next/link";
import {
  signInAction,
  signInAsAdminAction,
  signUpAction,
} from "@/lib/actions/auth";
import { REVIEWER_TYPE_LABELS, type ReviewerType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Log in or sign up — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-navy">Log in or sign up</h1>
      <p className="mt-2 text-sm text-slate-600">
        Accounts are only needed to submit reviews or request verification. Reading is always free.
      </p>

      {error === "not_found" && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No account found for that email. Try signing up instead.
        </p>
      )}
      {error === "missing_email" && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Please enter an email address.
        </p>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Sign up */}
        <section className="rounded-lg border border-[var(--border)] bg-white p-6">
          <h2 className="font-semibold text-navy">Create an account</h2>
          <form action={signUpAction} className="mt-4 space-y-4">
            <label className="block text-sm">
              <span className="font-medium text-navy">Email</span>
              <input
                name="email"
                type="email"
                required
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-navy">I am a…</span>
              <select
                name="display_type"
                defaultValue="cadet"
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              >
                {(Object.keys(REVIEWER_TYPE_LABELS) as ReviewerType[])
                  .filter((r) => r !== "admin")
                  .map((r) => (
                    <option key={r} value={r}>
                      {REVIEWER_TYPE_LABELS[r]}
                    </option>
                  ))}
              </select>
            </label>
            <button
              type="submit"
              className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Sign up
            </button>
          </form>
        </section>

        {/* Log in */}
        <section className="rounded-lg border border-[var(--border)] bg-white p-6">
          <h2 className="font-semibold text-navy">Log in</h2>
          <form action={signInAction} className="mt-4 space-y-4">
            <label className="block text-sm">
              <span className="font-medium text-navy">Email</span>
              <input
                name="email"
                type="email"
                required
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
            >
              Log in
            </button>
          </form>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <p className="text-xs text-slate-500">
              For local testing / demo only:
            </p>
            <form action={signInAsAdminAction} className="mt-2">
              <button
                type="submit"
                className="w-full rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50"
              >
                Sign in as demo admin
              </button>
            </form>
          </div>
        </section>
      </div>

      <p className="mt-6 text-xs text-slate-500">
        This MVP uses a simplified demo sign-in. Production will use Supabase Auth with email
        verification. See the{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>{" "}
        for how we protect your information.
      </p>
    </div>
  );
}
