export interface AuthValidationResult {
  valid: boolean;
  email: string;
  issue: "invalid_email" | "invalid_password" | null;
}
export interface RegistrationValidationResult {
  valid: boolean;
  email: string;
  fullName: string;
  postcode: string;
  dateOfBirth: string;
  franchisePrimaryName: string;
  franchiseSecondaryName: string;
  franchisePrimaryColour: string;
  franchiseSecondaryColour: string;
  franchiseTertiaryColour?: string;
  franchiseAccentColour?: string;
  issue: "invalid_email" | "invalid_password" | "invalid_full_name" | "invalid_postcode" | "invalid_date_of_birth" | "invalid_franchise_name" | "invalid_franchise_colour" | "duplicate_franchise_colours" | null;
}
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const colourPattern = /^#[0-9A-Fa-f]{6}$/;
function normaliseEmail(email: unknown): string | null {
  if (typeof email !== "string" || !emailPattern.test(email.trim())) return null;
  return email.trim().toLowerCase();
}
export function validateSignInCredentials(email: unknown, password: unknown): AuthValidationResult {
  const normalisedEmail = normaliseEmail(email);
  if (!normalisedEmail) return { valid: false, email: "", issue: "invalid_email" };
  if (typeof password !== "string" || password.length < 1 || password.length > 128) return { valid: false, email: normalisedEmail, issue: "invalid_password" };
  return { valid: true, email: normalisedEmail, issue: null };
}
export function validateRegistrationCredentials(
  email: unknown, password: unknown, fullName: unknown, postcode: unknown, dateOfBirth: unknown,
  franchisePrimaryName: unknown = "Franchise", franchiseSecondaryName: unknown = "Club",
  franchisePrimaryColour: unknown = "#173D2A", franchiseSecondaryColour: unknown = "#B7F000",
  franchiseTertiaryColour?: unknown, franchiseAccentColour?: unknown
): RegistrationValidationResult {
  const normalisedEmail = normaliseEmail(email);
  const empty = { email: normalisedEmail ?? "", fullName: "", postcode: "", dateOfBirth: "", franchisePrimaryName: "", franchiseSecondaryName: "", franchisePrimaryColour: "", franchiseSecondaryColour: "" };
  if (!normalisedEmail) return { ...empty, valid: false, issue: "invalid_email" };
  if (typeof password !== "string" || password.length < 8 || password.length > 128 ||
      !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[!@#$%^&*()_+\-=\[\]{};':"\\|<>?,./`~]/.test(password)) {
    return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_password" };
  }
  if (typeof fullName !== "string") return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_full_name" };
  const name = fullName.trim().replace(/\s+/gu, " ");
  if (name.length < 2 || name.length > 121 || !/^[\p{L}][\p{L}\p{M}'’ -]*$/u.test(name) || name.split(" ").length < 2) return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_full_name" };
  if (typeof postcode !== "string" || !/^\d{4}$/.test(postcode.trim())) return { ...empty, email: normalisedEmail, fullName: name, valid: false, issue: "invalid_postcode" };
  if (typeof dateOfBirth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return { ...empty, email: normalisedEmail, fullName: name, valid: false, issue: "invalid_date_of_birth" };
  const date = new Date(dateOfBirth + "T00:00:00.000Z");
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateOfBirth || date.getTime() > today || date.getTime() < Date.UTC(1900, 0, 1)) return { ...empty, email: normalisedEmail, fullName: name, issue: "invalid_date_of_birth", valid: false };
  const primary = typeof franchisePrimaryName === "string" ? franchisePrimaryName.trim().replace(/\s+/g, " ") : "";
  const secondary = typeof franchiseSecondaryName === "string" ? franchiseSecondaryName.trim().replace(/\s+/g, " ") : "";
  if (!primary || primary.length > 60 || !/[A-Za-z0-9]/.test(primary) || !secondary || secondary.length > 60 || !/[A-Za-z0-9]/.test(secondary)) return { ...empty, email: normalisedEmail, fullName: name, postcode: postcode.trim(), valid: false, issue: "invalid_franchise_name" };
  if (typeof franchisePrimaryColour !== "string" || !colourPattern.test(franchisePrimaryColour) || typeof franchiseSecondaryColour !== "string" || !colourPattern.test(franchiseSecondaryColour) ||
      (franchiseTertiaryColour !== undefined && franchiseTertiaryColour !== "" && (typeof franchiseTertiaryColour !== "string" || !colourPattern.test(franchiseTertiaryColour))) ||
      (franchiseAccentColour !== undefined && franchiseAccentColour !== "" && (typeof franchiseAccentColour !== "string" || !colourPattern.test(franchiseAccentColour)))) {
    return { ...empty, email: normalisedEmail, fullName: name, postcode: postcode.trim(), valid: false, issue: "invalid_franchise_colour" };
  }
  if (franchisePrimaryColour.toUpperCase() === franchiseSecondaryColour.toUpperCase()) return { ...empty, email: normalisedEmail, fullName: name, postcode: postcode.trim(), valid: false, issue: "duplicate_franchise_colours" };
  return {
    valid: true, email: normalisedEmail, fullName: name, postcode: postcode.trim(), dateOfBirth,
    franchisePrimaryName: primary, franchiseSecondaryName: secondary,
    franchisePrimaryColour: franchisePrimaryColour.toUpperCase(), franchiseSecondaryColour: franchiseSecondaryColour.toUpperCase(),
    ...(typeof franchiseTertiaryColour === "string" && franchiseTertiaryColour ? { franchiseTertiaryColour: franchiseTertiaryColour.toUpperCase() } : {}),
    ...(typeof franchiseAccentColour === "string" && franchiseAccentColour ? { franchiseAccentColour: franchiseAccentColour.toUpperCase() } : {}),
    issue: null
  };
}
