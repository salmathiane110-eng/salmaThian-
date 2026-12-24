import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailRoute } from "@/components/portfolio/ProjectDetailPage";

export const Route = createFileRoute("/projets/welcom")({
  head: () => ({
    meta: [{ title: "Welcom — Dakar Go — Projet de Thiané Gningue" }],
  }),
  component: WelcomProject,
});

function WelcomProject() {
  return <ProjectDetailRoute slug="welcom-dakar-go" />;
}
