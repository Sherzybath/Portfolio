import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion';
import ArtImage, { fitHeight } from './ArtImage';

// The six /hobbies layouts. Each gets the same props:
//   items     every piece in order (real art + placeholders while previewing)
//   onTheme   call with a piece to tint the page in its colours, or null for the default
//   open      open the lightbox on a piece id
//   pieceRefs (scroll + viewer) map of id -> element, so commands can jump to a piece
//   selectedId / setSelectedId (viewer)
const pad = (n) => String(n).padStart(2, '0');

const Caption = ({ item, i, n }) => (
  <div className='GalleryCaption'>
    <span className='num'>{pad(i + 1)} / {pad(n)}</span>
    <span className='name'>{item.title}</span>
    <span className='meta'>{item.medium} · {item.note}</span>
  </div>
);

const rise = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
};

/* 1. SCROLL: one piece per screen, page colours follow the piece in view. */
export const ScrollLayout = ({ items, onTheme, pieceRefs, currentId }) => {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) onTheme(items.find((a) => a.id === e.target.dataset.id) || null);
      }),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    items.forEach((a) => pieceRefs.current[a.id] && io.observe(pieceRefs.current[a.id]));
    return () => io.disconnect();
  }, [items, onTheme, pieceRefs]);

  const jump = (id) => pieceRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <>
      <nav className='GalleryIndex' aria-label='Pieces'>
        {items.map((a, i) => (
          <button key={a.id} className={currentId === a.id ? 'on' : ''} onClick={() => jump(a.id)}>
            <span className='num'>{pad(i + 1)}</span>
            <span className='name'>{a.title}</span>
          </button>
        ))}
      </nav>
      {items.map((a, i) => (
        <section key={a.id} className='GalleryPiece' data-id={a.id} ref={(el) => (pieceRefs.current[a.id] = el)}>
          <motion.div {...rise}>
            <ArtImage item={a} eager={i < 2} className='shadow' style={{ height: fitHeight(a, '74vh', '64vw'), width: 'auto' }} />
          </motion.div>
          <Caption item={a} i={i} n={items.length} />
        </section>
      ))}
    </>
  );
};

/* 2. WALL: justified rows, every piece at its true shape, click to open. */
export const WallLayout = ({ items, onTheme, open }) => {
  const wrapRef = useRef(null);
  const [sizes, setSizes] = useState({});

  useLayoutEffect(() => {
    const el = wrapRef.current;
    const layout = () => {
      const cs = getComputedStyle(el);
      // Width inside the padding, minus a pixel so rounding never pushes a piece onto the next row.
      const W = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 1;
      if (W <= 0) return;
      const GAP = 12;
      const H = Math.max(170, Math.min(330, W * 0.24));
      const out = {};
      let row = [];
      let sum = 0;
      const place = (rowItems, h) => rowItems.forEach((a) => { out[a.id] = { w: (a.w / a.h) * h, h }; });
      items.forEach((a) => {
        row.push(a);
        sum += a.w / a.h;
        if (sum * H + GAP * (row.length - 1) >= W) {
          place(row, (W - GAP * (row.length - 1)) / sum);
          row = [];
          sum = 0;
        }
      });
      if (row.length) place(row, Math.min(H, (W - GAP * (row.length - 1)) / sum));
      setSizes(out);
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items]);

  return (
    <section className='GalleryWall' ref={wrapRef} onMouseLeave={() => onTheme(null)}>
      {items.map((a, i) => (
        <motion.button
          key={a.id}
          className='wallItem'
          style={sizes[a.id] ? { width: sizes[a.id].w, height: sizes[a.id].h } : { visibility: 'hidden' }}
          onMouseEnter={() => onTheme(a)}
          onFocus={() => onTheme(a)}
          onClick={() => open(a.id)}
          aria-label={`Open ${a.title}`}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, delay: (i % 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <ArtImage item={a} eager={i < 6} style={{ width: '100%', height: '100%' }} />
          <span className='wallLabel'>{a.title}</span>
        </motion.button>
      ))}
    </section>
  );
};

/* 3. INDEX: huge stacked titles; hovering one floats its piece by the cursor. */
export const IndexLayout = ({ items, onTheme, open }) => {
  const [hover, setHover] = useState(null);
  const floatRef = useRef(null);
  const move = (e) => {
    const el = floatRef.current;
    if (!el) return;
    const h = el.offsetHeight || 0;
    const w = el.offsetWidth || 0;
    // Clamp so the preview never runs off the screen or under the bottom layout switcher.
    const y = Math.min(Math.max(e.clientY - h / 2, 16), window.innerHeight - h - 90);
    const x = Math.min(e.clientX + 40, window.innerWidth - w - 16);
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  return (
    <section className='GalleryTitles' onMouseMove={move} onMouseLeave={() => { setHover(null); onTheme(null); }}>
      <ol>
        {items.map((a, i) => (
          <li key={a.id}>
            <button
              className={hover && hover.id === a.id ? 'on' : ''}
              onMouseEnter={() => { setHover(a); onTheme(a); }}
              onFocus={() => { setHover(a); onTheme(a); }}
              onClick={() => open(a.id)}
            >
              <span className='num'>{pad(i + 1)}</span>
              <span className='name'>{a.title}</span>
              <sup>{a.medium}</sup>
            </button>
          </li>
        ))}
      </ol>
      <div ref={floatRef} className={hover ? 'titleFloat on' : 'titleFloat'} aria-hidden='true'>
        {hover && <ArtImage item={hover} eager style={{ height: fitHeight(hover, '52vh', '24vw'), width: 'auto' }} />}
      </div>
    </section>
  );
};

/* 4. STRIP: scrolling down slides a long row of pieces sideways. */
export const StripLayout = ({ items, onTheme, open }) => {
  const outerRef = useRef(null);
  const trackRef = useRef(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress } = useScroll({ target: outerRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const last = useRef(-1);

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const lastItem = track && track.lastElementChild;
      if (!lastItem) return;
      // Travel until the last piece sits in the middle of the screen.
      setDist(Math.max(0, lastItem.offsetLeft + lastItem.offsetWidth / 2 - window.innerWidth / 2));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [items]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (p <= 0.001) { if (last.current !== -1) { last.current = -1; onTheme(null); } return; }
    const i = Math.min(items.length - 1, Math.round(p * (items.length - 1)));
    if (i !== last.current) { last.current = i; onTheme(items[i]); }
  });

  return (
    <section className='GalleryStrip' ref={outerRef} style={{ height: `${Math.max(300, items.length * 55)}vh` }}>
      <div className='stripSticky'>
        <motion.div className='stripTrack' ref={trackRef} style={{ x }}>
          {items.map((a, i) => (
            <figure key={a.id} className='stripItem'>
              <button onClick={() => open(a.id)} aria-label={`Open ${a.title}`}>
                <ArtImage item={a} eager={i < 4} className='shadow' style={{ height: fitHeight(a, '62vh', '70vw'), width: 'auto' }} />
              </button>
              <figcaption><span className='num'>{pad(i + 1)}</span> {a.title}</figcaption>
            </figure>
          ))}
        </motion.div>
        <div className='stripProgress'><motion.span style={{ scaleX: scrollYProgress }} /></div>
      </div>
    </section>
  );
};

/* 5. MASONRY (polaroids): three loose columns of instant-photo prints. Each print is tilted a
   little (a fixed pattern, so it doesn't change between visits) and straightens on hover. The
   title and medium are written in the print's white bottom strip. Click to open. */
const TILTS = [-1.8, 1.2, -0.7, 2.1, -1.3, 0.6, 1.6, -2.2, 0.9, -0.4, 1.9, -1.5, 0.3, -1.0, 1.4];

// Balanced columns: each print goes into the currently shortest column (by its height relative
// to the column width), so the columns end level and Tab reads down each column like the eye.
const useColumnCount = () => {
  const get = () => (window.innerWidth <= 700 ? 2 : 3);
  const [n, setN] = useState(get);
  useEffect(() => {
    const onResize = () => setN(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return n;
};

export const MasonryLayout = ({ items, onTheme, open }) => {
  const n = useColumnCount();
  // Height of a print in column widths: the photo (89% wide) + border, strip and gap.
  const hOf = (a) => 0.89 * (a.h / a.w) + 0.4;
  const cols = Array.from({ length: n }, () => []);
  const heights = new Array(n).fill(0);
  items.forEach((a, i) => {
    const c = heights.indexOf(Math.min(...heights));
    cols[c].push({ a, i });
    heights[c] += hOf(a);
  });
  // Then even the column ends: swap or move a print between the tallest and the shortest
  // column whenever that narrows the gap.
  for (let pass = 0; pass < 30; pass += 1) {
    const hi = heights.indexOf(Math.max(...heights));
    const lo = heights.indexOf(Math.min(...heights));
    const gap = heights[hi] - heights[lo];
    let best = null;
    cols[hi].forEach((x, xi) => {
      const hx = hOf(x.a);
      if (Math.abs(gap - 2 * hx) < gap - 1e-6 && (!best || Math.abs(gap - 2 * hx) < best.score)) {
        best = { score: Math.abs(gap - 2 * hx), xi, yi: -1 };
      }
      cols[lo].forEach((y, yi) => {
        const d = hx - hOf(y.a);
        const s = Math.abs(gap - 2 * d);
        if (d > 0 && s < gap - 1e-6 && (!best || s < best.score)) best = { score: s, xi, yi };
      });
    });
    if (!best) break;
    const [x] = cols[hi].splice(best.xi, 1);
    heights[hi] -= hOf(x.a);
    if (best.yi >= 0) {
      const [y] = cols[lo].splice(best.yi, 1);
      heights[lo] -= hOf(y.a);
      cols[hi].push(y);
      heights[hi] += hOf(y.a);
    }
    cols[lo].push(x);
    heights[lo] += hOf(x.a);
  }
  cols.forEach((col) => col.sort((p, q) => p.i - q.i)); // keep reading order inside each column
  return (
    <section className='GalleryMasonry' onMouseLeave={() => onTheme(null)}>
      {cols.map((col, c) => (
        <div className='masonryCol' key={c}>
          {col.map(({ a, i }) => (
            <PolaroidPrint key={a.id} a={a} i={i} onTheme={onTheme} open={open} />
          ))}
        </div>
      ))}
    </section>
  );
};

const PolaroidPrint = ({ a, i, onTheme, open }) => (
      <motion.figure
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          className='polaroid'
          style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` }}
          onClick={() => open(a.id)}
          onMouseEnter={() => onTheme(a)}
          onFocus={() => onTheme(a)}
          aria-label={`Open ${a.title}`}
        >
          <ArtImage item={a} eager={i < 6} style={{ width: '100%', height: 'auto' }} />
          <figcaption className='polaroidStrip'>
            <span className='name'>{a.title}</span>
            <span className='meta'>{a.medium}</span>
            <span className='num'>{pad(i + 1)}</span>
          </figcaption>
        </button>
      </motion.figure>
);

/* 6. VIEWER: contact sheet on the left, one big piece on the right. */
export const ViewerLayout = ({ items, onTheme, selectedId, setSelectedId }) => {
  const idx = Math.max(0, items.findIndex((a) => a.id === selectedId));
  const item = items[idx];
  useEffect(() => { onTheme(item); }, [item, onTheme]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setSelectedId(items[(idx + 1) % items.length].id);
      if (e.key === 'ArrowLeft') setSelectedId(items[(idx - 1 + items.length) % items.length].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, items, setSelectedId]);

  return (
    <section className='GalleryViewer'>
      <div className='viewerSheet'>
        {items.map((a, i) => (
          <button key={a.id} className={a.id === item.id ? 'on' : ''} onClick={() => setSelectedId(a.id)} aria-label={a.title}>
            <ArtImage item={a} eager style={{ height: '100%', width: 'auto', maxWidth: '100%' }} />
            <span className='num'>{pad(i + 1)}</span>
          </button>
        ))}
      </div>
      <div className='viewerStage'>
        <motion.div key={item.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <ArtImage item={item} eager className='shadow' style={{ height: fitHeight(item, '72vh', '40vw'), width: 'auto' }} />
        </motion.div>
        <Caption item={item} i={idx} n={items.length} />
        <div className='viewerSteps'>
          <button onClick={() => setSelectedId(items[(idx - 1 + items.length) % items.length].id)}>← prev</button>
          <button onClick={() => setSelectedId(items[(idx + 1) % items.length].id)}>next →</button>
        </div>
      </div>
    </section>
  );
};

export const LAYOUTS = [
  { id: 'collage', label: 'Collage', hint: 'Grit-style scrapbook, shuffles' },
  { id: 'scroll', label: 'Scroll', hint: 'One piece per screen' },
  { id: 'wall', label: 'Wall', hint: 'Justified rows' },
  { id: 'index', label: 'Index', hint: 'Giant titles, hover preview' },
  { id: 'strip', label: 'Strip', hint: 'Sideways scroll' },
  { id: 'masonry', label: 'Masonry', hint: 'Loose columns' },
  { id: 'viewer', label: 'Viewer', hint: 'Contact sheet + big view' },
];
