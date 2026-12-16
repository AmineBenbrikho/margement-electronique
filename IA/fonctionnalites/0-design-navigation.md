# 0. Design et navigation

**À lire avant de coder n'importe quelle page.** S'applique à toutes les fonctionnalités.

## Thème

Le projet est fait pour l'école **IPSSI** : on s'inspire de son site, https://ecole-ipssi.com/. Fond blanc, bleu vif, texte bleu nuit, style net et sobre.

## Couleurs

Relevées sur le site de l'école. Elles sont déjà dans `public/css/style.css` sous forme de variables : **utiliser les variables, jamais le code couleur directement.**

| Variable | Couleur | Utilisation |
|---|---|---|
| `--primary` | `#150ED2` bleu IPSSI | Boutons, liens |
| `--primary-dark` | `#0F0A9C` bleu foncé | Survol des boutons |
| `--accent` | `#BBFF34` vert citron IPSSI | Petites touches, **seulement sur fond bleu ou sombre** |
| `--text` | `#0A121F` bleu nuit | Texte, en-tête |
| `--text-light` | `#5A6275` gris bleu | Texte secondaire |
| `--background` | `#F1F0FF` lavande très clair | Fond de page |
| `--surface` | `#FFFFFF` blanc | Cartes, formulaires |
| `--border` | `#B6BECD` gris bleu | Bordures |
| `--success` | `#17703A` vert | Présence enregistrée, « Présent » |
| `--error` | `#B42318` rouge | Erreurs, alertes |

`--primary-dark`, `--text-light`, `--success` et `--error` ne viennent pas du site : elles complètent le thème en restant lisibles.

**Le vert citron sur fond blanc est illisible** : ne jamais l'utiliser pour du texte ou un bouton sur fond clair.

## Style

- Police du système, déjà réglée. Ne pas télécharger celle de l'IPSSI (Archia), à cause de sa licence.
- Coins légèrement arrondis : `--radius`, 4 px, comme les boutons du site.
- Pas de dégradé, pas d'animation décorative, pas de bibliothèque d'icônes.
- Le nom de l'école peut être écrit en texte. Ne pas copier le logo sans l'accord de l'école.

## Navigation

Les utilisateurs ne sont pas des techniciens : chaque page doit se comprendre sans explication.

- **Une page = une action principale**, avec un seul gros bouton bleu.
- Formateur, trois niveaux maximum : Connexion → Mes cours → Un cours (QR code et présences).
- Étudiant, aucun menu : Scan → (Connexion la première fois) → Signature → Confirmation.
- Même en-tête sur les pages du formateur : « Émargement IPSSI » à gauche, « Se déconnecter » à droite.
- Lien « Retour à mes cours » sur la page d'un cours.
- Boutons avec un verbe clair : « Créer le cours », « Valider ma présence ». Pas « OK » ni « Soumettre ».

## Ergonomie

- **Étudiant : pensé d'abord pour le téléphone.** Formateur : pour l'ordinateur et le vidéoprojecteur.
- Boutons et champs de 48 px de haut minimum, texte de 16 px minimum.
- Chaque champ a son `<label>` visible.
- Après chaque action, un message dit ce qui s'est passé. Une erreur explique quoi faire ensuite.
- Désactiver un bouton pendant l'envoi, pour éviter les doubles clics.
- Ne jamais donner une information seulement par la couleur : écrire aussi « Présent » ou « Absent ».

## Ne pas faire

Mode sombre, choix du thème, menu déroulant, page d'accueil de présentation, framework CSS.
