import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCompanyById,
  getReviewsForCompany,
  getShips,
} from "@/lib/data/repository";
import {
  cadetShippingScore,
  overallMarinerScore,
  payConsistencyScore,
  summaryAverage,
} from "@/lib/scoring";
import { ScoreBadge } from "@/components/ScoreBadge";
import { ShipCard } from "@/components/ShipCard";
import { MonetizationSlot } from "@/components/MonetizationSlot";
import { formatScore } from "@/lib/format";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const company = await getCompanyById(id);
  return { title: company ? `${company.name} — Cadet Sea Report` : "Company not found" };
}

export default async function CompanyProfilePage({ params }: { params: Params }) {
  const { id } = await params;
  const company = await getCompanyById(id);
  if (!company) notFound();

  const [reviews, ships] = await Promise.all([getReviewsForCompany(id), getShips()]);
  const companyShips = ships.filter((s) => s.company_id === id);
  const approvedCount = reviews.filter((r) => r.moderation_status === "approved").length;

  const metrics = [
    { label: "Pay consistency", value: payConsistencyScore(reviews) },
    { label: "Training", value: summaryAverage(reviews, "training_quality_rating") },
    { label: "Safety", value: summaryAverage(reviews, "safety_culture_rating") },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/companies" className="text-sm text-accent hover:underline">
        ← All companies
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">{company.name}</h1>
          <p className="text-sm text-slate-500">{company.company_type ?? "Operator"}</p>
          {company.website && (
            <a href={company.website} className="text-sm text-accent hover:underline">
              Website
            </a>
          )}
        </div>
        <span className="rounded bg-slate-100 px-3 py-1 text-xs capitalize text-slate-600">
          Profile: {company.claimed_status}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[var(--border)] bg-white p-5">
          <ScoreBadge score={cadetShippingScore(reviews)} label="Average Cadet Shipping Score" />
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-white p-5">
          <ScoreBadge score={overallMarinerScore(reviews)} label="Average Mariner Score" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-lg border border-[var(--border)] bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">{m.label}</p>
            <p className="mt-1 text-2xl font-bold text-navy">
              {formatScore(m.value)}
              {m.value !== null && <span className="text-sm font-normal text-slate-400">/10</span>}
            </p>
          </div>
        ))}
        <div className="rounded-lg border border-[var(--border)] bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Reviews</p>
          <p className="mt-1 text-2xl font-bold text-navy">{approvedCount}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-navy">Vessels reviewed</h2>
          {companyShips.length > 0 ? (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {companyShips.map((ship) => {
                const shipReviews = reviews.filter((r) => r.ship_id === ship.id);
                return (
                  <ShipCard
                    key={ship.id}
                    ship={ship}
                    cadetScore={cadetShippingScore(shipReviews)}
                    reviewCount={shipReviews.filter((r) => r.moderation_status === "approved").length}
                  />
                );
              })}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No vessels linked yet.</p>
          )}
        </section>
        <div className="space-y-4">
          <MonetizationSlot label="Claimed company profile (coming soon)" />
          <div className="rounded-lg border border-[var(--border)] bg-white p-4 text-sm text-slate-600">
            <h3 className="font-semibold text-navy">Are you with this company?</h3>
            <p className="mt-1">
              Company profile claiming and premium analytics are planned for a future version.{" "}
              <Link href="/advertise" className="text-accent underline">
                Learn more
              </Link>
              .
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Paid features do not influence review scores or moderation outcomes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
