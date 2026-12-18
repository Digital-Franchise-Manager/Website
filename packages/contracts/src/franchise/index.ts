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
