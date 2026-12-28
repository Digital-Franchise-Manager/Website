import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { authConfigurationError, supabase } from "./supabase.client";
import type { AuthActionResult, AuthAssurance, AuthContextValue, AssuranceLevel, RegistrationProfileMetadata } from "./auth.types";

const AuthContext = createContext<AuthContextValue | null>(null);

function safeAuthError(): string {
  return "The authentication request could not be completed. Check your details and try again.";
}

function toAssuranceLevel(level: string | null): AssuranceLevel {
  return level === "aal1" || level === "aal2" ? level : null;
}

function unavailableAssurance(): AuthAssurance {
  return { status: "unavailable", currentLevel: null, nextLevel: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [assurance, setAssurance] = useState<AuthAssurance | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAssurance = useCallback(async () => {
    if (!supabase || !session) { setAssurance(null); return; }
    try {
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error) { setAssurance(unavailableAssurance()); return; }
      setAssurance({ status: "ready", currentLevel: toAssuranceLevel(data.currentLevel), nextLevel: toAssuranceLevel(data.nextLevel) });
    } catch { setAssurance(unavailableAssurance()); }
  }, [session]);

  useEffect(() => {
    if (!supabase) { setIsLoading(false); return; }
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession); setUser(nextSession?.user ?? null); setAssurance(null); setIsLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session) { setAssurance(null); return; }
    let active = true;
    void supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data, error }) => {
      if (!active) return;
      if (error) { setAssurance(unavailableAssurance()); return; }
      setAssurance({ status: "ready", currentLevel: toAssuranceLevel(data.currentLevel), nextLevel: toAssuranceLevel(data.nextLevel) });
    }, () => { if (active) setAssurance(unavailableAssurance()); });
    return () => { active = false; };
  }, [session?.access_token]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error ? safeAuthError() : null };
    } catch { return { error: safeAuthError() }; }
  }, []);

  const signUp = useCallback(async (email: string, password: string, profile: RegistrationProfileMetadata): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    try {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: profile.fullName, postcode: profile.postcode, date_of_birth: profile.dateOfBirth,
            franchise_primary_name: profile.franchisePrimaryName,
            franchise_secondary_name: profile.franchiseSecondaryName,
            franchise_primary_colour: profile.franchisePrimaryColour,
            franchise_secondary_colour: profile.franchiseSecondaryColour,
            ...(profile.franchiseTertiaryColour ? { franchise_tertiary_colour: profile.franchiseTertiaryColour } : {}),
            ...(profile.franchiseAccentColour ? { franchise_accent_colour: profile.franchiseAccentColour } : {})
          }
        }
      });
      if (error) return { error: safeAuthError() };
      return { error: null, needsEmailConfirmation: !data.session };
    } catch { return { error: safeAuthError() }; }
  }, []);

  const verifyEmail = useCallback(async (email: string, token: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    try {
      const { error } = await supabase.auth.verifyOtp({ email, token, type: "signup" });
      return { error: error ? "That verification code is invalid or has expired. Request a new code and try again." : null };
    } catch { return { error: safeAuthError() }; }
  }, []);

  const resendEmailCode = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      return { error: error ? "A new verification code could not be sent. Please wait and try again." : null };
    } catch { return { error: safeAuthError() }; }
  }, []);

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: null };
    try {
      const { error } = await supabase.auth.signOut();
      return { error: error ? "Sign-out could not be completed. Please try again." : null };
    } catch { return { error: "Sign-out could not be completed. Please try again." }; }
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session, user, assurance, isLoading, signIn, signUp, verifyEmail, resendEmailCode, signOut, refreshAssurance
  }), [session, user, assurance, isLoading, signIn, signUp, verifyEmail, resendEmailCode, signOut, refreshAssurance]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}