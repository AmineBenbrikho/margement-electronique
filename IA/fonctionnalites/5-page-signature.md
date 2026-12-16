# 5. Page de signature (étudiant)

**À faire après** : 4 (QR code).

## But

Après le scan, l'étudiant arrive sur une petite page de signature et signe au doigt. Il est alors émargé, et ne peut plus signer ce cours : **s'il scanne à nouveau, une alerte lui dit qu'il a déjà signé.**

## Parcours

```
Scan → (connexion la première fois) → Signature → « Présence enregistrée »
Nouveau scan du même cours → alerte « Vous avez déjà signé votre présence »
```

Le blocage commence **après la signature**, pas après le scan. Un étudiant qui ferme la page avant de signer peut donc scanner à nouveau.

## Tables

- `attendances` : ajout d'une ligne par signature. `UNIQUE (course_id, student_id)` empêche déjà de signer deux fois.
- `courses` et `rooms` : lecture, pour vérifier la classe et les horaires, et afficher la salle.
- `users` : lecture du `group_id` de l'étudiant, à comparer avec `courses.group_id`.

## Ce qui existe déjà

- `requireStudent` et `req.session.userId` (fonctionnalité 1)
- `req.session.scan = { courseId, expiresAt }` (fonctionnalité 4). `expiresAt` est en millisecondes, comme `Date.now()`
- `formatSchedule(startsAt, endsAt)` dans `public/js/format.js` (fonctionnalité 4)
- `public/sign.html` : page minimale à compléter

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/routes/attendance.js` (nouveau) | Les 2 adresses ci-dessous |
| `src/routes/scan.js` | Ajouter le contrôle « déjà signé », voir plus bas |
| `src/app.js` | Brancher les routes avec `requireStudent` |
| `public/sign.html`, `public/js/sign.js` | La page |
| `public/css/style.css` | Ajouter le style à la fin |

Aucun paquet à ajouter : la signature se dessine avec un `<canvas>`.

## Serveur

| Adresse | Reçoit | Répond |
|---|---|---|
| `GET /api/sign` | | 200 `{ title, room, startsAt, endsAt, alreadySigned }`, ou 404 s'il n'y a pas de scan valide |
| `POST /api/sign` | `{ signature }` | 201, ou une erreur ci-dessous |

Vérifications du `POST`, dans cet ordre :

| Problème | Code |
|---|---|
| Pas de scan, ou scan expiré | 403 |
| L'étudiant n'est pas dans la classe du cours | 403 |
| Le cours n'a pas commencé ou est terminé | 403 |
| Signature vide, ou qui ne commence pas par `data:image/png;base64,` | 400 |
| Déjà signé (erreur PostgreSQL `23505`) | 409 |

**Nouveau scan après signature** : dans `GET /scan/:courseId/:token`, avant de vérifier le jeton, si un étudiant est connecté et a déjà une ligne dans `attendances` pour ce cours, aller sur `/sign.html?error=already-signed`. Si l'étudiant se connecte seulement après le scan, c'est `alreadySigned` qui déclenche la même alerte.

- Le cours vient de `req.session.scan` et l'étudiant de `req.session.userId`, **jamais de ce que la page envoie**.
- Chaque refus a son propre message, compréhensible par l'étudiant.
- `signed_at` est rempli tout seul par la base.

## Page

- Pensée pour le téléphone : nom du cours, salle, grande zone de signature, boutons « Effacer » et « Valider ma présence ».
- Utiliser les événements `pointerdown`, `pointermove`, `pointerup`, et `touch-action: none` sur le canvas pour que la page ne défile pas.
- Refuser l'envoi si rien n'a été dessiné.
- Image envoyée avec `canvas.toDataURL('image/png')`. Elle doit rester sous 100 Ko, la limite d'Express.
- Après validation : « Présence enregistrée ». La zone de signature et les boutons disparaissent.
- Déjà signé (`?error=already-signed`, `alreadySigned` ou code 409) : alerte bien visible dans la page, « Vous avez déjà signé votre présence. », sans zone de signature.
- Sans scan : « Scannez le QR code affiché par votre formateur. »
- Avec `?error=expired` : « Ce QR code a expiré. Scannez-le à nouveau. » À afficher même si l'étudiant n'est pas connecté, sans le renvoyer vers la connexion.

## Ne pas faire

Modifier ou annuler une signature, signer pour quelqu'un d'autre, historique des présences, gestion des retards.

## C'est fini quand

- [ ] On peut signer au doigt sur un vrai téléphone
- [ ] La ligne apparaît dans `attendances` avec le bon `course_id` et le bon `student_id`
- [ ] Scanner à nouveau après avoir signé affiche « Vous avez déjà signé votre présence. »
- [ ] Scanner à nouveau sans avoir signé permet toujours de signer
- [ ] Même en contournant la page, une deuxième signature est refusée par le serveur
- [ ] `tom@demo.fr` (autre classe) ne peut pas signer un cours de la classe de Lina
- [ ] Signer sans avoir scanné est refusé
