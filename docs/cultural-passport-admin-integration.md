# Recherche administrative du Passeport culturel

## Périmètre

La route Joueurs d'HERITIA Admin (`/admin/players` et les routes Joueurs des
espaces institutionnels) affiche les numéros officiels reçus de l'API et permet
une recherche exacte. Les résultats sont limités par les permissions et le
périmètre institutionnel contrôlés par HERITIA API. Le numéro ne sert jamais à
authentifier son titulaire.

## Contrat attendu de l'API

`GET /admin/players?passportNumber=HA0001-H` doit accepter la requête d'un
administrateur doté de `players.read`, normaliser le numéro et chercher le
passeport dans PostgreSQL avec un index. La réponse conserve la structure
actuelle `{ items: Player[] }` et inclut au plus le joueur accessible à cet
administrateur. Un administrateur institutionnel ne peut obtenir que les
joueurs de son établissement, même en connaissant un numéro valide d'un autre
établissement. La limitation des tentatives d'énumération appartient à l'API.

Chaque `Player` renvoyé par cette route inclut dans `culturalPassport` :

- `passportNumber: string | null`, au format officiel `XX0001-H` ;
- `issuedAt: string | null`, date ISO de délivrance ;
- les champs autorisés déjà disponibles, dont le nom, le statut joueur et
  l'affiliation.

Le client accepte également `passportNumber` et `passportIssuedAt` au premier
niveau pour assurer la transition si d'autres réponses Admin les emploient.
La réponse ne doit jamais être une recherche publique du propriétaire.

## Comportement du client

La saisie est normalisée en majuscules avant la requête. Une recherche serveur
est lancée uniquement pour un numéro au format valide. Le résultat est de
nouveau comparé au numéro demandé avant affichage : une API ancienne ignorant
le filtre ne peut ainsi présenter un autre passeport comme correspondance.
Les recherches par nom ou institution restent locales sur la liste autorisée
déjà chargée. Chargement, erreur et absence de résultat ont des états distincts.

Le numéro et la date sont aussi montrés sur les cartes de joueurs et le centre
de progression lorsqu'ils existent dans la réponse. Aucune valeur de
passeport n'est générée dans Admin et l'absence de numéro n'est pas remplacée
par une donnée fictive.

## État de vérification

Le 4 décembre 2026, la route API examinée filtre désormais `passportNumber`
avec une recherche PostgreSQL par identifiant unique, vérifie `players.read`,
applique le périmètre institutionnel et limite les recherches à 20 par minute.
Le client vérifie encore le numéro de la réponse avant de l'afficher. Les
contrôles locaux couvrent la normalisation, le format, la requête avec
`workspaceId` et le rejet d'une réponse ne correspondant pas au numéro. Le
parcours complet avec des passeports persistés et plusieurs rôles
administratifs reste à tester dans un environnement API/PostgreSQL disponible.
