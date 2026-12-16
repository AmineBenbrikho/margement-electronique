# 3. Page des cours (formateur)

**À faire après** : 1 (connexion).

## But

Le formateur voit la liste de **ses** cours et peut en créer un.

## Tables

- `courses` : lecture de la liste, ajout d'un cours.
- `rooms` : `courses.room_id` indique la salle. Sert aussi à afficher son nom.
- `groups` : `courses.group_id` indique la classe concernée. Sert aussi à afficher son nom.
- `users` : `courses.trainer_id` est l'id du formateur connecté.

## Ce qui existe déjà grâce à la fonctionnalité 1

- `requireTrainer` dans `src/middleware.js`
- `req.session.userId` : l'id du formateur connecté
- `GET /api/groups` : la liste des classes
- `GET /api/rooms` : la liste des salles
- `api()` dans `public/js/api.js`

Ne pas les recréer. S'ils sont absents, faire `git pull` ou attendre que la fonctionnalité 1 soit fusionnée.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/routes/courses.js` (nouveau) | Les 2 adresses ci-dessous |
| `src/app.js` | Seulement brancher les routes : `app.use('/api/courses', requireTrainer, coursesRouter)`, et les `require` nécessaires |
| `public/courses.html` | Compléter la page |
| `public/js/courses.js` (nouveau) | Le code de la page |
| `public/css/style.css` | Ajouter le style nécessaire **à la fin**, sans changer l'existant |

Aucun paquet à ajouter.

**Recréer la base une fois** après le `git pull` : la table `rooms` et la colonne `courses.room_id` sont nouvelles. Cela efface les données locales ; les données de démo reviennent toutes seules.

```bash
docker compose down -v
docker compose up --build
```

## Serveur

| Adresse | Reçoit | Répond |
|---|---|---|
| `GET /api/courses` | | 200 `[{ id, title, room, groupName, startsAt, endsAt }]`, le plus récent en premier |
| `POST /api/courses` | `{ title, roomId, groupId, startsAt, endsAt }` | 201 `{ id, title, room, groupName, startsAt, endsAt }`, ou 400 |

- `GET` renvoie uniquement les cours où `trainer_id` est le formateur connecté.
- `POST` prend `trainer_id` dans `req.session.userId`, **jamais dans ce que la page envoie**.
- Réponse 400 avec un message clair si : titre vide ou de plus de 200 caractères, salle ou classe inexistante, date incorrecte, fin avant ou égale au début.

## Page

- Formulaire : titre, salle et classe (deux listes déroulantes remplies par `/api/rooms` et `/api/groups`, jamais écrites dans le HTML), date, heure de début, heure de fin.
- La page transforme la date et les heures avec `new Date(...).toISOString()` avant l'envoi, pour éviter les décalages horaires.
- Liste : titre, salle, classe, date et heures, avec un lien vers `/course.html?id=<id du cours>`. **Cette page n'existe pas encore**, c'est la fonctionnalité 4 : le lien donne une erreur 404 d'ici là, c'est normal.
- Si la liste est vide : « Aucun cours pour le moment. Créez votre premier cours. »
- Après création, le cours apparaît dans la liste sans recharger la page.
- Si le serveur répond 401 ou 403, retour à `/`.
- « Se déconnecter » : inclure `/js/api.js` puis `/js/logout.js`, qui font déjà le travail pour le bouton `id="logout-btn"`. Le nom du formateur vient de `GET /api/me`.

## Ne pas faire

Modifier ou supprimer un cours, créer des classes, créer des salles, contrôle des salles déjà occupées, calendrier, recherche, pagination, cours récurrents, QR code, liste des présents.

## C'est fini quand

- [ ] Un cours créé apparaît dans la liste et dans la table `courses`
- [ ] Les listes montrent les 13 classes et les 101 salles de la base
- [ ] Sa salle s'affiche dans la liste
- [ ] Son `trainer_id` et son `group_id` sont les bons
- [ ] L'heure affichée est bien celle qui a été saisie
- [ ] Une fin avant le début affiche un message clair
- [ ] Connecté avec `lina@demo.fr`, `GET /api/courses` répond 403
