# 6. Suivi des présences en direct (formateur)

**À faire après** : 5 (signature).

## But

Sur la page du cours, à côté du QR code, le formateur voit les présents et les absents. Quand un étudiant signe, la liste change **sans recharger la page**.

## Tables

- `users` : les étudiants de la classe du cours (`role = 'student'` et même `group_id` que le cours).
- `attendances` : ceux qui ont signé.
- `courses` : pour connaître la classe, et vérifier que le cours appartient au formateur.

Un absent est un étudiant de la classe sans ligne dans `attendances`. C'est un `LEFT JOIN`, il n'y a rien à enregistrer.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/events.js` (nouveau) | `subscribe(courseId, res)` et `notifyCourse(courseId)` |
| `src/routes/courses.js` | Ajouter les 2 adresses ci-dessous |
| `src/routes/attendance.js` | Une seule ligne : appeler `notifyCourse(courseId)` après l'enregistrement |
| `public/course.html`, `public/js/course.js` | Ajouter la liste |

Aucun paquet à ajouter.

## Serveur

| Adresse | Accès | Répond |
|---|---|---|
| `GET /api/courses/:id/attendances` | Formateur du cours | 200 `[{ studentId, firstName, lastName, signedAt }]`, par ordre alphabétique. `signedAt` vaut `null` pour un absent |
| `GET /api/courses/:id/events` | Formateur du cours | Connexion SSE qui reste ouverte |

Si le cours n'appartient pas au formateur : 404.

**Comment marche le temps réel (SSE)**
1. La page ouvre `new EventSource('/api/courses/12/events')`.
2. Le serveur répond avec `Content-Type: text/event-stream` et garde la connexion dans une `Map` : id du cours → pages ouvertes.
3. Après une signature, `notifyCourse` envoie `data: signed\n\n` aux pages de ce cours.
4. La page redemande alors `/attendances`. Le message ne contient aucune donnée : la base reste la seule source de vérité.
5. Quand la page se ferme (`req.on('close')`), sa connexion est retirée de la `Map`.

Attention : l'id vient de l'adresse sous forme de texte et de la base sous forme de nombre. Le convertir toujours de la même façon.

## Page

- Compteur « 12 présents sur 15 », puis la liste avec présent (et l'heure) ou absent.
- Ne pas montrer l'état seulement par la couleur : écrire aussi « Présent » ou « Absent ».
- Recharger la liste à chaque message **et** à chaque `onopen`, pour ne rien rater après une coupure.

## Ne pas faire

WebSocket ou Socket.IO, cocher un étudiant à la main, notifications, statistiques, graphiques.

## C'est fini quand

- [x] Un étudiant signe et son nom passe à « Présent » sans recharger
- [x] Le compteur est juste
- [x] Seuls les étudiants de la classe du cours apparaissent
- [x] Après un redémarrage du serveur, la page se reconnecte toute seule
