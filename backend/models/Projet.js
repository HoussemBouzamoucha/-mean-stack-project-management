// ============================================================
// models/Projet.js — Modèle Mongoose pour la collection "projets"
// ============================================================
// Un projet est la ressource principale de l'application.
// Chaque projet peut avoir plusieurs tâches associées (relation
// stockée côté tâche via un champ projetId).
// ============================================================

const mongoose = require('mongoose');

/**
 * Schema Mongoose du Projet.
 *
 * Champs :
 *  - nom         : nom du projet (obligatoire, unique)
 *  - description : description textuelle (obligatoire)
 *  - statut      : état global du projet (parmi 3 valeurs fixes)
 *  - dateDebut   : date de démarrage prévue
 *  - dateFin     : date de fin prévue (deadline)
 *  - createdAt   : horodatage automatique (géré par timestamps)
 *  - updatedAt   : horodatage de mise à jour (géré par timestamps)
 */
const projetSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du projet est obligatoire'],
      trim: true,           // Supprime les espaces en début/fin
      maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères'],
    },

    description: {
      type: String,
      required: [true, 'La description est obligatoire'],
      trim: true,
      maxlength: [500, 'La description ne peut pas dépasser 500 caractères'],
    },

    statut: {
      type: String,
      // Valeurs autorisées pour le statut d'un projet
      enum: {
        values: ['en attente', 'en cours', 'terminé'],
        message: 'Statut invalide. Valeurs acceptées : en attente, en cours, terminé',
      },
      default: 'en attente', // Valeur par défaut à la création
    },

    dateDebut: {
      type: Date,
      default: null,
    },

    dateFin: {
      type: Date,
      default: null,
    },
  },
  {
    // Ajoute automatiquement les champs createdAt et updatedAt
    timestamps: true,
  }
);

// Export du modèle — Mongoose crée la collection "projets" (pluriel auto)
module.exports = mongoose.model('Projet', projetSchema);
