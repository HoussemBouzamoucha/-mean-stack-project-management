// ============================================================
// pages/projets/projet-form/projet-form.component.ts
// Page : Formulaire d'ajout ET de modification d'un projet
// ============================================================
// Ce composant est réutilisé pour la création et l'édition.
// Il détecte le mode (création vs modification) en vérifiant
// si un "id" est présent dans l'URL.
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { ProjetService } from '../../../services/projet.service';
import { Projet } from '../../../models/projet.model';

@Component({
  selector: 'app-projet-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-container">
      <a routerLink="/projets" class="btn-back">← Retour aux projets</a>

      <div class="form-card">
        <h1>{{ modeEdition ? '✏️ Modifier le projet' : '➕ Nouveau projet' }}</h1>

        <form [formGroup]="projetForm" (ngSubmit)="soumettre()">

          <!-- Nom -->
          <div class="form-group">
            <label for="nom">Nom du projet <span class="required">*</span></label>
            <input
              id="nom"
              type="text"
              formControlName="nom"
              placeholder="Ex : Site e-commerce, Application mobile..."
              [class.invalid]="isInvalid('nom')"
            />
            <span class="error-msg" *ngIf="isInvalid('nom')">
              Le nom est obligatoire (max 100 caractères)
            </span>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label for="description">Description <span class="required">*</span></label>
            <textarea
              id="description"
              formControlName="description"
              rows="4"
              placeholder="Décrivez l'objectif et le périmètre du projet..."
              [class.invalid]="isInvalid('description')"
            ></textarea>
            <span class="error-msg" *ngIf="isInvalid('description')">
              La description est obligatoire (max 500 caractères)
            </span>
          </div>

          <!-- Statut -->
          <div class="form-group">
            <label for="statut">Statut</label>
            <select id="statut" formControlName="statut">
              <option value="en attente">En attente</option>
              <option value="en cours">En cours</option>
              <option value="terminé">Terminé</option>
            </select>
          </div>

          <!-- Dates sur 2 colonnes -->
          <div class="form-row">
            <div class="form-group">
              <label for="dateDebut">📅 Date de début</label>
              <input id="dateDebut" type="date" formControlName="dateDebut" />
            </div>
            <div class="form-group">
              <label for="dateFin">🏁 Date de fin prévue</label>
              <input id="dateFin" type="date" formControlName="dateFin" />
            </div>
          </div>

          <!-- Boutons -->
          <div class="form-actions">
            <a routerLink="/projets" class="btn btn-secondary">Annuler</a>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="projetForm.invalid || submitting"
            >
              {{ submitting ? 'Enregistrement...' : (modeEdition ? 'Mettre à jour' : 'Créer le projet') }}
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-container { max-width: 700px; margin: 2rem auto; padding: 0 1.5rem; }
    .btn-back { color: #3498db; text-decoration: none; font-size: 0.9rem; display: inline-block; margin-bottom: 1.5rem; }
    .form-card { background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    h1 { font-size: 1.5rem; color: #2c3e50; margin-bottom: 1.5rem; }
    .form-group { margin-bottom: 1.2rem; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 0.4rem; color: #444; font-size: 0.9rem; }
    .required { color: #e74c3c; }
    .form-group input, .form-group textarea, .form-group select {
      width: 100%; padding: 0.7rem; border: 1px solid #ddd; border-radius: 8px;
      font-size: 0.9rem; outline: none; transition: border-color 0.2s; box-sizing: border-box;
    }
    .form-group input:focus, .form-group textarea:focus, .form-group select:focus { border-color: #3498db; }
    .form-group input.invalid, .form-group textarea.invalid { border-color: #e74c3c; }
    .error-msg { color: #e74c3c; font-size: 0.8rem; margin-top: 0.3rem; display: block; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media(max-width: 500px) { .form-row { grid-template-columns: 1fr; } }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem; }
    .btn { padding: 0.6rem 1.5rem; border-radius: 8px; border: none; cursor: pointer; font-size: 0.9rem; text-decoration: none; transition: opacity 0.2s; }
    .btn:hover:not(:disabled) { opacity: 0.85; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary { background: #3498db; color: white; }
    .btn-secondary { background: #eee; color: #444; }
  `],
})
export class ProjetFormComponent implements OnInit {
  projetForm!: FormGroup;    // Formulaire réactif Angular
  modeEdition = false;       // true si on modifie un projet existant
  projetId: string | null = null;
  submitting = false;        // Désactive le bouton pendant l'envoi

  constructor(
    private fb: FormBuilder,           // Crée le formulaire réactif
    private projetService: ProjetService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérifier si un id est présent dans l'URL (mode édition)
    this.projetId = this.route.snapshot.paramMap.get('id');
    this.modeEdition = !!this.projetId;

    // Initialiser le formulaire avec les validators
    this.projetForm = this.fb.group({
      nom:         ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      statut:      ['en attente'],
      dateDebut:   [null],
      dateFin:     [null],
    });

    // En mode édition, charger les données existantes du projet
    if (this.modeEdition && this.projetId) {
      this.chargerProjet(this.projetId);
    }
  }

  chargerProjet(id: string): void {
    this.projetService.getProjetById(id).subscribe({
      next: (rep) => {
        const p = rep.data;
        // Pré-remplir le formulaire avec les valeurs existantes
        this.projetForm.patchValue({
          nom:         p.nom,
          description: p.description,
          statut:      p.statut,
          // Convertir les dates ISO en format YYYY-MM-DD pour l'input type="date"
          dateDebut:   p.dateDebut ? p.dateDebut.substring(0, 10) : null,
          dateFin:     p.dateFin   ? p.dateFin.substring(0, 10)   : null,
        });
      },
      error: () => {
        Swal.fire('Erreur', 'Projet introuvable', 'error');
        this.router.navigate(['/projets']);
      },
    });
  }

  // Vérifie si un champ est invalide ET a été touché (pour afficher l'erreur)
  isInvalid(champ: string): boolean {
    const ctrl = this.projetForm.get(champ);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  soumettre(): void {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    this.projetForm.markAllAsTouched();
    if (this.projetForm.invalid) return;

    this.submitting = true;
    const donnees: Projet = this.projetForm.value;

    if (this.modeEdition && this.projetId) {
      // Mode édition : appel PUT
      this.projetService.updateProjet(this.projetId, donnees).subscribe({
        next: () => {
          Swal.fire('Mis à jour !', 'Le projet a été modifié avec succès.', 'success');
          this.router.navigate(['/projets', this.projetId]);
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Erreur', err.error?.message || 'Erreur lors de la mise à jour', 'error');
        },
      });
    } else {
      // Mode création : appel POST
      this.projetService.createProjet(donnees).subscribe({
        next: (rep) => {
          Swal.fire('Créé !', 'Le projet a été créé avec succès.', 'success');
          this.router.navigate(['/projets', rep.data._id]);
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Erreur', err.error?.message || 'Erreur lors de la création', 'error');
        },
      });
    }
  }
}
