# 2. Page d'inscription

**À faire après** : 1 (connexion).

## But

Un étudiant crée son compte et choisit sa classe. Les formateurs ne s'inscrivent pas ici : leur compte vient des données de démo.

## Tables

- `users` : ajout d'une ligne, avec `role = 'student'`.
- `groups` : `users.group_id` doit contenir l'id d'une classe existante.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/routes/auth.js` | Ajouter l'adresse ci-dessous |
| `public/register.html`, `public/js/register.js` (nouveaux) | La page |
| `public/login.html` | Ajouter un lien vers l'inscription |

Aucun paquet à ajouter.

## Serveur

| Adresse | Reçoit | Répond |
|---|---|---|
| `POST /api/register` | `{ firstName, lastName, email, password, groupId }` | 201 `{ id, firstName, lastName, role }`, ou 400, ou 409 si l'email existe déjà |

- Le rôle est **toujours** `student`, écrit par le serveur. Si la page envoie un `role`, il est ignoré.
- Tous les champs sont obligatoires. Mot de passe : 8 caractères minimum.
- Email en minuscules, sans espaces autour.
- Mot de passe haché avec `bcrypt.hash(password, 10)`.
- Une fois inscrit, l'étudiant est connecté directement (mêmes valeurs de session que la connexion).

## Page

- Champs : prénom, nom, email, mot de passe, classe (liste remplie par `GET /api/groups`).
- Après inscription : aller sur `/sign.html`.
- Lien vers la page de connexion.

## Ne pas faire

Inscription de formateurs, email de confirmation, photo, page de profil, création de classes.

## C'est fini quand

- [x] Un nouvel étudiant apparaît dans `users` avec le bon `group_id`
- [x] Son mot de passe n'est pas lisible dans la base
- [x] Un email déjà utilisé affiche un message clair
