import { useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { validateRegistrationCredentials } from "./auth.validation";
type Props = { onBackToSignIn: () => void };
export default function SignUp({ onBackToSignIn }: Props) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState(""); const [postcode, setPostcode] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState(""); const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null); const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setMessage(null);
    const v = validateRegistrationCredentials(email, password, fullName, postcode, dateOfBirth);
    if (!v.valid) {
      const messages = { invalid_email: "Enter a valid email address.", invalid_password: "Choose a password containing between 8 and 128 characters.", invalid_full_name: "Enter your first name and last name using valid characters.", invalid_postcode: "Enter a valid four-digit Australian postcode.", invalid_date_of_birth: "Enter a valid date of birth on or after 1 January 1900 that is not in the future." };
      setError(messages[v.issue ?? "invalid_email"]); return;
    }
    if (password !== confirmation) { setError("The password confirmation does not match."); return; }
    setBusy(true);
    const result = await signUp(v.email, password, { fullName: v.fullName, postcode: v.postcode, dateOfBirth: v.dateOfBirth });
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setMessage(result.needsEmailConfirmation ? "Account request received. Check your email and confirm your address before signing in." : "Your account is registered. You can now sign in.");
  }
  return <section className="auth-panel" aria-labelledby="sign-up-title">
    <p className="eyebrow">ACCOUNT REGISTRATION</p><h2 id="sign-up-title">Create your DFM account</h2>
    <p className="auth-description">Enter your details and register with an email address you can verify. Do not reuse a password from another service.</p>
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="register-full-name">Full name</label><input id="register-full-name" type="text" autoComplete="name" value={fullName} onChange={e => setFullName(e.target.value)} required maxLength={121}/>
      <label htmlFor="register-postcode">Australian postcode</label><input id="register-postcode" inputMode="numeric" autoComplete="postal-code" value={postcode} onChange={e => setPostcode(e.target.value.replace(/\D/g, "").slice(0,4))} required minLength={4} maxLength={4}/>
      <label htmlFor="register-date-of-birth">Date of birth</label><input id="register-date-of-birth" type="date" autoComplete="bday" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} required min="1900-01-01" max={new Date().toISOString().slice(0,10)}/>
      <label htmlFor="register-email">Email address</label><input id="register-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254}/>
      <label htmlFor="register-password">Password</label><input id="register-password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128}/>
      <label htmlFor="register-confirm-password">Confirm password</label><input id="register-confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} required minLength={8} maxLength={128}/>
      <p className="field-help">Password must contain at least 8 characters.</p>
      {error ? <p className="field-error" role="alert">{error}</p> : null}{message ? <p className="field-help" role="status">{message}</p> : null}
      <button className="primary-action" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already registered? <button type="button" onClick={onBackToSignIn}>Return to sign in</button></p>
  </section>;
}
