"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  addReview,
  addSuggestedShip,
  getShipByImo,
  newReviewId,
} from "@/lib/data/repository";
import { moderateReviewText } from "@/lib/moderation";
import { buildPublicRoleLabel } from "@/lib/format";
import type {
  Department,
  Recommendation,
  Review,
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

  const shipName = String(formData.get("ship_name") ?? "").trim();
  const imo = String(formData.get("imo_number") ?? "").trim();
  const operator = String(formData.get("operator") ?? "").trim();

  if (!shipName || !imo) {
    redirect("/review/new?error=ship");
  }

  let ship = await getShipByImo(imo);
  if (!ship) {
    ship = await addSuggestedShip({
      name: shipName,
      imo_number: imo,
      operator: operator || null,
    });
  }

  const role = String(formData.get("role") ?? "cadet") as ReviewerType;
  const department = String(formData.get("department") ?? "other") as Department;
  const season = String(formData.get("sailing_season") ?? "summer") as Season;
  const year = num(formData, "sailing_year", new Date().getFullYear());
  const text = String(formData.get("review_text") ?? "").trim();

  const moderation = moderateReviewText(text);

  const review: Review = {
    id: newReviewId(),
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
    created_at: new Date().toISOString(),
  };

  await addReview(review);
  redirect("/review/submitted");
}
