import { useState, type FormEvent } from "react";
import { useAuth } from "../identity/AuthProvider";
import SignUp from "../identity/SignUp";
import { supabase } from "../identity/supabase.client";
import dfmLogo from "../../assets/images/identification/dfm_main_logo.png";
import chatgptLogo from "../../assets/images/identification/chatgpt-logo.png";
import githubLogo from "../../assets/images/identification/github-logo.png";
import supabaseLogo from "../../assets/images/identification/supabase-logo.png";
import cloudflareLogo from "../../assets/images/identification/cloudflare-logo.png";
import resendLogo from "../../assets/images/identification/resend-logo.png";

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
          <img className="auth-brand-logo" src={dfmLogo} alt="Digital Franchise Manager logo" />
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
          </> : <SignUp onBackToSignIn={() => { setView("sign-in"); setError(null); setNotice(null); }} />}
        </section>
        {view === "sign-in" ? <p className="auth-create-prompt auth-create-outside">Don't have an account? <button type="button" onClick={() => { setView("sign-up"); setError(null); setNotice(null); }}>Create an account</button></p> : null}
      </section>

      <footer className="auth-footer">
        <div className="auth-footer-top">
          <a className="auth-footer-brand" href="/" aria-label="Digital Franchise Manager home"><img src={dfmLogo} alt="Digital Franchise Manager" /></a>
          <section className="auth-footer-column auth-partners" aria-label="Our partners"><h2>OUR PARTNERS</h2><div className="auth-partner-list">
            <img src={chatgptLogo} alt="OpenAI / ChatGPT" title="OpenAI / ChatGPT" />
            <img src={githubLogo} alt="GitHub" title="GitHub" />
            <img src={supabaseLogo} alt="Supabase" title="Supabase" />
            <img src={cloudflareLogo} alt="Cloudflare" title="Cloudflare" />
            <img src={resendLogo} alt="Resend" title="Resend" />
          </div></section>
          <section className="auth-footer-column auth-social-column"><h2>SOCIAL LINKS</h2><div className="auth-social-icons">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle className="auth-icon-fill" cx="17.5" cy="6.8" r="1"/></svg></a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path className="auth-icon-fill" d="M14 21v-8h2.7l.4-3H14V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.8-.1-1.7-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5V10H7.5v3h2.8v8z"/></svg></a>
            <a href="https://www.messenger.com/" target="_blank" rel="noreferrer" aria-label="Messenger" title="Messenger"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8c-5.3 0-9.2 3.8-9.2 8.8 0 2.7 1.2 5 3.2 6.6v3l3-1.6c.9.3 1.9.5 3 .5 5.3 0 9.2-3.8 9.2-8.8S17.3 2.8 12 2.8Z"/><path className="auth-icon-fill" d="m6.8 14.2 4-4.3 2.7 2.1 3.7-2.1-4 4.3-2.7-2.1z"/></svg></a>
            <a href="https://www.whatsapp.com/" target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 11.7a8.3 8.3 0 0 1-12.3 7.2L3 20l1.2-4.9a8.3 8.3 0 1 1 16.2-3.4Z"/><path d="M9 7.8c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.2-.9.6-.3.4-1.1 1.1-1.1 2.7s1.1 3.1 1.3 3.3c.2.2 2.1 3.4 5.2 4.6 2.6 1 3.1.8 3.7.7.6-.1 1.9-.8 2.1-1.6.3-.8.3-1.5.2-1.6-.1-.1-.3-.2-.7-.4l-2.1-1c-.3-.1-.5-.2-.7.2-.2.3-.8 1-1-1-.2-.2-.4-.2-.7-.1-.3.2-1.2.5-2.3-.6-.9-.8-1.5-1.9-1.7-2.2-.2-.3 0-.5.1-.7z"/></svg></a>
          </div></section>
          <section className="auth-footer-column"><h2>HELP PAGES</h2><a href="mailto:support@digitalfranchisemanager.com">Support Center</a><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="mailto:support@digitalfranchisemanager.com">Contact Us</a></section>
        </div>
        <div className="auth-footer-competitions" aria-label="DFM competitions"><div><img src="/assets/images/identification/drl_main_logo.jpg" alt="Digital Rugby League" /><span>DRL</span></div><div><img src="/assets/images/identification/drlw_main_logo.webp" alt="Digital Rugby League Women" /><span>DRLW</span></div></div>
        <div className="auth-footer-bottom">© {new Date().getFullYear()} Digital Franchise Manager. All rights reserved.</div>
      </footer>
    </main>
  );
}
