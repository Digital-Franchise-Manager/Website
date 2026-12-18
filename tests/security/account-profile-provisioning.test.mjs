import test from "node:test";
import assert from "node:assert/strict";
import { validateAccountProfile } from "../../supabase/functions/_shared/account-profile-validation.mjs";

const validProfile = () => ({
  first_name: "Māia",
  last_name: "O'Connor-Smith",
  postcode: "2560"
});

test("accepts valid Unicode names and a four-digit Australian postcode", () => {
  const result = validateAccountProfile(validProfile());
  assert.equal(result.valid, true);
  assert.equal(result.value.first_name, "Māia");
  assert.equal(result.value.postcode, "2560");
});

test("normalises surrounding and repeated whitespace", () => {
  const result = validateAccountProfile({ first_name: "  Alex   James ", last_name: "Smith", postcode: "2000" });
  assert.equal(result.valid, true);
  assert.equal(result.value.first_name, "Alex James");
});

test("rejects unsupported ownership or privilege fields", () => {
  assert.equal(validateAccountProfile({ ...validProfile(), user_id: "attacker-selected" }).issue, "unsupported_fields");
});

test("rejects missing, malformed and overlength names", () => {
  assert.equal(validateAccountProfile({ ...validProfile(), first_name: "" }).issue, "invalid_name");
  assert.equal(validateAccountProfile({ ...validProfile(), last_name: "Name123" }).issue, "invalid_name");
  assert.equal(validateAccountProfile({ ...validProfile(), first_name: "A".repeat(61) }).issue, "invalid_name");
});

test("rejects non-four-digit postcodes", () => {
  assert.equal(validateAccountProfile({ ...validProfile(), postcode: "ABC" }).issue, "invalid_postcode");
  assert.equal(validateAccountProfile({ ...validProfile(), postcode: "12345" }).issue, "invalid_postcode");
});

test("rejects invalid request body types", () => {
  assert.equal(validateAccountProfile(null).issue, "invalid_body");
  assert.equal(validateAccountProfile([]).issue, "invalid_body");
});
