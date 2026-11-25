# Hobbies (art gallery)

Route `/hobbies`. Kal's art portfolio: one big vertical gallery, one piece per screen.
Built 2026-11-25. Direction picked from the "Hobbies Art Wall" inspiration page (concept D,
"one at a time", stretched into a single long gallery).

## Files
- `src/components/hobbies/Gallery.js`: the page. Intro screen ("GALLERY" title), left index,
  one `<section className='GalleryPiece'>` per artwork, footer.
- `src/components/hobbies/artworks.js`: the list of pieces, in order. **The only file to touch when
  adding art.**
- `src/components/hobbies/GalleryCompiler.js`: the command box for this page.
- `src/Assets/Images/Art/*.jpg`: web-sized images.
- `src/index.css`, block `HOBBIES GALLERY` at the end: all styles (`.Gallery*`).
- Entry points: `/hobbies` route in `src/App.js`; the `/hobbies` command and help-list button in
  `src/components/Homepage/Compiler.js`.
- `src/components/hobbies/Landing.js` is an older empty stub, unused.

## How it works
- **Theme follows the art.** An `IntersectionObserver` (root margin -45% top and bottom) marks the
  piece crossing the middle of the screen as current. GSAP tweens the CSS variables `--g-bg` and
  `--g-fg` on `.Gallery` to that piece's `bg`/`fg` (intro uses `#1a1a1a` / `#e8e2d9`).
- **Reveal.** Each image uses framer-motion `whileInView` (fade + rise, once). The title letters
  rise out of clipped spans via GSAP after the route curtain (delay 1.2s).
- **Commands.** `/help` lists pieces; `/<id>` scrolls to that piece and collapses the box; `/top`,
  `/aboutme` (home), `/projects`. Commands are built from `artworks.js`, so new pieces get a command
  automatically.
- Under 700px wide the left index hides and the sizes switch from vw-for-desktop to phone values.

## Adding a piece
1. Export a JPG about 2000px on the long side, under ~400KB, into `src/Assets/Images/Art/`.
2. In `artworks.js`, import it and add `{ id, title, medium, note, src, bg, fg }`.
   - `id` is lowercase, no spaces: it becomes the `/id` command.
   - `bg`: take it from the painting's own background. `fg`: a text colour readable on it.
3. Order in the array = order on the page and in the index.

## Current pieces (working titles, rename freely)
Duo, Blue, Bloom, Saul (Better Call Saul fan art), Raviel.
