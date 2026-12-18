export interface AccountProfileInput {
  firstName: string;
  lastName: string;
  postcode: string;
}

export interface AccountProfileValidation {
  valid: boolean;
  value: AccountProfileInput;
  issue: "invalid_name" | "invalid_postcode" | null;
}

const namePattern = /^[\p{L}][\p{L}\p{M}'’ -]*$/u;

export function validateAccountProfileInput(
  firstName: unknown,
  lastName: unknown,
  postcode: unknown
): AccountProfileValidation {
  if (typeof firstName !== "string" || typeof lastName !== "string") {
    return { valid: false, value: { firstName: "", lastName: "", postcode: "" }, issue: "invalid_name" };
  }

  const first = firstName.trim().replace(/\s+/gu, " ");
  const last = lastName.trim().replace(/\s+/gu, " ");
  if (
    first.length < 1 || first.length > 60 || !namePattern.test(first) ||
    last.length < 1 || last.length > 60 || !namePattern.test(last)
  ) {
    return { valid: false, value: { firstName: first, lastName: last, postcode: "" }, issue: "invalid_name" };
  }

  if (typeof postcode !== "string" || !/^\d{4}$/.test(postcode.trim())) {
    return { valid: false, value: { firstName: first, lastName: last, postcode: "" }, issue: "invalid_postcode" };
  }

  return {
    valid: true,
    value: { firstName: first, lastName: last, postcode: postcode.trim() },
    issue: null
  };
}
