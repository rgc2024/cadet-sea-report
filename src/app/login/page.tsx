import type { Metadata } from "next";
import Link from "next/link";
import { signInAction, signUpAction } from "@/lib/actions/auth";
import { REVIEWER_TYPE_LABELS, type ReviewerType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Log in or sign up — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const ERRORS: Record<string, string> = {
  not_found: "No account found for that email. Try signing up instead.",
  missing_email: "Please enter an email address.",
  missing_credentials: "Please enter your email and password.",
  weak_password: "Password must be at least 8 characters.",
  bad_credentials: "Incorrect email or password, or your email is not confirmed yet.",
  signup_failed: "We couldn’t create that account. It may already exist — try logging in.",
  confirm_failed: "That confirmation link is invalid or has expired. Please log in or sign up again.",
};

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : "";
  const checkEmail = params.check_email === "1";
  const next = typeof params.next === "string" ? params.next : "/";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-navy">Log in or sign up</h1>
      <p className="mt-2 text-sm text-slate-600">
        Accounts are only needed to submit reviews or request verification. Reading is always free.
      </p>

      {error && ERRORS[error] && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{ERRORS[error]}</p>
      )}
      {checkEmail && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Almost there — check your email and click the confirmation link to activate your account,
          then log in below.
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
                autoComplete="email"
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              />
              <span className="mt-1 block text-xs text-slate-500">
                Using your maritime academy/school email may auto-grant cadet access.
              </span>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-navy">Password</span>
              <input
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              />
              <span className="mt-1 block text-xs text-slate-500">At least 8 characters.</span>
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
            <input type="hidden" name="next" value={next} />
            <label className="block text-sm">
              <span className="font-medium text-navy">Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-navy">Password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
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
        </section>
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Sign-in uses Supabase Auth with email confirmation. See the{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>{" "}
        for how we protect your information.
      </p>
    </div>
  );
}
