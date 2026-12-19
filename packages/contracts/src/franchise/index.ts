export * from "./progression.js";

export interface FranchiseBranding {
  displayName: string;
  logoUrl?: string | null;
  colours?: readonly string[];
}

export interface FranchiseSummary {
  franchiseId: string;
  displayName: string;
  createdAt: string;
}

/**
 * Public projection intentionally excludes account email, date of birth,
 * postcode, tokens, ownership metadata and security information.
 * Additional public fields require an explicit product/privacy decision.
 */
export interface PublicFranchiseProjection {
  franchiseId: string;
  displayName: string;
  branding?: FranchiseBranding;
}

export interface CreateFranchiseRequest {
  displayName: string;
  branding?: FranchiseBranding;
}

export interface CreateFranchiseResponse {
  franchise: FranchiseSummary;
}

export type FranchiseDisplayNameIssue =
  | "required"
  | "too_short"
  | "too_long"
  | "invalid_characters";

export interface FranchiseDisplayNameValidation {
  valid: boolean;
  normalised: string;
  issue?: FranchiseDisplayNameIssue;
}

/**
 * Validates a public franchise display name only.
 * This is input hygiene, not an ownership, authorisation or persistence check.
 */
export function validateFranchiseDisplayName(
  value: unknown
): FranchiseDisplayNameValidation {
  if (typeof value !== "string") {
    return { valid: false, normalised: "", issue: "required" };
  }

  const normalised = value.trim().replace(/\s+/g, " ");
  if (!normalised) {
    return { valid: false, normalised, issue: "required" };
  }
  if (normalised.length < 3) {
    return { valid: false, normalised, issue: "too_short" };
  }
  if (normalised.length > 48) {
    return { valid: false, normalised, issue: "too_long" };
  }
  if (!/^[\p{L}\p{N}][\p{L}\p{N} '&.-]*$/u.test(normalised)) {
    return { valid: false, normalised, issue: "invalid_characters" };
  }

  return { valid: true, normalised };
}
