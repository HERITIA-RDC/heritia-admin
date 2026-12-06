# HERITIA Admin — référence pour l'espace personnel Web

Analyse du code Admin sur la branche courante, le 4 décembre 2026. Cette note
complète l'audit de l'espace personnel conservé dans `heritia-web/docs` ; elle
ne remplace pas les maquettes Figma, qui fixent la composition finale du Web.

## Repères visuels vérifiés

| Élément Admin | Implémentation actuelle | Adaptation conseillée au Web |
| --- | --- | --- |
| Couleurs | Fond `#F7F9FC`, surface blanche, texte et sidebar `#0B3C5D`, action `#047857`, texte secondaire `#4A6FA5`, bordure `#D7E2EC` dans `src/index.css`. | Employer les nuances exactes des maquettes personnelles lorsqu'elles diffèrent ; réserver la palette à l'espace personnel. |
| Typographie | Geist Variable et échelle compacte. `PageHeader` associe contexte, titre de 24 à 30 px, description et actions. | Garder cette hiérarchie, avec les dimensions de titre définies par les maquettes Web. |
| Surfaces | `Card` utilise une bordure fine, un rayon de 16 px et une ombre faible ; les contrôles ont un rayon plus petit. | Préserver la sobriété, avec les rayons de 20 à 24 px relevés sur les captures Web. |
| Espacement | Contenu limité à 1440 px, gouttières de 16, 24 et 32 px ; grilles de statistiques à 1, 2 puis 4 colonnes. | Reprendre le rythme des grilles et vérifier les largeurs mobiles avant de figer les dimensions. |
| Icônes et états | Lucide, libellés visibles, focus sur les contrôles, `EmptyState`, `ErrorState` et squelettes partagés. | Réutiliser le principe d'états distincts pour chargement, vide, erreur et accès restreint. |

Sources : `src/index.css`, `src/shared/components/ui/{card,button,input}.tsx`,
`src/shared/components/navigation/page-header.tsx`,
`src/shared/components/data-display/stat-card.tsx` et
`src/shared/components/feedback/{empty-state,error-state,skeleton}.tsx`.

## Architecture et navigation

`AdminShell` rend une sidebar fixe de 256 px, repliée à 80 px, un header de
64 px, puis un `Outlet` React Router. Sous `lg`, la sidebar devient un panneau
ouvrable avec un fond de fermeture. L'état actif est porté par `NavLink` et
reste identifiable par le fond, l'icône et un repère. Le choix de l'espace de
travail, le profil et la déconnexion sont séparés de la navigation principale.

Les entrées sont filtrées par les permissions du membre actif. Les routes sont
en plus protégées par `AuthGuard`, `WorkspaceGuard` et `PermissionGuard` dans
`src/app/router/app-router.tsx`. Pour le Web, la visibilité du menu doit suivre
le profil joueur et l'affiliation, tandis que l'API reste responsable de
l'autorisation. Le lien de retour au site public doit rester distinct de la
déconnexion. Les breadcrumbs de `src/shared/components/navigation/breadcrumb.tsx`
ont un `aria-label`, des liens intermédiaires et `aria-current` sur la page.

Le header Admin actuel affiche surtout le contexte et les notifications. La
messagerie et le menu du compte sont accessibles ailleurs. La maquette Web
détermine donc leur éventuelle place dans le header personnel ; il ne faut pas
déduire cette composition du seul `AdminShell`.

## Composants et comportements à reprendre

| Domaine | Constat dans Admin | Décision pour le Web |
| --- | --- | --- |
| Indicateurs | `DashboardPage` choisit les cartes selon le type d'espace et `StatCard` peut mener à une route réelle. | Composer les cartes selon utilisateur indépendant, joueur et joueur institutionnel ; n'afficher que les valeurs issues des services joueur. |
| Joueurs | `PlayersPage` distingue `loading`, `error`, `ready` et liste vide ; le compteur global affiche `—` hors état `ready`. | Ne pas transformer un échec API en zéro ni afficher une statistique estimée comme une mesure serveur. |
| Messagerie | `MessagesV2Page` regroupe les fils, dossiers et non lus. Sur mobile, la liste et la conversation sont deux vues avec un bouton de retour. | Conserver cette logique de navigation mobile pour les fils joueur ↔ institution, avec les autorisations et interlocuteurs propres au Web. |
| Notifications | `NotificationsPage` propose recherche, catégorie, état lu/non lu, marquage et ouverture de la ressource. | Utiliser les routes joueur existantes, les destinations réellement disponibles et des états explicites. |
| Paramètres | `WorkspaceSettingsV2Page` regroupe les catégories dans une colonne sur grand écran et une bande défilable sur petit écran. Les préférences sont enregistrées par service. | Reprendre le découpage et les formulaires libellés ; garder séparés les paramètres de compte, de Gardien, d'affiliation et de sécurité. |
| Dialogues | `ConfirmDialog` donne une conséquence, une annulation et une action nommée ; Radix gère la structure modale. | Appliquer ce schéma aux actions sensibles sans inventer de mutation absente de l'API. |

Sources : `src/features/dashboard/pages/dashboard-page.tsx`,
`src/features/players/pages/players-page.tsx`,
`src/features/governance/pages/messages-v2-page.tsx`,
`src/features/notifications/pages/notifications-page.tsx`,
`src/features/settings/pages/workspace-settings-v2-page.tsx` et
`src/shared/components/overlays/confirm-dialog.tsx`.

## Écarts à ne pas propager

- Le composant Admin `Toaster` utilise les couleurs riches et des icônes
  Sonner. Les notifications temporaires de l'espace personnel ont une règle
  différente : petits rectangles teintés, sans icône ni barre latérale, avec
  fermeture et empilement. Leur design Web existant reste prioritaire.
- Le dashboard Admin est organisé autour de la gouvernance et de l'espace de
  travail. Le joueur a besoin de son identité, de son Gardien, de sa progression
  et de ses découvertes ; la structure métier ne se copie pas.
- Les cartes Admin calculent certains totaux depuis des listes de services.
  Elles ne prouvent ni la disponibilité des séries de graphiques joueur ni la
  persistance des choix d'avatar, des favoris ou des expéditions.
- La documentation `docs/player-account-integration.md` identifie encore des
  contrats API manquants pour l'affiliation et l'examen des joueurs. Une
  interface Web ne doit pas présenter ces actions comme achevées avant leur
  disponibilité côté serveur.

## Passage à la conception et à l'intégration Web

Les captures Figma et les maquettes Superdesign référencées dans
`heritia-web/docs/personal-space-design-audit.md` et
`heritia-web/docs/personal-space-superdesign-plan.md` sont les sources de
composition du Web. Cette analyse Admin apporte les conventions de coque,
permissions, composants, feedback et responsive. Les écarts API restent suivis
dans `heritia-web/docs/personal-space-api-gaps.md` et dans le contrat joueur de
ce dépôt. Cette note est une revue de code ; aucun test visuel ou fonctionnel
du parcours Web n'est revendiqué ici.
