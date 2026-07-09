import Link from "next/link";
import type { Ship } from "@/lib/types";
import { ScoreBadge } from "./ScoreBadge";
import { ShipBadges } from "./ShipBadges";
import { shipHref } from "@/lib/format";

export function ShipCard({
  ship,
  cadetScore,
  reviewCount,
}: {
  ship: Ship;
  cadetScore: number | null;
  reviewCount: number;
}) {
  return (
    <Link
      href={shipHref(ship)}
      className="block rounded-lg border border-[var(--border)] bg-white p-4 shadow-sm transition hover:border-accent hover:shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-navy">{ship.name}</h3>
          <p className="text-xs text-slate-500">
            {ship.imo_number ? `IMO ${ship.imo_number}` : "IMO unknown"}
          </p>
        </div>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
          {ship.ship_type ?? "Unknown type"}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">
        <div>
          <dt className="text-slate-400">Flag</dt>
          <dd>{ship.flag ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Operator</dt>
          <dd className="truncate">{ship.operator ?? "—"}</dd>
        </div>
      </dl>
      <div className="mt-2">
        <ShipBadges ship={ship} compact />
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3">
        <ScoreBadge score={cadetScore} label="Cadet Shipping Score" size="sm" />
        <span className="text-xs text-slate-500">
          {reviewCount} review{reviewCount === 1 ? "" : "s"}
        </span>
      </div>
    </Link>
  );
}
