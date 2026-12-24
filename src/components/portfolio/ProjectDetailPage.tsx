import {
  PortfolioDataProvider,
  usePortfolioData,
} from "@/components/portfolio/PortfolioDataProvider";
import { ProjectDetail, type ProjectDetailContent } from "@/components/portfolio/ProjectDetail";

export function ProjectDetailRoute({ slug }: { slug: string }) {
  return (
    <PortfolioDataProvider>
      <ProjectDetailPage slug={slug} />
    </PortfolioDataProvider>
  );
}

function ProjectDetailPage({ slug }: { slug: string }) {
  const { projects } = usePortfolioData();
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-5 text-center text-foreground">
        <div>
          <h1 className="font-display text-4xl text-primary">Projet introuvable</h1>
          <p className="mt-3 text-muted-foreground">
            Ce projet n’est pas publié ou n’existe pas encore.
          </p>
          <a className="mt-6 inline-block text-accent hover:underline" href="/#projets">
            Retour aux projets
          </a>
        </div>
      </div>
    );
  }

  const nextProject = project.next_project_id
    ? projects.find((item) => item.id === project.next_project_id)
    : undefined;

  const content: ProjectDetailContent = {
    number: project.number,
    category: project.category,
    title: project.title,
    intro: project.intro,
    cover: project.cover_url ?? "",
    coverAlt: project.cover_alt ?? `Visuel du projet ${project.title}`,
    coverCaption: project.cover_caption ?? "",
    type: project.project_type ?? "",
    roleLabel: project.role_label ?? "Mon rôle",
    role: project.role ?? "",
    ...(project.disclaimer ? { disclaimer: project.disclaimer } : {}),
    projectLabel: project.project_label ?? "Le projet",
    projectHeading: project.project_heading ?? project.title,
    context: project.context ?? "",
    objective: project.objective ?? "",
    features: project.features,
    contributionLabel: project.contribution_label ?? "Mon travail",
    contributionHeading: project.contribution_heading ?? "Réalisations",
    ...(project.contribution_intro ? { contributionIntro: project.contribution_intro } : {}),
    realizations: project.realizations,
    skills: project.skills,
    galleryHeading: project.gallery_heading ?? "Galerie",
    galleryDescription: project.gallery_description ?? "",
    ...(nextProject
      ? {
          nextProject: {
            number: nextProject.number,
            title: nextProject.title,
            href: `/projets/${nextProject.slug}`,
          },
        }
      : {}),
  };

  return <ProjectDetail project={content} />;
}
