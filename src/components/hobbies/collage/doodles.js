import React from 'react';

// Ink doodles scattered between the prints (Grit-style tattoo-flash filler).
// Placeholders drawn as simple SVG strokes. To use Kal's own sketches instead, export them as
// white-on-transparent PNGs and swap a doodle here for <img src={...} alt='' />.
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
};

export const DOODLES = {
  star: <path {...stroke} d="M50 6 L61 37 L94 38 L67 58 L78 92 L50 72 L22 93 L33 58 L6 39 L39 37 Z" />,
  sparkle: <path {...stroke} d="M50 4 C53 38 62 47 96 50 C62 53 53 62 50 96 C47 62 38 53 4 50 C38 47 47 38 50 4 Z" />,
  bolt: <path {...stroke} d="M60 3 L22 55 L48 55 L36 97 L80 38 L55 38 L68 3 Z" />,
  arrow: <path {...stroke} d="M8 72 C30 30 60 18 88 34 M88 34 L69 23 M88 34 L77 53" />,
  spiral: <path {...stroke} d="M50 50 c4 -4 10 0 8 6 c-3 8 -15 8 -18 -1 c-4 -12 10 -22 21 -16 c14 8 12 28 -2 33 c-18 7 -34 -8 -30 -25 c5 -20 30 -28 45 -14" />,
  eye: (
    <g>
      <path {...stroke} d="M6 52 C26 24 74 24 94 52 C74 80 26 80 6 52 Z" />
      <circle {...stroke} cx="50" cy="52" r="15" />
      <circle cx="50" cy="52" r="6" fill="currentColor" />
      <path {...stroke} d="M28 32 L22 19 M50 27 L50 12 M72 32 L78 19" />
    </g>
  ),
  heart: <path {...stroke} d="M50 86 C20 64 6 46 14 28 C22 12 42 14 50 31 C58 14 78 12 86 28 C94 46 80 64 50 86 Z" />,
  crown: <path {...stroke} d="M10 76 L16 28 L34 51 L50 18 L66 51 L84 28 L90 76 Z M13 88 L87 88" />,
  asterisk: <path {...stroke} d="M50 10 L50 90 M16 30 L84 70 M16 70 L84 30" />,
  squiggle: <path {...stroke} d="M4 50 C14 28 24 72 34 50 C44 28 54 72 64 50 C74 28 84 72 96 50" />,
  scribble: <path {...stroke} d="M20 52 C20 26 80 22 82 48 C84 76 22 80 18 54 C16 34 52 20 74 30" />,
  moon: <path {...stroke} d="M62 10 C34 14 20 40 26 62 C32 84 58 94 80 84 C58 82 44 66 44 46 C44 30 52 16 62 10 Z" />,
};

export const DOODLE_KINDS = Object.keys(DOODLES);

const Doodle = ({ kind, style, className = '' }) => (
  <svg className={`cDoodle ${className}`} viewBox="0 0 100 100" style={style} aria-hidden="true" focusable="false">
    {DOODLES[kind]}
  </svg>
);

export default Doodle;
