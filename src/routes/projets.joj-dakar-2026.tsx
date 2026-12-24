import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailRoute } from "@/components/portfolio/ProjectDetailPage";

export const Route = createFileRoute("/projets/joj-dakar-2026")({
  head: () => ({
    meta: [{ title: "JOJ Dakar 2026 — Projet de Thiané Gningue" }],
  }),
  component: JojDakarProject,
});

function JojDakarProject() {
  return <ProjectDetailRoute slug="joj-dakar-2026" />;
}
