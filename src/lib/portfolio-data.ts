import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type {
  Certification,
  Database,
  Experience,
  NavigationItem,
  Project,
  SiteSettings,
  Skill,
  Tool,
} from "@/lib/supabase";
import { addCertificationDocumentUrls } from "@/lib/certifications-server";

export type PortfolioData = {
  siteSettings: SiteSettings;
  navigationItems: NavigationItem[];
  skills: Skill[];
  tools: Tool[];
  projects: Project[];
  experiences: Experience[];
  certifications: (Certification & { document_url: string | null })[];
};

export const getPortfolioContent = createServerFn({ method: "GET" }).handler(async () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("La configuration Supabase est incomplète.");
  }

  const client = createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const [
    settingsResponse,
    navigationResponse,
    skillsResponse,
    toolsResponse,
    projectsResponse,
    experiencesResponse,
    certificationsResponse,
  ] = await Promise.all([
    client
      .from("site_settings")
      .select("*")
      .eq("singleton_key", "main")
      .eq("is_published", true)
      .maybeSingle(),
    client.from("navigation_items").select("*").eq("is_published", true).order("sort_order"),
    client.from("skills").select("*").eq("is_published", true).order("sort_order"),
    client.from("tools").select("*").eq("is_published", true).order("sort_order"),
    client.from("projects").select("*").eq("is_published", true).order("display_order"),
    client.from("experiences").select("*").eq("is_published", true).order("sort_order"),
    client
      .from("certifications")
      .select("*")
      .eq("is_published", true)
      .order("display_order")
      .order("issue_date", { ascending: false }),
  ]);

  const responses = [
    settingsResponse,
    navigationResponse,
    skillsResponse,
    toolsResponse,
    projectsResponse,
    experiencesResponse,
    certificationsResponse,
  ];
  const failedResponse = responses.find((response) => response.error);
  if (failedResponse?.error) {
    throw new Error(`La lecture du portfolio a échoué : ${failedResponse.error.message}`);
  }

  if (!settingsResponse.data) {
    throw new Error("Les paramètres du portfolio sont introuvables.");
  }

  const certifications = await addCertificationDocumentUrls(certificationsResponse.data ?? []);

  return {
    siteSettings: settingsResponse.data,
    navigationItems: navigationResponse.data ?? [],
    skills: skillsResponse.data ?? [],
    tools: toolsResponse.data ?? [],
    projects: projectsResponse.data ?? [],
    experiences: experiencesResponse.data ?? [],
    certifications,
  } satisfies PortfolioData;
});
