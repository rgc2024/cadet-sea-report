import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review submitted — Cadet Sea Report",
};

export default function ReviewSubmittedPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-4xl">⚓</div>
      <h1 className="mt-4 text-2xl font-bold text-navy">Thank you — your review was submitted</h1>
      <p className="mt-3 text-slate-600">
        Your review is now <strong>pending moderation</strong>. Our team reviews every submission
        for privacy, safety, and rule compliance before it appears publicly. It will be shown
        anonymously using your role label only.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/ships"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Browse vessels
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
