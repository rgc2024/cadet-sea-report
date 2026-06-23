import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getReviewsByStatus,
  getShipById,
  getVerificationRequests,
} from "@/lib/data/repository";
import { moderateReviewAction } from "@/lib/actions/moderation";
import { decideVerificationAction } from "@/lib/actions/verification";
import { StatusPill } from "@/components/StatusPill";
import { REVIEWER_TYPE_LABELS, type Review } from "@/lib/types";

export const metadata: Metadata = {
  title: "Admin moderation — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

async function ReviewModerationCard({ review }: { review: Review }) {
  const ship = await getShipById(review.ship_id);
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-navy">
            {ship?.name ?? "Unknown ship"}{" "}
            <span className="text-xs font-normal text-slate-500">IMO {ship?.imo_number}</span>
          </p>
          <p className="text-xs text-slate-500">
            {review.public_role_label} · {REVIEWER_TYPE_LABELS[review.reviewer_type]}
          </p>
        </div>
        <StatusPill status={review.moderation_status} />
      </div>

      {review.auto_flagged && (
        <div className="mt-3 rounded-md bg-orange-50 px-3 py-2 text-xs text-orange-800">
          <strong>Auto-flagged:</strong> {review.flag_reasons.join(", ")}
        </div>
      )}

      <p className="mt-3 text-xs text-slate-400">
        Ratings — Overall {review.overall_rating}/10 · Pay {review.pay_accuracy_rating} · Safety{" "}
        {review.safety_culture_rating} · Training {review.training_quality_rating} · Recommend:{" "}
        {review.would_recommend}
      </p>

      <form action={moderateReviewAction} className="mt-3 space-y-3">
        <input type="hidden" name="review_id" value={review.id} />
        <label className="block text-sm">
          <span className="font-medium text-navy">
            Review text (edit to remove identifying/private info)
          </span>
          <textarea
            name="review_text"
            rows={4}
            defaultValue={review.review_text}
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-navy">Private admin notes</span>
          <textarea
            name="admin_notes"
            rows={2}
            defaultValue={review.admin_notes}
            placeholder="Internal only — never shown publicly"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            name="status"
            value="approved"
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Approve
          </button>
          <button
            type="submit"
            name="status"
            value="needs_review"
            className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
          >
            Needs review
          </button>
          <button
            type="submit"
            name="status"
            value="rejected"
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Reject
          </button>
          <button
            type="submit"
            name="status"
            value="pending"
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-navy hover:bg-slate-50"
          >
            Save as pending
          </button>
        </div>
      </form>
    </div>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.is_admin) redirect("/");

  const tab = params.tab === "verification" ? "verification" : "reviews";

  const [pending, needsReview, verificationRequests] = await Promise.all([
    getReviewsByStatus("pending"),
    getReviewsByStatus("needs_review"),
    getVerificationRequests(),
  ]);

  const queue = [...needsReview, ...pending];
  const pendingVerification = verificationRequests.filter((v) => v.admin_status === "pending");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Admin moderation dashboard</h1>

      <div className="mt-4 flex gap-2 border-b border-[var(--border)]">
        <Link
          href="/admin?tab=reviews"
          className={`px-4 py-2 text-sm font-medium ${
            tab === "reviews" ? "border-b-2 border-accent text-navy" : "text-slate-500"
          }`}
        >
          Reviews ({queue.length})
        </Link>
        <Link
          href="/admin?tab=verification"
          className={`px-4 py-2 text-sm font-medium ${
            tab === "verification" ? "border-b-2 border-accent text-navy" : "text-slate-500"
          }`}
        >
          Verification requests ({pendingVerification.length})
        </Link>
      </div>

      {tab === "reviews" ? (
        <div className="mt-6 space-y-4">
          {queue.length > 0 ? (
            queue.map((r) => <ReviewModerationCard key={r.id} review={r} />)
          ) : (
            <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No reviews awaiting moderation. 🎉
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {pendingVerification.length > 0 ? (
            pendingVerification.map((v) => (
              <div key={v.id} className="rounded-lg border border-[var(--border)] bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-navy">
                    {v.verification_type.replace(/_/g, " ")}
                  </p>
                  <StatusPill status={v.admin_status} />
                </div>
                <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
                  <Info label="Country" value={v.country === "us" ? "United States" : "Non-U.S."} />
                  <Info label="Credential type" value={v.credential_type ?? "—"} />
                  <Info label="Credential (redacted)" value={v.credential_redacted ?? "—"} />
                  <Info label="School email domain" value={v.school_email_domain ?? "—"} />
                  <Info label="Company email domain" value={v.company_email_domain ?? "—"} />
                  <Info label="Document status" value={v.document_upload_status} />
                </dl>
                <form action={decideVerificationAction} className="mt-3 space-y-2">
                  <input type="hidden" name="request_id" value={v.id} />
                  <input
                    name="admin_notes"
                    placeholder="Admin notes (private)"
                    className="w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      name="decision"
                      value="verified"
                      className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                    >
                      Approve verification
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="rejected"
                      className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </form>
              </div>
            ))
          ) : (
            <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No verification requests pending.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-slate-400">{label}</dt>
      <dd className="text-navy">{value}</dd>
    </div>
  );
}
