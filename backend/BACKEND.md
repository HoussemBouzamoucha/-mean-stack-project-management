# Backend — Gestion de Projets et Tâches

## Technologies utilisées

| Outil | Rôle |
|---|---|
| Node.js | Environnement d'exécution JavaScript côté serveur |
| Express | Framework web pour créer l'API REST |
| Mongoose | ODM pour modéliser et interagir avec MongoDB |
| dotenv | Chargement des variables d'environnement depuis `.env` |
| cors | Autorisation des requêtes cross-origin depuis Angular |
| nodemon | Redémarrage automatique du serveur en développement |

## Structure des dossiers

```
backend/
├── config/
│   └── db.js              # Connexion MongoDB via Mongoose
├── controllers/
│   ├── projetController.js # Logique CRUD des projets
│   └── tacheController.js  # Logique CRUD des tâches
├── models/
│   ├── Projet.js           # Schéma Mongoose du projet
│   └── Tache.js            # Schéma Mongoose de la tâche
├── routes/
│   ├── projetRoutes.js     # Routes /api/projets
│   └── tacheRoutes.js      # Routes /api/taches
├── middleware/
│   └── errorHandler.js     # Gestionnaire d'erreurs global
├── .env                    # Variables d'environnement (non versionné)
├── app.js                  # Point d'entrée du serveur
└── package.json
```

## Variables d'environnement (`.env`)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/gestion_projets
```

## Lancer le backend

```bash
# Mode développement (redémarrage automatique)
npm run dev

# Mode production
npm start
```

## Collections MongoDB

### `projets`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| nom | String | Oui | Nom du projet (max 100 car.) |
| description | String | Oui | Description détaillée |
| statut | String (enum) | Non | `en attente` / `en cours` / `terminé` |
| dateDebut | Date | Non | Date de démarrage |
| dateFin | Date | Non | Date de fin prévue |
| createdAt | Date | Auto | Horodatage de création |
| updatedAt | Date | Auto | Horodatage de mise à jour |

### `taches`

| Champ | Type | Obligatoire | Description |
|---|---|---|---|
| titre | String | Oui | Titre de la tâche (max 150 car.) |
| description | String | Non | Description détaillée |
| statut | String (enum) | Non | `à faire` / `en cours` / `terminé` |
| priorite | String (enum) | Non | `basse` / `normale` / `haute` |
| dateEcheance | Date | Non | Deadline de la tâche |
| projet | ObjectId (ref) | Oui | Référence vers un Projet |

## Endpoints API

### Projets

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/projets` | Liste tous les projets (+ progression %) |
| GET | `/api/projets?statut=en cours` | Filtrer par statut |
| GET | `/api/projets?search=nom` | Rechercher par nom |
| GET | `/api/projets/:id` | Détail d'un projet |
| GET | `/api/projets/:id/taches` | Toutes les tâches d'un projet |
| POST | `/api/projets` | Créer un projet |
| PUT | `/api/projets/:id` | Modifier un projet |
| DELETE | `/api/projets/:id` | Supprimer (+ cascade tâches) |

### Tâches

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/taches` | Liste toutes les tâches |
| GET | `/api/taches?statut=à faire` | Filtrer par statut |
| GET | `/api/taches?priorite=haute` | Filtrer par priorité |
| GET | `/api/taches?projet=<id>` | Tâches d'un projet |
| GET | `/api/taches/:id` | Détail d'une tâche |
| POST | `/api/taches` | Créer une tâche |
| PUT | `/api/taches/:id` | Modifier une tâche |
| DELETE | `/api/taches/:id` | Supprimer une tâche |

## Exemples de requêtes (Postman / Thunder Client)

### Créer un projet
```json
POST /api/projets
{
  "nom": "Site e-commerce",
  "description": "Développement du site web de vente en ligne",
  "statut": "en cours",
  "dateDebut": "2026-01-01",
  "dateFin": "2026-06-30"
}
```

### Créer une tâche
```json
POST /api/taches
{
  "titre": "Concevoir la maquette",
  "description": "Créer les wireframes Figma",
  "statut": "à faire",
  "priorite": "haute",
  "dateEcheance": "2026-02-15",
  "projet": "<ObjectId du projet>"
}
```

## Gestion des erreurs

Le backend gère les cas suivants :
- **400** — Données invalides, champ obligatoire manquant, enum invalide
- **400** — Identifiant MongoDB malformé (CastError)
- **404** — Ressource introuvable (projet ou tâche inexistant)
- **500** — Erreur serveur inattendue

Format de réponse d'erreur :
```json
{
  "success": false,
  "message": "Description de l'erreur"
}
```

## Fonctionnalité bonus : Progression automatique

Lors de chaque GET projet, le backend calcule automatiquement :
- `totalTaches` — nombre total de tâches du projet
- `tachesTerminees` — nombre de tâches au statut "terminé"
- `progression` — pourcentage d'avancement (0–100%)
