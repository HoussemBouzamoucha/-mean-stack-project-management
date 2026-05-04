// ============================================================
// app.component.ts — Composant racine de l'application
// ============================================================
// Ce composant est le point d'entrée du frontend Angular.
// Il contient la navbar (persistante) et le <router-outlet>
// qui affiche le contenu de la route active.
// ============================================================

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  // Le template inline évite un fichier HTML séparé pour ce composant simple
  template: `
    <!-- Navbar persistante sur toutes les pages -->
    <app-navbar></app-navbar>

    <!-- Zone de contenu : affiche le composant de la route active -->
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    main {
      min-height: calc(100vh - 60px);
      background: #f5f7fa;
    }
  `],
})
export class AppComponent {
  title = 'Gestion de Projets et Tâches';
}
