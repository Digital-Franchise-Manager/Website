import test from "node:test";
import assert from "node:assert/strict";
import { validateRegistrationCredentials } from "../../frontend/core/identity/auth.validation.ts";

const valid = (dateOfBirth, password = "Secure-pass-8!") => validateRegistrationCredentials(
  "dfm-test@example.com", password, "Alex Smith", "2560", dateOfBirth,
  "North Sydney", "Bears", "#173D2A", "#B7F000"
);

test("accepts a valid DOB at and after the supported lower boundary", () => {
  assert.equal(valid("1900-01-01").valid, true);
  assert.equal(valid("1994-04-12").valid, true);
});

test("rejects DOB values before 1900", () => {
  assert.equal(valid("1899-12-31").issue, "invalid_date_of_birth");
});

test("rejects impossible and future DOB values", () => {
  assert.equal(valid("1994-02-30").issue, "invalid_date_of_birth");
  const future = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  assert.equal(valid(future).issue, "invalid_date_of_birth");
});

test("enforces the live Supabase password complexity policy", () => {
  assert.equal(valid("1994-04-12", "lowercase8!").issue, "invalid_password");
  assert.equal(valid("1994-04-12", "UPPERCASE8!").issue, "invalid_password");
  assert.equal(valid("1994-04-12", "NoNumber!").issue, "invalid_password");
  assert.equal(valid("1994-04-12", "NoSpecial8").issue, "invalid_password");
  assert.equal(valid("1994-04-12", "Secure-pass-8!").valid, true);
});

test("requires franchise location and mascot names and valid distinct core colours", () => {
  assert.equal(valid("1994-04-12").valid, true);
  assert.equal(validateRegistrationCredentials("dfm-test@example.com", "Secure-pass-8!", "Alex Smith", "2560", "1994-04-12", "", "Bears", "#173D2A", "#B7F000").issue, "invalid_franchise_name");
  assert.equal(validateRegistrationCredentials("dfm-test@example.com", "Secure-pass-8!", "Alex Smith", "2560", "1994-04-12", "North Sydney", "Bears", "#173D2A", "#173d2a").issue, "duplicate_franchise_colours");
  assert.equal(validateRegistrationCredentials("dfm-test@example.com", "Secure-pass-8!", "Alex Smith", "2560", "1994-04-12", "North Sydney", "Bears", "#173D2A", "#B7F000", "green", "").issue, "invalid_franchise_colour");
});

test("accepts optional tertiary and accent colours when valid", () => {
  const result = validateRegistrationCredentials("dfm-test@example.com", "Secure-pass-8!", "Alex Smith", "2560", "1994-04-12", "North Sydney", "Bears", "#173D2A", "#B7F000", "#FFFFFF", "#FF6600");
  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.franchiseTertiaryColour, "#FFFFFF");
    assert.equal(result.franchiseAccentColour, "#FF6600");
  }
});
