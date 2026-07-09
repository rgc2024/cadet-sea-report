import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getDocumentUploadsForUser } from "@/lib/data/repository";
import { uploadDocumentAction } from "@/lib/actions/documents";
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_TYPE_LABELS,
  type DocumentStatus,
  type DocumentType,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Upload documents — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const UPLOAD_ERRORS: Record<string, string> = {
  no_file: "Please choose a file to upload.",
  too_large: "That file is too large (max 10 MB).",
  bad_type: "Unsupported file type. Upload a PDF or image (PNG/JPG/WebP).",
};

const STATUS_CLASS: Record<DocumentStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  needs_redaction: "bg-orange-100 text-orange-900",
};

export default async function DocumentsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Gate
        title="Log in to upload documents"
        body="Uploading cadet contracts or pay documents requires an account so we can keep them private and tied to your verification."
        href="/login?next=/documents"
        cta="Log in / Sign up"
      />
    );
  }
  if (user.verified_status === "unverified" || user.verified_status === "rejected") {
    return (
      <Gate
        title="Verification required"
        body="You must be verified or pending verification before uploading documents."
        href="/verify?reason=required"
        cta="Start verification"
      />
    );
  }

  const uploads = await getDocumentUploadsForUser(user.user_id);
  const uploaded = params.uploaded === "1";
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Upload documents</h1>
      <p className="mt-2 text-sm text-slate-600">
        Upload a cadet contract, pay statement, or sea-service document. Uploads are{" "}
        <strong>private</strong> — only admins can view them, via short-lived secure links. We use
        them to verify pay data; we never publish your raw documents.
      </p>

      {uploaded && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Uploaded. An admin will review it. Its status will show below.
        </p>
      )}
      {error && UPLOAD_ERRORS[error] && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {UPLOAD_ERRORS[error]}
        </p>
      )}

      <form
        action={uploadDocumentAction}
        encType="multipart/form-data"
        className="mt-6 space-y-4 rounded-lg border border-[var(--border)] bg-white p-5"
      >
        <label className="block text-sm">
          <span className="font-medium text-navy">Document type</span>
          <select
            name="document_type"
            defaultValue="cadet_contract"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          >
            {(Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[]).map((t) => (
              <option key={t} value={t}>
                {DOCUMENT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-navy">Related ship IMO (optional)</span>
          <input
            name="imo_number"
            placeholder="e.g. 9123456"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
          <span className="mt-1 block text-xs text-slate-500">
            Helps us attach any verified pay data to the right ship.
          </span>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-navy">File (PDF or image, max 10 MB)</span>
          <input
            name="file"
            type="file"
            required
            accept=".pdf,image/png,image/jpeg,image/webp,image/heic"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </label>

        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Please redact anything you don’t want an admin to see (e.g. SSN). Never upload documents
          that aren’t yours.
        </div>

        <button
          type="submit"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Upload document
        </button>
      </form>

      <h2 className="mt-8 text-lg font-semibold text-navy">Your uploads</h2>
      {uploads.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {uploads.map((d) => (
            <li
              key={d.id}
              className="flex items-center justify-between gap-3 rounded-md border border-[var(--border)] bg-white px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-navy">{d.original_filename}</p>
                <p className="text-xs text-slate-500">
                  {DOCUMENT_TYPE_LABELS[d.document_type]} ·{" "}
                  {new Date(d.created_at).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[d.status]}`}
              >
                {DOCUMENT_STATUS_LABELS[d.status]}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          You haven’t uploaded any documents yet.
        </p>
      )}
    </div>
  );
}

function Gate({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-2 text-slate-600">{body}</p>
      <Link
        href={href}
        className="mt-6 inline-block rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90"
      >
        {cta}
      </Link>
    </div>
  );
}
