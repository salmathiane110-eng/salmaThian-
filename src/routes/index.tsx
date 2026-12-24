import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/portfolio/Header";
import { PortfolioDataProvider } from "@/components/portfolio/PortfolioDataProvider";
import {
  Hero,
  About,
  Skills,
  Projects,
  Education,
  Certifications,
  Contact,
  Footer,
} from "@/components/portfolio/Sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Thiané Gningue — Référente Digitale en formation" },
      {
        name: "description",
        content:
          "Stratégie de communication, community management, design graphique et production audiovisuelle. Découvrez mon parcours et mes projets.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <PortfolioDataProvider>
      <IndexContent />
    </PortfolioDataProvider>
  );
}

function IndexContent() {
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
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
