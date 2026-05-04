# Tests API — Documentation Postman / Thunder Client

## Configuration

- **URL de base** : `http://localhost:5000`
- **Headers requis** : `Content-Type: application/json`
- **Prérequis** : Backend démarré (`npm run dev` dans `/backend`)

---

## Tests sur la collection `projets`

### 1. Créer un projet (POST)

```
POST http://localhost:5000/api/projets
Content-Type: application/json

{
  "nom": "Site e-commerce",
  "description": "Développement du site de vente en ligne",
  "statut": "en cours",
  "dateDebut": "2026-01-01",
  "dateFin": "2026-06-30"
}
```

**Réponse attendue (201 Created) :**
```json
{
  "success": true,
  "message": "Projet créé avec succès",
  "data": {
    "_id": "...",
    "nom": "Site e-commerce",
    "statut": "en cours",
    ...
  }
}
```

---

### 2. Lire tous les projets (GET)

```
GET http://localhost:5000/api/projets
```

**Avec filtre par statut :**
```
GET http://localhost:5000/api/projets?statut=en cours
```

**Avec recherche par nom :**
```
GET http://localhost:5000/api/projets?search=ecommerce
```

**Réponse attendue (200 OK) :**
```json
{
  "success": true,
  "count": 3,
  "data": [
    { "_id": "...", "nom": "...", "progression": 60, "totalTaches": 5, ... }
  ]
}
```

---

### 3. Lire un projet par ID (GET)

```
GET http://localhost:5000/api/projets/<id>
```

**Réponse attendue (200 OK) :**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "nom": "Site e-commerce",
    "progression": 40,
    "totalTaches": 5,
    "tachesTerminees": 2
  }
}
```

**Cas d'erreur — ID invalide (400) :**
```
GET http://localhost:5000/api/projets/id-inexistant
```
```json
{ "success": false, "message": "Identifiant invalide : id-inexistant" }
```

**Cas d'erreur — ID inexistant (404) :**
```
GET http://localhost:5000/api/projets/664a000000000000000000ff
```
```json
{ "success": false, "message": "Projet introuvable avec l'id : ..." }
```

---

### 4. Modifier un projet (PUT)

```
PUT http://localhost:5000/api/projets/<id>
Content-Type: application/json

{
  "statut": "terminé",
  "nom": "Site e-commerce v2"
}
```

**Réponse attendue (200 OK) :**
```json
{
  "success": true,
  "message": "Projet mis à jour avec succès",
  "data": { ... }
}
```

---

### 5. Supprimer un projet (DELETE)

```
DELETE http://localhost:5000/api/projets/<id>
```

**Réponse attendue (200 OK) :**
```json
{
  "success": true,
  "message": "Projet et toutes ses tâches supprimés avec succès"
}
```

---

### 6. Tâches d'un projet (GET imbriqué)

```
GET http://localhost:5000/api/projets/<id>/taches
GET http://localhost:5000/api/projets/<id>/taches?statut=en cours
```

---

## Tests sur la collection `taches`

### 7. Créer une tâche (POST)

```
POST http://localhost:5000/api/taches
Content-Type: application/json

{
  "titre": "Concevoir la maquette",
  "description": "Wireframes Figma pour toutes les pages",
  "statut": "à faire",
  "priorite": "haute",
  "dateEcheance": "2026-02-15",
  "projet": "<ObjectId du projet>"
}
```

**Cas d'erreur — champ obligatoire manquant (400) :**
```json
{ "nom": "Site" }
// → { "success": false, "message": "Données invalides", "errors": ["Le titre de la tâche est obligatoire"] }
```

**Cas d'erreur — projet inexistant (404) :**
```json
{ "titre": "Ma tâche", "projet": "664a000000000000000000ff" }
// → { "success": false, "message": "Impossible de créer la tâche : projet introuvable..." }
```

---

### 8. Lire toutes les tâches (GET)

```
GET http://localhost:5000/api/taches
GET http://localhost:5000/api/taches?statut=à faire
GET http://localhost:5000/api/taches?priorite=haute
GET http://localhost:5000/api/taches?projet=<id>
GET http://localhost:5000/api/taches?search=maquette
```

---

### 9. Lire une tâche par ID (GET)

```
GET http://localhost:5000/api/taches/<id>
```

La réponse inclut les données du projet parent (via `populate()`).

---

### 10. Modifier une tâche (PUT)

```
PUT http://localhost:5000/api/taches/<id>
Content-Type: application/json

{
  "statut": "terminé"
}
```

---

### 11. Supprimer une tâche (DELETE)

```
DELETE http://localhost:5000/api/taches/<id>
```

---

## Résumé des codes HTTP utilisés

| Code | Signification | Cas d'usage |
|---|---|---|
| 200 | OK | GET, PUT, DELETE réussis |
| 201 | Created | POST réussi (création) |
| 400 | Bad Request | Données invalides, ID malformé |
| 404 | Not Found | Ressource introuvable |
| 500 | Internal Server Error | Erreur serveur inattendue |

---

## Format de réponse standard

**Succès :**
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

**Erreur :**
```json
{
  "success": false,
  "message": "Description de l'erreur",
  "errors": ["détail 1", "détail 2"]
}
```
