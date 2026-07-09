import { mockShips } from "../data/mock";
import type { VesselLookupProvider, VesselRecord } from "./provider";

function toRecord(ship: (typeof mockShips)[number]): VesselRecord {
  return {
    imo_number: ship.imo_number ?? "",
    name: ship.name,
    mmsi: ship.mmsi,
    flag: ship.flag,
    ship_type: ship.ship_type,
    year_built: ship.year_built,
    gross_tonnage: ship.gross_tonnage,
    deadweight: ship.deadweight,
    length: ship.length,
    beam: ship.beam,
    owner_manager: ship.owner_manager,
    operator: ship.operator,
    class_society: ship.class_society,
    call_sign: ship.call_sign,
    status: "Active (mock)",
    data_source: "mock",
  };
}

// Mock provider backed by local data. Replace with a real API-backed provider
// later by implementing the same interface.
export class MockVesselProvider implements VesselLookupProvider {
  readonly name = "mock";

  async lookupByImo(imo: string): Promise<VesselRecord | null> {
    const ship = mockShips.find((s) => s.imo_number === imo);
    return ship ? toRecord(ship) : null;
  }

  async search(query: string): Promise<VesselRecord[]> {
    const q = query.trim().toLowerCase();
    if (!q) return mockShips.map(toRecord);
    return mockShips
      .filter((s) => `${s.name} ${s.imo_number}`.toLowerCase().includes(q))
      .map(toRecord);
  }
}
