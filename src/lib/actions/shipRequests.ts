"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  addShip,
  getShipRequestById,
  setShipRequestStatus,
  updateShip,
} from "@/lib/data/repository";

function strOrNull(formData: FormData, key: string): string | null {
  return String(formData.get(key) ?? "").trim() || null;
}

export async function decideShipRequestAction(formData: FormData) {
  const admin = await getCurrentUser();
  if (!admin?.is_admin) redirect("/login");

  const requestId = String(formData.get("request_id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const adminNotes = String(formData.get("admin_notes") ?? "").trim();

  const request = await getShipRequestById(requestId);
  if (!request) redirect("/admin?tab=ships");

  if (decision === "rejected") {
    await setShipRequestStatus(requestId, "rejected", adminNotes);
    redirect("/admin?tab=ships");
  }
  if (decision !== "approved") redirect("/admin?tab=ships");

  // Admin can correct the vessel details before it enters the public catalog.
  const name = String(formData.get("name") ?? "").trim() || request!.vessel_name;
  const flag = strOrNull(formData, "flag");
  const isForeign = flag !== null && !/united states/i.test(flag);
  const fields = {
    name,
    imo_number: strOrNull(formData, "imo_number"),
    flag,
    ship_type: strOrNull(formData, "ship_type"),
    operator: strOrNull(formData, "operator"),
    data_source: isForeign ? "foreign_flag_admin_added" : "admin_added",
  };

  if (request!.ship_id) {
    await updateShip(request!.ship_id, fields);
  } else {
    await addShip(fields);
  }
  await setShipRequestStatus(requestId, "approved", adminNotes);
  redirect("/admin?tab=ships");
}
