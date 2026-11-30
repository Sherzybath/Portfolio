import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ArtImage from '../ArtImage';
import Doodle, { DOODLE_KINDS } from './doodles';
import Constellation from './Constellation';
import Breaker from './Breaker';
import { SECTIONS } from '../artworks';

// 7. COLLAGE (Grit Pictures-inspired, ROUGH CONCEPT 2026-11-25).
// The art is scattered like a scrapbook: polaroids, taped prints and clean cut-out photos,
// at random angles and overlapping, with ink doodles and handwritten notes in the gaps, a drifting
// constellation behind, and everything bobbing up and down slowly. Art stays in colour; the rest
// is black and white. The layout comes from a seed, so it's stable until someone hits SHUFFLE.

// Small seeded random generator (mulberry32), so a given seed always gives the same collage.
const rngFrom = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const NOTES = ['made between the code', 'more soon...', 'click one', 'keep scrolling', 'by sherzybath', 'look closer'];

function buildCollage(items, seed, cols) {
  const rng = rngFrom(seed);
  const phone = cols === 2;
  const colW = phone ? 46 : 21;
  const left0 = phone ? 3 : 8;
  const heights = new Array(cols).fill(phone ? 4 : 2);
  const pieces = items.map((a, i) => {
    const ratio = a.w / a.h;
    const wide = ratio > 1.1;
    // `scale` in artworks.js enlarges or shrinks one piece (1 = normal)
    // never wider than its column (minus room for the tilt), so neighbours don't overlap
    const w = Math.min(colW - 2.5, (phone ? (wide ? 40 + rng() * 6 : 32 + rng() * 8) : (wide ? 18 + rng() * 5 : 13 + rng() * 6)) * (a.scale || 1));
    const r = rng();
    // `frame` in artworks.js ('polaroid' | 'tape' | 'print') pins a piece's frame; otherwise it's random
    const frame = a.frame || (r < 0.4 ? 'polaroid' : r < 0.72 ? 'tape' : 'print');
    const extra = frame === 'polaroid' ? w * 0.22 : (phone ? 9 : 4.5); // strip, or label below
    const h = w / ratio + extra;
    const c = heights.indexOf(Math.min(...heights));
    const x = left0 + c * colW + (colW - w) / 2 + (rng() - 0.5) * Math.max(0, colW - w - 2.5); // jitter stays inside the column
    const y = heights[c] + rng() * (phone ? 4 : 5);
    heights[c] = y + h + (phone ? 7 : 4.5); // room between rows (labels sit under some prints)
    return {
      a, i, x, y, w, h, frame,
      rot: (rng() - 0.5) * 16,
      z: 3 + Math.floor(rng() * 8),
      float: { dur: 6 + rng() * 6, delay: -rng() * 10, dist: 0.5 + rng() * 0.9 },
    };
  });
  const height = Math.max(...heights) + 4;

  // Doodles spread evenly: the section is cut into a grid of cells and each cell gets at most one
  // doodle, jittered inside its cell (purely random positions clumped some areas and left others
  // empty). Cells a print covers are skipped, so doodles fill the gaps between prints.
  const cellW = phone ? 24 : 12; // vw
  const cellH = phone ? 26 : 14; // vw
  const gridCols = Math.floor(98 / cellW);
  const gridRows = Math.max(1, Math.floor((height - 2) / cellH));
  const covered = (cx, cy, s) => pieces.some((p) => (
    cx + s > p.x - 1 && cx < p.x + p.w + 1 && cy + s > p.y - 1 && cy < p.y + p.h + 1
  ));
  const doodles = [];
  for (let gy = 0; gy < gridRows; gy += 1) {
    for (let gx = 0; gx < gridCols; gx += 1) {
      const size = phone ? 9 + rng() * 7 : 3.5 + rng() * 4;
      const x = 1 + gx * cellW + rng() * Math.max(0, cellW - size);
      const y = gy * cellH + rng() * Math.max(0, cellH - size);
      const kind = DOODLE_KINDS[Math.floor(rng() * DOODLE_KINDS.length)];
      const rot = (rng() - 0.5) * 50;
      const float = { dur: 5 + rng() * 6, delay: -rng() * 10, dist: 0.6 + rng() * 1.4 };
      if (!covered(x, y, size) && rng() < 0.75) doodles.push({ kind, x, y, size, rot, float });
    }
  }
  const notes = NOTES.filter(() => rng() < 0.4).map((text) => ({
    text,
    x: 3 + rng() * 74,
    y: rng() * (height - 8),
    rot: (rng() - 0.5) * 18,
  }));
  return { pieces, doodles, notes, height };
}

const useCols = () => {
  const get = () => (window.innerWidth <= 700 ? 2 : 4);
  const [n, setN] = useState(get);
  useEffect(() => {
    const onResize = () => setN(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return n;
};

// Slow up-and-down bob, each element on its own timing.
const floatStyle = (f) => ({
  '--float-dur': `${f.dur.toFixed(2)}s`,
  '--float-delay': `${f.delay.toFixed(2)}s`,
  '--float-dist': `${f.dist.toFixed(2)}vw`,
});

const spring = { type: 'spring', stiffness: 60, damping: 15 };

const Piece = ({ p, open, bounds, canDrag, z, onLift }) => {
  const { a } = p;
  const label = (
    <span className='cLabel'>
      <b>{a.title}</b>
      <small>{a.medium}</small>
    </span>
  );
  let frame;
  if (p.frame === 'print') {
    // a clean cut-out photo, no border, just a shadow
    frame = (
      <>
        <span className='cPrint'>
          <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
        </span>
        {label}
      </>
    );
  } else if (p.frame === 'polaroid') {
    frame = (
      <span className='cPolaroid'>
        <span className='cPhoto'>
          <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
        </span>
        <span className='cStrip'><b>{a.title}</b><small>{String(p.i + 1).padStart(2, '0')}</small></span>
      </span>
    );
  } else {
    frame = (
      <>
        <span className='cTaped'>
          <span className='cTape left' />
          <span className='cTape right' />
          <span className='cPhoto'>
            <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
          </span>
        </span>
        {label}
      </>
    );
  }
  // Drag it anywhere in its section; a short click (no real movement) still opens it.
  const moved = useRef(false);
  return (
    <motion.div
      className={canDrag ? 'cPiece draggable' : 'cPiece'}
      style={{ zIndex: z, width: `${p.w}vw` }}
      initial={false}
      animate={{ left: `${p.x}vw`, top: `${p.y}vw`, rotate: p.rot }}
      transition={spring}
      drag={canDrag}
      dragConstraints={bounds}
      dragElastic={0.15}
      dragTransition={{ power: 0.25, timeConstant: 260, bounceStiffness: 300, bounceDamping: 24 }}
      whileDrag={{ scale: 1.07, rotate: p.rot * 0.3, cursor: 'grabbing' }}
      onPointerDown={() => { moved.current = false; onLift(); }}
      onDragStart={() => { moved.current = true; }}
    >
      <div className='cFloat' style={floatStyle(p.float)}>
        <motion.button
          className='cHit'
          onClick={() => { if (!moved.current) open(a.id); }}
          aria-label={`Open ${a.title}`}
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {frame}
        </motion.button>
      </div>
    </motion.div>
  );
};

// One section of the collage: its own scattered wall of prints, doodles and notes.
const CollageBlock = ({ items, seed, cols, open, canDrag }) => {
  const { pieces, doodles, notes, height } = useMemo(() => buildCollage(items, seed, cols), [items, seed, cols]);
  const ref = useRef(null);
  // The piece you last grabbed comes to the top of the pile.
  const [order, setOrder] = useState({});
  const top = useRef(20);
  const lift = (id) => { top.current += 1; setOrder((o) => ({ ...o, [id]: top.current })); };
  return (
    <section ref={ref} className='GalleryCollage' style={{ height: `${height}vw` }}>
      {doodles.map((d, k) => (
        <motion.div
          key={`d${k}`}
          className='cDoodleWrap'
          style={{ width: `${d.size}vw` }}
          initial={false}
          animate={{ left: `${d.x}vw`, top: `${d.y}vw`, rotate: d.rot }}
          transition={spring}
        >
          <div className='cFloat' style={floatStyle(d.float)}>
            <Doodle kind={d.kind} />
          </div>
        </motion.div>
      ))}
      {notes.map((t, k) => (
        <motion.span
          key={`n${k}`}
          className='cNote'
          initial={false}
          animate={{ left: `${t.x}vw`, top: `${t.y}vw`, rotate: t.rot }}
          transition={spring}
        >
          {t.text}
        </motion.span>
      ))}
      {pieces.map((p) => (
        <Piece key={p.a.id} p={p} open={open} bounds={ref} canDrag={canDrag} z={order[p.a.id] || p.z} onLift={() => lift(p.a.id)} />
      ))}
    </section>
  );
};

// Dragging only with a mouse/trackpad: on touch screens it would hijack scrolling (a finger on a
// picture couldn't scroll the page), so there a tap just opens the piece.
const useFinePointer = () => {
  const q = '(pointer: fine)';
  const [fine, setFine] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setFine(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return fine;
};

// The page: for each section, a breaker (ticker, ring or blinds, set per section) and then that
// section's collage, with the drifting constellation behind it all. Pieces can be dragged around.
export const CollageLayout = ({ items, open, seed }) => {
  const cols = useCols();
  const canDrag = useFinePointer();
  const groups = SECTIONS
    .map((sec) => ({ sec, items: items.filter((a) => a.section === sec.id) }))
    .filter((g) => g.items.length);

  return (
    <>
      <Constellation />
      {groups.map((g, k) => (
        <React.Fragment key={g.sec.id}>
          <div id={`section-${g.sec.id}`} className='cSectionAnchor' aria-hidden='true' />
          <Breaker section={g.sec} index={k} total={groups.length} seed={seed + k * 101} />
          <CollageBlock items={g.items} seed={seed + k * 7919} cols={cols} open={open} canDrag={canDrag} />
        </React.Fragment>
      ))}

    </>
  );
};

export default CollageLayout;
