export interface AuthValidationResult {
  valid: boolean;
  email: string;
  issue: "invalid_email" | "invalid_password" | null;
}

const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

function normaliseEmail(email: unknown): string | null {
  if (typeof email !== "string" || !emailPattern.test(email.trim())) return null;
  return email.trim().toLowerCase();
}

export function validateSignInCredentials(email: unknown, password: unknown): AuthValidationResult {
  const normalisedEmail = normaliseEmail(email);
  if (!normalisedEmail) return { valid: false, email: "", issue: "invalid_email" };
  if (typeof password !== "string" || password.length < 1 || password.length > 128) {
    return { valid: false, email: normalisedEmail, issue: "invalid_password" };
  }
  return { valid: true, email: normalisedEmail, issue: null };
}

export function validateRegistrationCredentials(email: unknown, password: unknown): AuthValidationResult {
  const normalisedEmail = normaliseEmail(email);
  if (!normalisedEmail) return { valid: false, email: "", issue: "invalid_email" };
  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { valid: false, email: normalisedEmail, issue: "invalid_password" };
  }
  return { valid: true, email: normalisedEmail, issue: null };
}
