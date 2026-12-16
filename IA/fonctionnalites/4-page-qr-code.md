# 4. Page du QR code (formateur) et scan

**À faire après** : 3 (cours).

## But

Le formateur ouvre un cours et affiche un grand QR code, qui change toutes les 30 secondes. Le QR est propre à **un cours, donc à sa salle** : celui de la salle 104 ne permet pas de signer le cours de la salle 150. L'étudiant le scanne avec l'appareil photo de son téléphone. Une photo envoyée à un absent ne marche donc plus au bout d'une minute.

## Tables

- `courses` : lecture, pour vérifier que le cours existe et appartient au formateur.
- `groups` et `rooms` : lecture, pour afficher le nom de la classe et de la salle.

Le QR code n'est **pas** enregistré dans la base : le serveur le recalcule.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/qrToken.js` (nouveau) | `createToken` et `isValidToken` |
| `src/routes/courses.js` | Ajouter les 2 adresses du formateur |
| `src/routes/scan.js` (nouveau) | L'adresse ouverte par le téléphone |
| `src/app.js` | Brancher `scan.js` |
| `docker-compose.yml`, `.env.example` | Ajouter `BASE_URL` (par défaut `http://localhost:3000`) et `QR_SECRET` |
| `public/course.html`, `public/js/course.js` (nouveaux) | La page |
| `README.md` | Expliquer comment régler `BASE_URL` pour tester avec un téléphone |

Paquet à ajouter : `qrcode`.

## Serveur

| Adresse | Accès | Répond |
|---|---|---|
| `GET /api/courses/:id` | Formateur du cours | 200 `{ id, title, room, groupName, startsAt, endsAt }`, sinon 404 |
| `GET /api/courses/:id/qr` | Formateur du cours | 200 `{ image, expiresIn }`, sinon 404 |
| `GET /scan/:courseId/:token` | Tout le monde | Redirection, voir plus bas |

**Le jeton**
- HMAC SHA-256 (module `node:crypto`, clé `QR_SECRET`) de `courseId` et du numéro de la tranche de 30 secondes : `Math.floor(Date.now() / 30000)`.
- Accepter la tranche actuelle et la précédente. Comparer avec `crypto.timingSafeEqual`, après avoir vérifié que les longueurs sont égales.
- Le QR contient `BASE_URL/scan/<courseId>/<token>`. `image` est produite par `QRCode.toDataURL`. `expiresIn` est le nombre de secondes avant la prochaine tranche.

**Le scan**
- Le QR reste le même pour toute la salle : il n'est pas bloqué après un premier scan, sinon les autres étudiants ne pourraient plus signer. C'est **chaque étudiant** qui est bloqué après sa signature (fiche 5).
- Jeton valide : enregistrer `req.session.scan = { courseId, expiresAt }`, valable **10 minutes**, pour laisser le temps de se connecter. Puis aller sur `/sign.html` si un étudiant est connecté, sinon sur `/`.
- Jeton expiré ou faux : aller sur `/sign.html?error=expired`.
- La connexion et l'inscription ne doivent pas effacer `req.session.scan`.

## Page

- **Salle bien visible**, titre, classe, horaires, et le QR code en très grand : il est projeté et scanné de loin.
- Redemander un QR quand `expiresIn` est écoulé.
- Lien de retour vers `/courses.html`.

## Tester avec un téléphone

`BASE_URL` doit contenir l'adresse IP du PC, par exemple `http://192.168.1.20:3000`. Sur un téléphone, `localhost` désigne le téléphone lui-même. Le PC et le téléphone doivent être sur le même réseau.

## Ne pas faire

Scanner intégré à l'application, géolocalisation, liste des présents, enregistrement de la signature.

## C'est fini quand

- [ ] La salle est affichée
- [ ] Deux cours ont deux QR codes différents
- [ ] Le QR code change toutes les 30 secondes
- [ ] Un vrai téléphone qui le scanne arrive sur la connexion ou la signature
- [ ] Un lien vieux de plus d'une minute est refusé
- [ ] Un formateur ne peut pas ouvrir le cours d'un autre
