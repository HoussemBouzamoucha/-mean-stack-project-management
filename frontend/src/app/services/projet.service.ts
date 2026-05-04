// ============================================================
// services/projet.service.ts — Service Angular pour les Projets
// ============================================================
// Ce service est le seul point de communication entre le
// frontend Angular et l'API backend pour la ressource "projet".
// Il utilise HttpClient pour faire des requêtes HTTP.
//
// Injectable({ providedIn: 'root' }) → service singleton disponible
// dans toute l'application sans avoir à le déclarer dans un module.
// ============================================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Projet } from '../models/projet.model';

// Interface pour la réponse standard de l'API
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}

@Injectable({
  providedIn: 'root', // Service disponible globalement
})
export class ProjetService {
  // URL de base de l'API backend — définie ici pour pouvoir la changer facilement
  private readonly apiUrl = 'http://localhost:5000/api/projets';

  // HttpClient est injecté automatiquement par Angular (Dependency Injection)
  constructor(private http: HttpClient) {}

  // ── Récupérer tous les projets ─────────────────────────────
  /**
   * Récupère la liste des projets avec filtres optionnels.
   * @param statut  Filtre par statut ('en attente', 'en cours', 'terminé')
   * @param search  Recherche par nom (insensible à la casse)
   */
  
  getProjets(statut?: string, search?: string): Observable<ApiResponse<Projet[]>> {
    // Construire les paramètres de requête dynamiquement
    let params = new HttpParams();
    if (statut) params = params.set('statut', statut);
    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<Projet[]>>(this.apiUrl, { params });
  }

  // ── Récupérer un projet par son id ─────────────────────────
  getProjetById(id: string): Observable<ApiResponse<Projet>> {
    return this.http.get<ApiResponse<Projet>>(`${this.apiUrl}/${id}`);
  }

  // ── Créer un nouveau projet ────────────────────────────────
  createProjet(projet: Projet): Observable<ApiResponse<Projet>> {
    return this.http.post<ApiResponse<Projet>>(this.apiUrl, projet);
  }

  // ── Modifier un projet existant ────────────────────────────
  updateProjet(id: string, projet: Partial<Projet>): Observable<ApiResponse<Projet>> {
    return this.http.put<ApiResponse<Projet>>(`${this.apiUrl}/${id}`, projet);
  }

  // ── Supprimer un projet ────────────────────────────────────
  deleteProjet(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }
}
