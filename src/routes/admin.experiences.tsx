import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  {
    key: "kind",
    label: "Type",
    type: "select",
    required: true,
    options: [
      { value: "education", label: "Formation" },
      { value: "work", label: "Expérience professionnelle" },
    ],
  },
  {
    key: "period_label",
    label: "Période",
    help: "Exemple : Depuis fév. 2026.",
  },
  { key: "title", label: "Titre", required: true },
  { key: "organization", label: "Établissement / organisation", required: true },
  {
    key: "description",
    label: "Description",
    type: "textarea",
    rows: 3,
  },
  { key: "sort_order", label: "Ordre", type: "number", required: true },
  {
    key: "is_published",
    label: "Afficher cette entrée",
    type: "checkbox",
  },
];

export const Route = createFileRoute("/admin/experiences")({
  head: () => ({ meta: [{ title: "Formations — SΛLMA Admin" }] }),
  component: AdminExperiences,
});

function AdminExperiences() {
  return (
    <AdminCrudPage
      tableName="experiences"
      title="Formations et expériences"
      description="Gérez les formations et expériences affichées dans le parcours."
      orderBy="sort_order"
      fields={fields}
      initialValues={{
        kind: "education",
        period_label: "",
        title: "",
        organization: "",
        description: "",
        sort_order: 0,
        is_published: true,
      }}
    />
  );
}
