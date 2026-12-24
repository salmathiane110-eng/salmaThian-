import { createFileRoute, Link, Navigate, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  GraduationCap,
  Hammer,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Mail,
  Navigation,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { useState } from "react";

import { useAdminAuth } from "@/lib/use-admin-auth";
import { isAdminProfile } from "@/lib/supabase";
import "@/styles/admin.css";

export const Route = createFileRoute("/admin")({
  component: AdminRoot,
});

function AdminRoot() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname === "/admin/login" || pathname === "/admin/reset-password") {
    return <Outlet />;
  }

  return <ProtectedAdmin />;
}

function ProtectedAdmin() {
  const { user, profile, loading, error, signOut } = useAdminAuth();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="admin-screen-state" role="status">
        <span className="admin-spinner" aria-hidden="true" />
        Vérification de votre accès…
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-screen-state">
        <p className="admin-state-title">Vérification indisponible</p>
        <p>{error}</p>
        <p>Actualisez la page après avoir vérifié la configuration Supabase et les règles RLS.</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;

  if (!isAdminProfile(profile)) {
    return (
      <div className="admin-screen-state">
        <div className="admin-access-mark" aria-hidden="true">
          !
        </div>
        <p className="admin-state-title">Accès réservé</p>
        <p>Ce compte n’a pas le rôle administrateur requis pour accéder à cet espace.</p>
        {signOutError && <p className="admin-form-error">{signOutError}</p>}
        <button
          className="admin-button admin-button-primary"
          onClick={() => {
            void signOut().catch((reason: unknown) =>
              setSignOutError(
                reason instanceof Error ? reason.message : "La déconnexion a échoué.",
              ),
            );
          }}
          type="button"
        >
          <LogOut size={16} aria-hidden="true" />
          Se déconnecter
        </button>
      </div>
    );
  }

  return <AdminWorkspace />;
}

const modules = [
  { label: "Projets", icon: BriefcaseBusiness, to: "/admin/projects" as const },
  { label: "Compétences", icon: Lightbulb, to: "/admin/skills" as const },
  { label: "Formations", icon: GraduationCap, to: "/admin/experiences" as const },
  { label: "Outils", icon: Hammer, to: "/admin/tools" as const },
  { label: "Navigation", icon: Navigation, to: "/admin/navigation" as const },
  { label: "Messages", icon: Mail, to: "/admin/messages" as const },
  {
    label: "Mes cours & Ressources",
    icon: BookOpen,
    to: "/admin/resources" as const,
  },
  {
    label: "Certifications & Attestations",
    icon: Award,
    to: "/admin/certifications" as const,
  },
];

const disabledModules: never[] = [];

function AdminWorkspace() {
  const { user, profile, signOut } = useAdminAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const displayName = profile?.full_name || user?.email || "Administratrice";
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    try {
      await signOut();
      window.location.assign("/admin/login");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "La déconnexion a échoué.");
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand" aria-label="SΛLMA, tableau de bord">
          <img className="admin-brand-logo" src="/images/SALMA.png" alt="SΛLMA" />
          <span className="admin-brand-caption">ESPACE ADMIN</span>
        </Link>

        <p className="admin-nav-label">ESPACE DE TRAVAIL</p>
        <nav className="admin-nav" aria-label="Navigation de l’administration">
          <Link
            to="/admin"
            activeOptions={{ exact: true }}
            className="admin-nav-link"
            activeProps={{ className: "admin-nav-link is-active" }}
          >
            <LayoutDashboard size={18} aria-hidden="true" />
            Tableau de bord
          </Link>
          <Link
            to="/admin/profile"
            className="admin-nav-link"
            activeProps={{ className: "admin-nav-link is-active" }}
          >
            <UserRound size={18} aria-hidden="true" />
            Mon profil
          </Link>
          {modules.map(({ label, icon: Icon, to }) => (
            <Link
              key={label}
              to={to}
              className="admin-nav-link"
              activeProps={{ className: "admin-nav-link is-active" }}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          {disabledModules.map(({ label, icon: Icon }) => (
            <div className="admin-nav-link is-disabled" aria-disabled="true" key={label}>
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              <span className="admin-nav-soon">À venir</span>
            </div>
          ))}
        </nav>
        <Link
          to="/admin/settings"
          className="admin-nav-link admin-settings-link"
          activeProps={{ className: "admin-nav-link admin-settings-link is-active" }}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          <span>Paramètres</span>
        </Link>

        <div className="admin-sidebar-footer">
          <span className="admin-sidebar-dot" />
          Espace privé et sécurisé
        </div>
      </aside>

      <div className="admin-main-column">
        <header className="admin-topbar">
          <div className="admin-topbar-context">
            <img className="admin-topbar-logo" src="/images/SALMA.png" alt="SΛLMA" />
          </div>
          <details
            className="admin-account-menu"
            open={menuOpen}
            onToggle={(event) => setMenuOpen(event.currentTarget.open)}
          >
            <summary aria-label="Ouvrir le menu du compte">
              <span className="admin-avatar">{initials || "TG"}</span>
              <span className="admin-account-name">{displayName}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="admin-account-popover">
              <span className="admin-account-email">{user?.email}</span>
              <Link to="/admin/profile" onClick={() => setMenuOpen(false)}>
                <UserRound size={16} aria-hidden="true" />
                Mon profil
              </Link>
              <button type="button" onClick={() => void handleSignOut()}>
                <LogOut size={16} aria-hidden="true" />
                Se déconnecter
              </button>
            </div>
          </details>
        </header>

        {logoutError && (
          <div className="admin-toast-error" role="alert">
            {logoutError}
          </div>
        )}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
