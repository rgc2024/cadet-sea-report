import type { ModerationStatus, VerificationStatus } from "@/lib/types";

const LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  needs_review: "Needs review",
  unverified: "Unverified",
  verified: "Verified",
};

export function StatusPill({ status }: { status: ModerationStatus | VerificationStatus }) {
  return <span className={`pill pill-${status}`}>{LABELS[status] ?? status}</span>;
}
