# Shared layouts

## `src/app/layouts/admin-shell.tsx`

The authenticated application shell renders a fixed responsive sidebar, workspace selector, permission-filtered navigation, sticky top bar, main content outlet, profile/logout control, and mobile overlay. The complete implementation is the source file `src/app/layouts/admin-shell.tsx`; its active visual structure is:

```tsx
return (
  <div className="min-h-screen bg-background">
    {mobileOpen ? <button className="fixed inset-0 z-40 bg-navy/55 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Fermer la navigation" /> : null}
    <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-navy text-white transition-[width,transform] lg:translate-x-0", mobileOpen ? "translate-x-0" : "-translate-x-full", collapsed && "lg:w-20")}>{sidebar}</aside>
    <div className={cn("transition-[padding] lg:pl-64", collapsed && "lg:pl-20")}>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/95 px-4 backdrop-blur-md sm:px-6">...</header>
      <main className="mx-auto w-full max-w-[1440px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
    </div>
    <ConfirmDialog ... />
  </div>
);
```

Sidebar implementation details: 256px desktop width, 80px collapsed width, deep navy `#0B3C5D` surface, 64px logo header with the official mark on white, translucent workspace switcher, icon capsules, steel-blue active menu, section dividers, and a secondary profile/logout panel. Mobile uses the complete expanded menu over a navy translucent backdrop; the navigation scrolls with its scrollbar visually hidden.
