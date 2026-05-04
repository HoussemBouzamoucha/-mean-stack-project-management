// ============================================================
// components/progress-bar/progress-bar.component.ts
// Barre de progression réutilisable (bonus : avancement projet)
// ============================================================

import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-wrapper">
      <div class="progress-info">
        <span class="progress-label">{{ label }}</span>
        <span class="progress-value">{{ value }}%</span>
      </div>
      <!-- La largeur de la barre est liée dynamiquement à la valeur -->
      <div class="progress-track">
        <div
          class="progress-fill"
          [style.width.%]="value"
          [class.done]="value === 100"
          [class.in-progress]="value > 0 && value < 100"
          [class.empty]="value === 0"
        ></div>
      </div>
      <div class="progress-detail" *ngIf="showDetail">
        {{ done }} / {{ total }} tâches terminées
      </div>
    </div>
  `,
  styles: [`
    .progress-wrapper { margin: 0.5rem 0; }
    .progress-info {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: #555;
      margin-bottom: 4px;
    }
    .progress-value { font-weight: 700; }
    .progress-track {
      height: 10px;
      background: #e0e0e0;
      border-radius: 10px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      border-radius: 10px;
      transition: width 0.5s ease;
    }
    .progress-fill.empty       { background: #e0e0e0; }
    .progress-fill.in-progress { background: linear-gradient(90deg, #3498db, #2980b9); }
    .progress-fill.done        { background: linear-gradient(90deg, #27ae60, #2ecc71); }
    .progress-detail {
      font-size: 0.8rem;
      color: #888;
      margin-top: 4px;
      text-align: right;
    }
  `],
})
export class ProgressBarComponent {
  // Input() permet de passer des données depuis le composant parent
  @Input() value: number = 0;    // Pourcentage (0–100)
  @Input() label: string = 'Progression';
  @Input() done: number = 0;     // Tâches terminées
  @Input() total: number = 0;    // Total tâches
  @Input() showDetail: boolean = true;
}
