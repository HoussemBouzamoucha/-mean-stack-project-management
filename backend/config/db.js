// ============================================================
// config/db.js — Connexion à MongoDB via Mongoose
// ============================================================
// Ce fichier centralise la logique de connexion à la base de
// données MongoDB. Il est appelé une seule fois au démarrage
// de l'application dans app.js.
// ============================================================

const mongoose = require('mongoose');

/**
 * connectDB — Établit la connexion à MongoDB.
 * Utilise la variable d'environnement MONGO_URI définie dans .env.
 * En cas d'échec, affiche l'erreur et arrête le processus.
 */
const connectDB = async () => {
  try {
    // Tentative de connexion avec l'URI définie dans .env
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB connecté : ${conn.connection.host}`);
  } catch (error) {
    // Affiche l'erreur complète pour faciliter le diagnostic
    console.error(`❌ Erreur de connexion MongoDB : ${error.message}`);
    // Arrête le serveur si la DB est inaccessible
    process.exit(1);
  }
};

module.exports = connectDB;
