# Dollzmania

Dollzmania is a Y2K pixel dress-up studio based on the Pocket game by `@dtbooks`. Choose one of three base dolls, layer pieces from nine wardrobe folders against a solid pink backdrop, and save the finished look as a PNG. The studio also includes a compact six-track music player.

The site uses HTML, CSS, browser JavaScript modules, Canvas, and HTML audio. Artwork, fonts, and soundtrack clips are bundled with the site. Outfits are session-only; download a PNG to keep a look.

## Run locally

From the project root, run `python3 -m http.server 8889 --directory public` and open `http://localhost:8889`. No installation, build step, or environment variables are needed. Netlify serves the `public` directory as-is.

## Controls

- Click a garment to fit it automatically, or drag it from the wardrobe to place it by hand.
- Drag an equipped piece to reposition it. Pinch it on a touch screen or use the size controls to resize it.
- With focus on the preview, use the arrow keys to nudge a selected piece, `+` or `-` to resize, and `Delete` to remove it. Use `Ctrl+Z` or `Cmd+Z` to undo.

Doll and wardrobe art and soundtrack clips came from the supplied game export. Font licenses are bundled with the fonts.
