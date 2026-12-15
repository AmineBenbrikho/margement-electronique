# Émargement électronique

Application d'émargement pour un centre de formation. Le formateur crée un cours et affiche un QR code ; les étudiants le scannent et signent leur présence.

> Projet en cours : pour l'instant, l'environnement Docker, la base de données et la page de connexion (visuelle) sont en place.

## Lancer le projet

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) démarré.

```bash
docker compose up --build
```

L'application est sur http://localhost:3000.

Comptes de démo (mot de passe `demo1234`) :

| Rôle | Email |
|---|---|
| Formateur | `formateur@demo.fr`, `karim@demo.fr`, `sophie@demo.fr`, `nicolas@demo.fr` |
| Étudiant | `lina@demo.fr`, `hugo@demo.fr`, `sarah@demo.fr`, `tom@demo.fr` |

Accès à la base avec DBeaver, pgAdmin ou une extension VS Code : hôte `localhost`, port `5433`, et `emargement` comme base, utilisateur et mot de passe.

## Commandes utiles

```bash
# Lancer les tests
docker compose run --rm app npm test

# Ouvrir la base de données
docker compose exec db psql -U emargement

# Après l'ajout d'un paquet npm
docker compose up --build -V

# Repartir d'une base vide (efface toutes les données)
docker compose down -v
```

## Choix techniques

| Brique | Choix | Pourquoi |
|---|---|---|
| Front | HTML, CSS, JavaScript | Environ 5 écrans : un framework ajouterait de la complexité inutile |
| Back | Node.js + Express | Un seul langage partout ; Express sert aussi les pages |
| Base | PostgreSQL | Données liées entre elles ; la base interdit elle-même les doubles signatures |
| Tests | Jest + Supertest | Teste les vraies routes, avec une vraie base réservée aux tests |
| Environnement | Docker Compose | Une seule commande, le même environnement pour tous |

## Structure

```
src/app.js        l'application Express
src/server.js     le démarrage
src/db.js         la connexion à la base
src/schema.sql    les 5 tables
src/seed.js       les données de démo
public/           les pages et le style
tests/            les tests
IA/CONTEXTE.md    suivi du projet et des décisions
```

## Travailler ensemble

1. Une branche par fonctionnalité : `git checkout -b feature/connexion`
2. Des petits commits au message clair : `feat: ...`, `fix: ...`, `test: ...`, `docs: ...`
3. Une pull request relue par l'autre membre avant la fusion.
