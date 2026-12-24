import { createClient } from "@supabase/supabase-js";

import type { Database, SiteSettings } from "@/lib/supabase";

export type MaintenanceSettings = Pick<SiteSettings, "maintenance_enabled" | "maintenance_message">;

export async function getMaintenanceSettings(): Promise<MaintenanceSettings> {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("La configuration Supabase côté serveur est incomplète.");
  }

  const client = createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data, error } = await client
    .from("site_settings")
    .select("maintenance_enabled, maintenance_message")
    .eq("singleton_key", "main")
    .maybeSingle();

  if (error) {
    throw new Error(`La lecture du mode maintenance a échoué : ${error.message}`);
  }
  if (!data) {
    throw new Error("Les paramètres globaux du site sont introuvables.");
  }

  return data;
}
