// ============================================================
// routes/tacheRoutes.js — Routes REST pour les Tâches
// ============================================================
// Routes disponibles :
//   GET    /api/taches           → Liste toutes les tâches
//   GET    /api/taches/:id       → Détail d'une tâche
//   POST   /api/taches           → Créer une tâche
//   PUT    /api/taches/:id       → Modifier une tâche
//   DELETE /api/taches/:id       → Supprimer une tâche
// ============================================================

const express = require('express');
const router  = express.Router();

const {
  getAllTaches,
  getTacheById,
  createTache,
  updateTache,
  deleteTache,
} = require('../controllers/tacheController');

// GET /api/taches    → toutes les tâches (filtres via query params)
// POST /api/taches   → créer une tâche
router.route('/').get(getAllTaches).post(createTache);

// GET /api/taches/:id    → une tâche par id
// PUT /api/taches/:id    → modifier une tâche
// DELETE /api/taches/:id → supprimer une tâche
router.route('/:id').get(getTacheById).put(updateTache).delete(deleteTache);

module.exports = router;
