import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailRoute } from "@/components/portfolio/ProjectDetailPage";

export const Route = createFileRoute("/projets/bideew")({
  head: () => ({
    meta: [{ title: "Clip Factory — Projet de Thiané Gningue" }],
  }),
  component: BideewProject,
});

function BideewProject() {
  return <ProjectDetailRoute slug="clip-factory" />;
}
