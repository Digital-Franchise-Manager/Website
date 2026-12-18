export function validateAccountProfile(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false, issue: "invalid_body" };
  if (Object.keys(value).some((key) => !["first_name", "last_name", "postcode"].includes(key))) {
    return { valid: false, issue: "unsupported_fields" };
  }
  const namePattern = /^[\p{L}][\p{L}\p{M}'’ -]*$/u;
  for (const key of ["first_name", "last_name"]) {
    if (typeof value[key] !== "string") return { valid: false, issue: "invalid_name" };
    const name = value[key].trim().replace(/\s+/gu, " ");
    if (name.length < 1 || name.length > 60 || !namePattern.test(name)) return { valid: false, issue: "invalid_name" };
    value[key] = name;
  }
  if (typeof value.postcode !== "string" || !/^\d{4}$/.test(value.postcode.trim())) {
    return { valid: false, issue: "invalid_postcode" };
  }
  value.postcode = value.postcode.trim();
  return { valid: true, value };
}
