import { useCallback, useSyncExternalStore } from "react";

import {
  getAdminAuthState,
  getServerAdminAuthState,
  setAdminAuthState,
  subscribeToAdminAuth,
} from "@/lib/admin-auth-store";
import { getSupabaseClient } from "@/lib/supabase";

export function useAdminAuth() {
  const state = useSyncExternalStore(
    subscribeToAdminAuth,
    getAdminAuthState,
    getServerAdminAuthState,
  );

  const signOut = useCallback(async () => {
    const clients = [getSupabaseClient(true), getSupabaseClient(false)];
    const results = await Promise.all(clients.map((client) => client.auth.signOut()));
    const failedResult = results.find((result) => result.error);
    if (failedResult?.error) throw failedResult.error;
    setAdminAuthState({
      user: null,
      profile: null,
      client: null,
      loading: false,
      error: null,
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!state.user || !state.client) return;
    const { data: profile, error } = await state.client
      .from("profiles")
      .select("id, full_name, role, created_at, updated_at")
      .eq("id", state.user.id)
      .maybeSingle();
    if (error) throw error;
    setAdminAuthState((current) => ({ ...current, profile }));
  }, [state.client, state.user]);

  return { ...state, signOut, refreshProfile };
}
