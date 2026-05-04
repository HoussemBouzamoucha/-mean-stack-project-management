// ============================================================
// app.routes.ts — Configuration du routage Angular
// ============================================================
// Lazy loading : chaque composant est chargé uniquement quand
// la route correspondante est activée (meilleure performance).
// ============================================================

import { Routes } from '@angular/router';

export const routes: Routes = [
  // Redirection de la racine vers la liste des projets
  { path: '', redirectTo: 'projets', pathMatch: 'full' },

  // ── Routes Projets ──────────────────────────────────────────
  {
    path: 'projets',
    loadComponent: () =>
      import('./pages/projets/projet-list/projet-list.component').then(
        (m) => m.ProjetListComponent
      ),
    title: 'Mes Projets',
  },
  {
    path: 'projets/nouveau',
    loadComponent: () =>
      import('./pages/projets/projet-form/projet-form.component').then(
        (m) => m.ProjetFormComponent
      ),
    title: 'Nouveau Projet',
  },
  {
    path: 'projets/:id/modifier',
    loadComponent: () =>
      import('./pages/projets/projet-form/projet-form.component').then(
        (m) => m.ProjetFormComponent
      ),
    title: 'Modifier Projet',
  },
  {
    path: 'projets/:id',
    loadComponent: () =>
      import('./pages/projets/projet-detail/projet-detail.component').then(
        (m) => m.ProjetDetailComponent
      ),
    title: 'Détail Projet',
  },

  // ── Routes Tâches ───────────────────────────────────────────
  {
    path: 'taches',
    loadComponent: () =>
      import('./pages/taches/tache-list/tache-list.component').then(
        (m) => m.TacheListComponent
      ),
    title: 'Toutes les Tâches',
  },
  {
    path: 'taches/nouvelle',
    loadComponent: () =>
      import('./pages/taches/tache-form/tache-form.component').then(
        (m) => m.TacheFormComponent
      ),
    title: 'Nouvelle Tâche',
  },
  {
    path: 'taches/:id/modifier',
    loadComponent: () =>
      import('./pages/taches/tache-form/tache-form.component').then(
        (m) => m.TacheFormComponent
      ),
    title: 'Modifier Tâche',
  },

  // Fallback : toute URL inconnue → projets
  { path: '**', redirectTo: 'projets' },
];
