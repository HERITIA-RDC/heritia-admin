# Theme

## Compact token summary

- Font: Geist Variable, system sans-serif.
- Background `#f7f9fc`; foreground `#0b3c5d`; card/popover `#ffffff`.
- Primary green `#047857`; secondary pale green `#e9f5ee`; success `#059669`.
- Muted surface `#eef3f8`; muted text `#4a6fa5`.
- Blue palette: navy `#0b3c5d`, midnight `#191970`, royal `#1e3a8a`, steel `#4682b4`, slate `#4a6fa5`.
- Warning `#4a6fa5`; info `#4682b4`; destructive `#b42318` reserved for critical actions.
- Border `#d7e2ec`; input `#b9cadb`; focus ring `#047857`.
- Radius base `0.875rem`; controls use 10px, inner rows 12px and cards 16px.
- Shadows: small `0 1px 2px rgb(15 23 42 / 0.04)`; card `0 1px 2px rgb(11 60 93 / 0.05)`; medium `0 14px 36px rgb(11 60 93 / 0.12)`.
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
  --background: #f7f9fc; --foreground: #0b3c5d; --card: #ffffff; --card-foreground: #0b3c5d;
  --popover: #ffffff; --popover-foreground: #0b3c5d; --primary: #047857; --primary-foreground: #ffffff;
  --secondary: #e9f5ee; --secondary-foreground: #065f46; --muted: #eef3f8; --muted-foreground: #4a6fa5;
  --accent: color-mix(in srgb, #4682b4 14%, white); --accent-foreground: #0b3c5d; --destructive: #b42318; --destructive-foreground: #ffffff;
  --success: #059669; --warning: #4a6fa5; --info: #4682b4; --navy: #0b3c5d; --midnight: #191970;
  --royal: #1e3a8a; --steel: #4682b4; --slate-blue: #4a6fa5; --border: #d7e2ec; --input: #b9cadb;
  --ring: #047857; --radius: 0.875rem; --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.04); --shadow-md: 0 14px 36px rgb(11 60 93 / 0.12); --shadow-card: 0 1px 2px rgb(11 60 93 / 0.05);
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
html { scroll-behavior: smooth; }
body { margin: 0; min-height: 100vh; background: var(--background); color: var(--foreground); }
button, input, textarea, select { font: inherit; }
::selection { background: color-mix(in srgb, var(--steel) 24%, white); color: var(--navy); }
```

No standalone Tailwind config: Tailwind v4 tokens live in `src/index.css`.
