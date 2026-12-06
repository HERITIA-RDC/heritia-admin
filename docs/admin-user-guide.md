# Manuel d’utilisation — Administration HERITIA

Ce manuel est destiné aux administrateurs HERITIA, aux responsables d’institutions et de communautés, aux enseignants, aux experts et aux autres profils autorisés à utiliser l’interface administrative HERITIA.

Il décrit la version de démonstration disponible au 9 octobre 2026. Il explique ce que l’utilisateur peut réellement faire dans l’interface actuelle, les limites de son périmètre et les fonctions qui restent simulées en attendant la connexion à HERITIA API.

> **À retenir** — Une institution, une communauté ou un expert prépare un contenu et le soumet. HERITIA l’examine, le valide et le publie officiellement lorsque le circuit l’exige. La source d’origine reste toujours identifiable.

## Table des matières

1. [Présentation de HERITIA Admin](#presentation)
2. [Comprendre l’écosystème HERITIA](#ecosysteme)
3. [État de la version actuelle](#version-actuelle)
4. [Connexion et arrivée dans l’administration](#connexion)
5. [Navigation générale](#navigation)
6. [Rôles et niveaux d’accès](#roles)
7. [Permissions](#permissions)
8. [Espaces de travail](#espaces)
9. [Vue générale et indicateurs](#tableau-de-bord)
10. [Utilisateurs](#utilisateurs)
11. [Institutions](#institutions)
12. [Contributions](#contributions)
13. [Validation et publication](#validation)
14. [Expéditions](#expeditions)
15. [Communautés et défis](#communautes)
16. [Joueurs, quiz, badges et Passeport culturel](#joueurs)
17. [Notifications](#notifications)
18. [Messagerie](#messagerie)
19. [Gouvernance, missions et administrateurs centraux](#gouvernance)
20. [Archives](#archives)
21. [Historique d’activité et audit](#audit)
22. [Autres modules de contenu](#autres-modules)
23. [Paramètres](#parametres)
24. [Administrateurs internes](#administrateurs-internes)
25. [Sécurité et données sensibles](#securite)
26. [Workflows principaux](#workflows)
27. [Cas pratiques](#cas-pratiques)
28. [Bonnes pratiques et erreurs à éviter](#bonnes-pratiques)
29. [Tableaux récapitulatifs](#tableaux-recapitulatifs)
30. [Résolution des problèmes courants](#depannage)
31. [FAQ](#faq)
32. [Glossaire](#glossaire)

<a id="presentation"></a>
## 1. Présentation de HERITIA Admin

HERITIA Admin est l’interface de gestion de l’écosystème HERITIA. Elle sert notamment à :

- consulter les utilisateurs et les institutions autorisés ;
- préparer des contenus documentaires et culturels ;
- soumettre des contributions à HERITIA ;
- examiner, approuver et publier les contributions lorsque le rôle le permet ;
- concevoir et suivre des expéditions ;
- consulter les communautés, les joueurs et leur progression ;
- recevoir des notifications et échanger des messages administratifs ;
- suivre les décisions dans un historique d’activité ;
- administrer les paramètres d’un espace de travail.

HERITIA Admin n’est pas le site public. Le public découvre les contenus et les expériences dans HERITIA Web. L’Admin sert à préparer, contrôler et administrer les informations en amont.

<a id="ecosysteme"></a>
## 2. Comprendre l’écosystème HERITIA

| Élément | Rôle |
|---|---|
| **HERITIA Web** | Interface publique et utilisateur : découverte, exploration, communautés, expéditions et progression culturelle. |
| **HERITIA Admin** | Interface de gestion, de contribution, de validation et d’administration. |
| **HERITIA API** | Service central prévu pour l’authentification, les permissions, les données, les médias et la synchronisation entre les interfaces. |
| **HERITIA Docs** | Source documentaire de l’écosystème pour les contenus historiques, culturels, patrimoniaux et scientifiques. |

Les interfaces HERITIA Web et HERITIA Admin ne s’échangent pas directement leurs données. La synchronisation doit passer par HERITIA API.

Dans la version actuelle :

- les comptes et institutions sont représentés par des données de démonstration ;
- une publication officielle peut être marquée comme destinée à HERITIA Web dans les données locales ;
- aucune synchronisation réelle avec HERITIA Web n’est encore effectuée ;
- les modules publics correspondants de HERITIA Web sont encore en préparation.

```text
Institution / Expert / Communauté
              ↓
      Préparation du contenu
              ↓
            Soumission
              ↓
      Validation centrale HERITIA
              ↓
       Publication officielle
              ↓
    Visibilité publique via HERITIA API
       lorsque la connexion existera
```

<a id="version-actuelle"></a>
## 3. État de la version actuelle

HERITIA Admin fonctionne actuellement comme une démonstration frontend.

Les changements sont conservés localement dans le navigateur utilisé. Ils ne sont pas envoyés à un serveur central. En conséquence :

- un autre navigateur ou appareil ne reçoit pas automatiquement les changements ;
- vider les données du navigateur peut réinitialiser la démonstration ;
- les fichiers sélectionnés ne sont pas téléversés vers un stockage permanent ;
- les e-mails et notifications externes ne sont pas envoyés ;
- les changements de mot de passe et certains contrôles de sécurité sont simulés ;
- HERITIA API reste l’autorité future pour les permissions et les données définitives.

Les modules **Articles**, **Vérifications**, **Musée**, **Parcs nationaux**, **Explorer**, **Chronologie** et **Modération** utilisent actuellement un écran de gestion générique. Ils permettent de tester la recherche, les filtres, la création locale de brouillons, la consultation et certaines transitions de statut, mais ils ne constituent pas encore des outils métier complets.

<a id="connexion"></a>
## 4. Connexion et arrivée dans l’administration

### 4.1 Se connecter

1. Ouvrez la page **Connexion à HERITIA Admin**.
2. Saisissez l’**Adresse e-mail**.
3. Saisissez le **Mot de passe**.
4. Utilisez le bouton avec l’icône d’œil pour afficher ou masquer le mot de passe.
5. Cliquez sur **Se connecter**.

En cas d’échec, un message indique que le compte de démonstration ou le mot de passe est incorrect.

Les identifiants fournis dans l’environnement de démonstration sont réservés au développement et aux essais. Ils ne doivent pas être réutilisés comme identifiants réels ou publiés dans un document public.

> Capture recommandée : page « Connexion à HERITIA Admin » avec les champs Adresse e-mail et Mot de passe.

### 4.2 Ce qui se passe après la connexion

Le système charge :

- l’identité du compte ;
- son ou ses rôles ;
- les permissions associées ;
- les espaces de travail disponibles ;
- le premier espace autorisé à afficher.

L’utilisateur ne choisit pas librement son niveau d’autorité. Les menus et les actions visibles dépendent de l’espace actif et de ses permissions.

Lorsqu’une page protégée a été demandée avant la connexion, l’interface tente d’y revenir après une connexion réussie. Une page non autorisée redirige vers un écran d’accès refusé.

### 4.3 Se déconnecter

Dans la barre latérale développée :

1. descendez sous le profil ;
2. cliquez sur **Se déconnecter** ;
3. confirmez l’action.

La déconnexion est également disponible dans **Paramètres > Sécurité**. Elle supprime la session locale de l’appareil.

<a id="navigation"></a>
## 5. Navigation générale

### 5.1 Barre latérale

La barre latérale affiche uniquement les modules autorisés. Dans l’administration centrale, ils sont regroupés sous des rubriques telles que **Pilotage**, **Conformité**, **Découverte** et **Système**.

- Cliquez sur le nom d’un module pour l’ouvrir.
- Sur ordinateur, utilisez le bouton du bandeau supérieur pour réduire ou déployer la barre.
- En mode réduit, les icônes restent visibles et leur nom apparaît comme information contextuelle.
- Sur mobile, utilisez le bouton de menu pour ouvrir la navigation ; sélectionnez une rubrique ou touchez la zone assombrie pour la fermer.

Le bloc supérieur de la barre latérale indique l’espace de travail actif. Le bloc inférieur affiche le profil et permet d’accéder aux **Paramètres**.

### 5.2 Bandeau supérieur

Le bandeau supérieur contient :

- le bouton d’ouverture ou de réduction de la navigation ;
- le nom de l’espace actif ;
- dans la démonstration, le nombre de permissions actives ;
- la cloche ouvrant le **Centre de notifications** ;
- le compteur des notifications non lues.

### 5.3 Repérage dans une page

Les pages utilisent un titre, une courte description et, sur les écrans de détail, un lien de retour tel que **Contributions**, **Expéditions**, **Joueurs**, **Institutions** ou **Communautés**.

La version actuelle ne comporte pas de fil d’Ariane permanent dans les écrans de production. Pour revenir au niveau précédent, utilisez le lien de retour propre à la page ou le menu principal.

### 5.4 Ordinateur, tablette et mobile

- **Ordinateur** : la barre latérale reste visible et peut être réduite. Les tableaux affichent davantage de colonnes.
- **Tablette** : certains blocs passent sur plusieurs lignes et les tableaux larges peuvent défiler horizontalement.
- **Mobile** : la barre latérale devient un panneau superposé. Les listes se transforment souvent en cartes et les actions passent sous le contenu.
- **Messagerie mobile** : la liste et la conversation sont affichées successivement ; le bouton de retour ramène à la liste.
- **Formulaires longs** : les liens de sections deviennent une rangée horizontale défilante.

### 5.5 Clavier et accessibilité

Les principaux liens, boutons, champs, listes et fenêtres de dialogue sont utilisables au clavier avec `Tab`, `Maj + Tab`, `Entrée` et, selon le contrôle, la barre d’espace. Des indicateurs de focus permettent de repérer l’élément actif.

L’application ne définit actuellement aucun raccourci clavier métier spécifique.

> Capture recommandée : barre latérale développée, bandeau supérieur et sélecteur d’espace de travail.

<a id="roles"></a>
## 6. Rôles et niveaux d’accès

### 6.1 Principe général

```text
Utilisateur
   ↓
Rôle dans un espace
   ↓
Permissions associées
   ↓
Périmètre de l’espace
   ↓
Menus et actions autorisés
```

Un même compte peut avoir plusieurs rôles dans plusieurs espaces. Le rôle actif est celui de l’espace actuellement sélectionné.

### 6.2 Super Admin HERITIA

Le **Super Admin HERITIA** possède le niveau de contrôle le plus élevé dans l’espace central.

Dans la version actuelle, il peut notamment :

- accéder aux modules centraux ;
- voir les utilisateurs de démonstration de tous les espaces ;
- examiner et appliquer les demandes de modification de profils ;
- voir les métadonnées des documents privés lorsque l’écran le prévoit ;
- vérifier, demander une révision ou suspendre une institution ;
- créer des missions pour les administrateurs HERITIA ;
- consulter l’ensemble des missions et de l’historique ;
- examiner, approuver et publier les contributions ;
- piloter les expéditions centrales ;
- consulter les administrateurs HERITIA et leurs permissions effectives.

Limites actuelles : aucun écran complet ne permet encore d’éditer directement les rôles et toutes les permissions, malgré les droits prévus. La suppression définitive des contenus n’est pas proposée dans l’interface.

### 6.3 Admin HERITIA

L’**Admin HERITIA** travaille dans l’administration centrale avec des droits délégués.

Le compte de démonstration actuel peut notamment consulter les modules centraux, gérer les circuits de contenus et d’expéditions, publier après approbation, demander des modifications de profils et traiter ses propres missions.

Il ne dispose pas du contrôle de sécurité global. Il ne peut donc pas :

- approuver lui-même les demandes de modification de profils réservées au Super Admin ;
- créer des missions de gouvernance ;
- consulter les documents privés réservés au Super Admin ;
- modifier directement ses permissions ou celles des autres administrateurs.

### 6.4 Administrateurs institutionnels

Les administrateurs d’école, d’université, de musée et de parc national agissent uniquement dans leur institution.

Fonctions communes actuellement visibles selon les permissions :

- **Vue générale** ;
- **Profil** institutionnel ;
- **Équipe** ;
- **Joueurs** ;
- **Vérification** ;
- **Contenus** ;
- **Contributions** ;
- **Archives** ;
- **Expéditions** ;
- **Messagerie** ;
- **Notifications** ;
- **Paramètres**.

Particularités :

- le musée dispose de rubriques de collections, d’objets et d’expositions, actuellement basées sur le même catalogue générique ;
- le parc dispose de **Patrimoine naturel**, actuellement basé sur l’écran générique des parcs ;
- l’école prépare par défaut des ressources pédagogiques dans l’éditeur de contribution ;
- l’université prépare par défaut des recherches.

Une institution peut créer, modifier, archiver et soumettre ses contenus. Elle ne peut pas s’accorder un droit de publication centrale.

### 6.5 Admin Communauté

L’**Admin Communauté** gère un collectif qui n’est pas nécessairement une institution.

Il peut, selon les permissions actuelles :

- consulter la communauté et ses indicateurs ;
- consulter les membres et joueurs rattachés ;
- créer des défis en brouillon ;
- préparer des contributions communautaires ;
- créer et soumettre des expéditions ;
- accéder à la messagerie, aux notifications et aux paramètres ;
- inviter un compte existant comme administrateur interne.

### 6.6 Enseignants et experts

Le portail Expert est commun aux enseignants, chercheurs, historiens, archéologues et professionnels spécialisés.

Il donne actuellement accès à :

- **Vue générale** ;
- **Profil** ;
- **Contributions** ;
- **Documents** ;
- **Archives** ;
- **Messagerie** ;
- **Notifications** ;
- **Paramètres**.

Les spécialités sont principalement représentées par le rôle et le type de contribution. Il n’existe pas encore d’écran spécialisé distinct pour chaque profession.

Un enseignant ne devient pas automatiquement administrateur d’une école. Un rattachement institutionnel supplémentaire est nécessaire.

> Limitation actuelle : le profil Enseignant possède des permissions de lecture des joueurs et des expéditions dans les données de démonstration, mais ces deux rubriques ne sont pas encore exposées dans le portail Expert.

### 6.7 Utilisateurs standards

Les élèves, étudiants, membres et autres utilisateurs standards restent principalement dans HERITIA Web. Ils ne reçoivent pas automatiquement accès à HERITIA Admin.

<a id="permissions"></a>
## 7. Permissions

Une permission correspond à une action précise, par exemple :

| Permission | Signification |
|---|---|
| `articles.read` | Consulter les contenus et contributions. |
| `articles.create` | Créer un brouillon. |
| `articles.update` | Modifier un brouillon ou un contenu renvoyé en révision. |
| `articles.submit` | Soumettre le contenu à HERITIA. |
| `articles.review` | Commencer l’examen et formuler une décision de révision ou de rejet. |
| `articles.approve` | Approuver une contribution. |
| `articles.publish` | Publier officiellement une contribution approuvée. |

Deux administrateurs peuvent donc voir des interfaces différentes, même s’ils appartiennent à la même organisation.

### 7.1 Permissions par domaine

| Domaine | Permissions présentes | Usage actuel |
|---|---|---|
| Tableau de bord | `dashboard.read` | Ouvrir la Vue générale. |
| Utilisateurs | `users.read`, `users.update` | Consulter les profils et demander une modification traçable. |
| Institutions | `institutions.read`, `institutions.update` | Consulter les institutions et leurs informations. Les décisions sensibles restent limitées au Super Admin. |
| Vérification | `verification.read`, `verification.review` | Consulter la file générique et faire avancer un état de démonstration. |
| Contributions | `articles.read`, `articles.create`, `articles.update`, `articles.submit`, `articles.review`, `articles.approve`, `articles.publish`, `articles.archive`, `articles.delete` | Gérer le circuit éditorial. La suppression définitive n’a pas d’action visible. |
| Archives | `archives.read`, `archives.restore` | Consulter et restaurer les contributions archivées. |
| Expéditions | `expeditions.read`, `expeditions.update`, `expeditions.review`, `expeditions.approve`, `expeditions.publish` | Concevoir et faire progresser une expédition dans son circuit. |
| Communautés et défis | `communities.read`, `communities.moderate`, `challenges.read`, `challenges.create` | Consulter les communautés et créer un défi en brouillon. |
| Joueurs | `players.read` | Consulter les profils et analyses de progression. |
| Messagerie | `messages.read`, `messages.create` | Lire, écrire, répondre, marquer comme important et archiver. |
| Notifications | `notifications.read`, `notifications.update` | Consulter et changer l’état de lecture. |
| Gouvernance | `governance.read`, `governance.manage` | Consulter les missions, messages, activités et administrateurs ; la gestion globale est réservée au Super Admin. |
| Missions | `assignments.read`, `assignments.update`, `assignments.create` | Consulter, commencer, terminer ou créer une mission selon le rôle. |
| Audit | `audit.read` | Consulter et exporter l’historique d’activité. |
| Administrateurs internes | `internal-admins.manage` | Inviter un compte HERITIA existant dans un espace institutionnel ou communautaire. |
| Musée | `museum.read`, `museum.update`, `museum.collections.create`, `museum.collections.update`, `museum.objects.read`, `museum.objects.create`, `museum.objects.update`, `museum.objects.submit` | Permissions prévues pour le catalogue ; l’interface actuelle reste générique. |
| Parc | `parks.read`, `parks.update`, `parks.observations.create`, `parks.observations.submit` | Permissions prévues pour le patrimoine naturel ; l’interface actuelle reste générique. |
| Éducation | `education.content.create`, `education.content.update`, `education.content.submit` | Droits prévus pour les contenus pédagogiques, sans module autonome actuel. |
| Recherche | `research.read`, `research.create`, `research.update`, `research.submit` | Droits prévus pour les recherches, sans module autonome actuel. |
| Explorer et Chronologie | `explorer.read`, `explorer.update`, `chronology.read`, `chronology.update` | Accès aux catalogues génériques correspondants. |
| Modération | `moderation.read`, `moderation.decide` | Consulter et faire avancer la file générique de démonstration. |
| Sécurité et accès | `roles.read`, `roles.update`, `permissions.read`, `permissions.update`, `security.manage` | Droits du Super Admin ; aucun éditeur complet de rôles et permissions n’est encore disponible. |
| Paramètres | `settings.read`, `settings.update` | Consulter et enregistrer les paramètres locaux. |

Le masquage des menus améliore l’expérience utilisateur, mais la sécurité définitive devra être contrôlée par HERITIA API.

<a id="espaces"></a>
## 8. Espaces de travail

Un **espace de travail** est le contexte dans lequel l’administrateur agit. Il peut représenter :

- l’administration centrale HERITIA ;
- une école ;
- une université ;
- un musée ;
- un parc national ;
- une communauté ;
- l’espace personnel d’un expert.

Le changement d’espace modifie :

- le rôle actif ;
- les permissions actives ;
- les menus visibles ;
- les utilisateurs, contributions, joueurs et autres données accessibles ;
- l’adresse de navigation de l’espace.

Il ne change pas l’identité globale du compte.

### Changer d’espace

1. Cliquez sur le bloc portant le nom de l’espace, en haut de la barre latérale.
2. Ouvrez **Changer d’espace de travail**.
3. Sélectionnez un espace autorisé.
4. L’application ouvre automatiquement la Vue générale correspondante.

Vérifiez toujours l’espace actif avant de créer, modifier ou envoyer une donnée.

<a id="tableau-de-bord"></a>
## 9. Vue générale et indicateurs

La **Vue générale** adapte ses indicateurs au type d’espace.

Exemples :

- administration centrale : utilisateurs, éléments en attente d’examen, institutions et alertes ;
- école : équipe, joueurs, expéditions et vérification ;
- université : chercheurs, joueurs, contributions et expéditions ;
- musée : collections, joueurs, contributions et médias à examiner ;
- parc : espèces, joueurs, expéditions et contributions ;
- communauté : membres, joueurs, défis et expéditions ;
- expert : contributions, publications, sources et documents.

Les cartes d’indicateurs sont des liens lorsqu’une destination existe. Elles peuvent ouvrir une liste ou une vue filtrée.

Le bloc **Travail prioritaire** présente des éléments de démonstration en attente. Le bloc **Contexte actif** rappelle l’espace, son périmètre et les rôles actifs.

Dans l’administration centrale, la page rappelle également le circuit de gouvernance et présente un aperçu d’institutions, d’expéditions et de communautés.

Tous les chiffres actuels sont des données de démonstration.

> Capture recommandée : Vue générale de l’administration centrale avec les indicateurs et le bloc de gouvernance.

<a id="utilisateurs"></a>
## 10. Utilisateurs

### 10.1 Consulter les utilisateurs

La page **Utilisateurs** permet de :

- rechercher par nom, adresse publique, rôle, institution ou espace ;
- filtrer par type de profil, statut et espace ;
- consulter le rôle, l’institution, le statut et la dernière activité ;
- ouvrir la fiche détaillée d’un utilisateur.

Un espace institutionnel ne voit que les profils de son périmètre. L’administration centrale voit les profils de tous les espaces de démonstration.

La fiche peut afficher le type de profil, le rôle, l’institution, l’espace, les dates d’inscription et d’activité, ainsi que les groupes autorisés. Les documents privés sont visibles uniquement au Super Admin lorsqu’ils existent ; pour les autres profils, la zone reste restreinte.

### 10.2 Création des comptes

Les comptes standards ne sont pas créés manuellement depuis HERITIA Admin. Ils proviennent du parcours de compte prévu dans HERITIA Web, puis sont rattachés à un espace et à des permissions.

### 10.3 Demander une modification

Dans l’administration centrale, un administrateur disposant de `users.update` peut demander une modification d’un champ public :

1. ouvrez **Utilisateurs** ;
2. cliquez sur **Demander une modification** ;
3. choisissez **Titre public**, **Institution** ou **Présentation publique** ;
4. saisissez la valeur proposée ;
5. fournissez une justification d’au moins 20 caractères ;
6. cliquez sur **Envoyer au Super Admin**.

Le bouton **Demandes** affiche les demandes et leur statut. Seul le Super Admin peut actuellement les approuver ou les rejeter. Une approbation applique la valeur prise en charge et ajoute une entrée à l’historique.

<a id="institutions"></a>
## 11. Institutions

### 11.1 Liste et recherche

Dans l’administration centrale, la page **Institutions** permet de :

- rechercher par nom, adresse ou numéro d’enregistrement ;
- filtrer par type et statut ;
- consulter les cartes des écoles, universités, musées, parcs nationaux et communautés enregistrées ;
- voir les nombres de membres, contenus, expéditions et administrateurs.

Dans un espace institutionnel, cette page devient le **Profil** de l’institution active.

### 11.2 Fiche d’une institution

La fiche affiche :

- le type et le statut ;
- la description ;
- l’adresse ;
- le numéro d’enregistrement ;
- l’année de fondation ;
- la boîte postale ;
- les contacts publics ;
- le site web ;
- la dernière activité ;
- des indicateurs de membres, contenus, expéditions et administrateurs.

Les documents légaux sont séparés des données publiques. Le Super Admin peut voir leurs noms et statuts. Les autres profils reçoivent seulement une indication d’accès restreint.

Le Super Admin peut **Vérifier**, **Demander une révision** ou **Suspendre** l’institution. La suspension demande confirmation.

### 11.3 Création d’une institution

Il n’existe pas de bouton de création directe dans l’écran réel. Les institutions doivent provenir du parcours prévu dans HERITIA Web, puis être examinées dans l’Admin.

<a id="contributions"></a>
## 12. Contributions

Le module **Contributions** porte le circuit éditorial détaillé et traçable. Il est distinct du catalogue générique **Articles**.

### 12.1 Liste des contributions

La liste permet de :

- rechercher par titre, auteur, catégorie ou espace ;
- filtrer par statut ;
- filtrer par type de contenu ;
- ouvrir le détail ;
- modifier un brouillon autorisé ;
- soumettre un brouillon ;
- archiver un élément encore modifiable lorsque la permission le permet.

Dans un espace institutionnel, communautaire ou expert, seules les contributions de cet espace sont affichées. L’administration centrale voit toutes les provenances.

### 12.2 Types de contribution disponibles

- Article ;
- Objet de musée ;
- Recherche ;
- Ressource pédagogique ;
- Observation de parc ;
- Fiche patrimoniale ;
- Récit ;
- Archive ;
- Patrimoine naturel ;
- Expédition ;
- Contribution communautaire ;
- Événement ;
- Reportage multimédia.

### 12.3 Créer une contribution

1. Ouvrez **Contributions**.
2. Cliquez sur **Nouvelle contribution**.
3. Remplissez les sections de l’éditeur.
4. Cliquez sur **Enregistrer le brouillon**.
5. Contrôlez la fiche détaillée créée.
6. Cliquez sur **Soumettre à HERITIA** lorsque le contenu est prêt.

L’enregistrement et la soumission sont deux actions différentes. Un brouillon enregistré reste privé.

### 12.4 Sections de l’éditeur

#### Identité et classification

- titre et sous-titre ;
- identifiant d’URL ;
- type de contenu ;
- catégorie et sous-catégorie ;
- lieu ;
- période historique ;
- date du contenu ;
- langue : français, anglais, swahili ou lingala.

#### Contenu éditorial

- description courte ;
- description complète ;
- mots-clés de recherche.

#### Sources, références et médias

- sources, une par ligne ;
- références, une par ligne ;
- un lien externe avec son libellé ;
- fichiers médias multiples.

Les fichiers sont classés comme image, vidéo, audio, PDF ou document. Dans la version actuelle, seuls leur nom, leur type et leur taille sont conservés localement. Aucun téléversement permanent n’est effectué.

#### Connexions à l’écosystème

Une contribution peut être reliée à Explorer, Chronologie, Musée, Parc, Carte, Expédition, Quiz, Communauté, Gardien, Passeport ou Badge. Elle peut également être autorisée pour un usage dans les quiz ou les expéditions.

#### Paramètres de publication

- portée locale, institutionnelle, régionale, nationale ou mondiale ;
- date souhaitée de publication ;
- date souhaitée de retrait ;
- notes internes.

Ces paramètres préparent la décision. Ils ne donnent pas au contributeur le droit de publier.

### 12.5 Page de détail

La page de détail comporte quatre onglets :

- **Vue d’ensemble** : contenu, classification, connexions, sources, références et liens ;
- **Médias** : liste des fichiers joints ;
- **Historique** : événements du circuit dans l’ordre chronologique ;
- **Notes d’examen** : commentaires conservés lors des décisions.

Le panneau latéral rappelle la source, l’auteur, le lieu, les dates et la responsabilité de provenance. Après publication, il identifie aussi l’administrateur ayant publié.

Il n’existe pas de bouton **Aperçu** distinct : la page de détail constitue actuellement l’aperçu complet après enregistrement.

> Capture recommandée : fiche détaillée d’une contribution avec les onglets, la provenance et la zone de validation centrale.

<a id="validation"></a>
## 13. Validation et publication

### 13.1 Règle centrale

```text
Brouillon produit par la source
             ↓
         Soumission
             ↓
  Examen par HERITIA Admin
       ↙      ↓       ↘
 Révision   Rejet   Approbation
                        ↓
            Publication officielle HERITIA
```

La validation et la publication n’effacent jamais la provenance. Le système conserve séparément :

- la source et l’auteur d’origine ;
- la personne ayant soumis ;
- la personne ayant validé ;
- la personne ayant publié.

### 13.2 File « Validation des contenus »

La page permet de rechercher une contribution et de filtrer les statuts **Soumise**, **En cours d’examen**, **Approuvée**, **Rejetée** et **Publiée**.

Chaque ligne indique l’auteur, l’institution, la priorité, l’examinateur et le statut. Cliquez sur **Examiner** pour ouvrir la fiche complète.

### 13.3 Prendre une décision

- **Soumise** : cliquez sur **Commencer l’examen**.
- **En cours d’examen** : ajoutez si nécessaire une note, puis choisissez **Approuver**, **Demander une révision** ou **Rejeter**.
- **Approuvée** : cliquez sur **Publier officiellement**.

Dans la fiche détaillée actuellement utilisée, la note est facultative. L’ancien écran de validation conservé dans le projet prévoyait une raison et un commentaire obligatoires, mais ce formulaire n’est pas celui relié à la route actuelle.

### 13.4 Révision demandée

Le contributeur reçoit une notification. Il peut :

1. ouvrir sa contribution ;
2. consulter les **Notes d’examen** ;
3. cliquer sur **Modifier le brouillon** ;
4. corriger les informations ;
5. enregistrer ;
6. cliquer sur **Soumettre à HERITIA**.

### 13.5 Publication et HERITIA Web

La publication marque le contenu comme publication officielle HERITIA et comme destiné à être visible sur le Web. Dans la démonstration actuelle, cette visibilité est seulement enregistrée localement : elle n’alimente pas encore réellement HERITIA Web.

> Capture recommandée : file « Validation des contenus » filtrée sur les contributions soumises.

<a id="expeditions"></a>
## 14. Expéditions

### 14.1 Liste et indicateurs

La page **Expéditions** présente :

- le nombre d’expéditions visibles ;
- le nombre d’éléments à valider ;
- le nombre total de participants ;
- le nombre total d’étapes ;
- une recherche par titre, lieu, catégorie ou organisateur.

Chaque carte affiche les dates, la durée, le nombre de places, les points, la source, l’organisateur, la difficulté, le mode et le statut.

### 14.2 Créer une expédition

1. Cliquez sur **Nouvelle expédition**.
2. Remplissez **Informations essentielles** : titre, catégorie, type, difficulté, mode, lieu, durée, public, capacité, couverture et description.
3. Définissez le **Calendrier et inscriptions**.
4. Renseignez les **Conditions** : niveau, âge, expédition ou quiz requis, Passeport, badge, connaissances et adhésion institutionnelle.
5. Construisez le **Parcours et point de contrôle**.
6. Définissez les **Récompenses de fin**.
7. Cliquez sur **Enregistrer le brouillon**.

### 14.3 Parcours

Une étape peut comporter :

- un titre et une description ;
- un lieu et des coordonnées ;
- une référence de carte et de lieu ;
- un contenu pédagogique ;
- une tâche ;
- un quiz ;
- un média ;
- un point de contrôle ;
- une récompense ;
- une condition de déverrouillage.

> Limitation actuelle : l’éditeur permet de saisir ou modifier une première étape complète. Le modèle de données accepte plusieurs étapes, mais aucun bouton d’ajout de nouvelles étapes n’est encore disponible.

### 14.4 Détail, participants et analyses

La page de détail comporte :

- **Parcours** : description et étapes ;
- **Participants** : statut, progression, points de passage et moyenne aux quiz ;
- **Analyses** : taux de réussite, progression moyenne, points de passage atteints et score moyen aux quiz.

Elle affiche également les conditions d’accès et les récompenses finales : points, progression, badge et tampon du Passeport culturel.

### 14.5 Circuit de validation

- L’espace source crée et soumet le brouillon.
- HERITIA commence l’examen.
- HERITIA approuve.
- HERITIA publie.

La version actuelle ne propose pas encore, pour les expéditions, d’action visible de demande de révision, de rejet ou d’archivage.

> Capture recommandée : page de détail d’une expédition avec les onglets Parcours, Participants et Analyses.

<a id="communautes"></a>
## 15. Communautés et défis

### 15.1 Communautés

La page **Communautés** affiche :

- le territoire et le thème ;
- le statut actif ou inactif ;
- les membres et membres actifs ;
- les défis et expéditions ;
- l’engagement hebdomadaire ;
- la dernière activité.

L’administration centrale voit toutes les communautés. Un espace communautaire ne voit que sa propre communauté.

La fiche d’une communauté présente les défis, leur public, leur progression collective, l’activité récente, le taux d’engagement, les membres récents, les contributions et les signalements agrégés.

### 15.2 Créer un défi

Avec la permission `challenges.create` :

1. cliquez sur **Créer un défi** ;
2. saisissez le titre ;
3. ajoutez la description ;
4. précisez le public ;
5. cliquez sur **Créer le brouillon**.

Le défi reste en brouillon. Il n’existe pas encore d’écran complet pour régler les dates, la difficulté, les récompenses, les invitations ou activer le défi.

### 15.3 Actions encore indisponibles

Les boutons **Écrire aux membres**, **Notifier** et **Voir les contributions** visibles sur certaines cartes communautaires ne déclenchent pas encore de parcours dédié. Utilisez la rubrique **Messagerie** pour les échanges individuels et **Contributions** pour consulter les contenus du périmètre.

<a id="joueurs"></a>
## 16. Joueurs, quiz, badges et Passeport culturel

### 16.1 Liste des joueurs

La page **Joueurs** permet de rechercher par joueur, rôle, institution ou groupe. Les joueurs visibles sont limités à l’espace actif ; l’administration centrale voit tous les profils de démonstration.

Les cartes affichent :

- le niveau et son avancement ;
- la moyenne aux quiz ;
- le nombre d’expéditions terminées ;
- le nombre de badges.

### 16.2 Centre de progression

Cliquez sur **Ouvrir le centre de progression** pour consulter :

- le score total ;
- les performances aux quiz par catégorie ;
- les expéditions terminées et actives ;
- l’évolution mensuelle de l’activité ;
- la série de jours actifs ;
- les tampons, régions et périodes du Passeport culturel ;
- les badges et réussites ;
- une synthèse descriptive de performance.

La page est en lecture seule.

### 16.3 Progression estimée

L’indicateur **Progression explicable** est une estimation locale fondée sur le niveau, les résultats aux quiz, les expéditions et les réussites enregistrées. Il ne s’agit ni d’une intelligence artificielle ni d’une prédiction scientifique.

Le **Gardien de la Mémoire** pourra ultérieurement enrichir l’accompagnement, mais aucune analyse de ce type n’est active dans l’Admin actuel.

### 16.4 Quiz, badges et Passeport

Ces éléments sont visibles dans les contributions, les expéditions et les profils de joueurs. Il n’existe pas encore de module administratif autonome permettant de créer tous les quiz, badges ou passeports.

> Capture recommandée : centre de progression d’un joueur avec les graphiques et le Passeport culturel.

<a id="notifications"></a>
## 17. Notifications

Le **Centre de notifications** affiche le nombre d’éléments non lus et permet de :

- rechercher dans les notifications ;
- filtrer sur **Toutes**, **Non lues** ou **Lues** ;
- filtrer par catégorie ;
- marquer une notification comme lue ou non lue ;
- utiliser **Tout marquer comme lu** ;
- cliquer sur **Ouvrir** lorsqu’une ressource associée existe.

### Types présents

| Type | Exemple de déclencheur | Action recommandée |
|---|---|---|
| Contribution | Une source soumet un contenu. | Ouvrir la file de validation ou suivre son statut. |
| Examen | HERITIA commence l’examen. | Consulter la fiche et l’historique. |
| Révision demandée | Une correction est requise. | Lire la note, corriger et soumettre à nouveau. |
| Approbation | Une contribution est validée. | Préparer ou effectuer la publication si autorisé. |
| Publication | Le contenu est publié. | Vérifier la fiche et la provenance. |
| Rejet | La contribution est refusée. | Lire la décision et archiver si nécessaire. |
| Vérification | Un dossier change d’état. | Consulter la rubrique Vérification. |
| Mission | Une tâche est attribuée. | Ouvrir Gouvernance > Missions. |
| Message | Un message administratif est reçu. | Ouvrir la conversation et répondre. |
| Permission | Une invitation ou demande d’accès évolue. | Vérifier le périmètre concerné. |
| Expédition | Une expédition change de statut. | Ouvrir l’expédition. |
| Joueur | Une activité collective ou un défi évolue. | Consulter le périmètre concerné. |
| Espace | Une modification concerne l’espace. | Contrôler le contexte actif. |
| Sécurité / Système | Une information technique ou sensible est signalée. | Vérifier les paramètres et contacter un responsable si nécessaire. |

Les notifications sont limitées aux comptes et espaces autorisés. Elles ne remplacent pas l’historique d’audit.

<a id="messagerie"></a>
## 18. Messagerie

La page **Messagerie** comporte les dossiers :

- **Boîte de réception** ;
- **Envoyés** ;
- **Non lus** ;
- **Importants** ;
- **Archivés**.

### 18.1 Envoyer un message

1. Cliquez sur **Nouveau message**.
2. Choisissez un destinataire accessible dans le périmètre.
3. Saisissez l’objet et le message.
4. Choisissez une priorité : normale, haute ou urgente.
5. Ajoutez éventuellement une ressource associée.
6. Cliquez sur **Envoyer**.

L’envoi crée une notification pour le destinataire et une entrée dans l’historique d’activité.

### 18.2 Répondre

1. Ouvrez une conversation.
2. Lisez le fil complet.
3. Saisissez le texte dans la zone de réponse.
4. Cliquez sur **Répondre**.

La réponse reste dans le même fil et identifie les messages envoyés par **Vous**.

### 18.3 Organiser les conversations

- Utilisez le drapeau pour ajouter ou retirer une conversation des **Importants**.
- Utilisez l’icône d’archive pour la déplacer dans **Archivés**.
- L’ouverture d’un fil marque comme lus les messages reçus non encore consultés.

La messagerie est simulée localement et n’est pas un service de discussion en temps réel.

<a id="gouvernance"></a>
## 19. Gouvernance, missions et administrateurs centraux

La rubrique **Gouvernance** est propre à l’administration centrale. Elle rappelle la relation entre le Super Admin, les Admins HERITIA et la validation centrale.

### 19.1 Missions

Une mission comporte :

- un titre et une description ;
- un auteur ;
- un administrateur responsable ;
- une priorité ;
- une échéance éventuelle ;
- une ressource associée ;
- un statut.

Le Super Admin peut cliquer sur **Créer une mission**. La création génère automatiquement un message, une notification et un événement d’historique.

L’administrateur assigné peut cliquer sur **Commencer**, puis **Terminer**. Les statuts présents sont **Attribuée**, **En cours**, **Terminée** et **Annulée** ; l’interface actuelle n’affiche pas d’action d’annulation.

### 19.2 Messages de gouvernance

L’onglet **Messages** de Gouvernance affiche une liste simplifiée. Pour les dossiers, les fils de discussion, les réponses, les éléments importants et les archives, utilisez la rubrique principale **Messagerie**.

### 19.3 Historique d’activité

L’onglet **Historique d’activité** présente les événements avec leur acteur, ressource, espace, date et métadonnées.

### 19.4 Administrateurs HERITIA

L’onglet **Administrateurs** affiche les Super Admins et Admins HERITIA, leur nombre de permissions et leur périmètre.

Dans la version actuelle, cette vue est informative : même le Super Admin ne dispose pas encore ici d’un formulaire complet d’édition des permissions centrales.

<a id="archives"></a>
## 20. Archives

La page **Archives** contient les contributions dont le statut est **Archivé**.

Elle permet actuellement de :

- rechercher par titre, catégorie ou auteur ;
- voir l’auteur, l’espace, la date d’archivage et le statut précédent ;
- ouvrir la fiche complète ;
- restaurer l’élément avec `archives.restore`.

La restauration replace la contribution dans son statut précédent lorsqu’il est connu, sinon en brouillon.

### Archive ou suppression

- **Archiver** conserve la donnée, sa provenance, son statut précédent et son historique, mais la retire du flux actif.
- **Supprimer** est une action destructive. Aucun bouton de suppression définitive n’est disponible dans l’interface actuelle.

Le composant d’archives actuellement relié à la navigation offre une recherche simple. Un écran plus riche avec filtres par catégorie, type, auteur, espace et date existe dans le projet, mais n’est pas la version utilisée par les routes actuelles.

<a id="audit"></a>
## 21. Historique d’activité et audit

La page **Audit**, dont le titre visible est **Historique d’activité**, est accessible aux profils autorisés.

Elle permet de :

- rechercher par acteur, action, ressource ou espace ;
- filtrer par action ;
- filtrer par espace ;
- consulter la date, l’acteur, la ressource, le type et les métadonnées ;
- exporter la vue filtrée en fichier CSV.

Pour un espace non central, l’historique est limité aux espaces auxquels le compte appartient. L’administration centrale voit l’ensemble des événements de démonstration.

Exemples d’événements : création, modification, soumission, examen, approbation, publication, archivage, restauration, message, mission, invitation d’administrateur et demande de modification d’utilisateur.

<a id="autres-modules"></a>
## 22. Autres modules de contenu

Plusieurs rubriques utilisent le même écran générique de démonstration :

- **Articles** ;
- **Vérifications** ;
- **Musée** ;
- **Parcs nationaux** ;
- **Explorer** ;
- **Chronologie** ;
- **Modération**.

Selon la permission, cet écran permet de :

- consulter trois indicateurs ;
- rechercher et filtrer par catégorie ;
- ouvrir une fiche résumée ;
- créer un brouillon local avec titre, catégorie et description ;
- utiliser **Faire avancer le circuit** ;
- archiver un élément ;
- simuler un export de métadonnées ;
- réinitialiser les données de démonstration.

Ces écrans ne proposent pas encore les formulaires métier détaillés annoncés dans l’ancienne spécification. Les **Contributions** constituent le circuit le plus complet pour la création et la validation documentaire.

La rubrique **Vérifications** affiche des dossiers et leurs métadonnées, mais ne télécharge ni n’ouvre le contenu réel des justificatifs privés.

<a id="parametres"></a>
## 23. Paramètres

La page **Paramètres** adapte ses sections au type d’espace.

### 23.1 Profil

Elle permet d’enregistrer localement :

- le nom public ;
- le titre ou domaine ;
- l’e-mail public ;
- le site professionnel ;
- la biographie.

Le bouton **Changer l’image** simule le téléversement. Aucune image n’est envoyée vers un serveur.

### 23.2 Institution

Visible pour les écoles, universités, musées et parcs nationaux, cette section contient :

- l’adresse publique ;
- le numéro d’enregistrement ;
- la boîte postale ;
- le téléphone ;
- l’année de fondation ;
- les liens externes ;
- les références d’images ;
- la description publique.

Les changements restent locaux à la démonstration et ne modifient pas automatiquement la fiche centrale de l’institution.

### 23.3 Sécurité

La section affiche le statut de la session locale. Le changement de mot de passe est une simulation : aucun mot de passe saisi n’est conservé. La rotation des jetons, leur révocation et l’authentification multifacteur dépendront de HERITIA API.

### 23.4 Informations sensibles

Cette section présente uniquement les métadonnées des justificatifs privés. Ces documents sont en lecture seule et ne sont jamais affichés publiquement.

### 23.5 Notifications

Les préférences disponibles sont :

- résumé par e-mail ;
- circuit des contributions ;
- sécurité du compte.

Le résumé par e-mail ne sera envoyé qu’après connexion d’un service de messagerie.

### 23.6 Vérification

Cette section récapitule le statut du compte, les pièces reçues et la validation centrale. Elle est en lecture seule. Seule l’administration centrale peut prendre les décisions de vérification prévues.

### 23.7 Préférences

L’utilisateur peut enregistrer :

- Français ou Anglais ;
- le fuseau horaire Afrique/Kinshasa, Afrique/Nairobi ou UTC ;
- une densité confortable ou compacte.

Le français reste la langue complète de l’interface. Le choix de l’anglais et la densité sont actuellement mémorisés comme préférences de démonstration, sans traduction ni transformation complète de l’interface.

> Capture recommandée : Paramètres d’un espace institutionnel avec la navigation des sections.

<a id="administrateurs-internes"></a>
## 24. Administrateurs internes

La section **Administrateurs** est disponible pour les institutions et les communautés.

### Inviter un administrateur

1. Ouvrez **Paramètres > Administrateurs**.
2. Cliquez sur **Inviter un administrateur**.
3. Choisissez un compte HERITIA existant.
4. Sélectionnez un rôle prédéfini :
   - **Éditeur de contenus** ;
   - **Gestionnaire des membres** ;
   - **Administrateur des opérations**.
5. Cliquez sur **Envoyer l’invitation**.

L’invitation ajoute le compte avec un périmètre limité à l’espace, génère une notification et crée une entrée d’historique.

Ajouter un administrateur interne ne crée jamais un nouveau compte utilisateur.

La liste affiche le nom, le titre, l’adresse publique ou protégée, le rôle, le périmètre, le nombre de permissions et le statut.

> Limitation actuelle : aucun bouton ne permet encore de retirer un administrateur interne, de suspendre son accès ou de modifier individuellement ses permissions depuis cet écran.

<a id="securite"></a>
## 25. Sécurité et données sensibles

Respectez les principes suivants :

- ne partagez jamais les identifiants de démonstration comme identifiants de production ;
- ne placez pas de donnée sensible dans une description publique, une contribution ou un message non prévu à cet effet ;
- vérifiez l’espace actif avant toute action ;
- ne considérez pas le masquage d’un bouton comme une sécurité serveur ;
- réservez les documents d’identité, diplômes, certificats et documents légaux aux zones de vérification ;
- utilisez l’archivage plutôt que la suppression lorsque la conservation est requise ;
- confirmez les actions sensibles lorsqu’une boîte de dialogue le demande.

Dans la version actuelle, les données sont locales au navigateur et destinées aux essais. N’utilisez pas de vrais secrets ou documents confidentiels.

<a id="workflows"></a>
## 26. Workflows principaux

### 26.1 Contribution

```text
Création
   ↓
Brouillon
   ↓
Soumission
   ↓
En cours d’examen
   ├──→ Révision demandée ──→ Correction ──→ Nouvelle soumission
   ├──→ Rejeté
   └──→ Approuvé
             ↓
          Publié

Brouillon / Révision / Soumis / Examen / Approuvé / Rejeté / Publié
             ↓
          Archivé
             ↓
          Restauré vers le statut précédent
```

### 26.2 Message

```text
Message reçu
    ↓
Ouverture du fil
    ↓
Lecture automatique
    ↓
Réponse
    ↓
Conversation conservée
```

### 26.3 Expédition

```text
Créer
  ↓
Configurer informations, calendrier et conditions
  ↓
Définir la première étape et les récompenses
  ↓
Enregistrer le brouillon
  ↓
Soumettre
  ↓
Examen HERITIA
  ↓
Approbation
  ↓
Publication
```

### 26.4 Modification d’un utilisateur

```text
Ouvrir Utilisateurs
   ↓
Demander une modification
   ↓
Proposer une valeur et justifier
   ↓
Examen du Super Admin
   ├──→ Rejet
   └──→ Approbation et application
```

### 26.5 Mission

```text
Création par le Super Admin
   ↓
Attribution + message + notification
   ↓
Commencer
   ↓
En cours
   ↓
Terminer
```

<a id="cas-pratiques"></a>
## 27. Cas pratiques

### Cas 1 — Soumettre une contribution depuis un musée

1. Vérifiez que l’espace du musée est actif.
2. Ouvrez **Contributions**.
3. Cliquez sur **Nouvelle contribution**.
4. Choisissez le type **Objet de musée** ou un autre type approprié.
5. Renseignez le titre, la classification, le contenu et le lieu.
6. Ajoutez les sources, références et médias.
7. Sélectionnez les connexions HERITIA utiles.
8. Enregistrez le brouillon.
9. Relisez la page de détail.
10. Cliquez sur **Soumettre à HERITIA**.
11. Suivez le statut dans la liste et les notifications.

### Cas 2 — Valider une contribution en tant qu’Admin HERITIA

1. Ouvrez **Validation**.
2. Recherchez la contribution.
3. Cliquez sur **Examiner**.
4. Contrôlez la provenance, l’auteur, le contenu, les sources, les références, les médias et l’historique.
5. Cliquez sur **Commencer l’examen**.
6. Approuvez, demandez une révision ou rejetez.
7. Une fois la contribution approuvée, cliquez sur **Publier officiellement** si vous possédez le droit de publication.

### Cas 3 — Créer une expédition culturelle

1. Ouvrez **Expéditions**.
2. Cliquez sur **Nouvelle expédition**.
3. Définissez les informations, dates, inscriptions et audience.
4. Ajoutez les prérequis éventuels.
5. Décrivez la première étape, son quiz, son média, sa tâche et son point de contrôle.
6. Définissez les points, le badge, le titre et le tampon du Passeport culturel.
7. Enregistrez le brouillon.
8. Contrôlez la page de détail.
9. Soumettez à HERITIA.

### Cas 4 — Répondre à un message

1. Ouvrez **Messagerie**.
2. Choisissez **Boîte de réception** ou **Non lus**.
3. Ouvrez la conversation.
4. Lisez le fil et la ressource associée.
5. Saisissez votre réponse.
6. Cliquez sur **Répondre**.

### Cas 5 — Consulter la progression d’un élève ou membre

1. Activez l’espace autorisé.
2. Ouvrez **Joueurs**.
3. Recherchez le nom, le groupe ou l’institution.
4. Cliquez sur **Ouvrir le centre de progression**.
5. Consultez les quiz, l’activité, les expéditions, les badges et le Passeport culturel.
6. Interprétez la progression estimée comme une indication locale, et non comme une prédiction.

<a id="bonnes-pratiques"></a>
## 28. Bonnes pratiques et erreurs à éviter

### Bonnes pratiques

- Vérifiez l’espace actif avant toute création ou décision.
- Renseignez une description précise et compréhensible.
- Citez les sources et séparez-les des références complémentaires.
- Utilisez des médias documentés et dont la provenance est connue.
- Relisez le contenu dans la page de détail avant soumission.
- Utilisez les notes d’examen pour expliquer les corrections attendues.
- Conservez la source d’origine, même après validation HERITIA.
- Archivez lorsqu’une donnée doit rester traçable.
- Utilisez la messagerie pour les échanges et l’audit pour la preuve d’une action.
- Limitez chaque administrateur interne au rôle nécessaire.

### Erreurs à éviter

- Confondre **Approuver** et **Publier**.
- Soumettre sans sources suffisantes.
- Ajouter un document privé comme média public.
- Modifier le mauvais espace de travail.
- Considérer un brouillon enregistré comme soumis.
- Considérer une préférence locale comme une configuration serveur.
- Créer une expédition sans dates, audience ou point de contrôle.
- Présenter l’estimation de progression comme une analyse par intelligence artificielle.
- Utiliser les écrans génériques comme s’ils couvraient déjà tout le métier annoncé.

<a id="tableaux-recapitulatifs"></a>
## 29. Tableaux récapitulatifs

### 29.1 Accès principaux par rôle

| Rôle | Portée | Modules principaux réellement exposés | Publication centrale | Gestion des utilisateurs | Gestion des permissions |
|---|---|---|---|---|---|
| Super Admin HERITIA | Toute la plateforme de démonstration | Tous les modules centraux, gouvernance, validation, audit | Oui | Consultation, demandes et décisions | Droits prévus, mais éditeur complet absent |
| Admin HERITIA | Administration centrale selon délégation | Modules centraux, validation, expéditions, communautés, audit | Oui dans le compte de démonstration actuel | Consultation et demandes de modification | Non |
| Admin École | Son école | Profil, équipe, joueurs, vérification, contenus, contributions, archives, expéditions, messages, notifications, paramètres | Non | Membres du périmètre en lecture | Administrateurs internes prédéfinis |
| Admin Université | Son université | Même base institutionnelle, avec contributions de recherche | Non | Membres du périmètre en lecture | Administrateurs internes prédéfinis |
| Admin Musée | Son musée | Base institutionnelle, collections, objets, expositions | Non | Membres du périmètre en lecture | Administrateurs internes prédéfinis |
| Admin Parc national | Son parc | Base institutionnelle et patrimoine naturel | Non | Membres du périmètre en lecture | Administrateurs internes prédéfinis |
| Admin Communauté | Sa communauté | Communauté, membres, joueurs, défis, contributions, expéditions, messages, notifications, paramètres | Non | Membres du périmètre en lecture | Administrateurs internes prédéfinis |
| Enseignant | Espace Expert actuel | Profil, contributions, documents, archives, messages, notifications, paramètres | Non | Pas de gestion institutionnelle automatique | Non |
| Chercheur, historien, archéologue et autres experts | Espace Expert personnel | Profil, contributions, documents, archives, messages, notifications, paramètres | Non | Non | Non |

### 29.2 Statuts des contributions

| Statut | Signification |
|---|---|
| Brouillon | Travail enregistré mais non soumis. |
| Soumis | Envoyé à HERITIA pour examen. |
| En cours d’examen | Un administrateur HERITIA analyse la contribution. |
| Révision demandée | La source doit corriger puis soumettre à nouveau. |
| Rejeté | HERITIA n’a pas retenu la contribution dans sa version actuelle. |
| Approuvé | Le contenu est validé mais pas encore publié. |
| Publié | Publication officielle enregistrée par HERITIA. |
| Archivé | Retiré du flux actif tout en restant conservé. |

### 29.3 Autres statuts utiles

| Domaine | Statuts présents |
|---|---|
| Compte | Actif, Vérification en attente, Vérifié, Révision demandée, Suspendu |
| Institution | En attente, Vérifiée, Révision demandée, Suspendue |
| Vérification | Examen en attente, Vérifié, Révision demandée, Rejeté |
| Mission | Attribuée, En cours, Terminée, Annulée |
| Expédition — circuit | Brouillon, Soumise, En cours d’examen, Approuvée, Publiée, Révision demandée, Rejetée, Archivée |
| Expédition — période | À venir, En cours, Terminée |
| Participant | Inscrit, En cours, Terminé |
| Défi | Brouillon, Actif, Terminé |

<a id="depannage"></a>
## 30. Résolution des problèmes courants

### Je ne vois pas une rubrique

Vérifiez l’espace actif et vos permissions. Si la rubrique reste absente, votre rôle ne l’expose pas actuellement.

### Une adresse ouvre « Accès non autorisé »

La page demande une permission absente du rôle actif. Revenez à la Vue générale ou changez vers un espace autorisé.

### Mes changements ne sont pas visibles sur un autre appareil

La démonstration conserve les changements dans le navigateur courant. La synchronisation multi-appareils dépendra de HERITIA API.

### Un fichier sélectionné n’est pas envoyé

Le téléversement est simulé. Seules les métadonnées du fichier sont conservées localement.

### Je ne retrouve pas un contenu

Contrôlez la recherche, les filtres, l’espace actif et le statut. Un contenu archivé se trouve dans **Archives** et non dans la liste active.

### Un indicateur du tableau de bord semble fixe

Les indicateurs sont alimentés par des données de démonstration. Certains chiffres sont des exemples statiques, même lorsque la carte ouvre un module réel.

### Je ne peux pas ajouter plusieurs étapes à une expédition

L’éditeur actuel prend en charge une première étape. La gestion visuelle de plusieurs étapes n’est pas encore disponible.

### La langue anglaise est sélectionnée mais l’interface reste en français

La préférence est enregistrée, mais la traduction complète de l’interface n’est pas encore connectée.

### Les données ont été réinitialisées

La suppression des données du navigateur ou l’utilisation de **Réinitialiser** dans un module générique peut restaurer les données initiales de démonstration.

<a id="faq"></a>
## 31. FAQ

### Pourquoi je ne vois pas le bouton Publier ?

La contribution doit être approuvée, l’espace actif doit être l’administration centrale et le rôle doit posséder `articles.publish`.

### Pourquoi certaines informations sont-elles en lecture seule ?

Les statuts de vérification, documents privés et décisions sensibles sont protégés. Ils ne peuvent être modifiés que dans les écrans et par les rôles prévus.

### Pourquoi ne vois-je pas tous les utilisateurs ?

La liste est limitée à l’espace actif. Seule l’administration centrale voit l’ensemble des profils de démonstration.

### Pourquoi ne puis-je pas créer une institution ?

Les institutions proviennent du parcours HERITIA Web. L’Admin sert à les examiner et les administrer, pas à créer arbitrairement leur compte.

### Comment changer d’espace de travail ?

Ouvrez le sélecteur situé en haut de la barre latérale, puis choisissez un espace autorisé.

### Comment savoir si ma contribution est publiée ?

Son badge affiche **Publié** et sa fiche contient le panneau **Publication officielle** avec le nom et la date du responsable HERITIA.

### Une institution peut-elle publier directement ?

Non dans les rôles institutionnels actuels. Elle crée et soumet ; HERITIA valide et publie.

### Ajouter un administrateur interne crée-t-il un compte ?

Non. Il faut sélectionner un compte HERITIA existant.

### Puis-je supprimer définitivement une contribution ?

Aucun bouton de suppression définitive n’est actuellement disponible. Utilisez l’archivage lorsque cela correspond au besoin.

### Les données publiées sont-elles déjà visibles dans HERITIA Web ?

Non. La version actuelle simule l’état de publication localement. La visibilité réelle nécessitera HERITIA API et l’intégration du module public.

<a id="glossaire"></a>
## 32. Glossaire

| Terme | Définition |
|---|---|
| HERITIA | Écosystème numérique consacré à la découverte, la transmission et la valorisation du patrimoine culturel. |
| HERITIA Web | Interface destinée au public et aux utilisateurs standards. |
| HERITIA Admin | Interface destinée à la gestion, à la contribution, à la validation et à l’administration. |
| HERITIA API | Service central prévu pour sécuriser et synchroniser les données et permissions. |
| Rôle | Fonction attribuée à un utilisateur dans un espace donné. |
| Permission | Autorisation précise, par exemple consulter, créer, soumettre, approuver ou publier. |
| Périmètre | Limite dans laquelle une permission s’applique. |
| Espace de travail | Contexte actif de l’utilisateur : HERITIA, institution, communauté ou espace expert. |
| Contribution | Contenu préparé par HERITIA, une institution, une communauté ou un expert. |
| Provenance | Informations identifiant la source, l’auteur et l’espace d’origine. |
| Soumission | Action d’envoyer un brouillon à HERITIA pour examen. |
| Validation | Décision centrale confirmant qu’un contenu peut avancer dans le circuit. |
| Publication | Action HERITIA rendant officiellement un contenu publiable dans l’écosystème. |
| Révision demandée | Retour au contributeur avec des corrections attendues. |
| Archive | Donnée conservée et traçable, mais retirée du flux actif. |
| Expédition | Parcours culturel ou pédagogique composé d’étapes, de tâches, de contrôles et de récompenses. |
| Défi | Objectif collectif proposé dans une communauté. |
| Communauté | Collectif de membres réuni autour d’un territoire, d’un thème ou d’une activité ; ce n’est pas nécessairement une institution. |
| Joueur | Utilisateur dont la progression culturelle et pédagogique est suivie. |
| Quiz | Vérification de connaissances liée à un contenu ou une expédition. |
| Badge | Récompense marquant une réussite. |
| Passeport culturel | Synthèse des tampons, régions, périodes et accomplissements d’un joueur. |
| Notification | Alerte adressée à un utilisateur à la suite d’un événement. |
| Message administratif | Échange interne traçable entre utilisateurs autorisés. |
| Mission | Tâche formelle attribuée à un administrateur HERITIA. |
| Audit | Consultation de l’historique des actions, acteurs, ressources, espaces et métadonnées. |
| Administrateur interne | Compte HERITIA existant invité à administrer un espace avec un rôle limité. |
