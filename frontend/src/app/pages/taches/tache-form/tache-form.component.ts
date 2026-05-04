// ============================================================
// pages/taches/tache-form/tache-form.component.ts
// Page : Formulaire de création ET modification d'une tâche
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { TacheService } from '../../../services/tache.service';
import { ProjetService } from '../../../services/projet.service';
import { Tache } from '../../../models/tache.model';
import { Projet } from '../../../models/projet.model';

@Component({
  selector: 'app-tache-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-container">
      <a routerLink="/taches" class="btn-back">← Retour aux tâches</a>

      <div class="form-card">
        <h1>{{ modeEdition ? '✏️ Modifier la tâche' : '➕ Nouvelle tâche' }}</h1>

        <form [formGroup]="tacheForm" (ngSubmit)="soumettre()">

          <!-- Titre -->
          <div class="form-group">
            <label for="titre">Titre de la tâche <span class="required">*</span></label>
            <input
              id="titre"
              type="text"
              formControlName="titre"
              placeholder="Ex : Créer la maquette, Rédiger les tests..."
              [class.invalid]="isInvalid('titre')"
            />
            <span class="error-msg" *ngIf="isInvalid('titre')">
              Le titre est obligatoire (max 150 caractères)
            </span>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label for="description">Description</label>
            <textarea
              id="description"
              formControlName="description"
              rows="3"
              placeholder="Détails supplémentaires sur cette tâche..."
            ></textarea>
          </div>

          <!-- Projet associé -->
          <div class="form-group">
            <label for="projet">Projet <span class="required">*</span></label>
            <select
              id="projet"
              formControlName="projet"
              [class.invalid]="isInvalid('projet')"
            >
              <option value="">-- Sélectionner un projet --</option>
              <option *ngFor="let p of projets" [value]="p._id">{{ p.nom }}</option>
            </select>
            <span class="error-msg" *ngIf="isInvalid('projet')">
              Vous devez associer cette tâche à un projet
            </span>
          </div>

          <!-- Statut et Priorité sur 2 colonnes -->
          <div class="form-row">
            <div class="form-group">
              <label for="statut">Statut</label>
              <select id="statut" formControlName="statut">
                <option value="à faire">À faire</option>
                <option value="en cours">En cours</option>
                <option value="terminé">Terminé</option>
              </select>
            </div>
            <div class="form-group">
              <label for="priorite">Priorité</label>
              <select id="priorite" formControlName="priorite">
                <option value="basse">Basse</option>
                <option value="normale">Normale</option>
                <option value="haute">Haute</option>
              </select>
            </div>
          </div>

          <!-- Date d'échéance -->
          <div class="form-group">
            <label for="dateEcheance">⏰ Date d'échéance</label>
            <input id="dateEcheance" type="date" formControlName="dateEcheance" />
          </div>

          <!-- Boutons -->
          <div class="form-actions">
            <a routerLink="/taches" class="btn btn-secondary">Annuler</a>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="tacheForm.invalid || submitting"
            >
              {{ submitting ? 'Enregistrement...' : (modeEdition ? 'Mettre à jour' : 'Créer la tâche') }}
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
    .form-group input.invalid, .form-group select.invalid { border-color: #e74c3c; }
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
export class TacheFormComponent implements OnInit {
  tacheForm!: FormGroup;
  modeEdition = false;
  tacheId: string | null = null;
  projets: Projet[] = [];
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private tacheService: TacheService,
    private projetService: ProjetService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.tacheId = this.route.snapshot.paramMap.get('id');
    this.modeEdition = !!this.tacheId;

    // Initialiser le formulaire réactif avec validators
    this.tacheForm = this.fb.group({
      titre:        ['', [Validators.required, Validators.maxLength(150)]],
      description:  [''],
      statut:       ['à faire'],
      priorite:     ['normale'],
      dateEcheance: [null],
      projet:       ['', Validators.required],
    });

    // Charger la liste des projets pour le select
    this.projetService.getProjets().subscribe({
      next: (rep) => {
        this.projets = rep.data;
        // Pré-sélectionner le projet si passé en query param (?projetId=...)
        const projetId = this.route.snapshot.queryParamMap.get('projetId');
        if (projetId) this.tacheForm.patchValue({ projet: projetId });
      },
    });

    // En mode édition, charger les données de la tâche
    if (this.modeEdition && this.tacheId) {
      this.chargerTache(this.tacheId);
    }
  }

  chargerTache(id: string): void {
    this.tacheService.getTacheById(id).subscribe({
      next: (rep) => {
        const t = rep.data;
        this.tacheForm.patchValue({
          titre:        t.titre,
          description:  t.description,
          statut:       t.statut,
          priorite:     t.priorite,
          dateEcheance: t.dateEcheance ? t.dateEcheance.substring(0, 10) : null,
          // Si projet est peuplé (objet), prendre son _id, sinon c'est déjà un string
          projet: typeof t.projet === 'object' ? (t.projet as Projet)._id : t.projet,
        });
      },
      error: () => {
        Swal.fire('Erreur', 'Tâche introuvable', 'error');
        this.router.navigate(['/taches']);
      },
    });
  }

  isInvalid(champ: string): boolean {
    const ctrl = this.tacheForm.get(champ);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  soumettre(): void {
    this.tacheForm.markAllAsTouched();
    if (this.tacheForm.invalid) return;

    this.submitting = true;
    const donnees: Tache = this.tacheForm.value;

    if (this.modeEdition && this.tacheId) {
      this.tacheService.updateTache(this.tacheId, donnees).subscribe({
        next: () => {
          Swal.fire('Mis à jour !', 'La tâche a été modifiée.', 'success');
          this.router.navigate(['/taches']);
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Erreur', err.error?.message || 'Erreur lors de la mise à jour', 'error');
        },
      });
    } else {
      this.tacheService.createTache(donnees).subscribe({
        next: (rep) => {
          const projetId = typeof rep.data.projet === 'object'
            ? (rep.data.projet as Projet)._id
            : rep.data.projet;
          Swal.fire('Créée !', 'La tâche a été créée.', 'success');
          this.router.navigate(['/projets', projetId]);
        },
        error: (err) => {
          this.submitting = false;
          Swal.fire('Erreur', err.error?.message || 'Erreur lors de la création', 'error');
        },
      });
    }
  }
}
