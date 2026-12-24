import { createClient } from "@supabase/supabase-js";

import type { Certification, Database } from "@/lib/supabase";
import { getSupabaseServiceRoleKey } from "@/lib/server-env";

export type PublicCertification = Certification & {
  document_url: string | null;
};

export async function addCertificationDocumentUrls(
  certifications: Certification[],
): Promise<PublicCertification[]> {
  const documentPaths = certifications
    .map((certification) => certification.document_path)
    .filter((path): path is string => Boolean(path));

  if (documentPaths.length === 0) {
    return certifications.map((certification) => ({
      ...certification,
      document_url: null,
    }));
  }

  const url = import.meta.env.VITE_SUPABASE_URL;
  const serviceRoleKey = getSupabaseServiceRoleKey();
  if (!url || !serviceRoleKey) {
    throw new Error(
      "La clé Supabase service_role côté serveur est requise pour afficher les certificats.",
    );
  }

  const client = createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const signedUrls = await Promise.all(
    documentPaths.map((path) => client.storage.from("certifications").createSignedUrl(path, 3600)),
  );

  const failed = signedUrls.find((response) => response.error);
  if (failed?.error) {
    throw new Error(`La création du lien du certificat a échoué : ${failed.error.message}`);
  }

  const urlsByPath = new Map(
    documentPaths.map((path, index) => [path, signedUrls[index]?.data?.signedUrl ?? null]),
  );

  return certifications.map((certification) => ({
    ...certification,
    document_url: certification.document_path
      ? (urlsByPath.get(certification.document_path) ?? null)
      : null,
  }));
}
