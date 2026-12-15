# 3. Page des cours (formateur)

**À faire après** : 1 (connexion).

## But

Le formateur voit la liste de **ses** cours et peut en créer un.

## Tables

- `courses` : lecture de la liste, ajout d'un cours.
- `courses.room` : la salle, **colonne à ajouter** (voir plus bas).
- `groups` : `courses.group_id` indique la classe concernée. Sert aussi à afficher son nom.
- `users` : `courses.trainer_id` est l'id du formateur connecté.

## Ce qui existe déjà grâce à la fonctionnalité 1

- `requireTrainer` dans `src/middleware.js`
- `req.session.userId` : l'id du formateur connecté
- `GET /api/groups` : la liste des classes
- `api()` dans `public/js/api.js`
- `public/courses.html` : page minimale à compléter

Ne pas les recréer. S'ils sont absents, faire `git pull` ou attendre que la fonctionnalité 1 soit fusionnée.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/schema.sql` | Ajouter la colonne `room`, rien d'autre |
| `src/routes/courses.js` (nouveau) | Les 2 adresses ci-dessous |
| `src/app.js` | Seulement brancher les routes : `app.use('/api/courses', requireTrainer, coursesRouter)`, et les `require` nécessaires |
| `public/courses.html` | Compléter la page |
| `public/js/courses.js` (nouveau) | Le code de la page |
| `public/css/style.css` | Ajouter le style nécessaire **à la fin**, sans changer l'existant |

Aucun paquet à ajouter.

**La colonne à ajouter** dans `CREATE TABLE courses`, juste après `title` :

```sql
  room       VARCHAR(50)  NOT NULL,
```

La table existe déjà sur les PC, donc il faut ensuite recréer la base, chacun de son côté. **Cela efface les données locales** ; les comptes de démo reviennent tout seuls :

```bash
docker compose down -v
docker compose up --build
```

## Serveur

| Adresse | Reçoit | Répond |
|---|---|---|
| `GET /api/courses` | | 200 `[{ id, title, room, groupName, startsAt, endsAt }]`, le plus récent en premier |
| `POST /api/courses` | `{ title, room, groupId, startsAt, endsAt }` | 201 `{ id, title, room, groupName, startsAt, endsAt }`, ou 400 |

- `GET` renvoie uniquement les cours où `trainer_id` est le formateur connecté.
- `POST` prend `trainer_id` dans `req.session.userId`, **jamais dans ce que la page envoie**.
- Réponse 400 avec un message clair si : titre vide ou de plus de 200 caractères, salle vide ou de plus de 50 caractères, classe inexistante, date incorrecte, fin avant ou égale au début.

## Page

- Formulaire : titre, salle (texte libre, par exemple « Salle 204 »), classe (liste déroulante), date, heure de début, heure de fin.
- La page transforme la date et les heures avec `new Date(...).toISOString()` avant l'envoi, pour éviter les décalages horaires.
- Liste : titre, salle, classe, date et heures, avec un lien vers `/course.html?id=<id du cours>`. **Cette page n'existe pas encore**, c'est la fonctionnalité 4 : le lien donne une erreur 404 d'ici là, c'est normal.
- Si la liste est vide : « Aucun cours pour le moment. Créez votre premier cours. »
- Après création, le cours apparaît dans la liste sans recharger la page.
- Si le serveur répond 401 ou 403, retour à `/`.

## Ne pas faire

Modifier ou supprimer un cours, créer des classes, table ou gestion des salles, contrôle des salles déjà occupées, calendrier, recherche, pagination, cours récurrents, QR code, liste des présents.

## C'est fini quand

- [ ] Un cours créé apparaît dans la liste et dans la table `courses`
- [ ] Sa salle s'affiche dans la liste
- [ ] Son `trainer_id` et son `group_id` sont les bons
- [ ] L'heure affichée est bien celle qui a été saisie
- [ ] Une fin avant le début affiche un message clair
- [ ] Connecté avec `lina@demo.fr`, `GET /api/courses` répond 403
