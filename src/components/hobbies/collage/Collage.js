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

// Torn paper, the way a real ripped photo looks: only one or two sides are torn, and the tear
// wanders (a random walk with the odd fibre sticking out) instead of an even sawtooth. Along a
// torn side the photo stops short of the paper, leaving an uneven white rim; the other sides are
// clean scissor cuts with no rim. Returns the clip-paths for the paper and for the photo on it.
// Each tear gets its own character so no two look alike: how deep it bites (amp), how jittery
// it is, how fine its steps are, a slow slant/curve across the side, and how often a fibre sticks out.
const walk = (rng, amp, ch) => {
  const out = [];
  let v = rng() * amp * 0.4;
  for (let t = 0; t <= 100; t += ch.step * (0.5 + rng())) {
    v += (rng() - 0.5) * amp * ch.jitter;
    v = Math.max(0, Math.min(amp, v));
    const drift = ch.slope * (t / 100) + ch.curve * Math.sin((t / 100) * Math.PI * ch.waves + ch.phase);
    const fibre = rng() < ch.fibres ? rng() * amp * 0.45 : 0;
    out.push([t, Math.max(0, Math.min(amp * 1.6, v * 0.6 + Math.abs(drift) + fibre))]);
  }
  const last = out[out.length - 1];
  if (last[0] < 100) out.push([100, last[1]]);
  return out;
};

// depth = how far (in % of the print) the tear may bite in. Deep tears also slant or bow across
// the print, so some take a whole diagonal chunk or a corner off.
const tearCharacter = (rng, depth) => ({
  step: 0.5 + rng() * 1.6,
  jitter: 0.2 + rng() * 0.45,
  slope: (rng() - 0.5) * depth * 1.1,
  curve: rng() * depth * 0.45,
  waves: 0.4 + rng() * 1.2,
  phase: rng() * Math.PI * 2,
  fibres: 0.03 + rng() * 0.1,
});

// How deep tears may go for a piece, in % of the print. Set per artwork with `tear` in
// artworks.js: 'deep' for pieces with lots of empty background, 'light' for busy, detailed ones.
// Placeholders tear deep.
const TEAR_DEPTH = { light: [1.5, 3.5], medium: [3.5, 8], deep: [7, 15] };

const tornClips = (rng, tear = 'medium') => {
  // which sides are torn: 0 top, 1 right, 2 bottom, 3 left
  const first = Math.floor(rng() * 4);
  const torn = [false, false, false, false];
  torn[first] = true;
  if (rng() < 0.5) torn[(first + (rng() < 0.5 ? 1 : 3)) % 4] = true;

  const [dMin, dMax] = TEAR_DEPTH[tear] || TEAR_DEPTH.medium;
  const paperEdge = torn.map((t) => {
    if (!t) return null;
    const depth = dMin + rng() * (dMax - dMin);
    return walk(rng, depth, tearCharacter(rng, depth));
  });
  const rimMax = tear === 'light' ? 1.6 : 2.4;
  const rim = torn.map(() => 1.1 + rng() * rimMax);
  const photoEdge = torn.map((t, s) => (t
    ? walk(rng, 1.4 + rng() * 1.2, tearCharacter(rng, 2)).map(([u, o]) => [u, rim[s] + o + paperEdgeAt(paperEdge[s], u)])
    : null));

  // Make every corner meet cleanly: each side (torn or scissor-cut) starts and ends where its
  // neighbour's edge sits at that corner, so no sliver pokes out to the original corner.
  // Sides: 0 top (u: left->right), 1 right (u: top->bottom), 2 bottom (u: left->right),
  // 3 left (u: top->bottom).
  const at = (edges, side, u) => (edges[side] ? paperEdgeAt(edges[side], u) : 0);
  const trimEdge = (edge, a, b) => {
    const lo = a;
    const hi = 100 - b;
    const inside = edge.filter(([u]) => u > lo && u < hi);
    return [[lo, paperEdgeAt(edge, lo)], ...inside, [hi, paperEdgeAt(edge, hi)]];
  };
  const fitCorners = (raw) => {
    const edges = raw.map((e) => e || [[0, 0], [100, 0]]);
    const trims = [
      [at(raw, 3, 0), at(raw, 1, 0)], // top: from left side's top end, to right side's top end
      [at(raw, 0, 100), at(raw, 2, 100)], // right: from top's right end, to bottom's right end
      [at(raw, 3, 100), at(raw, 1, 100)], // bottom: from left side's bottom end, to right side's bottom end
      [at(raw, 0, 0), at(raw, 2, 0)], // left: from top's left end, to bottom's left end
    ];
    return edges.map((e, k) => trimEdge(e, trims[k][0], trims[k][1]));
  };

  const toPoly = (edges) => {
    const pts = [];
    edges[0].forEach(([u, o]) => pts.push([u, o])); // top, left to right
    edges[1].forEach(([u, o]) => pts.push([100 - o, u])); // right, top to bottom
    edges[2].slice().reverse().forEach(([u, o]) => pts.push([u, 100 - o])); // bottom, right to left
    edges[3].slice().reverse().forEach(([u, o]) => pts.push([o, u])); // left, bottom to top
    return `polygon(${pts.map(([a, b]) => `${a.toFixed(2)}% ${b.toFixed(2)}%`).join(',')})`;
  };
  return { paper: toPoly(fitCorners(paperEdge)), photo: toPoly(fitCorners(photoEdge)) };
};

// How far in the paper's torn edge is at position u along a side (so the photo follows the tear).
function paperEdgeAt(edge, u) {
  for (let k = 1; k < edge.length; k += 1) {
    if (edge[k][0] >= u) {
      const [u0, o0] = edge[k - 1];
      const [u1, o1] = edge[k];
      return o0 + ((o1 - o0) * (u - u0)) / Math.max(0.001, u1 - u0);
    }
  }
  return edge[edge.length - 1][1];
}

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
    const w = phone ? (wide ? 40 + rng() * 6 : 32 + rng() * 8) : (wide ? 18 + rng() * 5 : 13 + rng() * 6);
    const r = rng();
    const frame = r < 0.55 ? 'torn' : r < 0.78 ? 'polaroid' : 'tape';
    const extra = frame === 'polaroid' ? w * 0.22 : (phone ? 9 : 4.5); // strip, or label below
    const h = w / ratio + extra;
    const c = heights.indexOf(Math.min(...heights));
    const x = left0 + c * colW + (colW - w) / 2 + (rng() - 0.5) * (phone ? 6 : 8);
    const y = heights[c] + rng() * (phone ? 4 : 5);
    heights[c] = y + h + (phone ? 4 : 1.5);
    const clips = tornClips(rng, a.tear || (a.placeholder ? 'deep' : 'medium'));
    return {
      a, i, x, y, w, frame,
      rot: (rng() - 0.5) * 16,
      z: 3 + Math.floor(rng() * 8),
      clipOuter: clips.paper,
      clipInner: clips.photo,
      crease: rng() < 0.4 ? `${Math.round(60 + rng() * 60)}deg` : null,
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

const Piece = ({ p, n, open }) => {
  const { a } = p;
  const label = (
    <span className='cLabel'>
      <b>{a.title}</b>
      <small>{a.medium}</small>
    </span>
  );
  // A soft fold line across some prints, like they were kept in a pocket.
  const crease = p.crease ? <span className='cCrease' style={{ '--crease': p.crease }} /> : null;
  let frame;
  if (p.frame === 'torn') {
    frame = (
      <>
        <span className='cTorn'>
          <span className='cPaper' style={{ clipPath: p.clipOuter }}>
            <span className='cInner' style={{ clipPath: p.clipInner }}>
              <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
              {crease}
            </span>
          </span>
        </span>
        {label}
      </>
    );
  } else if (p.frame === 'polaroid') {
    frame = (
      <span className='cPolaroid'>
        <span className='cPhoto'>
          <ArtImage item={a} eager={p.i < 6} style={{ width: '100%', height: 'auto' }} />
          {crease}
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
            {crease}
          </span>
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
