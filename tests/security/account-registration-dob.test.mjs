import test from "node:test";
import assert from "node:assert/strict";
import { validateRegistrationCredentials } from "../../frontend/core/identity/auth.validation.ts";

const valid = (dateOfBirth) => validateRegistrationCredentials(
  "dfm-test@example.com",
  "secure-pass-8",
  "Alex Smith",
  "2560",
  dateOfBirth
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
