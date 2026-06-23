import Link from "next/link";
import type { Metadata } from "next";
import { SearchBar } from "@/components/SearchBar";
import { ShipCard } from "@/components/ShipCard";
import {
  distinctFlags,
  distinctShipTypes,
  getCompanies,
  getReviewsForShip,
  searchShips,
} from "@/lib/data/repository";
import { cadetShippingScore } from "@/lib/scoring";

export const metadata: Metadata = {
  title: "Search vessels — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function ShipsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q) ?? "";
  const flag = first(params.flag) ?? "";
  const shipType = first(params.ship_type) ?? "";
  const company = first(params.company) ?? "";

  const [results, flags, shipTypes, companies] = await Promise.all([
    searchShips({ query: q, flag: flag || undefined, shipType: shipType || undefined, company: company || undefined }),
    distinctFlags(),
    distinctShipTypes(),
    getCompanies(),
  ]);

  const summaries = await Promise.all(
    results.map(async (ship) => {
      const reviews = await getReviewsForShip(ship.id);
      return {
        ship,
        cadetScore: cadetShippingScore(reviews),
        reviewCount: reviews.filter((r) => r.moderation_status === "approved").length,
      };
    }),
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Search vessels</h1>
      <div className="mt-4">
        <SearchBar defaultValue={q} size="md" />
      </div>

      {/* Filters */}
      <form action="/ships" method="get" className="mt-4 flex flex-wrap items-end gap-3">
        <input type="hidden" name="q" value={q} />
        <label className="text-sm">
          <span className="block text-xs text-slate-500">Flag</span>
          <select
            name="flag"
            defaultValue={flag}
            className="mt-1 rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {flags.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-xs text-slate-500">Ship type</span>
          <select
            name="ship_type"
            defaultValue={shipType}
            className="mt-1 rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {shipTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-xs text-slate-500">Company</span>
          <select
            name="company"
            defaultValue={company}
            className="mt-1 rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Apply filters
        </button>
        <Link href="/ships" className="text-sm text-slate-500 hover:text-accent">
          Reset
        </Link>
      </form>

      <p className="mt-6 text-sm text-slate-500">
        {summaries.length} vessel{summaries.length === 1 ? "" : "s"} found
        {q ? ` for “${q}”` : ""}.
      </p>

      {summaries.length > 0 ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((s) => (
            <ShipCard
              key={s.ship.id}
              ship={s.ship}
              cadetScore={s.cadetScore}
              reviewCount={s.reviewCount}
            />
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-slate-600">No vessel found{q ? ` for “${q}”` : ""}.</p>
          <Link
            href={`/ships/suggest${q ? `?name=${encodeURIComponent(q)}` : ""}`}
            className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Suggest / add this vessel
          </Link>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link href="/ships/suggest" className="text-sm text-accent hover:underline">
          Can’t find a ship? Suggest a vessel →
        </Link>
      </div>
    </div>
  );
}
