// ============================================================
// middleware/errorHandler.js — Gestionnaire d'erreurs global
// ============================================================
// Ce middleware Express intercepte toutes les erreurs non gérées
// dans les contrôleurs (via next(error)) et renvoie une réponse
// JSON structurée plutôt qu'un stack trace HTML.
//
// Il doit être enregistré EN DERNIER dans app.js, après toutes
// les routes, car Express identifie les middlewares d'erreur
// à leur signature à 4 paramètres : (err, req, res, next).
// ============================================================

const errorHandler = (err, req, res, next) => {
  // Récupérer le code de statut déjà défini, ou utiliser 500 par défaut
  let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  let message    = err.message || 'Erreur serveur interne';

  // Cas spécial : CastError Mongoose → l'id fourni n'est pas un ObjectId valide
  if (err.name === 'CastError') {
    statusCode = 400;
    message    = `Ressource introuvable. Identifiant invalide : ${err.value}`;
  }

  // Cas spécial : erreur de validation Mongoose (champ manquant, enum invalide…)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message    = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Cas spécial : clé dupliquée MongoDB (code 11000)
  if (err.code === 11000) {
    statusCode = 400;
    const champ = Object.keys(err.keyValue)[0];
    message    = `Valeur dupliquée pour le champ "${champ}". Veuillez en choisir une autre.`;
  }

  // Réponse JSON normalisée envoyée au client
  res.status(statusCode).json({
    success: false,
    message,
    // En développement, on inclut la stack trace pour faciliter le débogage
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
