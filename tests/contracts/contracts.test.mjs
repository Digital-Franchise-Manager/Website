import test from "node:test";
import assert from "node:assert/strict";
import {
  isApiErrorCode,
  isIdempotencyKey,
  isRecord,
  isWithinConfiguredBodyLimit,
  validateFranchiseDisplayName
} from "../../packages/contracts/dist/index.js";

test("recognises safe stable API error codes", () => {
  assert.equal(isApiErrorCode("UNAUTHENTICATED"), true);
  assert.equal(isApiErrorCode("INTERNAL_ERROR"), true);
  assert.equal(isApiErrorCode("SQL_ERROR_DETAILS"), false);
});

test("accepts object records but rejects arrays and null", () => {
  assert.equal(isRecord({ value: true }), true);
  assert.equal(isRecord([]), false);
  assert.equal(isRecord(null), false);
});

test("requires a non-empty idempotency key", () => {
  assert.equal(isIdempotencyKey("request-123"), true);
  assert.equal(isIdempotencyKey("  "), false);
  assert.equal(isIdempotencyKey(undefined), false);
});

test("checks payload size against runtime configuration", () => {
  assert.equal(isWithinConfiguredBodyLimit(512, 1024), true);
  assert.equal(isWithinConfiguredBodyLimit(1025, 1024), false);
  assert.equal(isWithinConfiguredBodyLimit(-1, 1024), false);
  assert.equal(isWithinConfiguredBodyLimit(10, -1), false);
  assert.equal(isWithinConfiguredBodyLimit(10.5, 1024), false);
});

test("validates and normalises franchise display names", () => {
  assert.deepEqual(validateFranchiseDisplayName("  South   Coast FC  "), {
    valid: true,
    normalised: "South Coast FC"
  });
  assert.equal(validateFranchiseDisplayName("AB").issue, "too_short");
  assert.equal(validateFranchiseDisplayName("A".repeat(49)).issue, "too_long");
  assert.deepEqual(validateFranchiseDisplayName(""), {
    valid: false,
    normalised: "",
    issue: "required"
  });
  assert.equal(validateFranchiseDisplayName("Club<script>").issue, "invalid_characters");
  assert.equal(validateFranchiseDisplayName("Café United").valid, true);
  assert.equal(validateFranchiseDisplayName(null).issue, "required");
});
