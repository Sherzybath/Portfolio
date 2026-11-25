# Hobbies (art gallery)

Route `/gallery` (renamed from `/hobbies` on 2026-11-26; `/hobbies` redirects). Kal's art portfolio: one big vertical gallery, one piece per screen.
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

## Status (2026-11-25): collage is final
Kal picked the **collage** layout. `LAYOUT_PICKER` is now `false` (no switcher, no layout commands,
`?v=` ignored) and `DEFAULT_LAYOUT = 'collage'`. Placeholders are removed (2026-11-26); every piece is real art. The other layouts are still in `Layouts.js` but unused; they can be deleted.
Sections: `SECTIONS` + `section` per piece in `artworks.js`; each section gets a breaker
(`collage/Breaker.js`) before its collage wall. `breaker` on a section picks the style:
- `ticker` (Portraits): three diagonal strips of the name, slide with scroll, lean with scroll speed.
- `ring` (Fan Art): the name round a rotating ring, iris in the middle, floating iris columns,
  drifting cut-outs.
- `blinds` (OC): cream paper strips drop and lift, flipping the title's colours.
The eye everywhere is `Assets/Images/Art/eyes/iris.png` (T. Milton, 1811, public domain; see SOURCE.txt).

## Layout preview mode (history: how the layout was picked)
`Gallery.js` has three switches at the top:
- `LAYOUT_PICKER = true`: shows the bottom "LAYOUT" switcher and the `/scroll /wall /index /strip
  /masonry /viewer` commands. The choice lives in the URL (`/hobbies?v=wall`).
- `USE_PLACEHOLDERS = true`: pads the real art with 10 dashed "Untitled" boxes from
  `placeholders.js`, so every layout looks like ~15 pieces.
- `DEFAULT_LAYOUT`: the layout used without `?v=`.

The six layouts live in `Layouts.js` (one component each, same props). Shared pieces:
`ArtImage.js` (an image, or a placeholder box, always at the piece's true ratio) and `Lightbox.js`.

| Layout | What it is |
| --- | --- |
| `collage` | **Rough concept, now the default (2026-11-25), inspired by grit.pictures.** Code in `hobbies/collage/`. A seeded random scrapbook: each piece is torn paper, a polaroid or a taped print, tilted and overlapping, with SVG ink doodles (`doodles.js`, swap for Kal's own) and handwritten notes in the gaps, a drifting dot-and-line canvas behind (`Constellation.js`), a ransom-note title, and everything bobbing slowly (`.cFloat`). The spinning CLICK ME stamp reshuffles (new seed). Art in colour, everything else black and white |
| `scroll` | One piece per screen, left numbered index, colours follow the piece in view |
| `wall` | Justified rows, true shapes, click opens the lightbox |
| `index` | Huge stacked titles, hover floats the piece by the cursor |
| `strip` | Sticky section; scrolling slides a row of pieces sideways |
| `masonry` | **Kal's pick (2026-11-25), now the default.** Polaroid prints in three balanced columns (two on phones): off-white frame, title in the cursive font Homemade Apple (`src/Assets/Fonts/HomemadeApple/`, Apache 2.0, Latin subset; alternatives Kal saw: Dancing Script, Allura) + medium + number written in the bottom strip, fixed small tilts that straighten on hover. Columns are filled shortest-first and then evened by swapping prints (`MasonryLayout` in `Layouts.js`) |
| `viewer` | Contact sheet on the left, one big piece on the right, arrow keys step |

**When a layout is picked:** set `DEFAULT_LAYOUT` to it, set `LAYOUT_PICKER` and
`USE_PLACEHOLDERS` to false, and (optionally) delete the unused layouts from `Layouts.js`, the
`placeholders.js` file and the `.LayoutPicker` CSS.

## Current pieces (working titles, rename freely)
Duo, Blue, Bloom, Saul (Better Call Saul fan art), Raviel.
