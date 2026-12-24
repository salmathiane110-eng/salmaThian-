import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { getSupabaseClient } from "@/lib/supabase";

export const Route = createFileRoute("/admin/reset-password")({
  head: () => ({ meta: [{ title: "Réinitialiser le mot de passe — SΛLMA Admin" }] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [recoverySession, setRecoverySession] = useState(false);
  const [complete, setComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | undefined;

    try {
      const client = getSupabaseClient(true);
      const { data } = client.auth.onAuthStateChange((event) => {
        if (active && event === "PASSWORD_RECOVERY") {
          setRecoverySession(true);
        }
      });
      subscription = data.subscription;
      void client.auth
        .getSession()
        .then(({ error: sessionError }) => {
          if (sessionError) throw sessionError;
          const recoveryInUrl =
            window.location.hash.includes("type=recovery") ||
            new URLSearchParams(window.location.search).get("type") === "recovery";
          if (active && recoveryInUrl) {
            setRecoverySession(true);
          }
        })
        .catch((reason: unknown) => {
          if (active) {
            setError(
              reason instanceof Error ? reason.message : "La vérification du lien a échoué.",
            );
          }
        });
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "La configuration Supabase est indisponible.",
      );
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const handleRequestReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const client = getSupabaseClient(true);
      const { error: requestError } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (requestError) throw requestError;
      setMessage(
        "Si cette adresse est associée à un compte, un lien de réinitialisation vient d’être envoyé.",
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `L’envoi du lien a échoué : ${reason.message}`
          : "L’envoi du lien a échoué.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmation) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const client = getSupabaseClient(true);
      const { error: updateError } = await client.auth.updateUser({ password });
      if (updateError) throw updateError;
      setComplete(true);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `La mise à jour a échoué : ${reason.message}`
          : "La mise à jour a échoué.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-reset-page">
      <Link to="/admin/login" className="admin-reset-back">
        <ArrowLeft size={16} aria-hidden="true" />
        Retour à la connexion
      </Link>
      <section className="admin-auth-card admin-reset-card">
        <div className="admin-auth-mobile-brand">
          <span className="admin-brand-mark">SΛLMA</span>
          <span>THIANÉ GNINGUE</span>
        </div>
        <span className="admin-auth-icon">
          {complete ? (
            <CheckCircle2 size={21} aria-hidden="true" />
          ) : (
            <KeyRound size={21} aria-hidden="true" />
          )}
        </span>
        <p className="admin-eyebrow">SÉCURITÉ DU COMPTE</p>
        <h1>
          {complete
            ? "Mot de passe modifié"
            : recoverySession
              ? "Choisir un nouveau mot de passe"
              : "Mot de passe oublié ?"}
        </h1>
        <p className="admin-auth-welcome">
          {complete
            ? "Votre mot de passe a bien été mis à jour."
            : recoverySession
              ? "Définissez un nouveau mot de passe pour votre compte."
              : "Saisissez l’adresse e-mail associée à votre compte pour recevoir un lien sécurisé."}
        </p>

        {complete ? (
          <Link to="/admin/login" className="admin-button admin-button-primary admin-login-submit">
            Retourner à la connexion
          </Link>
        ) : recoverySession ? (
          <form className="admin-login-form" onSubmit={(event) => void handleChangePassword(event)}>
            <label className="admin-field">
              <span>Nouveau mot de passe</span>
              <span className="admin-input-wrap">
                <KeyRound size={17} aria-hidden="true" />
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </span>
            </label>
            <label className="admin-field">
              <span>Confirmer le mot de passe</span>
              <span className="admin-input-wrap">
                <KeyRound size={17} aria-hidden="true" />
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                  type="password"
                  value={confirmation}
                />
              </span>
            </label>
            {error && (
              <p className="admin-form-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="admin-button admin-button-primary admin-login-submit"
              disabled={loading}
            >
              {loading ? "Mise à jour…" : "Mettre à jour le mot de passe"}
            </button>
          </form>
        ) : (
          <form className="admin-login-form" onSubmit={(event) => void handleRequestReset(event)}>
            <label className="admin-field">
              <span>Adresse e-mail</span>
              <span className="admin-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </span>
            </label>
            {error && (
              <p className="admin-form-error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="admin-form-success" role="status">
                {message}
              </p>
            )}
            <button
              className="admin-button admin-button-primary admin-login-submit"
              disabled={loading}
            >
              {loading ? "Envoi en cours…" : "Envoyer le lien"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
