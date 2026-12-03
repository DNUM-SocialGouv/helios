import { sendEvent as matomoSendEvent, push as matomoPush } from "@socialgouv/matomo-next";

import { hasAnalyticsConsent } from "./analyticsConsent";
import { Role } from "../../commons/Role";

const isAnalyticsEnabled = () => process.env["NEXT_PUBLIC_MATOMO_ENABLED"] === 'true' && hasAnalyticsConsent();

export function sendEvent(...args: Parameters<typeof matomoSendEvent>) {
  if (!isAnalyticsEnabled()) {
    return;
  }

  matomoSendEvent(...args);
}

export function push(...args: Parameters<typeof matomoPush>) {
  if (!isAnalyticsEnabled()) return;

  matomoPush(...args);
}

export function matomoUserRole(role?: number) {
  switch (role) {
  case Role.ADMIN_REG:
    return 'regional';
  case Role.USER:
    return 'ars';
  case Role.ADMIN_CENTR:
    return 'central';
  default:
    return null;
  }
}


// Comparaison
export const COMPARAISON_LANCER_RECHERCHE_AVANCEE = { category: 'comparaison', action: 'lancer', name: 'recherche_avancee' };
export const COMPARAISON_LANCER_LISTE = { category: 'comparaison', action: 'lancer', name: 'liste' };
export const COMPARAISON_LANCER_FICHE_ETABLISSEMENT = { category: 'comparaison', action: 'lancer', name: 'fiche_et' };

// Export
export const EXPORT = (source: string) => {
  return { category: 'export', action: 'lancer', name: source };
}

// Navigation
export const CONSOLE_ADMIN = {category: 'navigation', action: 'console_admin'};
export const CARTOGRAPHIE = {category: 'navigation', action: 'cartographie'};
export const HISTORIQUE = {category: 'navigation', action: 'historique'};
export const AIDE = {category: 'navigation', action: 'aide'};

// Recherche 
export const RECHERCHE_SIMPLE = {category: 'recherche', action: 'simple'};

// Connexion
export const CONNEXION = {category: 'session', action: 'connexion'};

const CONNEXION_EN_COURS_KEY = "helios_connexion_en_cours";

// La connexion ProConnect redirige hors de l'application : on mémorise la tentative pour envoyer l'événement au retour
export function marquerConnexionEnCours() {
  sessionStorage.setItem(CONNEXION_EN_COURS_KEY, "true");
}

export function envoyerEvenementConnexionSiNecessaire() {
  if (sessionStorage.getItem(CONNEXION_EN_COURS_KEY)) {
    sessionStorage.removeItem(CONNEXION_EN_COURS_KEY);
    sendEvent(CONNEXION);
  }
}

/** Recheche avancée */
export const RECHERCHE_REINITIALISER = {category: 'recherche', action: 'reinitialiser'};
export const RECHERCHE_AVANCEE = {category: 'recherche', action: 'avancee'};
export const RECHERCHE_AVANCEE_FILTRE_GEO = {category: 'filtre', action: 'appliquer', name: 'zone_geo'};
export const RECHERCHE_AVANCEE_FILTRE_STRUCTURE = {category: 'filtre', action: 'appliquer', name: 'type_structure'};
export const RECHERCHE_AVANCEE_FILTRE_CATEGORIES = {category: 'filtre', action: 'appliquer', name: 'categorie_finess'};
export const RECHERCHE_AVANCEE_FILTRE_CAPACITE = {category: 'filtre', action: 'appliquer', name: 'capacites'};
export const RECHERCHE_AVANCEE_FILTRE_ACTIVITE = {category: 'filtre', action: 'appliquer', name: 'activites'};
/** Filtre structure */
export const FILTRE_STRUCTURE_EJ = {category: 'filtre', action: 'valeur_type_structure', name: 'ej'};
export const FILTRE_STRUCTURE_SAN = {category: 'filtre', action: 'valeur_type_structure', name: 'sanitaire'};
export const FILTRE_STRUCTURE_MS = {category: 'filtre', action: 'valeur_type_structure', name: 'medico_social'};
/** Statut juridique */ 
export const FILTRE_STATUT_JURIDIQUE_PUBLIC = {category: 'filtre', action: 'valeur_statut_juridique', name: 'public'};
export const FILTRE_STATUT_JURIDIQUE_PL= {category: 'filtre', action: 'valeur_statut_juridique', name: 'prive_lucratif'};
export const FILTRE_STATUT_JURIDIQUE_PNL = {category: 'filtre', action: 'valeur_statut_juridique', name: 'prive_non_lucratif'};

// création de liste
export const CREATION_LISTE = {category: 'liste', action: 'creer'};

// bloc vigie rh
export const RESSOURCES_HUMAINES = {category: 'vigie_rh', action: 'ouvrir', name: 'ressources_humaines'};
export const RESSOURCES_HUMAINES_TDP = {category: 'vigie_rh', action: 'ouvrir', name: 'tdb_performance'};
export const RESSOURCES_HUMAINES_DSN = {category: 'vigie_rh', action: 'ouvrir', name: 'dsn'};
