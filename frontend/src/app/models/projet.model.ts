// ============================================================
// models/projet.model.ts — Interface TypeScript pour un Projet
// ============================================================
// Ce fichier définit le contrat de données (interface) utilisé
// dans tout le frontend. Il correspond exactement au schéma
// Mongoose du backend.
// ============================================================

/**
 * Interface représentant un Projet tel que renvoyé par l'API.
 * Le "?" indique que le champ est optionnel (peut être undefined).
 */
export interface Projet {
  _id?: string;               // Identifiant MongoDB (absent à la création)
  nom: string;                // Nom du projet
  description: string;        // Description détaillée
  statut: 'en attente' | 'en cours' | 'terminé'; // Valeurs autorisées
  dateDebut?: string | null;  // Date de démarrage (format ISO)
  dateFin?: string | null;    // Date de fin prévue (format ISO)
  createdAt?: string;         // Horodatage de création (auto)
  updatedAt?: string;         // Horodatage de mise à jour (auto)

  // Champs calculés par le backend (bonus progression)
  totalTaches?: number;       // Nombre total de tâches
  tachesTerminees?: number;   // Nombre de tâches terminées
  progression?: number;       // Pourcentage d'avancement (0–100)
}
