# AVS Global Ventures — animated website update

## What changed
- Replaced the remaining Flexpress copy with AVS Global Ventures content in `src/content.ts` and `src/scenes.js`.
- Kept the DE/EN toggle structure and set English as the first-visit default.
- Updated the HTML title, meta description, header brand/logo and business phone link.
- Added the AVS logo asset at `public/a/avs-logo.png`.
- Added the supplied top-down aircraft image at `public/a/aircraft.png` and animated it beside the ship during the ocean sequence.
- Added four additional container sprites to the opening freight-yard scene.
- Adjusted the side-view truck's travel endpoint and wheel rotation so it stays in the camera composition, and shortened the top-down route movement slightly.
- Added the full company profile after the existing scroll animation, including mission/vision, integrated services, shipping modes, documentation, workflow, trade corridors, industries, quote requirements, e-commerce requirements, FAQs, freight imagery and verified contact details.
- Added the generated warehouse loading-dock image at `public/a/warehouse-dock.png`.
- Preserved the existing Three.js scene, shaders, GSAP/Lenis scroll system, camera choreography and Vainqueur Agency footer credit/logo.

## Contact details used
- Email: admin@avsglobalventures.com
- Phone: +91 9266687770
- Office: Corenthum Iconic Tower, Unit No. 906 B, Sector-62, Noida - 201301

These details were taken from the supplied AVS Global Ventures company profile.

## Validation
- `node --check src/main.js`: passed.
- `node --check src/scenes.js`: passed.
- `src/content.ts` syntax was checked after removing its TypeScript-only type annotation for Node's syntax parser: passed.
- Asset references were checked against files in `public/a/`.
- `npm install` was attempted but timed out while reaching the npm registry. An offline retry failed because `@rolldown/pluginutils` was not cached.
- `npm run build` could not complete because dependencies were not installed (`vite: not found`). A successful Vite production build and browser motion test therefore remain unverified in this environment.

## Build locally
Run these commands in the project folder on a machine with npm registry access:

```bash
npm install
npm run build
```

Deploy the contents of `dist/` to your hosting provider.
