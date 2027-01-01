# HopOn Design System

Use this palette for all future app work. The user's HTML reference sets the visual direction: serif page titles, softly raised controls, rounded repeated items, clear imagery and floating mobile navigation. Do not use the Impeccable skill for this project.

## Palette

- Deep Lagoon Teal: #0E6973. Primary buttons, navigation, headings, route lines.
- Tropical Aqua Teal: #118C8C. Progress indicators, secondary accents, active controls.
- Pure White: #FFFFFF. Background across the entire app and primary surfaces.
- Soft Seafoam: #BAD9CE. Supporting accents and avatars, not the app background.
- Sunshine Lemon: #F2BB16. Active navigation icons, selected route markers, important action accents.
- Warm Amber Ochre: #BF820F. Warning accents. This is the valid six-digit value supplied by the user.
- Supporting neutral surfaces and dark text use low-chroma teal tints. Red is reserved for errors and emergency states.

## Implementation

Shared tokens and final theme rules live in src/styles/lagoon-theme.css, imported after layout styles. Use the --brand-* tokens instead of adding new brand hex values. Existing parent layout styles provide the reference composition; the shared theme overrides their previous palette.

Role homes and shared white tactile controls live in src/styles/home.css. Primary commands use bold Deep Lagoon Teal with white text; yellow is a supporting accent. Parent, attendant and admin open on a role home with working shortcuts. The demo workspace selector is separate from role navigation. Authentication restoration remains pending a product decision.

Georgia is the locally available display serif; Inter/system sans is used for controls, labels and data. Mobile uses a floating four-tab dock, generous touch targets, and stacked content. Operational tables stay dense on desktop and become individually framed records on mobile. Keep section layouts unframed and use visual depth selectively on controls and repeated items.

Verify changed screens at 320, 390, 768 and 1440 pixels, including keyboard navigation, contrast and working controls. Bright yellow and aqua should not carry small white text.
