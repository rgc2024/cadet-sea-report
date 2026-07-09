"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { addShip, addShipRequest, getShipByImo } from "@/lib/data/repository";
import { shipHref } from "@/lib/format";

export async function requestShipAction(formData: FormData) {
  const user = await getCurrentUser();

  const name = String(formData.get("name") ?? "").trim();
  const imo = String(formData.get("imo_number") ?? "").trim();
  const flag = String(formData.get("flag") ?? "").trim();
  const shipType = String(formData.get("ship_type") ?? "").trim();
  const operator = String(formData.get("operator") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!name) {
    redirect("/ships/suggest?error=missing");
  }

  const existing = imo ? await getShipByImo(imo) : null;
  if (existing && existing.data_source !== "cadet_requested_pending") {
    redirect(shipHref(existing));
  }

  const ship =
    existing ??
    (await addShip({
      name,
      imo_number: imo || null,
      flag: flag || null,
      ship_type: shipType || null,
      operator: operator || null,
      data_source: "cadet_requested_pending",
    }));

  await addShipRequest({
    user_id: user?.user_id ?? null,
    ship_id: ship.id,
    review_id: null,
    vessel_name: name,
    imo_number: imo || null,
    flag_country: flag || null,
    operator: operator || null,
    ship_type: shipType || null,
    year_sailed: null,
    cadet_school: null,
    notes,
  });

  redirect("/ships/suggest?submitted=1");
}
