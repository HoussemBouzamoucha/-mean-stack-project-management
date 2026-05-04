// ============================================================
// models/tache.model.ts — Interface TypeScript pour une Tâche
// ============================================================

import { Projet } from './projet.model';

/**
 * Interface représentant une Tâche telle que renvoyée par l'API.
 * Le champ "projet" peut être soit un ObjectId (string) soit
 * l'objet Projet complet (quand populate() est utilisé).
 */
export interface Tache {
  _id?: string;
  titre: string;
  description?: string;
  statut: 'à faire' | 'en cours' | 'terminé';
  priorite: 'basse' | 'normale' | 'haute';
  dateEcheance?: string | null;
  projet: string | Projet;    // ObjectId ou objet peuplé
  createdAt?: string;
  updatedAt?: string;
}
