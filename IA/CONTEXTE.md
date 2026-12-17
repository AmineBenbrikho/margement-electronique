# Contexte du projet

Mémoire du projet pour l'assistant IA et pour l'équipe. Chargé automatiquement par `CLAUDE.md`.
**À mettre à jour à la fin de chaque étape.** Fichier public sur GitHub : ni secret, ni donnée personnelle.

## Où on en est

- **Fait** : socle, données IPSSI, connexion (fiche 1), inscription (2), page des cours (3), QR code et scan (4), signature (5), suivi en direct (6)
- **En cours** : mise en ligne sur Render (branche `mise-en-ligne`)
- **Ensuite** : export CSV (fiche 7, réutiliser `findAttendances` de `src/routes/courses.js`), finitions, tests

## Le sujet

Remplacer la feuille de présence papier d'un centre de formation : elle se perd, se signe à la place d'un absent, et se recopie à la main. Les utilisateurs ne sont pas des techniciens.

- **Formateur** : crée les cours, affiche un QR code, suit les présences.
- **Étudiant** : scanne le QR code et signe.

**Obligatoire** : lancement avec Docker, tests JavaScript, travail sur GitHub à plusieurs avec des commits réguliers de chaque membre sur les 4 après-midis. **Bonus** : mise en ligne.

**Évalué** : expérience et interface, choix techniques justifiés, qualité des tests, usage de Git, Docker, présentation et démo, note des autres apprenants. Chaque membre doit pouvoir expliquer n'importe quelle partie du projet.

## Règles de travail

- Répondre en français, simplement, et aller droit au but.
- Viser la simplicité : pas de technologie ni de fonctionnalité en plus sans accord.
- Avancer une étape à la fois : coder, vérifier que ça marche, expliquer le code, puis s'arrêter.
- **Tests automatiques reportés à la fin (étape 8), décision de l'équipe.** Ne pas en écrire avant. Garder ceux de l'étape 1 tels quels. À chaque étape, noter ci-dessous les cas à tester.
- Ne jamais committer sans demande. Chaque membre committe sa part depuis son compte.
- Noms dans le code en anglais ; commentaires et textes affichés en français.
- Requêtes SQL toujours paramétrées (`$1`). Textes des utilisateurs affichés avec `textContent`.

## Design et navigation

Projet pour l'école **IPSSI** : s'inspirer de https://ecole-ipssi.com/. Bleu `#150ED2`, fond clair, texte bleu nuit `#0A121F`, vert citron `#BBFF34` seulement sur fond sombre. Navigation simple : une page = une action principale, pages étudiant pensées pour le téléphone. Détails dans `IA/fonctionnalites/0-design-navigation.md`, **à lire avant de coder une page**.

## Choix techniques

| Brique | Choix | Raison |
|---|---|---|
| Front | HTML / CSS / JS sans framework | Environ 5 écrans, facile à expliquer |
| Back | Node.js + Express | Un seul langage ; sert aussi les pages, donc pas de CORS |
| Base | PostgreSQL 16 | Données liées ; contraintes garanties par la base |
| Connexion | `bcryptjs` + `cookie-session` | Mots de passe hachés, cookie signé et `httpOnly` |
| QR code | paquet `qrcode` | L'appareil photo du téléphone ouvre le lien |
| Temps réel | Server-Sent Events (SSE) | Seul le serveur annonce ; plus simple qu'un WebSocket |
| Tests | Jest + Supertest | Vraies routes, vraie base de test `emargement_test` |
| Docker | 2 services : `app` et `db` | `docker compose up --build` |

**Hors périmètre** : application mobile, emails, rôle administrateur, statistiques, WebSocket, géolocalisation.

## Fonctionnement prévu

**Comptes** : l'inscription publique crée uniquement des étudiants, qui choisissent leur classe. Formateur et classes viennent des données de démo.

**Données de départ** (`src/seed.js`) : 13 classes de l'IPSSI, salles 100 à 200, 4 formateurs et 4 étudiants inventés. Ni les classes ni les salles ne sont écrites dans les pages : elles viennent de `GET /api/groups` et `GET /api/rooms`.

**Salle** : chaque cours a une salle (`courses.room_id` → `rooms`). Le QR est propre au cours, donc à sa salle.

**Une seule signature** : scan → page de signature → émargé. Si l'étudiant scanne à nouveau après avoir signé, alerte « Vous avez déjà signé votre présence. » Le QR reste valable pour les autres étudiants.

**QR anti-fraude**
1. Le QR contient `BASE_URL/scan/:courseId/:token`.
2. `token` = HMAC (clé secrète) de l'id du cours et de la tranche de 30 secondes. Rien en base.
3. La tranche actuelle et la précédente sont acceptées.
4. Un scan valide est mémorisé 10 minutes dans le cookie, le temps de se connecter et de signer.
5. À la signature, vérifier : connecté, scan valide, bonne classe, cours en cours, pas déjà signé.

Limite assumée : un QR transmis en direct dans les 30 à 60 secondes passe encore ; le formateur compare la liste avec la salle.

**Absents** : étudiants de la classe sans ligne dans `attendances`. Rien d'autre à stocker.

**Temps réel** : `src/events.js` garde en mémoire les pages formateur ouvertes. `GET /api/courses/:id/events` est réservé au formateur du cours. Après une signature, `notifyCourse(id)` prévient la page, qui recharge la liste depuis la base. Elle la recharge aussi à chaque reconnexion. Limite : un seul serveur ; au-delà, `LISTEN/NOTIFY` de PostgreSQL.

**Téléphone** : `BASE_URL` doit contenir l'adresse IP du PC, pas `localhost`. Tester tôt (Wi-Fi de l'école, pare-feu Windows). Secours : partage de connexion ou version en ligne.

## Étapes

Le détail de chaque fonctionnalité (tables, fichiers, adresses, limites) est dans `IA/fonctionnalites/`. **Lire le fichier concerné avant de coder, et ne faire que ce qu'il demande.**

- [x] **0. Mémoire** : ce fichier et `CLAUDE.md`
- [x] **1. Socle** : Docker, Express, 5 tables, données de démo, page de connexion (visuelle), README
- [x] **2. Comptes** : inscription, connexion, déconnexion, protection par rôle
- [x] **3. Cours** : création et liste des cours du formateur
- [x] **4. QR code** : jeton tournant, affichage en grand, vérification au scan
- [x] **5. Signature** : signature au doigt, contrôles, enregistrement
- [ ] **6. Suivi en direct** : présents / absents et SSE (fait) ; export CSV (à faire)
- [ ] **7. Finition** : mobile, messages d'erreur, README final
- [ ] **8. Tests** (obligatoires et notés) : écrire les cas ci-dessous, puis démo et mise en ligne (bonus)

### Cas à tester à l'étape 8

- Comptes : mauvais mot de passe refusé, email déjà utilisé refusé, inscription toujours en étudiant, étudiant bloqué sur les pages formateur
- Cours : un formateur ne voit que ses cours
- QR code : jeton expiré ou falsifié refusé
- Signature : nouveau scan après signature (alerte « déjà signé »), double signature, mauvaise classe, cours terminé et signature sans scan refusés
- Suivi : une signature déclenche bien un événement

## Bon à savoir

- Mise en ligne : Render (service web Docker + PostgreSQL, gratuits), branche `main`. Variables listées dans le README. Les clés et mots de passe sont uniquement dans Render.
- La base gratuite de Render expire 30 jours après sa création (créée le 17/12/2026).
- `DEMO_PASSWORD` ne sert qu'à la création des comptes : le changer ensuite ne modifie pas les comptes existants.
- Téléphone bloqué par le Wi-Fi de l'école : activer le point d'accès sans fil du PC et mettre `BASE_URL=http://192.168.137.1:3000` dans `.env`.
- La table `rooms` a été ajoutée après coup : sur une ancienne base, faire `docker compose down -v` une fois (efface les données locales).
- Base accessible depuis le PC sur `localhost:5433` (5432 était déjà pris) ; base, utilisateur et mot de passe : `emargement`. Entre conteneurs, c'est toujours `db:5432`.
- `schema.sql` ne modifie pas une table existante : après un changement de colonne, faire `docker compose down -v` (efface les données).
- Tests : `docker compose run --rm app npm test`.
- Après l'ajout d'un paquet npm : `docker compose up --build -V`, sinon l'ancien `node_modules` reste utilisé.
- Un premier squelette (React + Express + Adminer) a été abandonné pour faire plus simple.
