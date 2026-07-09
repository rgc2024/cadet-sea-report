import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ScoreBadge } from "@/components/ScoreBadge";
import { ReviewCard } from "@/components/ReviewCard";
import { Disclaimer } from "@/components/Disclaimer";
import { MonetizationSlot } from "@/components/MonetizationSlot";
import { ShipBadges } from "@/components/ShipBadges";
import {
  getCompanyById,
  getPublishedPaySummariesForShip,
  getReviewsForShip,
  getShipById,
  getShipByImo,
} from "@/lib/data/repository";
import { REVIEWER_TYPE_LABELS, SHIP_SOURCE_LABELS, type Ship, type ShipSource } from "@/lib/types";
import {
  cadetShippingScore,
  overallMarinerScore,
  paySummary,
  summaryAverage,
} from "@/lib/scoring";
import { formatCurrency, formatNumber, formatScore } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = Promise<{ imo: string }>;

// The route accepts either an IMO number or, for ships without a known IMO,
// the internal ship id (a UUID).
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function resolveShip(param: string): Promise<Ship | null> {
  if (/^\d+$/.test(param)) return getShipByImo(param);
  if (UUID_RE.test(param)) return getShipById(param);
  return null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { imo } = await params;
  const ship = await resolveShip(imo);
  return { title: ship ? `${ship.name} — Cadet Sea Report` : "Vessel not found" };
}

export default async function ShipProfilePage({ params }: { params: Params }) {
  const { imo } = await params;
  const ship = await resolveShip(imo);
  if (!ship) notFound();

  const [reviews, company, verifiedPay] = await Promise.all([
    getReviewsForShip(ship.id),
    ship.company_id ? getCompanyById(ship.company_id) : Promise.resolve(null),
    getPublishedPaySummariesForShip(ship.id),
  ]);

  const approved = reviews.filter((r) => r.moderation_status === "approved");
  const cadetScore = cadetShippingScore(reviews);
  const marinerScore = overallMarinerScore(reviews);
  const pay = paySummary(reviews);

  const yesNo = (v: boolean | null) => (v === null ? "—" : v ? "Yes" : "No");
  const specs: { label: string; value: string }[] = [
    { label: "IMO number", value: ship.imo_number ?? "—" },
    { label: "MMSI", value: ship.mmsi ?? "—" },
    { label: "Call sign", value: ship.call_sign ?? "—" },
    { label: "Flag", value: ship.flag ?? "—" },
    { label: "Ship type", value: ship.ship_type ?? "—" },
    { label: "Year built", value: ship.year_built ? String(ship.year_built) : "—" },
    { label: "Build location", value: ship.build_location ?? "—" },
    { label: "Gross tonnage", value: formatNumber(ship.gross_tonnage, " GT") },
    { label: "Deadweight", value: formatNumber(ship.deadweight, " t") },
    { label: "Length", value: formatNumber(ship.length, " m") },
    { label: "Beam", value: formatNumber(ship.beam, " m") },
    { label: "Owner / manager", value: ship.owner_manager ?? "—" },
    { label: "Operator", value: ship.operator ?? "—" },
    { label: "Class society", value: ship.class_society ?? "—" },
    { label: "DOC holder", value: ship.document_of_compliance_holder ?? "—" },
    { label: "Jones Act eligible", value: yesNo(ship.jones_act_eligible) },
    { label: "MSC charter", value: yesNo(ship.msc_charter) },
    { label: "MSP", value: yesNo(ship.msp) },
    { label: "TSP", value: yesNo(ship.tsp) },
    { label: "VISA", value: yesNo(ship.visa) },
    { label: "VTA", value: yesNo(ship.vta) },
    { label: "Militarily useful", value: yesNo(ship.militarily_useful) },
  ];

  const sourceLabel =
    SHIP_SOURCE_LABELS[ship.data_source as ShipSource] ?? ship.data_source;

  const summaries = [
    { label: "Pay accuracy", value: summaryAverage(reviews, "pay_accuracy_rating") },
    { label: "Safety culture", value: summaryAverage(reviews, "safety_culture_rating") },
    { label: "Training quality", value: summaryAverage(reviews, "training_quality_rating") },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/ships" className="text-sm text-accent hover:underline">
        ← Back to search
      </Link>

      {/* Header */}
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">{ship.name}</h1>
          <p className="text-sm text-slate-500">
            {ship.imo_number ? `IMO ${ship.imo_number}` : "IMO unknown"}
            {ship.ship_type ? ` · ${ship.ship_type}` : ""}
            {ship.flag ? ` · ${ship.flag}` : ""}
          </p>
          <div className="mt-1">
            <ShipBadges ship={ship} />
          </div>
          {company && (
            <Link
              href={`/companies/${company.id}`}
              className="text-sm text-accent hover:underline"
            >
              {company.name}
            </Link>
          )}
        </div>
        <Link
          href={`/review/new?ship=${ship.imo_number ?? ship.id}`}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Submit a review for this ship
        </Link>
      </div>

      {/* Scores */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--border)] bg-white p-5">
          <ScoreBadge score={cadetScore} label="Cadet Shipping Score" size="lg" />
          <p className="mt-2 text-xs text-slate-500">
            From cadet, midshipman, and apprentice reviews only.
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-white p-5">
          <ScoreBadge score={marinerScore} label="Overall Mariner Score" size="lg" />
          <p className="mt-2 text-xs text-slate-500">From all approved reviews.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Left: specs + summaries */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg border border-[var(--border)] bg-white p-5">
            <h2 className="font-semibold text-navy">Vessel information</h2>
            <p className="mt-1 text-xs text-slate-400">
              Source: {sourceLabel}
              {ship.source_file_name ? ` (${ship.source_file_name})` : ""}
              {ship.imported_at
                ? ` · imported ${new Date(ship.imported_at).toLocaleDateString()}`
                : ""}
            </p>
            {ship.data_source === "user_suggested" && (
              <p className="mt-1 text-xs text-amber-700">
                User-suggested vessel. Details will be confirmed by an admin.
              </p>
            )}
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              {specs.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-slate-400">{s.label}</dt>
                  <dd className="text-navy">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="grid gap-4 sm:grid-cols-3">
            {summaries.map((s) => (
              <div key={s.label} className="rounded-lg border border-[var(--border)] bg-white p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">{s.label}</p>
                <p className="mt-1 text-2xl font-bold text-navy">
                  {formatScore(s.value)}
                  {s.value !== null && <span className="text-sm font-normal text-slate-400">/10</span>}
                </p>
              </div>
            ))}
          </section>

          {/* Reviews */}
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-navy">
                Reviews ({approved.length})
              </h2>
            </div>
            <div className="mt-3">
              <Disclaimer />
            </div>
            {approved.length > 0 ? (
              <div className="mt-4 space-y-4">
                {approved
                  .sort((a, b) => b.created_at.localeCompare(a.created_at))
                  .map((r) => (
                    <ReviewCard key={r.id} review={r} />
                  ))}
              </div>
            ) : (
              <p className="mt-4 rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                No approved reviews yet.{" "}
                <Link
                  href={`/review/new?ship=${ship.imo_number ?? ship.id}`}
                  className="text-accent underline"
                >
                  Be the first to review this ship.
                </Link>
              </p>
            )}
          </section>
        </div>

        {/* Right: pay summary + sponsor slot */}
        <div className="space-y-6">
          <section className="rounded-lg border border-[var(--border)] bg-white p-5">
            <h2 className="font-semibold text-navy">Pay summary</h2>
            <p className="mt-1 text-xs text-slate-500">
              Self-reported by reviewers. Not verified.
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Average reported daily pay" value={formatCurrency(pay.averageDailyPay, pay.currency)} />
              <Row label="Currency" value={pay.currency} />
              <Row label="Reviews reporting overtime" value={String(pay.overtimeCount)} />
              <Row label="Reviews reporting ammo pay" value={String(pay.ammoPayCount)} />
              <Row label="Reviews reporting restriction port pay" value={String(pay.restrictionPortPayCount)} />
              <Row label="Reviews reporting hazard pay" value={String(pay.hazardPayCount)} />
              <Row label="Reviews reporting travel reimbursement" value={String(pay.travelReimbursedCount)} />
              <Row label="Reviews reporting pay issues" value={String(pay.payIssueCount)} />
            </dl>
          </section>
          {verifiedPay.length > 0 && (
            <section className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-5">
              <h2 className="font-semibold text-navy">Verified pay summaries</h2>
              <p className="mt-1 text-xs text-slate-500">
                Reviewed by an admin from an uploaded document. Raw documents are never shown
                publicly.
              </p>
              <ul className="mt-3 space-y-3 text-sm">
                {verifiedPay.map((p) => (
                  <li key={p.id} className="rounded-md border border-[var(--border)] bg-white p-3">
                    <p className="font-semibold text-navy">
                      {p.role_label || REVIEWER_TYPE_LABELS[p.reviewer_type]}
                      {p.sailing_year ? ` · ${p.sailing_year}` : ""}
                    </p>
                    <dl className="mt-2 space-y-1">
                      {p.daily_pay_rate !== null && (
                        <Row
                          label="Daily pay"
                          value={formatCurrency(p.daily_pay_rate, p.currency)}
                        />
                      )}
                      {p.monthly_pay_rate !== null && (
                        <Row
                          label="Monthly pay"
                          value={formatCurrency(p.monthly_pay_rate, p.currency)}
                        />
                      )}
                      <Row label="Overtime available" value={p.overtime_available ? "Yes" : "No"} />
                    </dl>
                    {p.notes && <p className="mt-2 text-xs text-slate-600">{p.notes}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <MonetizationSlot label="Sponsored maritime jobs (coming soon)" />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-1 last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-semibold text-navy">{value}</dd>
    </div>
  );
}
