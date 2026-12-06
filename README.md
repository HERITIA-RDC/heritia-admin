# HERITIA Admin

![Version](https://img.shields.io/badge/version-1.0.0-2563EB)
![React](https://img.shields.io/badge/React-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Vite](https://img.shields.io/badge/Vite-646CFF)
![Docker](https://img.shields.io/badge/Docker-2496ED)
![Render](https://img.shields.io/badge/Deployment-Render-46E3B7)
![License](https://img.shields.io/badge/License-HPSL%201.0-orange)

## Présentation

HERITIA Admin est la plateforme administrative de l'écosystème HERITIA, une initiative numérique consacrée à la découverte, à la préservation, à la transmission et à la valorisation du patrimoine historique, culturel et éducatif de la République démocratique du Congo.

La plateforme rassemble les interfaces utilisées par les administrateurs HERITIA, les institutions partenaires, les enseignants, les chercheurs et les professionnels autorisés.

Elle leur permet de collaborer autour d'un environnement commun destiné à la gestion des institutions, des utilisateurs, des contenus culturels, des activités pédagogiques et des différents services de l'écosystème.

HERITIA Admin ne se limite pas à un tableau de bord administratif. Il constitue l'espace de travail institutionnel, professionnel et organisationnel de HERITIA.


Site officiel : [heritia.org](https://heritia.org)

Organisation GitHub : [HERITIA-RDC](https://github.com/HERITIA-RDC)

## Table des matières

- [Écosystème HERITIA](#écosystème-heritia)
- [Première version](#première-version)
- [Objectifs de HERITIA Admin](#objectifs-de-heritia-admin)
- [Technologies utilisées](#technologies-utilisées)
- [Architecture technique](#architecture-technique)
- [Portals](#portals)
- [Features](#features)
- [Administration et espaces de travail](#administration-et-espaces-de-travail)
- [Authentification administrative](#authentification-administrative)
- [Contrôle des accès](#contrôle-des-accès)
- [Permissions](#permissions)
- [Workspaces](#workspaces)
- [Gestion des institutions](#gestion-des-institutions)
- [Affiliation des joueurs](#affiliation-des-joueurs)
- [Messagerie et notifications](#messagerie-et-notifications)
- [Gestion des contenus](#gestion-des-contenus)
- [Vérification des profils](#vérification-des-profils)
- [Gestion des fichiers et documents](#gestion-des-fichiers-et-documents)
- [Données publiques et privées](#données-publiques-et-privées)
- [Communication avec HERITIA API](#communication-avec-heritia-api)
- [Structure du projet](#structure-du-projet)
- [Navigation et expérience utilisateur](#navigation-et-expérience-utilisateur)
- [Design et responsive](#design-et-responsive)
- [Démarrage rapide](#démarrage-rapide)
- [Variables d'environnement](#variables-denvironnement)
- [Commandes disponibles](#commandes-disponibles)
- [Docker](#docker)
- [Infrastructure et DevOps](#infrastructure-et-devops)
- [Gestion des branches](#gestion-des-branches)
- [GitHub Workflow](#github-workflow)
- [Sécurité](#sécurité)
- [Offline-first et faible connectivité](#offline-first-et-faible-connectivité)
- [Tests et validation](#tests-et-validation)
- [Conventions de développement](#conventions-de-développement)
- [Documentation](#documentation)
- [Contributions](#contributions)
- [Licence](#licence)
- [Contact](#contact)

## Écosystème HERITIA

HERITIA repose sur plusieurs applications indépendantes qui collaborent à travers une infrastructure commune.

| Projet | Responsabilité | Dépôt |
| :--- | :--- | :--- |
| HERITIA Web | Plateforme publique, exploration culturelle et expérience des joueurs | [heritia-web](https://github.com/HERITIA-RDC/heritia-web) |
| HERITIA Admin | Administration, institutions et professionnels | [heritia-admin](https://github.com/HERITIA-RDC/heritia-admin) |
| HERITIA API | Backend, authentification, services métier et données | [heritia-api](https://github.com/HERITIA-RDC/heritia-api) |
| HERITIA Docs | Documentation technique et fonctionnelle | [heritia-docs](https://github.com/HERITIA-RDC/heritia-docs) |
| HERITIA Standards | Standards techniques et organisation du développement | [heritia-standards](https://github.com/HERITIA-RDC/heritia-standards) |
| HERITIA Infrastructure | Infrastructure cloud, Docker et automatisation DevOps | Dépôt prévu |

Les applications communiquent principalement à travers HERITIA API.

HERITIA Admin ne dépend pas directement du code source de HERITIA Web.

Chaque application conserve ses responsabilités, son architecture interne et son propre cycle de développement.

```mermaid
flowchart TD
    U[Utilisateurs et joueurs]
    I[Institutions]
    P[Professionnels]
    A[Administrateurs HERITIA]

    W[HERITIA Web]
    AD[HERITIA Admin]
    API[HERITIA API]
    DB[(PostgreSQL)]
    D[HERITIA Docs]

    U --> W
    I --> AD
    P --> AD
    A --> AD

    W --> API
    AD --> API

    API --> DB
    D -. Documentation .-> API
    D -. Documentation .-> AD
```

## Première version

**Version de référence : 1.0.0**

La première version de HERITIA Admin établit les fondations de la plateforme administrative et institutionnelle de l'écosystème.

Le périmètre de cette première version comprend :

- Une architecture frontend modulaire.
- Un environnement administratif commun.
- Une structure organisée autour des Portals et Features.
- Des interfaces administratives adaptées aux différents profils.
- Une architecture de contrôle des rôles et permissions.
- La gestion des espaces de travail institutionnels.
- Les interfaces d'authentification administrative.
- Les interfaces de gestion et de vérification des institutions.
- La gestion des profils professionnels.
- L'intégration progressive des services de HERITIA API.
- Les interfaces de messagerie et de notification.
- La gestion des contenus culturels et pédagogiques.
- La conteneurisation et le déploiement du frontend.

Cette version constitue une base évolutive.

La disponibilité effective des différents services dépend de leur niveau d'intégration avec HERITIA API et des résultats des tests fonctionnels.

Les fonctionnalités non encore validées en production restent identifiées comme des travaux en cours.

## Objectifs de HERITIA Admin

HERITIA Admin fournit une plateforme commune destinée à plusieurs catégories d'utilisateurs.

### Administration HERITIA

- Super Administrateurs HERITIA.
- Administrateurs HERITIA.
- Responsables des services.
- Responsables éditoriaux.
- Modérateurs autorisés.

### Institutions

- Écoles.
- Universités.
- Musées.
- Parcs nationaux.
- Institutions culturelles.
- Établissements de recherche.

### Professionnels et experts

- Enseignants.
- Chercheurs.
- Historiens.
- Archéologues.
- Professionnels du patrimoine.
- Professionnels de la lecture.
- Professionnels de l'histoire et de la culture.

Chaque utilisateur accède uniquement aux fonctionnalités correspondant à ses rôles, permissions et espaces de travail autorisés.

L'objectif est de fournir une expérience administrative cohérente sans créer une application indépendante pour chaque catégorie d'utilisateur.

## Technologies utilisées

| Technologie | Utilisation |
| :--- | :--- |
| React | Construction des interfaces utilisateur |
| TypeScript | Développement typé et maintenabilité |
| Vite | Environnement de développement et compilation |
| React Router | Navigation et organisation des routes |
| Tailwind CSS | Gestion des styles et interfaces |
| Base UI | Composants d'interface accessibles et réutilisables |
| REST API | Communication avec HERITIA API |
| Docker | Conteneurisation du frontend |
| GitHub | Gestion du code source |
| GitHub Actions | Automatisation des vérifications et déploiements |
| Render | Hébergement du frontend |

Les versions exactes des dépendances et les bibliothèques effectivement utilisées sont définies dans le fichier `package.json`.

## Architecture technique

HERITIA Admin repose sur une architecture modulaire organisée autour de plusieurs concepts complémentaires.

| Concept | Responsabilité |
| :--- | :--- |
| Shared Admin Platform | Infrastructure commune des interfaces administratives |
| Portals | Composition des espaces administratifs |
| Features | Fonctionnalités métier réutilisables |
| Roles | Responsabilités attribuées aux utilisateurs |
| Permissions | Actions autorisées |
| Scopes | Périmètres d'application des permissions |
| Workspaces | Contextes de travail institutionnels |

Un dashboard ne constitue pas une application indépendante.

Les différents espaces administratifs utilisent une infrastructure commune et réutilisent les fonctionnalités existantes selon les autorisations de l'utilisateur.

### Architecture des couches

```mermaid
flowchart TD
    UI[Pages et composants UI]
    H[Hooks et Context]
    F[Features]
    S[Services]
    API[HERITIA API]
    DB[(PostgreSQL)]

    UI --> H
    H --> F
    F --> S
    S --> API
    API --> DB
```

Les composants d'interface ne doivent pas contenir directement la logique métier complexe.

Les interactions avec les données doivent passer par les services prévus à cet effet.

### Réutilisation des fonctionnalités

Une fonctionnalité commune doit pouvoir être utilisée depuis plusieurs Portals sans duplication de son implémentation.

Par exemple, une fonctionnalité de gestion des collections muséales peut être accessible depuis :

- Le Portal Musée.
- Le Portal Administration HERITIA.
- Le Portal Expert.

L'accès dépend des permissions et du contexte institutionnel de l'utilisateur.

## Portals

Les Portals définissent la composition des différents espaces administratifs.

La structure de référence comprend :

```text
src/portals/
├── heritia/
├── school/
├── university/
├── museum/
├── park/
└── expert/
```

| Portal | Responsabilité |
| :--- | :--- |
| `heritia` | Administration générale de HERITIA |
| `school` | Gestion des établissements scolaires |
| `university` | Gestion des universités |
| `museum` | Gestion des musées et collections |
| `park` | Gestion des parcs nationaux |
| `expert` | Espaces professionnels et scientifiques |

Chaque Portal définit principalement :

- Son dashboard.
- Sa navigation.
- Ses modules accessibles.
- Son contexte institutionnel.
- Ses paramètres d'affichage.
- Les fonctionnalités autorisées.

Un Portal ne doit pas réimplémenter la logique métier déjà présente dans les Features.

## Features

Les Features regroupent les fonctionnalités métier réutilisables de la plateforme.

La structure initiale comprend les domaines suivants :

```text
src/features/
├── authentication/
├── access-control/
├── dashboard/
├── users/
├── institutions/
├── verification/
├── articles/
├── museum/
├── parks/
├── explorer/
├── chronology/
├── expeditions/
├── communities/
├── moderation/
├── notifications/
├── audit/
└── settings/
```

Des domaines complémentaires, notamment les affiliations et la messagerie, peuvent être intégrés selon l'évolution de la structure réelle du projet.

Chaque Feature doit rester suffisamment indépendante pour être utilisée dans plusieurs espaces administratifs.

Une Feature peut contenir :

- Des composants spécifiques.
- Des formulaires.
- Des Hooks.
- Des schémas de validation.
- Des types TypeScript.
- Des services métier.
- Des pages.
- Des fonctions utilitaires.

L'organisation interne doit rester cohérente avec les conventions générales de HERITIA.

## Administration et espaces de travail

### HERITIA Super Admin

Le Super Admin intervient dans la supervision générale de l'écosystème.

Son périmètre fonctionnel comprend notamment :

- La supervision des administrateurs HERITIA.
- La gestion globale des institutions.
- La supervision des utilisateurs.
- La gestion des rôles et permissions.
- La vérification des activités administratives.
- La supervision des services.
- Les statistiques générales.
- Les paramètres globaux.
- Les journaux d'audit.
- Le suivi des incidents.

Les opérations sensibles doivent respecter les autorisations définies par HERITIA API.

### HERITIA Admin

Les administrateurs HERITIA participent à la gestion opérationnelle de la plateforme.

Leurs responsabilités dépendent des permissions attribuées.

Elles peuvent comprendre :

- La gestion des institutions.
- Le traitement des demandes de vérification.
- La modération des contenus.
- La gestion des articles.
- Le suivi des activités culturelles.
- Les communications institutionnelles.
- La gestion des notifications.
- L'assistance aux utilisateurs.
- Le suivi des demandes administratives.

Un administrateur HERITIA ne dispose pas automatiquement des privilèges du Super Admin.

### Administration des institutions

Les administrateurs institutionnels disposent d'espaces adaptés à leur établissement.

Le périmètre fonctionnel comprend :

- Les informations de l'institution.
- La gestion des membres.
- Les demandes d'affiliation.
- Les joueurs rattachés à l'établissement.
- Les communications.
- Les activités.
- Les statistiques institutionnelles.
- Les documents administratifs.
- Les paramètres de l'établissement.

Les informations d'une institution doivent rester isolées des autres institutions.

### Espaces professionnels

Les professionnels et experts disposent de fonctionnalités correspondant à leurs responsabilités.

Ils peuvent intervenir dans la création, la correction, l'enrichissement et la validation des contenus historiques, culturels et pédagogiques.

La création d'un contenu ne confère pas automatiquement le droit de le publier.

## Authentification administrative

HERITIA Admin utilise un système d'authentification administrative distinct de celui des joueurs de HERITIA Web.

L'architecture de l'écosystème distingue :

| Système | Utilisateurs |
| :--- | :--- |
| Player Auth | Joueurs et utilisateurs de HERITIA Web |
| Admin Auth | Administrateurs, institutions et professionnels |

Les deux systèmes doivent rester séparés au niveau des accès, des sessions et des autorisations.

### Fonctionnalités

Le périmètre de l'authentification administrative comprend :

- Inscription des profils autorisés.
- Connexion.
- Déconnexion.
- Vérification des comptes.
- Récupération des mots de passe.
- Gestion des sessions.
- Protection des routes administratives.
- Identification du rôle et du workspace actif.

HERITIA API constitue l'autorité responsable de la validation des identifiants et des sessions.

### Protection des mots de passe

La politique de sécurité administrative prévoit notamment :

- Une longueur minimale de huit caractères.
- La prise en charge des phrases de passe.
- L'autorisation des lettres, chiffres et caractères spéciaux.
- La confirmation du mot de passe.
- L'indication de la robustesse du mot de passe.
- La possibilité d'afficher ou masquer le mot de passe.
- La validation côté frontend et côté serveur.
- Le rejet des mots de passe compromis lorsque le service correspondant est disponible.

Le hachage des mots de passe doit être réalisé exclusivement côté serveur, conformément à la politique de sécurité de HERITIA API.

Aucun mot de passe ne doit être conservé en clair dans le navigateur.

## Contrôle des accès

HERITIA Admin adopte une architecture de contrôle des accès fondée sur les rôles et permissions.

Cette architecture combine :

- Roles.
- Permissions.
- Scopes.
- Workspaces.

```mermaid
flowchart TD
    U[Utilisateur]
    R[Roles]
    P[Permissions]
    S[Scopes]
    W[Workspaces]
    F[Features autorisees]

    U --> R
    R --> P
    P --> S
    S --> W
    W --> F
```

Un utilisateur peut disposer de plusieurs rôles lorsque ses responsabilités le nécessitent.

Par exemple, un professionnel peut être à la fois historien et membre d'une équipe muséale.

Les permissions déterminent les actions autorisées.

Les Scopes déterminent les ressources sur lesquelles ces actions peuvent être exécutées.

Les Workspaces représentent le contexte de travail actif.

### Responsabilités du frontend

Le frontend utilise les permissions pour :

- Adapter les menus.
- Afficher les modules autorisés.
- Protéger les routes.
- Afficher ou masquer certaines actions.
- Adapter les formulaires.
- Fournir des messages appropriés en cas d'accès refusé.

Ces mécanismes améliorent l'expérience utilisateur, mais ne constituent pas à eux seuls une protection suffisante.

### Responsabilités du backend

HERITIA API doit vérifier chaque opération sensible.

Une action masquée dans l'interface ne doit jamais être considérée comme une action sécurisée si elle reste accessible sans autorisation au niveau de l'API.

## Permissions

Les permissions sont définies de manière granulaire.

Exemple pour la gestion des articles :

```text
articles.read
articles.create
articles.update
articles.submit
articles.review
articles.publish
```

Les principaux domaines de permissions comprennent :

```text
users.*
institutions.*
verification.*
museum.*
parks.*
chronology.*
explorer.*
expeditions.*
communities.*
notifications.*
moderation.*
audit.*
settings.*
```

Les permissions relatives aux affiliations, à la messagerie et aux autres services doivent être définies en cohérence avec les contrats de HERITIA API.

### Principe du moindre privilège

Chaque utilisateur doit disposer uniquement des permissions nécessaires à l'exercice de ses responsabilités.

La possession d'un rôle administratif ne doit pas automatiquement donner accès à l'ensemble des informations de l'écosystème.

## Workspaces

Les institutions sont organisées autour d'espaces de travail dédiés.

Exemples :

```text
school:{id}
university:{id}
museum:{id}
national-park:{id}
```

Un Workspace permet de déterminer le contexte institutionnel actif.

Lorsqu'un utilisateur dispose de plusieurs espaces autorisés, il peut changer de contexte à travers un composant `WorkspaceSwitcher`.

Le changement de Workspace doit adapter :

- La navigation.
- Les données affichées.
- Les fonctionnalités accessibles.
- Les statistiques.
- Les permissions applicables.
- Les communications institutionnelles.

Le serveur doit vérifier que l'utilisateur dispose effectivement des droits nécessaires sur le Workspace demandé.

## Gestion des institutions

HERITIA Admin permet de structurer les relations entre HERITIA et ses institutions partenaires.

Le périmètre fonctionnel comprend :

- L'inscription des institutions.
- La consultation des informations institutionnelles.
- La soumission des documents administratifs.
- La vérification des dossiers.
- Le suivi des demandes.
- La gestion des administrateurs institutionnels.
- La gestion des affiliations.
- Les communications.
- Les statistiques et activités.
- La mise à jour des informations.

### Workflow de vérification

```mermaid
flowchart TD
    C[Institution creee]
    D[Documents soumis]
    P[Verification en attente]
    R[Examen du dossier]
    V[Institution verifiee]
    E[Corrections demandees]
    X[Demande rejetee]

    C --> D
    D --> P
    P --> R
    R --> V
    R --> E
    R --> X
    E --> D
```

Lorsqu'une institution doit fournir des documents complémentaires, elle doit pouvoir consulter les observations reçues et soumettre les informations nécessaires sans recommencer intégralement son inscription.

La notification de changement de statut doit être accessible depuis son espace administratif.

La soumission d'un document ne constitue pas automatiquement une validation de l'institution.

## Affiliation des joueurs

L'affiliation établit une relation entre les joueurs de HERITIA Web et leurs institutions.

Elle constitue un élément central de la communication entre HERITIA Web, HERITIA API et HERITIA Admin.

### Scénario fonctionnel

1. Un élève ou un étudiant crée son compte sur HERITIA Web.
2. Il renseigne son profil et son institution.
3. HERITIA API enregistre son compte et sa demande d'affiliation.
4. L'administrateur de l'institution reçoit une notification.
5. La demande devient accessible dans son espace administratif.
6. L'administrateur habilité examine et traite la demande.
7. Après validation, le joueur apparaît parmi les membres de l'institution.

```mermaid
sequenceDiagram
    participant W as HERITIA Web
    participant API as HERITIA API
    participant DB as PostgreSQL
    participant A as HERITIA Admin

    W->>API: Inscription et institution
    API->>DB: Enregistrement du compte
    API->>DB: Creation de la demande
    API-->>W: Confirmation
    API-->>A: Notification de la demande
    A->>API: Traitement de la demande
    API->>DB: Mise a jour de affiliation
    API-->>A: Actualisation des membres
    API-->>W: Statut de affiliation
```

### Responsabilités de l'administrateur institutionnel

L'administrateur de l'établissement doit pouvoir :

- Consulter les demandes d'affiliation.
- Identifier les joueurs concernés.
- Accepter ou refuser une demande selon ses permissions.
- Consulter les joueurs affiliés.
- Accéder aux informations autorisées.
- Suivre les statistiques de son établissement.
- Communiquer avec les membres lorsque cette fonctionnalité est disponible.

La validation d'une affiliation institutionnelle ne doit pas dépendre exclusivement du Super Admin.

### Institutions non enregistrées

HERITIA doit permettre à un utilisateur de renseigner le nom d'un établissement qui n'est pas encore enregistré.

Ce cas nécessite un traitement spécifique par les services métier de HERITIA API.

L'inscription ne doit pas être systématiquement bloquée par l'absence de l'établissement dans la liste proposée.

### Utilisateurs indépendants

Les utilisateurs indépendants ne sont pas obligatoirement affiliés à une institution.

Ils peuvent utiliser les fonctionnalités de HERITIA qui leur sont accessibles sans disposer d'un rattachement institutionnel.

Les informations et statistiques relatives aux affiliations doivent refléter uniquement les relations réellement enregistrées dans la base de données.

## Messagerie et notifications

La communication entre administrateurs, institutions et professionnels constitue une fonctionnalité importante de HERITIA Admin.

### Messagerie

Le périmètre fonctionnel de la messagerie comprend :

- Les conversations entre administrateurs autorisés.
- Les échanges entre HERITIA et les institutions.
- Les fils de conversation.
- Les réponses successives dans une même conversation.
- L'identification des expéditeurs et destinataires.
- La distinction entre les messages lus et non lus.
- La recherche et le filtrage des conversations.
- Le suivi de l'historique des échanges.

Les administrateurs disposant des permissions appropriées doivent pouvoir envoyer et recevoir des messages sans dépendre exclusivement du Super Admin.

Une réponse doit pouvoir être intégrée dans la conversation existante sans imposer la création d'un nouveau message indépendant.

La messagerie doit être adaptée aux ordinateurs, tablettes et appareils mobiles.

### Notifications

Les notifications permettent d'informer les utilisateurs des événements liés à leurs responsabilités.

Elles peuvent concerner :

- Les nouvelles demandes d'affiliation.
- Les inscriptions institutionnelles.
- Les demandes de vérification.
- Les documents complémentaires.
- Les messages reçus.
- Les modifications de statut.
- Les publications.
- Les activités administratives.
- Les alertes de sécurité.

Les utilisateurs doivent pouvoir distinguer les notifications lues et non lues.

Lorsque les notifications sonores sont disponibles, elles doivent pouvoir être désactivées depuis les paramètres.

La réception et la persistance des notifications doivent être assurées par les services correspondants de HERITIA API.

## Gestion des contenus

HERITIA Admin constitue l'environnement de gestion éditoriale et culturelle de HERITIA.

Le périmètre fonctionnel comprend notamment :

- Les articles.
- Les histoires et récits.
- Les royaumes.
- Les peuples.
- Les langues.
- Les traditions.
- Les chronologies.
- Les collections muséales.
- Les expéditions.
- Les communautés.
- Les ressources pédagogiques.
- Les contenus interactifs.

### Workflow éditorial

Les contenus suivent un processus de création, de validation et de publication.

```mermaid
flowchart TD
    D[DRAFT]
    S[SUBMITTED]
    R[UNDER_REVIEW]
    A[APPROVED]
    P[PUBLISHED]
    E[REVISION_REQUIRED]
    X[REJECTED]
    Z[ARCHIVED]

    D --> S
    S --> R
    R --> A
    R --> E
    R --> X
    E --> D
    A --> P
    P --> Z
```

| État | Description |
| :--- | :--- |
| `DRAFT` | Contenu en cours de préparation |
| `SUBMITTED` | Contenu soumis à validation |
| `UNDER_REVIEW` | Contenu en cours d'examen |
| `APPROVED` | Contenu approuvé |
| `PUBLISHED` | Contenu publié |
| `REVISION_REQUIRED` | Modifications complémentaires demandées |
| `REJECTED` | Contenu refusé |
| `ARCHIVED` | Contenu archivé |

Les états effectivement pris en charge doivent correspondre aux services et modèles de données de HERITIA API.

Créer, modifier, examiner et publier un contenu constituent des opérations distinctes.

Un contributeur peut disposer des permissions :

```text
articles.create
articles.submit
```

sans disposer de la permission :

```text
articles.publish
```

Les contenus historiques et culturels doivent être traités avec rigueur, dans le respect des sources et des communautés concernées.

## Vérification des profils

Les profils professionnels et institutionnels peuvent être soumis à une procédure de vérification.

Les documents susceptibles d'être demandés comprennent :

- Diplômes.
- Certifications.
- Justificatifs professionnels.
- Documents institutionnels.
- Autorisations administratives.
- Autres pièces nécessaires à l'examen du dossier.

La vérification repose sur un processus distinct de l'inscription.

```mermaid
flowchart TD
    C[Profil cree]
    D[Documents soumis]
    R[Verification en cours]
    V[Profil verifie]
    E[Corrections demandees]
    X[Demande rejetee]

    C --> D
    D --> R
    R --> V
    R --> E
    R --> X
    E --> D
```

Les utilisateurs doivent pouvoir consulter l'état de leur demande et fournir les informations complémentaires nécessaires.

Seuls les responsables disposant des permissions appropriées peuvent valider les dossiers.

## Gestion des fichiers et documents

Les documents et ressources multimédias ne doivent pas être stockés directement dans `localStorage` sous forme Base64.

Cette règle concerne notamment :

- Les documents PDF.
- Les certifications.
- Les justificatifs administratifs.
- Les images volumineuses.
- Les vidéos.
- Les archives.
- Les modèles 3D.

L'architecture cible prévoit l'utilisation de Cloudflare R2 pour le stockage des fichiers.

```mermaid
flowchart TD
    A[HERITIA Admin]
    U[Upload Service]
    API[HERITIA API]
    V[Validation et permissions]
    R[(Cloudflare R2)]
    DB[(PostgreSQL)]

    A --> U
    U --> API
    API --> V
    V --> R
    API --> DB
```

HERITIA API doit contrôler les autorisations et organiser les opérations de stockage.

Les métadonnées nécessaires à la gestion des fichiers sont conservées dans PostgreSQL.

Selon le mécanisme retenu, les transferts de fichiers peuvent également utiliser des URL temporaires signées.

### Documents confidentiels

Les documents administratifs, professionnels et institutionnels doivent être conservés dans des espaces de stockage privés.

Ils ne doivent être accessibles qu'aux utilisateurs disposant des autorisations appropriées.

Aucune clé d'accès Cloudflare R2 ne doit être exposée dans le frontend.

## Données publiques et privées

HERITIA distingue les informations destinées à la consultation publique des informations nécessaires à la gestion administrative et à la vérification.

### Informations potentiellement publiques

Selon les autorisations et les préférences applicables :

- Nom.
- Rôle professionnel.
- Institution.
- Domaine de compétence.
- Expérience.
- Description professionnelle.
- Photo de profil.

### Informations privées

- Diplômes.
- Certifications.
- Documents légaux.
- Justificatifs.
- Informations personnelles sensibles.
- Données de vérification.
- Communications confidentielles.
- Identifiants et informations de sécurité.
- Informations administratives concernant les élèves.

Une information privée ne doit jamais être publiée automatiquement dans un profil public ou dans une communauté.

Les informations relatives aux mineurs nécessitent une attention particulière.

## Communication avec HERITIA API

HERITIA Admin communique avec HERITIA API pour accéder aux données et exécuter les opérations métier.

### Évolution de l'architecture

Pendant les premières étapes du développement, les services locaux et `localStorage` permettaient de simuler certaines fonctionnalités avant la disponibilité du backend.

Cette approche facilitait la construction des interfaces et la validation des parcours utilisateurs.

```text
UI
  |
Hooks / Context
  |
Services
  |
Local Storage / Mock Data
```

L'architecture de référence pour la production repose désormais sur la communication avec HERITIA API.

```text
UI
  |
Hooks / Context
  |
Services
  |
HERITIA API
  |
PostgreSQL
```

Les simulations locales doivent être progressivement retirées des fonctionnalités connectées au backend.

### Source de vérité

PostgreSQL constitue la source de vérité des données persistantes de HERITIA.

HERITIA Admin ne doit pas simuler localement la réussite d'une opération qui a échoué au niveau du backend.

Les données affichées doivent correspondre aux informations réellement enregistrées dans le système.

### Gestion des services

Les composants et pages ne doivent pas effectuer directement des opérations complexes sur les sources de données.

Les accès doivent passer par la couche `services`.

Cette organisation facilite :

- La gestion des requêtes.
- La validation des réponses.
- La gestion des erreurs.
- La réutilisation des services.
- L'évolution des contrats API.
- Les tests.
- La maintenance.

### Gestion des erreurs

Les interfaces doivent traiter correctement :

- Les erreurs de connexion.
- Les erreurs d'authentification.
- Les accès refusés.
- Les ressources introuvables.
- Les données invalides.
- Les services indisponibles.
- Les interruptions de connexion.

Les messages présentés à l'utilisateur doivent rester compréhensibles et ne pas exposer d'informations techniques sensibles.

## Structure du projet

La structure suivante représente l'organisation architecturale de référence de HERITIA Admin.

Elle peut évoluer selon les fonctionnalités effectivement intégrées.

```text
heritia-admin/
│
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
│
├── docs/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── layouts/
│   │   ├── providers/
│   │   ├── router/
│   │   └── guards/
│   │
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── logos/
│   │
│   ├── config/
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── constants/
│   │   └── types/
│   │
│   ├── features/
│   │   ├── authentication/
│   │   ├── access-control/
│   │   ├── dashboard/
│   │   ├── users/
│   │   ├── institutions/
│   │   ├── verification/
│   │   ├── articles/
│   │   ├── museum/
│   │   ├── parks/
│   │   ├── explorer/
│   │   ├── chronology/
│   │   ├── expeditions/
│   │   ├── communities/
│   │   ├── moderation/
│   │   ├── notifications/
│   │   ├── audit/
│   │   └── settings/
│   │
│   ├── portals/
│   │   ├── heritia/
│   │   ├── school/
│   │   ├── university/
│   │   ├── museum/
│   │   ├── park/
│   │   └── expert/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── storage/
│   │   ├── permissions/
│   │   └── workspaces/
│   │
│   ├── mocks/
│   └── types/
│
├── .env.example
├── .gitignore
├── package.json
├── LICENSE.md
└── README.md
```

### Responsabilités des dossiers

| Dossier | Responsabilité |
| :--- | :--- |
| `src/app/` | Structure générale de l'application |
| `src/assets/` | Ressources graphiques et identité visuelle |
| `src/config/` | Configuration générale |
| `src/shared/` | Composants et ressources réutilisables |
| `src/features/` | Fonctionnalités métier |
| `src/portals/` | Composition des espaces administratifs |
| `src/services/` | Communication avec les sources de données |
| `src/mocks/` | Données temporaires de développement |
| `src/types/` | Types TypeScript |
| `docs/` | Documentation technique et fonctionnelle |
| `.github/` | Workflows et organisation des contributions |

Les données de démonstration présentes dans `mocks/` doivent rester isolées des services de production.

## Navigation et expérience utilisateur

HERITIA Admin couvre un ensemble important de fonctionnalités et d'espaces institutionnels.

La navigation constitue donc une composante stratégique de son architecture.

### Menu principal

Le Menu permet d'organiser les fonctionnalités selon :

- Le rôle de l'utilisateur.
- Ses permissions.
- Son Workspace actif.
- Les modules disponibles.
- Les responsabilités associées à son profil.

Chaque utilisateur doit pouvoir identifier rapidement les sections auxquelles il a accès.

Le Menu ne doit pas présenter des fonctionnalités auxquelles l'utilisateur n'est pas autorisé.

### Breadcrumb

Le Breadcrumb constitue un composant central d'orientation dans HERITIA Admin.

Il doit permettre à l'utilisateur de comprendre :

- Sa position actuelle dans la plateforme.
- L'espace administratif dans lequel il travaille.
- Le chemin hiérarchique de la page.
- Les sections précédentes auxquelles il peut accéder.

Exemple :

```text
HERITIA Admin / Institutions / Écoles / Détails
```

Le Menu et le Breadcrumb doivent être maintenus de manière cohérente avec le système de navigation.

Toute nouvelle fonctionnalité doit tenir compte de ces deux composants.

### Gestion des états

Les interfaces doivent prévoir des états adaptés aux différentes situations :

- Chargement.
- Données disponibles.
- Liste vide.
- Erreur.
- Accès refusé.
- Service indisponible.
- Opération réussie.
- Confirmation nécessaire.

Ces états doivent rester cohérents dans l'ensemble des Portals.

## Design et responsive

HERITIA Admin appartient à la même identité visuelle que HERITIA Web, tout en répondant à des objectifs différents.

| HERITIA Web | HERITIA Admin |
| :--- | :--- |
| Exploration | Productivité |
| Culture | Gestion |
| Narration | Organisation |
| Immersion | Clarté |
| Découverte | Contrôle |
| Expérience interactive | Efficacité administrative |

### Principes visuels

L'interface administrative respecte les éléments suivants :

- Identité visuelle HERITIA.
- Cohérence des couleurs et de la typographie.
- Utilisation des composants communs.
- Hiérarchie claire des informations.
- Espacements cohérents.
- Lisibilité des données.
- Accessibilité.
- Cohérence des formulaires.
- Uniformité des tableaux et dashboards.

Le système de design doit rester commun aux différents Portals.

### Responsive

HERITIA Admin doit fonctionner sur :

- Ordinateurs de bureau.
- Ordinateurs portables.
- Tablettes.
- Smartphones.

Les interfaces administratives restent principalement orientées vers une utilisation professionnelle sur ordinateur.

Cependant, les fonctionnalités essentielles doivent rester accessibles sur les écrans de taille réduite.

Une attention particulière doit être accordée :

- Aux menus de navigation.
- Aux tableaux.
- Aux formulaires.
- Aux dashboards.
- Aux conversations.
- Aux notifications.
- Aux fenêtres de dialogue.

Les adaptations responsive ne doivent pas modifier inutilement les interfaces déjà validées sur ordinateur.

### Accessibilité

Les composants doivent favoriser :

- La navigation au clavier.
- La lisibilité des textes.
- Un contraste suffisant.
- L'identification des champs de formulaire.
- Des messages d'erreur compréhensibles.
- L'utilisation de composants accessibles.

## Démarrage rapide

L'installation et l'exécution du projet sont réservées aux collaborateurs autorisés conformément à la licence HERITIA.

### Prérequis

- Node.js dans une version compatible avec le projet.
- npm.
- Git.
- Docker Desktop ou Docker Engine pour les usages conteneurisés.
- Un accès autorisé à HERITIA API ou à un environnement local de développement.

### 1. Cloner le dépôt

```bash
git clone https://github.com/HERITIA-RDC/heritia-admin.git

cd heritia-admin
```

### 2. Installer les dépendances

```bash
npm install
```

Lorsque le fichier `package-lock.json` est disponible et à jour, privilégier :

```bash
npm ci
```

### 3. Configurer les variables d'environnement

Sous Linux ou macOS :

```bash
cp .env.example .env
```

Sous Windows PowerShell :

```powershell
Copy-Item .env.example .env
```

Renseigner les variables nécessaires à la communication avec HERITIA API.

### 4. Démarrer HERITIA API

HERITIA API doit être disponible dans l'environnement utilisé.

Consulter sa documentation :

[HERITIA API](https://github.com/HERITIA-RDC/heritia-api)

### 5. Lancer le frontend

```bash
npm run dev
```

Vite affiche dans le terminal l'adresse du serveur de développement.

Le port utilisé dépend de la configuration du projet et de la disponibilité des ports locaux.

### 6. Construire l'application

```bash
npm run build
```

Le build permet de générer les fichiers statiques destinés au déploiement.

### 7. Prévisualiser le build

```bash
npm run preview
```

Cette commande permet de vérifier localement le résultat de la compilation avant le déploiement.

## Variables d'environnement

Les variables d'environnement sont documentées dans le fichier :

```text
.env.example
```

La configuration doit notamment permettre de définir l'adresse de HERITIA API.

Exemple de configuration locale, à adapter au contrat réel des services :

```env
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

Configuration de production envisagée :

```env
VITE_API_BASE_URL=https://api.heritia.org/api/v1
```

La présence du préfixe `/api/v1` doit être cohérente avec la construction des routes dans les services frontend.

Il ne doit pas être ajouté deux fois lors de la création des requêtes HTTP.

### Sécurité des variables Vite

Les variables préfixées par `VITE_` peuvent être intégrées dans les fichiers JavaScript envoyés au navigateur.

Elles ne doivent jamais contenir :

- Des mots de passe.
- Des secrets JWT.
- Des identifiants PostgreSQL.
- Des clés privées.
- Des tokens DigitalOcean.
- Des clés Cloudflare R2.
- Des clés API Resend.
- Des identifiants administratifs.

Les secrets doivent rester exclusivement dans les environnements backend et infrastructure.

## Commandes disponibles

| Commande | Description |
| :--- | :--- |
| `npm install` | Installation des dépendances |
| `npm ci` | Installation reproductible depuis le fichier de verrouillage |
| `npm run dev` | Démarrage du serveur de développement |
| `npm run build` | Compilation de l'application |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | Analyse de la qualité du code |
| `npm run typecheck` | Vérification des types TypeScript |

La disponibilité exacte des scripts `lint` et `typecheck` doit être vérifiée dans le fichier `package.json`.

### Configuration Vite

Lorsque le warning correspondant est rencontré, l'équipe peut examiner l'utilisation de la variable :

```env
VITE_CONFIG_NATIVE_IGNORE_WARNING=true
```

La pertinence de cette configuration doit être vérifiée selon la version de Vite utilisée.

Les avertissements liés à la taille des fichiers générés doivent également être analysés.

Le paramètre `build.chunkSizeWarningLimit` ne doit être ajusté qu'après avoir étudié les possibilités d'optimisation et de découpage du bundle.

L'objectif est d'améliorer les performances de l'application, et non de masquer systématiquement les avertissements.

## Docker

Docker permet de standardiser les environnements d'exécution et de faciliter la distribution de HERITIA Admin.

L'image Docker du frontend doit contenir les fichiers nécessaires à son exécution sans intégrer les secrets ou configurations privées du backend.

### Construction de l'image

Lorsque le Dockerfile est disponible à la racine du dépôt :

```bash
docker build -t heritia-admin:1.0.0 .
```

### Vérification de l'image

```bash
docker images
```

### Registre des images

L'organisation DevOps prévoit l'utilisation de GitHub Container Registry.

Convention de nommage :

```text
ghcr.io/heritia-rdc/heritia-admin:1.0.0
```

Les images destinées à la production doivent être identifiées par des versions précises.

Le tag `latest` ne doit pas constituer l'unique référence pour les déploiements de production.

La visibilité publique du dépôt GitHub ne signifie pas que toutes les images Docker doivent être publiques.

### Hébergement frontend

HERITIA Admin est hébergé sur Render.

La conteneurisation permet également de conserver une solution de déploiement portable et indépendante du fournisseur d'hébergement.

Selon la configuration retenue, Render peut déployer directement les fichiers statiques générés par Vite.

## Infrastructure et DevOps

HERITIA adopte une infrastructure hybride séparant les applications frontend, les services backend, les données et les ressources multimédias.

### Infrastructure cible

| Service | Fournisseur ou technologie |
| :--- | :--- |
| HERITIA Web | Render |
| HERITIA Admin | Render |
| HERITIA API | DigitalOcean |
| Base de données | DigitalOcean Managed PostgreSQL |
| Cache et files d'attente | DigitalOcean Managed Valkey |
| Répartition de charge | DigitalOcean Load Balancer |
| Stockage des fichiers | Cloudflare R2 |
| DNS et CDN | Cloudflare |
| HTTPS | Certificats TLS |
| Messagerie professionnelle | Zoho Mail |
| Emails transactionnels | Resend |
| Gestion du code | GitHub |
| CI/CD | GitHub Actions |
| Registre Docker | GitHub Container Registry |

Les services cloud présentés correspondent à l'architecture cible de HERITIA. Ils ne sont pas nécessairement tous provisionnés ou opérationnels dans la version actuelle.

### Architecture de production

```mermaid
flowchart TD
    U[Administrateurs et institutions]
    CF[Cloudflare]
    AD[HERITIA Admin - Render]
    LB[DigitalOcean Load Balancer]
    API[HERITIA API - Docker]
    DB[(PostgreSQL)]
    VK[(Valkey)]
    R2[Cloudflare R2]
    RS[Resend]

    U --> CF
    CF --> AD
    U -->|Requetes API| CF
    CF --> LB
    LB --> API

    API --> DB
    API --> VK
    API --> R2
    API --> RS
```

### Noms de domaine

| Application | Adresse cible |
| :--- | :--- |
| HERITIA Web | `https://heritia.org` |
| HERITIA Admin | `https://admin.heritia.org` |
| HERITIA API | `https://api.heritia.org` |
| HERITIA Docs | `https://docs.heritia.org` |
| Ressources publiques | `https://assets.heritia.org` |

Les adresses correspondent à la configuration prévue après activation du nom de domaine et des services associés.

### Déploiement sur Render

La configuration de référence pour un déploiement statique Vite prévoit :

| Paramètre | Valeur indicative |
| :--- | :--- |
| Type de service | Static Site |
| Branche | `main` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

Le répertoire de publication doit correspondre à la configuration réelle du build.

### Gestion du routage

Dans le cas d'une application SPA utilisant le routage côté navigateur, les routes frontend doivent continuer à fonctionner lorsqu'un utilisateur actualise directement une page.

La configuration Render doit prévoir une règle de réécriture appropriée.

Exemple :

```text
Source: /*
Destination: /index.html
Action: Rewrite
```

Cette règle doit être utilisée lorsque le fonctionnement du routeur de l'application le nécessite.

### Intégration continue

GitHub Actions permet d'automatiser progressivement :

1. L'installation des dépendances.
2. La vérification des types.
3. L'analyse de la qualité du code.
4. L'exécution des tests disponibles.
5. La compilation du frontend.
6. L'analyse des vulnérabilités.
7. La construction de l'image Docker.
8. La publication de l'image.
9. La validation du déploiement.

Les déploiements doivent utiliser une version identifiable et validée du code source.

## Gestion des branches

HERITIA adopte une organisation commune pour ses différents dépôts.

| Branche | Responsabilité |
| :--- | :--- |
| `main` | Version stable et production |
| `develop` | Développement et intégration |
| `feature/*` | Nouvelles fonctionnalités |
| `fix/*` | Corrections |
| `hotfix/*` | Corrections urgentes |
| `release/*` | Préparation des versions |
| `docs/*` | Documentation |

La branche `main` constitue la branche par défaut du modèle de développement HERITIA.

La branche `develop` reste dédiée à l'intégration des fonctionnalités avant leur publication officielle.

```mermaid
flowchart LR
    F[Feature ou Fix]
    PR[Pull Request]
    D[Develop]
    T[Tests et validation]
    M[Main]
    P[Production]

    F --> PR
    PR --> D
    D --> T
    T --> M
    M --> P
```

Les modifications doivent être vérifiées avant leur intégration dans une branche de production.

### Versionnement

Le projet adopte le principe du versionnement sémantique :

```text
MAJOR.MINOR.PATCH
```

Exemple :

```text
1.0.0
1.1.0
1.1.1
2.0.0
```

Les publications officielles doivent être accompagnées de notes de version.

## GitHub Workflow

GitHub constitue l'environnement principal de gestion du développement technique.

### Issues

Les Issues représentent les unités de travail.

Exemples :

```text
[AUTH] Improve administrative authentication

[RBAC] Update institution permissions

[INSTITUTIONS] Improve verification workflow

[MESSAGING] Fix conversation responses

[RESPONSIVE] Improve tablet navigation

[API] Integrate institution affiliation service
```

Chaque Issue doit présenter clairement son objectif et ses critères de validation.

### GitHub Projects

Les Issues et Pull Requests sont organisées selon leur progression.

```text
Backlog
  |
Ready
  |
In Progress
  |
In Review
  |
Testing
  |
Done
```

L'état `Blocked` permet d'identifier les tâches qui dépendent d'une autre fonctionnalité ou d'un service backend.

### Dépendances backend

Lorsqu'une fonctionnalité dépend de HERITIA API, cette dépendance doit être explicitement indiquée dans l'Issue correspondante.

Exemples de labels :

```text
api-required
backend-dependency
```

Une simulation locale ne doit être utilisée que lorsqu'elle ne compromet pas l'intégration future du service réel.

## Sécurité

La sécurité constitue une responsabilité permanente de HERITIA Admin.

### Principes fondamentaux

- Le frontend n'est jamais l'autorité finale des permissions.
- HERITIA API doit vérifier les accès et les opérations sensibles.
- Les documents confidentiels doivent rester privés.
- Les institutions doivent rester isolées les unes des autres.
- Les actions critiques doivent demander confirmation.
- Les opérations sensibles doivent pouvoir être auditées.
- Les mots de passe et secrets ne doivent jamais être stockés dans le navigateur.
- Les communications doivent utiliser HTTPS en production.

### Protection des routes

Les routes administratives doivent être protégées par des mécanismes de contrôle adaptés.

Les vérifications doivent prendre en compte :

- L'état de la session.
- Les rôles.
- Les permissions.
- Le Workspace actif.
- Le statut du compte.
- Les éventuelles restrictions institutionnelles.

### Sessions

La gestion des sessions doit respecter les mécanismes d'authentification définis par HERITIA API.

La conservation des jetons doit être étudiée en fonction des risques de sécurité, notamment les injections de scripts et les détournements de session.

Lorsque l'architecture le permet, les cookies sécurisés et `HttpOnly` doivent être privilégiés pour les jetons sensibles, avec les protections CSRF appropriées.

### Journalisation

Les opérations administratives sensibles doivent pouvoir faire l'objet d'un suivi.

Les événements concernés comprennent notamment :

- Les modifications de permissions.
- Les validations institutionnelles.
- Les changements de statut.
- Les publications.
- Les suppressions.
- Les opérations de modération.
- Les actions administratives critiques.

Les journaux de sécurité ne doivent pas exposer de mots de passe, de jetons ou de données personnelles inutiles.

### Signalement des vulnérabilités

Les vulnérabilités doivent être signalées de manière responsable.

Contact :

[security@heritia.org](mailto:security@heritia.org)

Les détails sensibles concernant une vulnérabilité non corrigée ne doivent pas être publiés directement dans une Issue publique.

## Offline-first et faible connectivité

HERITIA accorde une importance particulière aux conditions de connectivité rencontrées en République démocratique du Congo.

HERITIA Admin doit évoluer vers une expérience capable de rester utilisable lorsque la connexion est instable ou limitée.

Les mécanismes envisagés comprennent :

- La détection de l'état du réseau.
- La conservation des brouillons autorisés.
- La reprise des opérations interrompues.
- La réduction des données transférées.
- L'optimisation des images.
- La pagination des listes.
- La gestion appropriée du cache.
- La synchronisation des opérations compatibles.

### Limites des opérations hors connexion

Toutes les opérations administratives ne doivent pas être exécutées hors connexion.

Certaines opérations nécessitent une validation immédiate du serveur, notamment :

- Les modifications de permissions.
- Les validations institutionnelles.
- Les publications officielles.
- Les opérations de sécurité.
- Les modifications administratives critiques.

Un brouillon conservé localement ne doit jamais être présenté comme un contenu officiellement enregistré ou publié tant que le serveur n'a pas confirmé l'opération.

Les documents confidentiels et les données personnelles sensibles ne doivent pas être conservés hors connexion sans mécanisme de protection approprié.

## Tests et validation

La qualité de HERITIA Admin repose sur la validation des fonctionnalités depuis les interfaces réelles de la plateforme.

Une fonctionnalité ne peut pas être considérée comme entièrement opérationnelle uniquement parce que son code compile ou que son endpoint répond correctement.

### Vérifications techniques

Avant de proposer une modification, exécuter les scripts de vérification disponibles.

```bash
npm run build
```

Selon les scripts configurés :

```bash
npm run lint

npm run typecheck
```

### Tests fonctionnels

Les principaux scénarios de validation comprennent :

- Connexion administrative.
- Déconnexion.
- Protection des routes.
- Gestion des rôles.
- Navigation entre Workspaces.
- Consultation des institutions.
- Création et vérification des institutions.
- Traitement des affiliations.
- Consultation des joueurs institutionnels.
- Envoi et réception des messages.
- Réponse dans les conversations.
- Réception des notifications.
- Création des articles.
- Validation et publication des contenus.
- Gestion des paramètres.
- Gestion des fichiers.
- Vérification responsive.

### Tests entre applications

Les fonctionnalités impliquant plusieurs applications doivent être testées de bout en bout.

Exemple :

```text
Inscription depuis HERITIA Web
  |
Enregistrement par HERITIA API
  |
Persistance dans PostgreSQL
  |
Notification dans HERITIA Admin
  |
Validation institutionnelle
  |
Actualisation du compte joueur
```

Ces tests doivent permettre de vérifier la cohérence des données entre les différentes applications.

### Tests de non-régression

Chaque correction doit être accompagnée de vérifications permettant de s'assurer qu'elle n'introduit pas de nouveaux problèmes dans les fonctionnalités déjà disponibles.

Les tests doivent couvrir les différents Portals et les sections accessibles de leurs Sidebars.

Les résultats doivent distinguer les fonctionnalités vérifiées, celles nécessitant une correction et celles restant à tester.

## Conventions de développement

Le développement de HERITIA Admin repose sur des standards communs de qualité, de lisibilité et de maintenance.

### TypeScript

- Privilégier le typage strict.
- Éviter les utilisations inutiles de `any`.
- Ne pas utiliser `@ts-ignore` sans justification.
- Définir des types explicites lorsque cela améliore la compréhension.
- Maintenir des contrats cohérents avec HERITIA API.

### Architecture

- Respecter la séparation des responsabilités.
- Privilégier les composants modulaires.
- Réutiliser les Features existantes.
- Éviter la duplication de logique métier.
- Centraliser les configurations communes.
- Maintenir la cohérence des services.

### Formatage du code

Le code doit être organisé de manière verticale avec des lignes courtes et lisibles.

Les expressions complexes doivent être réparties de manière à faciliter leur compréhension.

Les composants et fonctions doivent porter des noms explicites.

### Commentaires

Les commentaires doivent être rédigés en français, dans un langage naturel, clair et professionnel.

Ils doivent expliquer les décisions et comportements qui nécessitent une clarification.

Les commentaires décoratifs, les dessins, les emojis et les explications évidentes doivent être évités.

### Composants stratégiques

Le Menu, le Breadcrumb, les Layouts administratifs, les mécanismes d'authentification et les composants de contrôle des accès doivent faire l'objet d'une attention particulière.

Toute modification de ces éléments doit préserver la cohérence des différents Portals.

### Messages de commit

Les messages de commit doivent permettre d'identifier clairement la nature des modifications.

```text
feat: add institution affiliation dashboard

fix: correct administrative messaging

refactor: improve workspace navigation

docs: update administrative documentation

test: validate institutional access permissions

style: improve tablet and mobile layouts

security: improve administrative route protection
```

Chaque commit doit correspondre à une modification cohérente.

## Documentation

La documentation technique et fonctionnelle du projet est conservée dans le répertoire :

```text
docs/
```

Document de référence initial :

```text
docs/admin-platform-specification.md
```

La documentation couvre notamment :

- Les différents dashboards.
- Les Portals.
- Les Features.
- Les rôles et permissions.
- Les Workspaces.
- Les institutions.
- Les workflows administratifs.
- La gestion des contenus.
- Les principes de sécurité.
- L'intégration avec HERITIA API.

Les documents généraux de l'écosystème sont centralisés progressivement dans :

- [HERITIA Docs](https://github.com/HERITIA-RDC/heritia-docs)
- [HERITIA Standards](https://github.com/HERITIA-RDC/heritia-standards)

Les informations confidentielles et les documents juridiques signés ne doivent pas être publiés dans les dépôts publics.

## Contributions

HERITIA adopte un modèle de développement collaboratif à accès contrôlé.

La publication du code source permet de consulter et de comprendre l'architecture du projet.

Elle ne constitue pas une invitation générale à contribuer au développement officiel.

Les contributions officielles sont réservées aux collaborateurs expressément invités ou autorisés par les responsables habilités de HERITIA.

### Processus de contribution

Avant de commencer une tâche :

1. Consulter GitHub Projects.
2. Recevoir ou sélectionner une Issue autorisée.
3. Vérifier ses dépendances.
4. Consulter les standards techniques.
5. Créer une branche appropriée.
6. Développer la fonctionnalité.
7. Réaliser les vérifications techniques.
8. Effectuer les tests fonctionnels.
9. Ouvrir une Pull Request.
10. Demander une revue.
11. Intégrer la modification après validation.

Les collaborateurs doivent respecter les conventions techniques, les accords de confidentialité et les dispositions relatives à la propriété intellectuelle.

### Partenariats

HERITIA reste ouvert aux collaborations institutionnelles, scientifiques, académiques, culturelles et technologiques.

Des autorisations particulières peuvent être accordées dans le cadre de conventions spécifiques.

Les demandes de collaboration peuvent être adressées à :

[contact@heritia.org](mailto:contact@heritia.org)

## Licence

HERITIA Admin est protégé par la **HERITIA Proprietary Software License (HPSL 1.0)**.

Le code source est accessible publiquement à des fins de consultation, de transparence et de compréhension technique.

HERITIA demeure un logiciel propriétaire et ne constitue pas un projet Open Source.

Toute réutilisation, redistribution ou exploitation du code propriétaire en dehors des permissions expressément accordées nécessite une autorisation écrite du titulaire des droits.

Les contributions officielles sont réservées aux collaborateurs invités ou autorisés.

Les permissions accordées par les conditions d'utilisation de GitHub demeurent applicables.

Les bibliothèques, dépendances et ressources provenant de tiers restent soumises à leurs licences respectives.

La consultation publique du code ne confère aucun droit général d'exploitation de la marque, des personnages, des ressources graphiques ou des créations originales de HERITIA.

Consulter les conditions complètes :

[HERITIA Proprietary Software License 1.0](./LICENSE.md)

## Contact

| Information | Coordonnées |
| :--- | :--- |
| Organisation | HERITIA |
| Fondateur | Akonkwa Hubert |
| Site officiel | [heritia.org](https://heritia.org) |
| Organisation GitHub | [HERITIA-RDC](https://github.com/HERITIA-RDC) |
| Contact général | [contact@heritia.org](mailto:contact@heritia.org) |
| Assistance | [support@heritia.org](mailto:support@heritia.org) |
| Sécurité | [security@heritia.org](mailto:security@heritia.org) |

---

## HERITIA

Préserver, transmettre et valoriser le patrimoine congolais à travers la technologie.

HERITIA Admin accompagne les institutions, les administrateurs, les chercheurs et les professionnels dans la construction d'un patrimoine numérique structuré, accessible et durable.

**Copyright © 2026 HERITIA. Tous droits réservés.**

HERITIA Proprietary Software License, version 1.0.
