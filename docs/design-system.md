# Binge Cloud UI — "Marquee" design system

The single source of truth for how the app looks. Every component should follow it.
Reference: the Marquee direction (top nav, cinematic split hero, solid surfaces).

## Principles

1. **Solid, never glass.** No `backdrop-blur`, no translucent panels (`bg-card/60`,
   `bg-black/40` as a surface), no glow shadows (`shadow-[0_0_…]`), no blurred colour blobs.
   Scrims behind modals are a plain `bg-black/60`. Overlays on images are fine.
2. **Theme tokens only.** Use `bg-background`, `bg-card`, `bg-popover`, `bg-muted`,
   `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary` / `text-primary`,
   `text-good` (ratings). Never `text-white`/`bg-white`/`zinc-*` for surfaces or text, except
   white text on a solid coloured fill (`bg-primary`, red, green) or inside a `dark` scope.
   Tints like `bg-foreground/5` are OK for hover states and subtle chips.
3. **Things on imagery or video stay dark** in both themes: wrap them in `className="dark …"`.
4. **Readable.** Body text `text-sm`/`text-base` in `text-foreground` or `text-muted-foreground`.
   No text below 60% opacity. Avoid tiny all-caps `tracking-widest` labels (`text-[9px]`,
   `text-[10px] uppercase tracking-[0.4em]`); use sentence case `text-xs font-semibold
   text-muted-foreground` for labels instead.
5. **Calm motion.** Hover: colour change or `scale-[1.03]` on posters. No `hover:-translate-y`,
   no pulsing, no `animate-pulse` except skeletons.

## Tokens (see app/globals.css)

| Token | Light | Dark |
|---|---|---|
| background | #f5f7fb | #04070d |
| card / popover | #ffffff | #0a1220 |
| muted | #e3e9f3 | #141d2e |
| border | #c8d3e3 | #22304a |
| foreground | #0b1220 | #f5f8fc |
| muted-foreground | #475569 | #9aa6b8 |
| primary | #2563eb | #2563eb |
| good (ratings) | #15803d | #22c55e |

Font: Manrope (already global).

## Shape & spacing

- Radius: `rounded-lg` (8px) for buttons, inputs, posters, thumbnails; `rounded-xl` (12px)
  for cards and modals. No `rounded-[20px]`/`rounded-[24px]`/`rounded-full` buttons
  (except icon-only circular controls and avatars).
- Page gutter: `px-6 lg:px-20`. Section spacing: `py-6` to `py-8` between rows.
- Shadows: `shadow-sm` for cards, `shadow-xl`/`shadow-2xl` for modals and popovers only.

## Components

**Buttons** (`h-10`/`h-11`/`h-12`, `rounded-lg`, `font-bold text-sm`):
- Play / main action: `bg-foreground text-background hover:bg-foreground/85`
- Primary: `bg-primary text-white hover:bg-blue-700`
- Secondary: `bg-muted text-foreground hover:bg-foreground/10`
- Outline icon: `size-11 rounded-lg border-2 border-border hover:bg-muted`
- Ghost: `text-muted-foreground hover:text-foreground hover:bg-muted`

**Section header** (rows, page sections): `h2 text-xl md:text-2xl font-black tracking-tight`
left, then `See all` link (`text-sm font-semibold text-muted-foreground hover:text-foreground`
with a chevron) and square arrow buttons (`size-9 rounded-lg bg-muted`). No blue accent bar.

**Page header**: `h1 text-2xl md:text-4xl font-black tracking-tight` + optional one-line
`text-muted-foreground` description. No accent bar.

**Poster card**: `rounded-lg overflow-hidden bg-muted` 2:3 image, hover `scale-[1.03]`
and a `ring-2 ring-primary`; title `text-sm font-semibold text-foreground line-clamp-1`;
meta `text-xs text-muted-foreground` (year · type · rating in `text-good`).
Badges on posters: small solid chips (`bg-primary text-white` or `bg-black/70 text-white`,
`text-[11px] font-bold px-1.5 py-0.5 rounded`).

**Landscape card** (continue watching, episodes): 16:9 `rounded-lg`, progress bar
`h-1 bg-primary` at the bottom, title and meta below the image (not over it).

**Chip / tab**: `h-9 px-4 rounded-lg text-sm font-semibold`; active `bg-foreground
text-background`, idle `bg-muted text-muted-foreground hover:text-foreground`.

**Inputs / selects**: `h-11 rounded-lg bg-card border border-border text-sm`,
focus `border-primary ring-2 ring-primary/20`.

**Modal / dialog / sheet**: scrim `bg-black/60`; panel `bg-popover text-popover-foreground
border border-border rounded-xl shadow-2xl`; header row = title (`text-lg font-black`) +
square close button (`size-9 rounded-lg hover:bg-muted`); body `p-5`/`p-6`;
footer actions right-aligned using the buttons above. Sheets: full-height side panel,
`rounded-none sm:rounded-l-xl`, same header pattern.

**Empty states**: use `shared/components/feedback/EmptyState.tsx`.

**Skeletons**: `shared/components/ui/skeleton.tsx` (`bg-foreground/5 animate-pulse`),
shaped exactly like the real component, using the same classes for layout.
