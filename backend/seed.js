// ============================================================
// seed.js — Script de données de démonstration
// ============================================================
// Ce script insère des données d'exemple dans MongoDB pour
// pouvoir tester l'application immédiatement.
//
// Usage :
//   node seed.js
//
// ATTENTION : Efface toutes les données existantes avant d'insérer.
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const Projet   = require('./models/Projet');
const Tache    = require('./models/Tache');

const seed = async () => {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connecté à MongoDB');

    // Supprimer les données existantes
    await Projet.deleteMany({});
    await Tache.deleteMany({});
    console.log('🗑️  Collections vidées');

    // ── Créer les projets ───────────────────────────────────────
    const projets = await Projet.insertMany([
      {
        nom: 'Site e-commerce',
        description: 'Développement du site de vente en ligne avec panier et paiement.',
        statut: 'en cours',
        dateDebut: new Date('2026-01-01'),
        dateFin:   new Date('2026-06-30'),
      },
      {
        nom: 'Application mobile',
        description: 'Application iOS/Android pour la gestion des commandes clients.',
        statut: 'en attente',
        dateDebut: new Date('2026-03-01'),
        dateFin:   new Date('2026-12-31'),
      },
      {
        nom: 'Refonte du SI',
        description: 'Migration du système d\'information vers une architecture microservices.',
        statut: 'terminé',
        dateDebut: new Date('2025-06-01'),
        dateFin:   new Date('2025-12-31'),
      },
    ]);

    console.log(`✅ ${projets.length} projets créés`);

    // ── Créer les tâches ────────────────────────────────────────
    const taches = await Tache.insertMany([
      // Tâches du projet "Site e-commerce"
      {
        titre:        'Concevoir la maquette Figma',
        description:  'Créer les wireframes et le prototype interactif',
        statut:       'terminé',
        priorite:     'haute',
        dateEcheance: new Date('2026-01-20'),
        projet:       projets[0]._id,
      },
      {
        titre:        'Développer l\'API produits',
        description:  'CRUD complet avec Node.js et Mongoose',
        statut:       'terminé',
        priorite:     'haute',
        dateEcheance: new Date('2026-02-15'),
        projet:       projets[0]._id,
      },
      {
        titre:        'Intégrer le paiement Stripe',
        description:  'Mise en place du module de paiement en ligne',
        statut:       'en cours',
        priorite:     'haute',
        dateEcheance: new Date('2026-04-01'),
        projet:       projets[0]._id,
      },
      {
        titre:        'Tests de performance',
        description:  'Analyse des temps de chargement et optimisations',
        statut:       'à faire',
        priorite:     'normale',
        dateEcheance: new Date('2026-05-15'),
        projet:       projets[0]._id,
      },
      {
        titre:        'Déploiement sur serveur',
        description:  'Mise en production sur AWS EC2',
        statut:       'à faire',
        priorite:     'normale',
        dateEcheance: new Date('2026-06-25'),
        projet:       projets[0]._id,
      },

      // Tâches du projet "Application mobile"
      {
        titre:        'Étude de marché',
        description:  'Analyse des applications concurrentes et des besoins utilisateurs',
        statut:       'à faire',
        priorite:     'basse',
        dateEcheance: new Date('2026-03-20'),
        projet:       projets[1]._id,
      },
      {
        titre:        'Choisir le framework mobile',
        description:  'Évaluation de React Native vs Flutter',
        statut:       'à faire',
        priorite:     'haute',
        dateEcheance: new Date('2026-04-10'),
        projet:       projets[1]._id,
      },

      // Tâches du projet "Refonte du SI" (terminé)
      {
        titre:        'Audit de l\'architecture existante',
        description:  'Cartographie des services et dépendances actuels',
        statut:       'terminé',
        priorite:     'haute',
        dateEcheance: new Date('2025-07-01'),
        projet:       projets[2]._id,
      },
      {
        titre:        'Migration vers Docker',
        description:  'Containerisation de tous les services',
        statut:       'terminé',
        priorite:     'haute',
        dateEcheance: new Date('2025-10-01'),
        projet:       projets[2]._id,
      },
      {
        titre:        'Formation des équipes',
        description:  'Sessions de formation sur les nouvelles technologies',
        statut:       'terminé',
        priorite:     'normale',
        dateEcheance: new Date('2025-12-15'),
        projet:       projets[2]._id,
      },
    ]);

    console.log(`✅ ${taches.length} tâches créées`);
    console.log('\n🎉 Données de démonstration insérées avec succès !');
    console.log('   Vous pouvez maintenant démarrer l\'application.\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du seeding :', error.message);
    process.exit(1);
  }
};

seed();
