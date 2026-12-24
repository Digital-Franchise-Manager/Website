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
  issue: "invalid_email" | "invalid_password" | "invalid_full_name" | "invalid_postcode" | "invalid_date_of_birth" | null;
}
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
export function validateRegistrationCredentials(email: unknown, password: unknown, fullName: unknown, postcode: unknown, dateOfBirth: unknown): RegistrationValidationResult {
  const normalisedEmail = normaliseEmail(email);
  const empty = { email: normalisedEmail ?? "", fullName: "", postcode: "", dateOfBirth: "" };
  if (!normalisedEmail) return { ...empty, valid: false, issue: "invalid_email" };
  if (typeof password !== "string" || password.length < 8 || password.length > 128) return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_password" };
  if (typeof fullName !== "string") return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_full_name" };
  const name = fullName.trim().replace(/\s+/gu, " ");
  if (name.length < 2 || name.length > 121 || !/^[\p{L}][\p{L}\p{M}'’ -]*$/u.test(name) || name.split(" ").length < 2) return { ...empty, email: normalisedEmail, valid: false, issue: "invalid_full_name" };
  if (typeof postcode !== "string" || !/^\d{4}$/.test(postcode.trim())) return { ...empty, email: normalisedEmail, fullName: name, valid: false, issue: "invalid_postcode" };
  if (typeof dateOfBirth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return { ...empty, email: normalisedEmail, fullName: name, valid: false, issue: "invalid_date_of_birth" };
  const date = new Date(dateOfBirth + "T00:00:00.000Z");
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateOfBirth || date.getTime() > today || date.getTime() < Date.UTC(1900, 0, 1)) return { ...empty, email: normalisedEmail, fullName: name, valid: false, issue: "invalid_date_of_birth" };
  return { valid: true, email: normalisedEmail, fullName: name, postcode: postcode.trim(), dateOfBirth, issue: null };
}
