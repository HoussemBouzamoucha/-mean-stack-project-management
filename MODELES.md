# Modèles de données — MongoDB & Mongoose

## Introduction

L'application utilise deux collections MongoDB liées entre elles :
- **`projets`** — collection principale
- **`taches`** — collection secondaire, liée à `projets` via un ObjectId

La relation est de type **1-N** : un projet peut avoir plusieurs tâches,
une tâche appartient à un seul projet.

---

## Collection `projets`

### Schéma Mongoose

```js
{
  nom:         String (requis, max 100 car.)
  description: String (requis, max 500 car.)
  statut:      'en attente' | 'en cours' | 'terminé'  (défaut: 'en attente')
  dateDebut:   Date (optionnel)
  dateFin:     Date (optionnel)
  createdAt:   Date (automatique)
  updatedAt:   Date (automatique)
}
```

### Exemple de document MongoDB

```json
{
  "_id": "664a1f2e3d8b4c001a2b3c4d",
  "nom": "Site e-commerce",
  "description": "Développement du site de vente en ligne",
  "statut": "en cours",
  "dateDebut": "2026-01-01T00:00:00.000Z",
  "dateFin": "2026-06-30T00:00:00.000Z",
  "createdAt": "2026-05-04T10:00:00.000Z",
  "updatedAt": "2026-05-04T10:00:00.000Z"
}
```

---

## Collection `taches`

### Schéma Mongoose

```js
{
  titre:        String (requis, max 150 car.)
  description:  String (optionnel, max 500 car.)
  statut:       'à faire' | 'en cours' | 'terminé'  (défaut: 'à faire')
  priorite:     'basse' | 'normale' | 'haute'        (défaut: 'normale')
  dateEcheance: Date (optionnel)
  projet:       ObjectId → ref 'Projet' (requis)
  createdAt:    Date (automatique)
  updatedAt:    Date (automatique)
}
```

### Exemple de document MongoDB

```json
{
  "_id": "664a1f2e3d8b4c001a2b3c4e",
  "titre": "Intégrer le paiement Stripe",
  "description": "Mise en place du module de paiement en ligne",
  "statut": "en cours",
  "priorite": "haute",
  "dateEcheance": "2026-04-01T00:00:00.000Z",
  "projet": "664a1f2e3d8b4c001a2b3c4d",
  "createdAt": "2026-05-04T10:05:00.000Z",
  "updatedAt": "2026-05-04T10:05:00.000Z"
}
```

---

## Relation entre les collections

```
projets                     taches
┌─────────────────┐         ┌──────────────────────────┐
│ _id (ObjectId)  │◄────────│ projet (ObjectId, ref)   │
│ nom             │    1:N  │ titre                    │
│ description     │         │ statut                   │
│ statut          │         │ priorite                 │
│ dateDebut       │         │ dateEcheance             │
│ dateFin         │         └──────────────────────────┘
└─────────────────┘
```

### Utilisation de populate()

Mongoose permet de "peupler" la référence pour obtenir les données du projet
directement dans la réponse d'une tâche :

```js
// Sans populate → projet est un ObjectId brut
{ titre: "Ma tâche", projet: "664a1f..." }

// Avec populate('projet') → projet est l'objet complet
{ titre: "Ma tâche", projet: { _id: "664a1f...", nom: "Site e-commerce", statut: "en cours" } }
```

---

## Champs calculés (non stockés en DB)

Ces valeurs sont calculées à la volée par le backend à chaque requête GET projet :

| Champ | Calcul | Description |
|---|---|---|
| `totalTaches` | `Tache.countDocuments({ projet: id })` | Nombre total de tâches |
| `tachesTerminees` | `Tache.countDocuments({ projet: id, statut: 'terminé' })` | Tâches terminées |
| `progression` | `Math.round(tachesTerminees / totalTaches * 100)` | % d'avancement |

---

## Validations Mongoose

### Projets
- `nom` : obligatoire, max 100 caractères
- `description` : obligatoire, max 500 caractères
- `statut` : enum strict (3 valeurs uniquement)

### Tâches
- `titre` : obligatoire, max 150 caractères
- `projet` : obligatoire, doit référencer un Projet existant (vérifié dans le contrôleur)
- `statut` : enum strict (3 valeurs)
- `priorite` : enum strict (3 valeurs)
