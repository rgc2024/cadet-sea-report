import Link from "next/link";
import type { Metadata } from "next";
import { getCompanies, getReviewsForCompany, getShips } from "@/lib/data/repository";
import { cadetShippingScore, overallMarinerScore } from "@/lib/scoring";
import { ScoreBadge } from "@/components/ScoreBadge";

export const metadata: Metadata = {
  title: "Companies — Cadet Sea Report",
};

export default async function CompaniesPage() {
  const [companies, ships] = await Promise.all([getCompanies(), getShips()]);

  const rows = await Promise.all(
    companies.map(async (company) => {
      const reviews = await getReviewsForCompany(company.id);
      const shipCount = ships.filter((s) => s.company_id === company.id).length;
      return {
        company,
        shipCount,
        reviewCount: reviews.filter((r) => r.moderation_status === "approved").length,
        cadetScore: cadetShippingScore(reviews),
        marinerScore: overallMarinerScore(reviews),
      };
    }),
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Companies & operators</h1>
      <p className="mt-2 text-sm text-slate-600">
        Aggregated scores across all of a company’s reviewed vessels.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {rows.map((r) => (
          <Link
            key={r.company.id}
            href={`/companies/${r.company.id}`}
            className="block rounded-lg border border-[var(--border)] bg-white p-5 shadow-sm transition hover:border-accent hover:shadow"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-navy">{r.company.name}</h2>
                <p className="text-xs text-slate-500">{r.company.company_type ?? "Operator"}</p>
              </div>
              {r.company.claimed_status !== "unclaimed" && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-600">
                  {r.company.claimed_status}
                </span>
              )}
            </div>
            <div className="mt-3">
              <ScoreBadge score={r.cadetScore} label="Cadet Shipping Score" size="sm" />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {r.shipCount} vessel{r.shipCount === 1 ? "" : "s"} · {r.reviewCount} review
              {r.reviewCount === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
