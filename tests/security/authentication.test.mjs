import test from "node:test";
import assert from "node:assert/strict";
import {
  validateRegistrationCredentials,
  validateSignInCredentials
} from "../../frontend/core/identity/auth.validation.ts";

test("normalises email addresses for account operations", () => {
  const result = validateRegistrationCredentials("  User@Example.com  ", "correct horse battery staple");
  assert.equal(result.valid, true);
  assert.equal(result.email, "user@example.com");
  assert.equal(result.issue, null);
});

test("rejects malformed email addresses", () => {
  assert.equal(validateSignInCredentials("not-an-email", "password").issue, "invalid_email");
});

test("new registrations require a 12-character minimum password", () => {
  assert.equal(validateRegistrationCredentials("user@example.com", "short").issue, "invalid_password");
});

test("existing users can sign in with previously valid shorter passwords", () => {
  assert.equal(validateSignInCredentials("user@example.com", "legacy7").valid, true);
});

test("rejects passwords longer than the bounded client policy", () => {
  assert.equal(validateSignInCredentials("user@example.com", "x".repeat(129)).issue, "invalid_password");
  assert.equal(validateRegistrationCredentials("user@example.com", "x".repeat(129)).issue, "invalid_password");
});

test("does not accept non-string credentials", () => {
  assert.equal(validateRegistrationCredentials(null, "correct horse battery staple").issue, "invalid_email");
  assert.equal(validateSignInCredentials("user@example.com", null).issue, "invalid_password");
});
