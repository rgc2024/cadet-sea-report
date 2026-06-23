// Abstraction for vessel data lookup.
//
// Version 1 uses a mock provider backed by local data. A real vessel-data API
// (e.g. a licensed maritime data vendor) can be plugged in later by writing a
// new class that implements `VesselLookupProvider` and returning it from
// `getVesselProvider()` in ./index.ts. We never scrape or violate any ToS.

export interface VesselRecord {
  imo_number: string;
  name: string;
  mmsi?: string | null;
  flag?: string | null;
  ship_type?: string | null;
  year_built?: number | null;
  gross_tonnage?: number | null;
  deadweight?: number | null;
  length?: number | null;
  beam?: number | null;
  owner_manager?: string | null;
  operator?: string | null;
  class_society?: string | null;
  call_sign?: string | null;
  status?: string | null;
  data_source: string;
}

export interface VesselLookupProvider {
  readonly name: string;
  /** Look up a single vessel by its IMO number. */
  lookupByImo(imo: string): Promise<VesselRecord | null>;
  /** Free-text search by name or IMO. */
  search(query: string): Promise<VesselRecord[]>;
}
