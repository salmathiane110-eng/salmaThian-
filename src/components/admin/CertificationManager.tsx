import {
  Check,
  Edit3,
  Eye,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { isValidVerificationUrl, validateCertificationFile } from "@/lib/certifications";
import type { Certification } from "@/lib/supabase";
import { useAdminAuth } from "@/lib/use-admin-auth";

type CertificationFormValues = {
  title: string;
  organization: string;
  description: string;
  issue_date: string;
  expiration_date: string;
  verification_url: string;
  credential_id: string;
  is_published: boolean;
  display_order: number;
};

const emptyFormValues: CertificationFormValues = {
  title: "",
  organization: "",
  description: "",
  issue_date: "",
  expiration_date: "",
  verification_url: "",
  credential_id: "",
  is_published: false,
  display_order: 0,
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function getFileExtension(file: File) {
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  return "jpg";
}

export function CertificationManager() {
  const { client } = useAdminAuth();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortDirection, setSortDirection] = useState<"desc" | "asc">("desc");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Certification | null>(null);
  const [formValues, setFormValues] = useState<CertificationFormValues>(emptyFormValues);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [removeDocument, setRemoveDocument] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [existingDocumentUrl, setExistingDocumentUrl] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Certification | null>(null);
  const [viewDocumentUrl, setViewDocumentUrl] = useState<string | null>(null);

  const loadCertifications = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: loadError } = await client
        .from("certifications")
        .select("*")
        .order("display_order")
        .order("issue_date", { ascending: false });
      if (loadError) throw loadError;
      setCertifications(data ?? []);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Les certifications n’ont pas pu être chargées : ${reason.message}`
          : "Les certifications n’ont pas pu être chargées.",
      );
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void loadCertifications();
  }, [loadCertifications]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const filteredCertifications = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return certifications
      .filter((certification) => {
        if (!query) return true;
        return (
          certification.title.toLocaleLowerCase("fr").includes(query) ||
          certification.organization.toLocaleLowerCase("fr").includes(query)
        );
      })
      .sort((first, second) => {
        const comparison = first.issue_date.localeCompare(second.issue_date);
        return sortDirection === "desc" ? -comparison : comparison;
      });
  }, [certifications, search, sortDirection]);

  const resetEditor = () => {
    setEditing(null);
    setFormValues(emptyFormValues);
    setSelectedFile(null);
    setFileError(null);
    setRemoveDocument(false);
    setExistingDocumentUrl(null);
  };

  const openCreate = () => {
    resetEditor();
    setEditorOpen(true);
    setError(null);
    setSuccess(null);
  };

  const openEdit = async (certification: Certification) => {
    resetEditor();
    setEditing(certification);
    setFormValues({
      title: certification.title,
      organization: certification.organization,
      description: certification.description ?? "",
      issue_date: certification.issue_date,
      expiration_date: certification.expiration_date ?? "",
      verification_url: certification.verification_url ?? "",
      credential_id: certification.credential_id ?? "",
      is_published: certification.is_published,
      display_order: certification.display_order,
    });
    setEditorOpen(true);
    setError(null);
    setSuccess(null);

    if (client && certification.document_path) {
      const { data, error: signedUrlError } = await client.storage
        .from("certifications")
        .createSignedUrl(certification.document_path, 3600);
      if (signedUrlError) {
        setError(`La prévisualisation du document a échoué : ${signedUrlError.message}`);
      } else {
        setExistingDocumentUrl(data?.signedUrl ?? null);
      }
    }
  };

  const openView = async (certification: Certification) => {
    setViewing(certification);
    setViewDocumentUrl(null);
    setError(null);
    if (client && certification.document_path) {
      const { data, error: signedUrlError } = await client.storage
        .from("certifications")
        .createSignedUrl(certification.document_path, 3600);
      if (signedUrlError) {
        setError(`La consultation du document a échoué : ${signedUrlError.message}`);
      } else {
        setViewDocumentUrl(data?.signedUrl ?? null);
      }
    }
  };

  const updateFormValue = <Key extends keyof CertificationFormValues>(
    key: Key,
    value: CertificationFormValues[Key],
  ) => {
    setFormValues((current) => ({ ...current, [key]: value }));
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    setRemoveDocument(false);
    setFileError(file ? validateCertificationFile(file) : null);
  };

  const uploadDocument = async (file: File) => {
    if (!client) throw new Error("Votre session a expiré.");
    const path = `certifications/${crypto.randomUUID()}.${getFileExtension(file)}`;
    const { error: uploadError } = await client.storage
      .from("certifications")
      .upload(path, file, { upsert: false });
    if (uploadError) throw uploadError;
    return path;
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client) {
      setError("Votre session a expiré. Reconnectez-vous.");
      return;
    }

    const title = formValues.title.trim();
    const organization = formValues.organization.trim();
    const verificationUrl = formValues.verification_url.trim();
    if (!title || !organization || !formValues.issue_date) {
      setError("Renseignez l’intitulé, l’organisme et la date d’obtention.");
      return;
    }
    if (!isValidVerificationUrl(verificationUrl)) {
      setError("Le lien de vérification doit être une URL http ou https valide.");
      return;
    }
    if (formValues.expiration_date && formValues.expiration_date < formValues.issue_date) {
      setError("La date d’expiration doit être postérieure à la date d’obtention.");
      return;
    }
    if (selectedFile) {
      const validationError = validateCertificationFile(selectedFile);
      if (validationError) {
        setFileError(validationError);
        return;
      }
    }

    setSaving(true);
    setError(null);
    setSuccess(null);
    let uploadedPath: string | null = null;

    try {
      if (selectedFile) {
        uploadedPath = await uploadDocument(selectedFile);
      }

      const documentPath =
        uploadedPath ?? (removeDocument ? null : (editing?.document_path ?? null));
      const payload = {
        title,
        organization,
        description: formValues.description.trim() || null,
        issue_date: formValues.issue_date,
        expiration_date: formValues.expiration_date || null,
        verification_url: verificationUrl || null,
        credential_id: formValues.credential_id.trim() || null,
        document_path: documentPath,
        is_published: formValues.is_published,
        display_order: formValues.display_order,
      };

      const response = editing
        ? await client
            .from("certifications")
            .update(payload)
            .eq("id", editing.id)
            .select("id")
            .single()
        : await client.from("certifications").insert(payload).select("id").single();
      if (response.error) throw response.error;

      const oldPath = editing?.document_path;
      if (oldPath && (uploadedPath || removeDocument) && oldPath !== uploadedPath) {
        const { error: cleanupError } = await client.storage
          .from("certifications")
          .remove([oldPath]);
        if (cleanupError) {
          setSuccess("Certification enregistrée. L’ancien document n’a pas pu être supprimé.");
        } else {
          setSuccess("Certification enregistrée.");
        }
      } else {
        setSuccess("Certification enregistrée.");
      }

      setEditorOpen(false);
      resetEditor();
      await loadCertifications();
    } catch (reason) {
      if (uploadedPath) {
        await client.storage.from("certifications").remove([uploadedPath]);
      }
      setError(
        reason instanceof Error
          ? `Enregistrement impossible : ${reason.message}`
          : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (certification: Certification) => {
    if (!client) return;
    setError(null);
    setSuccess(null);
    try {
      const { error: updateError } = await client
        .from("certifications")
        .update({ is_published: !certification.is_published })
        .eq("id", certification.id);
      if (updateError) throw updateError;
      setSuccess(
        certification.is_published
          ? "Certification masquée sur le portfolio."
          : "Certification publiée sur le portfolio.",
      );
      await loadCertifications();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Modification de visibilité impossible : ${reason.message}`
          : "Modification de visibilité impossible.",
      );
    }
  };

  const deleteCertification = async (certification: Certification) => {
    if (!client) return;
    if (!window.confirm(`Supprimer « ${certification.title} » ?`)) return;
    setError(null);
    setSuccess(null);
    try {
      const { error: deleteError } = await client
        .from("certifications")
        .delete()
        .eq("id", certification.id);
      if (deleteError) throw deleteError;

      if (certification.document_path) {
        const { error: storageError } = await client.storage
          .from("certifications")
          .remove([certification.document_path]);
        if (storageError) {
          setSuccess("Certification supprimée. Le document associé n’a pas pu être supprimé.");
        } else {
          setSuccess("Certification supprimée.");
        }
      } else {
        setSuccess("Certification supprimée.");
      }
      await loadCertifications();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Suppression impossible : ${reason.message}`
          : "Suppression impossible.",
      );
    }
  };

  const openDocument = async (path: string) => {
    if (!client) return;
    const { data, error: signedUrlError } = await client.storage
      .from("certifications")
      .createSignedUrl(path, 3600);
    if (signedUrlError) {
      setError(`Ouverture du document impossible : ${signedUrlError.message}`);
      return;
    }
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const documentPreviewUrl = selectedFile ? previewUrl : existingDocumentUrl;
  const documentPreviewIsPdf =
    selectedFile?.type === "application/pdf" ||
    (!selectedFile && editing?.document_path?.toLowerCase().endsWith(".pdf"));

  return (
    <div className="admin-certifications-page">
      <div className="admin-page-heading admin-certifications-heading">
        <div>
          <p className="admin-eyebrow">PORTFOLIO</p>
          <h1>Certifications &amp; Attestations</h1>
          <p>Ajoutez vos justificatifs et contrôlez leur publication sur le portfolio.</p>
        </div>
        <div className="admin-certifications-heading-actions">
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={() => void loadCertifications()}
            disabled={loading}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Actualiser
          </button>
          <button className="admin-button admin-button-primary" type="button" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Ajouter une certification
          </button>
        </div>
      </div>

      {error && (
        <p className="admin-form-error admin-certifications-message" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="admin-form-success admin-certifications-message" role="status">
          <Check size={16} aria-hidden="true" />
          {success}
        </p>
      )}

      <section className="admin-panel admin-certifications-toolbar">
        <label className="admin-field">
          <span>Rechercher</span>
          <input
            type="search"
            placeholder="Intitulé ou organisme…"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </label>
        <label className="admin-field">
          <span>Trier par date d’obtention</span>
          <select
            value={sortDirection}
            onChange={(event) => setSortDirection(event.currentTarget.value as "desc" | "asc")}
          >
            <option value="desc">Plus récent d’abord</option>
            <option value="asc">Plus ancien d’abord</option>
          </select>
        </label>
      </section>

      {loading ? (
        <div className="admin-certifications-loading" role="status">
          <span className="admin-spinner" aria-hidden="true" />
          Chargement des certifications…
        </div>
      ) : filteredCertifications.length === 0 ? (
        <div className="admin-panel admin-certifications-empty">
          <FileText size={26} aria-hidden="true" />
          <p>Aucune certification trouvée.</p>
          <button className="admin-button admin-button-primary" type="button" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Ajouter la première certification
          </button>
        </div>
      ) : (
        <div className="admin-certifications-list">
          {filteredCertifications.map((certification) => (
            <article className="admin-panel admin-certification-card" key={certification.id}>
              <div className="admin-certification-card-heading">
                <div>
                  <span
                    className={
                      certification.is_published
                        ? "admin-certification-status is-published"
                        : "admin-certification-status"
                    }
                  >
                    {certification.is_published ? "Publié" : "Non publié"}
                  </span>
                  <h2>{certification.title}</h2>
                  <p>{certification.organization}</p>
                </div>
                <span className="admin-certification-order">
                  Ordre {certification.display_order}
                </span>
              </div>

              <dl className="admin-certification-meta">
                <div>
                  <dt>Obtention</dt>
                  <dd>{formatDate(certification.issue_date)}</dd>
                </div>
                <div>
                  <dt>Document</dt>
                  <dd>{certification.document_path ? "Présent" : "Absent"}</dd>
                </div>
                {certification.expiration_date && (
                  <div>
                    <dt>Expiration</dt>
                    <dd>{formatDate(certification.expiration_date)}</dd>
                  </div>
                )}
              </dl>

              <div className="admin-certification-actions">
                <button
                  type="button"
                  onClick={() => void openView(certification)}
                  aria-label={`Consulter ${certification.title}`}
                >
                  <Eye size={16} aria-hidden="true" />
                  Consulter
                </button>
                <button
                  type="button"
                  onClick={() => void openEdit(certification)}
                  aria-label={`Modifier ${certification.title}`}
                >
                  <Edit3 size={16} aria-hidden="true" />
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => void togglePublished(certification)}
                  aria-label={
                    certification.is_published
                      ? `Masquer ${certification.title}`
                      : `Publier ${certification.title}`
                  }
                >
                  {certification.is_published ? "Masquer" : "Publier"}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCertification(certification)}
                  aria-label={`Supprimer ${certification.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="admin-certification-dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Modifier la certification" : "Ajouter une certification"}
            </DialogTitle>
            <DialogDescription>
              Renseignez les informations puis téléversez le justificatif facultatif.
            </DialogDescription>
          </DialogHeader>

          <form className="admin-certification-form" onSubmit={(event) => void handleSave(event)}>
            <div className="admin-certification-form-grid">
              <label className="admin-field">
                <span>Intitulé *</span>
                <input
                  required
                  value={formValues.title}
                  onChange={(event) => updateFormValue("title", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Organisme délivreur *</span>
                <input
                  required
                  value={formValues.organization}
                  onChange={(event) => updateFormValue("organization", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Date d’obtention *</span>
                <input
                  required
                  type="date"
                  value={formValues.issue_date}
                  onChange={(event) => updateFormValue("issue_date", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Date d’expiration</span>
                <input
                  type="date"
                  value={formValues.expiration_date}
                  onChange={(event) =>
                    updateFormValue("expiration_date", event.currentTarget.value)
                  }
                />
              </label>
              <label className="admin-field admin-certification-wide-field">
                <span>Description</span>
                <textarea
                  rows={4}
                  value={formValues.description}
                  onChange={(event) => updateFormValue("description", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Lien de vérification</span>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formValues.verification_url}
                  onChange={(event) =>
                    updateFormValue("verification_url", event.currentTarget.value)
                  }
                />
              </label>
              <label className="admin-field">
                <span>Identifiant de certification</span>
                <input
                  value={formValues.credential_id}
                  onChange={(event) => updateFormValue("credential_id", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Ordre d’affichage</span>
                <input
                  type="number"
                  value={formValues.display_order}
                  onChange={(event) =>
                    updateFormValue("display_order", Number(event.currentTarget.value))
                  }
                />
              </label>
              <label className="admin-certification-checkbox">
                <input
                  type="checkbox"
                  checked={formValues.is_published}
                  onChange={(event) => updateFormValue("is_published", event.currentTarget.checked)}
                />
                <span>
                  <strong>Afficher sur le portfolio</strong>
                  <small>La certification sera visible publiquement.</small>
                </span>
              </label>
            </div>

            <div className="admin-certification-upload">
              <label className="admin-field">
                <span>Document justificatif</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  onChange={(event) => handleFileChange(event.currentTarget.files?.[0] ?? null)}
                />
                <small>PDF, JPG, JPEG ou PNG — 10 Mo maximum.</small>
              </label>

              {fileError && (
                <p className="admin-form-error" role="alert">
                  {fileError}
                </p>
              )}

              {documentPreviewUrl && !removeDocument && (
                <div className="admin-certification-preview">
                  {documentPreviewIsPdf ? (
                    <iframe src={documentPreviewUrl} title="Prévisualisation du document" />
                  ) : (
                    <img src={documentPreviewUrl} alt="Prévisualisation du document" />
                  )}
                </div>
              )}

              {editing?.document_path && !selectedFile && (
                <button
                  className="admin-button admin-button-secondary"
                  type="button"
                  onClick={() => setRemoveDocument((current) => !current)}
                >
                  {removeDocument ? (
                    <Upload size={15} aria-hidden="true" />
                  ) : (
                    <X size={15} aria-hidden="true" />
                  )}
                  {removeDocument ? "Conserver le document" : "Supprimer le document associé"}
                </button>
              )}
            </div>

            <div className="admin-form-actions">
              <button
                className="admin-button admin-button-secondary"
                type="button"
                onClick={() => setEditorOpen(false)}
              >
                Annuler
              </button>
              <button className="admin-button admin-button-primary" disabled={saving} type="submit">
                {saving ? (
                  <span className="admin-spinner admin-spinner-small" />
                ) : (
                  <Save size={15} />
                )}
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="admin-certification-dialog">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle>{viewing.title}</DialogTitle>
                <DialogDescription>{viewing.organization}</DialogDescription>
              </DialogHeader>
              <dl className="admin-certification-view">
                <div>
                  <dt>Date d’obtention</dt>
                  <dd>{formatDate(viewing.issue_date)}</dd>
                </div>
                {viewing.expiration_date && (
                  <div>
                    <dt>Date d’expiration</dt>
                    <dd>{formatDate(viewing.expiration_date)}</dd>
                  </div>
                )}
                {viewing.credential_id && (
                  <div>
                    <dt>Identifiant</dt>
                    <dd>{viewing.credential_id}</dd>
                  </div>
                )}
                {viewing.description && (
                  <div>
                    <dt>Description</dt>
                    <dd>{viewing.description}</dd>
                  </div>
                )}
              </dl>
              <div className="admin-certification-view-actions">
                {viewing.verification_url && (
                  <a
                    className="admin-button admin-button-secondary"
                    href={viewing.verification_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Vérifier la certification
                  </a>
                )}
                {viewDocumentUrl && (
                  <button
                    className="admin-button admin-button-primary"
                    type="button"
                    onClick={() => void openDocument(viewing.document_path ?? "")}
                  >
                    <FileText size={15} aria-hidden="true" />
                    Voir le certificat
                  </button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
