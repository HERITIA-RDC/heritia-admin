# Comptes joueurs et administration : état du contrat

## Dimensions métier

Un compte Web possède un état de compte, un état de vérification de l'email, un mode explorateur ou joueur, un profil indépendant, élève ou étudiant, un état d'affiliation, et un état documentaire distincts. Un email vérifié ne valide ni l'affiliation ni les justificatifs. Une affiliation déclarée donne à l'établissement la visibilité nécessaire à son examen, sans ouvrir ses ressources privées. Le joueur indépendant ne possède aucune affiliation obligatoire.

Le contrat Web actuel décrit déjà `accountStatus`, `emailVerificationStatus`, `playerMode`, `profileType`, `affiliation.status`, `documentVerificationStatus` et `statistics` dans `heritia-web/src/shared/auth/auth.types.ts`. Le formulaire transmet l'identifiant de l'institution existante, ou le nom déclaré lorsque l'établissement n'est pas enregistré. Ces valeurs doivent être persistées et reliées à l'utilisateur côté API après l'OTP.

## État constaté dans l'API le 3 décembre 2026

- `GET /admin/players` lit uniquement les lignes `AdminRecord` du domaine `players`. Aucune création de ces lignes depuis l'inscription Web n'est présente dans l'API examinée. La liste vide d'une école ne prouve donc pas l'absence d'élèves inscrits.
- `GET /admin/users` lit les `User` Prisma, mais renvoie `profileType: EXPERT` pour tout compte non administrateur. Il attribue l'institution depuis le premier espace de l'administrateur et transforme `emailVerified` en statut de compte `VERIFIED` ou `PENDING_VERIFICATION`. Ce résultat ne permet pas de connaître le profil joueur, son affiliation ou l'état de ses documents.
- Le schéma Prisma examiné contient `User` et les affiliations des professionnels administratifs, mais aucune relation joueur institutionnel. L'affiliation administrative professionnelle ne doit pas servir à représenter un élève.
- Aucun endpoint d'examen d'affiliation ou de justificatif joueur n'est disponible dans les routes administratives examinées. L'interface Admin ne peut pas inventer une action de validation.

## Contrat nécessaire entre Web, API et Admin

1. Après OTP, l'API crée le compte et, pour un élève ou étudiant, le profil joueur et l'affiliation déclarée dans une transaction. La clé de l'institution existante est son identifiant PostgreSQL. Le nom d'un établissement inconnu reste une déclaration, sans créer d'institution approuvée.
2. L'API expose une liste de joueurs issue de ces relations. Pour l'administrateur institutionnel, elle déduit les institutions autorisées de la session et inclut les affiliations `DECLARED` et `VERIFIED`. Pour l'administration centrale, elle applique les permissions centrales. Le client ne décide jamais seul du périmètre.
3. La réponse distingue au minimum l'identifiant utilisateur, le profil, le mode joueur, le statut du compte, la vérification email, l'institution ou le nom déclaré, le statut d'affiliation, l'état documentaire, les dates d'inscription et d'affiliation, les informations scolaires nécessaires et la progression réelle. Les documents ne sont exposés qu'aux rôles autorisés.
4. Les décisions sur l'affiliation et les documents sont des mutations API autorisées et journalisées, avec motif et auteur. Une demande de correction est notifiée au joueur. La publication de ressources privées vérifie l'affiliation côté serveur.
5. Les messages et notifications réutilisent les services existants et vérifient le lien institutionnel côté API. Les compteurs institutionnels comptent les joueurs déclarés et vérifiés séparément. Les statistiques globales comptent chaque utilisateur une seule fois.
6. Une reprise des comptes existants doit rapprocher les déclarations et les institutions avec revue humaine pour les cas ambigus. Elle conserve les comptes, documents, activités et historiques, sans approuver les justificatifs non examinés.

## État de l'interface Admin

La page Joueurs utilise l'espace actif et distingue chargement, erreur réseau et liste vide. Le compteur du tableau de bord affiche `—` tant que la liste n'est pas chargée correctement. Ces protections n'établissent aucune affiliation à elles seules. Les fiches, décisions et échanges institutionnels demandés restent dépendants des relations et endpoints API décrits ci-dessus.

Les essais de bout en bout doivent ensuite passer par les interfaces Web et Admin, avec un compte de test autorisé et un environnement API/PostgreSQL disponible. Un build ou une liste vide ne démontre pas que l'inscription et l'affiliation fonctionnent.
