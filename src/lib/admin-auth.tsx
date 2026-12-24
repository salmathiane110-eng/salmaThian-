import { useEffect, type ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

import { initialAdminAuthState, setAdminAuthState } from "@/lib/admin-auth-store";
import { verifyAdminSession } from "@/lib/admin-auth-server";
import { getSupabaseClient, isSupabaseConfigured, type Database } from "@/lib/supabase";

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    setAdminAuthState(initialAdminAuthState);

    if (!isSupabaseConfigured()) {
      setAdminAuthState((current) => ({
        ...current,
        loading: false,
        error: "La configuration Supabase n’est pas disponible.",
      }));
      return;
    }

    let mounted = true;
    let revision = 0;
    let clients: SupabaseClient<Database>[];
    const subscriptions: Array<{ unsubscribe: () => void }> = [];

    try {
      clients = [getSupabaseClient(true), getSupabaseClient(false)];
    } catch (error) {
      setAdminAuthState((current) => ({
        ...current,
        loading: false,
        error: error instanceof Error ? error.message : "Impossible d’initialiser Supabase.",
      }));
      return;
    }

    const loadCurrentUser = async () => {
      const currentRevision = ++revision;
      try {
        for (const client of clients) {
          const { data: sessionData, error: sessionError } = await client.auth.getSession();
          if (sessionError) throw sessionError;
          if (!sessionData.session) continue;

          const { user, profile } = await verifyAdminSession({
            data: { accessToken: sessionData.session.access_token },
          });

          if (mounted && currentRevision === revision) {
            setAdminAuthState({
              user,
              profile,
              client,
              loading: false,
              error: null,
            });
          }
          return;
        }

        if (mounted && currentRevision === revision) {
          setAdminAuthState({
            user: null,
            profile: null,
            client: null,
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (mounted && currentRevision === revision) {
          setAdminAuthState((current) => ({
            ...current,
            loading: false,
            error:
              error instanceof Error
                ? `La vérification du compte a échoué : ${error.message}`
                : "La vérification du compte a échoué.",
          }));
        }
      }
    };

    for (const client of clients) {
      const { data } = client.auth.onAuthStateChange(() => {
        window.setTimeout(() => void loadCurrentUser(), 0);
      });
      subscriptions.push(data.subscription);
    }
    void loadCurrentUser();

    return () => {
      mounted = false;
      subscriptions.forEach((subscription) => subscription.unsubscribe());
    };
  }, []);

  return children;
}
