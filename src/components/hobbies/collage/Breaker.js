import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useVelocity, useSpring } from 'framer-motion';
import Doodle, { DOODLE_KINDS } from './doodles';
import irisImg from '../../../Assets/Images/Art/eyes/iris.png';

// The eye: a 1811 public-domain engraving (see Assets/Images/Art/eyes/SOURCE.txt), white ink on transparent.
const Eyeball = ({ className = '', style }) => (
  <img src={irisImg} alt='' className={`cEyeball ${className}`} style={style} draggable='false' />
);

// Section breaker (Grit Pictures' "PLAY OUR SHOWREEL" ring, made ours): the section's name runs
// round a big ring that turns as you scroll past, an eyeball sits in the middle with
// "keep scrolling" arrows either side, columns of floating eyeballs flank it, and random cut-outs
// (ink doodles, black-and-white stickers, ransom-word scraps) drift past at different speeds.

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

const WORDS = ['ART', 'INK', 'LOOK', 'NEW', '!!', '?!', 'DRAWN', 'WOW', 'MINE', 'SKETCH'];
const RING_R = 235;
const RING_LEN = 2 * Math.PI * RING_R; // the text is stretched to exactly this, so it meets itself

// Cut-outs fill both side areas, measured from where the ring actually is: the ring's width is
// min(68vh, 56vw), so on wide screens it covers less of the width and the side areas are bigger.
// Each side gets a jittered 3x3 grid of cut-outs so they spread evenly over the whole area.
// Two lanes stay clear: the ring itself, and the KEEP SCROLLING cue right beside it at mid-height
// (a cut-out in the cue's column sits above or below it and drifts too little to reach it).
const useViewport = () => {
  const get = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [v, setV] = useState(get);
  useEffect(() => {
    let t;
    const on = () => { clearTimeout(t); t = setTimeout(() => setV(get()), 150); };
    window.addEventListener('resize', on);
    return () => { clearTimeout(t); window.removeEventListener('resize', on); };
  }, []);
  return v;
};

function buildCutouts(seed, { w: W, h: H }) {
  const rng = rngFrom(seed);
  const vw = W / 100;
  const ringHalf = Math.min(34 * H / 100, 28 * vw) / vw; // in vw
  const ringEdge = 50 - ringHalf; // left edge of the ring, in vw
  const cueFont = Math.max(12, 1.15 * vw); // matches .cCue font-size
  const cueW = (cueFont * 9.5 + 1.5 * vw) / vw + 1.5; // "KEEP SCROLLING →" + its gap, in vw
  const sideW = ringEdge - 1.5; // usable width of each side area, in vw (from 1vw to the ring)
  const wordCharVw = (Math.max(24, 2.7 * vw) * 0.62) / vw;
  // Cut-outs also must not overlap EACH OTHER at any point while scrolling. They drift at
  // different speeds, so each candidate is checked against every placed one along the whole
  // scroll (sampled), using padded boxes that cover their rotation; on a clash it's re-rolled,
  // and after 60 tries it's left out.
  const BH = 125; // breaker height in vh (.cBreaker)
  const vhPerVw = W / H; // 1vw expressed in vh
  const wordHvw = (Math.max(24, 2.7 * vw) * 1.05) / vw; // word scrap height in vw
  const placed = [];
  const SAMPLES = [0, 0.2, 0.4, 0.5, 0.6, 0.8, 1];
  const boxAt = (c, v) => {
    // in vw units for both axes; padded ~25% for rotation/spin
    const top = (c.y / 100) * BH / vhPerVw + ((0.5 - v) * 2 * c.drift) / vhPerVw;
    const padW = c.w * 0.25 + 0.8;
    const padH = c.h * 0.25 + 0.8;
    return [c.x - padW / 2, top - padH / 2, c.x + c.w + padW / 2, top + c.h + padH / 2];
  };
  const clash = (a) => placed.some((b) => SAMPLES.some((v) => {
    const A = boxAt(a, v);
    const B = boxAt(b, v);
    return A[0] < B[2] && A[2] > B[0] && A[1] < B[3] && A[3] > B[1];
  }));
  const out = [];
  [true, false].forEach((left) => {
    for (let j = 0; j < 9; j += 1) {
      const r = rng();
      const kind = r < 0.25 ? 'word' : r < 0.55 ? 'sticker' : 'ink';
      const word = WORDS[Math.floor(rng() * WORDS.length)];
      const size = kind === 'word' ? 0 : 3.5 + rng() * 4;
      const w = kind === 'word' ? 1.2 + word.length * wordCharVw : size * 1.15;
      const h = kind === 'word' ? wordHvw : size * 1.15;
      const col = j % 3;
      const row = Math.floor(j / 3);
      const EYES_W = 12; // the floating iris columns take the outer ~3-11vw on each side
      const room = Math.max(0, sideW - w - (EYES_W - 1));
      let cand = null;
      for (let tries = 0; tries < 60 && !cand; tries += 1) {
        const loose = tries > 12; // after a few tries, anywhere in the side area
        const t = loose ? rng() : (col + 0.15 + rng() * 0.7) / 3;
        const off = EYES_W + t * room;
        const x = left ? off : 100 - off - w;
        // a little extra margin: cut-outs rotate and drift sideways-ish as they spin
        const inCueColumn = left ? x + w > ringEdge - cueW - 3 : x < 100 - ringEdge + cueW + 3;
        let y;
        let drift;
        if (inCueColumn) {
          y = rng() < 0.5 ? 3 + rng() * 20 : 76 + rng() * 18;
          drift = 6 + rng() * 8;
        } else {
          y = loose ? 3 + rng() * 90 : row * 31 + 4 + rng() * 25;
          drift = 10 + rng() * 18;
        }
        const c = { x, y, w, h, drift };
        if (!clash(c)) cand = c;
      }
      if (!cand) continue;
      placed.push(cand);
      out.push({
        kind,
        doodle: DOODLE_KINDS[Math.floor(rng() * DOODLE_KINDS.length)],
        word,
        x: cand.x,
        y: cand.y, // % of the breaker's height
        size,
        rot: (rng() - 0.5) * 30,
        spin: (rng() - 0.5) * 40, // extra turn across the whole scroll
        drift: cand.drift, // vh travelled across the whole scroll: different speeds = depth
        front: rng() < 0.35,
      });
    }
  });
  return out;
}

const Cutout = ({ c, progress }) => {
  const y = useTransform(progress, (v) => `${((0.5 - v) * 2 * c.drift).toFixed(2)}vh`);
  const rotate = useTransform(progress, (v) => c.rot + (v - 0.5) * c.spin);
  return (
    <motion.div
      className={`cCut ${c.kind}${c.front ? ' front' : ''}`}
      style={{ left: `${c.x}vw`, top: `${c.y}%`, width: c.size ? `${c.size}vw` : undefined, y, rotate }}
      aria-hidden='true'
    >
      {c.kind === 'word' ? <span className='cWord'>{c.word}</span> : <Doodle kind={c.doodle} />}
    </motion.div>
  );
};

const pad = (n) => String(n).padStart(2, '0');

const RingBreaker = ({ section, index, total, seed }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-90, 90]);
  const viewport = useViewport();
  const cutouts = useMemo(() => buildCutouts(seed, viewport), [seed, viewport]);

  const unit = `${section.ring} ✶ `;
  const ringText = unit.repeat(Math.max(1, Math.round(48 / unit.length)));
  const eyes = [0, 1, 2, 3];

  return (
    <section ref={ref} className='cBreaker' aria-label={section.title}>
      {cutouts.map((c, k) => <Cutout key={k} c={c} progress={scrollYProgress} />)}

      <div className='cEyes left' aria-hidden='true'>
        {eyes.map((i) => (
          <div key={i} className='cFloat' style={{ '--float-dur': `${5 + i * 1.3}s`, '--float-delay': `${-i * 1.7}s`, '--float-dist': '1.2vw' }}>
            <Eyeball style={{ transform: `rotate(${-20 + i * 12}deg)`, width: i % 3 ? '5.5vw' : '8vw' }} />
          </div>
        ))}
      </div>
      <div className='cEyes right' aria-hidden='true'>
        {eyes.map((i) => (
          <div key={i} className='cFloat' style={{ '--float-dur': `${6 + i * 1.1}s`, '--float-delay': `${-i * 2.1}s`, '--float-dist': '1.2vw' }}>
            <Eyeball style={{ transform: `scaleX(-1) rotate(${-20 + i * 12}deg)`, width: i % 3 ? '5.5vw' : '8vw' }} />
          </div>
        ))}
      </div>

      <div className='cRingWrap'>
        <motion.svg className='cRing' viewBox='0 0 600 600' style={{ rotate: ringRotate }} aria-hidden='true'>
          <defs>
            <path id={`ring-${section.id}`} d={`M300 300 m-${RING_R} 0 a${RING_R} ${RING_R} 0 1 1 ${RING_R * 2} 0 a${RING_R} ${RING_R} 0 1 1 -${RING_R * 2} 0`} />
          </defs>
          <text>
            <textPath href={`#ring-${section.id}`} textLength={RING_LEN.toFixed(0)} lengthAdjust='spacing'>{ringText}</textPath>
          </text>
        </motion.svg>
        <div className='cRingCore'>
          <div className='cFloat' style={{ '--float-dur': '7s', '--float-delay': '0s', '--float-dist': '0.8vw' }}>
            <Eyeball className='big' />
          </div>
          <span className='cRingNum'>{pad(index + 1)} / {pad(total)}</span>
        </div>
        <span className='cCue left'>KEEP SCROLLING <b>→</b></span>
        <span className='cCue right'><b>←</b> KEEP SCROLLING</span>
      </div>
    </section>
  );
};

/* TICKER: three giant strips of the section name cross the screen at angles and slide in
   opposite directions as you scroll; the faster you scroll, the harder they lean. */
const TickerBreaker = ({ section, index, total }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const { scrollY } = useScroll();
  const lean = useSpring(useVelocity(scrollY), { damping: 40, stiffness: 300 });
  const skew = useTransform(lean, [-2500, 2500], [14, -14], { clamp: true });
  const skewBack = useTransform(skew, (v) => -v);
  const x1 = useTransform(scrollYProgress, [0, 1], ['0vw', '-60vw']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-60vw', '0vw']);
  const x3 = useTransform(scrollYProgress, [0, 1], ['0vw', '-40vw']);
  const reps = Array.from({ length: 6 });
  const withEye = (k) => (
    <React.Fragment key={k}>
      {section.ring}<Eyeball className='inStrip' />
    </React.Fragment>
  );
  return (
    <section ref={ref} className='cTicker' aria-label={section.title}>
      <div className='cTickerStage'>
        <motion.div className='cTickerStrip s1' style={{ x: x1, y: '-22vh', rotate: -7, skewX: skew }} aria-hidden='true'>
          {reps.map((_, k) => withEye(k))}
        </motion.div>
        <motion.div className='cTickerStrip s2' style={{ x: x2, y: '2vh', rotate: 5, skewX: skewBack }} aria-hidden='true'>
          {reps.map((_, k) => <React.Fragment key={k}>{section.ring} ✶ </React.Fragment>)}
        </motion.div>
        <motion.div className='cTickerStrip s3' style={{ x: x3, y: '24vh', rotate: -3, skewX: skew }} aria-hidden='true'>
          {reps.map((_, k) => withEye(k))}
        </motion.div>
        <span className='cBreakNum'>{pad(index + 1)} / {pad(total)} · {section.title}</span>
      </div>
    </section>
  );
};

/* BLINDS: cream paper strips drop one after another to cover the screen (flipping the title's
   colours), then lift away again. */
const BLIND_COUNT = 9;
const Blind = ({ i, progress }) => {
  const scaleY = useTransform(progress, (p) => {
    const down = Math.max(0, Math.min(1, (p - 0.12 - i * 0.025) / 0.2));
    const up = Math.max(0, Math.min(1, (p - 0.58 - i * 0.025) / 0.2));
    return up > 0 ? 1 - up : down;
  });
  const originY = useTransform(progress, (p) => (p - 0.58 - i * 0.025 > 0 ? 1 : 0));
  return <motion.i style={{ scaleY, originY }} />;
};

const BlindsBreaker = ({ section, index, total }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section ref={ref} className='cBlindsBreaker' aria-label={section.title}>
      <div className='cTickerStage'>
        <div className='cBlinds' aria-hidden='true'>
          {Array.from({ length: BLIND_COUNT }, (_, i) => <Blind key={i} i={i} progress={scrollYProgress} />)}
        </div>
        <div className='cBlindsTitle'>{section.ring}</div>
        <Eyeball className='blindsEye' />
        <span className='cBreakNum'>{pad(index + 1)} / {pad(total)} · {section.title}</span>
      </div>
    </section>
  );
};

const Breaker = (props) => {
  if (props.section.breaker === 'ticker') return <TickerBreaker {...props} />;
  if (props.section.breaker === 'blinds') return <BlindsBreaker {...props} />;
  return <RingBreaker {...props} />;
};

export default Breaker;
