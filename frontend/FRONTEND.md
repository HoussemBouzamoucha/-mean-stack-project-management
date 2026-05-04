# Frontend — Gestion de Projets et Tâches (Angular 17)

## Technologies utilisées

| Outil | Rôle |
|---|---|
| Angular 17 | Framework frontend (composants standalone) |
| TypeScript | Langage typé, détection d'erreurs à la compilation |
| Reactive Forms | Formulaires avec validation intégrée |
| HttpClient | Communication HTTP avec l'API backend |
| Angular Router | Navigation entre pages sans rechargement |
| SweetAlert2 | Boîtes de dialogue stylisées (confirmations, alertes) |
| SCSS | Styles CSS avec variables et nesting |

## Structure des dossiers

```
src/app/
├── models/
│   ├── projet.model.ts       # Interface TypeScript Projet
│   └── tache.model.ts        # Interface TypeScript Tâche
├── services/
│   ├── projet.service.ts     # Appels HTTP /api/projets
│   └── tache.service.ts      # Appels HTTP /api/taches
├── components/
│   ├── navbar/               # Barre de navigation (partagée)
│   └── progress-bar/         # Barre de progression (partagée)
├── pages/
│   ├── projets/
│   │   ├── projet-list/      # Liste des projets
│   │   ├── projet-detail/    # Détail + Kanban tâches
│   │   └── projet-form/      # Formulaire ajout/modification
│   └── taches/
│       ├── tache-list/       # Liste globale des tâches
│       └── tache-form/       # Formulaire ajout/modification
├── app.routes.ts             # Configuration des routes
├── app.config.ts             # Configuration globale (HttpClient, Router)
└── app.component.ts          # Composant racine (navbar + router-outlet)
```

## Lancer le frontend

```bash
cd frontend
npm install
ng serve
```

L'application sera disponible sur **http://localhost:4200**

> Le backend doit tourner sur **http://localhost:5000** pour que les appels API fonctionnent.

## Pages disponibles

| URL | Description |
|---|---|
| `/projets` | Liste de tous les projets avec recherche et filtres |
| `/projets/nouveau` | Formulaire de création d'un projet |
| `/projets/:id` | Détail d'un projet + vue Kanban des tâches |
| `/projets/:id/modifier` | Formulaire de modification d'un projet |
| `/taches` | Liste globale de toutes les tâches |
| `/taches/nouvelle` | Formulaire de création d'une tâche |
| `/taches/:id/modifier` | Formulaire de modification d'une tâche |

## Fonctionnalités implémentées

### Projets
- Liste avec cartes visuelles
- Recherche par nom (temps réel)
- Filtre par statut
- Barre de progression automatique (% tâches terminées)
- Formulaire de création/modification avec validation
- Suppression avec confirmation SweetAlert2

### Tâches
- Liste globale en tableau
- Filtres : statut, priorité, projet, recherche
- Indicateur "en retard" (date dépassée + non terminée)
- Formulaire de création/modification

### Vue Kanban (page Détail Projet)
- 3 colonnes : À faire / En cours / Terminé
- Changement de statut rapide depuis la carte
- Suppression directe avec confirmation

## Composants réutilisables

### `<app-navbar>`
Navigation principale, active sur toutes les pages.

### `<app-progress-bar>`
Barre de progression configurable :
```html
<app-progress-bar
  [value]="75"
  [done]="3"
  [total]="4"
  label="Avancement"
></app-progress-bar>
```

## Architecture Angular 17 — Points clés

### Composants Standalone
Tous les composants utilisent `standalone: true`. Ils importent directement
les modules nécessaires (`CommonModule`, `FormsModule`, etc.) sans NgModule.

### Lazy Loading
Les routes utilisent `loadComponent()` pour ne charger chaque composant
que lorsque la route est activée.

### Services injectables
Les services (`ProjetService`, `TacheService`) sont déclarés avec
`providedIn: 'root'` — singleton automatique dans toute l'app.

### Formulaires réactifs
Les formulaires utilisent `ReactiveFormsModule` avec `FormBuilder`,
`Validators`, et détection d'erreurs en temps réel.
