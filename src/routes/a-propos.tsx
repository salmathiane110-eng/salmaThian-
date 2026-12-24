import { createFileRoute } from "@tanstack/react-router";

import { Header } from "@/components/portfolio/Header";
import { AboutDetails, Footer } from "@/components/portfolio/Sections";
import { PortfolioDataProvider } from "@/components/portfolio/PortfolioDataProvider";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "Qui suis-je ? — Thiané Gningue" },
      {
        name: "description",
        content:
          "Découvrez le parcours de Thiané Gningue, étudiante en Licence 3 à l’Université Numérique Cheikh Hamidou Kane et apprenante Référente Digitale à Sonatel Academy.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PortfolioDataProvider>
      <AboutPageContent />
    </PortfolioDataProvider>
  );
}

function AboutPageContent() {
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
        <AboutDetails />
      </main>
      <Footer />
    </div>
  );
}
