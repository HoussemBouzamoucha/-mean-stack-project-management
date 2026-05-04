# How to Run — Gestion de Projets et Tâches

This guide walks you through starting the application from scratch, step by step.

---

## Prerequisites

Make sure the following are installed before continuing:

| Tool | Check | Install if missing |
|---|---|---|
| Node.js (v18+) | `node --version` | https://nodejs.org |
| npm | `npm --version` | Included with Node.js |
| Angular CLI 17 | `ng version` | `npm install -g @angular/cli@17` |
| MongoDB (local) | `mongod --version` | https://www.mongodb.com/try/download/community |

---

## Step 1 — Start MongoDB

MongoDB must be running before the backend can connect to it.

### Option A — Local MongoDB

Open a terminal and run:

```bash
mongod
```

Leave this terminal open. MongoDB listens on port **27017** by default.

> If you see `waiting for connections on port 27017` — MongoDB is ready.

### Option B — MongoDB Atlas (cloud)

1. Go to https://www.mongodb.com/atlas and log in
2. Click your cluster → **Connect** → **Drivers**
3. Copy the connection string (looks like `mongodb+srv://...`)
4. Open `backend/.env` and replace `MONGO_URI` with your Atlas string

---

## Step 2 — Start the Backend

Open a **new terminal** (keep MongoDB running in the first one).

```bash
cd projet-mean/backend
npm install
npm run dev
```

You should see:

```
✅ MongoDB connecté : localhost
🚀 Serveur démarré sur http://localhost:5000
```

The API is now available at **http://localhost:5000**

### (Optional) Load demo data

In the same backend terminal, run:

```bash
node seed.js
```

This inserts 3 projects and 10 tasks so you have something to work with immediately.

> **Warning:** This deletes all existing data before inserting. Only run it on a fresh database.

---

## Step 3 — Start the Frontend

Open a **third terminal**.

```bash
cd projet-mean/frontend
npm install
ng serve
```

You should see:

```
✔ Compiled successfully.
Watch mode enabled. Watching for file changes...
  ➜  Local: http://localhost:4200/
```

Open your browser at **http://localhost:4200**

---

## Quick Summary

| Terminal | Command | URL |
|---|---|---|
| 1 | `mongod` | — |
| 2 | `cd backend && npm run dev` | http://localhost:5000 |
| 3 | `cd frontend && ng serve` | http://localhost:4200 |

---

## Verify the API is working

Open your browser or Postman and go to:

```
http://localhost:5000
```

You should get:

```json
{
  "message": "✅ API Gestion de Projets et Tâches — opérationnelle",
  "version": "1.0.0",
  "endpoints": {
    "projets": "/api/projets",
    "taches": "/api/taches"
  }
}
```

---

## Testing the API with Postman

1. Open Postman (or Thunder Client in VS Code)
2. Set the base URL to `http://localhost:5000`
3. Add header: `Content-Type: application/json`
4. Follow the examples in [`TESTS_API.md`](TESTS_API.md)

---

## Common Errors and Fixes

### `MongooseServerSelectionError` or `ECONNREFUSED`

MongoDB is not running. Go back to Step 1 and start `mongod`.

### `Port 5000 already in use`

Another process is using port 5000. Either stop it, or change `PORT` in `backend/.env` to `5001` (and update the API URL in both Angular services to match).

### `ng: command not found`

Angular CLI is not installed globally. Run:
```bash
npm install -g @angular/cli@17
```

### `Cannot GET /api/projets` from the browser

The backend is not running. Go back to Step 2.

### Frontend shows empty list / no data

- Confirm the backend is running on port 5000
- Run `node seed.js` in the backend folder to insert demo data
- Check the browser console (F12) for CORS or network errors

### CORS error in the browser console

The backend only allows requests from `http://localhost:4200`. Make sure the Angular dev server is running on that exact port (default). If you changed it, update the `origin` value in `backend/app.js`.

---

## Stopping the application

- **Backend:** Press `Ctrl + C` in terminal 2
- **Frontend:** Press `Ctrl + C` in terminal 3
- **MongoDB:** Press `Ctrl + C` in terminal 1 (or leave it running)
