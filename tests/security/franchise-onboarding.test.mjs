import test from "node:test";
import assert from "node:assert/strict";
import { validateFranchisePatch } from "../../supabase/functions/_shared/franchise-validation.mjs";

const validPatch = () => ({
  primary_name: "North Sydney",
  secondary_name: "Bears",
  abbreviation: "NSB",
  primary_colour: "#173D2A",
  secondary_colour: "#B7F000"
});

test("accepts a valid franchise identity patch and normalises colours", () => {
  const result = validateFranchisePatch(validPatch());
  assert.equal(result.valid, true);
  assert.equal(result.value.primary_colour, "#173D2A");
});

test("rejects non-object request bodies", () => {
  assert.equal(validateFranchisePatch([]).issue, "invalid_body");
  assert.equal(validateFranchisePatch(null).issue, "invalid_body");
});

test("rejects fields outside the database allow-list", () => {
  const patch = { ...validPatch(), user_id: "attacker-controlled" };
  assert.equal(validateFranchisePatch(patch).issue, "unsupported_fields");
});

test("rejects invalid abbreviations and colours", () => {
  assert.equal(validateFranchisePatch({ ...validPatch(), abbreviation: "NS" }).issue, "invalid_abbreviation");
  assert.equal(validateFranchisePatch({ ...validPatch(), primary_colour: "red" }).issue, "invalid_colour");
});

test("rejects duplicate primary and secondary colours", () => {
  const patch = validPatch();
  patch.secondary_colour = patch.primary_colour.toLowerCase();
  assert.equal(validateFranchisePatch(patch).issue, "duplicate_primary_secondary_colours");
});

test("rejects empty or overlength names", () => {
  assert.equal(validateFranchisePatch({ ...validPatch(), primary_name: " " }).issue, "invalid_name");
  assert.equal(validateFranchisePatch({ ...validPatch(), secondary_name: "B".repeat(61) }).issue, "invalid_name");
});
