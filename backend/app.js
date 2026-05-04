// ============================================================
// app.js — Point d'entrée principal du serveur Express
// ============================================================
// Ce fichier :
//   1. Charge les variables d'environnement depuis .env
//   2. Connecte MongoDB via Mongoose
//   3. Configure les middlewares Express (JSON, CORS)
//   4. Monte les routes API
//   5. Branche le gestionnaire d'erreurs global
//   6. Démarre le serveur sur le port défini
// ============================================================

// ── 1. Chargement des variables d'environnement ────────────
require('dotenv').config(); // Doit être appelé en tout premier

// ── 2. Imports ─────────────────────────────────────────────
const express      = require('express');
const cors         = require('cors');
const connectDB    = require('./config/db');
const projetRoutes = require('./routes/projetRoutes');
const tacheRoutes  = require('./routes/tacheRoutes');
const errorHandler = require('./middleware/errorHandler');

// ── 3. Connexion à MongoDB ─────────────────────────────────
connectDB(); // Fonction async définie dans config/db.js

// ── 4. Initialisation de l'application Express ─────────────
const app = express();

// ── 5. Middlewares globaux ─────────────────────────────────

// Autorise les requêtes depuis le frontend Angular (port 4200)
// En production, remplacer '*' par l'URL exacte du frontend
app.use(cors({
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

// Parse automatiquement le corps des requêtes en JSON
app.use(express.json());

// Parse les données encodées dans l'URL (formulaires HTML)
app.use(express.urlencoded({ extended: false }));

// ── 6. Routes API ───────────────────────────────────────────

// Route racine — vérification rapide que l'API est en ligne
app.get('/', (req, res) => {
  res.json({
    message: '✅ API Gestion de Projets et Tâches — opérationnelle',
    version: '1.0.0',
    endpoints: {
      projets: '/api/projets',
      taches:  '/api/taches',
    },
  });
});

// Montage des routes avec le préfixe /api
app.use('/api/projets', projetRoutes); // Toutes les routes projets
app.use('/api/taches',  tacheRoutes);  // Toutes les routes tâches

// ── 7. Gestionnaire d'erreurs global ───────────────────────
// Doit être APRÈS toutes les routes (Express le détecte à 4 paramètres)
app.use(errorHandler);

// ── 8. Démarrage du serveur ─────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📌 Environnement : ${process.env.NODE_ENV || 'development'}`);
});
