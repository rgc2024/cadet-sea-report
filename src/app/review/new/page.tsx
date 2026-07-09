import Link from "next/link";
import type { Metadata } from "next";
import { submitReviewAction } from "@/lib/actions/reviews";
import { getCurrentUser } from "@/lib/auth";
import { getShipById, getShipByImo } from "@/lib/data/repository";
import { StatusPill } from "@/components/StatusPill";
import { ShipPicker, type PickerShip } from "@/components/ShipPicker";
import {
  DEPARTMENT_LABELS,
  RECOMMENDATION_LABELS,
  REVIEWER_TYPE_LABELS,
  SEASON_LABELS,
  type Department,
  type Recommendation,
  type ReviewerType,
  type Season,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "Submit a review — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const RATINGS: { name: string; label: string }[] = [
  { name: "pay_accuracy_rating", label: "Pay accuracy / allowances" },
  { name: "training_quality_rating", label: "Training quality" },
  { name: "safety_culture_rating", label: "Safety culture" },
  { name: "workload_fatigue_rating", label: "Workload / fatigue" },
  { name: "food_rating", label: "Food" },
  { name: "berthing_rating", label: "Berthing" },
  { name: "internet_rating", label: "Internet" },
  { name: "port_time_rating", label: "Port time" },
  { name: "professionalism_rating", label: "Professionalism" },
  { name: "overall_rating", label: "Overall experience" },
];

const PAY_BOOLEANS: { name: string; label: string }[] = [
  { name: "overtime_available", label: "Was overtime available?" },
  { name: "ammo_pay", label: "Did cadets/workers receive ammo pay?" },
  { name: "restriction_port_pay", label: "Restriction port pay?" },
  { name: "hazard_pay", label: "Hazard pay?" },
  { name: "bonus_pay", label: "Were bonuses paid?" },
  { name: "travel_reimbursed", label: "Was travel reimbursed?" },
  { name: "vaccine_or_medical_reimbursed", label: "Medical/vaccine costs reimbursed?" },
  { name: "pay_explained_clearly", label: "Was pay explained clearly?" },
  { name: "pay_matched_expectations", label: "Did pay match expectations?" },
];

function Gate({ title, body, cta }: { title: string; body: string; cta: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="mt-2 text-slate-600">{body}</p>
      <div className="mt-6">{cta}</div>
    </div>
  );
}

export default async function NewReviewPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Gate
        title="Create an account to write a review"
        body="Reading reviews is free, but submitting one requires a verified account so we can keep reviews trustworthy and anonymous."
        cta={
          <Link
            href="/login?next=/review/new"
            className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90"
          >
            Log in / Sign up
          </Link>
        }
      />
    );
  }

  if (user.verified_status === "unverified" || user.verified_status === "rejected") {
    return (
      <Gate
        title="Verification required"
        body="You must be verified or pending verification as a real cadet or mariner before submitting a review. It only takes a minute."
        cta={
          <Link
            href="/verify?reason=required"
            className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:opacity-90"
          >
            Start verification
          </Link>
        }
      />
    );
  }

  const prefillImo = typeof params.ship === "string" ? params.ship : "";
  const prefillShip = prefillImo
    ? /^\d+$/.test(prefillImo)
      ? await getShipByImo(prefillImo)
      : await getShipById(prefillImo)
    : null;
  const initialShip: PickerShip | null = prefillShip
    ? {
        id: prefillShip.id,
        name: prefillShip.name,
        imo_number: prefillShip.imo_number,
        ship_type: prefillShip.ship_type,
        operator: prefillShip.operator,
        flag: prefillShip.flag,
        year_built: prefillShip.year_built,
        jones_act_eligible: prefillShip.jones_act_eligible,
        msc_charter: prefillShip.msc_charter,
        msp: prefillShip.msp,
      }
    : null;
  const shipError = params.error === "ship";

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 8 }, (_, i) => currentYear - i);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Submit a review</h1>
      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
        <span>Your verification status:</span>
        <StatusPill status={user.verified_status} />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Your review is anonymous in public. It will be displayed as a role label like{" "}
        <em>“Engine Cadet, Summer 2026”</em> and goes through moderation before appearing.
      </p>

      {shipError && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Please select a ship from the catalog, or use “Can&apos;t find your ship?” to tell us
          about it.
        </p>
      )}

      <form action={submitReviewAction} className="mt-6 space-y-8">
        {/* Ship info */}
        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold text-navy">Ship info</legend>
          <div className="block text-sm">
            <span className="font-medium text-navy">Which ship did you sail on? *</span>
            <ShipPicker initialShip={initialShip} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Department">
              <select name="department" className={inputClass} defaultValue="engine">
                {(Object.keys(DEPARTMENT_LABELS) as Department[]).map((d) => (
                  <option key={d} value={d}>
                    {DEPARTMENT_LABELS[d]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Your role">
              <select name="role" className={inputClass} defaultValue="cadet">
                {(Object.keys(REVIEWER_TYPE_LABELS) as ReviewerType[])
                  .filter((r) => r !== "admin")
                  .map((r) => (
                    <option key={r} value={r}>
                      {REVIEWER_TYPE_LABELS[r]}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Sailing season">
              <select name="sailing_season" className={inputClass} defaultValue="summer">
                {(Object.keys(SEASON_LABELS) as Season[]).map((s) => (
                  <option key={s} value={s}>
                    {SEASON_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sailing year">
              <select name="sailing_year" className={inputClass} defaultValue={String(currentYear)}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        {/* Pay */}
        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold text-navy">Pay</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Daily pay rate">
              <input name="daily_pay_rate" type="number" min="0" step="1" className={inputClass} />
            </Field>
            <Field label="Currency">
              <input name="currency" defaultValue="USD" className={inputClass} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {PAY_BOOLEANS.map((b) => (
              <Field key={b.name} label={b.label}>
                <select name={b.name} className={inputClass} defaultValue="no">
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </Field>
            ))}
          </div>
        </fieldset>

        {/* Ratings */}
        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold text-navy">Ratings (1–10)</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {RATINGS.map((r) => (
              <Field key={r.name} label={r.label}>
                <select name={r.name} className={inputClass} defaultValue="5">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
        </fieldset>

        {/* Recommendation */}
        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold text-navy">Recommendation</legend>
          <Field label="Would you recommend this ship to another cadet/mariner?">
            <select name="would_recommend" className={inputClass} defaultValue="maybe">
              {(Object.keys(RECOMMENDATION_LABELS) as Recommendation[]).map((r) => (
                <option key={r} value={r}>
                  {RECOMMENDATION_LABELS[r]}
                </option>
              ))}
            </select>
          </Field>
        </fieldset>

        {/* Written review */}
        <fieldset className="space-y-2">
          <legend className="text-lg font-semibold text-navy">Written review</legend>
          <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Do not include personal names, phone numbers, emails, exact room numbers, private
            medical information, or accusations against named individuals. Describe conditions and
            your own experience.
          </div>
          <textarea
            name="review_text"
            rows={6}
            required
            placeholder="Describe pay, working conditions, safety, training, food, berthing, fatigue, treatment, and whether you would recommend the ship."
            className={inputClass}
          />
        </fieldset>

        <button
          type="submit"
          className="w-full rounded-md bg-navy px-4 py-3 font-medium text-white hover:bg-navy-700"
        >
          Submit review for moderation
        </button>
        <p className="text-center text-xs text-slate-500">
          By submitting, you agree to our{" "}
          <Link href="/guidelines" className="underline">
            review guidelines
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="underline">
            terms of use
          </Link>
          .
        </p>
      </form>
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-navy">{label}</span>
      {children}
    </label>
  );
}
