// ============================================================
// controllers/projetController.js — Logique métier des Projets
// ============================================================
// Ce contrôleur contient toutes les fonctions qui traitent les
// requêtes HTTP relatives aux projets. Chaque fonction correspond
// à une opération CRUD et est associée à une route dans routes/.
// ============================================================

const Projet = require('../models/Projet');
const Tache  = require('../models/Tache');

// ─────────────────────────────────────────────────────────────
// GET /api/projets
// Récupérer la liste de tous les projets
// Supporte un filtre optionnel par statut via ?statut=...
// ─────────────────────────────────────────────────────────────
const getAllProjets = async (req, res) => {
  try {
    // Construire le filtre de recherche dynamiquement
    const filtre = {};

    // Si un paramètre "statut" est passé dans l'URL (?statut=en cours)
    if (req.query.statut) {
      filtre.statut = req.query.statut;
    }

    // Si un paramètre "search" est passé (?search=monProjet)
    if (req.query.search) {
      // Recherche insensible à la casse sur le nom du projet
      filtre.nom = { $regex: req.query.search, $options: 'i' };
    }

    // Récupérer tous les projets correspondant au filtre,
    // triés du plus récent au plus ancien
    const projets = await Projet.find(filtre).sort({ createdAt: -1 });

    // Pour chaque projet, calculer le pourcentage d'avancement
    // (bonus : nombre de tâches terminées / total tâches)
    const projetsAvecProgres = await Promise.all(
      projets.map(async (projet) => {
        // Compter le total des tâches du projet
        const totalTaches = await Tache.countDocuments({ projet: projet._id });
        // Compter uniquement les tâches terminées
        const tachesTerminees = await Tache.countDocuments({
          projet: projet._id,
          statut: 'terminé',
        });

        // Calcul du pourcentage (évite la division par zéro)
        const progression =
          totalTaches > 0 ? Math.round((tachesTerminees / totalTaches) * 100) : 0;

        // Retourner le projet enrichi avec les stats
        return {
          ...projet.toObject(), // Convertir le document Mongoose en objet JS
          totalTaches,
          tachesTerminees,
          progression, // Pourcentage d'avancement en %
        };
      })
    );

    res.status(200).json({
      success: true,
      count: projetsAvecProgres.length,
      data: projetsAvecProgres,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des projets',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/projets/:id
// Récupérer un seul projet par son identifiant MongoDB
// ─────────────────────────────────────────────────────────────
const getProjetById = async (req, res) => {
  try {
    const projet = await Projet.findById(req.params.id);

    // Si aucun projet trouvé avec cet identifiant
    if (!projet) {
      return res.status(404).json({
        success: false,
        message: `Projet introuvable avec l'id : ${req.params.id}`,
      });
    }

    // Calculer les statistiques d'avancement pour ce projet
    const totalTaches = await Tache.countDocuments({ projet: projet._id });
    const tachesTerminees = await Tache.countDocuments({
      projet: projet._id,
      statut: 'terminé',
    });
    const progression =
      totalTaches > 0 ? Math.round((tachesTerminees / totalTaches) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        ...projet.toObject(),
        totalTaches,
        tachesTerminees,
        progression,
      },
    });
  } catch (error) {
    // Gestion de l'erreur si l'id n'est pas un ObjectId valide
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
// POST /api/projets
// Créer un nouveau projet
// ─────────────────────────────────────────────────────────────
const createProjet = async (req, res) => {
  try {
    // Extraire les champs envoyés dans le corps de la requête
    const { nom, description, statut, dateDebut, dateFin } = req.body;

    // Créer et sauvegarder le nouveau projet en base
    const nouveauProjet = await Projet.create({
      nom,
      description,
      statut,
      dateDebut,
      dateFin,
    });

    res.status(201).json({
      success: true,
      message: 'Projet créé avec succès',
      data: nouveauProjet,
    });
  } catch (error) {
    // Gestion des erreurs de validation Mongoose (champs manquants, enum invalide…)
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
      message: 'Erreur lors de la création du projet',
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// PUT /api/projets/:id
// Mettre à jour un projet existant
// ─────────────────────────────────────────────────────────────
const updateProjet = async (req, res) => {
  try {
    // findByIdAndUpdate : trouve par id et applique les modifications
    // { new: true }         → retourne le document APRÈS modification
    // { runValidators: true } → applique les validations du schema
    const projet = await Projet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!projet) {
      return res.status(404).json({
        success: false,
        message: `Projet introuvable avec l'id : ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Projet mis à jour avec succès',
      data: projet,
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
// DELETE /api/projets/:id
// Supprimer un projet et toutes ses tâches associées
// ─────────────────────────────────────────────────────────────
const deleteProjet = async (req, res) => {
  try {
    const projet = await Projet.findById(req.params.id);

    if (!projet) {
      return res.status(404).json({
        success: false,
        message: `Projet introuvable avec l'id : ${req.params.id}`,
      });
    }

    // Supprimer d'abord toutes les tâches liées à ce projet
    // (suppression en cascade manuelle, MongoDB ne le fait pas automatiquement)
    await Tache.deleteMany({ projet: req.params.id });

    // Puis supprimer le projet lui-même
    await Projet.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Projet et toutes ses tâches supprimés avec succès',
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

// Exporter toutes les fonctions pour les utiliser dans les routes
module.exports = {
  getAllProjets,
  getProjetById,
  createProjet,
  updateProjet,
  deleteProjet,
};
