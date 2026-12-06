# Routes

Router: React Router v7 configured in `src/app/router/app-router.tsx`. All authenticated dashboard routes use `AdminShell` and permission guards.

- `/login` → `src/features/authentication/pages/login-page.tsx`
- `/admin` → `src/features/dashboard/pages/dashboard-page.tsx` (platform dashboard)
- `/admin/users`, `/admin/institutions`, `/admin/verification`, `/admin/articles`
- `/admin/museum`, `/admin/parks`, `/admin/explorer`, `/admin/chronology`
- `/admin/expeditions`, `/admin/communities`, `/admin/moderation`
- `/admin/notifications`, `/admin/audit`, `/admin/settings`
- `/museum/:workspaceId`, `/park/:workspaceId`, `/school/:workspaceId`, `/university/:workspaceId`, `/expert` → same dashboard shell with context-specific child pages
- `/dev/design-system` → component catalogue

The `/admin` dashboard renders a page header, four metric cards, a priority-work list, and active-context card. All content must be preserved during visual refinement.
