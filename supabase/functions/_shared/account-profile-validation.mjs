export function validateAccountProfile(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false, issue: "invalid_body" };
  if (Object.keys(value).some((key) => !["first_name", "last_name", "postcode", "date_of_birth"].includes(key))) return { valid: false, issue: "unsupported_fields" };
  const namePattern = /^[\p{L}][\p{L}\p{M}'’ -]*$/u;
  for (const key of ["first_name", "last_name"]) {
    if (typeof value[key] !== "string") return { valid: false, issue: "invalid_name" };
    const name = value[key].trim().replace(/\s+/gu, " ");
    if (name.length < 1 || name.length > 60 || !namePattern.test(name)) return { valid: false, issue: "invalid_name" };
    value[key] = name;
  }
  if (typeof value.postcode !== "string" || !/^\d{4}$/.test(value.postcode.trim())) return { valid: false, issue: "invalid_postcode" };
  value.postcode = value.postcode.trim();
  if (typeof value.date_of_birth !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.date_of_birth)) return { valid: false, issue: "invalid_date_of_birth" };
  const dob = new Date(value.date_of_birth + "T00:00:00.000Z");
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  if (!Number.isFinite(dob.getTime()) || dob.toISOString().slice(0, 10) !== value.date_of_birth || dob.getTime() > todayUtc || dob.getTime() < Date.UTC(1900, 0, 1)) return { valid: false, issue: "invalid_date_of_birth" };
  return { valid: true, value };
}
