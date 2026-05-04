// ============================================================
// pages/taches/tache-list/tache-list.component.ts
// Page : Liste globale de toutes les tâches avec filtres
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { TacheService } from '../../../services/tache.service';
import { ProjetService } from '../../../services/projet.service';
import { Tache } from '../../../models/tache.model';
import { Projet } from '../../../models/projet.model';

@Component({
  selector: 'app-tache-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-container">

      <!-- En-tête -->
      <div class="page-header">
        <h1>✅ Toutes les Tâches</h1>
        <a routerLink="/taches/nouvelle" class="btn btn-primary">+ Nouvelle Tâche</a>
      </div>

      <!-- Filtres -->
      <div class="filters-bar">
        <input
          type="text"
          class="search-input"
          placeholder="🔍 Rechercher une tâche..."
          [(ngModel)]="searchTerm"
          (input)="chargerTaches()"
        />
        <select class="filter-select" [(ngModel)]="statutFiltre" (change)="chargerTaches()">
          <option value="">Tous les statuts</option>
          <option value="à faire">À faire</option>
          <option value="en cours">En cours</option>
          <option value="terminé">Terminé</option>
        </select>
        <select class="filter-select" [(ngModel)]="prioriteFiltre" (change)="chargerTaches()">
          <option value="">Toutes priorités</option>
          <option value="haute">Haute</option>
          <option value="normale">Normale</option>
          <option value="basse">Basse</option>
        </select>
        <select class="filter-select" [(ngModel)]="projetFiltre" (change)="chargerTaches()">
          <option value="">Tous les projets</option>
          <option *ngFor="let p of projets" [value]="p._id">{{ p.nom }}</option>
        </select>
      </div>

      <!-- Chargement -->
      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <!-- Aucune tâche -->
      <div class="empty-state" *ngIf="!loading && taches.length === 0">
        <p>✅ Aucune tâche trouvée.</p>
        <a routerLink="/taches/nouvelle" class="btn btn-primary">Créer une tâche</a>
      </div>

      <!-- Tableau des tâches -->
      <div class="table-wrapper" *ngIf="!loading && taches.length > 0">
        <table class="taches-table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Projet</th>
              <th>Statut</th>
              <th>Priorité</th>
              <th>Échéance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let tache of taches">
              <td class="titre-cell">{{ tache.titre }}</td>
              <td>
                <span class="projet-tag" *ngIf="getProjetNom(tache)">
                  {{ getProjetNom(tache) }}
                </span>
              </td>
              <td>
                <span class="badge" [ngClass]="getStatutClass(tache.statut)">
                  {{ tache.statut }}
                </span>
              </td>
              <td>
                <span class="badge priorite" [ngClass]="'priorite-' + tache.priorite">
                  {{ tache.priorite }}
                </span>
              </td>
              <td class="echeance-cell">
                <span [class.overdue]="isOverdue(tache)" *ngIf="tache.dateEcheance">
                  {{ tache.dateEcheance | date:'dd/MM/yyyy' }}
                </span>
                <span *ngIf="!tache.dateEcheance" class="no-date">—</span>
              </td>
              <td class="actions-cell">
                <a [routerLink]="['/taches', tache._id, 'modifier']" class="btn-sm btn-warning">✏️</a>
                <button class="btn-sm btn-danger" (click)="supprimerTache(tache)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="count-info" *ngIf="!loading && taches.length > 0">
        {{ taches.length }} tâche(s) affichée(s)
      </div>

    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 2rem auto; padding: 0 1.5rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .page-header h1 { font-size: 1.8rem; color: #2c3e50; }
    .filters-bar { display: flex; gap: 0.8rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .search-input { flex: 1; min-width: 180px; padding: 0.6rem 1rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; outline: none; }
    .search-input:focus { border-color: #3498db; }
    .filter-select { padding: 0.6rem 0.8rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.85rem; outline: none; }
    .loading { text-align: center; padding: 3rem; }
    .spinner { width: 40px; height: 40px; border: 4px solid #eee; border-top-color: #3498db; border-radius: 50%; animation: spin 0.8s linear infinite; margin: auto; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-state { text-align: center; padding: 3rem; color: #888; }
    .table-wrapper { overflow-x: auto; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
    .taches-table { width: 100%; border-collapse: collapse; }
    .taches-table th { background: #f8f9fa; padding: 0.8rem 1rem; text-align: left; font-size: 0.85rem; color: #666; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #eee; }
    .taches-table td { padding: 0.8rem 1rem; border-bottom: 1px solid #f0f0f0; vertical-align: middle; }
    .taches-table tr:hover { background: #fafafa; }
    .titre-cell { font-weight: 500; color: #2c3e50; max-width: 250px; }
    .projet-tag { background: #e8f4fd; color: #2980b9; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; }
    .badge { padding: 0.25rem 0.65rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; white-space: nowrap; }
    .statut-a-faire { background: #fff3cd; color: #856404; }
    .statut-en-cours { background: #cce5ff; color: #004085; }
    .statut-termine { background: #d4edda; color: #155724; }
    .priorite-basse { background: #e8f5e9; color: #388e3c; }
    .priorite-normale { background: #e3f2fd; color: #1565c0; }
    .priorite-haute { background: #fce4ec; color: #c62828; }
    .echeance-cell { font-size: 0.85rem; white-space: nowrap; }
    .overdue { color: #e74c3c; font-weight: 600; }
    .no-date { color: #bbb; }
    .actions-cell { display: flex; gap: 0.4rem; }
    .btn-sm { padding: 0.3rem 0.7rem; border-radius: 4px; border: none; cursor: pointer; font-size: 0.8rem; text-decoration: none; transition: opacity 0.2s; }
    .btn-sm:hover { opacity: 0.8; }
    .btn-sm.btn-warning { background: #ffc107; color: #333; }
    .btn-sm.btn-danger { background: #e74c3c; color: white; }
    .btn { padding: 0.4rem 0.9rem; border-radius: 6px; border: none; cursor: pointer; font-size: 0.85rem; text-decoration: none; transition: opacity 0.2s; }
    .btn:hover { opacity: 0.85; }
    .btn-primary { background: #3498db; color: white; }
    .count-info { margin-top: 1rem; color: #888; font-size: 0.85rem; text-align: right; }
  `],
})
export class TacheListComponent implements OnInit {
  taches: Tache[] = [];
  projets: Projet[] = [];
  loading = false;
  searchTerm = '';
  statutFiltre = '';
  prioriteFiltre = '';
  projetFiltre = '';

  constructor(
    private tacheService: TacheService,
    private projetService: ProjetService
  ) {}

  ngOnInit(): void {
    this.chargerProjets(); // Pour alimenter le select de filtre
    this.chargerTaches();
  }

  chargerProjets(): void {
    this.projetService.getProjets().subscribe({
      next: (rep) => { this.projets = rep.data; },
      error: (err) => console.error('Erreur projets:', err),
    });
  }

  chargerTaches(): void {
    this.loading = true;
    this.tacheService
      .getTaches(
        this.statutFiltre   || undefined,
        this.prioriteFiltre || undefined,
        this.projetFiltre   || undefined,
        this.searchTerm     || undefined
      )
      .subscribe({
        next: (rep) => { this.taches = rep.data; this.loading = false; },
        error: () => { this.loading = false; Swal.fire('Erreur', 'Impossible de charger les tâches', 'error'); },
      });
  }

  // Retourne le nom du projet associé à une tâche
  getProjetNom(tache: Tache): string {
    if (!tache.projet) return '';
    if (typeof tache.projet === 'object') return (tache.projet as Projet).nom;
    const p = this.projets.find((pr) => pr._id === tache.projet);
    return p ? p.nom : '';
  }

  getStatutClass(statut: string): string {
    const map: Record<string, string> = {
      'à faire': 'statut-a-faire',
      'en cours': 'statut-en-cours',
      'terminé': 'statut-termine',
    };
    return map[statut] || '';
  }

  // Vérifie si la tâche est en retard (échéance dépassée et pas terminée)
  isOverdue(tache: Tache): boolean {
    if (!tache.dateEcheance || tache.statut === 'terminé') return false;
    return new Date(tache.dateEcheance) < new Date();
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
            Swal.fire('Supprimée !', 'La tâche a été supprimée.', 'success');
          },
          error: () => Swal.fire('Erreur', 'Impossible de supprimer la tâche', 'error'),
        });
      }
    });
  }
}
