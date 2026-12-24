import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Profile } from "@/lib/supabase";

export type AdminAuthState = {
  user: User | null;
  profile: Profile | null;
  client: SupabaseClient<Database> | null;
  loading: boolean;
  error: string | null;
};

type AdminAuthStore = {
  state: AdminAuthState;
  listeners: Set<() => void>;
};

type AdminAuthWindow = Window & {
  __thianePortfolioAdminAuth?: AdminAuthStore;
};

export const initialAdminAuthState: AdminAuthState = {
  user: null,
  profile: null,
  client: null,
  loading: true,
  error: null,
};

function getStore(): AdminAuthStore | null {
  if (typeof window === "undefined") return null;
  const browserWindow = window as AdminAuthWindow;
  browserWindow.__thianePortfolioAdminAuth ??= {
    state: initialAdminAuthState,
    listeners: new Set(),
  };
  return browserWindow.__thianePortfolioAdminAuth;
}

export function getAdminAuthState() {
  return getStore()?.state ?? initialAdminAuthState;
}

export function getServerAdminAuthState() {
  return initialAdminAuthState;
}

export function subscribeToAdminAuth(listener: () => void) {
  const store = getStore();
  if (!store) return () => {};
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

export function setAdminAuthState(
  nextState: AdminAuthState | ((current: AdminAuthState) => AdminAuthState),
) {
  const store = getStore();
  if (!store) return;
  store.state = typeof nextState === "function" ? nextState(store.state) : nextState;
  store.listeners.forEach((listener) => listener());
}
