import { createFileRoute } from "@tanstack/react-router";

import { LearningResourcesManager } from "@/components/admin/LearningResourcesManager";

export const Route = createFileRoute("/admin/resources")({
  head: () => ({ meta: [{ title: "Mes cours & Ressources — SΛLMA Admin" }] }),
  component: AdminResources,
});

function AdminResources() {
  return <LearningResourcesManager />;
}
