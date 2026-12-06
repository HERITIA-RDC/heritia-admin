# HERITIA Admin

Frontend d’administration de la plateforme **HERITIA**.

`heritia-admin` regroupe les interfaces utilisées par l’équipe HERITIA, les institutions partenaires et les professionnels autorisés pour gérer, vérifier, contribuer et administrer les différents contenus et services de la plateforme.

---

## À propos de HERITIA

HERITIA est une plateforme numérique dédiée à la découverte, à la transmission et à la valorisation de l’histoire, de la culture, du patrimoine et de la mémoire de la République démocratique du Congo.

L’écosystème HERITIA est organisé en plusieurs projets indépendants :

```text
HERITIA
│
├── heritia-web
│   └── frontend public et utilisateur
│
├── heritia-admin
│   └── frontend d’administration
│
├── heritia-api
│   └── API centrale du projet
│
├── heritia-docs
│   └── documentation et données documentaires
│
└── autres services spécialisés
```

Les différents projets communiquent entre eux via `heritia-api`.

`heritia-admin` ne dépend donc pas directement du code de `heritia-web`.

---

## Objectif de `heritia-admin`

Le projet fournit une plateforme administrative commune permettant de gérer plusieurs types d’espaces.

### Administration HERITIA

- HERITIA Super Admin
- HERITIA Admin

### Institutions

- Écoles
- Universités
- Musées
- Parcs nationaux

### Professionnels et experts

- Enseignants
- Chercheurs
- Historiens
- Archéologues
- Professionnels du patrimoine
- Professionnels de la lecture
- Professionnels de l’histoire et de la culture

Chaque utilisateur ne voit que les modules auxquels ses rôles et permissions lui donnent accès.

---

## Principes architecturaux

HERITIA Admin repose principalement sur :

```text
Shared Admin Platform
+
Portals
+
Features
+
Roles
+
Permissions
+
Workspaces
```

Un dashboard n’est pas une application indépendante.

Les différents espaces réutilisent les mêmes fonctionnalités communes.

Exemple :

```text
Museum Portal
│
├── Museum Features
├── Notifications
├── Verification
├── Settings
└── Shared Components
```

---

## Portals

Les principaux portals sont :

```text
src/portals/
│
├── heritia/
├── school/
├── university/
├── museum/
├── park/
└── expert/
```

Un **Portal** définit principalement :

- le dashboard ;
- la navigation ;
- les modules accessibles ;
- le contexte du workspace.

Il ne doit pas dupliquer la logique métier des `features`.

---

## Features

Les fonctionnalités principales sont organisées dans :

```text
src/features/
│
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

Une Feature contient la logique fonctionnelle réutilisable par les différents portals.

---

## Contrôle d’accès

HERITIA Admin utilise une architecture basée sur :

- Roles ;
- Permissions ;
- Scopes ;
- Workspaces.

Conceptuellement :

```text
User
↓
Roles
↓
Permissions
↓
Scopes
↓
Workspaces
↓
Authorized Features
```

Un utilisateur peut disposer de plusieurs rôles.

Exemple :

```text
Historien
+
Staff Musée
```

ou :

```text
Chercheur
+
Membre Université
```

---

## Permissions

Les permissions sont granulaires.

Exemple :

```text
articles.read
articles.create
articles.update
articles.submit
articles.review
articles.publish
```

Autres domaines :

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

Le frontend utilise ces permissions pour adapter l’interface.

La sécurité définitive sera toujours appliquée par `heritia-api`.

---

## Workspaces

Les institutions sont organisées en workspaces.

Exemples :

```text
school:{id}
university:{id}
museum:{id}
national-park:{id}
```

Lorsqu’un utilisateur possède plusieurs espaces autorisés, il peut changer de contexte via un `WorkspaceSwitcher`.

---

## Intégration avec `heritia-api`

Les données métier principales sont maintenant persistées dans PostgreSQL via
`heritia-api` : contributions, expéditions, workflow éditorial, archives,
institutions, communautés, utilisateurs, joueurs, paramètres, messages,
notifications, missions, demandes administratives, ressources des modules et
journal d'activité.

```text
UI → services asynchrones → REST /api/v1/admin → Prisma → PostgreSQL
                         ↖ invalidations SSE ────┘
```

Copier `.env.example` vers `.env.local` si l'API locale n'utilise pas la valeur
par défaut :

```text
VITE_HERITIA_API_URL=http://localhost:3000/api/v1
```

Au démarrage d'une session de démonstration, le fournisseur de données hydrate
les caches des services avant d'afficher l'application. Une erreur serveur
affiche un écran réessayable ; une mutation n'annonce son succès qu'après la
réponse de l'API.

### Module encore simulé

- authentification, identité, rôles et sélection du workspace de démonstration.

Les données métier des dashboards démarrent vides et sont chargées depuis les
services REST. Le téléversement de fichiers reste indisponible tant que le
service de stockage n'est pas raccordé ; aucun fichier fictif n'est injecté.

Le contexte `actor` envoyé par le frontend sert uniquement à tester les règles
métier. Il devra être dérivé côté serveur d'un jeton signé avant mise en
production.

### Important

Les composants et pages ne doivent pas appeler directement :

```ts
localStorage.getItem(...)
localStorage.setItem(...)
```

Le stockage local est réservé à la session d'authentification de démonstration.
Les données métier ne doivent jamais revenir à une source locale.

---

## Fichiers et documents

Les gros fichiers ne doivent pas être stockés en Base64 dans `localStorage`.

Cela concerne notamment :

- PDF ;
- certifications ;
- documents légaux ;
- images volumineuses ;
- vidéos ;
- archives.

Pendant la phase frontend, seuls leurs métadonnées et états temporaires peuvent être simulés.

La gestion réelle sera assurée plus tard par :

```text
Frontend
↓
Upload Service
↓
heritia-api
↓
Storage
```

---

## Structure du projet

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
│   │
│   └── types/
│
└── README.md
```

---

## Rôle des principaux dossiers

### `src/app`

Contient la structure générale de l’application :

- layouts ;
- providers ;
- routing ;
- guards.

### `src/shared`

Contient les éléments réutilisables dans toute la plateforme :

- composants UI ;
- formulaires ;
- feedback ;
- navigation ;
- hooks ;
- helpers ;
- types partagés.

### `src/features`

Contient les fonctionnalités métier.

Exemple :

```text
features/museum
```

peut être utilisé par :

```text
Museum Portal
HERITIA Admin Portal
Expert Portal
```

selon les permissions.

### `src/portals`

Définit la composition des différents dashboards.

Un Portal ne doit pas réimplémenter les Features.

### `src/services`

Contient les interfaces avec les sources de données.

Aujourd’hui :

```text
Storage Services
```

Demain :

```text
API Services
```

### `src/mocks`

Contient uniquement les données temporaires utilisées pour le développement frontend.

Ces données seront progressivement remplacées lorsque `heritia-api` sera connecté.

---

## Workflow de contenu

HERITIA Admin utilise un workflow de validation.

```text
DRAFT
↓
SUBMITTED
↓
UNDER_REVIEW
↓
APPROVED
↓
PUBLISHED
```

États complémentaires possibles :

```text
REVISION_REQUIRED
REJECTED
ARCHIVED
```

Créer et publier un contenu sont deux actions différentes.

Un contributeur peut par exemple avoir la permission :

```text
articles.create
articles.submit
```

sans avoir :

```text
articles.publish
```

---

## Vérification des profils

Les profils professionnels et institutionnels peuvent fournir des documents de vérification.

Workflow conceptuel :

```text
PROFILE CREATED
↓
DOCUMENTS SUBMITTED
↓
PENDING REVIEW
↓
VERIFIED
```

ou :

```text
REVISION_REQUIRED
REJECTED
```

Un document fourni ne signifie jamais automatiquement que le profil est vérifié.

---

## Données publiques et privées

HERITIA distingue strictement les données publiques et les données utilisées pour la vérification.

### Données potentiellement publiques

- nom ;
- rôle ;
- institution ;
- domaine ;
- expérience ;
- description ;
- photo de profil.

### Données privées

- diplômes ;
- certifications ;
- documents légaux ;
- justificatifs ;
- données internes de vérification.

Les documents privés ne doivent jamais être exposés automatiquement dans les profils publics ou les Communautés.

---

## Documentation

La documentation principale se trouve dans :

```text
docs/
```

Document de référence :

```text
docs/admin-platform-specification.md
```

Il décrit notamment :

- les dashboards ;
- les rôles ;
- les permissions ;
- les institutions ;
- les workflows ;
- les workspaces ;
- les principes de sécurité ;
- les attentes pour `heritia-api`.

---

## Installation

Le projet frontend sera initialisé progressivement.

Une fois l’environnement technique installé :

```bash
npm install
```

Puis :

```bash
npm run dev
```

Le serveur de développement sera lancé via Vite.

---

## Scripts

Les scripts définitifs seront ajoutés pendant l’initialisation technique du frontend.

Ils comprendront notamment :

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

Un script TypeScript pourra également être ajouté :

```bash
npm run typecheck
```

---

## Variables d’environnement

Les variables seront documentées dans :

```text
.env.example
```

La principale variable future sera liée à l’API :

```env
VITE_API_BASE_URL=
```

Aucun secret ne doit être stocké dans le frontend.

---

## GitHub Workflow

Le développement HERITIA utilise :

### Issues

Les Issues représentent les unités de travail.

Exemples :

```text
[AUTH] Implement admin authentication

[RBAC] Add permission system

[MUSEUM] Build collections management

[PARK] Build fauna management
```

### GitHub Projects

GitHub Projects est utilisé pour piloter les Issues et Pull Requests.

Workflow recommandé :

```text
Backlog
↓
Ready
↓
In Progress
↓
In Review
↓
Done
```

Un état `Blocked` peut être utilisé lorsqu’une tâche dépend du backend ou d’une autre feature.

---

## Dépendances Backend

Lorsqu’une fonctionnalité dépend de `heritia-api`, l’Issue correspondante doit clairement indiquer cette dépendance.

Exemples :

```text
api-required
backend-dependency
```

Pendant l’attente, une simulation locale peut être utilisée uniquement si cela ne bloque pas l’architecture future.

---

## Code Quality

Le projet doit respecter :

- TypeScript strict ;
- composants modulaires ;
- séparation des responsabilités ;
- noms explicites ;
- formatage lisible ;
- absence de logique métier dans les composants UI ;
- commentaires utiles uniquement ;
- commentaires professionnels en français ;
- aucun `any` inutile ;
- aucun `@ts-ignore` sans justification.

Principe :

```text
UI
↓
Hooks / Context
↓
Services
↓
Data Source
```

---

## Sécurité

Principes fondamentaux :

1. le frontend n’est jamais l’autorité finale des permissions ;
2. les permissions doivent également être vérifiées par `heritia-api` ;
3. les documents privés restent privés ;
4. un Admin Institution ne peut accéder qu’à son scope ;
5. les actions critiques doivent demander confirmation ;
6. les actions sensibles doivent pouvoir être auditées ;
7. aucun mot de passe ou secret ne doit être stocké dans `localStorage`.

---

## Design

HERITIA Admin appartient à la même identité visuelle que HERITIA Web.

Cependant les objectifs diffèrent.

### HERITIA Web

```text
Exploration
Culture
Narration
Immersion
```

### HERITIA Admin

```text
Productivité
Clarté
Structure
Contrôle
Gestion
```

L’Admin conserve notamment :

- identité HERITIA ;
- logo ;
- famille typographique ;
- vert HERITIA ;
- blanc ;
- couleurs neutres ;
- accessibilité.

---

## Responsive

HERITIA Admin doit fonctionner sur :

- desktop ;
- laptop ;
- tablette ;
- mobile lorsque les fonctions le permettent.

Les dashboards restent principalement orientés vers une utilisation professionnelle sur ordinateur, sans négliger les tailles d’écran intermédiaires.

---

## Statut du projet

HERITIA Admin est actuellement dans sa phase initiale de développement.

Travail en cours :

```text
Architecture
↓
Documentation
↓
Repository structure
↓
Frontend initialization
↓
Authentication
↓
RBAC
↓
Admin Shell
↓
Portals
↓
Features
↓
HERITIA API integration
```

---

## Contribution

Avant de commencer une tâche :

1. consulter GitHub Projects ;
2. sélectionner ou recevoir une Issue ;
3. vérifier ses dépendances ;
4. créer la branche appropriée ;
5. développer ;
6. tester ;
7. ouvrir une Pull Request ;
8. demander une review ;
9. merger uniquement après validation.

---

## HERITIA

HERITIA Admin fait partie de l’écosystème HERITIA.

L’objectif n’est pas simplement de fournir un tableau de bord administratif.

La plateforme doit permettre aux administrateurs, institutions, chercheurs, enseignants et professionnels du patrimoine de collaborer autour d’une infrastructure commune capable d’alimenter de manière structurée et vérifiable l’expérience HERITIA.
