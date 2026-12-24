import { ArrowLeft, ArrowRight } from "lucide-react";
import { Footer } from "@/components/portfolio/Sections";
import { Header } from "@/components/portfolio/Header";

export type ProjectDetailContent = {
  number: string;
  category: string;
  title: string;
  intro: string;
  cover: string;
  coverAlt: string;
  coverCaption: string;
  type: string;
  roleLabel: string;
  role: string;
  disclaimer?: string;
  projectLabel: string;
  projectHeading: string;
  context: string;
  objective: string;
  features?: string[];
  contributionLabel: string;
  contributionHeading: string;
  contributionIntro?: string;
  realizations: string[];
  skills: string[];
  galleryHeading: string;
  galleryDescription: string;
  nextProject?: {
    number: string;
    title: string;
    href: string;
  };
};

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-16 xl:px-0";

export function ProjectDetail({ project }: { project: ProjectDetailContent }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="main">
        <article>
          <header className="bg-wine-gradient text-primary-foreground">
            <div className={`${wrap} pb-16 pt-28 lg:pb-24 lg:pt-36`}>
              <a
                href="/#projets"
                className="inline-flex items-center gap-2 text-sm font-semibold text-secondary transition-colors hover:text-primary-foreground"
              >
                <ArrowLeft size={17} aria-hidden="true" />
                Tous les projets
              </a>
              <div className="mt-12 grid items-end gap-8 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-secondary sm:text-sm">
                    Projet {project.number} · {project.category}
                  </p>
                  <h1 className="mt-5 max-w-[12ch] font-display text-5xl leading-[0.98] sm:text-6xl lg:text-7xl">
                    {project.title}
                  </h1>
                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
                    {project.intro}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden font-display text-8xl leading-none text-secondary/25 md:block lg:text-[10rem]"
                >
                  {project.number}
                </span>
              </div>
            </div>
          </header>

          <div className={`${wrap} -mt-6 lg:-mt-10`}>
            <figure className="overflow-hidden rounded-2xl border border-primary/10 bg-card shadow-xl">
              {project.cover ? (
                <img
                  src={project.cover}
                  alt={project.coverAlt}
                  width={1600}
                  height={912}
                  fetchPriority="high"
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="grid aspect-[16/9] place-items-center bg-secondary/30 text-sm font-semibold text-muted-foreground">
                  Visuel à ajouter
                </div>
              )}
              <figcaption className="border-t border-primary/10 px-5 py-3 text-sm text-muted-foreground sm:px-7">
                {project.coverCaption}
              </figcaption>
            </figure>
          </div>

          <div className={`${wrap} pb-20 pt-14 lg:pb-28 lg:pt-20`}>
            <section
              aria-label="Informations sur le projet"
              className="rounded-2xl border border-primary/10 bg-card p-5 shadow-sm sm:p-7"
            >
              <dl className="grid gap-6 sm:grid-cols-3 sm:gap-4">
                <InfoItem label="Type de projet" value={project.type} />
                <InfoItem label="Catégorie" value={project.category} />
                <InfoItem label={project.roleLabel} value={project.role} />
              </dl>
            </section>

            {project.disclaimer && (
              <p className="mt-5 rounded-xl border-l-4 border-accent bg-secondary/35 px-5 py-4 text-sm leading-relaxed text-foreground/80">
                {project.disclaimer}
              </p>
            )}

            <section className="mt-20 grid gap-10 lg:mt-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">
                  {project.projectLabel}
                </p>
                <h2 className="mt-3 font-display text-4xl text-primary sm:text-5xl">
                  {project.projectHeading}
                </h2>
              </div>
              <div className="grid gap-8 sm:grid-cols-2">
                <InfoBlock title="Contexte" content={project.context} />
                <InfoBlock title="Objectif" content={project.objective} />
                {project.features && (
                  <div className="rounded-2xl border border-primary/10 bg-secondary/20 p-5 sm:col-span-2 sm:p-7">
                    <h3 className="font-display text-2xl text-primary">
                      Fonctionnalités imaginées
                    </h3>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {project.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 leading-relaxed">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            <section className="mt-20 rounded-3xl bg-wine-gradient p-6 text-primary-foreground sm:p-10 lg:mt-28 lg:p-14">
              <div className="max-w-2xl">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-secondary">
                  {project.contributionLabel}
                </p>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl">
                  {project.contributionHeading}
                </h2>
                {project.contributionIntro && (
                  <p className="mt-4 leading-relaxed text-primary-foreground/80">
                    {project.contributionIntro}
                  </p>
                )}
              </div>
              <ol className="mt-9 grid gap-x-12 sm:grid-cols-2">
                {project.realizations.map((realization, index) => (
                  <li
                    key={realization}
                    className="flex items-start gap-4 border-t border-primary-foreground/20 py-4"
                  >
                    <span className="font-display text-xl text-secondary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="pt-1 leading-relaxed">{realization}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="mt-20 lg:mt-28">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">
                Savoir-faire
              </p>
              <h2 className="mt-3 font-display text-4xl text-primary sm:text-5xl">
                Compétences mobilisées
              </h2>
              <ul className="mt-7 flex flex-wrap gap-3">
                {project.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-primary/15 bg-secondary/35 px-5 py-2.5 text-sm font-semibold text-primary"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-20 lg:mt-28">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">
                    Galerie
                  </p>
                  <h2 className="mt-3 font-display text-4xl text-primary sm:text-5xl">
                    {project.galleryHeading}
                  </h2>
                </div>
                <span className="text-sm text-muted-foreground">Visuels détaillés à venir</span>
              </div>
              <div className="mt-7 rounded-2xl border border-dashed border-primary/20 bg-secondary/20 px-6 py-12 text-center sm:px-10">
                <p className="font-display text-2xl text-primary">
                  La suite de la galerie arrive bientôt.
                </p>
                <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted-foreground">
                  {project.galleryDescription}
                </p>
              </div>
            </section>

            {project.nextProject ? (
              <a
                href={project.nextProject.href}
                className="group mt-16 flex items-center justify-between gap-6 rounded-2xl border border-primary/10 bg-secondary/30 px-6 py-7 transition-all hover:-translate-y-1 hover:bg-secondary/50 hover:shadow-lg sm:px-10 sm:py-9 lg:mt-20"
              >
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.22em] text-accent sm:text-sm">
                    Projet suivant — {project.nextProject.number}
                  </span>
                  <span className="mt-2 block font-display text-4xl text-primary sm:text-5xl">
                    {project.nextProject.title}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-8 w-8 shrink-0 text-primary transition-transform group-hover:translate-x-2 sm:h-10 sm:w-10"
                />
              </a>
            ) : (
              <div className="mt-16 border-t border-primary/10 pt-8 lg:mt-20">
                <a
                  href="/#projets"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
                >
                  Retour aux projets
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-primary/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0 first:sm:border-l-0 first:sm:pl-0">
      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{label}</dt>
      <dd className="mt-2 leading-relaxed text-foreground">{value}</dd>
    </div>
  );
}

function InfoBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="border-t-2 border-secondary pt-5">
      <h3 className="font-display text-2xl text-primary">{title}</h3>
      <p className="mt-3 leading-relaxed text-muted-foreground">{content}</p>
    </div>
  );
}
