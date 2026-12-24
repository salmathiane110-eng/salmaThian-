import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database } from "@/lib/supabase";

export const verifyAdminSession = createServerFn({ method: "POST" })
  .validator(z.object({ accessToken: z.string().min(1) }))
  .handler(async ({ data }) => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !publishableKey) {
      throw new Error("La configuration Supabase côté serveur est incomplète.");
    }

    const client = createClient<Database>(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${data.accessToken}` } },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data: userData, error: userError } = await client.auth.getUser(data.accessToken);
    if (userError) throw new Error("La session Supabase n’est plus valide.");
    if (!userData.user) throw new Error("Aucun utilisateur n’est associé à cette session.");

    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("id, full_name, role, created_at, updated_at")
      .eq("id", userData.user.id)
      .maybeSingle();
    if (profileError) throw new Error(`La lecture du profil a échoué : ${profileError.message}`);

    return { user: userData.user, profile };
  });
