import { Check, Edit3, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { useAdminAuth } from "@/lib/use-admin-auth";
import type { AdminTableName } from "@/lib/supabase";

type JsonRow = Record<string, unknown> & { id: string };

export type AdminField = {
  key: string;
  label: string;
  type?: "text" | "email" | "number" | "textarea" | "checkbox" | "select" | "array";
  required?: boolean;
  placeholder?: string;
  help?: string;
  section?: string;
  rows?: number;
  options?: { value: string; label: string }[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeRow(value: unknown): JsonRow | null {
  if (!isRecord(value) || typeof value["id"] !== "string") return null;
  return { ...value, id: value["id"] };
}

function rowLabel(row: JsonRow) {
  const candidates = [
    row["title"],
    row["name"],
    row["label"],
    row["portfolio_name"],
    row["full_name"],
    row["email"],
    row["subject"],
  ];
  const label = candidates.find((value) => typeof value === "string" && value.trim());
  return typeof label === "string" ? label : "Entrée sans titre";
}

export function AdminCrudPage({
  tableName,
  title,
  description,
  orderBy,
  fields,
  initialValues,
}: {
  tableName: AdminTableName;
  title: string;
  description: string;
  orderBy?: string;
  fields: AdminField[];
  initialValues: Record<string, unknown>;
}) {
  const { client } = useAdminAuth();
  const [rows, setRows] = useState<JsonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, unknown>>(initialValues);

  const loadRows = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError(null);

    try {
      const response = orderBy
        ? await client.from(tableName).select("*").order(orderBy)
        : await client.from(tableName).select("*");
      if (response.error) throw response.error;
      setRows(
        (response.data ?? []).flatMap((row) => {
          const normalized = normalizeRow(row);
          return normalized ? [normalized] : [];
        }),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Les données n’ont pas pu être chargées : ${reason.message}`
          : "Les données n’ont pas pu être chargées.",
      );
    } finally {
      setLoading(false);
    }
  }, [client, orderBy, tableName]);

  useEffect(() => {
    void loadRows();
  }, [loadRows]);

  const openCreate = () => {
    setEditingId(null);
    setFormValues(initialValues);
    setEditorOpen(true);
    setSuccess(null);
    setError(null);
  };

  const openEdit = (row: JsonRow) => {
    setEditingId(row.id);
    setFormValues(row);
    setEditorOpen(true);
    setSuccess(null);
    setError(null);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client) {
      setError("Votre session a expiré. Reconnectez-vous.");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = { ...formValues };
      delete payload["id"];
      delete payload["created_at"];
      delete payload["updated_at"];

      fields.forEach((field) => {
        if (!field.required && field.type !== "array" && payload[field.key] === "") {
          payload[field.key] = null;
        }
      });

      const response = editingId
        ? await client
            .from(tableName)
            .update(payload as never)
            .eq("id", editingId)
        : await client.from(tableName).insert(payload as never);
      if (response.error) throw response.error;

      setSuccess(editingId ? "Modification enregistrée." : "Nouvelle entrée créée.");
      setEditorOpen(false);
      await loadRows();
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

  const updateValue = (key: string, value: unknown) => {
    setFormValues((current) => ({ ...current, [key]: value }));
  };

  const sections = fields.reduce<{ title: string | null; fields: AdminField[] }[]>(
    (groups, field) => {
      const title = field.section ?? null;
      const existing = groups.find((group) => group.title === title);
      if (existing) {
        existing.fields.push(field);
      } else {
        groups.push({ title, fields: [field] });
      }
      return groups;
    },
    [],
  );

  const handleDelete = async (row: JsonRow) => {
    if (!client || !window.confirm(`Supprimer « ${rowLabel(row)} » ?`)) return;
    setError(null);
    setSuccess(null);

    try {
      const { error: deleteError } = await client.from(tableName).delete().eq("id", row.id);
      if (deleteError) throw deleteError;
      setSuccess("Entrée supprimée.");
      await loadRows();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? `Suppression impossible : ${reason.message}`
          : "Suppression impossible.",
      );
    }
  };

  return (
    <div className="admin-crud-page">
      <div className="admin-page-heading admin-crud-heading">
        <div>
          <p className="admin-eyebrow">CONTENU DU PORTFOLIO</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="admin-crud-actions">
          <button
            className="admin-button admin-button-secondary"
            type="button"
            onClick={() => void loadRows()}
            disabled={loading}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Actualiser
          </button>
          <button className="admin-button admin-button-primary" type="button" onClick={openCreate}>
            <Plus size={15} aria-hidden="true" />
            Ajouter
          </button>
        </div>
      </div>

      {error && (
        <p className="admin-form-error admin-crud-message" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="admin-form-success admin-crud-message" role="status">
          <Check size={16} aria-hidden="true" />
          {success}
        </p>
      )}

      {editorOpen && (
        <form
          className="admin-panel admin-crud-editor"
          onSubmit={(event) => void handleSave(event)}
        >
          <div className="admin-crud-editor-heading">
            <div>
              <h2>{editingId ? "Modifier l’entrée" : "Créer une entrée"}</h2>
              <p>Renseignez les champs simples ci-dessous.</p>
            </div>
            <button
              type="button"
              aria-label="Fermer l’éditeur"
              onClick={() => setEditorOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="admin-crud-form">
            {sections.map((section, sectionIndex) => (
              <fieldset className="admin-crud-fieldset" key={section.title ?? sectionIndex}>
                {section.title && <legend>{section.title}</legend>}
                <div className="admin-crud-fields">
                  {section.fields.map((field) => {
                    const value = formValues[field.key];
                    const inputValue =
                      field.type === "array"
                        ? Array.isArray(value)
                          ? value.join("\n")
                          : ""
                        : value == null
                          ? ""
                          : String(value);

                    if (field.type === "checkbox") {
                      return (
                        <label className="admin-crud-checkbox" key={field.key}>
                          <input
                            type="checkbox"
                            checked={Boolean(value)}
                            onChange={(event) =>
                              updateValue(field.key, event.currentTarget.checked)
                            }
                          />
                          <span>
                            <strong>{field.label}</strong>
                            {field.help && <small>{field.help}</small>}
                          </span>
                        </label>
                      );
                    }

                    if (field.type === "select") {
                      return (
                        <label className="admin-field admin-crud-field" key={field.key}>
                          <span>{field.label}</span>
                          <select
                            required={field.required}
                            value={inputValue}
                            onChange={(event) => updateValue(field.key, event.currentTarget.value)}
                          >
                            {field.options?.map((option) => (
                              <option value={option.value} key={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {field.help && <small>{field.help}</small>}
                        </label>
                      );
                    }

                    if (field.type === "textarea" || field.type === "array") {
                      return (
                        <label className="admin-field admin-crud-field" key={field.key}>
                          <span>{field.label}</span>
                          <textarea
                            required={field.required}
                            rows={field.rows ?? 4}
                            value={inputValue}
                            placeholder={field.placeholder}
                            onChange={(event) => {
                              const next = event.currentTarget.value;
                              updateValue(
                                field.key,
                                field.type === "array"
                                  ? next
                                      .split("\n")
                                      .map((line) => line.trim())
                                      .filter(Boolean)
                                  : next,
                              );
                            }}
                          />
                          {field.help && <small>{field.help}</small>}
                        </label>
                      );
                    }

                    return (
                      <label className="admin-field admin-crud-field" key={field.key}>
                        <span>{field.label}</span>
                        <input
                          type={field.type ?? "text"}
                          required={field.required}
                          value={inputValue}
                          placeholder={field.placeholder}
                          onChange={(event) => {
                            const next = event.currentTarget.value;
                            updateValue(
                              field.key,
                              field.type === "number" ? (next === "" ? null : Number(next)) : next,
                            );
                          }}
                        />
                        {field.help && <small>{field.help}</small>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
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
              {saving ? <span className="admin-spinner admin-spinner-small" /> : <Save size={15} />}
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      )}

      <section className="admin-panel admin-crud-list" aria-label={`Liste ${title}`}>
        {loading ? (
          <div className="admin-crud-empty" role="status">
            <span className="admin-spinner" aria-hidden="true" />
            Chargement…
          </div>
        ) : rows.length === 0 ? (
          <div className="admin-crud-empty">
            <p>Aucune entrée pour le moment.</p>
            <button
              className="admin-button admin-button-primary"
              type="button"
              onClick={openCreate}
            >
              <Plus size={15} aria-hidden="true" />
              Ajouter la première entrée
            </button>
          </div>
        ) : (
          rows.map((row) => (
            <article className="admin-crud-row" key={row.id}>
              <div>
                <h2>{rowLabel(row)}</h2>
                <p>
                  {typeof row["description"] === "string"
                    ? row["description"]
                    : typeof row["summary"] === "string"
                      ? row["summary"]
                      : typeof row["organization"] === "string"
                        ? row["organization"]
                        : typeof row["role"] === "string"
                          ? row["role"]
                          : "Entrée de contenu"}
                </p>
                {typeof row["is_published"] === "boolean" && (
                  <span className={row["is_published"] ? "is-published" : "is-draft"}>
                    {row["is_published"] ? "Publié" : "Brouillon"}
                  </span>
                )}
              </div>
              <div className="admin-crud-row-actions">
                <button
                  type="button"
                  aria-label={`Modifier ${rowLabel(row)}`}
                  onClick={() => openEdit(row)}
                >
                  <Edit3 size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Supprimer ${rowLabel(row)}`}
                  onClick={() => void handleDelete(row)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
