export interface AuthValidationResult {
  valid: boolean;
  email: string;
  issue: "invalid_email" | "invalid_password" | null;
}

const emailPattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function validateCredentials(email: unknown, password: unknown): AuthValidationResult {
  if (typeof email !== "string" || !emailPattern.test(email.trim())) {
    return { valid: false, email: "", issue: "invalid_email" };
  }

  if (typeof password !== "string" || password.length < 12 || password.length > 128) {
    return { valid: false, email: email.trim().toLowerCase(), issue: "invalid_password" };
  }

  return { valid: true, email: email.trim().toLowerCase(), issue: null };
}
