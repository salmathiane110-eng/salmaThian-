import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  { key: "name", label: "Nom de l’outil", required: true },
  { key: "role", label: "Rôle / catégorie", required: true },
  {
    key: "logo_url",
    label: "URL du logo",
    help: "Vous pouvez utiliser une URL publique ou un chemin /images/...",
  },
  { key: "sort_order", label: "Ordre", type: "number", required: true },
  {
    key: "is_published",
    label: "Afficher cet outil",
    type: "checkbox",
  },
];

export const Route = createFileRoute("/admin/tools")({
  head: () => ({ meta: [{ title: "Outils — SΛLMA Admin" }] }),
  component: AdminTools,
});

function AdminTools() {
  return (
    <AdminCrudPage
      tableName="tools"
      title="Outils"
      description="Gérez les outils et logos affichés dans l’écosystème."
      orderBy="sort_order"
      fields={fields}
      initialValues={{
        name: "",
        role: "",
        logo_url: "",
        sort_order: 0,
        is_published: true,
      }}
    />
  );
}
