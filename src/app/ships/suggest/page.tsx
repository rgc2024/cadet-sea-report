import type { Metadata } from "next";
import { suggestShipAction } from "@/lib/actions/ships";

export const metadata: Metadata = {
  title: "Suggest a vessel — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SuggestShipPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const prefillName = typeof params.name === "string" ? params.name : "";
  const hasError = params.error === "missing";

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Suggest a vessel</h1>
      <p className="mt-2 text-sm text-slate-600">
        Can’t find a ship in our database? Add the basics here. In a future version, full vessel
        details will be populated automatically from a maritime data provider.
      </p>

      {hasError && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Ship name and IMO number are required.
        </p>
      )}

      <form action={suggestShipAction} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-navy">Ship name *</label>
          <input
            name="name"
            defaultValue={prefillName}
            required
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-navy">IMO number *</label>
          <input
            name="imo_number"
            required
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-navy">Flag</label>
          <input
            name="flag"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-navy">Ship type</label>
          <input
            name="ship_type"
            placeholder="e.g. Container Ship, Tanker, Training Ship"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-navy">Company / operator</label>
          <input
            name="operator"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Add vessel
        </button>
      </form>
    </div>
  );
}
