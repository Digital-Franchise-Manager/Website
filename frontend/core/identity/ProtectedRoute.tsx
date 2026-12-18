import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "./AuthProvider";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import AccountProfileForm from "./AccountProfileForm";
import { supabase } from "./supabase.client";

type ProfileGate = "checking" | "ready" | "missing" | "unavailable";

function MfaChallenge() {
  const { refreshAssurance, signOut } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!/^\d{6,8}$/.test(code.trim())) {
      setError("Enter the current code from your authenticator app.");
      return;
    }
    if (!supabase) {
      setError("Authentication is not configured.");
      return;
    }

    setBusy(true);
    try {
      const factors = await supabase.auth.mfa.listFactors();
      const factor = factors.data?.totp.find((item) => item.status === "verified");
      if (factors.error || !factor) {
        setError("DFM currently supports verified authenticator-app (TOTP) factors for MFA. This account has no usable TOTP factor. Phone/SMS MFA is not supported because messaging providers may introduce charges under the $0 operating budget.");
        return;
      }
      const result = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() });
      if (result.error) {
        setError("The authenticator code could not be verified. Check the code and try again.");
        return;
      }
      await refreshAssurance();
    } catch {
      setError("MFA verification is temporarily unavailable. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="mfa-title">
      <p className="eyebrow">ADDITIONAL VERIFICATION</p>
      <h2 id="mfa-title">Verify your identity</h2>
      <p className="auth-description">Enter the current code from your verified authenticator app to continue.</p>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="mfa-code">Authenticator code</label>
        <input id="mfa-code" inputMode="numeric" autoComplete="one-time-code" value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))}
          maxLength={8} required />
        {error ? <p className="field-error" role="alert">{error}</p> : null}
        <button className="primary-action" type="submit" disabled={busy}>
          {busy ? "Verifying…" : "Verify and continue"}
        </button>
      </form>
      <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
    </section>
  );
}

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, assurance, isLoading, refreshAssurance, signOut } = useAuth();
  const [showSignUp, setShowSignUp] = useState(false);
  const [profileGate, setProfileGate] = useState<{ userId: string; status: ProfileGate } | null>(null);
  const [profileRetry, setProfileRetry] = useState(0);

  useEffect(() => {
    if (!session || !supabase || assurance?.status !== "ready" || !session.user.email_confirmed_at) {
      setProfileGate({ userId: session?.user.id ?? "", status: "checking" });
      return;
    }

    let active = true;
    void supabase.from("dfm_account_profiles")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active) setProfileGate({ userId: session.user.id, status: error ? "unavailable" : data ? "ready" : "missing" });
      }, () => {
        if (active) setProfileGate({ userId: session.user.id, status: "unavailable" });
      });

    return () => { active = false; };
  }, [session?.user.id, session?.access_token, assurance?.status, profileRetry]);

  const currentProfileGate = profileGate && profileGate.userId === session?.user.id ? profileGate.status : "checking";

  if (isLoading || (session && assurance === null)) {
    return <div className="auth-loading" role="status">Checking secure session…</div>;
  }
  if (!session) {
    return showSignUp
      ? <SignUp onBackToSignIn={() => setShowSignUp(false)} />
      : <SignIn onCreateAccount={() => setShowSignUp(true)} />;
  }
  if (!session.user.email_confirmed_at) {
    return (
      <section className="auth-panel">
        <h2>Confirm your email address</h2>
        <p className="auth-description">Check your registered email and complete the confirmation link before accessing Franchise HQ.</p>
        <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
      </section>
    );
  }
  if (assurance?.status === "unavailable") {
    return (
      <section className="auth-panel">
        <h2>Security check unavailable</h2>
        <p className="auth-description">DFM cannot confirm this session's MFA assurance level. Protected workspace access remains blocked.</p>
        <button className="primary-action" type="button" onClick={() => void refreshAssurance()}>Retry security check</button>
        <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
      </section>
    );
  }
  if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") return <MfaChallenge />;
  if (currentProfileGate === "checking") return <div className="auth-loading" role="status">Checking private account profile…</div>;
  if (currentProfileGate === "missing") {
    return (
      <section className="page-content">
        <AccountProfileForm onProvisioned={() => setProfileRetry((value) => value + 1)} />
      </section>
    );
  }
  if (currentProfileGate === "unavailable") {
    return (
      <section className="auth-panel">
        <h2>Account profile check unavailable</h2>
        <p className="auth-description">DFM cannot verify your private account profile. Protected workspace access remains blocked.</p>
        <button className="primary-action" type="button" onClick={() => setProfileRetry((value) => value + 1)}>Retry profile check</button>
        <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
      </section>
    );
  }
  return <>{children}</>;
}
