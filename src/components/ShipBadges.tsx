import type { Ship } from "@/lib/types";

const BADGES: {
  key: keyof Ship;
  label: string;
  title: string;
  className: string;
}[] = [
  {
    key: "jones_act_eligible",
    label: "Jones Act",
    title: "Jones Act eligible — qualifies for U.S. domestic (cabotage) trade",
    className: "bg-blue-100 text-blue-900",
  },
  {
    key: "msc_charter",
    label: "MSC Charter",
    title: "Under charter to the Military Sealift Command",
    className: "bg-indigo-100 text-indigo-900",
  },
  {
    key: "msp",
    label: "MSP",
    title: "Maritime Security Program participant",
    className: "bg-emerald-100 text-emerald-900",
  },
  {
    key: "tsp",
    label: "TSP",
    title: "Tanker Security Program participant",
    className: "bg-teal-100 text-teal-900",
  },
  {
    key: "visa",
    label: "VISA",
    title: "Voluntary Intermodal Sealift Agreement participant",
    className: "bg-purple-100 text-purple-900",
  },
  {
    key: "vta",
    label: "VTA",
    title: "Voluntary Tanker Agreement participant",
    className: "bg-fuchsia-100 text-fuchsia-900",
  },
  {
    key: "militarily_useful",
    label: "Militarily Useful",
    title: "Classified as militarily useful by MARAD",
    className: "bg-slate-200 text-slate-800",
  },
];

export function ShipBadges({ ship, compact = false }: { ship: Ship; compact?: boolean }) {
  const active = BADGES.filter((b) => ship[b.key] === true);
  const shown = compact ? active.slice(0, 4) : active;
  if (shown.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {shown.map((b) => (
        <span
          key={b.label}
          title={b.title}
          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${b.className}`}
        >
          {b.label}
        </span>
      ))}
      {compact && active.length > shown.length && (
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
          +{active.length - shown.length}
        </span>
      )}
    </div>
  );
}
