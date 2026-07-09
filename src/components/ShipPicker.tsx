"use client";

import { useEffect, useRef, useState } from "react";

export interface PickerShip {
  id: string;
  name: string;
  imo_number: string | null;
  ship_type: string | null;
  operator: string | null;
  flag: string | null;
  year_built: number | null;
  jones_act_eligible: boolean | null;
  msc_charter: boolean | null;
  msp: boolean | null;
}

const inputClass =
  "mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

function MiniBadges({ ship }: { ship: PickerShip }) {
  const badges: string[] = [];
  if (ship.jones_act_eligible) badges.push("Jones Act");
  if (ship.msc_charter) badges.push("MSC");
  if (ship.msp) badges.push("MSP");
  if (badges.length === 0) return null;
  return (
    <span className="flex gap-1">
      {badges.map((b) => (
        <span
          key={b}
          className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-blue-900"
        >
          {b}
        </span>
      ))}
    </span>
  );
}

export function ShipPicker({
  initialShip,
  allowMissing = true,
  required = true,
}: {
  initialShip?: PickerShip | null;
  allowMissing?: boolean;
  required?: boolean;
}) {
  const [selected, setSelected] = useState<PickerShip | null>(initialShip ?? null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PickerShip[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [missingMode, setMissingMode] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || selected || missingMode) return;
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/ships/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { ships: PickerShip[] };
        setResults(data.ships);
        setOpen(true);
      } catch {
        /* aborted or offline */
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => {
      controller.abort();
      clearTimeout(t);
    };
  }, [query, selected, missingMode]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (missingMode) {
    return (
      <div className="space-y-3 rounded-md border border-amber-200 bg-amber-50/50 p-4">
        <input type="hidden" name="missing_ship" value="1" />
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-amber-900">
            Tell us about your ship. It will be reviewed by an admin before appearing in the
            catalog — your review is saved right away and published once both are approved.
          </p>
          <button
            type="button"
            onClick={() => setMissingMode(false)}
            className="shrink-0 text-xs text-accent underline"
          >
            Back to search
          </button>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-navy">Ship name *</span>
          <input name="missing_name" required className={inputClass} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-navy">IMO number (if known)</span>
            <input name="missing_imo" placeholder="7 digits" className={inputClass} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Flag country</span>
            <input
              name="missing_flag"
              placeholder="e.g. United States, Marshall Islands"
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Operator / company</span>
            <input name="missing_operator" className={inputClass} />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-navy">Ship type</span>
            <input name="missing_ship_type" placeholder="e.g. Tanker, Containership" className={inputClass} />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-navy">Anything else that helps us identify it</span>
          <input name="missing_notes" className={inputClass} />
        </label>
      </div>
    );
  }

  if (selected) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50/60 px-3 py-2">
        <input type="hidden" name="ship_id" value={selected.id} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-navy">{selected.name}</p>
          <p className="truncate text-xs text-slate-500">
            {selected.imo_number ? `IMO ${selected.imo_number}` : "IMO unknown"}
            {selected.ship_type ? ` · ${selected.ship_type}` : ""}
            {selected.operator ? ` · ${selected.operator}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setQuery("");
          }}
          className="shrink-0 text-xs text-accent underline"
        >
          Change ship
        </button>
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      <input
        type="text"
        value={query}
        required={required}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        placeholder="Search by ship name, IMO number, operator, or type…"
        aria-label="Search the vessel catalog"
        className={inputClass}
        autoComplete="off"
      />
      {open && (
        <div className="absolute z-20 mt-1 max-h-80 w-full overflow-auto rounded-md border border-[var(--border)] bg-white shadow-lg">
          {results.map((ship) => (
            <button
              key={ship.id}
              type="button"
              onClick={() => {
                setSelected(ship);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 border-b border-[var(--border)] px-3 py-2 text-left last:border-0 hover:bg-slate-50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-navy">{ship.name}</span>
                <span className="block truncate text-xs text-slate-500">
                  {ship.imo_number ? `IMO ${ship.imo_number}` : "IMO unknown"}
                  {ship.ship_type ? ` · ${ship.ship_type}` : ""}
                  {ship.operator ? ` · ${ship.operator}` : ""}
                </span>
              </span>
              <MiniBadges ship={ship} />
            </button>
          ))}
          {results.length === 0 && !searching && (
            <p className="px-3 py-2 text-sm text-slate-500">No matching vessels.</p>
          )}
        </div>
      )}
      <p className="mt-1 text-xs text-slate-500">
        {searching ? "Searching…" : "Type at least 2 characters to search the vessel catalog."}
        {allowMissing && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => setMissingMode(true)}
              className="text-accent underline"
            >
              Can&apos;t find your ship?
            </button>
          </>
        )}
      </p>
    </div>
  );
}
