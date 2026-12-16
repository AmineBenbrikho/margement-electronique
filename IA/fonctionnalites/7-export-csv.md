# 7. Export CSV (formateur)

**À faire après** : 6 (suivi des présences).

## But

Le formateur télécharge la feuille de présence d'un cours et l'ouvre dans Excel, au lieu de tout recopier à la main.

## Tables

Les mêmes que pour le suivi : `courses`, `users`, `attendances`. Réutiliser la même requête, sans la recopier.

## Fichiers

| Fichier | Contenu |
|---|---|
| `src/routes/courses.js` | Ajouter l'adresse ci-dessous |
| `public/course.html` | Ajouter un lien « Exporter en CSV » |

Aucun paquet à ajouter.

## Serveur

| Adresse | Accès | Répond |
|---|---|---|
| `GET /api/courses/:id/export.csv` | Formateur du cours | Un fichier à télécharger, sinon 404 |

- Colonnes : `Nom;Prénom;Statut;Heure de signature`. Le statut est `Présent` ou `Absent`.
- Séparateur `;` et caractère `﻿` au début, pour qu'Excel en français affiche bien les colonnes et les accents.
- Heure affichée en heure de Paris : `toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })`.
- Mettre chaque valeur entre guillemets, et doubler les guillemets qu'elle contient.
- Si un nom commence par `=`, `+`, `-` ou `@`, ajouter une apostrophe devant, sinon Excel l'exécuterait comme une formule.
- L'image de la signature n'est pas dans le fichier.

## Ne pas faire

Export PDF ou Excel, envoi par email, export de plusieurs cours à la fois.

## C'est fini quand

- [ ] Le fichier s'ouvre dans Excel avec 4 colonnes et les bons accents
- [ ] Les présents et les absents sont les mêmes qu'à l'écran
