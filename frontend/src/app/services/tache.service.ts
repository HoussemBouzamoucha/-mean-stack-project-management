// ============================================================
// services/tache.service.ts — Service Angular pour les Tâches
// ============================================================
// Gère toutes les communications HTTP avec l'API /api/taches.
// ============================================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Tache } from '../models/tache.model';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
  // Champs spécifiques à la réponse tâches par projet
  projet?: any;
  progression?: number;
  totalTaches?: number;
  tachesTerminees?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TacheService {
  private readonly apiUrl     = 'http://localhost:5000/api/taches';
  private readonly projetUrl  = 'http://localhost:5000/api/projets';

  constructor(private http: HttpClient) {}

  // ── Toutes les tâches (avec filtres optionnels) ─────────────
  /**
   * @param statut   Filtre par statut
   * @param priorite Filtre par priorité
   * @param projetId Filtre par projet
   * @param search   Recherche par titre
   */
  getTaches(
    statut?: string,
    priorite?: string,
    projetId?: string,
    search?: string
  ): Observable<ApiResponse<Tache[]>> {
    let params = new HttpParams();
    if (statut)   params = params.set('statut', statut);
    if (priorite) params = params.set('priorite', priorite);
    if (projetId) params = params.set('projet', projetId);
    if (search)   params = params.set('search', search);

    return this.http.get<ApiResponse<Tache[]>>(this.apiUrl, { params });
  }

  // ── Tâches d'un projet spécifique ──────────────────────────
  getTachesByProjet(
    projetId: string,
    statut?: string
  ): Observable<ApiResponse<Tache[]>> {
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);

    return this.http.get<ApiResponse<Tache[]>>(
      `${this.projetUrl}/${projetId}/taches`,
      { params }
    );
  }

  // ── Une tâche par id ────────────────────────────────────────
  getTacheById(id: string): Observable<ApiResponse<Tache>> {
    return this.http.get<ApiResponse<Tache>>(`${this.apiUrl}/${id}`);
  }

  // ── Créer une tâche ─────────────────────────────────────────
  createTache(tache: Tache): Observable<ApiResponse<Tache>> {
    return this.http.post<ApiResponse<Tache>>(this.apiUrl, tache);
  }

  // ── Modifier une tâche ──────────────────────────────────────
  updateTache(id: string, tache: Partial<Tache>): Observable<ApiResponse<Tache>> {
    return this.http.put<ApiResponse<Tache>>(`${this.apiUrl}/${id}`, tache);
  }

  // ── Supprimer une tâche ─────────────────────────────────────
  deleteTache(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}
