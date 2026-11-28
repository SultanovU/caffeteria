# Gallery assets

Generated with the built-in image_gen tool, September 25, 2026.
These are illustrative café photographs, not photographs of an operating location.

- `public/gallery-terrace.png`: cozy courtyard terrace, walnut bistro chairs,
  round stone table, linen cushion, terracotta olive pot, cream plaster,
  soft morning light. Photorealistic editorial portrait, warm cream/latte/
  espresso/sage palette; natural textures; no people, text or logos.
- `public/gallery-bakery.png`: walnut bakery counter, fresh croissants on a
  cream ceramic platter, linen, softly blurred warm shelves, window light.
  Photorealistic editorial portrait, cream/latte/caramel/espresso palette;
  natural pastry texture, no excessive gloss, people, text or logos.

The other three gallery views use separate SVG viewBoxes of the existing
`public/atmosphere-v7.png` triptych, preserving each panel's proportions.
Hero and About photographs are no longer repeated in the gallery.

# Style verification

Run `npm test` and `npm run build`. Optional Playwright checks:
`node tests/browser.cjs`, `node tests/photo-layout.cjs`,
`node tests/style-audit.cjs` with a preview on port 4174.
Set PLAYWRIGHT_PATH when Playwright is installed outside the project.

The style audit covers four routes, two viewport widths, two themes, three
languages, product media controls, modal proportions and 3D translations.
