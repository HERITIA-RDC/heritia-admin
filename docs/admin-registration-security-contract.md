# Contrat backend — inscriptions administratives HERITIA

Ce document décrit les garanties que l'API doit fournir avant l'activation du
flux d'inscription administrative en production. Le frontend ne constitue
jamais une frontière de sécurité.

## Politique des mots de passe

- Longueur minimale : 8 caractères.
- Longueur maximale acceptée : 256 caractères.
- Ne pas supprimer les espaces ni modifier le mot de passe reçu.
- Accepter les phrases de passe et tous les caractères Unicode valides.
- Refuser une liste locale de mots de passe courants.
- Utiliser, lorsqu'il est disponible, un contrôle de compromission respectueux
  de la confidentialité, par exemple une recherche par préfixe de hachage.
- Vérifier `password === confirmPassword` pour l'inscription, le changement et
  la réinitialisation.
- Hacher avec Argon2id et des paramètres réévalués périodiquement. Un secret
  n'est jamais journalisé, chiffré de manière réversible ou stocké dans un
  dossier documentaire.
- Révoquer les autres sessions après un changement ou une réinitialisation.

Routes concernées :

- `POST /api/v1/admin-access/registrations/institution`
- `POST /api/v1/admin-access/registrations/professional`
- `POST /api/v1/auth/change-password`
- `POST /api/v1/auth/reset-password`

## Recherche et rattachement institutionnel

`GET /api/v1/admin-access/institutions?query=...` retourne uniquement les
institutions vérifiées pouvant être sélectionnées publiquement :

```json
[
  {
    "id": "institution-id",
    "name": "Nom officiel",
    "type": "UNIVERSITY",
    "city": "Kinshasa",
    "country": "RDC",
    "status": "VERIFIED"
  }
]
```

La demande conserve `affiliationMode`, `institutionId` et `institutionName`.
Le serveur vérifie que l'identifiant sélectionné correspond réellement à une
institution approuvée. Un professionnel indépendant ne fournit pas
d'institution fictive.

## Transmission des pièces

Les inscriptions utilisent `multipart/form-data`. Le champ `documentManifest`
décrit les pièces et chaque fichier est transmis dans
`documents.<requirementId>`.

Le serveur doit :

1. Recalculer la liste obligatoire à partir de `accessType` sans faire
   confiance au manifeste envoyé par le client.
2. Refuser toute pièce obligatoire absente.
3. Contrôler l'extension, le type MIME et la signature réelle du fichier.
4. Accepter uniquement PDF, JPEG et PNG dans la configuration initiale.
5. Appliquer la limite `VITE_HERITIA_DOCUMENT_MAX_SIZE_MB` côté interface et
   une limite serveur indépendante de valeur équivalente.
6. Renommer les objets avec un identifiant généré et neutraliser le nom fourni.
7. Analyser les fichiers contre les contenus malveillants avant leur mise à
   disposition.
8. Stocker les pièces dans un espace privé, jamais dans un répertoire public.
9. Fournir uniquement des URL signées, courtes et liées à une autorisation.
10. Journaliser les consultations et les décisions sans journaliser le contenu.

## Modèle documentaire

Chaque fichier est associé à :

- `applicationId`
- `requirementId`
- `ownerUserId`
- `storageKey`
- `originalFileName`
- `mimeType`
- `size`
- `checksum`
- `status`
- `reviewNote`
- `reviewedBy`
- `reviewedAt`
- `createdAt`
- `updatedAt`

Statuts autorisés :

- `MISSING`
- `UPLOADED`
- `UNDER_REVIEW`
- `APPROVED`
- `REJECTED`
- `REPLACEMENT_REQUIRED`

## Routes de vérification

- `GET /api/v1/admin-access/applications`
- `GET /api/v1/admin-access/applications/:applicationId`
- `POST /api/v1/admin-access/applications/:applicationId/decisions`
- `POST /api/v1/admin-access/applications/:applicationId/documents/:documentId/decisions`

La décision documentaire accepte `APPROVE`, `REQUEST_REPLACEMENT` ou `REJECT`.
Une observation explicite est obligatoire pour les deux dernières décisions.
Seuls les comptes possédant la permission de vérification peuvent consulter les
fichiers ou enregistrer une décision.

## Tests backend minimaux

- Refus d'un mot de passe de 7 caractères et acceptation à partir de 8.
- Acceptation d'une phrase de passe sans combinaison arbitraire imposée.
- Refus d'un mot de passe courant ou compromis.
- Vérification de la confirmation sur les trois flux de mot de passe.
- Vérification d'un hachage Argon2id et connexion réussie.
- Refus d'une pièce obligatoire absente.
- Refus d'un faux PDF, d'un type MIME interdit et d'un fichier trop volumineux.
- Interdiction de consulter une pièce sans permission.
- Création et expiration correcte d'une URL signée.
- Transition contrôlée de tous les statuts documentaires.
- Conservation du rattachement institutionnel validé.

