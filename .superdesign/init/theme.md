# Theme

## Compact token summary

- Font: Geist Variable, system sans-serif.
- Background `#f8fafc`; foreground `#0f172a`; card/popover `#ffffff`.
- Primary green `#047857`; secondary pale green `#ecfdf5`; success `#059669`.
- Muted surface `#f1f5f9`; muted text `#64748b`.
- Warning `#d97706`; info `#0284c7`; destructive `#b42318`.
- Border `#e2e8f0`; input `#dbe3ec`; focus ring `#059669`.
- Radius base `0.875rem`; controls use 10px, inner rows 12px and cards 16px.
- Shadows: small `0 1px 2px rgb(15 23 42 / 0.04)`; card `0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px rgb(15 23 42 / 0.025)`; medium `0 12px 30px rgb(15 23 42 / 0.07)`.
- Responsive breakpoints follow Tailwind defaults; shell switches at `lg`, dashboard metrics at `sm` and `xl`.

## Raw source: `src/index.css`

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/geist";
:root {
  font-family: "Geist Variable", system-ui, sans-serif;
  color-scheme: light;
  --background: #f8fafc; --foreground: #0f172a; --card: #ffffff; --card-foreground: #0f172a;
  --popover: #ffffff; --popover-foreground: #0f172a; --primary: #047857; --primary-foreground: #ffffff;
  --secondary: #ecfdf5; --secondary-foreground: #065f46; --muted: #f1f5f9; --muted-foreground: #64748b;
  --accent: #fffbeb; --accent-foreground: #92400e; --destructive: #b42318; --destructive-foreground: #ffffff;
  --success: #059669; --warning: #d97706; --info: #0284c7; --border: #e2e8f0; --input: #dbe3ec;
  --ring: #059669; --radius: 0.875rem; --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.04); --shadow-md: 0 12px 30px rgb(15 23 42 / 0.07); --shadow-card: 0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px rgb(15 23 42 / 0.025);
}
@theme inline {
  --font-sans: "Geist Variable", sans-serif; --font-heading: "Geist Variable", sans-serif;
  --color-background: var(--background); --color-foreground: var(--foreground); --color-card: var(--card);
  --color-card-foreground: var(--card-foreground); --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary); --color-secondary-foreground: var(--secondary-foreground); --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground); --color-accent: var(--accent); --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive); --color-destructive-foreground: var(--destructive-foreground); --color-success: var(--success);
  --color-warning: var(--warning); --color-info: var(--info); --color-border: var(--border); --color-input: var(--input); --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px); --radius-md: calc(var(--radius) - 2px); --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 4px); --radius-2xl: calc(var(--radius) + 10px);
}
* { box-sizing: border-box; }
html { min-width: 320px; scroll-behavior: smooth; }
body { margin: 0; min-width: 320px; min-height: 100vh; background: var(--background); color: var(--foreground); }
button, input, textarea, select { font: inherit; }
::selection { background: #cde8d5; color: #123b24; }
```

No standalone Tailwind config: Tailwind v4 tokens live in `src/index.css`.
