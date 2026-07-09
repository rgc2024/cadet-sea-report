// Core domain types for Cadet Sea Report.
// These mirror the planned Supabase tables so the mock data layer and a future
// database-backed layer share the same shapes.

export type ReviewerType =
  | "cadet"
  | "midshipman"
  | "apprentice"
  | "licensed_officer"
  | "unlicensed_crew"
  | "contractor"
  | "offshore_worker"
  | "company_representative"
  | "admin";

export const REVIEWER_TYPE_LABELS: Record<ReviewerType, string> = {
  cadet: "Cadet",
  midshipman: "Midshipman",
  apprentice: "Apprentice",
  licensed_officer: "Licensed Officer",
  unlicensed_crew: "Unlicensed Crew",
  contractor: "Contractor",
  offshore_worker: "Offshore Worker",
  company_representative: "Company Representative",
  admin: "Admin",
};

export type Department = "engine" | "deck" | "steward" | "other";

export const DEPARTMENT_LABELS: Record<Department, string> = {
  engine: "Engine",
  deck: "Deck",
  steward: "Steward",
  other: "Other",
};

export type Season = "spring" | "summer" | "fall" | "winter";

export const SEASON_LABELS: Record<Season, string> = {
  spring: "Spring",
  summer: "Summer",
  fall: "Fall",
  winter: "Winter",
};

export type Recommendation = "yes" | "maybe" | "no" | "absolutely_not";

export const RECOMMENDATION_LABELS: Record<Recommendation, string> = {
  yes: "Yes",
  maybe: "Maybe",
  no: "No",
  absolutely_not: "Absolutely not",
};

export type ModerationStatus = "pending" | "approved" | "rejected" | "needs_review";

export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";

export type ShipSource =
  | "marad_preloaded"
  | "admin_added"
  | "foreign_flag_admin_added"
  | "cadet_requested_pending"
  | "user_suggested"
  | "seed";

export const SHIP_SOURCE_LABELS: Record<ShipSource, string> = {
  marad_preloaded: "MARAD fleet report",
  admin_added: "Admin added",
  foreign_flag_admin_added: "Foreign-flag (admin approved)",
  cadet_requested_pending: "Cadet requested (pending)",
  user_suggested: "User suggested",
  seed: "Seed data",
};

export interface Ship {
  id: string;
  imo_number: string | null;
  name: string;
  mmsi: string | null;
  call_sign: string | null;
  flag: string | null;
  ship_type: string | null;
  year_built: number | null;
  gross_tonnage: number | null;
  deadweight: number | null;
  length: number | null;
  beam: number | null;
  owner_manager: string | null;
  operator: string | null;
  class_society: string | null;
  company_id: string | null;
  document_of_compliance_holder: string | null;
  build_location: string | null;
  msp: boolean | null;
  tsp: boolean | null;
  visa: boolean | null;
  vta: boolean | null;
  msc_charter: boolean | null;
  jones_act_eligible: boolean | null;
  militarily_useful: boolean | null;
  source_file_name: string | null;
  imported_at: string | null;
  data_source: string;
  data_last_updated: string;
  created_at: string;
}

export type ShipRequestStatus = "pending" | "approved" | "rejected";

export interface ShipRequest {
  id: string;
  user_id: string | null;
  ship_id: string | null;
  review_id: string | null;
  vessel_name: string;
  imo_number: string | null;
  flag_country: string | null;
  operator: string | null;
  ship_type: string | null;
  year_sailed: number | null;
  cadet_school: string | null;
  notes: string;
  status: ShipRequestStatus;
  admin_notes: string;
  created_at: string;
}

export type CompanyClaimedStatus = "unclaimed" | "pending" | "claimed";

export interface Company {
  id: string;
  name: string;
  company_type: string | null;
  website: string | null;
  notes: string | null;
  claimed_status: CompanyClaimedStatus;
  created_at: string;
}

export interface Review {
  id: string;
  ship_id: string;
  company_id: string | null;
  user_id: string | null;
  reviewer_type: ReviewerType;
  public_role_label: string;
  department: Department;
  role: ReviewerType;
  sailing_season: Season;
  sailing_year: number;
  // Pay
  daily_pay_rate: number | null;
  currency: string;
  overtime_available: boolean;
  ammo_pay: boolean;
  restriction_port_pay: boolean;
  hazard_pay: boolean;
  bonus_pay: boolean;
  travel_reimbursed: boolean;
  vaccine_or_medical_reimbursed: boolean;
  pay_explained_clearly: boolean;
  pay_matched_expectations: boolean;
  // Ratings (1-10)
  pay_accuracy_rating: number;
  training_quality_rating: number;
  safety_culture_rating: number;
  workload_fatigue_rating: number;
  food_rating: number;
  berthing_rating: number;
  internet_rating: number;
  port_time_rating: number;
  professionalism_rating: number;
  overall_rating: number;
  would_recommend: Recommendation;
  review_text: string;
  moderation_status: ModerationStatus;
  auto_flagged: boolean;
  flag_reasons: string[];
  admin_notes: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  email: string;
  display_type: ReviewerType;
  verified_status: VerificationStatus;
  verification_method: string | null;
  is_admin: boolean;
  is_company_rep: boolean;
  created_at: string;
}

export interface VerificationRequest {
  id: string;
  user_id: string;
  verification_type: string;
  country: "us" | "non_us";
  credential_type: string | null;
  credential_hash: string | null;
  credential_redacted: string | null;
  school_email_domain: string | null;
  company_email_domain: string | null;
  document_upload_status: "none" | "uploaded" | "placeholder";
  admin_status: VerificationStatus;
  admin_notes: string;
  created_at: string;
}

export interface MonetizationSlot {
  id: string;
  slot_name: string;
  slot_type: string;
  page_location: string;
  is_active: boolean;
  notes: string | null;
  created_at: string;
}

export interface CompanyClaim {
  id: string;
  company_id: string;
  user_id: string;
  claim_status: "pending" | "approved" | "rejected";
  proof_method: string | null;
  admin_notes: string;
  created_at: string;
}

export interface AllowedEmailDomain {
  id: string;
  domain: string;
  reviewer_type: ReviewerType;
  is_active: boolean;
  note: string | null;
  created_at: string;
}

export type DocumentType =
  | "cadet_contract"
  | "pay_statement"
  | "sea_service_letter"
  | "credential"
  | "other";

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  cadet_contract: "Cadet contract",
  pay_statement: "Pay statement / earnings",
  sea_service_letter: "Sea service letter",
  credential: "Credential document",
  other: "Other document",
};

export type DocumentStatus = "pending" | "approved" | "rejected" | "needs_redaction";

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  needs_redaction: "Needs redaction",
};

export interface DocumentUpload {
  id: string;
  user_id: string;
  ship_id: string | null;
  company_id: string | null;
  storage_path: string;
  original_filename: string;
  content_type: string;
  document_type: DocumentType;
  status: DocumentStatus;
  admin_notes: string;
  created_at: string;
}

export interface PaySummary {
  id: string;
  document_id: string | null;
  ship_id: string;
  company_id: string | null;
  role_label: string;
  reviewer_type: ReviewerType;
  sailing_year: number | null;
  currency: string;
  daily_pay_rate: number | null;
  monthly_pay_rate: number | null;
  overtime_available: boolean;
  notes: string;
  is_published: boolean;
  created_at: string;
}
