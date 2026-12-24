import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  { key: "label", label: "Nom du lien", required: true },
  {
    key: "href",
    label: "Adresse",
    required: true,
    help: "Exemple : #competences ou /a-propos.",
  },
  { key: "sort_order", label: "Ordre", type: "number", required: true },
  {
    key: "is_published",
    label: "Afficher ce lien",
    type: "checkbox",
  },
];

export const Route = createFileRoute("/admin/navigation")({
  head: () => ({ meta: [{ title: "Navigation — SΛLMA Admin" }] }),
  component: AdminNavigation,
});

function AdminNavigation() {
  return (
    <AdminCrudPage
      tableName="navigation_items"
      title="Navigation"
      description="Gérez les liens affichés dans le menu public."
      orderBy="sort_order"
      fields={fields}
      initialValues={{
        label: "",
        href: "",
        sort_order: 0,
        is_published: true,
      }}
    />
  );
}
