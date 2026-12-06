# Extractable components

## AdminShell
- Source: `src/app/layouts/admin-shell.tsx`
- Category: layout
- Description: Responsive sidebar, workspace selector, sticky header and content frame.
- Extractable props: activePath, collapsed, workspaceName, userName, notificationCount.
- Hardcoded: HERITIA logo position, navigation icon family, sidebar geometry, all CSS.

## PageHeader
- Source: `src/shared/components/navigation/page-header.tsx`
- Category: layout
- Description: Eyebrow, page title, supporting copy and action region.
- Extractable props: eyebrow, title, description, actions.

## StatCard
- Source: `src/shared/components/data-display/stat-card.tsx`
- Category: basic
- Description: Metric card with colored icon tile, value and trend detail.
- Extractable props: label, value, detail, trend, icon.

## Card
- Source: `src/shared/components/ui/card.tsx`
- Category: basic
- Description: Bordered white surface with subtle green-tinted shadow.
- Extractable props: children, className.

## Button
- Source: `src/shared/components/ui/button.tsx`
- Category: basic
- Description: Primary, secondary, outline, ghost, destructive and link actions.
- Extractable props: variant, size, loading, disabled.

## Input and Select
- Sources: `src/shared/components/ui/input.tsx`, `src/shared/components/ui/select.tsx`
- Category: basic
- Description: Consistent rounded form controls with focus rings and responsive width support.
- Extractable props: placeholder, disabled, value, options.
