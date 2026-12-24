import { createFileRoute } from "@tanstack/react-router";

import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({ meta: [{ title: "Paramètres — SΛLMA Admin" }] }),
  component: AdminSettings,
});

function AdminSettings() {
  return <AdminSettingsPanel />;
}
