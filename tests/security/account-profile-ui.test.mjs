import test from "node:test";
import assert from "node:assert/strict";
import { validateAccountProfileInput } from "../../frontend/core/identity/profile.validation.ts";

test("accepts valid Unicode account names and four-digit postcode", () => {
  const result = validateAccountProfileInput("Māia", "O'Connor-Smith", "2560");
  assert.equal(result.valid, true);
  assert.deepEqual(result.value, { firstName: "Māia", lastName: "O'Connor-Smith", postcode: "2560" });
});

test("normalises names and postcode whitespace", () => {
  const result = validateAccountProfileInput("  Alex   James ", " Smith ", " 2000 ");
  assert.equal(result.valid, true);
  assert.equal(result.value.firstName, "Alex James");
  assert.equal(result.value.postcode, "2000");
});

test("rejects missing, invalid and overlength names", () => {
  assert.equal(validateAccountProfileInput("", "Smith", "2000").issue, "invalid_name");
  assert.equal(validateAccountProfileInput("Alex2", "Smith", "2000").issue, "invalid_name");
  assert.equal(validateAccountProfileInput("A".repeat(61), "Smith", "2000").issue, "invalid_name");
});

test("rejects postcodes outside the four-digit Australian format", () => {
  assert.equal(validateAccountProfileInput("Alex", "Smith", "ABC").issue, "invalid_postcode");
  assert.equal(validateAccountProfileInput("Alex", "Smith", "12345").issue, "invalid_postcode");
});

test("rejects non-string fields", () => {
  assert.equal(validateAccountProfileInput(null, "Smith", "2000").issue, "invalid_name");
  assert.equal(validateAccountProfileInput("Alex", "Smith", null).issue, "invalid_postcode");
});
