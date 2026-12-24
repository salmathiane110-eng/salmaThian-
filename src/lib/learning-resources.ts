export type LearningResourceType = "document" | "external_link";

export const learningResourceMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
  "text/plain",
] as const;

export const learningResourceMaxFileSize = 25 * 1024 * 1024;

export function isValidExternalUrl(value: string) {
  if (!value.trim()) return false;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateLearningResourceFile(file: File) {
  if (
    !learningResourceMimeTypes.includes(file.type as (typeof learningResourceMimeTypes)[number])
  ) {
    return "Format non pris en charge. Utilisez PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, JPG, JPEG, PNG ou TXT.";
  }
  if (file.size > learningResourceMaxFileSize) {
    return "Le fichier ne doit pas dépasser 25 Mo.";
  }
  return null;
}

export function getLearningResourceFileExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (
    extension &&
    ["pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "jpg", "jpeg", "png", "txt"].includes(
      extension,
    )
  ) {
    return extension;
  }
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  if (file.type === "image/jpeg") return "jpg";
  return "txt";
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".0", "")} Mo`;
}
