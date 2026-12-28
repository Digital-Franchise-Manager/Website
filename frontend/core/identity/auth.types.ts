import type { Session, User } from "@supabase/supabase-js";
export type AssuranceLevel = "aal1" | "aal2" | null;
export interface AuthAssurance { status: "ready" | "unavailable"; currentLevel: AssuranceLevel; nextLevel: AssuranceLevel; }
export interface AuthActionResult { error: string | null; needsEmailConfirmation?: boolean; }
export interface RegistrationProfileMetadata {
  fullName: string;
  postcode: string;
  dateOfBirth: string;
  franchisePrimaryName: string;
  franchiseSecondaryName: string;
  franchisePrimaryColour: string;
  franchiseSecondaryColour: string;
  franchiseTertiaryColour?: string;
  franchiseAccentColour?: string;
}
export interface AuthContextValue {
  session: Session | null; user: User | null; assurance: AuthAssurance | null; isLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string, profile: RegistrationProfileMetadata) => Promise<AuthActionResult>;
  verifyEmail: (email: string, token: string) => Promise<AuthActionResult>;
  resendEmailCode: (email: string) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>; refreshAssurance: () => Promise<void>;
}