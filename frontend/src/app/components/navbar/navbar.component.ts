// ============================================================
// components/navbar/navbar.component.ts — Barre de navigation
// ============================================================
// Composant standalone réutilisable affiché sur toutes les pages.
// Utilise RouterLink pour la navigation sans rechargement de page.
// ============================================================

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',       // Balise HTML utilisée dans les templates
  standalone: true,              // Composant autonome (pas besoin de NgModule)
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <!-- Barre de navigation principale -->
    <nav class="navbar">
      <div class="navbar-brand">
        <span class="brand-icon">📋</span>
        <span class="brand-text">GestionProjets</span>
      </div>
      <ul class="navbar-links">
        <!-- routerLinkActive ajoute la classe CSS "active" sur le lien courant -->
        <li>
          <a routerLink="/projets" routerLinkActive="active">
            🗂️ Projets
          </a>
        </li>
        <li>
          <a routerLink="/taches" routerLinkActive="active">
            ✅ Tâches
          </a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: linear-gradient(135deg, #2c3e50, #3498db);
      padding: 0 2rem;
      height: 60px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: white;
      font-size: 1.3rem;
      font-weight: 700;
      text-decoration: none;
    }
    .brand-icon { font-size: 1.5rem; }
    .navbar-links {
      list-style: none;
      display: flex;
      gap: 1.5rem;
      margin: 0;
      padding: 0;
    }
    .navbar-links a {
      color: rgba(255,255,255,0.85);
      text-decoration: none;
      font-size: 0.95rem;
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .navbar-links a:hover,
    .navbar-links a.active {
      background: rgba(255,255,255,0.2);
      color: white;
    }
  `],
})
export class NavbarComponent {}
