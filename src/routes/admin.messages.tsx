import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  { key: "name", label: "Nom", required: true },
  { key: "email", label: "Adresse e-mail", type: "email", required: true },
  { key: "subject", label: "Objet" },
  { key: "message", label: "Message", type: "textarea", required: true, rows: 6 },
  {
    key: "status",
    label: "Statut",
    type: "select",
    required: true,
    options: [
      { value: "new", label: "Nouveau" },
      { value: "read", label: "Lu" },
      { value: "archived", label: "Archivé" },
    ],
  },
];

export const Route = createFileRoute("/admin/messages")({
  head: () => ({ meta: [{ title: "Messages — SΛLMA Admin" }] }),
  component: AdminMessages,
});

function AdminMessages() {
  return (
    <AdminCrudPage
      tableName="contact_messages"
      title="Messages"
      description="Consultez, modifiez le statut ou supprimez les messages reçus."
      orderBy="created_at"
      fields={fields}
      initialValues={{
        name: "",
        email: "",
        subject: "",
        message: "",
        status: "new",
      }}
    />
  );
}
