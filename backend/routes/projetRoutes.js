// ============================================================
// routes/projetRoutes.js — Routes REST pour les Projets
// ============================================================
// Ce fichier définit les endpoints HTTP pour la ressource "projet".
// Chaque route est associée à une fonction du contrôleur.
//
// Routes disponibles :
//   GET    /api/projets           → Liste tous les projets
//   GET    /api/projets/:id       → Détail d'un projet
//   POST   /api/projets           → Créer un projet
//   PUT    /api/projets/:id       → Modifier un projet
//   DELETE /api/projets/:id       → Supprimer un projet (+ ses tâches)
// ============================================================

const express = require('express');
const router  = express.Router();

// Import des fonctions du contrôleur
const {
  getAllProjets,
  getProjetById,
  createProjet,
  updateProjet,
  deleteProjet,
} = require('../controllers/projetController');

// Import du contrôleur des tâches pour la route imbriquée
const { getTachesByProjet } = require('../controllers/tacheController');

// ── Routes principales ──────────────────────────────────────

// GET /api/projets          → tous les projets (+ filtres query params)
// POST /api/projets         → créer un projet
router.route('/').get(getAllProjets).post(createProjet);

// GET /api/projets/:id      → un projet par id
// PUT /api/projets/:id      → modifier un projet
// DELETE /api/projets/:id   → supprimer un projet
router.route('/:id').get(getProjetById).put(updateProjet).delete(deleteProjet);

// ── Route imbriquée ─────────────────────────────────────────
// GET /api/projets/:projetId/taches → toutes les tâches d'un projet
router.get('/:projetId/taches', getTachesByProjet);

module.exports = router;
