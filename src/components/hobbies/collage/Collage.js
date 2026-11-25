import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ArtImage from '../ArtImage';
import Doodle, { DOODLE_KINDS } from './doodles';
import Constellation from './Constellation';

// 7. COLLAGE (Grit Pictures-inspired, ROUGH CONCEPT 2026-11-25).
// The art is scattered like a scrapbook: torn-paper cut-outs, some polaroids, some taped prints,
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

// A torn edge: a polygon that wobbles along each side. Some sides are torn rough, some nearly clean.
const tornClip = (rng) => {
  const amps = [0, 1, 2, 3].map(() => (rng() < 0.55 ? 0.6 + rng() * 1 : 2 + rng() * 2.6));
  const pts = [];
  const step = () => 2 + rng() * 3;
  for (let x = 0; x < 100; x += step()) pts.push([x, rng() * amps[0]]);
  for (let y = 0; y < 100; y += step()) pts.push([100 - rng() * amps[1], y]);
  for (let x = 100; x > 0; x -= step()) pts.push([x, 100 - rng() * amps[2]]);
  for (let y = 100; y > 0; y -= step()) pts.push([rng() * amps[3], y]);
  return `polygon(${pts.map(([a, b]) => `${a.toFixed(1)}% ${b.toFixed(1)}%`).join(',')})`;
};

const NOTES = ['made between the code', 'more soon...', 'click one', 'keep scrolling', 'by sherzybath', 'look closer'];

function buildCollage(items, seed, cols) {
  const rng = rngFrom(seed);
  const phone = cols === 2;
  const colW = phone ? 46 : 28;
  const left0 = phone ? 3 : 7;
  const heights = new Array(cols).fill(phone ? 4 : 3);
  const pieces = items.map((a, i) => {
    const ratio = a.w / a.h;
    const wide = ratio > 1.1;
    const w = phone ? (wide ? 42 + rng() * 6 : 34 + rng() * 8) : (wide ? 24 + rng() * 7 : 17 + rng() * 8);
    const r = rng();
    const frame = r < 0.55 ? 'torn' : r < 0.8 ? 'polaroid' : 'tape';
    const extra = frame === 'polaroid' ? w * 0.3 : w * 0.08 + (phone ? 9 : 5); // strip, or label below
    const h = w / ratio + extra;
    const c = heights.indexOf(Math.min(...heights));
    const x = left0 + c * colW + (colW - w) / 2 + (rng() - 0.5) * (phone ? 6 : 9);
    const y = heights[c] + rng() * (phone ? 4 : 7);
    heights[c] = y + h + (phone ? 4 : 2.5);
    return {
      a, i, x, y, w, frame,
      rot: (rng() - 0.5) * 14,
      z: 3 + Math.floor(rng() * 8),
      clipOuter: tornClip(rng),
      clipInner: tornClip(rng),
      float: { dur: 6 + rng() * 6, delay: -rng() * 10, dist: 0.5 + rng() * 0.9 },
    };
  });
  const height = Math.max(...heights) + 4;
  const doodles = Array.from({ length: Math.round(items.length * 1.7) }, () => ({
    kind: DOODLE_KINDS[Math.floor(rng() * DOODLE_KINDS.length)],
    x: 1 + rng() * 92,
    y: rng() * (height - 6),
    size: phone ? 9 + rng() * 9 : 3.5 + rng() * 5.5,
    rot: (rng() - 0.5) * 50,
    float: { dur: 5 + rng() * 6, delay: -rng() * 10, dist: 0.6 + rng() * 1.4 },
  }));
  const notes = NOTES.map((text) => ({
    text,
    x: 3 + rng() * 74,
    y: rng() * (height - 8),
    rot: (rng() - 0.5) * 18,
  }));
  return { pieces, doodles, notes, height };
}

const useCols = () => {
  const get = () => (window.innerWidth <= 700 ? 2 : 3);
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

const Piece = ({ p, n, open }) => {
  const { a } = p;
  const label = (
    <span className='cLabel'>
      <b>{a.title}</b>
      <small>{a.medium}</small>
    </span>
  );
  let frame;
  if (p.frame === 'torn') {
    frame = (
      <>
        <span className='cTorn'>
          <span className='cPaper' style={{ clipPath: p.clipOuter }}>
            <span className='cInner' style={{ clipPath: p.clipInner }}>
              <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
            </span>
          </span>
        </span>
        {label}
      </>
    );
  } else if (p.frame === 'polaroid') {
    frame = (
      <span className='cPolaroid'>
        <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
        <span className='cStrip'><b>{a.title}</b><small>{String(p.i + 1).padStart(2, '0')}</small></span>
      </span>
    );
  } else {
    frame = (
      <>
        <span className='cTaped'>
          <span className='cTape left' />
          <span className='cTape right' />
          <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
        </span>
        {label}
      </>
    );
  }
  return (
    <motion.div
      className='cPiece'
      style={{ zIndex: p.z, width: `${p.w}vw` }}
      initial={false}
      animate={{ left: `${p.x}vw`, top: `${p.y}vw`, rotate: p.rot }}
      transition={spring}
    >
      <div className='cFloat' style={floatStyle(p.float)}>
        <motion.button
          className='cHit'
          onClick={() => open(a.id)}
          aria-label={`Open ${a.title}`}
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.05, rotate: -p.rot * 0.6 }}
        >
          {frame}
        </motion.button>
      </div>
    </motion.div>
  );
};

export const CollageLayout = ({ items, open, seed, shuffle }) => {
  const cols = useCols();
  const { pieces, doodles, notes, height } = useMemo(() => buildCollage(items, seed, cols), [items, seed, cols]);

  return (
    <>
      <Constellation />
      <section className='GalleryCollage' style={{ height: `${height}vw` }}>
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
          <Piece key={p.a.id} p={p} n={items.length} open={open} />
        ))}
      </section>

      <button className='cStamp' onClick={shuffle} aria-label='Shuffle the collage'>
        <svg viewBox='0 0 120 120' className='cStampRing' aria-hidden='true'>
          <defs>
            <path id='cStampPath' d='M60 60 m-48 0 a48 48 0 1 1 96 0 a48 48 0 1 1 -96 0' />
          </defs>
          {/* textLength = the ring's circumference (2π·48 ≈ 301), so the words meet exactly */}
          <text><textPath href='#cStampPath' textLength='300' lengthAdjust='spacing'>CLICK ME · CLICK ME · CLICK ME · </textPath></text>
        </svg>
        <span className='cStampCore'><b>SHUF<br />FLE</b><i>→</i></span>
      </button>
    </>
  );
};

export default CollageLayout;
