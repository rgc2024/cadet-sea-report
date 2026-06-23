// Lightweight, conservative auto-flagging for review text.
// This is intentionally simple for the MVP: it errs toward flagging for human
// review rather than silently approving. It never auto-rejects.

export interface ModerationResult {
  flagged: boolean;
  reasons: string[];
}

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
// Phone numbers: 7+ digits possibly separated by spaces/dashes/parens/dots.
const PHONE_RE = /(?:\+?\d[\s().-]?){7,}\d/;
const ROOM_RE = /\b(?:room|cabin|stateroom|berth)\s*#?\s*\d{1,4}\b/i;
const ADDRESS_RE = /\b\d{1,5}\s+[A-Za-z0-9.\s]{3,}\b(?:street|st|avenue|ave|road|rd|blvd|lane|ln|drive|dr|court|ct|way)\b/i;
// Exact dates like 12/03/2025, 2025-03-12, March 3 2025, 3 March 2025.
const EXACT_DATE_RE =
  /\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)\b/i;

const THREAT_WORDS = [
  "kill",
  "i will hurt",
  "going to hurt",
  "beat up",
  "hunt you",
  "make you pay",
];

const CRIME_ACCUSATION_WORDS = [
  "raped",
  "rapist",
  "molested",
  "assaulted",
  "stole",
  "theft by",
  "embezzled",
  "smuggled",
  "is a criminal",
];

const MEDICAL_WORDS = [
  "diagnosed with",
  "hiv",
  "std",
  "psychiatric",
  "antidepressant",
  "prescription for",
  "medical condition of",
];

// A small built-in slur list (kept generic). Extend in the admin layer later.
const SLUR_HINTS = ["slur1", "slur2"];

// Heuristic for "full names": two capitalized words in a row that are not at the
// start of a sentence and not common ship/role words. This is noisy by design;
// matches only flag for human review.
const FULL_NAME_RE = /\b(?:captain|capt\.?|chief|mate|bosun|officer|cadet|engineer|mr\.?|ms\.?|mrs\.?)\s+[A-Z][a-z]+/;

function includesAny(textLower: string, words: string[]): boolean {
  return words.some((w) => textLower.includes(w));
}

export function moderateReviewText(text: string): ModerationResult {
  const reasons: string[] = [];
  const lower = text.toLowerCase();

  if (EMAIL_RE.test(text)) reasons.push("Possible email address");
  if (PHONE_RE.test(text)) reasons.push("Possible phone number");
  if (ROOM_RE.test(text)) reasons.push("Possible exact room/cabin number");
  if (ADDRESS_RE.test(text)) reasons.push("Possible home address");
  if (EXACT_DATE_RE.test(text)) reasons.push("Possible exact date");
  if (FULL_NAME_RE.test(text)) reasons.push("Possible named individual");
  if (includesAny(lower, THREAT_WORDS)) reasons.push("Possible threat");
  if (includesAny(lower, CRIME_ACCUSATION_WORDS))
    reasons.push("Possible accusation of a crime against a person");
  if (includesAny(lower, MEDICAL_WORDS)) reasons.push("Possible private medical information");
  if (includesAny(lower, SLUR_HINTS)) reasons.push("Possible slur");

  return { flagged: reasons.length > 0, reasons };
}
