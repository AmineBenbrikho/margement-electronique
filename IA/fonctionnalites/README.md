# Les fonctionnalités

Un fichier par fonctionnalité : ce qu'il faut faire, avec quelles tables, et **où s'arrêter**.

| Fichier | Pour qui | À faire après |
|---|---|---|
| [0-design-navigation.md](0-design-navigation.md) | Toutes les pages | À lire avant chaque page |
| [1-page-connexion.md](1-page-connexion.md) | Formateur et étudiant | Rien, **à faire en premier** |
| [2-page-inscription.md](2-page-inscription.md) | Étudiant | 1 |
| [3-page-cours.md](3-page-cours.md) | Formateur | 1 |
| [4-page-qr-code.md](4-page-qr-code.md) | Formateur | 3 |
| [5-page-signature.md](5-page-signature.md) | Étudiant | 4 |
| [6-suivi-presences.md](6-suivi-presences.md) | Formateur | 5 |
| [7-export-csv.md](7-export-csv.md) | Formateur | **Abandonné**, ne pas coder |

Les fonctionnalités 2 et 3 peuvent se faire en même temps, dès que la 1 est fusionnée dans `main`.

## Message à donner à l'IA

À copier au début de la conversation, en changeant le nom du dernier fichier :

> Lis `IA/CONTEXTE.md`, `IA/fonctionnalites/README.md`, `IA/fonctionnalites/0-design-navigation.md` et `IA/fonctionnalites/3-page-cours.md`. Fais uniquement ce que demande ce dernier fichier, rien de plus. Respecte exactement les noms de fichiers, les adresses et les formats indiqués. Si quelque chose manque ou te semble faux, pose-moi la question au lieu d'inventer. À la fin, explique-moi ton code simplement. Ne fais pas de commit à ma place.

## Règles pour l'IA

**À faire**
- JavaScript simple : `require` côté serveur, balise `<script>` côté page.
- Réutiliser `pool` de `src/db.js` et le style de `public/css/style.css`.
- Requêtes SQL toujours avec `$1`, `$2`, jamais en collant du texte.
- Textes venant de la base affichés avec `textContent`, jamais `innerHTML`.
- Noms du code en anglais, commentaires et textes affichés en français.

**À ne pas faire**
- Ajouter un paquet npm ou un outil qui n'est pas demandé dans le fichier.
- Modifier `src/schema.sql` ou `src/seed.js` : les tables et les données de démo existent déjà.
- Écrire des classes, des salles, des profs ou des cours directement dans une page : tout vient de la base.
- Modifier les fichiers d'une autre fonctionnalité, sauf si c'est demandé.
- Ajouter une fonctionnalité en bonus.
- Écrire des tests : ils se font tous à la fin.

## Les tables

```
groups       id, name
rooms        id, name
users        id, first_name, last_name, email, password_hash, role, group_id → groups
courses      id, title, trainer_id → users, group_id → groups, room_id → rooms, starts_at, ends_at
attendances  id, course_id → courses, student_id → users, signature, signed_at
```

`rooms` contient « Salle 100 » à « Salle 200 ». `groups` contient les classes de l'IPSSI.

`role` vaut `trainer` (formateur) ou `student` (étudiant).

## Échanges entre les pages et le serveur

- Les adresses de données commencent par `/api/` et utilisent le JSON.
- `snake_case` dans la base, `camelCase` dans le JSON : `starts_at` devient `startsAt`.
- Dates échangées au format ISO (`2026-01-05T08:00:00.000Z`), affichées en heure locale par la page.
- Une erreur a toujours cette forme, avec un message lisible : `{ "error": "Email ou mot de passe incorrect." }`
- Codes : 200 réussi, 201 créé, 204 réussi sans contenu, 400 donnée incorrecte, 401 pas connecté, 403 pas le droit, 404 introuvable, 409 existe déjà.
- Les erreurs s'affichent dans la page, pas avec `alert()`.

Les fichiers HTML sont publics, mais ne contiennent aucune donnée : **ce sont les adresses `/api/` qu'il faut protéger.**
