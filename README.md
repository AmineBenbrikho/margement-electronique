# Émargement électronique

Application d'émargement pour un centre de formation : le formateur crée une session de cours et affiche un QR code, les étudiants le scannent pour signer leur présence.

## Stack technique

| Brique | Technologie | Pourquoi |
|---|---|---|
| Front-end | React + Vite | Standard du marché, rechargement instantané en développement |
| Back-end | Node.js + Express | Même langage que le front, API simple à écrire et à tester |
| Base de données | PostgreSQL 16 | Base SQL robuste ; les contraintes (ex. une seule signature par étudiant et par session) sont garanties par la base elle-même |
| Tests back | Jest + Supertest | Teste les routes de l'API comme le ferait un vrai client |
| Tests front | Vitest + React Testing Library | Teste les composants comme les utilise l'utilisateur |
| Environnement | Docker Compose | Une seule commande pour tout lancer, même environnement pour toute l'équipe |

## Lancer le projet

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) lancé.

```bash
docker compose up --build
```

| Service | Adresse |
|---|---|
| Application (front) | http://localhost:5173 |
| API | http://localhost:3000/api/health |
| Adminer (interface de la base) | http://localhost:8080 |
| PostgreSQL | `localhost:5432` (utilisateur / mot de passe / base : `emargement`) |

Pour se connecter dans Adminer : Système **PostgreSQL**, Serveur **db**, Utilisateur **emargement**, Mot de passe **emargement**, Base **emargement**.

Le code est monté dans les conteneurs : toute modification est prise en compte sans relancer Docker.

Pour repartir d'une base vide (par exemple après une modification de `db/init.sql`) :

```bash
docker compose down -v
docker compose up --build
```

## Lancer les tests

```bash
cd backend && npm install && npm test
cd frontend && npm install && npm test
```

## Structure du projet

```
backend/            API Node.js / Express
  src/app.js        création de l'application (la base est injectée, ce qui rend les tests faciles)
  src/routes/       une route par fichier
  tests/            tests Jest
frontend/           application React
  src/              composants et leurs tests (*.test.jsx)
db/init.sql         schéma de la base, exécuté au premier démarrage
docker-compose.yml  les 3 services : db, api, front
```

## Base de données

- `users` : formateurs et étudiants (`role` = `trainer` ou `student`)
- `sessions` : les cours créés par un formateur
- `attendances` : les signatures ; un étudiant ne peut signer qu'une fois par session (`UNIQUE (session_id, student_id)`)

## Travailler ensemble

1. Ne jamais committer directement sur `main`.
2. Une branche par fonctionnalité : `git checkout -b feature/nom-de-la-fonctionnalite`
3. Des commits petits et fréquents, avec un message clair : `feat: ...`, `fix: ...`, `test: ...`, `docs: ...`
4. Une pull request sur GitHub, relue par un autre membre de l'équipe avant la fusion.
