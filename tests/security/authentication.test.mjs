import test from "node:test";
import assert from "node:assert/strict";
import { validateCredentials } from "../../frontend/core/identity/auth.validation.ts";

test("normalises email addresses for account operations", () => {
  const result = validateCredentials("  User@Example.com  ", "correct horse battery staple");
  assert.equal(result.valid, true);
  assert.equal(result.email, "user@example.com");
  assert.equal(result.issue, null);
});

test("rejects malformed email addresses", () => {
  assert.equal(validateCredentials("not-an-email", "correct horse battery staple").issue, "invalid_email");
});

test("rejects passwords shorter than the client policy", () => {
  assert.equal(validateCredentials("user@example.com", "short").issue, "invalid_password");
});

test("rejects passwords longer than the bounded client policy", () => {
  assert.equal(validateCredentials("user@example.com", "x".repeat(129)).issue, "invalid_password");
});

test("does not accept non-string credentials", () => {
  assert.equal(validateCredentials(null, "correct horse battery staple").issue, "invalid_email");
  assert.equal(validateCredentials("user@example.com", null).issue, "invalid_password");
});
