# UI Context

## Theme

The current interface is the Create Next App starter. No ReadYou design system, upload form or conversation view is implemented. Follow the [Apple-Design requirement](../AGENTS.md) before interface work.

## Colors

`frontend/app/globals.css` switches with `prefers-color-scheme`. Tailwind maps the variables through `@theme inline`. The page also uses zinc, black and white utilities directly.

| Role | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| Background | `--background` | `#ffffff` | `#0a0a0a` |
| Foreground | `--foreground` | `#171717` | `#ededed` |

No dedicated surface, muted, accent, border, error or success tokens defined.

## Typography

| Role | Font | Mapping |
| --- | --- | --- |
| Starter page | Geist | `--font-geist-sans` to `--font-sans` |
| Monospace | Geist Mono | `--font-geist-mono` to `--font-mono` |

`layout.tsx` loads both via `next/font/google`. Body CSS uses Arial, Helvetica, sans-serif. The page applies `font-sans`.

## Border Radius

Inline code uses `rounded` and action links use `rounded-full`. Panel and modal radii are undefined.

## Component Library

React, Next Image and Tailwind utilities. No separate UI kit or shared component directory found.

## Layout Patterns

The root layout uses a full-height flex column. The centered main column uses `max-w-3xl`. Content shifts toward left alignment at `sm` and action links switch from vertical to horizontal at `md`. Preserve accessible names, keyboard navigation and responsive readability.

## Icons

The page uses Next and Vercel SVG assets from `frontend/public/`. No icon package or product icon scale is established.
