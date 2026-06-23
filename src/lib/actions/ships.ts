"use server";

import { redirect } from "next/navigation";
import { addSuggestedShip, getShipByImo } from "@/lib/data/repository";

export async function suggestShipAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const imo = String(formData.get("imo_number") ?? "").trim();
  const flag = String(formData.get("flag") ?? "").trim();
  const shipType = String(formData.get("ship_type") ?? "").trim();
  const operator = String(formData.get("operator") ?? "").trim();

  if (!name || !imo) {
    redirect("/ships/suggest?error=missing");
  }

  const existing = await getShipByImo(imo);
  if (existing) {
    redirect(`/ships/${existing.imo_number}`);
  }

  const ship = await addSuggestedShip({
    name,
    imo_number: imo,
    flag: flag || null,
    ship_type: shipType || null,
    operator: operator || null,
  });

  redirect(`/ships/${ship.imo_number}`);
}
