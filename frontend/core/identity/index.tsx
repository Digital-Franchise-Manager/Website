import { useState } from "react";
import { useAuth } from "./AuthProvider";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import { authConfigurationError, supabase } from "./supabase.client";

export default function IdentityOverview() {
  const { user, assurance, isLoading, signOut } = useAuth();
  const [showSignUp, setShowSignUp] = useState(false);
  if (isLoading) {
    return <section className="page-content"><div className="auth-loading" role="status">Loading account status…</div></section>;
  }

  if (!user) {
    return (
      <section className="page-content">
        {showSignUp
          ? <SignUp onBackToSignIn={() => setShowSignUp(false)} />
          : <SignIn onCreateAccount={() => setShowSignUp(true)} />}
        {authConfigurationError ? <p className="field-error" role="alert">{authConfigurationError}</p> : null}
      </section>
    );
  }

  const verified = Boolean(user.email_confirmed_at);
  const mfaRequired = assurance?.nextLevel === "aal2";
  return (
    <section className="page-content">
      <div className="section-heading">
        <div><p className="eyebrow">PRIVATE ACCOUNT AREA</p><h2>Account & identity</h2></div>
        <span className="state-label">Authenticated</span>
      </div>
      <div className="auth-panel account-summary">
        <p className="eyebrow">SIGNED-IN ACCOUNT</p>
        <h3>{user.email ?? "Verified account"}</h3>
        <dl className="account-facts">
          <div><dt>Email verification</dt><dd>{verified ? "Confirmed" : "Pending confirmation"}</dd></div>
          <div><dt>Session assurance</dt><dd>{assurance?.currentLevel ?? "Checking"}</dd></div>
          <div><dt>Additional factor</dt><dd>{mfaRequired ? "Required for protected operations" : "Not required by current account state"}</dd></div>
        </dl>
        {!verified ? <p className="field-help" role="status">Confirm your email address to access Franchise HQ.</p> : null}
        {verified && assurance?.status === "unavailable" ? <p className="field-error" role="alert">The session security level could not be verified.</p> : null}
        {verified && mfaRequired && assurance?.currentLevel !== "aal2" ? <p className="field-help" role="status">Additional verification is required. Open Franchise HQ to complete the authenticator challenge, then return here.</p> : null}
        <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
      </div>
    </section>
  );
}
