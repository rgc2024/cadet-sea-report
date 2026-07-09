import type { Metadata } from "next";
import { requestShipAction } from "@/lib/actions/ships";

export const metadata: Metadata = {
  title: "Request a vessel — Cadet Sea Report",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function SuggestShipPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const prefillName = typeof params.name === "string" ? params.name : "";
  const hasError = params.error === "missing";
  const submitted = params.submitted === "1";

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold text-navy">Request a vessel</h1>
      <p className="mt-2 text-sm text-slate-600">
        Can’t find a ship in our catalog? Our U.S.-flag catalog is preloaded from the official
        MARAD fleet report, but foreign-flag vessels and new ships may be missing. Submit the
        details here and an admin will verify and add the vessel.
      </p>

      {submitted && (
        <p className="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Request submitted. An admin will review it and add the vessel to the catalog once
          verified.
        </p>
      )}
      {hasError && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Ship name is required.
        </p>
      )}

      <form action={requestShipAction} className="mt-6 space-y-4">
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
          <label className="block text-sm font-medium text-navy">IMO number (if known)</label>
          <input
            name="imo_number"
            placeholder="7 digits"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-navy">Flag country</label>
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
        <div>
          <label className="block text-sm font-medium text-navy">
            Notes (anything that helps us identify the ship)
          </label>
          <input
            name="notes"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-700"
        >
          Submit request
        </button>
      </form>
    </div>
  );
}
