# Shared layouts

## `src/app/layouts/admin-shell.tsx`

The authenticated application shell renders a fixed responsive sidebar, workspace selector, permission-filtered navigation, sticky top bar, main content outlet, profile/logout control, and mobile overlay. The complete implementation is the source file `src/app/layouts/admin-shell.tsx`; its active visual structure is:

```tsx
return (
  <div className="min-h-screen bg-background">
    {mobileOpen ? <button className="fixed inset-0 z-40 bg-foreground/35 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Fermer la navigation" /> : null}
    <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-card transition-transform lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full", collapsed && "lg:w-20")}>{sidebar}</aside>
    <div className={cn("transition-[padding] lg:pl-72", collapsed && "lg:pl-20")}>
      <header className="sticky top-0 z-30 flex h-17 items-center justify-between border-b bg-background/92 px-4 backdrop-blur-md sm:px-6">...</header>
      <main className="mx-auto w-full max-w-[1540px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
    </div>
    <ConfirmDialog ... />
  </div>
);
```

Sidebar implementation details: 288px desktop width, 80px collapsed width, white card surface, 68px logo header, bordered workspace switcher, icon + text nav links, active link in brand green, profile/logout footer. Mobile sidebar slides over a dark translucent backdrop.
