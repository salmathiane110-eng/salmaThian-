import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { usePortfolioData } from "@/components/portfolio/PortfolioDataProvider";

export function Header() {
  const { navigationItems, siteSettings } = usePortfolioData();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHomePage = useRouterState({
    select: (state) => state.location.pathname === "/",
  });

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`portfolio-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="portfolio-nav-shell">
        <a
          href={isHomePage ? "#top" : "/#top"}
          className="portfolio-logo-link"
          aria-label="SΛLMA, accueil"
        >
          <img className="portfolio-logo" src={siteSettings.logo_url ?? ""} alt="SΛLMA" />
        </a>
        <nav aria-label="Navigation principale" className="portfolio-nav-desktop">
          {navigationItems.map((link) => (
            <a
              key={link.id}
              href={isHomePage ? link.href : `/${link.href}`}
              className="portfolio-nav-link"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <button
          className="portfolio-menu-toggle"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls="portfolio-mobile-nav"
          onClick={() => setOpen(!open)}
          type="button"
        >
          {open ? <X /> : <Menu />}
        </button>
        {open && (
          <nav
            id="portfolio-mobile-nav"
            aria-label="Navigation mobile"
            className="portfolio-nav-mobile"
          >
            {navigationItems.map((link) => (
              <a
                key={link.id}
                href={isHomePage ? link.href : `/${link.href}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
