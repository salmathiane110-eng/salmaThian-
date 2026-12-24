export const certificationMimeTypes = ["application/pdf", "image/jpeg", "image/png"] as const;

export const certificationMaxFileSize = 10 * 1024 * 1024;

export function isValidVerificationUrl(value: string) {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateCertificationFile(file: File) {
  if (!certificationMimeTypes.includes(file.type as (typeof certificationMimeTypes)[number])) {
    return "Le document doit être au format PDF, JPG, JPEG ou PNG.";
  }
  if (file.size > certificationMaxFileSize) {
    return "Le document ne doit pas dépasser 10 Mo.";
  }
  return null;
}

export function getCertificationFileExtension(file: File) {
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  return "jpg";
}
