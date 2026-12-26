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
          <img className="auth-brand-logo" src="/assets/images/identification/dfm_main_logo.png" alt="DFM" />
          <span className="auth-brand-words"><span>DIGITAL</span><span>FRANCHISE</span><strong>MANAGER</strong></span>
        </a>
        <a className="auth-language" href="https://digitalfranchisemanager.com" aria-label="Visit DFM website" title="DFM website"><span aria-hidden="true">◎</span></a>
      </header>

      <section className="auth-stage" aria-label="DFM account access">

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
          <a className="auth-footer-brand" href="/" aria-label="Digital Franchise Manager home"><img src="/assets/images/identification/dfm_main_logo.png" alt="DFM" /></a>
          <section className="auth-footer-column auth-partners" aria-label="Our partners"><h2>OUR PARTNERS</h2><div className="auth-partner-list">{[{name:"ChatGPT",file:"chatgpt-logo.png"},{name:"GitHub",file:"github-logo.png"},{name:"Supabase",file:"supabase-logo.png"},{name:"Cloudflare",file:"cloudflare-logo.png"},{name:"Resend",file:"resend-logo.png"}].map(partner => <div className="auth-partner" key={partner.name}><img src={`/assets/images/identification/${partner.file}`} alt="" /><span>{partner.name}</span></div>)}</div></section>
          <section className="auth-footer-column"><h2>SOCIAL LINKS</h2><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><b>◎</b> Instagram</a><a href="https://www.facebook.com/" target="_blank" rel="noreferrer"><b>f</b> Facebook</a><a href="https://www.messenger.com/" target="_blank" rel="noreferrer"><b>◉</b> Messenger</a><a href="https://www.whatsapp.com/" target="_blank" rel="noreferrer"><b>◔</b> WhatsApp</a></section>
          <section className="auth-footer-column"><h2>HELP PAGES</h2><a href="mailto:support@digitalfranchisemanager.com">Support Center</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="mailto:support@digitalfranchisemanager.com">Contact Us</a></section>
        </div>
        <div className="auth-footer-competitions" aria-label="DFM competitions"><div><img src="/assets/images/identification/drl_main_logo.jpg" alt="Digital Rugby League" /><span>DRL</span></div><div><img src="/assets/images/identification/drlw_main_logo.webp" alt="Digital Rugby League Women" /><span>DRLW</span></div></div>
        <div className="auth-footer-bottom">© {new Date().getFullYear()} Digital Franchise Manager. All rights reserved.</div>
      </footer>
    </main>
  );
}
