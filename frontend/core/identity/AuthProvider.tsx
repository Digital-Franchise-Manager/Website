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
import type { AuthActionResult, AuthAssurance, AuthContextValue } from "./auth.types";

const AuthContext = createContext<AuthContextValue | null>(null);

function safeAuthError(): string {
  return "The authentication request could not be completed. Check your details and try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [assurance, setAssurance] = useState<AuthAssurance | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAssurance = useCallback(async () => {
    if (!supabase || !session) {
      setAssurance(null);
      return;
    }

    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) {
      setAssurance(null);
      return;
    }
    setAssurance({
      currentLevel: data.currentLevel ?? null,
      nextLevel: data.nextLevel ?? null
    });
  }, [session]);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setAssurance(null);
      setIsLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setAssurance(null);
      return;
    }

    let active = true;
    void supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setAssurance(null);
        return;
      }
      setAssurance({
        currentLevel: data.currentLevel ?? null,
        nextLevel: data.nextLevel ?? null
      });
    }).catch(() => {
      if (active) setAssurance(null);
    });

    return () => {
      active = false;
    };
  }, [session?.access_token]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? safeAuthError() : null };
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: authConfigurationError ?? safeAuthError() };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin }
    });

    if (error) return { error: safeAuthError() };
    return { error: null, needsEmailConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.signOut();
    return { error: error ? "Sign-out could not be completed. Please try again." : null };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user,
    assurance,
    isLoading,
    signIn,
    signUp,
    signOut,
    refreshAssurance
  }), [session, user, assurance, isLoading, signIn, signUp, signOut, refreshAssurance]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
