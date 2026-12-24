import { createFileRoute } from "@tanstack/react-router";

import { ProjectDetailRoute } from "@/components/portfolio/ProjectDetailPage";

export const Route = createFileRoute("/projets/$slug")({
  component: DynamicProject,
});

function DynamicProject() {
  const { slug } = Route.useParams();
  return <ProjectDetailRoute slug={slug} />;
}
