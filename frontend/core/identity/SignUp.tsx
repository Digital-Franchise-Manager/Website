import { useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { validateRegistrationCredentials } from "./auth.validation";

type Props = { onBackToSignIn: () => void };

export default function SignUp({ onBackToSignIn }: Props) {
  const { signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    const validation = validateRegistrationCredentials(email, password);
    if (!validation.valid) {
      setError(validation.issue === "invalid_email"
        ? "Enter a valid email address."
        : "Choose a password containing between 12 and 128 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The password confirmation does not match.");
      return;
    }

    setBusy(true);
    const result = await signUp(validation.email, password);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setMessage(result.needsEmailConfirmation
      ? "Account request received. Check your email and confirm your address before signing in."
      : "Your account is registered. You can now sign in.");
  }

  return (
    <section className="auth-panel" aria-labelledby="sign-up-title">
      <p className="eyebrow">ACCOUNT REGISTRATION</p>
      <h2 id="sign-up-title">Create your DFM account</h2>
      <p className="auth-description">Register with an email address you can verify. Do not reuse a password from another service.</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="register-email">Email address</label>
        <input id="register-email" type="email" autoComplete="email" value={email}
          onChange={(event) => setEmail(event.target.value)} required maxLength={254} />
        <label htmlFor="register-password">Password</label>
        <input id="register-password" type="password" autoComplete="new-password" value={password}
          onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={128} />
        <label htmlFor="register-confirm-password">Confirm password</label>
        <input id="register-confirm-password" type="password" autoComplete="new-password" value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)} required minLength={12} maxLength={128} />
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        {message ? <p className="field-help" role="status">{message}</p> : null}
        <button className="primary-action" type="submit" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">Already registered? <button type="button" onClick={onBackToSignIn}>Return to sign in</button></p>
    </section>
  );
}
