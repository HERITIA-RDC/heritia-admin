# Gouvernance HERITIA et validation centrale

## Principe directeur

```text
HERITIA
  ├─ Super Admin — contrôle global, sécurité, rôles et permissions critiques
  └─ Admin HERITIA — actions déléguées, limitées par rôle, scope et mission
         │
         ▼
VALIDATION CENTRALE HERITIA
  ├─ Institutions ── membres
  ├─ Experts ─────── contenus
  └─ Communautés ─── membres
         │
         ▼
PLAYERS ── quizzes · expéditions · badges
         │
         ▼
PASSEPORT CULTUREL ── progression
```

## Invariants applicatifs

1. Une institution ou un expert produit un contenu et le soumet.
2. HERITIA révise, approuve puis publie officiellement lorsque le workflow l’exige.
3. Une publication officielle possède une validation centrale et un éditeur HERITIA identifiés.
4. La provenance originale n’est jamais remplacée par l’identité du validateur ou du publicateur.
5. Toute transition de workflow crée un événement d’activité et une notification ciblée.
6. Le Super Admin conserve le contrôle global. Un Admin HERITIA ne voit et n’exécute que les actions autorisées par ses permissions, son scope et ses missions.
7. Une institution, un expert ou une communauté ne peut pas s’attribuer une permission de publication centrale.
8. Les comptes proviennent du parcours HERITIA Web. L’administration permet de les consulter, de les relier à un workspace et de demander des modifications traçables, mais pas d’en créer arbitrairement.
9. Les pièces de vérification restent privées. Les écrans non autorisés n’en exposent que des métadonnées minimales.
10. Les joueurs, leurs badges, expéditions, résultats de quiz et passeports culturels restent liés à leurs workspaces et à un historique de progression.

## États de contenu

```text
DRAFT → SUBMITTED → UNDER_REVIEW → APPROVED → PUBLISHED
                      ├────────────→ REVISION_REQUIRED
                      └────────────→ REJECTED

PUBLISHED / REJECTED / DRAFT → ARCHIVED
ARCHIVED → état précédent autorisé
```

Les transitions sont vérifiées dans le service de contributions. La publication exige les droits centraux, enregistre l’identité HERITIA responsable et rend le contenu visible côté web.

## Contrats backend à préserver

- `sourceType`, `sourceId`, `sourceName` : provenance du producteur.
- `submittedBy`, `submittedAt` : responsabilité de la soumission.
- `validatedBy`, `validatedAt`, `decision` : décision centrale.
- `publishedBy`, `publishedAt`, `visibleOnWeb` : publication officielle.
- `workspaceId`, `scope`, `permissions` : isolement et autorisation.
- `activityEvents` : journal append-only des actions significatives.
- `notifications` et `administrativeMessages` : coordination sans remplacer l’audit.

Ces champs ne doivent pas être fusionnés : ils répondent à des responsabilités différentes et permettent de reconstituer l’historique complet d’une donnée.
