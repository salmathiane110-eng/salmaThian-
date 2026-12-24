import { createFileRoute } from "@tanstack/react-router";
import { Check, Save, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { useAdminAuth } from "@/lib/use-admin-auth";

export const Route = createFileRoute("/admin/profile")({
  head: () => ({ meta: [{ title: "Mon profil — SΛLMA Admin" }] }),
  component: AdminProfile,
});

function AdminProfile() {
  const { user, profile, client, refreshProfile } = useAdminAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
  }, [profile?.full_name]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = fullName.trim();
    if (!normalizedName) {
      setError("Veuillez saisir votre nom complet.");
      return;
    }
    if (!client || !user) {
      setError("Votre session a expiré. Reconnectez-vous pour modifier votre profil.");
      return;
    }

    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const { error: updateError } = await client
        .from("profiles")
        .update({ full_name: normalizedName })
        .eq("id", user.id)
        .select("id")
        .single();
      if (updateError) throw updateError;
      await refreshProfile();
      setSaved(true);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `La modification n’a pas pu être enregistrée : ${reason.message}`
          : "La modification n’a pas pu être enregistrée.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-profile-page">
      <div className="admin-page-heading">
        <p className="admin-eyebrow">COMPTE ADMINISTRATEUR</p>
        <h1>Mon profil</h1>
        <p>Consultez et mettez à jour les informations de votre compte.</p>
      </div>

      <section className="admin-panel admin-profile-panel">
        <div className="admin-profile-panel-heading">
          <span className="admin-profile-icon">
            <UserRound size={20} aria-hidden="true" />
          </span>
          <div>
            <h2>Informations personnelles</h2>
            <p>Ces informations servent à personnaliser votre espace.</p>
          </div>
        </div>

        <form className="admin-profile-form" onSubmit={(event) => void handleSubmit(event)}>
          <label className="admin-field">
            <span>Nom complet</span>
            <input
              autoComplete="name"
              onChange={(event) => setFullName(event.target.value)}
              required
              value={fullName}
            />
          </label>

          <label className="admin-field">
            <span>Adresse e-mail</span>
            <input autoComplete="email" readOnly value={user?.email ?? ""} />
            <small>L’adresse e-mail est gérée par Supabase Auth.</small>
          </label>

          <label className="admin-field">
            <span>Rôle du compte</span>
            <input readOnly value="Administratrice" />
            <small>
              Le rôle est attribué de manière sécurisée et ne peut pas être modifié ici.
            </small>
          </label>

          {error && (
            <p className="admin-form-error" role="alert">
              {error}
            </p>
          )}
          {saved && (
            <p className="admin-form-success" role="status">
              <Check size={16} aria-hidden="true" />
              Votre profil a été mis à jour.
            </p>
          )}

          <div className="admin-form-actions">
            <button className="admin-button admin-button-primary" disabled={saving} type="submit">
              {saving ? <span className="admin-spinner admin-spinner-small" /> : <Save size={16} />}
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
