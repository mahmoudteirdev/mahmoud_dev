# UI Design System: Brutalist Portfolio

## 1. Core Principles
- High-contrast black and white surfaces paired with neon green (`#ADFF2F`) and stark accent colors.
- Bold, oversized uppercase typography in `JetBrains Mono`.
- Thick `2px`–`4px` solid `#000000` borders and zero soft drop shadows (solid offset shadows only).
- Raw, utilitarian interactions (instant color inversions and crisp offset shadow shifts).

## 2. Color Palette (`app/globals.css`)
- **Background:** `#FFFFFF` (Pure White with subtle `24px` radial dot grid) & `#F4F4F0` (`--color-brutal-bg`)
- **Foreground / Borders:** `#000000` (`--color-brutalist-black`)
- **Primary Accent (Neon):** `#ADFF2F` (`--color-neon`)
- **Secondary Accent (Pink):** `#FF3366` (`--color-brutal-pink`)
- **Secondary Accent (Cyan):** `#00E5FF` (`--color-brutal-cyan`)

## 3. Typography
- **Font Family:** `JetBrains_Mono` loaded via `next/font/google` in `app/layout.tsx` (`--font-mono`, mapped to `--font-display` in `@theme`).
- **Headings:** Extra-bold / black weight (`font-extrabold` / `font-black`), tight tracking (`tracking-tighter`), uppercase.
- **Body & Labels:** Monospace uppercase labels for HUD/OS elements and readable bold body copy.

## 4. Brutalist Utilities & Components

### Shadows (`app/globals.css`)
- `.neo-shadow`: `8px 8px 0px 0px rgba(0, 0, 0, 1)`
- `.neo-shadow-sm`: `4px 4px 0px 0px rgba(0, 0, 0, 1)`
- `.neo-shadow-hover`: translates `(-4px, -4px)` to `12px 12px 0px 0px rgba(0, 0, 0, 1)`
- `.brutal-shadow`: `6px 6px 0px 0px rgba(0, 0, 0, 1)`
- `.brutal-shadow-hover`: translates `(-2px, -2px)` to `6px 6px 0px 0px rgba(0, 0, 0, 1)`

### Buttons & Cards
- Sharp `0px` border radius, `2px`–`4px` black borders, hover inversion (`bg-black text-neon` or `bg-neon text-black`) and active press offset.
- Custom brutalist Toast (`BrutalistToast`), Confirmation Modal (`BrutalistConfirm`), Command Palette (`CMD+K`), and Intercepting Project Modal (`@modal/(.)project/[id]`).

## 5. Tailwind CSS v4 `@theme` Configuration
Defined in [app/globals.css](file:///g:/Coding/mahmoud-dev/app/globals.css):

```css
@import "tailwindcss";

@theme {
  --font-mono: var(--font-mono);
  --font-display: var(--font-mono);

  --color-neon: #adff2f;
  --color-brutalist-black: #000000;
  --color-brutal-bg: #F4F4F0;
  --color-brutal-pink: #FF3366;
  --color-brutal-cyan: #00E5FF;

  --shadow-neo: 8px 8px 0px 0px rgba(0, 0, 0, 1);
  --shadow-neo-sm: 4px 4px 0px 0px rgba(0, 0, 0, 1);
  --shadow-neo-hover: 12px 12px 0px 0px rgba(0, 0, 0, 1);
}
```
