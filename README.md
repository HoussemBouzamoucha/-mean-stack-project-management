# Gestion de Projets et Tâches — MEAN Stack

**Projet 4** | Polytech Monastir | Angular 17 + Node.js + Express + MongoDB

Application web complète de gestion de projets et tâches avec vue Kanban.

---

## Architecture

```
projet-mean/
├── backend/           # API REST Node.js + Express + MongoDB
│   ├── config/        # Connexion MongoDB
│   ├── controllers/   # Logique métier (CRUD)
│   ├── models/        # Schémas Mongoose
│   ├── routes/        # Définition des endpoints
│   ├── middleware/    # Gestionnaire d'erreurs
│   ├── .env           # Variables d'environnement
│   ├── app.js         # Point d'entrée serveur
│   └── seed.js        # Données de démonstration
├── frontend/          # Application Angular 17
│   └── src/app/
│       ├── models/    # Interfaces TypeScript
│       ├── services/  # Appels HTTP vers l'API
│       ├── pages/     # Composants de pages (projets, tâches)
│       └── components/ # Composants réutilisables
├── README.md          # Ce fichier
├── MODELES.md         # Documentation des modèles MongoDB
└── TESTS_API.md       # Documentation et exemples des routes API
```

---

## Installation et lancement

### Prérequis
- Node.js v18+
- MongoDB (local sur port 27017, ou Atlas)
- Angular CLI 17 (`npm install -g @angular/cli@17`)

### Étape 1 — Démarrer MongoDB

Si MongoDB est installé localement :
```bash
mongod
```
Ou utiliser MongoDB Atlas et mettre à jour `MONGO_URI` dans `.env`.

### Étape 2 — Backend

```bash
cd backend
npm install
```

Vérifier/adapter le fichier `.env` :
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/gestion_projets
```

Insérer les données de démonstration (optionnel) :
```bash
node seed.js
```

Démarrer le serveur :
```bash
npm run dev    # Développement (redémarrage auto)
npm start      # Production
```

Le backend sera accessible sur **http://localhost:5000**

### Étape 3 — Frontend

```bash
cd frontend
npm install
ng serve
```

L'application sera accessible sur **http://localhost:4200**

---

## Fonctionnalités

### Projets
- Créer, lire, modifier, supprimer des projets
- Statuts : En attente / En cours / Terminé
- Dates de début et de fin
- Barre de progression automatique (% tâches terminées)
- Recherche par nom, filtre par statut

### Tâches
- CRUD complet
- Statuts : À faire / En cours / Terminé
- Priorités : Basse / Normale / Haute
- Date d'échéance avec indicateur de retard
- Rattachement à un projet (obligatoire)
- Filtres : statut, priorité, projet, recherche

### Vue Kanban (bonus)
- 3 colonnes par statut sur la page détail projet
- Changement de statut rapide depuis la carte
- Mise à jour de la progression en temps réel

---

## API REST — Endpoints

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/projets` | Liste des projets |
| GET | `/api/projets/:id` | Détail d'un projet |
| GET | `/api/projets/:id/taches` | Tâches d'un projet |
| POST | `/api/projets` | Créer un projet |
| PUT | `/api/projets/:id` | Modifier un projet |
| DELETE | `/api/projets/:id` | Supprimer projet + tâches |
| GET | `/api/taches` | Liste des tâches |
| GET | `/api/taches/:id` | Détail d'une tâche |
| POST | `/api/taches` | Créer une tâche |
| PUT | `/api/taches/:id` | Modifier une tâche |
| DELETE | `/api/taches/:id` | Supprimer une tâche |

---

## Évaluation — Critères couverts

| Critère | Points | Couverture |
|---|---|---|
| MongoDB + Mongoose | 4 pts | 2 modèles, relations, populate(), timestamps |
| Backend CRUD | 5 pts | 10 routes REST, contrôleurs séparés, .env, erreurs |
| Tests API | 2 pts | Documentation dans TESTS_API.md |
| Frontend Angular 17 | 5 pts | 5 pages, 2 services, formulaires réactifs, routing |
| Qualité & organisation | 2 pts | Commentaires, structure, nommage, SCSS |
| Bonus | 2 pts | Progression %, Kanban, priorités, SweetAlert2, populate() |
| **Total** | **20 pts** | |

---

## Documentation complémentaire

- [MODELES.md](MODELES.md) — Schémas MongoDB et relations
- [TESTS_API.md](TESTS_API.md) — Exemples de requêtes API
- [backend/BACKEND.md](backend/BACKEND.md) — Documentation backend
- [frontend/FRONTEND.md](frontend/FRONTEND.md) — Documentation frontend
