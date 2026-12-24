import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type AdminRole = "admin" | "user";

export type ProfessionalStatus = "in_post" | "internship" | "available" | "freelance";

export type Profile = {
  id: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
  updated_at: string;
};

export type SiteSettings = {
  id: string;
  singleton_key: string;
  portfolio_name: string;
  hero_role: string;
  hero_title: string;
  hero_words: string[];
  welcome_message: string;
  about_page_title: string;
  about_left_blocks: string[];
  about_right_blocks: string[];
  about_quote: string;
  about_quote_highlight: string | null;
  contact_email: string;
  contact_phone: string;
  contact_location: string;
  footer_text: string;
  logo_url: string | null;
  portrait_url: string | null;
  about_portrait_url: string | null;
  is_published: boolean;
  maintenance_enabled: boolean;
  maintenance_message: string;
  professional_status: ProfessionalStatus;
  professional_status_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type NavigationItem = {
  id: string;
  label: string;
  href: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Skill = {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon_name: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Tool = {
  id: string;
  name: string;
  role: string;
  logo_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Project = {
  id: string;
  slug: string;
  number: string;
  category: string;
  display_order: number;
  title: string;
  intro: string;
  summary: string;
  date_label: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  cover_caption: string | null;
  project_type: string | null;
  role_label: string | null;
  role: string | null;
  disclaimer: string | null;
  project_label: string | null;
  project_heading: string | null;
  context: string | null;
  objective: string | null;
  features: string[];
  realizations: string[];
  skills: string[];
  contribution_label: string | null;
  contribution_heading: string | null;
  contribution_intro: string | null;
  gallery_heading: string | null;
  gallery_description: string | null;
  next_project_id: string | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Experience = {
  id: string;
  kind: "education" | "work";
  period_label: string | null;
  title: string;
  organization: string;
  description: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: "new" | "read" | "archived";
  created_at: string;
  updated_at: string;
};

export type Certification = {
  id: string;
  title: string;
  organization: string;
  description: string | null;
  issue_date: string;
  expiration_date: string | null;
  verification_url: string | null;
  credential_id: string | null;
  document_path: string | null;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ResourceModule = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type ResourceTheme = {
  id: string;
  module_id: string;
  name: string;
  created_at: string;
};

export type ResourceSkill = {
  id: string;
  name: string;
  created_at: string;
};

export type LearningResource = {
  id: string;
  title: string;
  description: string | null;
  resource_type: "document" | "external_link";
  external_url: string | null;
  file_path: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  module_id: string;
  theme_id: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type ResourceSkillRelation = {
  resource_id: string;
  skill_id: string;
};

export type AdminTableName =
  | "site_settings"
  | "navigation_items"
  | "skills"
  | "tools"
  | "projects"
  | "experiences"
  | "certifications"
  | "resources"
  | "resource_modules"
  | "resource_themes"
  | "resource_skills"
  | "resource_skill_relations"
  | "contact_messages";

type TableDefinition<Row> = {
  Row: Row;
  Insert: Record<string, unknown>;
  Update: Record<string, unknown>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDefinition<Profile>;
      site_settings: TableDefinition<SiteSettings>;
      navigation_items: TableDefinition<NavigationItem>;
      skills: TableDefinition<Skill>;
      tools: TableDefinition<Tool>;
      projects: TableDefinition<Project>;
      experiences: TableDefinition<Experience>;
      certifications: TableDefinition<Certification>;
      resources: TableDefinition<LearningResource>;
      resource_modules: TableDefinition<ResourceModule>;
      resource_themes: TableDefinition<ResourceTheme>;
      resource_skills: TableDefinition<ResourceSkill>;
      resource_skill_relations: TableDefinition<ResourceSkillRelation>;
      contact_messages: TableDefinition<ContactMessage>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let persistentClient: SupabaseClient<Database> | undefined;
let sessionClient: SupabaseClient<Database> | undefined;

export function isSupabaseConfigured() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function getSupabaseClient(rememberMe = true): SupabaseClient<Database> {
  if (typeof window === "undefined") {
    throw new Error("Supabase Auth is only available in the browser.");
  }

  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error(
      "La configuration Supabase est incomplète. Vérifiez l’URL et la clé publishable du projet.",
    );
  }

  if (rememberMe) {
    persistentClient ??= createClient<Database>(url, publishableKey, {
      auth: {
        storage: window.localStorage,
        storageKey: "portfolio-admin-auth-persistent",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    });
    return persistentClient;
  }

  sessionClient ??= createClient<Database>(url, publishableKey, {
    auth: {
      storage: window.sessionStorage,
      storageKey: "portfolio-admin-auth-session",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
  });
  return sessionClient;
}

export function isAdminProfile(profile: Pick<Profile, "role"> | null | undefined) {
  return profile?.role === "admin";
}
