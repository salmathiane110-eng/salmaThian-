import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Megaphone,
  PenTool,
  Clapperboard,
  LineChart,
  LayoutTemplate,
  Users,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { usePortfolioData } from "@/components/portfolio/PortfolioDataProvider";
import { ProfessionalStatusBadge } from "@/components/portfolio/ProfessionalStatusBadge";

const wrap = "mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-16 xl:px-0";

function Eyebrow({
  n,
  children,
  onDark = false,
  compact = false,
}: {
  n: string;
  children: ReactNode;
  onDark?: boolean;
  compact?: boolean;
}) {
  return (
    <p
      className={`${compact ? "" : "mb-4"} flex items-center ${compact ? "gap-2 text-xs tracking-[0.15em]" : "gap-3 text-sm tracking-[0.2em]"} font-semibold uppercase ${onDark ? "text-secondary" : "text-accent"}`}
    >
      <span className="font-display text-base normal-case tracking-normal">{n}</span>
      <span
        className={`${compact ? "w-6" : "w-10"} h-px ${onDark ? "bg-secondary" : "bg-accent"}`}
        aria-hidden="true"
      />
      {children}
    </p>
  );
}

export function Hero() {
  const { siteSettings } = usePortfolioData();
  const [wordIndex, setWordIndex] = useState(0);
  const [welcomeLength, setWelcomeLength] = useState(0);
  const heroWords = siteSettings.hero_words;
  const welcomeMessage = siteSettings.welcome_message;

  useEffect(() => {
    if (heroWords.length === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const interval = window.setInterval(
      () => setWordIndex((current) => (current + 1) % heroWords.length),
      2400,
    );
    return () => window.clearInterval(interval);
  }, [heroWords.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWelcomeLength(welcomeMessage.length);
      return;
    }

    let length = 0;
    let pause = 0;
    const interval = window.setInterval(() => {
      if (length < welcomeMessage.length) {
        length += 1;
      } else if (pause < 24) {
        pause += 1;
      } else {
        length = 0;
        pause = 0;
      }
      setWelcomeLength(length);
    }, 75);

    return () => window.clearInterval(interval);
  }, [welcomeMessage]);

  const heroTitle = siteSettings.hero_title;
  const heroTitleAccent = heroTitle.slice(4);

  return (
    <section id="top" className="portfolio-hero">
      <div className="portfolio-hero-inner">
        <figure className="portfolio-hero-art portfolio-hero-art-left" aria-hidden="true">
          <div className="portfolio-creative-art">
            <span className="portfolio-creative-orbit portfolio-creative-orbit-outer" />
            <span className="portfolio-creative-orbit portfolio-creative-orbit-inner" />
            <span className="portfolio-creative-star">✦</span>
            <span className="portfolio-creative-diamond" />
            <div className="portfolio-creative-swatches">
              <span />
              <span />
              <span />
            </div>
          </div>
        </figure>

        <div className="portfolio-hero-copy">
          <h1 className="portfolio-hero-title">
            <span>{heroTitle.slice(0, 4)}</span>
            <span className="portfolio-hero-title-accent">{heroTitleAccent}</span>
          </h1>
          <p className="portfolio-hero-name bg-wine-gradient">{siteSettings.portfolio_name}</p>
          <p className="portfolio-hero-role">{siteSettings.hero_role}</p>
          {siteSettings.professional_status_visible && (
            <ProfessionalStatusBadge status={siteSettings.professional_status} />
          )}

          <div className="portfolio-word-rotator" aria-label={`J’aime ${heroWords.join(", ")}`}>
            <span className="portfolio-word-rule" aria-hidden="true" />
            <span className="portfolio-word-current" key={heroWords[wordIndex]}>
              {heroWords[wordIndex]}
            </span>
            <span className="portfolio-word-rule" aria-hidden="true" />
          </div>

          <div className="portfolio-welcome-live" role="status" aria-label={welcomeMessage}>
            <span className="portfolio-welcome-sparkle" aria-hidden="true">
              <Sparkles size={19} />
            </span>
            <div className="portfolio-welcome-message">
              <span className="portfolio-welcome-label">UN MOT POUR VOUS</span>
              <p aria-hidden="true">
                {welcomeMessage.slice(0, welcomeLength)}
                <span className="portfolio-type-cursor" />
              </p>
            </div>
            <a href="#apropos" aria-label="Découvrir mon univers">
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </div>

          <div className="portfolio-hero-actions">
            <a className="portfolio-hero-action portfolio-hero-action-primary" href="#projets">
              Découvrir mes projets <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="portfolio-hero-action portfolio-hero-action-secondary" href="#contact">
              Me contacter <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="portfolio-hero-art portfolio-hero-art-right">
          <div className="portfolio-hero-image-frame portfolio-portrait-frame">
            <img
              src={siteSettings.portrait_url ?? ""}
              alt={`Portrait de ${siteSettings.portfolio_name}`}
            />
          </div>
          <figcaption>THIANÉ · RÉFÉRENTE DIGITALE</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function About() {
  const { siteSettings } = usePortfolioData();
  return (
    <section id="apropos" className="bg-wine-gradient py-8 text-primary-foreground lg:py-12">
      <span className="portfolio-about-divider" aria-hidden="true">
        ✦
      </span>
      <div className={wrap}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Eyebrow n="01" onDark compact>
            À propos
          </Eyebrow>
          <a className="portfolio-about-link" href="/a-propos">
            Qui suis-je<span className="portfolio-about-question-mark"> ?</span>
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="portfolio-about-curious-marker">
          <span className="portfolio-about-word portfolio-about-word-curious">Curieuse</span>
        </div>
        <div className="portfolio-about-composition">
          <svg
            className="portfolio-about-connections"
            viewBox="0 0 1000 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M225 145 C325 145 358 285 425 320" />
            <path d="M775 145 C675 145 642 285 575 320" />
            <path d="M95 280 C210 280 315 335 425 355" />
            <path d="M905 280 C790 280 685 335 575 355" />
            <circle cx="500" cy="224" r="5" />
            <circle cx="425" cy="320" r="5" />
            <circle cx="575" cy="320" r="5" />
            <circle cx="425" cy="355" r="4" />
            <circle cx="575" cy="355" r="4" />
          </svg>
          <img
            className="portfolio-about-featured-portrait"
            src={siteSettings.about_portrait_url ?? ""}
            alt="Portrait de Thiané Gningue"
            width={1024}
            height={1536}
            fetchPriority="high"
          />
          <span className="portfolio-about-orbit-question" aria-hidden="true">
            ?
          </span>
          <span
            className="portfolio-about-orbit-question portfolio-about-orbit-question-left"
            aria-hidden="true"
          >
            ?
          </span>
          <span className="portfolio-about-word portfolio-about-word-creative">Créative</span>
          <span className="portfolio-about-word portfolio-about-word-rigorous">Rigoureuse</span>
          <span className="portfolio-about-spark portfolio-about-spark-left" aria-hidden="true">
            ✦
          </span>
          <span className="portfolio-about-spark portfolio-about-spark-right" aria-hidden="true">
            ✧
          </span>
          <span
            className="portfolio-about-side-decoration portfolio-about-side-decoration-left"
            aria-hidden="true"
          />
          <span
            className="portfolio-about-side-decoration portfolio-about-side-decoration-right"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

export function AboutDetails() {
  const { siteSettings } = usePortfolioData();
  const [journeyRun, setJourneyRun] = useState(0);
  const [journeyPaused, setJourneyPaused] = useState(false);

  const replayJourney = () => {
    setJourneyPaused(false);
    setJourneyRun((run) => run + 1);
  };

  return (
    <section className="relative isolate min-h-screen overflow-hidden bg-background pb-20 pt-24 text-foreground lg:pb-28 lg:pt-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-20 -z-10 h-96 w-96 rounded-full bg-secondary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div className={`${wrap} relative`}>
        <header className="mb-6 text-center lg:mb-8">
          <h1 className="font-display text-5xl text-primary sm:text-6xl lg:text-7xl">
            {siteSettings.about_page_title}
          </h1>
        </header>

        <div
          id="apropos-contenu"
          className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,350px)_minmax(0,1fr)] xl:gap-7"
        >
          <article className="about-journey-text flex h-full flex-col justify-center rounded-[2rem] p-5 text-primary-foreground shadow-[0_24px_70px_-45px_rgba(74,16,43,0.45)] backdrop-blur-sm sm:p-6">
            <div className="space-y-3 text-[15px] leading-6 text-primary-foreground/90 sm:text-base">
              {siteSettings.about_left_blocks.map((block) => (
                <p key={block}>{block}</p>
              ))}
            </div>
          </article>

          <div className="mx-auto w-full max-w-[360px] xl:self-center">
            <figure className="about-journey-figure">
              <div
                key={journeyRun}
                className={`about-journey-stage${journeyPaused ? " is-paused" : ""}`}
                role="img"
                aria-label="Animation du parcours de Thiané : du lycée à l’université, puis à l’Orange Digital Center, avant le portrait final."
              >
                <div className="about-journey-laptop-frame" aria-hidden="true">
                  <img src="/images/ordinateur.png" alt="" className="about-journey-laptop" />
                  <div className="about-journey-screen">
                    <img
                      src="/images/lyceeseydinalimamoulaye.png"
                      alt=""
                      className="about-journey-slide about-journey-slide-school"
                    />
                    <img
                      src="/images/unchk.png"
                      alt=""
                      className="about-journey-slide about-journey-slide-university"
                    />
                    <img
                      src="/images/orangedisitalcenter.png"
                      alt=""
                      className="about-journey-slide about-journey-slide-center"
                    />
                    <div className="about-journey-screen-caption">
                      <span className="about-journey-screen-label about-journey-label-school">
                        Lycée Limamou Laye
                      </span>
                      <span className="about-journey-screen-label about-journey-label-university">
                        UNCHK
                      </span>
                      <span className="about-journey-screen-label about-journey-label-center">
                        Orange Digital Center
                      </span>
                    </div>
                  </div>
                </div>
                <img
                  src="/images/photoproodc.png"
                  alt=""
                  className="about-journey-final-portrait"
                />
                <span className="about-journey-burst" aria-hidden="true" />
                <span className="about-journey-spark about-journey-spark-one" aria-hidden="true">
                  ✦
                </span>
                <span className="about-journey-spark about-journey-spark-two" aria-hidden="true">
                  ✧
                </span>
                <span className="about-journey-spark about-journey-spark-three" aria-hidden="true">
                  ✦
                </span>
                <span className="about-journey-spark about-journey-spark-four" aria-hidden="true">
                  ✧
                </span>
                <span className="about-journey-click" aria-hidden="true">
                  <span>✦</span> DÉCLIC <span>✦</span>
                </span>
              </div>
              <figcaption className="about-journey-caption">
                <span>Lycée</span>
                <span>Université</span>
                <span>Orange Digital Center</span>
              </figcaption>
            </figure>
            <div className="about-journey-controls motion-reduce:hidden">
              <button
                type="button"
                onClick={() => setJourneyPaused((paused) => !paused)}
                aria-pressed={journeyPaused}
                className="about-journey-control"
              >
                {journeyPaused ? "Reprendre l’animation" : "Mettre l’animation en pause"}
              </button>
              <button
                type="button"
                onClick={replayJourney}
                className="about-journey-control about-journey-replay"
              >
                Rejouer depuis le début
              </button>
            </div>
          </div>

          <article className="about-journey-text flex h-full flex-col justify-center rounded-[2rem] p-5 text-primary-foreground shadow-[0_24px_70px_-45px_rgba(74,16,43,0.45)] backdrop-blur-sm sm:p-6">
            <div className="space-y-3 text-[15px] leading-6 text-primary-foreground/90 sm:text-base xl:-translate-y-3">
              {siteSettings.about_right_blocks.map((block) => (
                <p key={block}>{block}</p>
              ))}
            </div>
          </article>
        </div>

        <blockquote className="about-journey-quote relative mt-8 overflow-hidden rounded-[2rem] p-7 shadow-[0_24px_70px_-35px_rgba(74,16,43,0.25)] sm:p-10 lg:mt-10 lg:p-12">
          <span
            className="pointer-events-none absolute -right-4 -top-14 font-display text-[13rem] leading-none text-primary/10"
            aria-hidden="true"
          >
            ”
          </span>
          <p className="relative max-w-[56ch] border-l-4 border-primary/35 pl-6 font-display text-xl leading-relaxed text-wine-soft sm:text-2xl lg:text-3xl">
            {siteSettings.about_quote_highlight &&
            siteSettings.about_quote.includes(siteSettings.about_quote_highlight) ? (
              <>
                {siteSettings.about_quote.split(siteSettings.about_quote_highlight)[0]}
                <strong className="font-semibold text-primary">
                  {siteSettings.about_quote_highlight}
                </strong>
                {siteSettings.about_quote.split(siteSettings.about_quote_highlight)[1]}
              </>
            ) : (
              siteSettings.about_quote
            )}
          </p>
        </blockquote>
      </div>
    </section>
  );
}

const skillIcons: Record<string, LucideIcon> = {
  Megaphone,
  Users,
  PenTool,
  Clapperboard,
  LayoutTemplate,
  LineChart,
};

export function Skills() {
  const { skills, tools } = usePortfolioData();
  return (
    <section id="competences" className={`${wrap} relative isolate overflow-x-clip py-20 lg:py-28`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 top-24 -z-10 h-64 w-64 rounded-full bg-secondary/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-2/3 -z-10 h-52 w-52 rounded-full bg-accent/5 blur-3xl"
      />
      <Eyebrow n="02">Compétences</Eyebrow>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(240px,0.65fr)] lg:items-end">
        <h2 className="max-w-[19ch] text-3xl text-primary lg:text-4xl">
          Un profil polyvalent, au carrefour de la stratégie et de la création.
        </h2>
        <p className="max-w-md border-l-2 border-accent/45 pl-5 leading-relaxed text-muted-foreground">
          De l’analyse à la création, je mobilise mes compétences pour faire avancer des projets
          digitaux de façon cohérente.
        </p>
      </div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((skill, index) => {
          const Icon = skill.icon_name ? skillIcons[skill.icon_name] : undefined;
          return (
            <article
              key={skill.id}
              className="group relative flex min-h-[250px] flex-col overflow-hidden rounded-2xl border border-wine/40 bg-card/85 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-wine/75 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary/45 text-accent transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground motion-reduce:transition-none">
                  {Icon ? (
                    <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </span>
                <span className="font-display text-4xl leading-none text-primary/12">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-7 font-display text-2xl text-primary">{skill.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{skill.description}</p>
              <span
                aria-hidden="true"
                className="mt-auto block h-1 w-10 rounded-full bg-accent transition-all duration-300 group-hover:w-16 motion-reduce:transition-none"
              />
            </article>
          );
        })}
      </div>
      <div className="mt-12 overflow-hidden rounded-3xl bg-wine-gradient p-6 text-primary-foreground sm:p-8 lg:mt-14 lg:p-10">
        <div className="flex items-center gap-4">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-primary">
            <Sparkles size={19} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
              Mon écosystème
            </p>
            <h3 className="mt-1 font-display text-3xl">Outils</h3>
          </div>
        </div>
        <div className="portfolio-tools-marquee mt-7" aria-label="Outils utilisés">
          <div className="portfolio-tools-track">
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                className="portfolio-tools-list"
                aria-hidden={copy === 1 ? "true" : undefined}
              >
                {tools.map((tool) => (
                  <li className="portfolio-tool" key={`${copy}-${tool.name}`}>
                    <span className="portfolio-tool-logo">
                      {tool.logo_url ? <img src={tool.logo_url} alt="" /> : null}
                    </span>
                    <span className="portfolio-tool-copy">
                      <strong>{tool.name}</strong>
                      <small>{tool.role}</small>
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  const { projects } = usePortfolioData();
  return (
    <section id="projets" className="bg-wine-gradient py-16 text-primary-foreground lg:py-28">
      <div className={wrap}>
        <Eyebrow n="03" onDark>
          Projets
        </Eyebrow>
        <h2 className="max-w-[18ch] text-4xl text-primary-foreground lg:text-5xl">
          Réalisations choisies.
        </h2>
        <div className="mt-14 space-y-20 lg:space-y-28">
          {projects.map((project, i) => (
            <article
              key={project.id}
              className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
            >
              <div
                className={`overflow-hidden rounded-xl ring-1 ring-primary-foreground/20 lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}
              >
                {project.cover_url ? (
                  <img
                    src={project.cover_url}
                    width={1600}
                    height={912}
                    loading="lazy"
                    alt={project.cover_alt ?? `Visuel du projet ${project.title}`}
                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="grid aspect-video place-items-center bg-secondary/20 text-sm font-semibold text-primary-foreground/70">
                    Visuel à ajouter
                  </div>
                )}
              </div>
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
                <p className="text-sm font-semibold text-secondary">
                  {project.category}
                  {project.date_label ? ` · ${project.date_label}` : ""}
                </p>
                <h3 className="mt-3 text-3xl text-primary-foreground">{project.title}</h3>
                <p className="mt-4 leading-relaxed text-secondary/90">{project.summary}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {project.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-md bg-primary-foreground/10 px-3 py-1 text-sm font-medium text-primary-foreground"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
                <a
                  href={`/projets/${project.slug}`}
                  className="mt-6 inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
                >
                  Découvrir le projet <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Education() {
  const { experiences } = usePortfolioData();
  return (
    <section id="parcours" className={`${wrap} grid gap-10 py-16 lg:grid-cols-12 lg:py-28`}>
      <div className="lg:col-span-4">
        <Eyebrow n="04">Parcours</Eyebrow>
        <h2 className="text-4xl text-primary lg:text-5xl">Formation.</h2>
        <span
          className="mt-8 hidden h-1 w-24 rounded-full bg-primary lg:block"
          aria-hidden="true"
        />
      </div>
      <ol className="lg:col-span-7 lg:col-start-6">
        {experiences.map((experience) => (
          <li
            key={experience.id}
            className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 border-b border-primary/15 py-7 first:pt-0"
          >
            <GraduationCap
              className="mt-1 h-5 w-5 text-accent"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="min-w-0">
              {experience.period_label && (
                <p className="text-sm font-medium text-primary/70">{experience.period_label}</p>
              )}
              <h3 className="mt-1 text-2xl text-primary">{experience.title}</h3>
              <p className="mt-1 text-muted-foreground">{experience.organization}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function formatCertificationDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function Certifications() {
  const { certifications } = usePortfolioData();
  if (certifications.length === 0) return null;

  return (
    <>
      <div className="portfolio-certifications-divider" aria-hidden="true">
        <span />
        <span>✦</span>
        <span />
      </div>
      <section id="certifications" className={`${wrap} py-16 lg:py-28`}>
        <Eyebrow n="05">Certifications</Eyebrow>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.55fr)] lg:items-end">
          <h2 className="max-w-[18ch] text-3xl text-primary lg:text-4xl">
            Certifications &amp; attestations.
          </h2>
          <p className="max-w-md border-l-2 border-accent/45 pl-5 leading-relaxed text-muted-foreground">
            Des acquis vérifiables, issus de formations et de parcours professionnels.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {certifications.map((certification) => (
            <article
              key={certification.id}
              className="flex min-h-[270px] flex-col rounded-2xl border border-wine/25 bg-card/85 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-wine/55 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-secondary/45 text-accent">
                  <Award size={22} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="text-right text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                  {formatCertificationDate(certification.issue_date)}
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl text-primary">{certification.title}</h3>
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                {certification.organization}
              </p>
              {certification.description && (
                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {certification.description}
                </p>
              )}
              {certification.credential_id && (
                <p className="mt-4 text-xs text-muted-foreground">
                  Identifiant : {certification.credential_id}
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                {certification.document_url && (
                  <a
                    className="inline-flex items-center gap-2 rounded-full border border-primary/25 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    href={certification.document_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={15} aria-hidden="true" />
                    Voir le certificat
                  </a>
                )}
                {certification.verification_url && (
                  <a
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-wine-soft"
                    href={certification.verification_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Vérifier
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function Contact() {
  const { siteSettings } = usePortfolioData();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    try {
      const client = getSupabaseClient(false);
      const { error } = await client.from("contact_messages").insert({
        name,
        email,
        subject: subject || null,
        message,
        status: "new",
      });
      if (error) throw error;
      form.reset();
      setSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? `Le message n’a pas pu être envoyé : ${error.message}`
          : "Le message n’a pas pu être envoyé.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  const field =
    "mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-foreground outline-hidden transition-colors focus:border-accent focus:ring-2 focus:ring-ring/30";
  return (
    <section id="contact" className="bg-primary py-16 text-primary-foreground lg:py-28">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <Eyebrow n="05" onDark>
            Contact
          </Eyebrow>
          <h2 className="text-4xl text-primary-foreground lg:text-5xl">Travaillons ensemble.</h2>
          <p className="mt-5 max-w-[45ch] text-lg leading-relaxed text-secondary/90">
            Un stage, un projet ou une collaboration ? Écrivez-moi, je vous réponds rapidement.
          </p>
          <ul className="mt-8 space-y-4">
            <li>
              <a
                href={`mailto:${siteSettings.contact_email}`}
                className="inline-flex items-center gap-3 font-medium text-primary-foreground hover:text-secondary"
              >
                <Mail className="h-5 w-5 text-secondary" /> {siteSettings.contact_email}
              </a>
            </li>
            <li>
              <a
                href={`tel:${siteSettings.contact_phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-3 font-medium text-primary-foreground hover:text-secondary"
              >
                <Phone className="h-5 w-5 text-secondary" /> {siteSettings.contact_phone}
              </a>
            </li>
            <li className="inline-flex items-center gap-3 font-medium text-primary-foreground">
              <MapPin className="h-5 w-5 text-secondary" /> {siteSettings.contact_location}
            </li>
          </ul>
        </div>
        <div className="rounded-xl bg-background p-6 shadow-sm lg:col-span-6 lg:col-start-7 lg:p-10">
          {sent ? (
            <div role="status" className="flex flex-col items-start gap-3 py-10">
              <CheckCircle2 className="h-8 w-8 text-accent" />
              <h3 className="text-3xl text-primary">Merci pour votre message !</h3>
              <p className="text-muted-foreground">Je reviens vers vous très vite.</p>
            </div>
          ) : (
            <form onSubmit={(event) => void onSubmit(event)} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-primary">
                  Nom
                  <input required name="name" className={field} />
                </label>
                <label className="block text-sm font-semibold text-primary">
                  E-mail
                  <input required type="email" name="email" className={field} />
                </label>
              </div>
              <label className="block text-sm font-semibold text-primary">
                Objet
                <input name="subject" className={field} />
              </label>
              <label className="block text-sm font-semibold text-primary">
                Message
                <textarea required name="message" rows={5} className={field} />
              </label>
              {submitError && (
                <p role="alert" className="text-sm font-semibold text-destructive">
                  {submitError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {submitting ? "Envoi…" : "Envoyer"} <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { siteSettings } = usePortfolioData();
  return (
    <footer className="portfolio-footer bg-wine py-12 text-primary-foreground">
      <div className={`${wrap} flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between`}>
        <div className="portfolio-footer-brand">
          <img src={siteSettings.logo_url ?? ""} alt="SΛLMA" />
          <p className="mt-1 text-sm text-secondary">{siteSettings.footer_text}</p>
        </div>
        <p className="text-sm opacity-80">
          © {new Date().getFullYear()} SΛLMA. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
