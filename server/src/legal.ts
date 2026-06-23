import type { LegalDisclaimer, LegalSafetyMeta } from "./types.js";

// Official Illinois Attorney Registration and Disciplinary Commission public
// lawyer search. We link out to it for manual verification — we deliberately
// do NOT scrape it (it sits behind terms-restricted, CAPTCHA-protected flows).
export const ARDC_LOOKUP_URL = "https://www.iardc.org/lawyer-search";

// Legal-safe disclaimers surfaced alongside every legal-vertical response.
// Wording is intentionally careful: discipline language must not imply that
// private complaints or non-public investigations are known to GlowScout.
export const LEGAL_DISCLAIMER: LegalDisclaimer = {
  notLegalAdvice:
    "GlowScout is not a lawyer referral service and does not provide legal advice. Listings are sourced from public Google business data and are informational only.",
  ardc:
    "ARDC standing is not verified by GlowScout. Use the official ARDC lawyer search to confirm registration and any public discipline. The absence of public discipline does not mean no complaints or investigations exist — only public records are reflected, and GlowScout has no knowledge of private complaints.",
  malpracticeInsurance:
    "Malpractice insurance status is not verified by GlowScout and is shown as pending unless an attorney provides authoritative proof."
};

const ARDC_CHECK_NEEDED_DETAIL =
  "ARDC standing has not been checked. Look up this attorney/firm in the official ARDC lawyer search to confirm registration and review any public discipline.";

// Build the conservative legal status block for a single result. Every field
// defaults to its unverified/safe value; callers only supply what they can
// actually substantiate from Google data (listing presence, practice-area
// name match, and rating/review thresholds).
export function buildLegalSafetyMeta(params: {
  googleListingFound: boolean;
  practiceMatch: boolean;
  practiceAreasRequested: string[];
  topRated: boolean;
  claimedProfile?: LegalSafetyMeta["claimed_profile"];
}): LegalSafetyMeta {
  return {
    google_listing_found: params.googleListingFound,
    practice_match: params.practiceMatch,
    practice_areas_requested: params.practiceAreasRequested,
    ardc_status: "check_needed",
    ardc_lookup_url: ARDC_LOOKUP_URL,
    ardc_detail: ARDC_CHECK_NEEDED_DETAIL,
    malpractice_insurance_status: "pending",
    claimed_profile: params.claimedProfile ?? "unclaimed",
    top_rated: params.topRated
  };
}

// Split a free-form practice-area string ("medical malpractice, personal
// injury") into normalized tokens for heuristic matching and echoing back.
export function parsePracticeAreas(practiceArea: string | undefined): string[] {
  if (!practiceArea) return [];
  return practiceArea
    .split(/[,;/]| and /i)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

// Heuristic practice match: does any requested practice-area token appear in
// the listing's name/address text? This is a name match only — NOT a
// verification of the attorney's actual expertise.
export function computePracticeMatch(haystack: string, practiceAreas: string[]): boolean {
  if (practiceAreas.length === 0) return false;
  const lower = haystack.toLowerCase();
  return practiceAreas.some((area) => {
    const term = area.toLowerCase();
    if (term.length < 3) return false;
    return lower.includes(term);
  });
}
