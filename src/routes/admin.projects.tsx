import { createFileRoute } from "@tanstack/react-router";

import { AdminCrudPage, type AdminField } from "@/components/admin/AdminCrudPage";

const fields: AdminField[] = [
  {
    key: "slug",
    label: "Identifiant du projet",
    required: true,
    section: "Identification",
    help: "Utilisez des lettres minuscules et des tirets.",
  },
  { key: "number", label: "Numéro", required: true, section: "Identification" },
  { key: "category", label: "Catégorie", required: true, section: "Identification" },
  {
    key: "display_order",
    label: "Ordre d’affichage",
    type: "number",
    required: true,
    section: "Identification",
  },
  { key: "title", label: "Titre", required: true, section: "Présentation" },
  {
    key: "intro",
    label: "Introduction",
    type: "textarea",
    required: true,
    section: "Présentation",
  },
  {
    key: "summary",
    label: "Résumé",
    type: "textarea",
    required: true,
    section: "Présentation",
  },
  { key: "date_label", label: "Date", section: "Présentation" },
  {
    key: "cover_url",
    label: "URL de l’image",
    section: "Visuel",
  },
  { key: "cover_alt", label: "Texte alternatif", section: "Visuel" },
  { key: "cover_caption", label: "Légende", section: "Visuel" },
  { key: "project_type", label: "Type de projet", section: "Détails" },
  { key: "role_label", label: "Titre du rôle", section: "Détails" },
  { key: "role", label: "Rôle / contribution", type: "textarea", section: "Détails" },
  { key: "disclaimer", label: "Avertissement", type: "textarea", section: "Détails" },
  { key: "project_label", label: "Étiquette", section: "Contenu" },
  { key: "project_heading", label: "Titre de section", section: "Contenu" },
  { key: "context", label: "Contexte", type: "textarea", section: "Contenu" },
  { key: "objective", label: "Objectif", type: "textarea", section: "Contenu" },
  {
    key: "features",
    label: "Fonctionnalités",
    type: "array",
    section: "Contenu",
    help: "Une fonctionnalité par ligne.",
  },
  {
    key: "realizations",
    label: "Réalisations",
    type: "array",
    section: "Contenu",
    help: "Une réalisation par ligne.",
  },
  {
    key: "skills",
    label: "Compétences mobilisées",
    type: "array",
    section: "Contenu",
    help: "Une compétence par ligne.",
  },
  {
    key: "contribution_label",
    label: "Étiquette de contribution",
    section: "Contribution",
  },
  {
    key: "contribution_heading",
    label: "Titre de contribution",
    section: "Contribution",
  },
  {
    key: "contribution_intro",
    label: "Introduction de contribution",
    type: "textarea",
    section: "Contribution",
  },
  { key: "gallery_heading", label: "Titre de la galerie", section: "Galerie" },
  {
    key: "gallery_description",
    label: "Description de la galerie",
    type: "textarea",
    section: "Galerie",
  },
  {
    key: "next_project_id",
    label: "ID du projet suivant",
    section: "Navigation",
    help: "Vous pouvez laisser vide.",
  },
  { key: "seo_title", label: "Titre SEO", section: "SEO" },
  { key: "seo_description", label: "Description SEO", type: "textarea", section: "SEO" },
  {
    key: "is_published",
    label: "Publier ce projet",
    type: "checkbox",
    section: "Publication",
  },
];

export const Route = createFileRoute("/admin/projects")({
  head: () => ({ meta: [{ title: "Projets — SΛLMA Admin" }] }),
  component: AdminProjects,
});

function AdminProjects() {
  return (
    <AdminCrudPage
      tableName="projects"
      title="Projets"
      description="Gérez les projets, leurs détails, réalisations et compétences."
      orderBy="display_order"
      fields={fields}
      initialValues={{
        slug: "",
        number: "",
        category: "",
        display_order: 0,
        title: "",
        intro: "",
        summary: "",
        date_label: "",
        cover_url: "",
        cover_alt: "",
        cover_caption: "",
        project_type: "",
        role_label: "",
        role: "",
        disclaimer: "",
        project_label: "",
        project_heading: "",
        context: "",
        objective: "",
        features: [],
        realizations: [],
        skills: [],
        contribution_label: "",
        contribution_heading: "",
        contribution_intro: "",
        gallery_heading: "",
        gallery_description: "",
        next_project_id: "",
        seo_title: "",
        seo_description: "",
        is_published: true,
      }}
    />
  );
}
