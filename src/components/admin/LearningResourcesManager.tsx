import {
  BookOpen,
  Check,
  Edit3,
  ExternalLink,
  FileText,
  FolderOpen,
  Link2,
  Plus,
  RefreshCw,
  Save,
  Search,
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
import {
  formatFileSize,
  getLearningResourceFileExtension,
  isValidExternalUrl,
  validateLearningResourceFile,
  type LearningResourceType,
} from "@/lib/learning-resources";
import type {
  LearningResource,
  ResourceModule,
  ResourceSkill,
  ResourceSkillRelation,
  ResourceTheme,
} from "@/lib/supabase";
import { useAdminAuth } from "@/lib/use-admin-auth";

type ResourceFormValues = {
  title: string;
  description: string;
  resource_type: LearningResourceType;
  external_url: string;
  module_id: string;
  theme_id: string;
  tags: string;
};

type CategoryKind = "module" | "theme" | "skill";

const emptyResourceForm: ResourceFormValues = {
  title: "",
  description: "",
  resource_type: "document",
  external_url: "",
  module_id: "",
  theme_id: "",
  tags: "",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function CategoryManager({
  kind,
  modules,
  items,
  onRefresh,
}: {
  kind: CategoryKind;
  modules: ResourceModule[];
  items: ResourceModule[] | ResourceTheme[] | ResourceSkill[];
  onRefresh: () => Promise<void>;
}) {
  const { client } = useAdminAuth();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = kind === "module" ? "Modules" : kind === "theme" ? "Thématiques" : "Compétences";
  const tableName =
    kind === "module"
      ? "resource_modules"
      : kind === "theme"
        ? "resource_themes"
        : "resource_skills";

  const reset = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setModuleId("");
    setError(null);
  };

  const openEdit = (item: ResourceModule | ResourceTheme | ResourceSkill) => {
    setEditingId(item.id);
    setName(item.name);
    setDescription("description" in item ? (item.description ?? "") : "");
    setModuleId("module_id" in item ? item.module_id : "");
    setError(null);
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client) return;
    const normalizedName = name.trim();
    if (!normalizedName || (kind === "theme" && !moduleId)) {
      setError("Renseignez le nom et, pour une thématique, le module associé.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload =
        kind === "module"
          ? { name: normalizedName, description: description.trim() || null }
          : kind === "theme"
            ? { name: normalizedName, module_id: moduleId }
            : { name: normalizedName };

      const response = editingId
        ? await client
            .from(tableName)
            .update(payload as never)
            .eq("id", editingId)
        : await client.from(tableName).insert(payload as never);
      if (response.error) throw response.error;
      reset();
      await onRefresh();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Enregistrement impossible : ${reason.message}`
          : "Enregistrement impossible.",
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: ResourceModule | ResourceTheme | ResourceSkill) => {
    if (!client || !window.confirm(`Supprimer « ${item.name} » ?`)) return;
    setError(null);
    try {
      const { error: deleteError } = await client.from(tableName).delete().eq("id", item.id);
      if (deleteError) throw deleteError;
      await onRefresh();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Suppression impossible : ${reason.message}`
          : "Suppression impossible.",
      );
    }
  };

  return (
    <section className="admin-panel admin-learning-category-panel">
      <div className="admin-learning-category-heading">
        <div>
          <p className="admin-eyebrow">{title.toUpperCase()}</p>
          <h2>{title}</h2>
          <p>Créez et réutilisez les catégories de votre bibliothèque.</p>
        </div>
        <button className="admin-button admin-button-primary" type="button" onClick={reset}>
          <Plus size={15} aria-hidden="true" />
          Ajouter
        </button>
      </div>

      <form className="admin-learning-category-form" onSubmit={(event) => void save(event)}>
        <label className="admin-field">
          <span>Nom *</span>
          <input required value={name} onChange={(event) => setName(event.currentTarget.value)} />
        </label>
        {kind === "theme" && (
          <label className="admin-field">
            <span>Module associé *</span>
            <select
              required
              value={moduleId}
              onChange={(event) => setModuleId(event.currentTarget.value)}
            >
              <option value="">Sélectionner un module</option>
              {modules.map((module) => (
                <option value={module.id} key={module.id}>
                  {module.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {kind === "module" && (
          <label className="admin-field">
            <span>Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.currentTarget.value)}
            />
          </label>
        )}
        {error && (
          <p className="admin-form-error" role="alert">
            {error}
          </p>
        )}
        <div className="admin-form-actions">
          <button className="admin-button admin-button-primary" disabled={saving} type="submit">
            {saving ? <span className="admin-spinner admin-spinner-small" /> : <Save size={15} />}
            {saving ? "Enregistrement…" : editingId ? "Modifier" : "Ajouter"}
          </button>
        </div>
      </form>

      <div className="admin-learning-category-list">
        {items.map((item) => (
          <article key={item.id}>
            <div>
              <strong>{item.name}</strong>
              {kind === "module" && "description" in item && item.description && (
                <small>{item.description}</small>
              )}
              {kind === "theme" && "module_id" in item && (
                <small>
                  {modules.find((module) => module.id === item.module_id)?.name ?? "Module"}
                </small>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => openEdit(item)}
                aria-label={`Modifier ${item.name}`}
              >
                <Edit3 size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void remove(item)}
                aria-label={`Supprimer ${item.name}`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function LearningResourcesManager() {
  const { client } = useAdminAuth();
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [modules, setModules] = useState<ResourceModule[]>([]);
  const [themes, setThemes] = useState<ResourceTheme[]>([]);
  const [skills, setSkills] = useState<ResourceSkill[]>([]);
  const [relations, setRelations] = useState<ResourceSkillRelation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"resources" | CategoryKind>("resources");
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [themeFilter, setThemeFilter] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | LearningResourceType>("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "alpha">("newest");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<LearningResource | null>(null);
  const [formValues, setFormValues] = useState<ResourceFormValues>(emptyResourceForm);
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [existingDocumentUrl, setExistingDocumentUrl] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      const [
        resourcesResponse,
        modulesResponse,
        themesResponse,
        skillsResponse,
        relationsResponse,
      ] = await Promise.all([
        client.from("resources").select("*").order("created_at", { ascending: false }),
        client.from("resource_modules").select("*").order("name"),
        client.from("resource_themes").select("*").order("name"),
        client.from("resource_skills").select("*").order("name"),
        client.from("resource_skill_relations").select("resource_id, skill_id"),
      ]);
      const failed = [
        resourcesResponse,
        modulesResponse,
        themesResponse,
        skillsResponse,
        relationsResponse,
      ].find((response) => response.error);
      if (failed?.error) throw failed.error;
      setResources(resourcesResponse.data ?? []);
      setModules(modulesResponse.data ?? []);
      setThemes(themesResponse.data ?? []);
      setSkills(skillsResponse.data ?? []);
      setRelations(relationsResponse.data ?? []);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `La bibliothèque n’a pas pu être chargée : ${reason.message}`
          : "La bibliothèque n’a pas pu être chargée.",
      );
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const moduleNames = useMemo(
    () => new Map(modules.map((module) => [module.id, module.name])),
    [modules],
  );
  const themeNames = useMemo(
    () => new Map(themes.map((theme) => [theme.id, theme.name])),
    [themes],
  );
  const skillNames = useMemo(
    () => new Map(skills.map((skill) => [skill.id, skill.name])),
    [skills],
  );

  const filteredResources = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    const filtered = resources.filter((resource) => {
      if (query && !resource.title.toLocaleLowerCase("fr").includes(query)) return false;
      if (moduleFilter && resource.module_id !== moduleFilter) return false;
      if (themeFilter && resource.theme_id !== themeFilter) return false;
      if (typeFilter !== "all" && resource.resource_type !== typeFilter) return false;
      if (
        skillFilter &&
        !relations.some(
          (relation) => relation.resource_id === resource.id && relation.skill_id === skillFilter,
        )
      ) {
        return false;
      }
      return true;
    });

    return filtered.sort((first, second) => {
      if (sort === "alpha") return first.title.localeCompare(second.title);
      const comparison = first.created_at.localeCompare(second.created_at);
      return sort === "newest" ? -comparison : comparison;
    });
  }, [moduleFilter, relations, resources, search, skillFilter, sort, themeFilter, typeFilter]);

  const resetEditor = () => {
    setEditing(null);
    setFormValues(emptyResourceForm);
    setSelectedSkillIds([]);
    setSelectedFile(null);
    setFileError(null);
    setRemoveFile(false);
    setExistingDocumentUrl(null);
  };

  const openCreate = () => {
    resetEditor();
    setEditorOpen(true);
    setError(null);
    setSuccess(null);
  };

  const openEdit = async (resource: LearningResource) => {
    resetEditor();
    setEditing(resource);
    setFormValues({
      title: resource.title,
      description: resource.description ?? "",
      resource_type: resource.resource_type,
      external_url: resource.external_url ?? "",
      module_id: resource.module_id,
      theme_id: resource.theme_id ?? "",
      tags: resource.tags.join(", "),
    });
    setSelectedSkillIds(
      relations
        .filter((relation) => relation.resource_id === resource.id)
        .map((relation) => relation.skill_id),
    );
    setEditorOpen(true);
    setError(null);
    setSuccess(null);

    if (client && resource.file_path) {
      const { data, error: signedUrlError } = await client.storage
        .from("learning-resources")
        .createSignedUrl(resource.file_path, 3600);
      if (signedUrlError) {
        setError(`La prévisualisation du fichier a échoué : ${signedUrlError.message}`);
      } else {
        setExistingDocumentUrl(data?.signedUrl ?? null);
      }
    }
  };

  const updateFormValue = <Key extends keyof ResourceFormValues>(
    key: Key,
    value: ResourceFormValues[Key],
  ) => {
    setFormValues((current) => ({ ...current, [key]: value }));
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    setRemoveFile(false);
    setFileError(file ? validateLearningResourceFile(file) : null);
  };

  const uploadFile = async (file: File) => {
    if (!client) throw new Error("Votre session a expiré.");
    const path = `documents/${crypto.randomUUID()}.${getLearningResourceFileExtension(file)}`;
    const { error: uploadError } = await client.storage
      .from("learning-resources")
      .upload(path, file, { upsert: false });
    if (uploadError) throw uploadError;
    return path;
  };

  const saveResource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client) {
      setError("Votre session a expiré. Reconnectez-vous.");
      return;
    }

    const title = formValues.title.trim();
    if (!title || !formValues.module_id) {
      setError("Renseignez le titre et le module de formation.");
      return;
    }
    if (
      formValues.resource_type === "external_link" &&
      !isValidExternalUrl(formValues.external_url)
    ) {
      setError("Renseignez une URL http ou https valide.");
      return;
    }
    if (selectedFile) {
      const validationError = validateLearningResourceFile(selectedFile);
      if (validationError) {
        setFileError(validationError);
        return;
      }
    }
    if (
      formValues.resource_type === "document" &&
      !selectedFile &&
      !editing?.file_path &&
      !removeFile
    ) {
      setFileError("Sélectionnez un document.");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);
    let uploadedPath: string | null = null;

    try {
      if (formValues.resource_type === "document" && selectedFile) {
        uploadedPath = await uploadFile(selectedFile);
      }

      const documentPath =
        formValues.resource_type === "external_link"
          ? null
          : (uploadedPath ?? (removeFile ? null : (editing?.file_path ?? null)));
      const payload = {
        title,
        description: formValues.description.trim() || null,
        resource_type: formValues.resource_type,
        external_url:
          formValues.resource_type === "external_link" ? formValues.external_url.trim() : null,
        file_path: documentPath,
        file_name:
          formValues.resource_type === "document"
            ? (selectedFile?.name ?? (removeFile ? null : (editing?.file_name ?? null)))
            : null,
        file_type:
          formValues.resource_type === "document"
            ? (selectedFile?.type ?? (removeFile ? null : (editing?.file_type ?? null)))
            : null,
        file_size:
          formValues.resource_type === "document"
            ? (selectedFile?.size ?? (removeFile ? null : (editing?.file_size ?? null)))
            : null,
        module_id: formValues.module_id,
        theme_id: formValues.theme_id || null,
        tags: formValues.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      const response = editing
        ? await client.from("resources").update(payload).eq("id", editing.id).select("id").single()
        : await client.from("resources").insert(payload).select("id").single();
      if (response.error) throw response.error;
      const resourceId = response.data.id;

      await client.from("resource_skill_relations").delete().eq("resource_id", resourceId);
      if (selectedSkillIds.length > 0) {
        const relationsPayload = selectedSkillIds.map((skillId) => ({
          resource_id: resourceId,
          skill_id: skillId,
        }));
        const { error: relationError } = await client
          .from("resource_skill_relations")
          .insert(relationsPayload);
        if (relationError) throw relationError;
      }

      const oldPath = editing?.file_path;
      if (
        oldPath &&
        (uploadedPath || removeFile || formValues.resource_type === "external_link") &&
        oldPath !== uploadedPath
      ) {
        await client.storage.from("learning-resources").remove([oldPath]);
      }

      setSuccess("Ressource enregistrée.");
      setEditorOpen(false);
      resetEditor();
      await loadData();
    } catch (reason) {
      if (uploadedPath) {
        await client.storage.from("learning-resources").remove([uploadedPath]);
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

  const deleteResource = async (resource: LearningResource) => {
    if (!client || !window.confirm(`Supprimer « ${resource.title} » ?`)) return;
    setError(null);
    setSuccess(null);
    try {
      const { error: deleteError } = await client.from("resources").delete().eq("id", resource.id);
      if (deleteError) throw deleteError;
      if (resource.file_path) {
        await client.storage.from("learning-resources").remove([resource.file_path]);
      }
      setSuccess("Ressource supprimée.");
      await loadData();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Suppression impossible : ${reason.message}`
          : "Suppression impossible.",
      );
    }
  };

  const openResource = async (resource: LearningResource) => {
    if (!client) return;
    if (resource.resource_type === "external_link" && resource.external_url) {
      window.open(resource.external_url, "_blank", "noopener,noreferrer");
      return;
    }
    if (!resource.file_path) return;
    const { data, error: signedUrlError } = await client.storage
      .from("learning-resources")
      .createSignedUrl(resource.file_path, 3600);
    if (signedUrlError) {
      setError(`Ouverture du document impossible : ${signedUrlError.message}`);
      return;
    }
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const documentPreviewUrl = selectedFile ? previewUrl : existingDocumentUrl;
  const previewIsPdf =
    selectedFile?.type === "application/pdf" ||
    (!selectedFile && editing?.file_type === "application/pdf");

  return (
    <div className="admin-learning-page">
      <div className="admin-page-heading admin-learning-heading">
        <div>
          <p className="admin-eyebrow">BIBLIOTHÈQUE PERSONNELLE</p>
          <h1>Mes cours &amp; Ressources</h1>
          <p>Centralisez vos supports de cours, liens pédagogiques et compétences associées.</p>
        </div>
        <div className="admin-learning-heading-actions">
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Actualiser
          </button>
          <button className="admin-button admin-button-primary" type="button" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Ajouter une ressource
          </button>
        </div>
      </div>

      {error && (
        <p className="admin-form-error admin-learning-message" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="admin-form-success admin-learning-message" role="status">
          <Check size={16} aria-hidden="true" />
          {success}
        </p>
      )}

      <section className="admin-learning-stats" aria-label="Vue d’ensemble">
        <article>
          <FolderOpen size={18} aria-hidden="true" />
          <span>Ressources</span>
          <strong>{resources.length}</strong>
        </article>
        <article>
          <FileText size={18} aria-hidden="true" />
          <span>Documents</span>
          <strong>
            {resources.filter((resource) => resource.resource_type === "document").length}
          </strong>
        </article>
        <article>
          <Link2 size={18} aria-hidden="true" />
          <span>Liens externes</span>
          <strong>
            {resources.filter((resource) => resource.resource_type === "external_link").length}
          </strong>
        </article>
      </section>

      <div className="admin-learning-tabs" role="tablist">
        {(
          [
            ["resources", "Ressources"],
            ["module", "Modules"],
            ["theme", "Thématiques"],
            ["skill", "Compétences"],
          ] as const
        ).map(([value, label]) => (
          <button
            role="tab"
            aria-selected={activeTab === value}
            className={activeTab === value ? "is-active" : ""}
            type="button"
            onClick={() => setActiveTab(value)}
            key={value}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "resources" ? (
        <>
          <section className="admin-panel admin-learning-toolbar">
            <label className="admin-field admin-learning-search">
              <span>Rechercher</span>
              <div>
                <Search size={15} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Titre de la ressource…"
                  value={search}
                  onChange={(event) => setSearch(event.currentTarget.value)}
                />
              </div>
            </label>
            <label className="admin-field">
              <span>Module</span>
              <select
                value={moduleFilter}
                onChange={(event) => setModuleFilter(event.currentTarget.value)}
              >
                <option value="">Tous les modules</option>
                {modules.map((module) => (
                  <option value={module.id} key={module.id}>
                    {module.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Thématique</span>
              <select
                value={themeFilter}
                onChange={(event) => setThemeFilter(event.currentTarget.value)}
              >
                <option value="">Toutes les thématiques</option>
                {themes
                  .filter((theme) => !moduleFilter || theme.module_id === moduleFilter)
                  .map((theme) => (
                    <option value={theme.id} key={theme.id}>
                      {theme.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Compétence</span>
              <select
                value={skillFilter}
                onChange={(event) => setSkillFilter(event.currentTarget.value)}
              >
                <option value="">Toutes les compétences</option>
                {skills.map((skill) => (
                  <option value={skill.id} key={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Type</span>
              <select
                value={typeFilter}
                onChange={(event) =>
                  setTypeFilter(event.currentTarget.value as "all" | LearningResourceType)
                }
              >
                <option value="all">Tous les types</option>
                <option value="document">Documents</option>
                <option value="external_link">Liens externes</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Trier</span>
              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.currentTarget.value as "newest" | "oldest" | "alpha")
                }
              >
                <option value="newest">Plus récent</option>
                <option value="oldest">Plus ancien</option>
                <option value="alpha">Ordre alphabétique</option>
              </select>
            </label>
          </section>

          {loading ? (
            <div className="admin-learning-loading" role="status">
              <span className="admin-spinner" aria-hidden="true" />
              Chargement de la bibliothèque…
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="admin-panel admin-learning-empty">
              <BookOpen size={28} aria-hidden="true" />
              <p>Aucune ressource trouvée.</p>
              <button
                className="admin-button admin-button-primary"
                type="button"
                onClick={openCreate}
              >
                <Plus size={15} aria-hidden="true" />
                Ajouter une ressource
              </button>
            </div>
          ) : (
            <div className="admin-learning-grid">
              {filteredResources.map((resource) => {
                const resourceSkillIds = relations
                  .filter((relation) => relation.resource_id === resource.id)
                  .map((relation) => relation.skill_id);
                return (
                  <article className="admin-panel admin-learning-card" key={resource.id}>
                    <div className="admin-learning-card-heading">
                      <span className="admin-learning-card-icon">
                        {resource.resource_type === "document" ? (
                          <FileText size={20} aria-hidden="true" />
                        ) : (
                          <ExternalLink size={20} aria-hidden="true" />
                        )}
                      </span>
                      <span className="admin-learning-card-type">
                        {resource.resource_type === "document" ? "Document" : "Lien externe"}
                      </span>
                    </div>
                    <div className="admin-learning-card-content">
                      <h2>{resource.title}</h2>
                      <dl className="admin-learning-card-meta">
                        <div>
                          <dt>Module</dt>
                          <dd>{moduleNames.get(resource.module_id) ?? "Module"}</dd>
                        </div>
                        {resource.theme_id && (
                          <div>
                            <dt>Thématique</dt>
                            <dd>{themeNames.get(resource.theme_id) ?? "Thématique"}</dd>
                          </div>
                        )}
                      </dl>
                      {resource.description && (
                        <p className="admin-learning-card-description">{resource.description}</p>
                      )}
                      {resource.resource_type === "document" && resource.file_name && (
                        <p className="admin-learning-file-meta">
                          <FileText size={14} aria-hidden="true" />
                          <span>
                            {resource.file_name}
                            {resource.file_size ? ` · ${formatFileSize(resource.file_size)}` : ""}
                          </span>
                        </p>
                      )}
                      {resourceSkillIds.length > 0 && (
                        <div className="admin-learning-tags">
                          <span className="admin-learning-tags-label">Compétences</span>
                          {resourceSkillIds.map((skillId) => (
                            <span key={skillId}>{skillNames.get(skillId) ?? "Compétence"}</span>
                          ))}
                        </div>
                      )}
                      {resource.tags.length > 0 && (
                        <div className="admin-learning-tags">
                          <span className="admin-learning-tags-label">Mots-clés</span>
                          {resource.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <small className="admin-learning-date">
                      Ajouté le {formatDate(resource.created_at)}
                    </small>
                    <div className="admin-learning-card-actions">
                      <button type="button" onClick={() => void openResource(resource)}>
                        {resource.resource_type === "document" ? (
                          <FileText size={15} aria-hidden="true" />
                        ) : (
                          <ExternalLink size={15} aria-hidden="true" />
                        )}
                        Consulter
                      </button>
                      <button type="button" onClick={() => void openEdit(resource)}>
                        <Edit3 size={15} aria-hidden="true" />
                        Modifier
                      </button>
                      <button type="button" onClick={() => void deleteResource(resource)}>
                        <Trash2 size={15} aria-hidden="true" />
                        Supprimer
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : activeTab === "module" ? (
        <CategoryManager kind="module" modules={modules} items={modules} onRefresh={loadData} />
      ) : activeTab === "theme" ? (
        <CategoryManager kind="theme" modules={modules} items={themes} onRefresh={loadData} />
      ) : (
        <CategoryManager kind="skill" modules={modules} items={skills} onRefresh={loadData} />
      )}

      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="admin-learning-dialog">
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier la ressource" : "Ajouter une ressource"}</DialogTitle>
            <DialogDescription>
              Ajoutez un document privé ou un lien externe à votre bibliothèque.
            </DialogDescription>
          </DialogHeader>
          <form className="admin-learning-form" onSubmit={(event) => void saveResource(event)}>
            <div className="admin-learning-type-choice">
              <label>
                <input
                  type="radio"
                  name="resource_type"
                  checked={formValues.resource_type === "document"}
                  onChange={() => updateFormValue("resource_type", "document")}
                />
                <span>
                  <FileText size={18} aria-hidden="true" />
                  Document
                </span>
              </label>
              <label>
                <input
                  type="radio"
                  name="resource_type"
                  checked={formValues.resource_type === "external_link"}
                  onChange={() => updateFormValue("resource_type", "external_link")}
                />
                <span>
                  <Link2 size={18} aria-hidden="true" />
                  Lien externe
                </span>
              </label>
            </div>

            <div className="admin-learning-form-grid">
              <label className="admin-field">
                <span>Titre *</span>
                <input
                  required
                  value={formValues.title}
                  onChange={(event) => updateFormValue("title", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field">
                <span>Module *</span>
                <select
                  required
                  value={formValues.module_id}
                  onChange={(event) => updateFormValue("module_id", event.currentTarget.value)}
                >
                  <option value="">Sélectionner un module</option>
                  {modules.map((module) => (
                    <option value={module.id} key={module.id}>
                      {module.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                <span>Thématique</span>
                <select
                  value={formValues.theme_id}
                  onChange={(event) => updateFormValue("theme_id", event.currentTarget.value)}
                >
                  <option value="">Aucune thématique</option>
                  {themes
                    .filter(
                      (theme) => !formValues.module_id || theme.module_id === formValues.module_id,
                    )
                    .map((theme) => (
                      <option value={theme.id} key={theme.id}>
                        {theme.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="admin-field">
                <span>Tags</span>
                <input
                  placeholder="stratégie, vidéo, SEO"
                  value={formValues.tags}
                  onChange={(event) => updateFormValue("tags", event.currentTarget.value)}
                />
              </label>
              <label className="admin-field admin-learning-wide-field">
                <span>Description</span>
                <textarea
                  rows={4}
                  value={formValues.description}
                  onChange={(event) => updateFormValue("description", event.currentTarget.value)}
                />
              </label>
            </div>

            {formValues.resource_type === "external_link" ? (
              <label className="admin-field">
                <span>URL externe *</span>
                <input
                  type="url"
                  required
                  placeholder="https://..."
                  value={formValues.external_url}
                  onChange={(event) => updateFormValue("external_url", event.currentTarget.value)}
                />
              </label>
            ) : (
              <div className="admin-learning-upload">
                <label className="admin-field">
                  <span>Document *</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
                    onChange={(event) => handleFileChange(event.currentTarget.files?.[0] ?? null)}
                  />
                  <small>
                    PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, JPG, JPEG, PNG ou TXT — 25 Mo maximum.
                  </small>
                </label>
                {fileError && (
                  <p className="admin-form-error" role="alert">
                    {fileError}
                  </p>
                )}
                {documentPreviewUrl && !removeFile && (
                  <div className="admin-learning-preview">
                    {previewIsPdf ? (
                      <iframe src={documentPreviewUrl} title="Prévisualisation du document" />
                    ) : (
                      <img src={documentPreviewUrl} alt="Prévisualisation du document" />
                    )}
                  </div>
                )}
                {editing?.file_path && !selectedFile && (
                  <button
                    className="admin-button admin-button-secondary"
                    type="button"
                    onClick={() => setRemoveFile((current) => !current)}
                  >
                    {removeFile ? <Upload size={15} /> : <X size={15} />}
                    {removeFile ? "Conserver le fichier" : "Supprimer le fichier associé"}
                  </button>
                )}
              </div>
            )}

            <fieldset className="admin-learning-skills">
              <legend>Compétences associées</legend>
              <div>
                {skills.map((skill) => (
                  <label key={skill.id}>
                    <input
                      type="checkbox"
                      checked={selectedSkillIds.includes(skill.id)}
                      onChange={(event) => {
                        setSelectedSkillIds((current) =>
                          event.currentTarget.checked
                            ? [...current, skill.id]
                            : current.filter((id) => id !== skill.id),
                        );
                      }}
                    />
                    {skill.name}
                  </label>
                ))}
              </div>
            </fieldset>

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
    </div>
  );
}
