import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { getSupabaseClient, isAdminProfile } from "@/lib/supabase";
import { verifyAdminSession } from "@/lib/admin-auth-server";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Connexion — SΛLMA Admin" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const persistentClient = getSupabaseClient(true);
      const temporaryClient = getSupabaseClient(false);
      const signOutResults = await Promise.all([
        persistentClient.auth.signOut(),
        temporaryClient.auth.signOut(),
      ]);
      const signOutError = signOutResults.find((result) => result.error)?.error;
      if (signOutError) throw signOutError;

      const client = getSupabaseClient(rememberMe);
      const { error: signInError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError("Adresse e-mail ou mot de passe incorrect.");
        return;
      }

      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session) {
        setError("La connexion n’a pas pu être vérifiée. Veuillez réessayer.");
        await client.auth.signOut();
        return;
      }

      const { profile } = await verifyAdminSession({
        data: { accessToken: sessionData.session.access_token },
      });

      if (!isAdminProfile(profile)) {
        await client.auth.signOut();
        setError("Ce compte n’est pas autorisé à accéder à l’espace d’administration.");
        return;
      }

      await navigate({ to: "/admin" });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `La connexion a échoué : ${reason.message}`
          : "Une erreur est survenue pendant la connexion.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-aside">
        <Link to="/" className="admin-auth-back">
          <ArrowLeft size={16} aria-hidden="true" />
          Retour au portfolio
        </Link>
        <div className="admin-auth-editorial">
          <img className="admin-auth-logo" src="/images/SALMA.png" alt="SΛLMA" />
          <span className="admin-auth-aside-rule" />
          <p>Un espace pensé pour faire grandir vos idées.</p>
          <span className="admin-auth-aside-note">THIANÉ GNINGUE · PORTFOLIO</span>
        </div>
        <span className="admin-auth-aside-corner" aria-hidden="true">
          T.G.
        </span>
      </div>

      <div className="admin-auth-content">
        <section className="admin-auth-card" aria-labelledby="admin-login-title">
          <div className="admin-auth-mobile-brand">
            <img className="admin-auth-mobile-logo" src="/images/SALMA.png" alt="SΛLMA" />
            <span>THIANÉ GNINGUE</span>
          </div>
          <span className="admin-auth-icon">
            <ShieldCheck size={21} aria-hidden="true" />
          </span>
          <p className="admin-eyebrow">VOTRE ESPACE PRIVÉ</p>
          <h1 id="admin-login-title">Espace d’administration</h1>
          <p className="admin-auth-welcome">
            Heureuse de vous retrouver. Connectez-vous pour accéder à votre espace.
          </p>

          <form className="admin-login-form" onSubmit={(event) => void handleSubmit(event)}>
            <label className="admin-field">
              <span>Adresse e-mail</span>
              <span className="admin-input-wrap">
                <Mail size={17} aria-hidden="true" />
                <input
                  autoComplete="email"
                  autoFocus
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="vous@exemple.com"
                  required
                  type="email"
                  value={email}
                />
              </span>
            </label>

            <label className="admin-field">
              <span>Mot de passe</span>
              <span className="admin-input-wrap">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  autoComplete="current-password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Votre mot de passe"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            <div className="admin-login-options">
              <label className="admin-checkbox-label">
                <input
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  type="checkbox"
                />
                <span>Se souvenir de moi</span>
              </label>
              <Link to="/admin/reset-password">Mot de passe oublié ?</Link>
            </div>

            {error && (
              <p className="admin-form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="admin-button admin-button-primary admin-login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="admin-spinner admin-spinner-small" />
                  Connexion en cours…
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          <p className="admin-auth-footnote">
            <LockKeyhole size={14} aria-hidden="true" />
            Accès réservé à l’administratrice.
          </p>
        </section>
      </div>
    </main>
  );
}
