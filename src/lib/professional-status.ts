import type { ProfessionalStatus } from "@/lib/supabase";

export type { ProfessionalStatus } from "@/lib/supabase";

export const professionalStatusOptions: {
  value: ProfessionalStatus;
  label: string;
  description: string;
}[] = [
  {
    value: "in_post",
    label: "En poste",
    description: "Je travaille actuellement en entreprise.",
  },
  {
    value: "internship",
    label: "En stage",
    description: "Je suis actuellement en période de stage.",
  },
  {
    value: "available",
    label: "Disponible",
    description: "Je suis ouverte à de nouvelles opportunités.",
  },
  {
    value: "freelance",
    label: "Disponible en freelance",
    description: "Je suis disponible pour des missions freelance.",
  },
];

const labels: Record<ProfessionalStatus, string> = {
  in_post: "En poste",
  internship: "En stage",
  available: "Disponible",
  freelance: "Disponible en freelance",
};

export function isProfessionalStatus(value: unknown): value is ProfessionalStatus {
  return (
    typeof value === "string" && professionalStatusOptions.some((option) => option.value === value)
  );
}

export function getProfessionalStatusLabel(status: ProfessionalStatus) {
  return labels[status];
}
