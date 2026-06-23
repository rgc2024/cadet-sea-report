import { MockVesselProvider } from "./mockProvider";
import type { VesselLookupProvider } from "./provider";

export type { VesselLookupProvider, VesselRecord } from "./provider";

// Returns the active vessel lookup provider.
//
// To add a real vessel-data API later:
//   1. Create a class implementing `VesselLookupProvider` (e.g. ApiVesselProvider)
//      that calls the licensed API using an env var like VESSEL_API_KEY.
//   2. Switch on an env var here, e.g.:
//        if (process.env.VESSEL_PROVIDER === "api") return new ApiVesselProvider();
//   3. Never scrape or violate a provider's terms of service.
export function getVesselProvider(): VesselLookupProvider {
  return new MockVesselProvider();
}
