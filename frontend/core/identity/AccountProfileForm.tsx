import { useState, type FormEvent } from "react";
import { supabase } from "./supabase.client";
import { useAuth } from "./AuthProvider";
import { validateAccountProfileInput } from "./profile.validation";

type Props = { onProvisioned: () => void };

export default function AccountProfileForm({ onProvisioned }: Props) {
  const { user } = useAuth();
  const metadata = user?.user_metadata ?? {};
  const fullName = typeof metadata.full_name === "string" ? metadata.full_name.trim().replace(/\s+/gu, " ") : "";
  const nameParts = fullName.split(" ");
  const [firstName, setFirstName] = useState(nameParts.length > 1 ? nameParts[0] : "");
  const [lastName, setLastName] = useState(nameParts.length > 1 ? nameParts.slice(1).join(" ") : "");
  const [postcode, setPostcode] = useState(typeof metadata.postcode === "string" ? metadata.postcode : "");
  const [dateOfBirth, setDateOfBirth] = useState(typeof metadata.date_of_birth === "string" ? metadata.date_of_birth : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const validation = validateAccountProfileInput(firstName, lastName, postcode);
    if (!validation.valid) {
      setError(validation.issue === "invalid_name"
        ? "Enter a valid first name and last name (up to 60 characters each)."
        : "Enter a valid four-digit Australian postcode.");
      return;
    }
    const dob = new Date(dateOfBirth + "T00:00:00.000Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || !Number.isFinite(dob.getTime()) || dob.toISOString().slice(0, 10) !== dateOfBirth || dateOfBirth > new Date().toISOString().slice(0, 10) || dateOfBirth < "1900-01-01") {
      setError("Enter a valid date of birth on or after 1 January 1900 that is not in the future.");
      return;
    }
    if (!supabase) {
      setError("Account services are not configured.");
      return;
    }

    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("account-profile-provisioning", {
        body: {
          first_name: validation.value.firstName,
          last_name: validation.value.lastName,
          postcode: validation.value.postcode,
          date_of_birth: dateOfBirth
        }
      });
      if (invokeError || !data || typeof data !== "object" || !("profile" in data)) {
        setError("Your profile could not be saved. Confirm your email and any required additional verification, then try again.");
        return;
      }
      onProvisioned();
    } catch {
      setError("Your profile could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="profile-setup-title">
      <p className="eyebrow">ACCOUNT PROFILE</p>
      <h2 id="profile-setup-title">Complete your DFM profile</h2>
      <p className="auth-description">
        Review your registration details to establish your private DFM profile. Your profile is linked to your authenticated account; you cannot choose or submit another user's account ID.
      </p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <p className="field-help">Your date of birth from registration will be saved to your private DFM account profile.</p>
        <label htmlFor="profile-first-name">First name</label>
        <input id="profile-first-name" value={firstName} onChange={(event) => setFirstName(event.target.value)}
          autoComplete="given-name" maxLength={60} required />
        <label htmlFor="profile-last-name">Last name</label>
        <input id="profile-last-name" value={lastName} onChange={(event) => setLastName(event.target.value)}
          autoComplete="family-name" maxLength={60} required />
        <label htmlFor="profile-date-of-birth">Date of birth</label>
        <input id="profile-date-of-birth" type="date" autoComplete="bday" value={dateOfBirth} onChange={(event) => setDateOfBirth(event.target.value)} min="1900-01-01" max={new Date().toISOString().slice(0, 10)} required />
        <label htmlFor="profile-postcode">Australian postcode</label>
        <input id="profile-postcode" inputMode="numeric" autoComplete="postal-code" value={postcode}
          onChange={(event) => setPostcode(event.target.value.replace(/\D/g, "").slice(0, 4))}
          maxLength={4} minLength={4} required />
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <button className="primary-action" type="submit" disabled={busy}>
          {busy ? "Saving profile…" : "Complete profile"}
        </button>
      </form>
    </section>
  );
}
