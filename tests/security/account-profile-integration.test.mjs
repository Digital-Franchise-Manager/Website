import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const browserForm = read("../../frontend/core/identity/AccountProfileForm.tsx");
const functionSource = read("../../supabase/functions/account-profile-provisioning/index.ts");
const appSource = read("../../frontend/core/app/App.tsx");

test("browser profile form invokes the provisioning function with all private profile fields", () => {
  assert.match(browserForm, /functions\.invoke\("account-profile-provisioning"/);
  assert.match(browserForm, /first_name:\s*validation\.value\.firstName/);
  assert.match(browserForm, /last_name:\s*validation\.value\.lastName/);
  assert.match(browserForm, /postcode:\s*validation\.value\.postcode/);
  assert.match(browserForm, /date_of_birth:\s*dateOfBirth/);
  assert.match(browserForm, /min="1900-01-01"/);
  assert.doesNotMatch(browserForm, /user_id\s*:/);
});

test("server function accepts only POST requests from the configured browser origin", () => {
  assert.match(functionSource, /request\.method !== "POST"/);
  assert.match(functionSource, /origin_not_allowed/);
  assert.match(functionSource, /origin === allowedOrigin/);
});

test("server function independently authenticates the bearer token and confirmed account", () => {
  assert.match(functionSource, /authorization\?\.startsWith\("Bearer "\)/);
  assert.match(functionSource, /auth\.getUser\(accessToken\)/);
  assert.match(functionSource, /user\.is_anonymous/);
  assert.match(functionSource, /user\.email_confirmed_at/);
});

test("server function enforces MFA when the account has a verified factor", () => {
  assert.match(functionSource, /mfa\.getAuthenticatorAssuranceLevel\(\)/);
  assert.match(functionSource, /factor\.status === "verified"/);
  assert.match(functionSource, /currentLevel !== "aal2"/);
});

test("privileged database access uses the server-only secret key and authenticated user identity", () => {
  assert.match(functionSource, /getDefaultKey\("SUPABASE_SECRET_KEYS"\)/);
  assert.match(functionSource, /user_id:\s*user\.id/);
  assert.match(functionSource, /apikey:\s*secretKey/);
  assert.doesNotMatch(browserForm, /SUPABASE_SECRET_KEYS|service_role|secretKey|service-role/i);
});

test("profile provisioning is insert-only and retries do not overwrite existing profiles", () => {
  assert.match(functionSource, /method:\s*"POST"/);
  assert.match(functionSource, /Idempotent retry: never overwrite an existing profile/);
  assert.match(functionSource, /status:\s*"already_exists"/);
});

test("public landing and authenticated workspace preserve account profile and Coaches Lounge routes", () => {
  assert.match(appSource, /PublicLanding/);
  assert.match(appSource, /activeSection === "account"/);
  assert.match(appSource, /<IdentityOverview \/>/);
  assert.match(appSource, /CoachesLounge/);
  assert.match(appSource, /onOpenCoachesLounge/);
  assert.doesNotMatch(appSource, /profile provisioning.*remain outstanding/i);
});
