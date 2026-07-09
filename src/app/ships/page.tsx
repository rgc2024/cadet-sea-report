import Link from "next/link";
import type { Metadata } from "next";
import { ShipCard } from "@/components/ShipCard";
import { ShipBadges } from "@/components/ShipBadges";
import {
  distinctFlags,
  distinctOperators,
  distinctShipTypes,
  getReviews,
  searchShips,
  type ShipSearchFilters,
  type ShipSort,
} from "@/lib/data/repository";
import { cadetShippingScore } from "@/lib/scoring";
import { formatNumber, shipHref } from "@/lib/format";
import type { Ship } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find your ship — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

const SORTS: { value: ShipSort; label: string }[] = [
  { value: "name", label: "Name (A–Z)" },
  { value: "newest", label: "Newest built" },
  { value: "oldest", label: "Oldest built" },
  { value: "gross_tonnage", label: "Largest (gross tons)" },
  { value: "deadweight", label: "Largest (deadweight)" },
  { value: "operator", label: "Operator (A–Z)" },
];

const PROGRAM_FILTERS: { key: string; label: string }[] = [
  { key: "jones_act", label: "Jones Act eligible" },
  { key: "msc", label: "MSC charter" },
  { key: "msp", label: "MSP" },
  { key: "tsp", label: "TSP" },
  { key: "visa", label: "VISA" },
  { key: "vta", label: "VTA" },
  { key: "mil", label: "Militarily useful" },
  { key: "us_flag", label: "U.S.-flag" },
  { key: "foreign_flag", label: "Foreign-flag" },
];

const DISCOVER_CARDS: { title: string; body: string; href: string }[] = [
  {
    title: "U.S.-flag fleet",
    body: "The full oceangoing U.S.-flag fleet, preloaded from the official MARAD fleet report.",
    href: "/ships?us_flag=1",
  },
  {
    title: "Jones Act ships",
    body: "Vessels eligible for U.S. domestic (cabotage) trade — common cadet billets.",
    href: "/ships?jones_act=1",
  },
  {
    title: "MSC-chartered",
    body: "Ships under charter to the Military Sealift Command.",
    href: "/ships?msc=1",
  },
  {
    title: "MSP fleet",
    body: "Maritime Security Program participants, militarily useful and commercially operated.",
    href: "/ships?msp=1",
  },
  {
    title: "Tankers",
    body: "Product, crude, and chemical tankers — including TSP program ships.",
    href: "/ships?ship_type=Tanker",
  },
  {
    title: "Containerships",
    body: "Container vessels on liner routes worldwide.",
    href: "/ships?ship_type=Containership",
  },
  {
    title: "Newest ships",
    body: "The most recently built vessels in the catalog.",
    href: "/ships?sort=newest",
  },
  {
    title: "Largest ships",
    body: "Sorted by gross tonnage — the biggest ships in the fleet.",
    href: "/ships?sort=gross_tonnage",
  },
];

function shipRow(ship: Ship, cadetScore: number | null, reviewCount: number) {
  return (
    <tr key={ship.id} className="border-b border-[var(--border)] last:border-0 hover:bg-slate-50">
      <td className="px-3 py-2">
        <Link href={shipHref(ship)} className="font-medium text-navy hover:text-accent">
          {ship.name}
        </Link>
        <div className="mt-0.5">
          <ShipBadges ship={ship} compact />
        </div>
      </td>
      <td className="px-3 py-2 text-slate-600">{ship.imo_number ?? "—"}</td>
      <td className="px-3 py-2 text-slate-600">{ship.ship_type ?? "—"}</td>
      <td className="px-3 py-2 text-slate-600">{ship.operator ?? "—"}</td>
      <td className="px-3 py-2 text-slate-600">{ship.year_built ?? "—"}</td>
      <td className="px-3 py-2 text-right text-slate-600">{formatNumber(ship.gross_tonnage)}</td>
      <td className="px-3 py-2 text-right text-slate-600">{formatNumber(ship.deadweight)}</td>
      <td className="px-3 py-2 text-right text-slate-600">
        {cadetScore !== null ? cadetScore.toFixed(1) : "—"}
        {reviewCount > 0 ? ` (${reviewCount})` : ""}
      </td>
    </tr>
  );
}

export default async function ShipsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q) ?? "";
  const flag = first(params.flag) ?? "";
  const shipType = first(params.ship_type) ?? "";
  const operator = first(params.operator) ?? "";
  const sortParam = first(params.sort) ?? "name";
  const sort = (SORTS.some((s) => s.value === sortParam) ? sortParam : "name") as ShipSort;
  const view = first(params.view) === "table" ? "table" : "cards";
  const yearMin = Number(first(params.year_min)) || undefined;
  const yearMax = Number(first(params.year_max)) || undefined;
  const active = (key: string) => first(params[key]) === "1";

  const filters: ShipSearchFilters = {
    query: q || undefined,
    flag: flag || undefined,
    shipType: shipType || undefined,
    operator: operator || undefined,
    jonesAct: active("jones_act"),
    mscCharter: active("msc"),
    msp: active("msp"),
    tsp: active("tsp"),
    visa: active("visa"),
    vta: active("vta"),
    militarilyUseful: active("mil"),
    usFlag: active("us_flag"),
    foreignFlag: active("foreign_flag"),
    yearMin,
    yearMax,
    sort,
  };

  const [results, flags, shipTypes, operators, allReviews] = await Promise.all([
    searchShips(filters),
    distinctFlags(),
    distinctShipTypes(),
    distinctOperators(),
    getReviews(),
  ]);

  const reviewsByShip = new Map<string, typeof allReviews>();
  for (const r of allReviews) {
    const list = reviewsByShip.get(r.ship_id) ?? [];
    list.push(r);
    reviewsByShip.set(r.ship_id, list);
  }
  const summaries = results.map((ship) => {
    const reviews = reviewsByShip.get(ship.id) ?? [];
    return {
      ship,
      cadetScore: cadetShippingScore(reviews),
      reviewCount: reviews.filter((r) => r.moderation_status === "approved").length,
    };
  });

  const hasSearch =
    !!q ||
    !!flag ||
    !!shipType ||
    !!operator ||
    !!yearMin ||
    !!yearMax ||
    PROGRAM_FILTERS.some((f) => active(f.key)) ||
    sortParam !== "name" ||
    first(params.view) !== undefined;

  const tableParams = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const val = first(v);
    if (val && k !== "view") tableParams.set(k, val);
  }
  const cardsHref = `/ships?${tableParams.toString()}`;
  tableParams.set("view", "table");
  const tableHref = `/ships?${tableParams.toString()}`;

  const selectClass =
    "mt-1 w-full rounded-md border border-[var(--border)] bg-white px-2 py-1.5 text-sm";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Find your ship</h1>
      <p className="mt-1 text-sm text-slate-600">
        Search the vessel catalog — every oceangoing U.S.-flag ship from the official MARAD fleet
        report, plus admin-verified additions. Can&apos;t find yours?{" "}
        <Link href="/ships/suggest" className="text-accent underline">
          Request a vessel
        </Link>
        .
      </p>

      <form action="/ships" method="get" className="mt-4 space-y-3">
        <div className="flex w-full gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Search by ship name, IMO number, operator, or ship type…"
            aria-label="Search the vessel catalog"
            className="w-full rounded-md border border-[var(--border)] bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
          />
          <button
            type="submit"
            className="shrink-0 rounded-md bg-navy px-4 py-3 font-medium text-white hover:bg-navy-700"
          >
            Search
          </button>
        </div>

        <div className="grid gap-3 rounded-lg border border-[var(--border)] bg-white p-4 sm:grid-cols-3 lg:grid-cols-6">
          <label className="text-sm">
            <span className="block text-xs text-slate-500">Flag</span>
            <select name="flag" defaultValue={flag} className={selectClass}>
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
            <select name="ship_type" defaultValue={shipType} className={selectClass}>
              <option value="">All</option>
              {shipTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-xs text-slate-500">Operator</span>
            <select name="operator" defaultValue={operator} className={selectClass}>
              <option value="">All</option>
              {operators.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="block text-xs text-slate-500">Built from</span>
            <input
              name="year_min"
              type="number"
              defaultValue={yearMin ?? ""}
              placeholder="e.g. 2000"
              className={selectClass}
            />
          </label>
          <label className="text-sm">
            <span className="block text-xs text-slate-500">Built to</span>
            <input
              name="year_max"
              type="number"
              defaultValue={yearMax ?? ""}
              placeholder="e.g. 2026"
              className={selectClass}
            />
          </label>
          <label className="text-sm">
            <span className="block text-xs text-slate-500">Sort by</span>
            <select name="sort" defaultValue={sort} className={selectClass}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <div className="sm:col-span-3 lg:col-span-6">
            <span className="block text-xs text-slate-500">Programs &amp; status</span>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {PROGRAM_FILTERS.map((f) => (
                <label key={f.key} className="flex items-center gap-1.5 text-sm text-slate-700">
                  <input type="checkbox" name={f.key} value="1" defaultChecked={active(f.key)} />
                  {f.label}
                </label>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 sm:col-span-3 lg:col-span-6">
            <button
              type="submit"
              className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
            >
              Apply filters
            </button>
            <Link href="/ships" className="text-sm text-slate-500 hover:text-accent">
              Reset
            </Link>
          </div>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {summaries.length} vessel{summaries.length === 1 ? "" : "s"} found
          {q ? ` for “${q}”` : ""}.
        </p>
        <div className="flex rounded-md border border-[var(--border)] text-sm">
          <Link
            href={cardsHref}
            className={`rounded-l-md px-3 py-1.5 ${view === "cards" ? "bg-navy text-white" : "text-slate-600 hover:bg-slate-50"}`}
          >
            Cards
          </Link>
          <Link
            href={tableHref}
            className={`rounded-r-md px-3 py-1.5 ${view === "table" ? "bg-navy text-white" : "text-slate-600 hover:bg-slate-50"}`}
          >
            Table
          </Link>
        </div>
      </div>

      {summaries.length > 0 ? (
        view === "table" ? (
          <div className="mt-3 overflow-x-auto rounded-lg border border-[var(--border)] bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Vessel</th>
                  <th className="px-3 py-2">IMO</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Operator</th>
                  <th className="px-3 py-2">Built</th>
                  <th className="px-3 py-2 text-right">Gross tons</th>
                  <th className="px-3 py-2 text-right">Deadweight</th>
                  <th className="px-3 py-2 text-right">Cadet score</th>
                </tr>
              </thead>
              <tbody>{summaries.map((s) => shipRow(s.ship, s.cadetScore, s.reviewCount))}</tbody>
            </table>
          </div>
        ) : (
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
        )
      ) : (
        <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center">
          <p className="text-slate-600">No vessel found{q ? ` for “${q}”` : ""}.</p>
          <Link
            href={`/ships/suggest${q ? `?name=${encodeURIComponent(q)}` : ""}`}
            className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Request this vessel
          </Link>
        </div>
      )}

      {!hasSearch && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-navy">Discover the fleet</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DISCOVER_CARDS.map((c) => (
              <Link
                key={c.title}
                href={c.href}
                className="rounded-lg border border-[var(--border)] bg-white p-4 shadow-sm transition hover:border-accent hover:shadow"
              >
                <h3 className="font-semibold text-navy">{c.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{c.body}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 text-center">
        <Link href="/ships/suggest" className="text-sm text-accent hover:underline">
          Can&apos;t find a ship? Request a vessel →
        </Link>
      </div>
    </div>
  );
}
