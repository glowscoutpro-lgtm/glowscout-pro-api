import { getDemoPros } from "./demoData.js";
import { buildPlacesTextSearchBody } from "./googlePlaces.js";
import {
  ARDC_LOOKUP_URL,
  buildLegalSafetyMeta,
  computePracticeMatch,
  parsePracticeAreas
} from "./legal.js";
import { normalizeCategoryValue } from "./serviceLabels.js";
import type { SurveyPayload } from "./types.js";

let failed = 0;
function assert(condition: unknown, message: string): void {
  const status = condition ? "PASS" : "FAIL";
  console.log(`${status}  ${message}`);
  if (!condition) failed++;
}

const legalSurvey = (overrides: Partial<SurveyPayload> = {}): SurveyPayload => ({
  location: "Deerfield, IL",
  category: "legal",
  services: [],
  preferences: [],
  maxDistanceMiles: 10,
  ...overrides
});

// Category label normalization maps human-readable legal labels to the slug.
assert(normalizeCategoryValue("Attorney") === "legal", "'Attorney' normalizes to legal");
assert(normalizeCategoryValue("Law Firm") === "legal", "'Law Firm' normalizes to legal");
assert(normalizeCategoryValue("lawyers") === "legal", "'lawyers' normalizes to legal");
assert(normalizeCategoryValue("nails") === "nails", "beauty categories still normalize unchanged");

// Practice-area parsing splits common separators.
const parsed = parsePracticeAreas("medical malpractice, personal injury / construction litigation and insurance matters");
assert(parsed.length === 4, "parsePracticeAreas splits on comma/slash/and");
assert(parsed.includes("medical malpractice"), "parsePracticeAreas keeps 'medical malpractice'");
assert(parsePracticeAreas(undefined).length === 0, "parsePracticeAreas handles undefined");

// Practice match is a heuristic name match.
assert(
  computePracticeMatch("The Howard Law Firm — medical malpractice", ["medical malpractice"]),
  "computePracticeMatch finds the term in listing text"
);
assert(
  !computePracticeMatch("Generic Law Group", ["medical malpractice"]),
  "computePracticeMatch returns false when term is absent"
);
assert(!computePracticeMatch("anything", []), "computePracticeMatch false with no requested areas");

// Legal safety meta defaults are conservative for MVP.
const meta = buildLegalSafetyMeta({
  googleListingFound: true,
  practiceMatch: true,
  practiceAreasRequested: ["personal injury"],
  topRated: true
});
assert(meta.ardc_status === "check_needed", "ardc_status defaults to check_needed (no ARDC API)");
assert(meta.malpractice_insurance_status === "pending", "malpractice insurance defaults to pending");
assert(meta.claimed_profile === "unclaimed", "claimed_profile defaults to unclaimed");
assert(meta.ardc_lookup_url === ARDC_LOOKUP_URL, "meta exposes the manual ARDC lookup URL");
assert(meta.google_listing_found === true && meta.top_rated === true, "listing/top_rated flags pass through");

// buildPlacesTextSearchBody: default keeps minRating; null omits it (exact-firm).
const defaultBody = buildPlacesTextSearchBody("law firm near Deerfield, IL");
assert(typeof defaultBody.minRating === "number", "default body keeps minRating threshold");
const relaxedBody = buildPlacesTextSearchBody("The Howard Law Firm LLC", undefined, { minRating: null });
assert(!("minRating" in relaxedBody), "exact-firm body omits minRating so low-rated firms surface");
assert(relaxedBody.includePureServiceAreaBusinesses === true, "relaxed body still opts into service-area businesses");

// Demo mode attaches legal safety meta and surfaces the Howard Law fixture.
const demo = getDemoPros(legalSurvey({ practiceArea: "medical malpractice" }));
assert(demo.pros.length > 0, "legal demo returns results");
assert(
  demo.pros.every((pro) => pro.legal !== undefined),
  "every legal demo result carries the legal safety meta block"
);
assert(
  demo.pros.every((pro) => pro.legal?.ardc_status === "check_needed"),
  "legal demo results never claim ARDC verification"
);
const howard = demo.pros.find((pro) => pro.name === "The Howard Law Firm LLC");
assert(Boolean(howard), "Howard Law demo fixture is present");
assert(howard?.legal?.practice_match === true, "Howard Law matches a 'medical malpractice' query");

// Beauty searches must not get a legal block (no regression).
const beautyDemo = getDemoPros({
  location: "Lake Zurich, IL 60047",
  category: "nails",
  services: [],
  preferences: [],
  maxDistanceMiles: 10
});
assert(
  beautyDemo.pros.every((pro) => pro.legal === undefined),
  "beauty results never carry a legal block"
);

if (failed > 0) {
  console.error(`\n${failed} legal case(s) failed`);
  process.exit(1);
}
console.log("\nAll legal cases passed");
