import React, { useMemo, useRef } from 'react';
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

function buildCutouts(seed) {
  const rng = rngFrom(seed);
  const n = 12;
  return Array.from({ length: n }, (_, i) => {
    const r = rng();
    const kind = r < 0.22 ? 'word' : r < 0.55 ? 'sticker' : 'ink';
    // keep them out of the middle third, where the ring is
    const side = i % 2 ? 1 : -1;
    // only the outer edges of the screen: the ring spans roughly 22-78vw and the KEEP SCROLLING
    // cues sit just outside it (about 15-27vw and 73-85vw), so cut-outs stay clear of both
    const x = side < 0 ? 0.5 + rng() * 2.5 : 88.5 + rng() * 2;
    return {
      kind,
      doodle: DOODLE_KINDS[Math.floor(rng() * DOODLE_KINDS.length)],
      word: WORDS[Math.floor(rng() * WORDS.length)],
      x,
      y: 4 + rng() * 88, // % of the breaker's height
      size: kind === 'word' ? 0 : 3.5 + rng() * 3.5,
      rot: (rng() - 0.5) * 50,
      spin: (rng() - 0.5) * 70, // extra turn across the whole scroll
      drift: 18 + rng() * 40, // vh travelled across the whole scroll: different speeds = depth
      front: rng() < 0.35,
    };
  });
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
  const cutouts = useMemo(() => buildCutouts(seed), [seed]);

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
