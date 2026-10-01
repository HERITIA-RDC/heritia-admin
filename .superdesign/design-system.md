# HERITIA Admin — Design System

## Product and direction

HERITIA Admin is a responsive institutional administration dashboard. Preserve its full information architecture, permissions, workspace contexts, content and actions. The approved visual direction is the existing Superdesign draft “HERITIA Admin — Vue générale” (v1) and the user-provided screenshot reference.

## Visual language

- Quiet, professional, contemporary administration interface.
- Pale slate page background with clean white surfaces.
- Structure comes from fine cool-gray borders and extremely soft, low-opacity shadows; never use heavy floating shadows.
- Emerald green is reserved for brand identity, primary actions, selected navigation, positive states and focus.
- Sky blue communicates neutral information; amber communicates attention and pending work; red is reserved for destructive or critical states.
- Keep whitespace generous but information density appropriate for a dashboard.

## Tokens

- Font: Geist Variable for all UI and headings.
- Page: `#f8fafc`; cards/popovers: `#ffffff`; primary text: `#0f172a`; secondary text: `#64748b`.
- Primary emerald: `#047857`; pale emerald: `#ecfdf5`; emerald text: `#065f46`.
- Border: `#e2e8f0`; input border: `#dbe3ec`.
- Info: `#0284c7` on sky-tinted surfaces.
- Warning: `#d97706` on amber-tinted surfaces.
- Destructive: `#b42318` on red-tinted surfaces.
- Card shadow: `0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px rgb(15 23 42 / 0.025)`.
- Elevated shadow: `0 12px 30px rgb(15 23 42 / 0.07)` only for transient or hovered elements.
- Radius: 10px controls, 12px inner rows, 16px cards.

## Components

- Sidebar: white fixed surface, fine right border, subtle section labels, selected item in pale emerald with a 2px emerald left accent. Preserve all existing navigation entries.
- Header: white/translucent sticky surface with a fine lower border and compact controls.
- Page header: small emerald context pill, strong compact title, muted supporting text and a single emerald primary action.
- Metric cards: white 16px-radius surfaces, fine border and soft shadow; icon tiles may use emerald, slate, amber or sky according to meaning.
- Content panels: same surface treatment as metric cards. Nested actionable rows use borders and 12px radius rather than stronger shadows.
- Forms: inputs remain flat with borders and focus rings. Search, category filter and reset controls specifically have no box shadow.
- Statuses: compact outlined/tinted pills with semantic colors.

## Responsive behavior

- Desktop sidebar becomes a mobile drawer below `lg`.
- Dashboard metrics: one column on phones, two on tablets, four on wide screens.
- Main panels stack until wide desktop.
- Preserve readable padding: 16px phone, 24px tablet, 32px desktop.
- No horizontal document overflow at 320px and above.

## Fidelity constraints

Use only Geist, the colors, spacing, radii and component styles above. Do not introduce gradients, decorative fonts, glossy effects, oversized shadows or new content. Preserve existing content and behavior.
