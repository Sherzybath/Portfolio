import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useSearchParams } from 'react-router-dom';
import Transition from '../../Transition';
import GalleryCompiler from './GalleryCompiler';
import Lightbox from './Lightbox';
import artworks, { SECTIONS } from './artworks';
import placeholders from './placeholders';
import { LAYOUTS, ScrollLayout, WallLayout, IndexLayout, StripLayout, MasonryLayout, ViewerLayout } from './Layouts';
import CollageLayout from './collage/Collage';

// /hobbies: the art gallery.
// PREVIEW MODE: while Kal picks a layout, the page shows all six layouts (switch at the bottom,
// with ?v=<layout> in the URL or /<layout> in the command box) and pads the real art with blank
// placeholders so it looks like ~15 pieces. When a layout is chosen: set LAYOUT_PICKER to false,
// set DEFAULT_LAYOUT, and drop the placeholders (USE_PLACEHOLDERS = false).
const LAYOUT_PICKER = false;
const USE_PLACEHOLDERS = true;
const DEFAULT_LAYOUT = 'collage';

const INTRO = { bg: '#1a1a1a', fg: '#e8e2d9' };
const pad = (n) => String(n).padStart(2, '0');

// Section by section (in SECTIONS order); within a section the real pieces lead and the
// placeholders are mixed in, so each section looks like a lived-in part of the portfolio.
function buildItems() {
  const out = [];
  SECTIONS.forEach((sec) => {
    const real = artworks.filter((a) => a.section === sec.id);
    const fake = USE_PLACEHOLDERS ? placeholders.filter((a) => a.section === sec.id) : [];
    while (real.length || fake.length) {
      if (real.length) out.push(real.shift());
      if (fake.length) out.push(fake.shift());
      if (fake.length && !real.length) out.push(fake.shift());
    }
  });
  return out;
}
const ITEMS = buildItems();
const VIEWS = { collage: CollageLayout, scroll: ScrollLayout, wall: WallLayout, index: IndexLayout, strip: StripLayout, masonry: MasonryLayout, viewer: ViewerLayout };

// Ransom-note letters for the collage title: each letter cut from a different 'magazine'.
const RANSOM = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'];

// Cursive glyphs draw well outside the box their font reserves for them (this L's loop starts
// ~0.2em left of its own origin and the ink sits high in the line), so CSS padding can't centre
// them. fitInk measures the real ink of the letter on a canvas, sizes it to fill `fill` of the
// box, and nudges it so the ink, not the font box, sits in the middle. Expects the box to centre
// the letter (display:flex) and the letter to have line-height 1.
let inkCtx = null;
function fitInk(letter, box, fill = 0.84) {
  if (!inkCtx) inkCtx = document.createElement('canvas').getContext('2d');
  letter.style.transform = '';
  letter.style.lineHeight = '1';
  letter.style.fontSize = '100px';
  const cs = getComputedStyle(letter);
  inkCtx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
  const m = inkCtx.measureText(letter.textContent);
  const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  if (!inkW || !inkH || !box.clientWidth) return;
  const k = Math.min((fill * box.clientWidth) / inkW, (fill * box.clientHeight) / inkH);
  const fs = 100 * k;
  const left = m.actualBoundingBoxLeft * k;
  const right = m.actualBoundingBoxRight * k;
  const asc = m.actualBoundingBoxAscent * k;
  const desc = m.actualBoundingBoxDescent * k;
  const fA = m.fontBoundingBoxAscent * k;
  const fD = m.fontBoundingBoxDescent * k;
  const baseline = (fs - (fA + fD)) / 2 + fA; // with line-height 1 the font box is centred
  const dx = (m.width * k) / 2 - (right - left) / 2;
  const dy = fs / 2 - (baseline - (asc - desc) / 2);
  letter.style.fontSize = `${fs.toFixed(1)}px`;
  letter.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
}

function Gallery() {
  const boardRef = useRef(null);
  const compilerRef = useRef(null);
  const heroRef = useRef(null);
  const titleRef = useRef([]);
  const pieceRefs = useRef({});
  const [params, setParams] = useSearchParams();
  const layout = LAYOUT_PICKER && VIEWS[params.get('v')] ? params.get('v') : DEFAULT_LAYOUT;
  const [currentId, setCurrentId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [selectedId, setSelectedId] = useState(ITEMS[0].id);
  const [helpOpen, setHelpOpen] = useState(false);
  const [seed, setSeed] = useState(20261125); // collage arrangement; SHUFFLE picks a new one
  const shuffle = useCallback(() => setSeed(Math.floor(Math.random() * 1e9)), []);

  // Fade the page colours to a piece (or back to the intro colours).
  const onTheme = useCallback((item) => {
    setCurrentId(item ? item.id : null);
    const t = item || INTRO;
    gsap.to(boardRef.current, { '--g-bg': t.bg, '--g-fg': t.fg, duration: 0.7, ease: 'power2.out', overwrite: true });
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Intro: title letters rise in, compiler fades in.
  useEffect(() => {
    const tl = gsap.timeline({ delay: 1.2 });
    tl.to(titleRef.current, { y: 0, stagger: 0.07, duration: 1.4, ease: 'power4.out' })
      .to(compilerRef.current, { opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.3);
    return () => tl.kill();
  }, []);

  // Keep the cursive L's ink centred in its box (fonts load late, and the title scales with vw).
  useEffect(() => {
    if (layout !== 'collage') return undefined;
    const box = titleRef.current.find((b) => b && b.classList.contains('r3'));
    const letter = box && box.querySelector('.gl');
    if (!letter) return undefined;
    const refit = () => { if (!letter.style.fontFamily) fitInk(letter, box); };
    document.fonts.ready.then(refit);
    const ro = new ResizeObserver(refit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [layout]);

  // Collage title: every so often one or two random letters act up, on a random timer so it never
  // settles into a rhythm. Effects: the paper box behind the letter drops away (bare letter), a
  // Canopee letter turns into the cursive one for a moment (the cursive L turns Canopee instead)
  // inside a box frozen at its size so nothing shifts,
  // the box inverts black/white, or the letter twitches.
  useEffect(() => {
    if (layout !== 'collage') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const effects = ['drop', 'drop', 'font', 'font', 'font', 'invert', 'twitch', 'twitch'];
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const busy = new WeakSet();
    const letterBoxes = titleRef.current; // the same array object for the page's lifetime
    // Put a letter back exactly as the CSS draws it.
    const lock = (box) => {
      box.style.width = `${box.offsetWidth}px`; // offsetWidth/Height ignore the box's rotation
      box.style.height = `${box.offsetHeight}px`;
      box.classList.add('gx-lock');
    };
    const reset = (letter) => {
      ['fontFamily', 'fontWeight', 'fontSize', 'lineHeight', 'transform'].forEach((k) => { letter.style[k] = ''; });
      letter.classList.remove('twitch');
      const box = letter.closest('.GalleryTitleClip > span');
      if (box) {
        box.classList.remove('gx-drop', 'gx-invert', 'gx-lock');
        box.style.width = '';
        box.style.height = '';
        if (box.classList.contains('r3')) fitInk(letter, box); // the cursive L goes back to its fitted size
      }
    };
    const tick = () => {
      const boxes = titleRef.current.filter(Boolean);
      const count = Math.random() < 0.7 ? 1 : 2;
      for (let k = 0; k < count && boxes.length; k += 1) {
        const box = boxes[Math.floor(Math.random() * boxes.length)];
        const letter = box.querySelector('.gl');
        if (!letter || busy.has(box)) continue;
        busy.add(box);
        const fx = effects[Math.floor(Math.random() * effects.length)];
        if (fx === 'font') {
          const isCursive = box.classList.contains('r3');
          // The cursive face is much wider and taller per em, so it's drawn smaller to fit the box.
          // Freeze the box at its current size first, so the swapped letter (a different width)
          // doesn't resize the box and shove the neighbouring letters around.
          lock(box);
          if (isCursive) {
            Object.assign(letter.style, { fontFamily: 'Canopee', fontSize: '1.9em', lineHeight: '0.82', transform: '' });
          } else {
            letter.style.fontFamily = 'HomemadeApple, cursive';
            fitInk(letter, box, 0.74); // a little more margin: other boxes are tighter than the L's
          }
          later(() => { reset(letter); busy.delete(box); }, 350 + Math.random() * 900);
        } else if (fx === 'twitch') {
          letter.classList.add('twitch');
          later(() => { letter.classList.remove('twitch'); busy.delete(box); }, 360);
        } else {
          const cls = fx === 'drop' ? 'gx-drop' : 'gx-invert';
          box.classList.add(cls);
          later(() => { box.classList.remove(cls); busy.delete(box); }, fx === 'drop' ? 300 + Math.random() * 800 : 180 + Math.random() * 320);
        }
      }
      later(tick, 450 + Math.random() * 1500);
    };
    later(tick, 2600); // start once the intro has settled
    // On cleanup (leaving the page, switching layout, hot reload) also undo any effect that was
    // mid-way, or its restore timer would be cancelled and the letter stuck in that state.
    return () => {
      timers.forEach(clearTimeout);
      letterBoxes.filter(Boolean).forEach((box) => { const l = box.querySelector('.gl'); if (l) reset(l); });
    };
  }, [layout]);

  const setLayout = (id) => {
    setOpenId(null);
    onTheme(null);
    setParams({ v: id });
    // Land just under the intro so the new layout is in view.
    requestAnimationFrame(() => {
      const h = heroRef.current ? heroRef.current.offsetHeight : 0;
      window.scrollTo({ top: h, behavior: 'smooth' });
    });
  };

  // Command-box jump to a piece: scroll in Scroll, select in Viewer, open the lightbox elsewhere.
  const goTo = (id) => {
    if (id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (layout === 'scroll') pieceRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (layout === 'viewer') setSelectedId(id);
    else setOpenId(id);
  };

  const View = VIEWS[layout];
  const shortHero = layout !== 'scroll';

  return (
    <div ref={boardRef} className={`Gallery layout-${layout}${helpOpen ? ' helpOpen' : ''}`}>
      <GalleryCompiler
        compilerRef={compilerRef}
        artworks={artworks}
        currentId={currentId}
        scrollToPiece={goTo}
        onHelpChange={setHelpOpen}
        layouts={LAYOUT_PICKER ? LAYOUTS : []}
        layout={layout}
        setLayout={setLayout}
      />

      <header ref={heroRef} className={shortHero ? 'GalleryHero short' : 'GalleryHero'}>
        <h1 className={layout === 'collage' ? 'GalleryTitle ransom' : 'GalleryTitle'} aria-label='Gallery'>
          {'GALLERY'.split('').map((c, i) => (
            <span key={i} className='GalleryTitleClip'>
              <span ref={(el) => (titleRef.current[i] = el)} className={layout === 'collage' ? RANSOM[i] : undefined}>
                {layout === 'collage' ? <i className='gl' data-c={c}>{c}</i> : c}
              </span>
            </span>
          ))}
        </h1>
        <p className='GalleryIntro'>Drawings and digital paintings, made between the code. Scroll, or type a piece's name in the box.</p>
        <span className='GalleryCount'>{pad(ITEMS.length)} pieces</span>
      </header>

      <View
        items={ITEMS}
        onTheme={onTheme}
        open={setOpenId}
        pieceRefs={pieceRefs}
        currentId={currentId}
        selectedId={selectedId}
        setSelectedId={setSelectedId}
        seed={seed}
        shuffle={shuffle}
      />

      <footer className='GalleryEnd'>
        <span>That's all for now.</span>
        <button onClick={() => goTo('top')}>Back to the top</button>
      </footer>

      <Lightbox items={ITEMS} openId={openId} setOpenId={setOpenId} />

      {LAYOUT_PICKER && (
        <nav className='LayoutPicker' aria-label='Preview layouts'>
          <span className='lpLabel'>Layout</span>
          {LAYOUTS.map((l, i) => (
            <button key={l.id} className={layout === l.id ? 'on' : ''} onClick={() => setLayout(l.id)} title={l.hint}>
              <span className='num'>{i + 1}</span>{l.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

export default Transition(Gallery);
