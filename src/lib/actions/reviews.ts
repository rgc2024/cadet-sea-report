"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  addReview,
  addShip,
  addShipRequest,
  getShipById,
  type NewReview,
} from "@/lib/data/repository";
import { moderateReviewText } from "@/lib/moderation";
import { buildPublicRoleLabel } from "@/lib/format";
import type {
  Department,
  Recommendation,
  ReviewerType,
  Season,
} from "@/lib/types";

function num(formData: FormData, key: string, fallback = 0): number {
  const raw = formData.get(key);
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function rating(formData: FormData, key: string): number {
  const n = num(formData, key, 5);
  return Math.min(10, Math.max(1, Math.round(n)));
}

function bool(formData: FormData, key: string): boolean {
  return formData.get(key) === "yes" || formData.get(key) === "on" || formData.get(key) === "true";
}

export async function submitReviewAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/review/new");
  if (user!.verified_status === "unverified" || user!.verified_status === "rejected") {
    redirect("/verify?reason=required");
  }

  const shipId = String(formData.get("ship_id") ?? "").trim();
  const missingShip = formData.get("missing_ship") === "1";

  let ship = shipId ? await getShipById(shipId) : null;
  let missingRequest: {
    vessel_name: string;
    imo_number: string | null;
    flag_country: string | null;
    operator: string | null;
    ship_type: string | null;
    notes: string;
  } | null = null;

  if (!ship && missingShip) {
    const vesselName = String(formData.get("missing_name") ?? "").trim();
    if (!vesselName) redirect("/review/new?error=ship");
    missingRequest = {
      vessel_name: vesselName,
      imo_number: String(formData.get("missing_imo") ?? "").trim() || null,
      flag_country: String(formData.get("missing_flag") ?? "").trim() || null,
      operator: String(formData.get("missing_operator") ?? "").trim() || null,
      ship_type: String(formData.get("missing_ship_type") ?? "").trim() || null,
      notes: String(formData.get("missing_notes") ?? "").trim(),
    };
    // Hidden pending ship record: excluded from the public catalog until an
    // admin approves the ship request.
    ship = await addShip({
      name: missingRequest.vessel_name,
      imo_number: missingRequest.imo_number,
      flag: missingRequest.flag_country,
      ship_type: missingRequest.ship_type,
      operator: missingRequest.operator,
      data_source: "cadet_requested_pending",
    });
  }

  if (!ship) redirect("/review/new?error=ship");

  const role = String(formData.get("role") ?? "cadet") as ReviewerType;
  const department = String(formData.get("department") ?? "other") as Department;
  const season = String(formData.get("sailing_season") ?? "summer") as Season;
  const year = num(formData, "sailing_year", new Date().getFullYear());
  const text = String(formData.get("review_text") ?? "").trim();

  const moderation = moderateReviewText(text);

  const review: NewReview = {
    ship_id: ship.id,
    company_id: ship.company_id,
    user_id: user!.user_id,
    reviewer_type: role,
    public_role_label: buildPublicRoleLabel(role, department, season, year),
    department,
    role,
    sailing_season: season,
    sailing_year: year,
    daily_pay_rate: formData.get("daily_pay_rate") ? num(formData, "daily_pay_rate") : null,
    currency: String(formData.get("currency") ?? "USD").trim() || "USD",
    overtime_available: bool(formData, "overtime_available"),
    ammo_pay: bool(formData, "ammo_pay"),
    restriction_port_pay: bool(formData, "restriction_port_pay"),
    hazard_pay: bool(formData, "hazard_pay"),
    bonus_pay: bool(formData, "bonus_pay"),
    travel_reimbursed: bool(formData, "travel_reimbursed"),
    vaccine_or_medical_reimbursed: bool(formData, "vaccine_or_medical_reimbursed"),
    pay_explained_clearly: bool(formData, "pay_explained_clearly"),
    pay_matched_expectations: bool(formData, "pay_matched_expectations"),
    pay_accuracy_rating: rating(formData, "pay_accuracy_rating"),
    training_quality_rating: rating(formData, "training_quality_rating"),
    safety_culture_rating: rating(formData, "safety_culture_rating"),
    workload_fatigue_rating: rating(formData, "workload_fatigue_rating"),
    food_rating: rating(formData, "food_rating"),
    berthing_rating: rating(formData, "berthing_rating"),
    internet_rating: rating(formData, "internet_rating"),
    port_time_rating: rating(formData, "port_time_rating"),
    professionalism_rating: rating(formData, "professionalism_rating"),
    overall_rating: rating(formData, "overall_rating"),
    would_recommend: String(formData.get("would_recommend") ?? "maybe") as Recommendation,
    review_text: text,
    moderation_status: moderation.flagged ? "needs_review" : "pending",
    auto_flagged: moderation.flagged,
    flag_reasons: moderation.reasons,
    admin_notes: "",
  };

  const saved = await addReview(review);

  if (missingRequest) {
    await addShipRequest({
      user_id: user!.user_id,
      ship_id: ship.id,
      review_id: saved.id,
      vessel_name: missingRequest.vessel_name,
      imo_number: missingRequest.imo_number,
      flag_country: missingRequest.flag_country,
      operator: missingRequest.operator,
      ship_type: missingRequest.ship_type,
      year_sailed: year,
      cadet_school: null,
      notes: missingRequest.notes,
    });
    redirect("/review/submitted?ship_request=1");
  }

  redirect("/review/submitted");
}
