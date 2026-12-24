import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailRoute } from "@/components/portfolio/ProjectDetailPage";

export const Route = createFileRoute("/projets/kaddu")({
  head: () => ({
    meta: [{ title: "Kaddu — Projet de Thiané Gningue" }],
  }),
  component: KadduProject,
});

function KadduProject() {
  return <ProjectDetailRoute slug="kaddu" />;
}
