# HERITIA Admin — Système visuel

## Produit et intention

HERITIA Admin est le centre de gouvernance de l’écosystème patrimonial HERITIA. L’interface doit rendre lisibles la provenance, la responsabilité, la validation centrale et la progression culturelle. Elle ne doit pas ressembler à un tableau de bord commercial générique.

La hiérarchie métier à exprimer est : HERITIA supervise les Super Admins et les Admins HERITIA ; les institutions, experts et communautés produisent ou administrent des données ; HERITIA valide et publie officiellement lorsque le circuit l’exige ; les membres deviennent des joueurs qui progressent par les quiz, expéditions, badges et le passeport culturel.

Toute l’interface visible est rédigée en français par défaut. Les statuts, légendes, boutons, erreurs, formulaires, filtres et états vides sont également en français.

## Langage visuel

- Institutionnel, culturel, vivant et premium, sans effet luxueux ostentatoire.
- Les blancs froids et les gris bleutés garantissent la lecture ; l’émeraude porte l’action, la validation et la progression ; les bleus profonds structurent la gouvernance, les informations et l’exploration.
- La barre latérale utilise le bleu profond `#0B3C5D`. Ses menus emploient du blanc translucide, des capsules d’icône et un état actif bleu acier, afin de rester lisibles sans concurrencer les actions principales vertes.
- La hiérarchie repose d’abord sur les surfaces, les séparations, les espacements et la typographie. Les ombres sont rares et très faibles.
- Les photographies patrimoniales ou humaines servent uniquement quand elles apportent un contexte réel : couverture d’expédition, institution, communauté ou écran de connexion. Aucun visuel décoratif générique dans les panneaux opérationnels.
- Ne pas employer d’effets brillants, de verre dépoli, d’illustrations fantaisie, de jaune ou de violet comme couleur principale. Les dégradés sont réservés aux voiles de lisibilité des photographies.

## Couleurs et tokens

- Police : Geist Variable pour l’ensemble de l’interface.
- Fond général : `#F7F9FC`; surfaces principales : `#FFFFFF`; surface secondaire : `#EEF3F8`.
- Texte principal : `#0B3C5D`; texte secondaire : `#4A6FA5`; texte sur photographie : `#FFFFFF`.
- Émeraude primaire : `#047857`; émeraude sombre : `#065F46`; émeraude claire : `#E7F6EF`.
- Bleu profond : `#0B3C5D`; nuit : `#191970`; royal : `#1E3A8A`; acier : `#4682B4`; ardoise : `#4A6FA5`.
- Bordure claire : `#D7E2EC`; contrôle : `#B9CADB`; anneau de focus : `#047857`.
- Information : `#4682B4`; succès : `#047857`; attention : `#4A6FA5`; critique : `#B42318` réservé aux erreurs et actions destructives.
- Ombre de carte, uniquement si nécessaire : `0 1px 2px rgb(16 42 45 / 0.04)`.
- Ombre élevée, uniquement pour menus, dialogues et tiroirs : `0 14px 36px rgb(11 60 93 / 0.12)`.
- Rayon : 10px pour les contrôles, 12px pour les rangées internes, 16px pour les cartes, 20px pour les grands panneaux de mise en avant.

## Structure de l’application

- Barre latérale fixe de 264px sur grand écran, fond bleu profond, logo HERITIA officiel présenté sur une petite surface blanche, espace actif clairement identifiable, titres de groupes bleu acier clair et menus actifs sous forme de capsules bleutées.
- Sous `lg`, la barre latérale devient un tiroir accessible. La barre supérieure conserve le contexte, la recherche, les messages, les notifications et le profil.
- Largeur de contenu fluide jusqu’à 1440px ; aucune largeur fixe ne doit provoquer un débordement horizontal.
- En-tête de page compact : contexte ou provenance, titre, explication courte et une action principale maximum. Les actions secondaires sont discrètes.

## Cartes et contenus métier

- Cartes d’institution : identité visuelle ou monogramme de secours, nom, type, lieu, vérification, activité récente, membres, contenus, expéditions, responsable et action d’accès. La carte entière peut ouvrir la fiche ; les actions internes restent accessibles au clavier. Les types musée, université, parc, archive, centre culturel et communauté peuvent recevoir une légère variation d’icône ou de teinte, sans devenir multicolores.
- Cartes d’expédition : image de couverture au ratio stable avec solution de repli, catégorie, titre, niveau, organisateur, lieu, dates, progression, participants, récompense, badge, mode et statut. Une expédition mise en avant peut utiliser un format horizontal plus narratif.
- Cartes de communauté : identité, territoire ou thème, activité récente, membres, défis, expéditions, engagement, groupe d’avatars et progression collective.
- Les cartes doivent rester lisibles avec un titre long, une image absente et des données nombreuses. Grille : une colonne sur téléphone, deux sur tablette, trois ou quatre sur grand écran selon la densité.
- Utiliser des icônes Lucide littérales et contextuelles : `FileText`, `BookOpen`, `Layers`, `Library`, `Files`, `Send`, `Globe`, `Compass`, `Map`, `Route`, `Users`, `Network`, `Award`. Ne jamais utiliser `Star` ou `Sparkles` comme décoration générique.

## Workflow et statuts

- Distinguer clairement production, soumission, examen central, approbation, publication, révision demandée et archivage.
- Règle éditoriale visible dans les écrans concernés : l’institution ou l’expert produit et soumet ; HERITIA valide et publie officiellement lorsque le circuit l’exige.
- Les statuts utilisent des libellés français : Brouillon, Soumis, En examen, Révision demandée, Approuvé, Publié, Archivé, Actif, Inactif, À venir, En cours, Terminé.
- Les couleurs sémantiques restent mesurées : vert grisé pour information, émeraude pour succès et progression, ambre pour attente, rouge pour blocage ou action destructive.

## Écrans clés

- Vue générale : indicateurs, actions requises, activité récente, circuit central et aperçus riches des institutions, expéditions et communautés. Elle doit montrer que HERITIA gouverne un écosystème culturel, pas seulement des comptes.
- Connexion : mise en page scindée sur ordinateur, rotation lente des trois visuels disponibles à gauche et formulaire simple à droite. Sur mobile, le diaporama devient une bannière courte au-dessus du formulaire. Prévoir chargement, erreur, démonstration, réduction des animations et affichage/masquage du mot de passe.
- Messagerie : navigation Boîte de réception, Envoyés, Non lus, Importants, Archivés ; liste de messages avec auteur, destinataires, date, aperçu, état ; conversation en fil avec réponse directe et distinction visuelle sobre entre envoyé et reçu. Sur mobile, la liste mène à une vue conversation séparée.
- Paramètres : navigation latérale ou horizontale sans débordement. Dans Préférences, proposer Français puis Anglais ; le français est sélectionné par défaut.
- Analyses : graphiques émeraude, bleu royal, bleu acier et neutres, légendes françaises, tableaux alternatifs accessibles.

## Accessibilité et comportement

- Contraste WCAG AA, anneau de focus visible, libellés de formulaire explicites, textes alternatifs utiles, noms accessibles pour chaque bouton icône.
- Taille tactile minimale de 40px, idéalement 44px sur mobile.
- États de survol subtils ; aucun comportement essentiel ne dépend uniquement de la couleur.
- Images en `object-cover`, ratio explicite, texte alternatif, tailles responsives et image de repli.
- Les textes longs se replient ou se tronquent seulement si l’information complète reste disponible.

## Responsive

- Vérifier 320, 360, 375, 390, 430, 768, 820, 1024, 1280 et 1440px.
- Marges : 16px téléphone, 24px tablette, 28 à 32px grand écran.
- Indicateurs : une colonne sur téléphone, deux sur tablette, quatre sur écran large.
- Panneaux majeurs empilés jusqu’au grand écran. Les tableaux denses deviennent cartes ou disposent d’un défilement interne clairement contenu ; le document lui-même ne déborde jamais horizontalement.

## Contraintes de fidélité

Utiliser exactement le logo HERITIA fourni. Conserver la structure de navigation, les permissions, les espaces de travail, la provenance et les actions existantes. Ne pas inventer de chiffres de production ni masquer les données de démonstration. Ne pas ajouter de nouvelles polices, de couleurs principales supplémentaires, de dégradés, d’ombres fortes ou de décorations sans fonction.
