// PREVIEW ONLY: blank stand-ins so the layouts can be judged with ~15 pieces.
// Delete this file (and its import in Gallery.js) once enough real art is in artworks.js.
const shapes = [
  [3, 4], [2, 3], [1, 1], [4, 3], [4, 5], [5, 7], [3, 2], [3, 4], [1, 1], [3, 5],
];
const tones = [
  ['#2a2f3a', '#cdd3dc'], ['#3b2f2a', '#e3d3c6'], ['#1f2a24', '#c9d8cd'], ['#2f2433', '#dccde3'],
  ['#33302a', '#e0dace'], ['#22303a', '#c8d6e0'], ['#3a2426', '#e6cbcd'], ['#262626', '#d6d6d6'],
  ['#2d3328', '#d3dccb'], ['#30283a', '#d8cfe6'],
];

// spread over the sections: 4 portraits, 3 fan art, 3 OC
const sectionOf = (i) => (i < 4 ? 'portraits' : i < 7 ? 'fanart' : 'oc');

const placeholders = shapes.map(([w, h], i) => ({
  id: `untitled-${i + 6}`,
  section: sectionOf(i),
  title: `Untitled ${String(i + 6).padStart(2, '0')}`,
  medium: 'Your next piece',
  note: 'Placeholder for future art.',
  w: w * 300,
  h: h * 300,
  src: null,
  bg: tones[i][0],
  fg: tones[i][1],
  placeholder: true,
}));

export default placeholders;
