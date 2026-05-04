// ============================================================
// pages/projets/projet-list/projet-list.component.ts
// Page : Liste de tous les projets avec recherche et filtre
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { ProjetService } from '../../../services/projet.service';
import { Projet } from '../../../models/projet.model';
import { ProgressBarComponent } from '../../../components/progress-bar/progress-bar.component';

@Component({
  selector: 'app-projet-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProgressBarComponent],
  template: `
    <div class="page-container">

      <!-- En-tête de page -->
      <div class="page-header">
        <h1>🗂️ Mes Projets</h1>
        <a routerLink="/projets/nouveau" class="btn btn-primary">
          + Nouveau Projet
        </a>
      </div>

      <!-- Barre de recherche et filtre -->
      <div class="filters-bar">
        <input
          type="text"
          class="search-input"
          placeholder="🔍 Rechercher un projet..."
          [(ngModel)]="searchTerm"
          (input)="onSearch()"
        />
        <select class="filter-select" [(ngModel)]="statutFiltre" (change)="onFilter()">
          <option value="">Tous les statuts</option>
          <option value="en attente">En attente</option>
          <option value="en cours">En cours</option>
          <option value="terminé">Terminé</option>
        </select>
      </div>

      <!-- Indicateur de chargement -->
      <div class="loading" *ngIf="loading">
        <div class="spinner"></div>
        <p>Chargement des projets...</p>
      </div>

      <!-- Message si aucun résultat -->
      <div class="empty-state" *ngIf="!loading && projets.length === 0">
        <p>🗂️ Aucun projet trouvé.</p>
        <a routerLink="/projets/nouveau" class="btn btn-primary">Créer le premier projet</a>
      </div>

      <!-- Grille des cartes projets -->
      <div class="projets-grid" *ngIf="!loading && projets.length > 0">
        <div class="projet-card" *ngFor="let projet of projets">

          <!-- Badge statut -->
          <span class="statut-badge" [ngClass]="getStatutClass(projet.statut)">
            {{ projet.statut }}
          </span>

          <h2 class="projet-nom">{{ projet.nom }}</h2>
          <p class="projet-description">{{ projet.description }}</p>

          <!-- Dates -->
          <div class="projet-dates" *ngIf="projet.dateDebut || projet.dateFin">
            <span *ngIf="projet.dateDebut">📅 Début : {{ projet.dateDebut | date:'dd/MM/yyyy' }}</span>
            <span *ngIf="projet.dateFin">🏁 Fin : {{ projet.dateFin | date:'dd/MM/yyyy' }}</span>
          </div>

          <!-- Barre de progression (bonus) -->
          <app-progress-bar
            [value]="projet.progression || 0"
            [done]="projet.tachesTerminees || 0"
            [total]="projet.totalTaches || 0"
          ></app-progress-bar>

          <!-- Actions -->
          <div class="card-actions">
            <a [routerLink]="['/projets', projet._id]" class="btn btn-info">👁️ Détail</a>
            <a [routerLink]="['/projets', projet._id, 'modifier']" class="btn btn-warning">✏️ Modifier</a>
            <button class="btn btn-danger" (click)="confirmerSuppression(projet)">🗑️ Supprimer</button>
          </div>

        </div>
      </div>

      <!-- Compteur -->
      <div class="count-info" *ngIf="!loading && projets.length > 0">
        {{ projets.length }} projet(s) affiché(s)
      </div>

    </div>
  `,
  styles: [`
    .page-container { max-width: 1200px; margin: 2rem auto; padding: 0 1.5rem; }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .page-header h1 { font-size: 1.8rem; color: #2c3e50; }
    .filters-bar {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .search-input, .filter-select {
      padding: 0.6rem 1rem;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s;
    }
    .search-input { flex: 1; min-width: 200px; }
    .search-input:focus, .filter-select:focus { border-color: #3498db; }
    .loading { text-align: center; padding: 3rem; color: #888; }
    .spinner {
      width: 40px; height: 40px;
      border: 4px solid #eee;
      border-top-color: #3498db;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-state { text-align: center; padding: 3rem; color: #888; }
    .projets-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
    }
    .projet-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      border: 1px solid #f0f0f0;
      transition: transform 0.2s, box-shadow 0.2s;
      position: relative;
    }
    .projet-card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.12); }
    .statut-badge {
      position: absolute;
      top: 1rem; right: 1rem;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .statut-en-attente { background: #fff3cd; color: #856404; }
    .statut-en-cours   { background: #cce5ff; color: #004085; }
    .statut-termine    { background: #d4edda; color: #155724; }
    .projet-nom { font-size: 1.1rem; margin: 0.5rem 0; color: #2c3e50; padding-right: 5rem; }
    .projet-description { color: #666; font-size: 0.9rem; margin-bottom: 0.8rem; }
    .projet-dates { display: flex; gap: 1rem; font-size: 0.8rem; color: #888; margin-bottom: 0.8rem; flex-wrap: wrap; }
    .card-actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
    .btn {
      padding: 0.4rem 0.9rem;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      font-size: 0.85rem;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      transition: opacity 0.2s;
    }
    .btn:hover { opacity: 0.85; }
    .btn-primary  { background: #3498db; color: white; }
    .btn-info     { background: #17a2b8; color: white; }
    .btn-warning  { background: #ffc107; color: #333; }
    .btn-danger   { background: #e74c3c; color: white; }
    .count-info { margin-top: 1rem; color: #888; font-size: 0.85rem; text-align: right; }
  `],
})
export class ProjetListComponent implements OnInit {
  projets: Projet[] = [];    // Liste des projets affichés
  loading = false;           // Indicateur de chargement
  searchTerm = '';           // Terme de recherche saisi
  statutFiltre = '';         // Filtre de statut sélectionné

  constructor(private projetService: ProjetService) {}

  // ngOnInit est appelé automatiquement par Angular au chargement du composant
  ngOnInit(): void {
    this.chargerProjets();
  }

  // Charger les projets depuis l'API avec les filtres actuels
  chargerProjets(): void {
    this.loading = true;
    this.projetService.getProjets(
      this.statutFiltre || undefined,
      this.searchTerm || undefined
    ).subscribe({
      next: (reponse) => {
        this.projets = reponse.data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement projets:', err);
        this.loading = false;
        Swal.fire('Erreur', 'Impossible de charger les projets', 'error');
      },
    });
  }

  // Déclenché à chaque frappe dans la recherche
  onSearch(): void {
    this.chargerProjets();
  }

  // Déclenché au changement du filtre de statut
  onFilter(): void {
    this.chargerProjets();
  }

  // Retourne la classe CSS correspondant au statut du projet
  getStatutClass(statut: string): string {
    const classes: Record<string, string> = {
      'en attente': 'statut-en-attente',
      'en cours':   'statut-en-cours',
      'terminé':    'statut-termine',
    };
    return classes[statut] || '';
  }

  // Afficher une boîte de confirmation SweetAlert2 avant suppression
  confirmerSuppression(projet: Projet): void {
    Swal.fire({
      title: 'Confirmer la suppression',
      html: `Voulez-vous supprimer le projet <strong>"${projet.nom}"</strong> ?<br>
             <small style="color:#e74c3c">Toutes ses tâches seront également supprimées.</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e74c3c',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.supprimerProjet(projet._id!);
      }
    });
  }

  // Supprimer le projet et rafraîchir la liste
  supprimerProjet(id: string): void {
    this.projetService.deleteProjet(id).subscribe({
      next: () => {
        // Supprimer localement sans recharger depuis l'API (UX plus rapide)
        this.projets = this.projets.filter((p) => p._id !== id);
        Swal.fire('Supprimé !', 'Le projet a été supprimé.', 'success');
      },
      error: (err) => {
        console.error('Erreur suppression:', err);
        Swal.fire('Erreur', 'Impossible de supprimer le projet', 'error');
      },
    });
  }
}
