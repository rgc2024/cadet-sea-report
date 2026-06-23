import type {
  Company,
  ModerationStatus,
  Review,
  Ship,
  VerificationRequest,
} from "../types";
import { store } from "./store";

// ---------------------------------------------------------------------------
// Repository: the single place the rest of the app reads/writes domain data.
// Today it is backed by the in-memory `store`. To move to Supabase later,
// reimplement these functions against the database without changing callers.
// ---------------------------------------------------------------------------

function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// --- Ships ---------------------------------------------------------------

export async function getShips(): Promise<Ship[]> {
  return store.ships;
}

export async function getShipByImo(imo: string): Promise<Ship | null> {
  return store.ships.find((s) => s.imo_number === imo) ?? null;
}

export async function getShipById(id: string): Promise<Ship | null> {
  return store.ships.find((s) => s.id === id) ?? null;
}

export interface ShipSearchFilters {
  query?: string;
  flag?: string;
  shipType?: string;
  company?: string;
}

export async function searchShips(filters: ShipSearchFilters): Promise<Ship[]> {
  const q = filters.query?.trim().toLowerCase();
  return store.ships.filter((s) => {
    if (q) {
      const haystack = `${s.name} ${s.imo_number} ${s.operator ?? ""} ${s.owner_manager ?? ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filters.flag && s.flag !== filters.flag) return false;
    if (filters.shipType && s.ship_type !== filters.shipType) return false;
    if (filters.company) {
      const company = store.companies.find((c) => c.id === filters.company);
      if (company && s.company_id !== company.id) return false;
    }
    return true;
  });
}

export async function addSuggestedShip(input: {
  name: string;
  imo_number: string;
  flag?: string | null;
  ship_type?: string | null;
  operator?: string | null;
}): Promise<Ship> {
  const ship: Ship = {
    id: genId("ship"),
    imo_number: input.imo_number,
    name: input.name,
    mmsi: null,
    call_sign: null,
    flag: input.flag ?? null,
    ship_type: input.ship_type ?? null,
    year_built: null,
    gross_tonnage: null,
    deadweight: null,
    length: null,
    beam: null,
    owner_manager: input.operator ?? null,
    operator: input.operator ?? null,
    class_society: null,
    company_id: null,
    data_source: "user_suggested",
    data_last_updated: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  store.ships.push(ship);
  return ship;
}

export async function distinctFlags(): Promise<string[]> {
  return [...new Set(store.ships.map((s) => s.flag).filter((f): f is string => !!f))].sort();
}

export async function distinctShipTypes(): Promise<string[]> {
  return [...new Set(store.ships.map((s) => s.ship_type).filter((t): t is string => !!t))].sort();
}

// --- Companies -----------------------------------------------------------

export async function getCompanies(): Promise<Company[]> {
  return store.companies;
}

export async function getCompanyById(id: string): Promise<Company | null> {
  return store.companies.find((c) => c.id === id) ?? null;
}

// --- Reviews -------------------------------------------------------------

export async function getReviews(): Promise<Review[]> {
  return store.reviews;
}

export async function getApprovedReviews(): Promise<Review[]> {
  return store.reviews.filter((r) => r.moderation_status === "approved");
}

export async function getReviewsForShip(shipId: string): Promise<Review[]> {
  return store.reviews.filter((r) => r.ship_id === shipId);
}

export async function getReviewsForCompany(companyId: string): Promise<Review[]> {
  return store.reviews.filter((r) => r.company_id === companyId);
}

export async function getRecentApprovedReviews(limit: number): Promise<Review[]> {
  return store.reviews
    .filter((r) => r.moderation_status === "approved")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}

export async function getReviewsByStatus(status: ModerationStatus): Promise<Review[]> {
  return store.reviews.filter((r) => r.moderation_status === status);
}

export async function addReview(review: Review): Promise<Review> {
  store.reviews.push(review);
  return review;
}

export async function setReviewModeration(
  id: string,
  status: ModerationStatus,
  adminNotes?: string,
  newText?: string,
): Promise<Review | null> {
  const r = store.reviews.find((rev) => rev.id === id);
  if (!r) return null;
  r.moderation_status = status;
  if (adminNotes !== undefined) r.admin_notes = adminNotes;
  if (newText !== undefined) r.review_text = newText;
  return r;
}

export function newReviewId(): string {
  return genId("rev");
}

// --- Verification --------------------------------------------------------

export async function getVerificationRequests(): Promise<VerificationRequest[]> {
  return store.verificationRequests;
}

export async function addVerificationRequest(req: VerificationRequest): Promise<VerificationRequest> {
  store.verificationRequests.push(req);
  return req;
}

export async function setVerificationStatus(
  id: string,
  status: VerificationRequest["admin_status"],
  adminNotes?: string,
): Promise<VerificationRequest | null> {
  const req = store.verificationRequests.find((v) => v.id === id);
  if (!req) return null;
  req.admin_status = status;
  if (adminNotes !== undefined) req.admin_notes = adminNotes;
  // Reflect the decision on the user's profile if present.
  const profile = store.profiles.find((p) => p.user_id === req.user_id);
  if (profile) profile.verified_status = status;
  return req;
}

export function newVerificationId(): string {
  return genId("ver");
}

// --- Monetization --------------------------------------------------------

export async function getMonetizationSlots() {
  return store.monetizationSlots;
}
