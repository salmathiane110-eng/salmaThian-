type ServerEnvironment = {
  SUPABASE_SERVICE_ROLE_KEY?: string;
};

type ServerEnvironmentWindow = typeof globalThis & {
  __portfolioServerEnvironment?: ServerEnvironment;
};

export function setServerEnvironment(environment: unknown) {
  if (!environment || typeof environment !== "object") return;
  (globalThis as ServerEnvironmentWindow).__portfolioServerEnvironment =
    environment as ServerEnvironment;
}

export function getSupabaseServiceRoleKey() {
  const serverEnvironment = (globalThis as ServerEnvironmentWindow).__portfolioServerEnvironment;
  const processKey =
    typeof process !== "undefined" ? process.env["SUPABASE_SERVICE_ROLE_KEY"] : undefined;

  return serverEnvironment?.SUPABASE_SERVICE_ROLE_KEY || processKey;
}
