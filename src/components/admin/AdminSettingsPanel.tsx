import { Check, Eye, EyeOff, RefreshCw, Save, ShieldCheck, UserRound } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { ProfessionalStatusBadge } from "@/components/portfolio/ProfessionalStatusBadge";
import { Switch } from "@/components/ui/switch";
import { isProfessionalStatus, professionalStatusOptions } from "@/lib/professional-status";
import type { SiteSettings } from "@/lib/supabase";
import { useAdminAuth } from "@/lib/use-admin-auth";

export function AdminSettingsPanel() {
  const { client } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingMaintenance, setSavingMaintenance] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [maintenanceError, setMaintenanceError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [maintenanceSaved, setMaintenanceSaved] = useState(false);
  const [statusSaved, setStatusSaved] = useState(false);

  const loadSettings = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setLoadError(null);
    try {
      const { data, error } = await client
        .from("site_settings")
        .select("*")
        .eq("singleton_key", "main")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("La configuration globale du site est introuvable.");
      setSettings(data);
    } catch (reason) {
      setLoadError(
        reason instanceof Error
          ? `Les paramètres n’ont pas pu être chargés : ${reason.message}`
          : "Les paramètres n’ont pas pu être chargés.",
      );
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const saveMaintenance = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !settings) return;
    setSavingMaintenance(true);
    setMaintenanceError(null);
    setMaintenanceSaved(false);
    try {
      const { error } = await client
        .from("site_settings")
        .update({
          maintenance_enabled: settings.maintenance_enabled,
          maintenance_message: settings.maintenance_message.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", settings.id)
        .select("id")
        .single();
      if (error) throw error;
      setMaintenanceSaved(true);
    } catch (reason) {
      setMaintenanceError(
        reason instanceof Error
          ? `Enregistrement impossible : ${reason.message}`
          : "Enregistrement impossible.",
      );
    } finally {
      setSavingMaintenance(false);
    }
  };

  const saveStatus = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !settings) return;
    setSavingStatus(true);
    setStatusError(null);
    setStatusSaved(false);
    try {
      const { error } = await client
        .from("site_settings")
        .update({
          professional_status: settings.professional_status,
          professional_status_visible: settings.professional_status_visible,
          updated_at: new Date().toISOString(),
        })
        .eq("id", settings.id)
        .select("id")
        .single();
      if (error) throw error;
      setStatusSaved(true);
    } catch (reason) {
      setStatusError(
        reason instanceof Error
          ? `Enregistrement impossible : ${reason.message}`
          : "Enregistrement impossible.",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  return (
    <div className="admin-settings-page" id="settings">
      <div className="admin-page-heading admin-settings-heading">
        <div>
          <p className="admin-eyebrow">CONFIGURATION DU PORTFOLIO</p>
          <h1>Paramètres</h1>
          <p>Contrôlez la disponibilité du site et votre statut professionnel public.</p>
        </div>
        <button
          className="admin-button admin-button-secondary"
          type="button"
          onClick={() => void loadSettings()}
          disabled={loading}
        >
          <RefreshCw size={15} aria-hidden="true" />
          Actualiser
        </button>
      </div>

      {loadError && (
        <p className="admin-form-error admin-settings-load-error" role="alert">
          {loadError}
        </p>
      )}

      {loading ? (
        <div className="admin-settings-loading" role="status">
          <span className="admin-spinner" aria-hidden="true" />
          Chargement des paramètres…
        </div>
      ) : settings ? (
        <div className="admin-settings-grid">
          <section className="admin-panel admin-settings-panel">
            <div className="admin-settings-section-heading">
              <span className="admin-panel-icon">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <div>
                <h2>Mode maintenance</h2>
                <p>Affichez une page temporaire aux visiteurs sans fermer l’espace Admin.</p>
              </div>
            </div>

            <form onSubmit={(event) => void saveMaintenance(event)}>
              <div className="admin-settings-switch-row">
                <div>
                  <strong>Activer le mode maintenance</strong>
                  <small>
                    Lorsque ce mode est actif, les pages publiques sont remplacées par la page de
                    maintenance.
                  </small>
                </div>
                <div className="admin-settings-switch-control">
                  <span
                    className={
                      settings.maintenance_enabled
                        ? "admin-settings-state is-active"
                        : "admin-settings-state"
                    }
                  >
                    {settings.maintenance_enabled ? "Activé" : "Désactivé"}
                  </span>
                  <Switch
                    aria-label="Activer le mode maintenance"
                    checked={settings.maintenance_enabled}
                    onCheckedChange={(checked) =>
                      setSettings((current) =>
                        current ? { ...current, maintenance_enabled: checked } : current,
                      )
                    }
                  />
                </div>
              </div>

              <label className="admin-field admin-settings-message">
                <span>Message affiché aux visiteurs</span>
                <textarea
                  required
                  rows={5}
                  value={settings.maintenance_message}
                  onChange={(event) =>
                    setSettings((current) =>
                      current
                        ? { ...current, maintenance_message: event.currentTarget.value }
                        : current,
                    )
                  }
                />
                <small>Ce texte apparaît sur la page de maintenance publique.</small>
              </label>

              {maintenanceError && (
                <p className="admin-form-error" role="alert">
                  {maintenanceError}
                </p>
              )}
              {maintenanceSaved && (
                <p className="admin-form-success" role="status">
                  <Check size={16} aria-hidden="true" />
                  Mode maintenance enregistré.
                </p>
              )}

              <div className="admin-form-actions">
                <button
                  className="admin-button admin-button-primary"
                  disabled={savingMaintenance}
                  type="submit"
                >
                  {savingMaintenance ? (
                    <span className="admin-spinner admin-spinner-small" />
                  ) : (
                    <Save size={15} />
                  )}
                  {savingMaintenance ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </section>

          <section className="admin-panel admin-settings-panel">
            <div className="admin-settings-section-heading">
              <span className="admin-panel-icon">
                <UserRound size={20} aria-hidden="true" />
              </span>
              <div>
                <h2>Statut professionnel</h2>
                <p>Choisissez le badge affiché dans le Hero du portfolio public.</p>
              </div>
            </div>

            <form onSubmit={(event) => void saveStatus(event)}>
              <fieldset className="admin-settings-radio-fieldset">
                <legend>Statut sélectionné</legend>
                <div className="admin-settings-radio-grid">
                  {professionalStatusOptions.map((option) => (
                    <label
                      className={
                        settings.professional_status === option.value
                          ? "admin-settings-radio-card is-selected"
                          : "admin-settings-radio-card"
                      }
                      key={option.value}
                    >
                      <input
                        type="radio"
                        name="professional_status"
                        value={option.value}
                        checked={settings.professional_status === option.value}
                        onChange={(event) => {
                          const nextStatus = event.currentTarget.value;
                          if (!isProfessionalStatus(nextStatus)) return;
                          setSettings((current) =>
                            current ? { ...current, professional_status: nextStatus } : current,
                          );
                        }}
                      />
                      <span>
                        <strong>{option.label}</strong>
                        <small>{option.description}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="admin-settings-preview">
                <span>Aperçu du badge</span>
                <ProfessionalStatusBadge status={settings.professional_status} />
              </div>

              <div className="admin-settings-switch-row admin-settings-visibility">
                <div>
                  <strong>Visibilité sur le portfolio</strong>
                  <small>Masquez le badge sans supprimer le statut enregistré.</small>
                </div>
                <div className="admin-settings-switch-control">
                  <span
                    className={
                      settings.professional_status_visible
                        ? "admin-settings-state is-active"
                        : "admin-settings-state"
                    }
                  >
                    {settings.professional_status_visible ? (
                      <Eye size={13} aria-hidden="true" />
                    ) : (
                      <EyeOff size={13} aria-hidden="true" />
                    )}
                    {settings.professional_status_visible ? "Visible" : "Masqué"}
                  </span>
                  <Switch
                    aria-label="Afficher le badge sur le portfolio"
                    checked={settings.professional_status_visible}
                    onCheckedChange={(checked) =>
                      setSettings((current) =>
                        current ? { ...current, professional_status_visible: checked } : current,
                      )
                    }
                  />
                </div>
              </div>

              {statusError && (
                <p className="admin-form-error" role="alert">
                  {statusError}
                </p>
              )}
              {statusSaved && (
                <p className="admin-form-success" role="status">
                  <Check size={16} aria-hidden="true" />
                  Statut professionnel enregistré.
                </p>
              )}

              <div className="admin-form-actions">
                <button
                  className="admin-button admin-button-primary"
                  disabled={savingStatus}
                  type="submit"
                >
                  {savingStatus ? (
                    <span className="admin-spinner admin-spinner-small" />
                  ) : (
                    <Save size={15} />
                  )}
                  {savingStatus ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </div>
  );
}
