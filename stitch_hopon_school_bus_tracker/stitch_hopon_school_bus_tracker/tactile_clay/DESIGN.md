---
name: Tactile Clay
colors:
  surface: '#f8faf7'
  surface-dim: '#d8dbd8'
  surface-bright: '#f8faf7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f1'
  surface-container: '#eceeeb'
  surface-container-high: '#e7e9e6'
  surface-container-highest: '#e1e3e0'
  on-surface: '#191c1b'
  on-surface-variant: '#404945'
  inverse-surface: '#2e312f'
  inverse-on-surface: '#eff1ee'
  outline: '#707975'
  outline-variant: '#bfc9c4'
  surface-tint: '#30685a'
  primary: '#30685a'
  on-primary: '#ffffff'
  primary-container: '#9dd6c5'
  on-primary-container: '#265e51'
  inverse-primary: '#99d2c1'
  secondary: '#715c1f'
  on-secondary: '#ffffff'
  secondary-container: '#fee095'
  on-secondary-container: '#786224'
  tertiary: '#8c4c47'
  on-tertiary: '#ffffff'
  tertiary-container: '#ffb9b3'
  on-tertiary-container: '#81433f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#b5eedd'
  primary-fixed-dim: '#99d2c1'
  on-primary-fixed: '#002019'
  on-primary-fixed-variant: '#145043'
  secondary-fixed: '#fee095'
  secondary-fixed-dim: '#e0c47c'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#584407'
  tertiary-fixed: '#ffdad6'
  tertiary-fixed-dim: '#ffb3ad'
  on-tertiary-fixed: '#390b0a'
  on-tertiary-fixed-variant: '#703531'
  background: '#f8faf7'
  on-background: '#191c1b'
  surface-variant: '#e1e3e0'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  space-2xs: 0.25rem
  space-xs: 0.375rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.25rem
  space-2xl: 1.5rem
  space-3xl: 2rem
  space-4xl: 2.5rem
  gutter-mobile: 1rem
  gutter-tablet: 1.5rem
  gutter-desktop: 2rem
  margin-mobile: 1rem
  margin-tablet: 2rem
  margin-desktop: 3rem
---

## Brand & Style

This design system embodies a modern tactile neumorphism—often termed "soft claymorphism"—combining physical ergonomics with digital precision. The emotional tone is calm, soothing, approachable, and tangible. Surfaces do not feel like flat pixels; they appear molded from warm, matte composite resin or compressed porcelain clay.

The target audience seeks focus, clarity, and delight in utilitarian digital interactions: productivity suites, creative tools, premium dashboards, and personal health/wellness applications. By relying on extruded dual-light illumination, debossed switch wells, and soft pastel state treatments, interfaces built with this system invite physical touch while maintaining crisp contrast for content readability.

## Colors

The palette is rooted in low-saturation natural mineral tones. The foundational surface is a warm, balanced light grey/cream (`#ECEEEB` to `#F4F4F2`), which serves as the neutral zero-plane from which all embossed and debossed surfaces emerge.

- **Primary Accent (`#9DD6C5`)**: Fresh soft mint/sage. Used for affirmative states, primary CTA buttons, elevated active toggles, and active badges. Pairs with a vibrant neon mint rim focus ring (`#00CFCC`).
- **Secondary Accent (`#F6D88E`)**: Soft buttery yellow. Reserved for caution states, warnings, in-progress notices, and warm highlights.
- **Tertiary Accent (`#F5A49D`)**: Soft coral salmon. Used for errors, destructive actions, and urgent notifications.
- **Neutral Surface Tone (`#ECEEEB`)**: The baseline clay substrate. Cards match this surface tone exactly, deriving their boundaries solely from dual ambient shadows and soft highlights rather than sharp borders.
- **Ink & Typography**: Deep slate `#1A202C` for primary headings, softened charcoal `#4A5568` for body text, and muted ash `#7B8794` for labels and disabled indicators.

## Typography

Plus Jakarta Sans provides geometric geometric warmth with rounded letter terminals that harmoniously echo the rounded radii of clay UI containers. Headings are weighted at 600 or 700 to provide solid visual grounding against soft dimensional surfaces. Body and descriptive copy are set in regular weight with open line spacing to maximize legibility against low-contrast tactile planes.

## Layout & Spacing

A 12-column responsive fluid grid governs layouts on desktop and tablet, collapsing to a single- or two-column fluid structure on mobile. Neumorphic elements require generous padding (`space-xl` to `space-3xl`) to prevent the spread of ambient light and drop shadows from colliding or muddying adjacent interactive elements.

- **Desktop (1024px+)**: 12 columns, 32px gutters, 48px outer margins. Maximum layout width caps at 1360px centered.
- **Tablet (640px - 1023px)**: 8 columns, 24px gutters, 32px outer margins.
- **Mobile (< 640px)**: 4 columns, 16px gutters, 16px outer margins.

## Elevation & Depth

Visual depth is achieved through an assumed directional light source positioned at 315° (top-left). Every elevated surface projects dual shadows: a dark ambient shadow cast toward the bottom-right, paired with a soft white specular bounce shadow along the top-left.

- **Level 0 (Flat Canvas)**: `#ECEEEB`. The baseline plane.
- **Level 1 (Subtle Emboss / Resting Cards)**:
  `box-shadow: 4px 4px 10px rgba(166, 175, 166, 0.35), -4px -4px 10px rgba(255, 255, 255, 0.9), inset 1px 1px 1.5px rgba(255, 255, 255, 0.7);`
- **Level 2 (Interactive Buttons / Floating Chips)**:
  `box-shadow: 6px 6px 14px rgba(166, 175, 166, 0.45), -6px -6px 14px rgba(255, 255, 255, 0.95), inset 1px 1px 2px rgba(255, 255, 255, 0.8);`
- **Level 3 (Hover States / Active Floating Modals)**:
  `box-shadow: 10px 10px 22px rgba(166, 175, 166, 0.5), -10px -10px 22px rgba(255, 255, 255, 1), inset 1px 1px 2px rgba(255, 255, 255, 0.9);`
- **Level 4 & 5 (Stacked Overlays & Multi-layer Drawers)**:
  Progressively darker cast shadows combined with stacked visual cards, each layered 6px to 10px downward with descending luminance borders.
- **Recessed / Inset (Text Inputs, Wells, Active Tab Tracks)**:
  Debossed into the canvas using reversed internal shadows:
  `box-shadow: inset 3px 3px 6px rgba(166, 175, 166, 0.45), inset -3px -3px 6px rgba(255, 255, 255, 0.85);`

## Shapes

The design system adopts a soft, pill-first shape geometry (`roundedness: 3`). Interactive elements such as buttons, tags, chips, and segmented pills default to full capsule radii (`9999px` or `rounded-full`).

Cards, dialogs, and large structural panels utilize generous rounded corners (`24px` to `32px`). Sharp corners and angular bevels are strictly avoided, ensuring elements feel tactile, molded, and organic to the touch.

## Components

### Buttons
- **Primary Action**: Full pill radius (`9999px`). Background filled with soft mint `#9DD6C5`. Outer elevation Level 2 with a top-left highlight and subtle inner top rim `inset 0 1px 2px rgba(255,255,255,0.7)`. On hover, elevation expands to Level 3. On active/pressed state, shadow transitions instantly to recessed/inset.
- **Secondary / Neutral**: Substrate clay tone `#ECEEEB` with Level 2 elevation.
- **Disabled**: Flattened plane with faded typography `#A0AAB2`, zero elevation, and faint outline `border: 1px solid rgba(166, 175, 166, 0.25)`.

### Inputs & Form Controls
- **Input Well**: Pill-shaped or 18px rounded container. Recessed inner shadow (`inset 3px 3px 6px rgba(166, 175, 166, 0.45), inset -3px -3px 6px rgba(255, 255, 255, 0.85)`). Background tone slightly darker than canvas (`#E7EAE6`).
- **Focus State**: The input well gains an outer luminous ring: `box-shadow: 0 0 0 3px #00CFCC, inset 2px 2px 4px rgba(166,175,166,0.3)`.

### Chips & Filters
- **Default Chip**: Small pill container with Level 1 elevation and slate text.
- **Selected Chip**: Inset/depressed well or soft mint `#9DD6C5` fill with checkmark prefix and Level 1 elevation.
- **Disabled Chip**: Flat neutral surface with muted grey text.

### Segmented Tabs
- Set inside a debossed, recessed track container.
- The active tab slides over as an extruded Level 1 or Level 2 white/mint pill with crisp typography, creating an authentic physical rocker-switch feeling.

### Alerts & Banners
- Capsule or 16px rounded bars resting at Level 1 elevation.
- Tinted subtly with state tones: mint (`#9DD6C5`) for success, yellow (`#F6D88E`) for warnings, coral (`#F5A49D`) for errors.
- Include a debossed or raised circular icon node on the left for physical grounding.

### Cards & Stacked Elevation
- Main content surfaces with 24px-32px rounded corners.
- Surfaces adopt Level 1 or Level 2 elevation.
- When stacked, multi-layer cards display graduated offsets (Level 1 descending through Level 5), showing darker edge lips underneath to visually represent physical cards resting atop one another.