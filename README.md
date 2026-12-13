# Obzidian Labs website

Marketing site for Obzidian Labs, an AI engineering studio: Claude integrations, workflow automation, custom software and interactive 3D websites.

Built with Vite, React 19, TypeScript, Tailwind CSS 4 and framer-motion. The site is static, so it suits Cloudflare Pages.

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build
npm run lint
```

## Page structure

| Section | File | Notes |
|---|---|---|
| Navbar | `src/components/Navbar.tsx` | Fixed glass bar, mobile menu |
| 1. Hero | `src/components/Hero.tsx` | WebGL2 shader background (21st.dev animated-shader-hero, recolored) |
| 2. Services | `src/components/Services.tsx` + `src/components/ui/service-card.tsx` | 4 cards based on 21st.dev card-7 |
| 3. Why us | `src/components/WhyUs.tsx` | Neural vortex shader from the previous site, recolored |
| 4. Contact + footer | `src/components/Contact.tsx` | |

All buttons use `LiquidButton` (`src/components/ui/liquid-glass-button.tsx`, from 21st.dev liquid-glass-button).

## Brand

Colors and fonts follow `color.md`. They are defined as Tailwind theme tokens (`obz-orange`, `obz-ink`, and so on) in `src/index.css`. Copy comes from `content.md`.

Service images are Unsplash photos, self-hosted in `public/images/services/`.

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`

The previous site is on the `backup_master` branch.
