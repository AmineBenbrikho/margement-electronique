# Émargement électronique

Application d'émargement pour un centre de formation. Le formateur crée un cours et affiche un QR code ; les étudiants le scannent et signent leur présence.

**[Lire la réflexion du projet (PDF)](R%C3%A9flexion.pdf)** : le problème, nos choix, les protections contre la fraude et les technologies.

## Essayer en ligne

**https://margement-electronique-r4rg.onrender.com/**

Le premier chargement peut prendre environ une minute : l'hébergement gratuit met le site en veille quand personne ne l'utilise.

Mot de passe de tous les comptes de démo en ligne : `formateur1234`

| Rôle | Email |
|---|---|
| Formateur | `formateur@demo.fr`, `karim@demo.fr`, `sophie@demo.fr`, `nicolas@demo.fr` |
| Étudiant | `lina@demo.fr`, `hugo@demo.fr`, `sarah@demo.fr`, `tom@demo.fr` |

1. Sur un ordinateur, se connecter comme formateur et créer un cours qui a lieu maintenant, pour la classe « Bachelor Développeur Fullstack & DevOps ».
2. Ouvrir le cours et scanner le QR code avec un téléphone.
3. Se connecter avec `lina@demo.fr` et signer : la présence s'affiche aussitôt sur l'ordinateur.

## Lancer le projet

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) démarré.

```bash
docker compose up --build
```

L'application est sur http://localhost:3000.

Les comptes de démo sont les mêmes qu'en ligne, mais leur mot de passe est `demo1234`.

Accès à la base avec DBeaver, pgAdmin ou une extension VS Code : hôte `localhost`, port `5433`, et `emargement` comme base, utilisateur et mot de passe.

## Scanner avec un téléphone

Sur un téléphone, `localhost` désigne le téléphone lui-même : le QR code doit donc contenir l'adresse IP du PC.

1. Connecter le PC et le téléphone pas obligatoirement au même réseau wifi .
2. Trouver l'adresse IPv4 de la carte Wi-Fi du PC : `ipconfig` sous Windows, `ifconfig` sous Mac.
3. Créer un fichier `.env` à la racine, avec cette adresse :
   ```
   BASE_URL=http://192.168.1.20:3000
   ```
4. Relancer : `docker compose up --build`

Vérifier d'abord que cette adresse s'ouvre dans le navigateur du téléphone. Sinon, le pare-feu du PC ou le Wi-Fi bloque : essayer avec un partage de connexion.

## Mise en ligne

L'application est prévue pour [Render](https://render.com) : une base PostgreSQL et un service web construit avec le `Dockerfile`, à partir de la branche `main`. `docker-compose.yml` ne sert qu'en local.

Variables à saisir dans Render, jamais dans le code :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | l'adresse interne de la base (Internal Database URL) |
| `SESSION_SECRET` et `QR_SECRET` | deux clés différentes, générées au hasard |
| `BASE_URL` | l'adresse `https` du site, sans `/` à la fin |
| `SEED_DEMO` | `true` |
| `DEMO_PASSWORD` | le mot de passe des comptes de démo en ligne, différent de `demo1234` |
| `NODE_ENV` | `production` : cache le détail des erreurs aux visiteurs |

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

1. Une branche par fonctionnalité : `git checkout -b fonctionnalité-connexion`
2. Des petits commits au message clair : `feat: ...`, `fix: ...`, `test: ...`, `docs: ...`
3. Une pull request relue par l'autre membre avant la fusion.
