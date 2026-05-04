// ============================================================
// pages/projets/projet-detail/projet-detail.component.ts
// Page : Détail d'un projet avec ses tâches (vue Kanban)
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { ProjetService } from '../../../services/projet.service';
import { TacheService } from '../../../services/tache.service';
import { Projet } from '../../../models/projet.model';
import { Tache } from '../../../models/tache.model';
import { ProgressBarComponent } from '../../../components/progress-bar/progress-bar.component';

@Component({
  selector: 'app-projet-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProgressBarComponent],
  template: `
    <div class="page-container">

      <!-- Bouton retour -->
      <a routerLink="/projets" class="btn-back">← Retour aux projets</a>

      <!-- Indicateur de chargement -->
      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <!-- Contenu principal si projet chargé -->
      <ng-container *ngIf="!loading && projet">

        <!-- Entête du projet -->
        <div class="projet-header">
          <div class="projet-title-area">
            <h1>{{ projet.nom }}</h1>
            <span class="statut-badge" [ngClass]="getStatutClass(projet.statut)">
              {{ projet.statut }}
            </span>
          </div>
          <div class="header-actions">
            <a [routerLink]="['/projets', projet._id, 'modifier']" class="btn btn-warning">✏️ Modifier</a>
            <a [routerLink]="['/taches/nouvelle']" [queryParams]="{projetId: projet._id}" class="btn btn-primary">
              + Ajouter une tâche
            </a>
          </div>
        </div>

        <p class="projet-description">{{ projet.description }}</p>

        <!-- Informations du projet -->
        <div class="projet-meta">
          <div class="meta-item" *ngIf="projet.dateDebut">
            <span class="meta-label">📅 Début</span>
            <span>{{ projet.dateDebut | date:'dd/MM/yyyy' }}</span>
          </div>
          <div class="meta-item" *ngIf="projet.dateFin">
            <span class="meta-label">🏁 Fin prévue</span>
            <span>{{ projet.dateFin | date:'dd/MM/yyyy' }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">📌 Créé le</span>
            <span>{{ projet.createdAt | date:'dd/MM/yyyy' }}</span>
          </div>
        </div>

        <!-- Progression globale -->
        <div class="progression-section">
          <app-progress-bar
            [value]="projet.progression || 0"
            [done]="projet.tachesTerminees || 0"
            [total]="projet.totalTaches || 0"
            label="Avancement global"
          ></app-progress-bar>
        </div>

        <!-- Filtre des tâches par statut -->
        <div class="taches-header">
          <h2>📋 Tâches du projet ({{ taches.length }})</h2>
          <select class="filter-select" [(ngModel)]="statutFiltreTache" (change)="filtrerTaches()">
            <option value="">Tous les statuts</option>
            <option value="à faire">À faire</option>
            <option value="en cours">En cours</option>
            <option value="terminé">Terminé</option>
          </select>
        </div>

        <!-- Vue Kanban simplifiée (bonus) -->
        <div class="kanban-board">

          <!-- Colonne : À faire -->
          <div class="kanban-col">
            <div class="kanban-col-header a-faire">📝 À faire ({{ getTachesByStatut('à faire').length }})</div>
            <div class="tache-card" *ngFor="let tache of getTachesByStatut('à faire')">
              <ng-container *ngTemplateOutlet="tacheCard; context: { tache: tache }"></ng-container>
            </div>
            <p class="col-empty" *ngIf="getTachesByStatut('à faire').length === 0">Aucune tâche</p>
          </div>

          <!-- Colonne : En cours -->
          <div class="kanban-col">
            <div class="kanban-col-header en-cours">⚙️ En cours ({{ getTachesByStatut('en cours').length }})</div>
            <div class="tache-card" *ngFor="let tache of getTachesByStatut('en cours')">
              <ng-container *ngTemplateOutlet="tacheCard; context: { tache: tache }"></ng-container>
            </div>
            <p class="col-empty" *ngIf="getTachesByStatut('en cours').length === 0">Aucune tâche</p>
          </div>

          <!-- Colonne : Terminé -->
          <div class="kanban-col">
            <div class="kanban-col-header termine">✅ Terminé ({{ getTachesByStatut('terminé').length }})</div>
            <div class="tache-card" *ngFor="let tache of getTachesByStatut('terminé')">
              <ng-container *ngTemplateOutlet="tacheCard; context: { tache: tache }"></ng-container>
            </div>
            <p class="col-empty" *ngIf="getTachesByStatut('terminé').length === 0">Aucune tâche</p>
          </div>

        </div>

        <!-- Template réutilisable pour une carte tâche -->
        <ng-template #tacheCard let-tache="tache">
          <div class="tache-inner">
            <div class="tache-top">
              <span class="tache-titre">{{ tache.titre }}</span>
              <span class="priorite-badge" [ngClass]="'priorite-' + tache.priorite">
                {{ tache.priorite }}
              </span>
            </div>
            <p class="tache-desc" *ngIf="tache.description">{{ tache.description }}</p>
            <div class="tache-echeance" *ngIf="tache.dateEcheance">
              ⏰ {{ tache.dateEcheance | date:'dd/MM/yyyy' }}
            </div>
            <!-- Changement rapide de statut -->
            <select class="statut-select" [value]="tache.statut" (change)="changerStatut(tache, $any($event.target).value)">
              <option value="à faire">À faire</option>
              <option value="en cours">En cours</option>
              <option value="terminé">Terminé</option>
            </select>
            <div class="tache-actions">
              <a [routerLink]="['/taches', tache._id, 'modifier']" class="btn-sm btn-warning">✏️</a>
              <button class="btn-sm btn-danger" (click)="supprimerTache(tache)">🗑️</button>
            </div>
          </div>
        </ng-template>

      </ng-container>

      <!-- Projet introuvable -->
      <div class="error-state" *ngIf="!loading && !projet">
        <p>❌ Projet introuvable.</p>
        <a routerLink="/projets" class="btn btn-primary">Retour à la liste</a>
      </div>

    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 2rem auto; padding: 0 1.5rem; }
    .btn-back { color: #3498db; text-decoration: none; font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem; }
    .btn-back:hover { text-decoration: underline; }
    .loading { text-align: center; padding: 3rem; }
    .spinner { width: 40px; height: 40px; border: 4px solid #eee; border-top-color: #3498db; border-radius: 50%; animation: spin 0.8s linear infinite; margin: auto; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .projet-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
    .projet-title-area { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .projet-title-area h1 { font-size: 1.8rem; color: #2c3e50; margin: 0; }
    .header-actions { display: flex; gap: 0.5rem; }
    .projet-description { color: #666; margin-bottom: 1rem; }
    .projet-meta { display: flex; gap: 2rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .meta-item { display: flex; flex-direction: column; gap: 2px; }
    .meta-label { font-size: 0.75rem; text-transform: uppercase; color: #999; }
    .statut-badge { padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .statut-en-attente { background: #fff3cd; color: #856404; }
    .statut-en-cours { background: #cce5ff; color: #004085; }
    .statut-termine { background: #d4edda; color: #155724; }
    .progression-section { background: white; padding: 1.2rem; border-radius: 10px; margin-bottom: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .taches-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .taches-header h2 { font-size: 1.2rem; color: #2c3e50; }
    .filter-select { padding: 0.5rem 0.8rem; border: 1px solid #ddd; border-radius: 6px; font-size: 0.85rem; }
    .kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
    @media(max-width: 768px) { .kanban-board { grid-template-columns: 1fr; } }
    .kanban-col { background: #f8f9fa; border-radius: 10px; padding: 1rem; min-height: 200px; }
    .kanban-col-header { font-weight: 700; font-size: 0.9rem; padding: 0.5rem 0.8rem; border-radius: 6px; margin-bottom: 0.8rem; }
    .kanban-col-header.a-faire { background: #fff3cd; color: #856404; }
    .kanban-col-header.en-cours { background: #cce5ff; color: #004085; }
    .kanban-col-header.termine { background: #d4edda; color: #155724; }
    .tache-card { margin-bottom: 0.8rem; }
    .tache-inner { background: white; border-radius: 8px; padding: 1rem; box-shadow: 0 1px 6px rgba(0,0,0,0.08); }
    .tache-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.5rem; margin-bottom: 0.5rem; }
    .tache-titre { font-weight: 600; font-size: 0.9rem; color: #2c3e50; }
    .tache-desc { color: #777; font-size: 0.8rem; margin-bottom: 0.5rem; }
    .tache-echeance { font-size: 0.78rem; color: #e67e22; margin-bottom: 0.5rem; }
    .priorite-badge { font-size: 0.7rem; padding: 2px 8px; border-radius: 10px; font-weight: 600; white-space: nowrap; }
    .priorite-basse { background: #e8f5e9; color: #388e3c; }
    .priorite-normale { background: #e3f2fd; color: #1565c0; }
    .priorite-haute { background: #fce4ec; color: #c62828; }
    .statut-select { width: 100%; padding: 0.3rem; border: 1px solid #ddd; border-radius: 4px; font-size: 0.8rem; margin-bottom: 0.5rem; }
    .tache-actions { display: flex; gap: 0.4rem; justify-content: flex-end; }
    .btn-sm { padding: 0.2rem 0.6rem; border-radius: 4px; border: none; cursor: pointer; font-size: 0.8rem; text-decoration: none; transition: opacity 0.2s; }
    .btn-sm:hover { opacity: 0.8; }
    .btn-sm.btn-warning { background: #ffc107; color: #333; }
    .btn-sm.btn-danger { background: #e74c3c; color: white; }
    .col-empty { text-align: center; color: #bbb; font-size: 0.85rem; padding: 1rem; }
    .btn { padding: 0.4rem 0.9rem; border-radius: 6px; border: none; cursor: pointer; font-size: 0.85rem; text-decoration: none; display: inline-flex; align-items: center; gap: 0.3rem; transition: opacity 0.2s; }
    .btn:hover { opacity: 0.85; }
    .btn-primary { background: #3498db; color: white; }
    .btn-warning { background: #ffc107; color: #333; }
    .error-state { text-align: center; padding: 3rem; color: #888; }
  `],
})
export class ProjetDetailComponent implements OnInit {
  projet: Projet | null = null;
  taches: Tache[] = [];
  loading = false;
  statutFiltreTache = '';

  constructor(
    private route: ActivatedRoute,         // Pour lire l'id dans l'URL
    private projetService: ProjetService,
    private tacheService: TacheService
  ) {}

  ngOnInit(): void {
    // Récupérer l'id depuis l'URL (/projets/:id)
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.chargerProjet(id);
      this.chargerTaches(id);
    }
  }

  chargerProjet(id: string): void {
    this.loading = true;
    this.projetService.getProjetById(id).subscribe({
      next: (rep) => { this.projet = rep.data; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  chargerTaches(id: string): void {
    this.tacheService.getTachesByProjet(id, this.statutFiltreTache || undefined).subscribe({
      next: (rep) => { this.taches = rep.data; },
      error: (err) => console.error('Erreur tâches:', err),
    });
  }

  filtrerTaches(): void {
    if (this.projet?._id) this.chargerTaches(this.projet._id);
  }

  // Retourner les tâches filtrées par statut pour la vue Kanban
  getTachesByStatut(statut: string): Tache[] {
    if (this.statutFiltreTache && this.statutFiltreTache !== statut) return [];
    return this.taches.filter((t) => t.statut === statut);
  }

  getStatutClass(statut: string): string {
    const classes: Record<string, string> = {
      'en attente': 'statut-en-attente',
      'en cours':   'statut-en-cours',
      'terminé':    'statut-termine',
    };
    return classes[statut] || '';
  }

  // Changer le statut d'une tâche directement depuis la carte
  changerStatut(tache: Tache, nouveauStatut: string): void {
    this.tacheService.updateTache(tache._id!, { statut: nouveauStatut as any }).subscribe({
      next: () => {
        tache.statut = nouveauStatut as any;
        // Recharger le projet pour mettre à jour la progression
        if (this.projet?._id) this.chargerProjet(this.projet._id);
      },
      error: () => Swal.fire('Erreur', 'Impossible de mettre à jour le statut', 'error'),
    });
  }

  supprimerTache(tache: Tache): void {
    Swal.fire({
      title: 'Supprimer la tâche ?',
      text: `"${tache.titre}" sera supprimée définitivement.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.tacheService.deleteTache(tache._id!).subscribe({
          next: () => {
            this.taches = this.taches.filter((t) => t._id !== tache._id);
            if (this.projet?._id) this.chargerProjet(this.projet._id);
            Swal.fire('Supprimée !', 'La tâche a été supprimée.', 'success');
          },
          error: () => Swal.fire('Erreur', 'Impossible de supprimer la tâche', 'error'),
        });
      }
    });
  }
}
