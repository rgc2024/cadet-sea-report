import { createSupabaseAdminClient, DOCUMENT_BUCKET } from "../supabase/admin";
import type {
  AllowedEmailDomain,
  Company,
  DocumentStatus,
  DocumentType,
  DocumentUpload,
  ModerationStatus,
  PaySummary,
  Review,
  ReviewerType,
  Ship,
  ShipRequest,
  ShipRequestStatus,
  VerificationRequest,
} from "../types";

// ---------------------------------------------------------------------------
// Repository: the single place the rest of the app reads/writes domain data.
// Backed by Supabase (Postgres + Storage) via the server-side service-role
// client. Access control is enforced in the app (admin checks) and by RLS for
// any direct anon access.
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

const s = (v: unknown): string => (v == null ? "" : String(v));
const sn = (v: unknown): string | null => (v == null ? null : String(v));
const n = (v: unknown): number => Number(v);
const nn = (v: unknown): number | null => (v == null ? null : Number(v));
const b = (v: unknown): boolean => v === true || v === "true" || v === "t";
const bn = (v: unknown): boolean | null => (v == null ? null : b(v));
const arr = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : []);

// --- Mappers -------------------------------------------------------------

function mapShip(r: Row): Ship {
  return {
    id: s(r.id),
    imo_number: sn(r.imo_number),
    name: s(r.name),
    mmsi: sn(r.mmsi),
    call_sign: sn(r.call_sign),
    flag: sn(r.flag),
    ship_type: sn(r.ship_type),
    year_built: nn(r.year_built),
    gross_tonnage: nn(r.gross_tonnage),
    deadweight: nn(r.deadweight),
    length: nn(r.length),
    beam: nn(r.beam),
    owner_manager: sn(r.owner_manager),
    operator: sn(r.operator),
    class_society: sn(r.class_society),
    company_id: sn(r.company_id),
    document_of_compliance_holder: sn(r.document_of_compliance_holder),
    build_location: sn(r.build_location),
    msp: bn(r.msp),
    tsp: bn(r.tsp),
    visa: bn(r.visa),
    vta: bn(r.vta),
    msc_charter: bn(r.msc_charter),
    jones_act_eligible: bn(r.jones_act_eligible),
    militarily_useful: bn(r.militarily_useful),
    source_file_name: sn(r.source_file_name),
    imported_at: sn(r.imported_at),
    data_source: s(r.data_source),
    data_last_updated: s(r.data_last_updated),
    created_at: s(r.created_at),
  };
}

function mapCompany(r: Row): Company {
  return {
    id: s(r.id),
    name: s(r.name),
    company_type: sn(r.company_type),
    website: sn(r.website),
    notes: sn(r.notes),
    claimed_status: s(r.claimed_status) as Company["claimed_status"],
    created_at: s(r.created_at),
  };
}

function mapReview(r: Row): Review {
  return {
    id: s(r.id),
    ship_id: s(r.ship_id),
    company_id: sn(r.company_id),
    user_id: sn(r.user_id),
    reviewer_type: s(r.reviewer_type) as ReviewerType,
    public_role_label: s(r.public_role_label),
    department: s(r.department) as Review["department"],
    role: s(r.role) as ReviewerType,
    sailing_season: s(r.sailing_season) as Review["sailing_season"],
    sailing_year: n(r.sailing_year),
    daily_pay_rate: nn(r.daily_pay_rate),
    currency: s(r.currency) || "USD",
    overtime_available: b(r.overtime_available),
    ammo_pay: b(r.ammo_pay),
    restriction_port_pay: b(r.restriction_port_pay),
    hazard_pay: b(r.hazard_pay),
    bonus_pay: b(r.bonus_pay),
    travel_reimbursed: b(r.travel_reimbursed),
    vaccine_or_medical_reimbursed: b(r.vaccine_or_medical_reimbursed),
    pay_explained_clearly: b(r.pay_explained_clearly),
    pay_matched_expectations: b(r.pay_matched_expectations),
    pay_accuracy_rating: n(r.pay_accuracy_rating),
    training_quality_rating: n(r.training_quality_rating),
    safety_culture_rating: n(r.safety_culture_rating),
    workload_fatigue_rating: n(r.workload_fatigue_rating),
    food_rating: n(r.food_rating),
    berthing_rating: n(r.berthing_rating),
    internet_rating: n(r.internet_rating),
    port_time_rating: n(r.port_time_rating),
    professionalism_rating: n(r.professionalism_rating),
    overall_rating: n(r.overall_rating),
    would_recommend: s(r.would_recommend) as Review["would_recommend"],
    review_text: s(r.review_text),
    moderation_status: s(r.moderation_status) as ModerationStatus,
    auto_flagged: b(r.auto_flagged),
    flag_reasons: arr(r.flag_reasons),
    admin_notes: s(r.admin_notes),
    created_at: s(r.created_at),
  };
}

function mapVerification(r: Row): VerificationRequest {
  return {
    id: s(r.id),
    user_id: s(r.user_id),
    verification_type: s(r.verification_type),
    country: (s(r.country) === "non_us" ? "non_us" : "us") as VerificationRequest["country"],
    credential_type: sn(r.credential_type),
    credential_hash: sn(r.credential_hash),
    credential_redacted: sn(r.credential_redacted),
    school_email_domain: sn(r.school_email_domain),
    company_email_domain: sn(r.company_email_domain),
    document_upload_status: s(r.document_upload_status) as VerificationRequest["document_upload_status"],
    admin_status: s(r.admin_status) as VerificationRequest["admin_status"],
    admin_notes: s(r.admin_notes),
    created_at: s(r.created_at),
  };
}

function mapDocument(r: Row): DocumentUpload {
  return {
    id: s(r.id),
    user_id: s(r.user_id),
    ship_id: sn(r.ship_id),
    company_id: sn(r.company_id),
    storage_path: s(r.storage_path),
    original_filename: s(r.original_filename),
    content_type: s(r.content_type),
    document_type: s(r.document_type) as DocumentType,
    status: s(r.status) as DocumentStatus,
    admin_notes: s(r.admin_notes),
    created_at: s(r.created_at),
  };
}

function mapPaySummary(r: Row): PaySummary {
  return {
    id: s(r.id),
    document_id: sn(r.document_id),
    ship_id: s(r.ship_id),
    company_id: sn(r.company_id),
    role_label: s(r.role_label),
    reviewer_type: s(r.reviewer_type) as ReviewerType,
    sailing_year: nn(r.sailing_year),
    currency: s(r.currency) || "USD",
    daily_pay_rate: nn(r.daily_pay_rate),
    monthly_pay_rate: nn(r.monthly_pay_rate),
    overtime_available: b(r.overtime_available),
    notes: s(r.notes),
    is_published: b(r.is_published),
    created_at: s(r.created_at),
  };
}

function mapDomain(r: Row): AllowedEmailDomain {
  return {
    id: s(r.id),
    domain: s(r.domain),
    reviewer_type: s(r.reviewer_type) as ReviewerType,
    is_active: b(r.is_active),
    note: sn(r.note),
    created_at: s(r.created_at),
  };
}

function db() {
  return createSupabaseAdminClient();
}

function unwrap<T>(data: T | null, error: { message: string } | null, context: string): T {
  if (error) throw new Error(`${context}: ${error.message}`);
  return data as T;
}

// --- Ships ---------------------------------------------------------------

// Ships created from a cadet's "can't find my ship" request stay hidden from
// the public catalog until an admin approves the request.
const HIDDEN_SHIP_SOURCE = "cadet_requested_pending";

export async function getShips(): Promise<Ship[]> {
  const { data, error } = await db()
    .from("ships")
    .select("*")
    .neq("data_source", HIDDEN_SHIP_SOURCE)
    .order("name");
  return unwrap(data, error, "getShips").map(mapShip);
}

export async function getShipByImo(imo: string): Promise<Ship | null> {
  const { data, error } = await db().from("ships").select("*").eq("imo_number", imo).maybeSingle();
  if (error) throw new Error(`getShipByImo: ${error.message}`);
  return data ? mapShip(data) : null;
}

export async function getShipById(id: string): Promise<Ship | null> {
  const { data, error } = await db().from("ships").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getShipById: ${error.message}`);
  return data ? mapShip(data) : null;
}

export type ShipSort =
  | "name"
  | "newest"
  | "oldest"
  | "gross_tonnage"
  | "deadweight"
  | "operator";

export interface ShipSearchFilters {
  query?: string;
  flag?: string;
  shipType?: string;
  operator?: string;
  company?: string;
  jonesAct?: boolean;
  mscCharter?: boolean;
  msp?: boolean;
  tsp?: boolean;
  visa?: boolean;
  vta?: boolean;
  militarilyUseful?: boolean;
  usFlag?: boolean;
  foreignFlag?: boolean;
  yearMin?: number;
  yearMax?: number;
  sort?: ShipSort;
  limit?: number;
}

export async function searchShips(filters: ShipSearchFilters): Promise<Ship[]> {
  let q = db().from("ships").select("*").neq("data_source", HIDDEN_SHIP_SOURCE);
  if (filters.flag) q = q.eq("flag", filters.flag);
  if (filters.shipType) q = q.eq("ship_type", filters.shipType);
  if (filters.operator) q = q.eq("operator", filters.operator);
  if (filters.company) q = q.eq("company_id", filters.company);
  if (filters.jonesAct) q = q.eq("jones_act_eligible", true);
  if (filters.mscCharter) q = q.eq("msc_charter", true);
  if (filters.msp) q = q.eq("msp", true);
  if (filters.tsp) q = q.eq("tsp", true);
  if (filters.visa) q = q.eq("visa", true);
  if (filters.vta) q = q.eq("vta", true);
  if (filters.militarilyUseful) q = q.eq("militarily_useful", true);
  if (filters.usFlag) q = q.ilike("flag", "%united states%");
  if (filters.foreignFlag) q = q.not("flag", "ilike", "%united states%").not("flag", "is", null);
  if (filters.yearMin) q = q.gte("year_built", filters.yearMin);
  if (filters.yearMax) q = q.lte("year_built", filters.yearMax);
  const term = filters.query?.trim();
  if (term) {
    const like = `%${term.replace(/[,()]/g, " ")}%`;
    q = q.or(
      `name.ilike.${like},imo_number.ilike.${like},operator.ilike.${like},owner_manager.ilike.${like},ship_type.ilike.${like},document_of_compliance_holder.ilike.${like}`,
    );
  }
  switch (filters.sort) {
    case "newest":
      q = q.order("year_built", { ascending: false, nullsFirst: false });
      break;
    case "oldest":
      q = q.order("year_built", { ascending: true, nullsFirst: false });
      break;
    case "gross_tonnage":
      q = q.order("gross_tonnage", { ascending: false, nullsFirst: false });
      break;
    case "deadweight":
      q = q.order("deadweight", { ascending: false, nullsFirst: false });
      break;
    case "operator":
      q = q.order("operator", { ascending: true, nullsFirst: false });
      break;
    default:
      q = q.order("name");
  }
  if (filters.limit) q = q.limit(filters.limit);
  const { data, error } = await q;
  return unwrap(data, error, "searchShips").map(mapShip);
}

export async function distinctOperators(): Promise<string[]> {
  const { data, error } = await db().from("ships").select("operator").neq("data_source", HIDDEN_SHIP_SOURCE);
  const rows = unwrap(data, error, "distinctOperators");
  return [...new Set(rows.map((r) => sn(r.operator)).filter((o): o is string => !!o))].sort();
}

export async function addShip(input: {
  name: string;
  imo_number?: string | null;
  flag?: string | null;
  ship_type?: string | null;
  operator?: string | null;
  year_built?: number | null;
  data_source: string;
}): Promise<Ship> {
  const { data, error } = await db()
    .from("ships")
    .insert({
      imo_number: input.imo_number || null,
      name: input.name,
      flag: input.flag ?? null,
      ship_type: input.ship_type ?? null,
      owner_manager: input.operator ?? null,
      operator: input.operator ?? null,
      year_built: input.year_built ?? null,
      data_source: input.data_source,
    })
    .select("*")
    .single();
  return mapShip(unwrap(data, error, "addShip"));
}

export async function updateShip(
  id: string,
  fields: Partial<{
    name: string;
    imo_number: string | null;
    flag: string | null;
    ship_type: string | null;
    operator: string | null;
    year_built: number | null;
    data_source: string;
  }>,
): Promise<void> {
  const { error } = await db()
    .from("ships")
    .update({ ...fields, data_last_updated: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(`updateShip: ${error.message}`);
}

// --- Ship requests (missing / foreign-flag vessels) ------------------------

function mapShipRequest(r: Row): ShipRequest {
  return {
    id: s(r.id),
    user_id: sn(r.user_id),
    ship_id: sn(r.ship_id),
    review_id: sn(r.review_id),
    vessel_name: s(r.vessel_name),
    imo_number: sn(r.imo_number),
    flag_country: sn(r.flag_country),
    operator: sn(r.operator),
    ship_type: sn(r.ship_type),
    year_sailed: nn(r.year_sailed),
    cadet_school: sn(r.cadet_school),
    notes: s(r.notes),
    status: s(r.status) as ShipRequestStatus,
    admin_notes: s(r.admin_notes),
    created_at: s(r.created_at),
  };
}

export async function addShipRequest(input: {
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
}): Promise<ShipRequest> {
  const { data, error } = await db().from("ship_requests").insert(input).select("*").single();
  return mapShipRequest(unwrap(data, error, "addShipRequest"));
}

export async function getShipRequestsByStatus(status: ShipRequestStatus): Promise<ShipRequest[]> {
  const { data, error } = await db()
    .from("ship_requests")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getShipRequestsByStatus").map(mapShipRequest);
}

export async function getShipRequestById(id: string): Promise<ShipRequest | null> {
  const { data, error } = await db().from("ship_requests").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getShipRequestById: ${error.message}`);
  return data ? mapShipRequest(data) : null;
}

export async function setShipRequestStatus(
  id: string,
  status: ShipRequestStatus,
  adminNotes: string,
): Promise<void> {
  const { error } = await db()
    .from("ship_requests")
    .update({ status, admin_notes: adminNotes })
    .eq("id", id);
  if (error) throw new Error(`setShipRequestStatus: ${error.message}`);
}

export async function findSimilarShips(name: string): Promise<Ship[]> {
  const like = `%${name.trim().replace(/[,()]/g, " ")}%`;
  const { data, error } = await db()
    .from("ships")
    .select("*")
    .neq("data_source", HIDDEN_SHIP_SOURCE)
    .ilike("name", like)
    .limit(5);
  return unwrap(data, error, "findSimilarShips").map(mapShip);
}

export async function distinctFlags(): Promise<string[]> {
  const { data, error } = await db().from("ships").select("flag");
  const rows = unwrap(data, error, "distinctFlags");
  return [...new Set(rows.map((r) => sn(r.flag)).filter((f): f is string => !!f))].sort();
}

export async function distinctShipTypes(): Promise<string[]> {
  const { data, error } = await db().from("ships").select("ship_type");
  const rows = unwrap(data, error, "distinctShipTypes");
  return [...new Set(rows.map((r) => sn(r.ship_type)).filter((t): t is string => !!t))].sort();
}

// --- Companies -----------------------------------------------------------

export async function getCompanies(): Promise<Company[]> {
  const { data, error } = await db().from("companies").select("*").order("name");
  return unwrap(data, error, "getCompanies").map(mapCompany);
}

export async function getCompanyById(id: string): Promise<Company | null> {
  const { data, error } = await db().from("companies").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getCompanyById: ${error.message}`);
  return data ? mapCompany(data) : null;
}

// --- Reviews -------------------------------------------------------------

export async function getReviews(): Promise<Review[]> {
  const { data, error } = await db().from("reviews").select("*");
  return unwrap(data, error, "getReviews").map(mapReview);
}

export async function getApprovedReviews(): Promise<Review[]> {
  const { data, error } = await db().from("reviews").select("*").eq("moderation_status", "approved");
  return unwrap(data, error, "getApprovedReviews").map(mapReview);
}

export async function getReviewsForShip(shipId: string): Promise<Review[]> {
  const { data, error } = await db().from("reviews").select("*").eq("ship_id", shipId);
  return unwrap(data, error, "getReviewsForShip").map(mapReview);
}

export async function getReviewsForCompany(companyId: string): Promise<Review[]> {
  const { data, error } = await db().from("reviews").select("*").eq("company_id", companyId);
  return unwrap(data, error, "getReviewsForCompany").map(mapReview);
}

export async function getRecentApprovedReviews(limit: number): Promise<Review[]> {
  const { data, error } = await db()
    .from("reviews")
    .select("*")
    .eq("moderation_status", "approved")
    .order("created_at", { ascending: false })
    .limit(limit);
  return unwrap(data, error, "getRecentApprovedReviews").map(mapReview);
}

export async function getReviewsByStatus(status: ModerationStatus): Promise<Review[]> {
  const { data, error } = await db()
    .from("reviews")
    .select("*")
    .eq("moderation_status", status)
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getReviewsByStatus").map(mapReview);
}

export type NewReview = Omit<Review, "id" | "created_at">;

export async function addReview(review: NewReview): Promise<Review> {
  const { data, error } = await db().from("reviews").insert(review).select("*").single();
  return mapReview(unwrap(data, error, "addReview"));
}

export async function setReviewModeration(
  id: string,
  status: ModerationStatus,
  adminNotes?: string,
  newText?: string,
): Promise<Review | null> {
  const patch: Row = { moderation_status: status };
  if (adminNotes !== undefined) patch.admin_notes = adminNotes;
  if (newText !== undefined) patch.review_text = newText;
  const { data, error } = await db().from("reviews").update(patch).eq("id", id).select("*").maybeSingle();
  if (error) throw new Error(`setReviewModeration: ${error.message}`);
  return data ? mapReview(data) : null;
}

// --- Verification --------------------------------------------------------

export async function getVerificationRequests(): Promise<VerificationRequest[]> {
  const { data, error } = await db()
    .from("verification_requests")
    .select("*")
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getVerificationRequests").map(mapVerification);
}

export type NewVerificationRequest = Omit<VerificationRequest, "id" | "created_at">;

export async function addVerificationRequest(
  req: NewVerificationRequest,
): Promise<VerificationRequest> {
  const { data, error } = await db()
    .from("verification_requests")
    .insert(req)
    .select("*")
    .single();
  return mapVerification(unwrap(data, error, "addVerificationRequest"));
}

export async function setProfileVerification(
  userId: string,
  status: VerificationRequest["admin_status"],
  method?: string | null,
): Promise<void> {
  const patch: Row = { verified_status: status };
  if (method !== undefined) patch.verification_method = method;
  const { error } = await db().from("profiles").update(patch).eq("user_id", userId);
  if (error) throw new Error(`setProfileVerification: ${error.message}`);
}

export async function setVerificationStatus(
  id: string,
  status: VerificationRequest["admin_status"],
  adminNotes?: string,
): Promise<VerificationRequest | null> {
  const patch: Row = { admin_status: status };
  if (adminNotes !== undefined) patch.admin_notes = adminNotes;
  const { data, error } = await db()
    .from("verification_requests")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(`setVerificationStatus: ${error.message}`);
  if (!data) return null;
  const req = mapVerification(data);
  // Reflect the decision on the user's profile.
  await db().from("profiles").update({ verified_status: status }).eq("user_id", req.user_id);
  return req;
}

// --- Allowed email domains ----------------------------------------------

export async function getActiveAllowedDomain(domain: string): Promise<AllowedEmailDomain | null> {
  const { data, error } = await db()
    .from("allowed_email_domains")
    .select("*")
    .eq("domain", domain.toLowerCase())
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`getActiveAllowedDomain: ${error.message}`);
  return data ? mapDomain(data) : null;
}

// --- Documents -----------------------------------------------------------

export type NewDocumentUpload = Omit<DocumentUpload, "id" | "created_at" | "status" | "admin_notes"> & {
  status?: DocumentStatus;
};

export async function addDocumentUpload(doc: NewDocumentUpload): Promise<DocumentUpload> {
  const { data, error } = await db().from("document_uploads").insert(doc).select("*").single();
  return mapDocument(unwrap(data, error, "addDocumentUpload"));
}

export async function getDocumentUploadsForUser(userId: string): Promise<DocumentUpload[]> {
  const { data, error } = await db()
    .from("document_uploads")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getDocumentUploadsForUser").map(mapDocument);
}

export async function getDocumentUploadsByStatus(status: DocumentStatus): Promise<DocumentUpload[]> {
  const { data, error } = await db()
    .from("document_uploads")
    .select("*")
    .eq("status", status)
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getDocumentUploadsByStatus").map(mapDocument);
}

export async function getPendingDocumentUploads(): Promise<DocumentUpload[]> {
  const { data, error } = await db()
    .from("document_uploads")
    .select("*")
    .in("status", ["pending", "needs_redaction"])
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getPendingDocumentUploads").map(mapDocument);
}

export async function getDocumentUploadById(id: string): Promise<DocumentUpload | null> {
  const { data, error } = await db().from("document_uploads").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`getDocumentUploadById: ${error.message}`);
  return data ? mapDocument(data) : null;
}

export async function setDocumentStatus(
  id: string,
  status: DocumentStatus,
  adminNotes?: string,
  link?: { ship_id?: string | null; company_id?: string | null },
): Promise<DocumentUpload | null> {
  const patch: Row = { status };
  if (adminNotes !== undefined) patch.admin_notes = adminNotes;
  if (link?.ship_id !== undefined) patch.ship_id = link.ship_id;
  if (link?.company_id !== undefined) patch.company_id = link.company_id;
  const { data, error } = await db()
    .from("document_uploads")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw new Error(`setDocumentStatus: ${error.message}`);
  return data ? mapDocument(data) : null;
}

export async function uploadDocumentFile(
  path: string,
  bytes: ArrayBuffer,
  contentType: string,
): Promise<void> {
  const { error } = await db()
    .storage.from(DOCUMENT_BUCKET)
    .upload(path, bytes, { contentType, upsert: false });
  if (error) throw new Error(`uploadDocumentFile: ${error.message}`);
}

export async function getSignedDocumentUrl(path: string, expiresInSeconds = 300): Promise<string> {
  const { data, error } = await db()
    .storage.from(DOCUMENT_BUCKET)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data) throw new Error(`getSignedDocumentUrl: ${error?.message ?? "no url"}`);
  return data.signedUrl;
}

// --- Pay summaries -------------------------------------------------------

export type NewPaySummary = Omit<PaySummary, "id" | "created_at">;

export async function addPaySummary(summary: NewPaySummary): Promise<PaySummary> {
  const { data, error } = await db().from("pay_summaries").insert(summary).select("*").single();
  return mapPaySummary(unwrap(data, error, "addPaySummary"));
}

export async function getPublishedPaySummariesForShip(shipId: string): Promise<PaySummary[]> {
  const { data, error } = await db()
    .from("pay_summaries")
    .select("*")
    .eq("ship_id", shipId)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  return unwrap(data, error, "getPublishedPaySummariesForShip").map(mapPaySummary);
}

// --- Monetization --------------------------------------------------------

export async function getMonetizationSlots() {
  const { data, error } = await db().from("monetization_slots").select("*");
  return unwrap(data, error, "getMonetizationSlots");
}
