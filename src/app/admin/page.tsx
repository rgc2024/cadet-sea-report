import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  findSimilarShips,
  getPendingDocumentUploads,
  getReviewsByStatus,
  getShipById,
  getShipRequestsByStatus,
  getSignedDocumentUrl,
  getVerificationRequests,
} from "@/lib/data/repository";
import { moderateReviewAction } from "@/lib/actions/moderation";
import { decideVerificationAction } from "@/lib/actions/verification";
import { addPaySummaryAction, decideDocumentAction } from "@/lib/actions/documents";
import { decideShipRequestAction } from "@/lib/actions/shipRequests";
import { StatusPill } from "@/components/StatusPill";
import { shipHref } from "@/lib/format";
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  REVIEWER_TYPE_LABELS,
  type DocumentUpload,
  type Review,
  type ShipRequest,
} from "@/lib/types";

export const dynamic = "force-dynamic";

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

async function ShipRequestCard({ request }: { request: ShipRequest }) {
  const similar = await findSimilarShips(request.vessel_name);
  const duplicates = similar.filter((s) => s.id !== request.ship_id);
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-navy">{request.vessel_name}</p>
          <p className="text-xs text-slate-500">
            {request.imo_number ? `IMO ${request.imo_number}` : "IMO unknown"}
            {request.flag_country ? ` · ${request.flag_country}` : ""}
            {request.ship_type ? ` · ${request.ship_type}` : ""} · requested{" "}
            {new Date(request.created_at).toLocaleDateString()}
          </p>
          <p className="text-xs text-slate-500">
            {request.review_id ? "Attached to a pending review" : "Standalone request (no review)"}
          </p>
        </div>
        <StatusPill status={request.status} />
      </div>

      {request.notes && (
        <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <strong>Cadet notes:</strong> {request.notes}
        </p>
      )}

      {duplicates.length > 0 && (
        <div className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <strong>Possible duplicates already in the catalog:</strong>
          <ul className="mt-1 space-y-0.5">
            {duplicates.map((s) => (
              <li key={s.id}>
                <Link href={shipHref(s)} className="underline" target="_blank">
                  {s.name}
                </Link>{" "}
                {s.imo_number ? `(IMO ${s.imo_number})` : ""} {s.operator ? `· ${s.operator}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form action={decideShipRequestAction} className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
        <input type="hidden" name="request_id" value={request.id} />
        <p className="text-xs text-slate-500">
          Correct any details before approving — the ship enters the public catalog with the
          values below.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-navy">Ship name</span>
            <input
              name="name"
              defaultValue={request.vessel_name}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">IMO number</span>
            <input
              name="imo_number"
              defaultValue={request.imo_number ?? ""}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Flag country</span>
            <input
              name="flag"
              defaultValue={request.flag_country ?? ""}
              placeholder="Foreign flags are labeled automatically"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Ship type</span>
            <input
              name="ship_type"
              defaultValue={request.ship_type ?? ""}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Operator</span>
            <input
              name="operator"
              defaultValue={request.operator ?? ""}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Admin notes (private)</span>
            <input
              name="admin_notes"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            name="decision"
            value="approved"
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Approve &amp; add to catalog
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
  );
}

async function DocumentReviewCard({ doc }: { doc: DocumentUpload }) {
  const [ship, signedUrl] = await Promise.all([
    doc.ship_id ? getShipById(doc.ship_id) : Promise.resolve(null),
    getSignedDocumentUrl(doc.storage_path).catch(() => ""),
  ]);
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold text-navy">{doc.original_filename}</p>
          <p className="text-xs text-slate-500">
            {DOCUMENT_TYPE_LABELS[doc.document_type]} ·{" "}
            {new Date(doc.created_at).toLocaleDateString()}
            {ship ? ` · linked to ${ship.name} (IMO ${ship.imo_number})` : " · not linked to a ship"}
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
          {DOCUMENT_STATUS_LABELS[doc.status]}
        </span>
      </div>

      {signedUrl ? (
        <a
          href={signedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block rounded-md border border-[var(--border)] px-3 py-1.5 text-sm font-medium text-navy hover:bg-slate-50"
        >
          View document (private, expires in 5 min)
        </a>
      ) : (
        <p className="mt-3 text-xs text-red-600">Could not generate a secure link for this file.</p>
      )}

      {/* Decision + linking */}
      <form action={decideDocumentAction} className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
        <input type="hidden" name="document_id" value={doc.id} />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-navy">Link to ship IMO (optional)</span>
            <input
              name="imo_number"
              defaultValue={ship?.imo_number ?? ""}
              placeholder="e.g. 9123456"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Admin notes (private)</span>
            <input
              name="admin_notes"
              defaultValue={doc.admin_notes}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
        </div>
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
            value="needs_redaction"
            className="rounded-md bg-orange-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-orange-600"
          >
            Needs redaction
          </button>
          <button
            type="submit"
            name="status"
            value="rejected"
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Reject
          </button>
        </div>
      </form>

      {/* Structured pay summary */}
      <form action={addPaySummaryAction} className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
        <p className="text-sm font-semibold text-navy">Enter pay summary from this document</p>
        <input type="hidden" name="document_id" value={doc.id} />
        <input type="hidden" name="ship_id" value={doc.ship_id ?? ""} />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-medium text-navy">Ship IMO (if not linked above)</span>
            <input
              name="imo_number"
              defaultValue={ship?.imo_number ?? ""}
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Public role label</span>
            <input
              name="role_label"
              placeholder="e.g. Deck Cadet"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Reviewer type</span>
            <select
              name="reviewer_type"
              defaultValue="cadet"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            >
              {(Object.keys(REVIEWER_TYPE_LABELS) as (keyof typeof REVIEWER_TYPE_LABELS)[])
                .filter((r) => r !== "admin")
                .map((r) => (
                  <option key={r} value={r}>
                    {REVIEWER_TYPE_LABELS[r]}
                  </option>
                ))}
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Sailing year</span>
            <input
              name="sailing_year"
              type="number"
              placeholder="2026"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Currency</span>
            <input
              name="currency"
              defaultValue="USD"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Daily pay rate</span>
            <input
              name="daily_pay_rate"
              type="number"
              step="0.01"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium text-navy">Monthly pay rate</span>
            <input
              name="monthly_pay_rate"
              type="number"
              step="0.01"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
        </div>
        <label className="block text-xs">
          <span className="font-medium text-navy">Notes (shown publicly)</span>
          <input
            name="notes"
            placeholder="e.g. Overtime paid after 8h"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </label>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="overtime_available" /> Overtime available
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="is_published" defaultChecked /> Publish to ship page
          </label>
        </div>
        <button
          type="submit"
          className="rounded-md bg-navy px-3 py-1.5 text-sm font-medium text-white hover:bg-navy-700"
        >
          Save pay summary
        </button>
      </form>
    </div>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.is_admin) redirect("/");

  const tab =
    params.tab === "verification"
      ? "verification"
      : params.tab === "documents"
        ? "documents"
        : params.tab === "ships"
          ? "ships"
          : "reviews";

  const [pending, needsReview, verificationRequests, pendingDocuments, pendingShipRequests] =
    await Promise.all([
      getReviewsByStatus("pending"),
      getReviewsByStatus("needs_review"),
      getVerificationRequests(),
      getPendingDocumentUploads(),
      getShipRequestsByStatus("pending"),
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
        <Link
          href="/admin?tab=documents"
          className={`px-4 py-2 text-sm font-medium ${
            tab === "documents" ? "border-b-2 border-accent text-navy" : "text-slate-500"
          }`}
        >
          Documents ({pendingDocuments.length})
        </Link>
        <Link
          href="/admin?tab=ships"
          className={`px-4 py-2 text-sm font-medium ${
            tab === "ships" ? "border-b-2 border-accent text-navy" : "text-slate-500"
          }`}
        >
          Ship requests ({pendingShipRequests.length})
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
      ) : tab === "ships" ? (
        <div className="mt-6 space-y-4">
          {pendingShipRequests.length > 0 ? (
            pendingShipRequests.map((r) => <ShipRequestCard key={r.id} request={r} />)
          ) : (
            <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No ship requests pending.
            </p>
          )}
        </div>
      ) : tab === "documents" ? (
        <div className="mt-6 space-y-4">
          {pendingDocuments.length > 0 ? (
            pendingDocuments.map((d) => <DocumentReviewCard key={d.id} doc={d} />)
          ) : (
            <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No documents awaiting review.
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
