import type { Review, ReviewerType } from "./types";

// Scores are computed on a 0-10 scale from approved reviews only.

const CADET_TYPES: ReviewerType[] = ["cadet", "midshipman", "apprentice"];

export interface ScoreBadge {
  label: string;
  className: string;
}

export function badgeForScore(score: number | null): ScoreBadge {
  if (score === null) {
    return { label: "No reviews yet", className: "badge-neutral" };
  }
  if (score >= 9.0) return { label: "Excellent", className: "badge-excellent" };
  if (score >= 7.5) return { label: "Good", className: "badge-good" };
  if (score >= 6.0) return { label: "Mixed reviews", className: "badge-mixed" };
  if (score >= 4.0) return { label: "Use caution", className: "badge-caution" };
  return { label: "Poor experience", className: "badge-poor" };
}

function livingConditions(r: Review): number {
  return (r.food_rating + r.berthing_rating) / 2;
}

function avg(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function round1(value: number | null): number | null {
  if (value === null) return null;
  return Math.round(value * 10) / 10;
}

// Cadet Shipping Score: cadet/midshipman/apprentice reviews only.
export function cadetShippingScore(reviews: Review[]): number | null {
  const eligible = reviews.filter(
    (r) => r.moderation_status === "approved" && CADET_TYPES.includes(r.reviewer_type),
  );
  if (eligible.length === 0) return null;

  const perReview = eligible.map((r) => {
    return (
      r.pay_accuracy_rating * 0.25 +
      r.training_quality_rating * 0.2 +
      r.safety_culture_rating * 0.2 +
      r.workload_fatigue_rating * 0.15 +
      livingConditions(r) * 0.1 +
      r.port_time_rating * 0.05 +
      r.internet_rating * 0.05
    );
  });

  return round1(avg(perReview));
}

// Overall Mariner Score: all approved reviews.
export function overallMarinerScore(reviews: Review[]): number | null {
  const eligible = reviews.filter((r) => r.moderation_status === "approved");
  if (eligible.length === 0) return null;

  const perReview = eligible.map((r) => {
    return (
      r.pay_accuracy_rating * 0.25 +
      r.safety_culture_rating * 0.25 +
      r.workload_fatigue_rating * 0.2 +
      livingConditions(r) * 0.1 +
      r.professionalism_rating * 0.1 +
      r.port_time_rating * 0.05 +
      r.internet_rating * 0.05
    );
  });

  return round1(avg(perReview));
}

export interface PaySummary {
  reviewCount: number;
  averageDailyPay: number | null;
  currency: string;
  overtimeCount: number;
  ammoPayCount: number;
  restrictionPortPayCount: number;
  hazardPayCount: number;
  travelReimbursedCount: number;
  payIssueCount: number;
}

export function paySummary(reviews: Review[]): PaySummary {
  const approved = reviews.filter((r) => r.moderation_status === "approved");
  const withPay = approved.filter((r) => r.daily_pay_rate !== null);
  const averageDailyPay =
    withPay.length > 0
      ? Math.round(
          withPay.reduce((sum, r) => sum + (r.daily_pay_rate ?? 0), 0) / withPay.length,
        )
      : null;

  // Use the most common currency among reporting reviews.
  const currency =
    withPay.length > 0
      ? mostCommon(withPay.map((r) => r.currency))
      : "USD";

  return {
    reviewCount: approved.length,
    averageDailyPay,
    currency,
    overtimeCount: approved.filter((r) => r.overtime_available).length,
    ammoPayCount: approved.filter((r) => r.ammo_pay).length,
    restrictionPortPayCount: approved.filter((r) => r.restriction_port_pay).length,
    hazardPayCount: approved.filter((r) => r.hazard_pay).length,
    travelReimbursedCount: approved.filter((r) => r.travel_reimbursed).length,
    payIssueCount: approved.filter(
      (r) => !r.pay_explained_clearly || !r.pay_matched_expectations,
    ).length,
  };
}

function mostCommon(values: string[]): string {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best = values[0];
  let bestCount = 0;
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best;
}

// Pay consistency: how reliably pay was explained clearly and matched
// expectations across approved reviews, on a 0-10 scale.
export function payConsistencyScore(reviews: Review[]): number | null {
  const approved = reviews.filter((r) => r.moderation_status === "approved");
  if (approved.length === 0) return null;
  const score =
    approved.reduce((sum, r) => {
      const clear = r.pay_explained_clearly ? 1 : 0;
      const matched = r.pay_matched_expectations ? 1 : 0;
      return sum + (clear + matched) / 2;
    }, 0) / approved.length;
  return round1(score * 10);
}

export function summaryAverage(
  reviews: Review[],
  key: keyof Pick<
    Review,
    "pay_accuracy_rating" | "safety_culture_rating" | "training_quality_rating"
  >,
): number | null {
  const approved = reviews.filter((r) => r.moderation_status === "approved");
  return round1(avg(approved.map((r) => r[key])));
}
