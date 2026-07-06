import Link from "next/link";
import type { Metadata } from "next";
import { submitVerificationAction } from "@/lib/actions/verification";
import { getCurrentUser } from "@/lib/auth";
import { StatusPill } from "@/components/StatusPill";

export const metadata: Metadata = {
  title: "Get verified — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const US_METHODS = [
  { value: "maritime_academy_email", label: "Maritime academy email" },
  { value: "school_email", label: "School email" },
  { value: "company_email", label: "Company email" },
  { value: "mmc", label: "Merchant Mariner Credential / MMC information" },
  { value: "mariner_reference_number", label: "Mariner Reference Number" },
  { value: "sea_service_letter", label: "Sea service letter" },
  { value: "sea_project_assignment", label: "Sea project assignment letter" },
  { value: "discharge_document", label: "Discharge / sea service document" },
  { value: "credential_document", label: "Credential document upload" },
  { value: "manual_review", label: "Manual document review" },
];

const NON_US_METHODS = [
  { value: "national_seafarer_id", label: "National seafarer ID" },
  { value: "certificate_of_competency", label: "Certificate of competency" },
  { value: "certificate_of_proficiency", label: "Certificate of proficiency" },
  { value: "discharge_book", label: "Discharge book" },
  { value: "seamans_book", label: "Seaman’s book" },
  { value: "company_email", label: "Company email" },
  { value: "union_membership", label: "Union membership proof" },
  { value: "maritime_school_email", label: "Maritime school email" },
  { value: "manual_review", label: "Manual document review" },
];

export const dynamic = "force-dynamic";

export default async function VerifyPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const submitted = params.submitted === "1";
  const required = params.reason === "required";
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-navy">Verification</h1>
        <p className="mt-2 text-slate-600">Please log in or create an account first.</p>
        <Link
          href="/login?next=/verify"
          className="mt-6 inline-block rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90"
        >
          Log in / Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Get verified</h1>
      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
        <span>Current status:</span>
        <StatusPill status={user.verified_status} />
      </div>

      {required && (
        <p className="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
          You need to be verified or pending verification before submitting a review.
        </p>
      )}
      {submitted && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Verification request submitted. Your status is now <strong>pending</strong>. You can
          submit reviews now; they will still be moderated before publishing.
        </p>
      )}

      {user.verified_status === "verified" && user.verification_method === "email_domain" && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          You were automatically verified because you signed up with an approved maritime
          academy/school email domain — no further action needed.
        </p>
      )}

      <div className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">
        Tip: if you sign up with an approved maritime academy/school email domain, cadet access is
        granted automatically when you confirm your email. Otherwise, use the form below.
      </div>

      <div className="mt-4 rounded-md border border-[var(--border)] bg-white p-4 text-sm text-slate-600">
        <strong className="text-navy">Your privacy is protected.</strong> We never publicly display
        your school, company email, credential or MMC number, Mariner Reference Number, uploaded
        documents, exact sailing dates, or identity. Credential numbers are stored hashed and
        redacted — never in raw form. Uploaded documents are restricted to admins only.
      </div>

      <form action={submitVerificationAction} className="mt-6 space-y-5">
        <label className="block text-sm">
          <span className="font-medium text-navy">Where are you based?</span>
          <select
            name="country"
            defaultValue="us"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          >
            <option value="us">United States</option>
            <option value="non_us">Outside the United States</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-navy">Verification method</span>
          <select
            name="verification_type"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          >
            <optgroup label="U.S. methods">
              {US_METHODS.map((m) => (
                <option key={`us-${m.value}`} value={m.value}>
                  {m.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Non-U.S. methods">
              {NON_US_METHODS.map((m) => (
                <option key={`nonus-${m.value}`} value={`intl_${m.value}`}>
                  {m.label}
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-navy">Verification email (school/company, if applicable)</span>
          <input
            name="verification_email"
            type="email"
            placeholder="you@academy.edu"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
          <span className="mt-1 block text-xs text-slate-500">
            We store only the email domain, never the full address publicly.
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-navy">Credential type (optional)</span>
            <input
              name="credential_type"
              placeholder="e.g. MMC, COC"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Credential number (optional)</span>
            <input
              name="credential_number"
              className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
            />
            <span className="mt-1 block text-xs text-slate-500">
              Stored hashed + redacted (we keep only the last 4 digits for review).
            </span>
          </label>
        </div>

        <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-500">
          Document upload (sea service letter, discharge book, credential screenshot) —{" "}
          <strong>coming soon</strong>. For this MVP, uploads are a placeholder. Documents will be
          stored securely and visible to admins only.
        </div>

        <label className="flex items-center gap-2 text-sm text-navy">
          <input type="checkbox" name="request_manual" />
          Request manual verification by an admin
        </label>

        <button
          type="submit"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Submit verification request
        </button>
      </form>
    </div>
  );
}
