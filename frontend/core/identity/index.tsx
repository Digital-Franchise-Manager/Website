import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";
import SignIn from "./SignIn";
import SignUp from "./SignUp";
import { authConfigurationError, supabase } from "./supabase.client";

type ProfileStatus = "checking" | "present" | "missing" | "unavailable";

export default function IdentityOverview() {
  const { user, session, assurance, isLoading, signOut } = useAuth();
  const [showSignUp, setShowSignUp] = useState(false);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>("checking");

  useEffect(() => {
    if (!user || !supabase) {
      setProfileStatus("checking");
      return;
    }

    let active = true;
    void supabase.from("dfm_account_profiles")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        setProfileStatus(error ? "unavailable" : data ? "present" : "missing");
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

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
          <div><dt>Private profile</dt><dd>{profileStatus === "checking" ? "Checking" : profileStatus === "present" ? "Profile record found" : profileStatus === "missing" ? "Profile record not provisioned" : "Profile status unavailable"}</dd></div>
        </dl>
        {profileStatus === "missing" ? (
          <p className="field-help" role="status">
            Account profile setup is not enabled yet. The current JARVIS role grants profile reads but not client inserts, and no account-profile provisioning trigger or RPC is present. No profile write has been attempted.
          </p>
        ) : null}
        {profileStatus === "unavailable" ? (
          <p className="field-error" role="alert">The private profile status could not be checked. No account data was changed.</p>
        ) : null}
        <button className="secondary-action" type="button" onClick={() => void signOut()}>Sign out</button>
      </div>
    </section>
  );
}
