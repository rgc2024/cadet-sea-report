import type {
  Company,
  CompanyClaim,
  MonetizationSlot,
  Profile,
  Review,
  Ship,
  VerificationRequest,
} from "../types";
import {
  mockCompanies,
  mockMonetizationSlots,
  mockProfiles,
  mockReviews,
  mockShips,
  mockVerificationRequests,
} from "./mock";

// In-memory data store seeded from mock data. This is the MVP persistence layer:
// it keeps newly submitted reviews/verification requests for the lifetime of the
// running server process. Restarting the dev server resets to the mock seed.
//
// A `globalThis` guard keeps the same store across Next.js hot reloads in dev.

interface DataStore {
  ships: Ship[];
  companies: Company[];
  reviews: Review[];
  profiles: Profile[];
  verificationRequests: VerificationRequest[];
  monetizationSlots: MonetizationSlot[];
  companyClaims: CompanyClaim[];
}

function seed(): DataStore {
  return {
    ships: structuredClone(mockShips),
    companies: structuredClone(mockCompanies),
    reviews: structuredClone(mockReviews),
    profiles: structuredClone(mockProfiles),
    verificationRequests: structuredClone(mockVerificationRequests),
    monetizationSlots: structuredClone(mockMonetizationSlots),
    companyClaims: [],
  };
}

const globalForStore = globalThis as unknown as { __cadetStore?: DataStore };

export const store: DataStore = globalForStore.__cadetStore ?? seed();

if (process.env.NODE_ENV !== "production") {
  globalForStore.__cadetStore = store;
}
