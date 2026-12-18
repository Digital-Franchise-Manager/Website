export type VerificationState = "pending" | "verified" | "unverified";

export interface PrivateAccountProfile {
  accountId: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string | null;
  email: string;
  postcode?: string | null;
  verificationState: VerificationState;
}

/** Never use this private account DTO as a public franchise projection. */
export interface AccountProfileResponse {
  profile: PrivateAccountProfile;
}
