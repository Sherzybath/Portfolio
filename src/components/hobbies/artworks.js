// The artworks shown on /hobbies, grouped into SECTIONS (in page order).
// To add a piece: drop a web-sized JPG (about 2000px on the long side, under ~400KB) into
// src/Assets/Images/Art/, import it here and add an entry with:
//   section   which SECTIONS id it belongs to
//   w / h     its pixel size (reserves space so the page doesn't jump)
//   bg / fg   page colours used by the other layouts while it's on screen (take bg from the
//             painting's own background)
import duo from '../../Assets/Images/Art/duo.jpg';
import blue from '../../Assets/Images/Art/blue.jpg';
import bloom from '../../Assets/Images/Art/bloom.jpg';
import saul from '../../Assets/Images/Art/saul.jpg';
import raviel from '../../Assets/Images/Art/raviel.jpg';

// `ring` is the section's name as the breaker shows it; `breaker` picks the breaker style before
// the section: 'ticker' (diagonal strips), 'ring' (rotating ring round the eye) or 'blinds'.
export const SECTIONS = [
  { id: 'portraits', title: 'Portraits', ring: 'PORTRAITS', breaker: 'ticker' },
  { id: 'fanart', title: 'Fan Art', ring: 'FAN ART', breaker: 'ring' },
  { id: 'oc', title: 'OC', ring: 'ORIGINAL CHARACTERS', breaker: 'blinds' },
];

const artworks = [
  { id: 'bloom',  section: 'portraits', title: 'Bloom',  medium: 'Digital portrait', note: 'Lilies over one eye.',                                      w: 780,  h: 834,  src: bloom,  bg: '#070707', fg: '#f0d4da' },
  { id: 'blue',   section: 'portraits', title: 'Blue',   medium: 'Digital portrait', note: 'Portrait on cobalt.',                                       w: 811,  h: 1154, src: blue,   bg: '#022a78', fg: '#e6ecff' },
  { id: 'saul',   section: 'fanart',    title: 'Saul',   medium: 'Fan art',          note: 'Better Call Saul.',                                         w: 821,  h: 1161, src: saul,   bg: '#05060f', fg: '#e05252' },
  { id: 'raviel', section: 'oc',        title: 'Raviel', medium: 'Character art',    note: 'Cover study.',                                              w: 572,  h: 873,  src: raviel, bg: '#d9d3d2', fg: '#1d2320' },
  { id: 'duo',    section: 'oc',        title: 'Duo',    medium: 'Digital painting', note: 'A painter, his easel and a spilled red, out in the snow.', w: 1411, h: 2000, src: duo,    bg: '#0b1622', fg: '#dfe8ee' },
];

export default artworks;
