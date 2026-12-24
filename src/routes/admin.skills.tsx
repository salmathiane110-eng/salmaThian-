import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  {
    key: "slug",
    label: "Identifiant unique",
    required: true,
    help: "Utilisez des lettres minuscules et des tirets.",
  },
  { key: "title", label: "Titre", required: true },
  {
    key: "description",
    label: "Description",
    type: "textarea",
    required: true,
    rows: 3,
  },
  {
    key: "icon_name",
    label: "Icône",
    type: "select",
    options: [
      { value: "Megaphone", label: "Stratégie" },
      { value: "Users", label: "Communauté" },
      { value: "PenTool", label: "Design" },
      { value: "Clapperboard", label: "Audiovisuel" },
      { value: "LayoutTemplate", label: "UI/UX" },
      { value: "LineChart", label: "Analyse" },
      { value: "Sparkles", label: "Autre" },
    ],
  },
  { key: "sort_order", label: "Ordre", type: "number", required: true },
  {
    key: "is_published",
    label: "Afficher cette compétence",
    type: "checkbox",
  },
];

export const Route = createFileRoute("/admin/skills")({
  head: () => ({ meta: [{ title: "Compétences — SΛLMA Admin" }] }),
  component: AdminSkills,
});

function AdminSkills() {
  return (
    <AdminCrudPage
      tableName="skills"
      title="Compétences"
      description="Créez, modifiez ou supprimez les compétences affichées sur le portfolio."
      orderBy="sort_order"
      fields={fields}
      initialValues={{
        slug: "",
        title: "",
        description: "",
        icon_name: "Sparkles",
        sort_order: 0,
        is_published: true,
      }}
    />
  );
}
