import { useState, type FormEvent } from "react";
import { useAuth } from "../identity/AuthProvider";
import SignUp from "../identity/SignUp";
import { supabase } from "../identity/supabase.client";

export default function PublicLanding() {
  const { signIn } = useAuth();
  const [view, setView] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null); setNotice(null);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address."); return;
    }
    if (!password) { setError("Enter your password."); return; }
    setBusy(true);
    const result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) setError(result.error);
  }

  async function handlePasswordReset() {
    setError(null); setNotice(null);
    const address = email.trim();
    if (!address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Enter your registered email address above, then select Forgot password."); return;
    }
    if (!supabase) { setError("Password recovery is temporarily unavailable. Please try again later."); return; }
    setBusy(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: window.location.origin });
      setBusy(false);
      if (resetError) setError("We could not initiate password recovery. Please verify your email address and try again.");
      else setNotice("If an account exists for that email address, password-reset instructions will be sent shortly.");
    } catch {
      setBusy(false);
      setError("Password recovery is temporarily unavailable. Please try again later.");
    }
  }

  return (
    <main className="auth-landing">
      <header className="auth-header">
        <a className="auth-brand" href="/" aria-label="Digital Franchise Manager home">
          <span className="auth-brand-crest" aria-hidden="true"><span className="auth-brand-person">◆</span><b>DFM</b></span>
          <span className="auth-brand-words">DIGITAL FRANCHISE<strong>MANAGER</strong></span>
        </a>
        <a className="auth-language" href="https://digitalfranchisemanager.com" aria-label="Visit DFM website" title="DFM website"><span aria-hidden="true">◎</span><span>WEB</span></a>
      </header>

      <section className="auth-stage" aria-label="DFM account access">
        <div className="auth-stadium-lines" aria-hidden="true"><span /><span /><span /><i /><b /></div>
        <div className="auth-stage-copy">
          <p className="auth-kicker"><span /> DIGITAL FRANCHISE MANAGEMENT</p>
          <h1>YOUR CLUB.<br /><em>YOUR LEGACY.</em></h1>
          <p>One platform to build your franchise, manage your organisation and compete across Digital Rugby League.</p>
          <div className="auth-stage-rule"><span>BUILD</span><i /> <span>MANAGE</span><i /> <span>COMPETE</span></div>
        </div>

        <section className="auth-card" aria-labelledby="auth-card-title">
          {view === "sign-in" ? <>
            <div className="auth-card-heading">
              <p className="auth-card-kicker">MEMBER ACCESS / DFM</p>
              <h2 id="auth-card-title">Welcome back.</h2>
              <p>Sign in to continue to your franchise workspace.</p>
            </div>
            <form className="auth-login-form" onSubmit={handleSignIn} noValidate>
              <label htmlFor="dfm-email">EMAIL ADDRESS</label>
              <input id="dfm-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} maxLength={254} required />
              <div className="auth-password-label"><label htmlFor="dfm-password">PASSWORD</label><button type="button" onClick={handlePasswordReset} disabled={busy}>Forgot password?</button></div>
              <div className="auth-password-wrap">
                <input id="dfm-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} maxLength={128} required />
                <button type="button" className="auth-show-password" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "HIDE" : "SHOW"}</button>
              </div>
              {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
              {notice ? <p className="auth-feedback auth-feedback-success" role="status">{notice}</p> : null}
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? "AUTHENTICATING…" : "SIGN IN"} <span aria-hidden="true">↗</span></button>
            </form>
            <div className="auth-divider"><span /> <b>OR CONTINUE WITH</b> <span /></div>
            <div className="auth-provider-buttons">
              <button type="button" disabled aria-disabled="true" title="Google sign-in is temporarily unavailable"><b className="auth-google-mark">G</b> Continue with Google</button>
              <button type="button" disabled aria-disabled="true" title="Apple sign-in is temporarily unavailable"><b className="auth-apple-mark" aria-hidden="true">●</b> Continue with Apple</button>
            </div>
            <p className="auth-provider-notice">Please be advised that Google and Apple sign-in services are currently unavailable. We apologise for any inconvenience this may cause and appreciate your patience and understanding.</p>
            <p className="auth-create-prompt">Don't have an account? <button type="button" onClick={() => { setView("sign-up"); setError(null); setNotice(null); }}>Create an account</button></p>
          </> : <SignUp onBackToSignIn={() => { setView("sign-in"); setError(null); setNotice(null); }} />}
        </section>
      </section>

      <footer className="auth-footer">
        <div className="auth-footer-top">
          <div className="auth-partners"><span className="auth-footer-label">PLATFORM PARTNERS</span><div><span>OpenAI</span><span>GitHub</span><span>Supabase</span><span>Cloudflare</span><span>Resend</span></div></div>
          <div className="auth-leagues"><span className="auth-footer-label">COMPETITIONS</span><div><b>DRL</b><b>DRLW</b><b>DBL</b><b>D-LEAGUE</b></div></div>
        </div>
        <div className="auth-footer-bottom">
          <span>© {new Date().getFullYear()} DIGITAL FRANCHISE MANAGER</span>
          <nav aria-label="Footer links"><a href="mailto:support@digitalfranchisemanager.com">Help &amp; Support</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
          <div className="auth-socials" aria-label="Social links"><span>FOLLOW DFM</span><a href="https://www.instagram.com/" aria-label="Instagram">IG</a><a href="https://www.facebook.com/" aria-label="Facebook">FB</a><a href="https://www.youtube.com/" aria-label="YouTube">YT</a></div>
        </div>
      </footer>
    </main>
  );
}
