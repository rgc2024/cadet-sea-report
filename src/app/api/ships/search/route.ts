import { NextResponse } from "next/server";
import { searchShips } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ ships: [] });

  const ships = await searchShips({ query: q, limit: 12 });
  return NextResponse.json({
    ships: ships.map((s) => ({
      id: s.id,
      name: s.name,
      imo_number: s.imo_number,
      ship_type: s.ship_type,
      operator: s.operator,
      flag: s.flag,
      year_built: s.year_built,
      jones_act_eligible: s.jones_act_eligible,
      msc_charter: s.msc_charter,
      msp: s.msp,
    })),
  });
}
