export type ServiceCategory =
  | "nails"
  | "hair"
  | "barber"
  | "lashes"
  | "brows"
  | "skin"
  | "waxing"
  | "massage"
  | "makeup"
  | "wellness"
  | "legal";

export type ServiceSlug =
  | "russian-manicure"
  | "gel-manicure"
  | "structured-gel"
  | "dip-powder"
  | "acrylic-full-set"
  | "nail-art"
  | "dry-pedicure"
  | "spa-pedicure"
  | "builder-gel"
  | "classic-manicure"
  | "haircut"
  | "blowout"
  | "hair-color"
  | "balayage"
  | "hair-extensions"
  | "braids"
  | "mens-haircut"
  | "barber-fade"
  | "beard-trim"
  | "hot-towel-shave"
  | "lash-extensions"
  | "lash-lift"
  | "lash-fill"
  | "brow-shaping"
  | "brow-lamination"
  | "brow-tint"
  | "custom-facial"
  | "chemical-peel"
  | "dermaplaning"
  | "microneedling"
  | "brazilian-wax"
  | "brow-wax"
  | "full-leg-wax"
  | "swedish-massage"
  | "deep-tissue-massage"
  | "sports-massage"
  | "prenatal-massage"
  | "event-makeup"
  | "bridal-makeup"
  | "makeup-lesson"
  | "body-sculpting"
  | "sauna-session"
  | "reiki"
  | "holistic-facial";

export type SurveyPayload = {
  location: string;
  category: ServiceCategory;
  services: ServiceSlug[];
  budget?: "under-50" | "50-85" | "85-125" | "125-plus";
  maxDistanceMiles?: number;
  availability?: "today" | "this-week" | "weekend" | "flexible";
  preferences?: string[];
  locationCity?: string;
  locationState?: string;
  locationPostalCode?: string;
  locationLat?: number;
  locationLng?: number;
  locationRadiusMiles?: number;
  // Legal vertical only. Free-form practice/expertise area (e.g. "medical
  // malpractice") used to bias the Google query and compute practice_match.
  practiceArea?: string;
  // Legal vertical only. When set, treat the search as an exact-firm lookup:
  // query Google for this specific firm/attorney name and relax the
  // rating/review threshold so a relevant firm is not hidden.
  firmName?: string;
};

// Legal beta safety/status fields. Deliberately conservative: GlowScout does
// not verify ARDC discipline or malpractice insurance for MVP, so those
// statuses stay at "check_needed"/"pending" until authoritative data exists.
export type ArdcStatus = "check_needed" | "public_discipline_found" | "no_public_discipline";
export type MalpracticeInsuranceStatus = "pending" | "verified" | "not_available";
export type ClaimedProfileStatus = "unclaimed" | "claim_supported" | "claimed";

export type LegalSafetyMeta = {
  // The listing was returned by Google Places for this location/practice query.
  google_listing_found: boolean;
  // The requested practice area appears in the firm's Google listing text.
  // This is a heuristic name match, NOT a credential/expertise verification.
  practice_match: boolean;
  practice_areas_requested: string[];
  // Always "check_needed" for MVP — no authoritative ARDC API is wired up.
  ardc_status: ArdcStatus;
  // Manual link to the official ARDC lawyer search (no scraping/CAPTCHA flow).
  ardc_lookup_url: string;
  ardc_detail: string;
  // Always "pending" for MVP — malpractice insurance is not verified.
  malpractice_insurance_status: MalpracticeInsuranceStatus;
  // Reflects claim infrastructure availability. No claim backend exists yet.
  claimed_profile: ClaimedProfileStatus;
  // True only when Google rating/review thresholds are met.
  top_rated: boolean;
};

export type LegalDisclaimer = {
  notLegalAdvice: string;
  ardc: string;
  malpracticeInsurance: string;
};

export type ServiceEstimate = {
  service: ServiceSlug;
  label: string;
  low: number;
  high: number;
  confidence: "estimate" | "website" | "verified";
};

export type ReviewExcerpt = {
  authorName: string;
  authorUri?: string;
  rating?: number;
  text: string;
  relativePublishTime?: string;
  source: "google" | "demo";
};

export type LicenseVerificationStatus = "not_verified" | "pending_review" | "license_found" | "state_verified";

export type LicenseVerification = {
  status: LicenseVerificationStatus;
  label: string;
  state?: string;
  licenseType?: string;
  licenseNumberLast4?: string;
  lastChecked?: string;
  detail: string;
};

export type ProResult = {
  id: string;
  name: string;
  address: string;
  rating: number;
  reviewCount: number;
  phone?: string;
  website?: string;
  googleMapsUri?: string;
  priceLevel?: string;
  businessStatus?: string;
  lat?: number;
  lng?: number;
  distanceMiles?: number;
  matchedServices: ServiceSlug[];
  estimatedCosts: ServiceEstimate[];
  reviewHighlights: string[];
  reviews: ReviewExcerpt[];
  licenseVerification: LicenseVerification;
  score: number;
  // Present only for legal-vertical results.
  legal?: LegalSafetyMeta;
};

export type ResolvedLocation = {
  query: string;
  formattedAddress?: string;
  locality?: string;
  administrativeArea?: string;
  postalCode?: string;
  country?: string;
  isPostalQuery: boolean;
  source: "geocode" | "zip-centroid" | "demo" | "unresolved";
};

export type SearchCenter = {
  lat: number;
  lng: number;
  radiusMiles: number;
};

export type SearchDebug = {
  resolvedLocation: ResolvedLocation | null;
  searchCenter: SearchCenter | null;
  rawResultCount?: number;
  filteredOutCount?: number;
};
