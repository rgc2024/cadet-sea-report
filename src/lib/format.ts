import {
  DEPARTMENT_LABELS,
  REVIEWER_TYPE_LABELS,
  SEASON_LABELS,
  type Department,
  type ReviewerType,
  type Season,
} from "./types";

// Build the anonymous public role label, e.g. "Engine Cadet, Summer 2026".
export function buildPublicRoleLabel(
  role: ReviewerType,
  department: Department,
  season: Season,
  year: number,
): string {
  const dept = department === "other" ? "" : `${DEPARTMENT_LABELS[department]} `;
  const roleLabel = REVIEWER_TYPE_LABELS[role];
  return `${dept}${roleLabel}, ${SEASON_LABELS[season]} ${year}`;
}

// Ship profile URL: prefer the IMO number, fall back to the internal id for
// ships without a known IMO (e.g. cadet-requested vessels).
export function shipHref(ship: { imo_number: string | null; id: string }): string {
  return `/ships/${ship.imo_number ?? ship.id}`;
}

export function formatNumber(value: number | null, suffix = ""): string {
  if (value === null || value === undefined) return "—";
  return `${value.toLocaleString("en-US")}${suffix}`;
}

export function formatScore(value: number | null): string {
  if (value === null) return "—";
  return value.toFixed(1);
}

export function formatCurrency(amount: number | null, currency: string): string {
  if (amount === null) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}
