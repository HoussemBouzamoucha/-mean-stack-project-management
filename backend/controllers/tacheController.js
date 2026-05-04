// ============================================================
// controllers/tacheController.js — Logique métier des Tâches
// ============================================================
// Ce contrôleur gère toutes les opérations CRUD sur les tâches.
// Les tâches sont toujours liées à un projet via l'ObjectId "projet".
// On utilise populate() pour inclure les détails du projet parent.
// ============================================================

const Tache  = require('../models/Tache');
const Projet = require('../models/Projet');

// ─────────────────────────────────────────────────────────────
// GET /api/taches
// Récupérer toutes les tâches (filtrable par statut, priorité, projet)
// ─────────────────────────────────────────────────────────────
const getAllTaches = async (req, res) => {
  try {
    const filtre = {};

    // Filtre par statut (?statut=en cours)
    if (req.query.statut) {
      filtre.statut = req.query.statut;
    }

    // Filtre par priorité (?priorite=haute)
    if (req.query.priorite) {
      filtre.priorite = req.query.priorite;
    }

    // Filtre par projet (?projet=<ObjectId>)
    if (req.query.projet) {
      filtre.projet = req.query.projet;
    }

    // Recherche par titre (?search=...)
    if (req.query.search) {
      filtre.titre = { $regex: req.query.search, $options: 'i' };
    }

    // populate('projet') remplace l'ObjectId par les données complètes du projet
    const taches = await Tache.find(filtre)
      .populate('projet', 'nom statut') // On ne récupère que nom et statut du projet
      .sort({ dateEcheance: 1, createdAt: -1 }); // Tri par échéance puis par date de création

    res.status(200).json({
      success: true,
      count: taches.length,
      data: taches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tâches',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/taches/:id
// Récupérer une tâche par son identifiant
// ─────────────────────────────────────────────────────────────
const getTacheById = async (req, res) => {
  try {
    // populate() permet d'avoir les infos complètes du projet lié
    const tache = await Tache.findById(req.params.id).populate('projet');

    if (!tache) {
      return res.status(404).json({
        success: false,
        message: `Tâche introuvable avec l'id : ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: tache,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Identifiant invalide : ${req.params.id}`,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/projets/:projetId/taches
// Récupérer toutes les tâches d'un projet spécifique
// ─────────────────────────────────────────────────────────────
const getTachesByProjet = async (req, res) => {
  try {
    // Vérifier que le projet existe
    const projet = await Projet.findById(req.params.projetId);
    if (!projet) {
      return res.status(404).json({
        success: false,
        message: `Projet introuvable avec l'id : ${req.params.projetId}`,
      });
    }

    const filtre = { projet: req.params.projetId };

    // Filtre optionnel par statut
    if (req.query.statut) {
      filtre.statut = req.query.statut;
    }

    // Filtre optionnel par priorité
    if (req.query.priorite) {
      filtre.priorite = req.query.priorite;
    }

    const taches = await Tache.find(filtre).sort({ dateEcheance: 1 });

    // Statistiques d'avancement du projet
    const totalTaches = taches.length;
    const tachesTerminees = taches.filter((t) => t.statut === 'terminé').length;
    const progression =
      totalTaches > 0 ? Math.round((tachesTerminees / totalTaches) * 100) : 0;

    res.status(200).json({
      success: true,
      projet: { _id: projet._id, nom: projet.nom, statut: projet.statut },
      progression,
      totalTaches,
      tachesTerminees,
      data: taches,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Identifiant de projet invalide : ${req.params.projetId}`,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/taches
// Créer une nouvelle tâche
// ─────────────────────────────────────────────────────────────
const createTache = async (req, res) => {
  try {
    const { titre, description, statut, priorite, dateEcheance, projet } = req.body;

    // Vérifier que le projet référencé existe bien en base
    const projetExistant = await Projet.findById(projet);
    if (!projetExistant) {
      return res.status(404).json({
        success: false,
        message: `Impossible de créer la tâche : projet introuvable avec l'id ${projet}`,
      });
    }

    // Créer la tâche en base
    const nouvelleTache = await Tache.create({
      titre,
      description,
      statut,
      priorite,
      dateEcheance,
      projet, // ObjectId du projet parent
    });

    // Retourner la tâche avec les infos du projet peuplées
    const tacheAvecProjet = await Tache.findById(nouvelleTache._id).populate(
      'projet',
      'nom statut'
    );

    res.status(201).json({
      success: true,
      message: 'Tâche créée avec succès',
      data: tacheAvecProjet,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: messages,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la tâche',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /api/taches/:id
// Mettre à jour une tâche existante
// ─────────────────────────────────────────────────────────────
const updateTache = async (req, res) => {
  try {
    // Si un nouveau projetId est fourni, vérifier qu'il existe
    if (req.body.projet) {
      const projetExistant = await Projet.findById(req.body.projet);
      if (!projetExistant) {
        return res.status(404).json({
          success: false,
          message: `Projet introuvable avec l'id : ${req.body.projet}`,
        });
      }
    }

    const tache = await Tache.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('projet', 'nom statut');

    if (!tache) {
      return res.status(404).json({
        success: false,
        message: `Tâche introuvable avec l'id : ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tâche mise à jour avec succès',
      data: tache,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: messages,
      });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Identifiant invalide : ${req.params.id}`,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /api/taches/:id
// Supprimer une tâche
// ─────────────────────────────────────────────────────────────
const deleteTache = async (req, res) => {
  try {
    const tache = await Tache.findByIdAndDelete(req.params.id);

    if (!tache) {
      return res.status(404).json({
        success: false,
        message: `Tâche introuvable avec l'id : ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tâche supprimée avec succès',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: `Identifiant invalide : ${req.params.id}`,
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression',
      error: error.message,
    });
  }
};

module.exports = {
  getAllTaches,
  getTacheById,
  getTachesByProjet,
  createTache,
  updateTache,
  deleteTache,
};
