# Dollzmania project guide

- This is a static Netlify site. `netlify.toml` publishes `public/` without compiling or bundling it. There is no server, database, or build-time dependency install. Serve the project over HTTP to use browser modules and fetch the wardrobe catalog.
- `public/index.html` defines the accessible studio, wardrobe, player, and export dialog. `public/style.css` holds the visual system and responsive layout. `public/icons.js` contains static SVG icon geometry.
- `public/app.js` manages outfit state, per-category pages, input handling, undo, and audio. State is intentionally session-only. Keep outfit transforms in the logical stage coordinate system rather than DOM or screen coordinates.
- `public/stage.js` draws the room, orders the sprite layers, and computes their positions. The live preview and the PNG export use the same renderer so they match.
- `public/assets/catalog.json` is a static asset index, not application state. Its sprite dimensions and optional fit multipliers come from the supplied artwork. Sprites are cropped, transparent WebP files; soundtrack clips are audio-only MP4 files. Keep those assets local so the app does not depend on Pocket or temporary CDN links.
- Use semantic HTML, native controls and JavaScript modules, and preserve keyboard and pointer support. Avoid adding runtime dependencies for browser primitives.
