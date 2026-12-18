const allowedKeys = new Set([
  "primary_name",
  "secondary_name",
  "abbreviation",
  "primary_colour",
  "secondary_colour",
  "tertiary_colour",
  "accent_colour"
]);

const namePattern = /[A-Za-z0-9]/;
const colourPattern = /^#[0-9A-Fa-f]{6}$/;

export function validateFranchisePatch(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { valid: false, issue: "invalid_body" };
  }

  const keys = Object.keys(value);
  if (keys.some((key) => !allowedKeys.has(key))) {
    return { valid: false, issue: "unsupported_fields" };
  }

  for (const key of ["primary_name", "secondary_name"]) {
    if (typeof value[key] !== "string") {
      return { valid: false, issue: "invalid_name" };
    }
    const normalised = value[key].trim().replace(/\\s+/g, " ");
    if (normalised.length < 1 || normalised.length > 60 || !namePattern.test(normalised)) {
      return { valid: false, issue: "invalid_name" };
    }
    value[key] = normalised;
  }

  if (typeof value.abbreviation !== "string" || !/^[A-Z]{3,4}$/.test(value.abbreviation)) {
    return { valid: false, issue: "invalid_abbreviation" };
  }

  for (const key of ["primary_colour", "secondary_colour"]) {
    if (typeof value[key] !== "string" || !colourPattern.test(value[key])) {
      return { valid: false, issue: "invalid_colour" };
    }
    value[key] = value[key].toUpperCase();
  }

  if (value.primary_colour.toLowerCase() === value.secondary_colour.toLowerCase()) {
    return { valid: false, issue: "duplicate_primary_secondary_colours" };
  }

  for (const key of ["tertiary_colour", "accent_colour"]) {
    if (value[key] !== undefined) {
      if (typeof value[key] !== "string" || !colourPattern.test(value[key])) {
        return { valid: false, issue: "invalid_colour" };
      }
      value[key] = value[key].toUpperCase();
    }
  }

  return { valid: true, value };
}
