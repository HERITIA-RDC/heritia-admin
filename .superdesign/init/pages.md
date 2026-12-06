# Page dependency trees

## `/admin` — main dashboard

Entry: `src/features/dashboard/pages/dashboard-page.tsx`

- `src/app/layouts/admin-shell.tsx`
  - `src/features/authentication/use-auth.ts`
  - `src/shared/components/data-display/avatar-display.tsx`
  - `src/shared/components/overlays/confirm-dialog.tsx`
  - `src/shared/components/ui/button.tsx`
  - `src/shared/components/ui/dropdown-menu.tsx`
  - `src/shared/utils/cn.ts`
- `src/features/dashboard/pages/dashboard-page.tsx`
  - `src/app/router/workspace-routing.ts`
  - `src/features/dashboard/resource-definitions.ts`
  - `src/shared/components/data-display/stat-card.tsx`
    - `src/shared/components/ui/card.tsx`
    - `src/shared/utils/cn.ts`
  - `src/shared/components/feedback/status-badge.tsx`
  - `src/shared/components/navigation/page-header.tsx`
  - `src/shared/components/ui/button.tsx`
  - `src/shared/components/ui/card.tsx`
- `src/index.css`

## `/admin/:feature` — resource management pages

Entry: `src/features/dashboard/components/feature-management-page.tsx`

- `src/features/dashboard/resource-definitions.ts`
- `src/shared/components/navigation/page-header.tsx`
- `src/shared/components/ui/button.tsx`
- `src/shared/components/ui/card.tsx`
- `src/shared/components/ui/input.tsx`
- `src/shared/components/ui/select.tsx`
- feedback, overlay, dialog, label, textarea and permission components
- `src/index.css`

## `/login`

Entry: `src/features/authentication/pages/login-page.tsx`

- authentication service/context
- `src/shared/components/ui/button.tsx`
- `src/shared/components/ui/input.tsx`
- `src/shared/components/ui/card.tsx`
- `src/index.css`
