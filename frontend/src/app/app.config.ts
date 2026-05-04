// ============================================================
// app.config.ts — Configuration globale de l'application Angular
// ============================================================
// provideHttpClient() active HttpClient dans toute l'application
// provideRouter()     configure le routage avec les routes définies
// ============================================================

import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),      // Routage Angular
    provideHttpClient(),         // HttpClient disponible globalement (pour les services)
  ],
};
