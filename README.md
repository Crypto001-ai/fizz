<h1 align="center">FIZZ</h1>

<p align="center"><em>Crack it open.</em></p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#deployment">Deployment</a>
</p>

![FIZZ landing page hero with the aluminium can, citrus slices and the headline "Crack it open."](docs/screenshot.png)

## Overview

**FIZZ** is a concept landing page for a fictional sparkling citrus soda brand. The design uses electric tangerine, blood orange, zesty lime and deep obsidian, bold display type with italic serif accents, glossy metallic surfaces and a light film grain. The page is built as a scroll-driven story: a hero with a floating can, a pinned "can burst" sequence, an interactive flavour lineup, a craft breakdown, a three-step ritual, a closing statement and a waitlist footer.

It is a single-page site written in plain HTML, CSS and JavaScript. Vite handles development and bundling, GSAP and ScrollTrigger drive the animation, and Lenis provides smooth scrolling. Every illustration, including the soda can and the citrus slices, is drawn as inline SVG or painted on a Canvas, so the page loads no external images or fonts.

## Features

- **Loading intro:** a short dark loader with rising bubbles slides away, then the hero headline reveals line by line, the can rises into place, the citrus slices pop in and the rotating badge spins into view.
- **Illustrated aluminium can:** the FIZZ can is an inline SVG with cylindrical metallic gradients, a glossy specular stripe, a lid with a pull-tab and score line, printed label artwork and condensation droplets. The same drawing is reused for the hero, the burst scene and the flavour lineup, and is inlined in the HTML so it shows without JavaScript.
- **Citrus slices drawn in SVG:** blood orange, yuzu, lime, pink grapefruit, calamansi and lemon slices and wedges are generated as SVG with rind, pith, segments and juice highlights.
- **Smooth scrolling:** Lenis smooth scrolling is synced to the GSAP ticker and to ScrollTrigger.
- **Scroll progress bar:** a thin lime bar at the top of the page tracks how far you have scrolled.
- **Hero parallax and tilt:** as you scroll away from the hero, the copy, the can and the citrus slices drift at different speeds. The can floats gently and tilts towards the pointer on devices with a mouse, and bubbles rise through the background.
- **Infinite marquee:** a looping strip ("Pop ✳ Fizz ✳ Sip ✳ Repeat" and the four flavour names) that speeds up with scroll velocity.
- **Pinned can burst:** the burst section pins for about four viewport heights of scrolling (about three on mobile) while a scrubbed timeline plays:
  - the headline "One pull. A whole orchard." settles into the corners,
  - the pull-tab lifts and pops open, revealing the opening,
  - the can kicks and wobbles from the pressure,
  - a full-bleed canvas draws a pressure flash, juice streams, fizzy bubbles and juice droplets that arc out of the opening and fall with gravity,
  - fourteen citrus slices and wedges (ten on mobile) fly out, spin and drift across the viewport, split into a back layer and a front layer for parallax depth,
  - a column of micro-bubbles keeps rising from the open can,
  - step indicators (Chill, Pull, Burst, Orchard) and short captions follow the progress.
  All particles follow seeded paths based on scroll progress, so the sequence plays backwards cleanly when you scroll up.
- **Interactive flavour lineup:** four flavours (Blood Orange, Yuzu Lime, Pink Grapefruit and Calamansi Gold) in an accessible tab list. Choosing one flips the can in 3D to the new label, recolours the section background, swaps the floating citrus slices and updates the tasting notes, origin, profile and serving suggestion. Tabs support arrow keys, Home and End, and there are previous/next buttons.
- **Craft stats:** four counters (0 g added sugar, 100% cold-pressed citrus, 4.2 vol micro-carbonation, 15 kcal) count up when they scroll into view, followed by three craft cards with hover lift and glow.
- **Ritual cards:** three colourful step cards that tilt slightly on hover.
- **Scroll-revealed statement:** the words of "Citrus, carbonated until it sparkles." rise into place with the scroll, while citrus slices drift past at different speeds.
- **Waitlist form:** client-side email validation with a live status message and a friendly confirmation. Nothing is sent or stored.
- **Navigation:** a fixed header that gains a blurred background after scrolling, hides when scrolling down and returns when scrolling up. In-page links scroll smoothly.
- **Film-grain overlay** across the page for texture.

## Tech stack

| Area | Tools |
| --- | --- |
| Markup | Semantic HTML5 with ARIA attributes |
| Styling | Hand-written CSS with custom properties, `clamp()`, `svh` units and media queries |
| Scripting | Vanilla JavaScript (ES modules), no UI framework |
| Animation | [GSAP](https://gsap.com/) 3 with the ScrollTrigger plugin |
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) |
| Fonts | Self-hosted with [Fontsource](https://fontsource.org/): Bricolage Grotesque Variable, Space Grotesk Variable and Instrument Serif |
| Graphics | Inline SVG illustrations (can, citrus slices, icons) and Canvas 2D particles |
| Build tool | [Vite](https://vite.dev/) 8 |

## Project structure

```
fizz/
├── docs/
│   └── screenshot.png      # README screenshot
├── public/
│   ├── favicon.svg         # Site icon
│   ├── grain.png           # Film-grain texture
│   └── og.png              # Social preview image (1200 × 630)
├── src/
│   ├── art.js              # SVG generators for the soda can and citrus slices
│   ├── main.js             # Intro, scroll animations, burst canvas, flavours, form
│   └── styles.css          # All page styles and responsive rules
├── index.html              # Page markup, meta tags and inlined SVG artwork
├── vite.config.js          # Vite config (relative base path)
├── package.json
├── package-lock.json
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **20.19+ or 22.12+** (required by Vite 8)
- npm (bundled with Node.js)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/Crypto001-ai/fizz.git
cd fizz

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```

Open the local URL printed in the terminal (by default http://127.0.0.1:5173).

### Production build

```bash
npm run build     # outputs the static site to dist/
npm run preview   # serves dist/ locally to check the build
```

## Deployment

The Vite config sets `base: "./"`, so the built files in `dist/` use relative paths and work from a domain root or any subfolder.

### Vercel

1. Import this repository into Vercel.
2. Vercel detects **Vite** automatically. Keep these settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Click **Deploy**.

### Other static hosts

Run `npm run build` and upload the **contents** of the `dist/` folder (not the folder itself) to your host, for example Netlify, GitHub Pages or a `public_html` directory. No server-side code is needed.

## Accessibility and performance

- **Reduced motion:** when the visitor has `prefers-reduced-motion: reduce` turned on, the loader and intro are skipped, smooth scrolling is disabled, looping animations stop and the burst scene shows a static opened can surrounded by slices, bubbles and droplets instead of a pinned scroll sequence.
- **Keyboard and screen readers:** a "Skip to content" link, visible `:focus-visible` outlines, a flavour tab list with arrow-key, Home and End navigation and `aria-selected` state, labelled previous/next buttons, and a live region for form messages.
- Decorative graphics (can and slice SVGs, canvases, grain, marquee, badge and bubbles) are hidden from assistive technology with `aria-hidden`, and the marquee text is repeated once for screen readers.
- **No JavaScript:** the cans and slices are inlined in the HTML, and a `<noscript>` block hides the loader, so the page stays readable.
- **Fonts:** only the needed subsets are bundled as `woff2`, and the intro waits for fonts (with a timeout) before starting.
- **Canvas:** the burst canvases are scaled for the device pixel ratio (capped at 2×) and redrawn only while the pinned section is active.
- **Responsive:** layouts adapt for tablets and phones, the flavour tabs become a two-by-two grid on small screens, and the burst scene uses fewer particles and slices on mobile.

## Credits

- **Fonts** (via Fontsource): [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), all under the SIL Open Font License.
- **Libraries:** [GSAP](https://gsap.com/) and [Lenis](https://github.com/darkroomengineering/lenis).
- **Build tool:** [Vite](https://vite.dev/).

## License

The source code is released under the [MIT License](LICENSE). The font files keep their own SIL Open Font License.

## Disclaimer

FIZZ is a fictional brand created as a design concept. It is not a real company or product, nothing on the site is for sale, and the form does not send or store anything.

## Author

**Adeniran Abdullahi**

- GitHub: [@Crypto001-ai](https://github.com/Crypto001-ai)
- X: [@TechAbdullahi](https://x.com/TechAbdullahi)
