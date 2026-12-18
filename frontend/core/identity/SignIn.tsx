import { useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";
import { validateCredentials } from "./auth.validation";

type Props = { onCreateAccount: () => void };

export default function SignIn({ onCreateAccount }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const validation = validateCredentials(email, password);
    if (!validation.valid) {
      setError(validation.issue === "invalid_email"
        ? "Enter a valid email address."
        : "Password must contain between 12 and 128 characters.");
      return;
    }

    setBusy(true);
    const result = await signIn(validation.email, password);
    setBusy(false);
    if (result.error) setError(result.error);
  }

  return (
    <section className="auth-panel" aria-labelledby="sign-in-title">
      <p className="eyebrow">SECURE ACCOUNT ACCESS</p>
      <h2 id="sign-in-title">Sign in to DFM</h2>
      <p className="auth-description">Use your registered email address and password to access your account.</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" autoComplete="email" value={email}
          onChange={(event) => setEmail(event.target.value)} required maxLength={254} />
        <label htmlFor="auth-password">Password</label>
        <input id="auth-password" type="password" autoComplete="current-password" value={password}
          onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={128} />
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <button className="primary-action" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">New to DFM? <button type="button" onClick={onCreateAccount}>Create an account</button></p>
    </section>
  );
}
