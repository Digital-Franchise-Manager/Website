import test from "node:test";
import assert from "node:assert/strict";
import { validateRegistrationCredentials, validateSignInCredentials } from "../../frontend/core/identity/auth.validation.ts";

const validSignup = (password = "Secure-pass-8!") =>
  validateRegistrationCredentials("User@Example.com", password, "Alex Smith", "2560", "1994-04-12");

test("normalises email addresses for account operations", () => {
  const result = validSignup();
  assert.equal(result.valid, true);
  assert.equal(result.email, "user@example.com");
  assert.equal(result.issue, null);
});

test("rejects malformed email addresses", () => {
  assert.equal(validateSignInCredentials("not-an-email", "password").issue, "invalid_email");
});

test("new registrations enforce the live Supabase password complexity policy", () => {
  assert.equal(validSignup("short7").issue, "invalid_password");
  assert.equal(validSignup("lowercase8!").issue, "invalid_password");
  assert.equal(validSignup("UPPERCASE8!").issue, "invalid_password");
  assert.equal(validSignup("NoNumber!").issue, "invalid_password");
  assert.equal(validSignup("NoSpecial8").issue, "invalid_password");
  assert.equal(validSignup("Secure-pass-8!").valid, true);
});

test("existing users can sign in with previously valid shorter passwords", () => {
  assert.equal(validateSignInCredentials("user@example.com", "legacy7").valid, true);
});

test("rejects passwords longer than 128 characters", () => {
  assert.equal(validateSignInCredentials("user@example.com", "x".repeat(129)).issue, "invalid_password");
  assert.equal(validSignup("x".repeat(129)).issue, "invalid_password");
});

test("validates registration name, postcode and date fields", () => {
  assert.equal(validSignup().valid, true);
  assert.equal(validateRegistrationCredentials("user@example.com", "Secure-pass-8!", "Alex", "2560", "1994-04-12").issue, "invalid_full_name");
  assert.equal(validateRegistrationCredentials("user@example.com", "Secure-pass-8!", "Alex Smith", "256", "1994-04-12").issue, "invalid_postcode");
  assert.equal(validateRegistrationCredentials("user@example.com", "Secure-pass-8!", "Alex Smith", "2560", "2099-01-01").issue, "invalid_date_of_birth");
  assert.equal(validateRegistrationCredentials("user@example.com", "Secure-pass-8!", "Alex Smith", "2560", "1994-02-30").issue, "invalid_date_of_birth");
});

test("does not accept non-string credentials", () => {
  assert.equal(validateRegistrationCredentials(null, "Secure-pass-8!", "Alex Smith", "2560", "1994-04-12").issue, "invalid_email");
  assert.equal(validateSignInCredentials("user@example.com", null).issue, "invalid_password");
});
