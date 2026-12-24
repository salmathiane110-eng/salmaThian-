import { createFileRoute } from "@tanstack/react-router";
import { Activity, ArrowUpRight, LockKeyhole, UserRound } from "lucide-react";

import { useAdminAuth } from "@/lib/use-admin-auth";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Tableau de bord — SΛLMA Admin" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = useAdminAuth();

  return (
    <div className="admin-dashboard">
      <section className="admin-welcome-panel">
        <div>
          <p className="admin-eyebrow">VOTRE ESPACE DE GESTION</p>
          <h1>
            Bonjour, <span>Thiané</span>.
          </h1>
          <p className="admin-welcome-copy">
            Bienvenue dans votre espace d’administration. Tout est prêt pour faire vivre votre
            portfolio, à votre rythme.
          </p>
        </div>
        <div className="admin-welcome-art" aria-hidden="true">
          <span className="admin-welcome-orbit admin-welcome-orbit-outer" />
          <span className="admin-welcome-orbit admin-welcome-orbit-inner" />
          <span className="admin-welcome-star">✦</span>
          <span className="admin-welcome-diamond" />
          <span className="admin-welcome-swatches">
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>

      <section className="admin-stat-grid" aria-label="État de l’espace">
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <LockKeyhole size={18} aria-hidden="true" />
          </span>
          <span className="admin-stat-label">Connexion</span>
          <strong>Active</strong>
          <span className="admin-stat-note">Session authentifiée</span>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <UserRound size={18} aria-hidden="true" />
          </span>
          <span className="admin-stat-label">Votre compte</span>
          <strong>Administratrice</strong>
          <span className="admin-stat-note">{user?.email}</span>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
          <span className="admin-stat-label">Modules disponibles</span>
          <strong>10 sur 11</strong>
          <span className="admin-stat-note">Modules opérationnels</span>
        </article>
      </section>

      <section className="admin-lower-grid">
        <article className="admin-panel admin-activity-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">SUIVI</p>
              <h2>Activités récentes</h2>
            </div>
            <span className="admin-panel-icon">
              <Activity size={18} aria-hidden="true" />
            </span>
          </div>
          <div className="admin-empty-state">
            <span className="admin-empty-mark">
              <Activity size={20} aria-hidden="true" />
            </span>
            <p>Aucune activité pour le moment</p>
            <span>Vos prochaines actions apparaîtront ici.</span>
          </div>
        </article>

        <article className="admin-panel admin-next-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="admin-eyebrow">ENSUITE</p>
              <h2>Modules disponibles</h2>
            </div>
          </div>
          <p className="admin-next-copy">
            Gérez les contenus essentiels du portfolio depuis ces modules.
          </p>
          <div className="admin-module-chips">
            <span>Paramètres</span>
            <span>Navigation</span>
            <span>Compétences</span>
            <span>Outils</span>
            <span>Projets</span>
            <span>Formations</span>
            <span>Messages</span>
            <span>Certifications &amp; Attestations</span>
          </div>
          <p className="admin-next-footnote">
            Les modifications sont synchronisées avec le portfolio public.
          </p>
        </article>
      </section>
    </div>
  );
}
