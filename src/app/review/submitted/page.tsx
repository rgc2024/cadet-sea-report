import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Review submitted — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ReviewSubmittedPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const shipRequest = params.ship_request === "1";
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="text-4xl">⚓</div>
      <h1 className="mt-4 text-2xl font-bold text-navy">Thank you — your review was submitted</h1>
      <p className="mt-3 text-slate-600">
        Your review is now <strong>pending moderation</strong>. Our team reviews every submission
        for privacy, safety, and rule compliance before it appears publicly. It will be shown
        anonymously using your role label only.
      </p>
      {shipRequest && (
        <p className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Your ship isn&apos;t in our catalog yet, so we also created a{" "}
          <strong>ship request</strong>. An admin will verify the vessel details; once approved,
          the ship appears in the catalog and your review is linked to it.
        </p>
      )}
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
