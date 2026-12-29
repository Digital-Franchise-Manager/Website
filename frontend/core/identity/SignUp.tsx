import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { validateRegistrationCredentials } from "./auth.validation";
type Props = { onBackToSignIn: () => void };
export default function SignUp({ onBackToSignIn }: Props) {
  const { signUp, verifyEmail, resendEmailCode } = useAuth();
  const [fullName, setFullName] = useState(""); const [postcode, setPostcode] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState(""); const [email, setEmail] = useState("");
  const [password, setPassword] = useState(""); const [confirmation, setConfirmation] = useState("");
  const [franchisePrimaryName, setFranchisePrimaryName] = useState("");
  const [franchiseSecondaryName, setFranchiseSecondaryName] = useState("");
  const [franchisePrimaryColour, setFranchisePrimaryColour] = useState("#173D2A");
  const [franchiseSecondaryColour, setFranchiseSecondaryColour] = useState("#B7F000");
  const [franchiseTertiaryColour, setFranchiseTertiaryColour] = useState("");
  const [franchiseAccentColour, setFranchiseAccentColour] = useState("");
  const [error, setError] = useState<string | null>(null); const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [resendSeconds, setResendSeconds] = useState(30);

  useEffect(() => {
    if (!pendingVerification || resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds(value => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [pendingVerification, resendSeconds]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setMessage(null);
    const v = validateRegistrationCredentials(email, password, fullName, postcode, dateOfBirth, franchisePrimaryName, franchiseSecondaryName, franchisePrimaryColour, franchiseSecondaryColour, franchiseTertiaryColour, franchiseAccentColour);
    if (!v.valid) {
      const messages = {
        invalid_email: "Enter a valid email address.",
        invalid_password: "Password must be 8–128 characters and include a lowercase letter, uppercase letter, number and special character.",
        invalid_full_name: "Enter your first name and last name using valid characters.",
        invalid_postcode: "Enter a valid four-digit Australian postcode.",
        invalid_date_of_birth: "Enter a valid date of birth on or after 1 January 1900 that is not in the future.",
        invalid_franchise_name: "Enter both franchise names (maximum 60 characters each).",
        invalid_franchise_colour: "Choose valid franchise colours.",
        duplicate_franchise_colours: "Your primary and secondary franchise colours must be different."
      };
      setError(messages[v.issue ?? "invalid_email"]); return;
    }
    if (password !== confirmation) { setError("The password confirmation does not match."); return; }
    setBusy(true);
    const result = await signUp(v.email, password, {
      fullName: v.fullName, postcode: v.postcode, dateOfBirth: v.dateOfBirth,
      franchisePrimaryName: v.franchisePrimaryName, franchiseSecondaryName: v.franchiseSecondaryName,
      franchisePrimaryColour: v.franchisePrimaryColour, franchiseSecondaryColour: v.franchiseSecondaryColour,
      ...(v.franchiseTertiaryColour ? { franchiseTertiaryColour: v.franchiseTertiaryColour } : {}),
      ...(v.franchiseAccentColour ? { franchiseAccentColour: v.franchiseAccentColour } : {})
    });
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    if (result.needsEmailConfirmation) {
      setEmail(v.email);
      setPendingVerification(true);
      setResendSeconds(30);
      setMessage("Your six-digit verification code has been sent.");
    } else {
      setMessage("Your account is registered. You can now sign in.");
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setMessage(null);
    if (!/^\d{6}$/.test(verificationCode)) { setError("Enter the six-digit code from your email."); return; }
    setBusy(true);
    // Set the destination before Supabase emits the signed-in auth event.
    // App reads the current path when it mounts the authenticated workspace.
    const previousPath = window.location.pathname;
    window.history.replaceState(window.history.state, "", "/hq/logo-studio");
    const result = await verifyEmail(email, verificationCode);
    setBusy(false);
    if (result.error) {
      window.history.replaceState(window.history.state, "", previousPath);
      setError(result.error);
      return;
    }
    setMessage("Email verified. Opening your Logo Design Studio…");
  }

  async function handleResend() {
    setError(null); setMessage(null); setBusy(true);
    const result = await resendEmailCode(email);
    setBusy(false);
    if (result.error) { setError(result.error); return; }
    setVerificationCode("");
    setResendSeconds(30);
    setMessage("A new six-digit verification code has been sent.");
  }

  const colourInputStyle = { width: "100%", minHeight: "48px", padding: "5px", borderRadius: "8px", cursor: "pointer", background: "transparent" } as const;
  if (pendingVerification) return <section className="auth-panel auth-verification" aria-labelledby="verify-email-title">
    <p className="eyebrow">ACCOUNT VERIFICATION</p>
    <h2 id="verify-email-title">Verify your email</h2>
    <p className="auth-description">We've sent a six-digit verification code to:</p>
    <p className="auth-verification-address">{email}</p>
    <form className="auth-form" onSubmit={handleVerify} noValidate>
      <label htmlFor="dfm-verification-code">SIX-DIGIT VERIFICATION CODE</label>
      <input id="dfm-verification-code" className="auth-verification-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={verificationCode} onChange={event => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))} aria-describedby="dfm-verification-help" required/>
      <p id="dfm-verification-help" className="field-help">Enter the code exactly as it appears in your DFM verification email.</p>
      {error ? <p className="field-error" role="alert">{error}</p> : null}
      {message ? <p className="field-help" role="status">{message}</p> : null}
      <button className="primary-action" type="submit" disabled={busy || verificationCode.length !== 6}>{busy ? "VERIFYING…" : "VERIFY ACCOUNT"}</button>
    </form>
    <div className="auth-verification-resend">
      {resendSeconds > 0 ? <p className="field-help">You can request another code in {resendSeconds}s.</p> : <button type="button" className="auth-resend-button" onClick={() => void handleResend()} disabled={busy}>Resend verification code</button>}
    </div>
    <p className="auth-switch">Wrong email address? <button type="button" onClick={() => { setPendingVerification(false); setVerificationCode(""); setError(null); setMessage(null); }}>Return to registration</button></p>
  </section>;

  return <section className="auth-panel" aria-labelledby="sign-up-title">
    <p className="eyebrow">ACCOUNT REGISTRATION</p><h2 id="sign-up-title">Create your DFM account</h2>
    <p className="auth-description">Enter your details, set your franchise identity and register with an email address you can verify.</p>
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="register-full-name">Full name</label><input id="register-full-name" type="text" autoComplete="name" value={fullName} onChange={e => setFullName(e.target.value)} required maxLength={121}/>
      <label htmlFor="register-postcode">Australian postcode</label><input id="register-postcode" inputMode="numeric" autoComplete="postal-code" value={postcode} onChange={e => setPostcode(e.target.value.replace(/\D/g, "").slice(0,4))} required minLength={4} maxLength={4}/>
      <label htmlFor="register-date-of-birth">Date of birth</label><input id="register-date-of-birth" type="date" autoComplete="bday" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} required min="1900-01-01" max={new Date().toISOString().slice(0,10)}/>
      <label htmlFor="register-email">Email address</label><input id="register-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254}/>
      <label htmlFor="register-password">Password</label><input id="register-password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} maxLength={128} aria-describedby="register-password-help"/>
      <label htmlFor="register-confirm-password">Confirm password</label><input id="register-confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} required minLength={8} maxLength={128}/>
      <p id="register-password-help" className="field-help">Use 8–128 characters with at least one lowercase letter, uppercase letter, number and special character.</p>
      <fieldset className="auth-franchise-fields">
        <legend>FRANCHISE IDENTITY</legend>
        <label htmlFor="register-franchise-primary-name">Franchise primary name (location)</label>
        <input id="register-franchise-primary-name" value={franchisePrimaryName} onChange={e => setFranchisePrimaryName(e.target.value)} maxLength={60} placeholder="e.g. North Sydney" required/>
        <label htmlFor="register-franchise-secondary-name">Franchise secondary name (mascot)</label>
        <input id="register-franchise-secondary-name" value={franchiseSecondaryName} onChange={e => setFranchiseSecondaryName(e.target.value)} maxLength={60} placeholder="e.g. Bears" required/>
        <label htmlFor="register-franchise-primary-colour">Franchise primary colour</label>
        <div className="franchise-colour-control">
          <input id="register-franchise-primary-colour" type="color" value={franchisePrimaryColour} onChange={e => setFranchisePrimaryColour(e.target.value.toUpperCase())} aria-label="Choose franchise primary colour" style={colourInputStyle} required/>
          <output htmlFor="register-franchise-primary-colour">{franchisePrimaryColour}</output>
        </div>
        <label htmlFor="register-franchise-secondary-colour">Franchise secondary colour</label>
        <div className="franchise-colour-control">
          <input id="register-franchise-secondary-colour" type="color" value={franchiseSecondaryColour} onChange={e => setFranchiseSecondaryColour(e.target.value.toUpperCase())} aria-label="Choose franchise secondary colour" style={colourInputStyle} required/>
          <output htmlFor="register-franchise-secondary-colour">{franchiseSecondaryColour}</output>
        </div>
        <label htmlFor="register-franchise-tertiary-colour">Franchise tertiary colour (optional)</label>
        <div className="franchise-colour-control">
          <input id="register-franchise-tertiary-colour" type="color" value={franchiseTertiaryColour || "#FFFFFF"} onChange={e => setFranchiseTertiaryColour(e.target.value.toUpperCase())} aria-label="Choose optional franchise tertiary colour" style={colourInputStyle}/>
          <output htmlFor="register-franchise-tertiary-colour">{franchiseTertiaryColour || "Not selected"}</output>
        </div>
        <label htmlFor="register-franchise-accent-colour">Franchise accent colour (optional)</label>
        <div className="franchise-colour-control">
          <input id="register-franchise-accent-colour" type="color" value={franchiseAccentColour || "#FFFFFF"} onChange={e => setFranchiseAccentColour(e.target.value.toUpperCase())} aria-label="Choose optional franchise accent colour" style={colourInputStyle}/>
          <output htmlFor="register-franchise-accent-colour">{franchiseAccentColour || "Not selected"}</output>
        </div>
        <p className="field-help">Tap each colour swatch to open your device's colour picker. Primary and secondary colours must be different. Tertiary and accent colours are optional.</p>
      </fieldset>
      {error ? <p className="field-error" role="alert">{error}</p> : null}{message ? <p className="field-help" role="status">{message}</p> : null}
      <button className="primary-action" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="auth-switch">Already registered? <button type="button" onClick={onBackToSignIn}>Return to sign in</button></p>
  </section>;
}