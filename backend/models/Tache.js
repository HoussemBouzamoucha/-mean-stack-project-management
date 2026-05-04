// ============================================================
// models/Tache.js — Modèle Mongoose pour la collection "taches"
// ============================================================
// Une tâche est liée à un projet via le champ "projet" (ObjectId).
// Mongoose utilise populate() pour récupérer les détails du projet
// associé lors des requêtes.
// ============================================================

const mongoose = require('mongoose');

/**
 * Schema Mongoose de la Tâche.
 *
 * Champs :
 *  - titre       : titre court de la tâche (obligatoire)
 *  - description : détails de la tâche
 *  - statut      : état d'avancement (à faire / en cours / terminé)
 *  - priorite    : niveau de priorité (basse / normale / haute)
 *  - dateEcheance: deadline de la tâche
 *  - projet      : référence vers le Projet parent (ObjectId)
 *  - timestamps  : createdAt et updatedAt automatiques
 */
const tacheSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, 'Le titre de la tâche est obligatoire'],
      trim: true,
      maxlength: [150, 'Le titre ne peut pas dépasser 150 caractères'],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La description ne peut pas dépasser 500 caractères'],
      default: '',
    },

    statut: {
      type: String,
      // Les 3 statuts requis par le cahier des charges
      enum: {
        values: ['à faire', 'en cours', 'terminé'],
        message: 'Statut invalide. Valeurs acceptées : à faire, en cours, terminé',
      },
      default: 'à faire',
    },

    priorite: {
      type: String,
      // Bonus : priorités de tâches
      enum: {
        values: ['basse', 'normale', 'haute'],
        message: 'Priorité invalide. Valeurs acceptées : basse, normale, haute',
      },
      default: 'normale',
    },

    dateEcheance: {
      type: Date,
      default: null,
    },

    // Relation avec le projet parent — référence par ObjectId
    // Mongoose peut "peupler" ce champ avec populate('projet')
    projet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Projet',                               // Pointe vers le modèle Projet
      required: [true, 'La tâche doit être liée à un projet'],
    },
  },
  {
    timestamps: true, // Ajoute createdAt et updatedAt automatiquement
  }
);

module.exports = mongoose.model('Tache', tacheSchema);
