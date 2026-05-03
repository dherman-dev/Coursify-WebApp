"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { User, Session } from "@supabase/supabase-js";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: any }>;
  resendVerificationEmail: (email: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const initRequestId = useRef(0);
  const supabase = getSupabaseClient();

  useEffect(() => {
    let isMounted = true;
    const requestId = initRequestId.current + 1;
    initRequestId.current = requestId;

    const applySession = (nextSession: Session | null) => {
      if (!isMounted || initRequestId.current !== requestId) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsLoading(false);
    };

    const loadingTimeoutId = setTimeout(() => {
      if (isMounted && initRequestId.current === requestId) {
        setIsLoading(false);
      }
    }, 8000);

    const setData = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) {
          console.error(error);
          if (isMounted && initRequestId.current === requestId) {
            setIsLoading(false);
          }
          return;
        }

        applySession(session);
      } catch (error) {
        console.error(error);
        if (isMounted && initRequestId.current === requestId) {
          setIsLoading(false);
        }
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    setData();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      clearTimeout(loadingTimeoutId);
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { error };
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: { display_name: displayName.trim() },
      },
    });

    return { error };
  };

  const resendVerificationEmail = async (email: string) => {
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { error: { message: data?.error || "Failed to resend email" } };
      }
      return { error: null };
    } catch (err: any) {
      return { error: { message: err?.message || "Failed to resend email" } };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    // Force a hard reload to clear all client state
    window.location.href = '/';
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/update-password`,
    });

    return { error };
  };

  const value = {
    user,
    session,
    isLoading,
    signIn,
    signUp,
    resendVerificationEmail,
    signOut,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
} 
