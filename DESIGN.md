---
name: WishfulTree 3D
description: Warm candlelit midnight winter palette and tactile pill design system extracted from the WishfulTree Landing Page for unified application across the 3D Christmas tree platform.
colors:
  holiday-crimson: "#B11E31"
  garnet-brick: "#941828"
  crimson-shadow: "#781220"
  holly-berry: "#D92B42"
  nordic-pine: "#166138"
  evergreen-deep: "#0D3B22"
  candlelight-gold: "#F8AD1E"
  warm-amber-glow: "#FBBF24"
  midnight-void: "#040A16"
  starlight-navy: "#0F2242"
  winter-dusk: "#071124"
  hearth-navy: "#0E2240"
  warm-parchment: "#EED6BB"
  snow-pure: "#FFFFFF"
  snow-powder: "#F8FAFC"
  glacial-ice: "#DBEAFE"
  frost-sparkle: "#E0F2FE"
typography:
  display:
    fontFamily: "ChristmasJewelry, Baloo 2, sans-serif"
    fontSize: "2.95rem"
    fontWeight: 400
    lineHeight: 1.32
    letterSpacing: "0.04em"
  headline:
    fontFamily: "ChristmasJewelry, Baloo 2, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.04em"
  title:
    fontFamily: "Baloo 2, Nunito, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 800
    lineHeight: 1.4
    letterSpacing: "0em"
  body:
    fontFamily: "Nunito, Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.7
    letterSpacing: "0.01em"
  label:
    fontFamily: "Baloo 2, Nunito, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.01em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.holiday-crimson}"
    textColor: "{colors.warm-parchment}"
    typography: "{typography.title}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-secondary:
    backgroundColor: "{colors.nordic-pine}"
    textColor: "{colors.warm-parchment}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
  button-gold:
    backgroundColor: "{colors.candlelight-gold}"
    textColor: "{colors.evergreen-deep}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "6px 12px"
  button-hud-utility:
    backgroundColor: "{colors.hearth-navy}"
    textColor: "{colors.warm-parchment}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  pill-countdown:
    backgroundColor: "{colors.nordic-pine}"
    textColor: "{colors.warm-parchment}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  navbar-hearth:
    backgroundColor: "{colors.holiday-crimson}"
    textColor: "{colors.warm-parchment}"
    height: "64px"
    padding: "0 24px"
  surface-modal:
    backgroundColor: "{colors.hearth-navy}"
    textColor: "{colors.warm-parchment}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

# Design System: WishfulTree 3D

## Overview

**Creative North Star: "Candlelit Midnight Hearth"**

WishfulTree 3D pairs a deep starlit midnight winter canvas with warm candlelit hearth tones—crimson brick, Nordic pine green, candlelight amber gold, and warm parchment cream. Extracted from the Landing Page (`LandingPage.tsx`), `AuthModal.tsx`, and the `Scene3D.tsx` lighting environment, this system establishes the unified brand palette meant to replace the cold slate tokens (`#070c10` / `#0d161d` / `dc2626`) still present in the inner workspace modals and navigation bar.

Text avoids clinical `#FFFFFF` white in favor of softened warm parchment (`#EED6BB`) resting over deep navy (`#040A16`–`#0F2242`) and translucent pine surfaces, while pure white (`#FFFFFF`) and ice-blue (`#DBEAFE`) are strictly reserved for frosted winter snow layers. Surfaces lean into cozy roundness, soft glowing hearth halos, and tactile pill geometry designed around a real-time interactive 3D Christmas tree centerpiece.

**Key Characteristics:**
- Warm crimson, pine green, candlelight gold, and parchment cream contrasted cleanly against deep midnight navy skies.
- Localized Vietnamese ornamental display typography (`ChristmasJewelry-VN`) anchored by rounded, friendly UI controls (`Baloo 2`) and clean readable body copy (`Nunito` / `Be Vietnam Pro`).
- Pill-shaped tactile interactive elements bordered by warm translucent parchment hairlines (`#EED6BB` at 20%–50% opacity) rather than cold neutral gray strokes.
- Ambient hearth lighting and soft radial halos that unify 2D overlay chrome with the Three.js PBR winter world.

## Colors

The palette contrasts four warm seasonal pigments against a deep three-step midnight winter sky and reserved glacial snow whites.

### Primary
- **Holiday Crimson** (`#B11E31`): Signature brand red used for the festive top navigation bar (`LandingPage.tsx`), active modal tabs (`AuthModal.tsx`), primary conversion CTAs, notification count badges, and seconds countdown highlights.
- **Garnet Brick** (`#941828`) & **Crimson Shadow** (`#781220`): Lower gradient stops creating masonry warmth and depth along header strips and button hover/shadow edges.
- **Holly Berry** (`#D92B42`): Saturated crimson micro-accent reserved for illustrated holiday berries and active highlight pips.

### Secondary
- **Nordic Pine** (`#166138`): Calm, natural green anchor used for secondary CTAs (`"Tạo Cây Riêng"`), header pill navigation (`"Cây Cộng Đồng"`, `"Đăng Nhập"`), the countdown host capsule, hero badge pills, and secondary action contrast.
- **Evergreen Deep** (`#0D3B22`): Nested inset container background used inside the countdown time-unit badges and dark green hover states.
- **Candlelight Gold** (`#F8AD1E`): High-visibility accent color used for brand wordmark emphasis (`TREE`), hero headline highlights (`"GIÁNG SINH 3D"`), icon strokes across pine buttons, star accents, active music states, and glowing borders.
- **Warm Amber Glow** (`#FBBF24`): Additive Three.js star bloom, tree hearth halo, and active focus ring accent.

### Neutral
- **Midnight Void** (`#040A16`): Deepest full-viewport canvas ground and atmospheric outer boundary matching the 3D WebGL scene vignette.
- **Winter Dusk** (`#071124`) & **Starlight Navy** (`#0F2242`): Radial sky illumination behind the 3D tree (`Scene3D.tsx`), preventing dead-black banding while keeping bright highlights luminous.
- **Hearth Navy** (`#0E2240`): Primary elevated dialog and card surface (as implemented in `AuthModal.tsx`), replacing legacy cold slate `#0D161D` / `#0C141B` panels across the app.
- **Warm Parchment** (`#EED6BB`): Primary foreground text ink, secondary copy (`80%`–`90%` alpha), divider hairlines (`20%` alpha), and pill borders (`35%` alpha).
- **Pure Snow** (`#FFFFFF`), **Powder Snow** (`#F8FAFC`), **Glacial Ice** (`#DBEAFE`), **Frost Sparkle** (`#E0F2FE`): Exclusively for winter snow caps, bottom snowbanks, 3D ground highlights, and decorative ice edges—never used as general UI surface fills.

### Named Rules
**The Parchment-First Ink Rule.** Set all UI headlines, body copy, and interactive button text in Warm Parchment (`#EED6BB`) rather than pure `#FFFFFF`; pure white belongs strictly to snow and frost physics.
**The Gold-Ink Contrast Rule.** Never place Warm Parchment (`#EED6BB`) or Pine Green (`#166138`) text directly over a Candlelight Gold (`#F8AD1E`) background at body/button sizes (`~1.36:1` and `~3.94:1` contrast failures observed in critique); pair `#F8AD1E` surfaces with Evergreen Deep / Midnight Void dark ink (`#0D3B22`, `#091810`, or `#040A16`, `>9:1` contrast), and keep `#EED6BB` over `#B11E31`, `#166138`, or `#0E2240`.
**The Hearth-Over-Slate Rule.** Unify legacy `#070C10` / `#0D161D` dark-slate modals, `Navbar.tsx`, `LeftSideDock.tsx`, and Playground HUD onto Hearth Navy (`#0E2240`) with `#EED6BB` / `#F8AD1E` borders so navigating from Landing to Community Tree or Playground preserves one visual world.
**The Solid-Hearth No-Blur Rule.** Never apply `backdrop-blur-*` (`backdrop-filter: blur`) or semi-transparent glassmorphism over rotating 3D WebGL views or full-screen modal scrims; blurring moving stars, tree lights, and snow causes severe shimmer and muddy text contrast while rotating camera views. Always use crisp solid Hearth fills (`#0E2240`, `#040A16`, `#166138`, `#B11E31`, and `bg-[#040A16]/85` flat scrims for blocking modals).

## Typography

**Display Font:** `ChristmasJewelry` (local `/fonts/ChristmasJewelry-VN.ttf` with Vietnamese diacritics, fallback `"Baloo 2", sans-serif`)
**UI / Label Font:** `Baloo 2` (weights 500–800, fallback `"Nunito", sans-serif`)
**Body Font:** `Nunito` paired with `"Be Vietnam Pro"` (`system-ui, sans-serif`; aliased via `font-quicksand` in Tailwind config)

**Character:** Expressive carved holiday serif headlines paired with chubby, joyful rounded pills (`Baloo 2`) and highly legible humanist sans body copy (`Nunito` / `Be Vietnam Pro`).

### Hierarchy
- **Display** (`400`, `1.875rem–3rem` / `text-3xl sm:text-4xl lg:text-5xl`, `1.15` line-height, `0.05em` tracking): Landing hero headline (`CÂY THÔNG ƯỚC NGUYỆN GIÁNG SINH 3D`).
- **Headline** (`400`, `1.25rem–1.5rem`, `1.25` line-height, `0.04em` tracking): Brand wordmark (`WISHFULTREE`) and primary modal titles (`AuthModal`).
- **Title** (`800`, `0.875rem–1rem`, `1.35` line-height): Primary hero CTA labels, countdown headers, and card section titles in `Baloo 2`.
- **Body** (`600`, `0.875rem–1rem`, `1.625` line-height, `max-w-md` ~45ch): Hero lead description and modal helper text in `Nunito` / `Be Vietnam Pro`.
- **Label** (`700`, `0.75rem–0.875rem`, `1.25` line-height, `0.01em`–`0.1em` tracking): Navigation pills, countdown segments, status chips, and uppercase kickers.

### Named Rules
**The Ornamental Scale Floor Rule.** Reserve `ChristmasJewelry` for display sizes (`>= 20px` / `text-xl` and above); set small `12px–14px` badges and micro-kickers in `Baloo 2` so thin ornamental serifs never blur at sub-display scale.
**The Single-Font-Fetch Rule.** Keep Google Font imports in one place (`layout.tsx` or `globals.css`, not both) and drop unreferenced aliases (`Quicksand` URL when `Nunito` is mapped).

## Layout

Full-viewport hero composition (`min-h-dvh w-screen`) layering a fullscreen interactive Three.js canvas (`LandingSpace3D` / `Scene3D`) behind a fixed 64px top navigation header (`max-w-7xl mx-auto px-4 sm:px-6`) and an asymmetric 12-column grid (`grid-cols-1 lg:grid-cols-12 gap-8 items-center`).

On desktop (`>= 1024px`), `PerspectiveCamera.setViewOffset` shifts the 3D tree focal center rightwards (`-0.23 * width`), freeing the left 6 columns (`lg:col-span-6`) cleanly for editorial hero copy and CTAs while keeping 3D OrbitControls rotating around the tree's true center axis. On mobile and tablet (`< 1024px`), hero copy sits vertically above the tree footprint with wrapping flex controls and a protective midnight backdrop scrim when text overlaps WebGL glow. Spacing follows a `6px / 12px / 16px / 24px / 32px` cadence with generous outer viewport padding (`16px` mobile, `24px` desktop).

## Elevation & Depth

WishfulTree uses a **Luminous Tonal + Ambient Shadow** depth model rather than stark white drop-shadows:
1. **Deep Sky Ground** (`#040A16` -> `#0F2242` radial canvas backdrop): Anchors WebGL stars, fog (`#040A17`), and snow particles.
2. **Ambient Hearth Glow** (`rgba(251, 191, 36, 0.36)` -> `rgba(234, 88, 12, 0.20)` -> `rgba(177, 30, 49, 0.12)` behind the tree): Separates interactive foreground subjects from deep midnight background without harsh outlines.
3. **Solid Interactive Panels, HUDs & Modals** (`bg-[#0E2240]` or `bg-[#166138]` — **no `backdrop-blur`**): Defined by uniform `1px` Warm Parchment (`rgba(238, 214, 187, 0.25–0.35)`) or Candlelight Gold (`rgba(248, 173, 30, 0.45–0.65)`) borders, top snow-rim inset highlight (`inset 0 2px 0 rgba(248, 250, 252, 0.50)`), and deep midnight drop shadows (`0 12px 28px rgba(4, 10, 22, 0.78)`).

### Shadow Vocabulary
- **Hero Text Legibility Shadow**: `0 4px 18px rgba(0, 0, 0, 0.55)` (lifts Warm Parchment headline over 3D particles).
- **Gold Accent Text Glow**: `0 2px 12px rgba(248, 173, 30, 0.40)` (soft warmth on Candlelight Gold headline line).
- **Christmas Snow-Rim Button Shadow**: `inset 0 2px 0 rgba(248, 250, 252, 0.55), 0 8px 18px rgba(4, 10, 22, 0.72)` (adds frost sheen along flat/rounded top edge without directional border clash).
- **Header & Trim Shadow**: `0 18px 40px rgba(4, 10, 22, 0.90)` (deep grounding beneath floating HUDs, docks, and modals).

## Shapes

- **Restrained Architectural Geometry (`6px–8px`)**: Primary/secondary CTAs, header controls, zoom buttons, and countdown boxes use crisp `8px` (`rounded-lg`) corners with compact button padding (`8px 16px` hero CTAs, `6px 12px` header actions) instead of oversized capsule pills, giving flat top edges where settled winter frost rests naturally.
- **Compact Status Badges (`4px`)**: Inner countdown time units and count chips use tight `4px` (`rounded`) framing.
- **Modal & Panel Framing (`12px`)**: Elevated dialog surfaces (`AuthModal`, `CreateTreeModal`, `WishDetailModal`, `ShareTreeModal`, `ChristmasMusicCard`) adopt `12px` corners (`rounded-xl`) paired with `1px solid rgba(238, 214, 187, 0.30)`.
- **Festive Navbar & Frost Trim**: A full-width glacial snow & icicle rim hangs behind interactive header layers (`z-0`), accented on wide screens (`>= 1280px`) by subtle corner bell/star ornaments outside the reading column, and paired with compact `ButtonFrostCap` trims across flat button tops.

## Components

### Buttons (Solid Hearth + Christmas Decorations)
- **Shape & Typography:** Restrained `8px` radius (`rounded-lg`), `font-baloo font-bold`, compact balanced padding (`8px 16px` primary, `8px 14px` secondary, `min-h-[40px]` touch/HUD targets), subtle press settle (`active:translate-y-[1px]`).
- **Primary (`button-primary`):** Solid Holiday Crimson (`bg-[#B11E31] hover:bg-[#941828]`), Warm Parchment ink (`#EED6BB`), `border border-[#EED6BB]/30 hover:border-[#F8AD1E]`, topped by `<ButtonSnowCap variant="icicle" | "corner" />` (+ `ornament="holly"` on hero/action CTAs) and snow-rim inset highlight.
- **Secondary (`button-secondary`):** Solid Nordic Pine (`bg-[#166138] hover:bg-[#0D3B22]`), Warm Parchment ink (`#EED6BB`), `border border-[#EED6BB]/30 hover:border-[#F8AD1E]`, topped by `<ButtonSnowCap variant="puffy" | "corner" />` and snow-rim inset highlight (`no backdrop-blur`).
- **Gold Highlight (`button-gold`):** Solid Candlelight Gold (`bg-[#F8AD1E] hover:bg-[#FBBF24]`) paired with Evergreen Deep ink (`text-[#0D3B22]` / `#091810`) and `border border-[#EED6BB]/40` for AA+ legibility.
- **HUD Utility (`button-hud-utility`):** Solid Hearth Navy (`bg-[#0E2240] hover:bg-[#166138]`), Warm Parchment ink (`text-[#EED6BB] hover:text-[#F8AD1E]`), `border border-[#EED6BB]/30 hover:border-[#F8AD1E]`, snow-rim top highlight `shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)]` (use `<ButtonSnowCap variant="corner" />` only on `>= 96px` wide buttons, rely on snow-rim shadow on small square icon buttons).

### Chips & Countdown Pill
- **Countdown (`pill-countdown`):** Solid Nordic Pine capsule (`bg-[#166138]`, `8px` radius, `border border-[#EED6BB]/35`) with `<ButtonSnowCap variant="puffy" ornament="holly" />` holding nested solid Evergreen Deep (`#0D3B22`) day/hour/minute badges (`4px` radius) and a Holiday Crimson (`#B11E31`) seconds badge with Warm Parchment (`#EED6BB`) & bright gold (`#FDE68A`) text. Wraps cleanly below `420px`.

### Cards & Modals
- **Hearth Modal (`surface-modal`):** Solid Hearth Navy (`bg-[#0E2240]`) card (`12px` radius `rounded-xl`, `20px–24px` padding), `border border-[#F8AD1E]/45` or `border-[#EED6BB]/30`, subtle upper-right Crimson (`#B11E31` at 20%) and lower-left Pine (`#166138` at 30%) radial glows clipped inside the card, nested inputs/wells in Midnight Void (`bg-[#040A16]`), crowned with `<ButtonSnowCap variant="icicle" ornament="holly" />` and Warm Parchment typography. Modal scrims use solid opacity (`bg-[#040A16]/85`) without `backdrop-blur`.

### Navigation
- **Festive Hearth Header (`navbar-hearth`):** Full-width `64px` fixed bar in deep Holiday Crimson (`#B11E31` -> `#781220`), `z-50`, holding the left `WishfulTree` wordmark and right pine/navy action cluster with clear `focus-visible` outlines (`2px solid #F8AD1E`).

## Reusable Palette & Tailwind Copy-Paste Guide (For Future Pages)

### CSS / Tailwind Theme Tokens (`tailwind.config.ts` & `globals.css`)
- **Canvas Backgrounds**: `bg-[#040A16]` (page/canvas base), `bg-[#071124]` (winter dusk inset), `bg-[#0E2240]` (solid cards/HUDs/popovers — `.festive-glass` alias), `bg-[#0F2242]` (sky gradient highlight).
- **Festive Surfaces & CTAs**:
  - Crimson CTA: `bg-[#B11E31] hover:bg-[#941828] text-[#EED6BB] border border-[#EED6BB]/30 hover:border-[#F8AD1E]`
  - Pine CTA / Active Mode: `bg-[#166138] hover:bg-[#0D3B22] text-[#EED6BB] border border-[#F8AD1E]/55`
  - Gold CTA / Highlight Tab: `bg-[#F8AD1E] hover:bg-[#FBBF24] text-[#0D3B22] font-bold border border-[#EED6BB]/40`
  - Solid HUD Utility Button: `bg-[#0E2240] hover:bg-[#166138] text-[#EED6BB] hover:text-[#F8AD1E] border border-[#EED6BB]/30 hover:border-[#F8AD1E] shadow-[inset_0_2px_0_rgba(248,250,252,0.52),0_8px_18px_rgba(4,10,22,0.72)] rounded-lg font-baloo font-bold`
- **Inputs & Nested Wells**: `bg-[#040A16] border border-[#EED6BB]/25 focus:border-[#F8AD1E] text-[#EED6BB] placeholder-[#EED6BB]/45 rounded-lg`
- **Text & Hairline Dividers**: `text-[#EED6BB]` (primary), `text-[#EED6BB]/80` (secondary), `text-[#F8AD1E]` (highlight/icons), `border-[#EED6BB]/20` (dividers).

### Festive Button Decoration Components (`FestiveSnowDecor.tsx`)
- Import `{ ButtonSnowCap, HangingStocking, HangingCandyCane, HangingBauble, HangingGoldBell }` from `@/components/festive/FestiveSnowDecor`.
- Ensure parent buttons/panels with `<ButtonSnowCap />` have `relative` positioning and **do not** set `overflow-hidden` on the outer button/card so `-top-[7px]` snow caps sit crisply along the top rim.

## Do's and Don'ts

### Do:
- **Do** build all new pages, dashboards, modals, and HUDs using the **Solid Hearth Palette** (`#040A16`, `#0E2240`, `#B11E31`, `#166138`, `#F8AD1E`, `#EED6BB`) and `.festive-glass` / Tailwind tokens documented above.
- **Do** use `rounded-lg` (`8px`) for buttons/inputs/pills and `rounded-xl` (`12px`) for cards/modals, using uniform borders (`border`) paired with `inset` snow-rim shadows rather than directional `border-b-2` on rounded corners.
- **Do** preserve `min-h-dvh` and stack or scrim hero copy cleanly on `<1024px` screens so illuminated 3D tree ornaments never collide with foreground text.
- **Do** attach `focus-visible` `2px` Candlelight Gold (`#F8AD1E`) rings and explicit `aria-label` attributes to every icon-only trigger.
- **Do** gate ambient animations (`animate-swing`, `autoRotate`, `SnowParticles`) under `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** use `backdrop-blur-*`, `backdrop-filter`, or murky translucent backgrounds over WebGL 3D canvases.
- **Don't** stretch `#EED6BB` cream text across a `#B11E31 -> #F8AD1E` horizontal gradient (it drops contrast on the gold side to `~1.36:1`).
- **Don't** paste `ButtonSnowCap` onto small square (`40x40px`) icon buttons (use the snow-rim `inset` top shadow instead); reserve `ButtonSnowCap` for wide buttons (`>= 96px`) and card/modal tops.
- **Don't** apply thick asymmetric borders like `border-b-2` on `rounded-lg` / `rounded-xl` buttons/cards (clashes cleanly against curved corners and triggers design warnings).
- **Don't** mix legacy cold dark-slate surfaces (`#070C10`, `#0D161D`, `#0C141B`, Tailwind `red-600`/`emerald-600`) with the WishfulTree Hearth palette on any route.
- **Don't** introduce developer/infrastructure copy (`Supabase`, `OTP 6 số`, `Slug`, `GLB`, `Draco`) into end-user festive modals or buttons.

