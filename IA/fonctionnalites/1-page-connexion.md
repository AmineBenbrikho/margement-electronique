# 1. Page de connexion

**À faire en premier** : toutes les autres fonctionnalités en ont besoin.

## But

Le formateur et l'étudiant se connectent avec leur email et leur mot de passe, puis arrivent sur leur page.

## Tables

- `users` : lecture, pour vérifier l'email et le mot de passe.
- `groups` et `rooms` : lecture, pour fournir les listes des classes et des salles aux fonctionnalités 2 et 3.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/routes/auth.js` (nouveau) | Les adresses ci-dessous |
| `src/middleware.js` (nouveau) | `requireTrainer` et `requireStudent` |
| `src/app.js` | Ajouter `cookie-session` et les routes |
| `docker-compose.yml`, `.env.example` | Ajouter `SESSION_SECRET` |
| `public/login.html` | Existe déjà : passer le bouton en `type="submit"`, ajouter une zone d'erreur et les scripts |
| `public/js/login.js`, `public/js/api.js` (nouveaux) | Code de la page, et fonction commune |
| `public/sign.html` (nouveau) | Page minimale : un titre et un bouton de déconnexion. Complétée par la fonctionnalité 5 |

**Ne pas créer `public/courses.html`** : la page existe déjà sur la branche `page-gestion-des-cours-formateurs`. La créer ici provoquerait un conflit. Son bouton de déconnexion sera branché par la fonctionnalité 3.

Paquet à ajouter : `cookie-session`. `bcryptjs` est déjà installé.

## Serveur

| Adresse | Reçoit | Répond |
|---|---|---|
| `POST /api/login` | `{ email, password }` | 200 `{ id, firstName, lastName, role }`, ou 401 |
| `POST /api/logout` | | 204 |
| `GET /api/me` | | 200 `{ id, firstName, lastName, role }`, ou 401 |
| `GET /api/groups` | | 200 `[{ id, name }]`, trié par `id`, accessible sans connexion |
| `GET /api/rooms` | | 200 `[{ id, name }]`, trié par `id`, réservé au formateur |

- Comparer le mot de passe avec `bcrypt.compare`. Ne jamais renvoyer `password_hash`.
- Mettre l'email en minuscules et enlever les espaces autour avant de chercher.
- Même message si l'email ou le mot de passe est faux : on ne révèle pas quels comptes existent.
- Après connexion, enregistrer `req.session.userId` et `req.session.role`.
- Cookie `httpOnly` et `sameSite: 'lax'`, signé avec `SESSION_SECRET`.
- `requireTrainer` et `requireStudent` répondent 401 si pas connecté, 403 si mauvais rôle.

## Page

- `api(path, { method, body })` envoie et reçoit du JSON. Si le serveur refuse, elle lance une erreur qui contient `message` et `status`.
- Après connexion : formateur vers `/courses.html`, étudiant vers `/sign.html`.

## Ne pas faire

Mot de passe oublié, connexion Google, « se souvenir de moi ».

## C'est fini quand

- [x] `formateur@demo.fr` / `demo1234` arrive sur `/courses.html` (page 404 tant que la fiche 3 n'est pas fusionnée)
- [x] `lina@demo.fr` / `demo1234` arrive sur `/sign.html`
- [x] Un mauvais mot de passe affiche un message clair
- [x] La déconnexion ramène à la page de connexion
