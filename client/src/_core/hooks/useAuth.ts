import { supabase, supabaseConfig } from "@/lib/supabase";
import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";

type UseAuthOptions = {
  redirectOnUnauthenticated?: boolean;
  redirectPath?: string;
};

function displayName(user: User) {
  return (
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Usuário"
  );
}

export function useAuth(_options?: UseAuthOptions) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;

    if (!supabase) {
      setLoading(false);
      setError(new Error("Supabase Auth não está configurado."));
      return () => { active = false; };
    }

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError);
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const configError = new Error("Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no Cloudflare.");
      setError(configError);
      throw configError;
    }
    setError(null);
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) {
      setError(result.error);
      throw result.error;
    }
    setSession(result.data.session);
    return result.data;
  }, []);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    if (!supabase) throw new Error("Supabase Auth não está configurado.");
    const result = await supabase.auth.signUp({
      email,
      password,
      options: { data: name ? { full_name: name } : undefined },
    });
    if (result.error) {
      setError(result.error);
      throw result.error;
    }
    setSession(result.data.session);
    return result.data;
  }, []);

  const logout = useCallback(async () => {
    if (!supabase) return;
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) {
      setError(logoutError);
      throw logoutError;
    }
    setSession(null);
  }, []);

  const user = session?.user
    ? { ...session.user, name: displayName(session.user), email: session.user.email ?? "" }
    : null;

  return {
    user,
    session,
    loading,
    error,
    isConfigured: supabaseConfig.isConfigured,
    isAuthenticated: Boolean(session?.user),
    signIn,
    signUp,
    logout,
    refresh: async () => {
      if (!supabase) return null;
      const result = await supabase.auth.getSession();
      setSession(result.data.session);
      return result;
    },
  };
}
