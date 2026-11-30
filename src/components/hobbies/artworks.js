// The artworks shown on /gallery, grouped into SECTIONS (in page order).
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
import matchstick from '../../Assets/Images/Art/matchstick.jpg';
import aarkeinShades from '../../Assets/Images/Art/aarkein-shades.jpg';
import aarkeinRaviel from '../../Assets/Images/Art/aarkein-raviel.jpg';
import aarkeinScar from '../../Assets/Images/Art/aarkein-scar.jpg';
import ravielMirror from '../../Assets/Images/Art/raviel-mirror.jpg';
import selena from '../../Assets/Images/Art/selena.jpg';
import ravielFinal from '../../Assets/Images/Art/raviel-final.jpg';
import ravielSparkle from '../../Assets/Images/Art/raviel-sparkle.jpg';
import fringe from '../../Assets/Images/Art/fringe.jpg';
import doorman from '../../Assets/Images/Art/doorman.jpg';
import undertaker from '../../Assets/Images/Art/undertaker.jpg';

// `ring` is the section's name as the breaker shows it; `breaker` picks the breaker style before
// the section: 'ticker' (diagonal strips), 'ring' (rotating ring round the eye) or 'blinds'.
export const SECTIONS = [
  { id: 'oc', title: 'OC', ring: 'ORIGINAL CHARACTERS', breaker: 'blinds' },
  { id: 'portraits', title: 'Portraits', ring: 'PORTRAITS', breaker: 'ticker' },
  { id: 'fanart', title: 'Fan Art', ring: 'FAN ART', breaker: 'ring' },
];

const artworks = [
  { id: 'bloom',  section: 'portraits', title: 'Bloom',  medium: 'Digital portrait', note: 'Lilies over one eye.',                                      w: 780,  h: 834,  src: bloom,  bg: '#070707', fg: '#f0d4da' },
  { id: 'blue',   section: 'portraits', title: 'Blue',   medium: 'Digital portrait', note: 'Portrait on cobalt.',                                       w: 811,  h: 1154, src: blue,   bg: '#022a78', fg: '#e6ecff' },
  { id: 'fringe', section: 'portraits', frame: 'polaroid', title: 'Fringe', medium: 'Digital portrait', note: 'Long hair, a dark room.', w: 1581, h: 1491, src: fringe, bg: '#1a0f0f', fg: '#f3e6dc' },
  { id: 'matchstick', section: 'portraits', title: 'Matchstick', medium: 'Digital portrait', note: 'A lit match, head tipped back.', w: 820, h: 1154, src: matchstick, bg: '#04060c', fg: '#cfe0e6' },
  { id: 'doorman', section: 'fanart', title: 'The Doorman', medium: 'Fan art · Deadlock', note: 'Keys in hand, halo on.', w: 984, h: 1201, src: doorman, bg: '#0d1430', fg: '#e8c98a' },
  { id: 'undertaker', section: 'fanart', title: 'Undertaker', medium: 'Fan art · Nightreign', note: 'Veiled, with her hammer.', w: 1273, h: 1800, src: undertaker, bg: '#100c18', fg: '#d9d0f0' },
  { id: 'saul',   section: 'fanart',   title: 'Saul',   medium: 'Fan art · Better Call Saul', note: 'Jimmy, in the red.',                                         w: 821,  h: 1161, src: saul,   bg: '#05060f', fg: '#e05252' },
  { id: 'raviel-final', section: 'oc', title: 'Raviel', medium: 'Final design', note: 'A butterfly, a black cat, a hand over one eye.', w: 676, h: 975, src: ravielFinal, bg: '#2b2628', fg: '#ece4e6' },
  { id: 'raviel-sparkle', section: 'oc', title: 'Raviel', medium: 'Character art', note: 'Sparkles and a spider pendant.', w: 1600, h: 1285, src: ravielSparkle, bg: '#f5ede2', fg: '#2a1a1a' },
  { id: 'raviel', section: 'oc',        title: 'Raviel', medium: 'Character art',    note: 'Cover study.',                                              w: 572,  h: 873,  src: raviel, bg: '#d9d3d2', fg: '#1d2320' },
  { id: 'aarkein', section: 'oc', title: 'Aarkein', medium: 'Final design', note: 'The scar.', w: 791, h: 679, src: aarkeinScar, bg: '#d4d4d4', fg: '#161616' },
  { id: 'aarkein-concept', section: 'oc', title: 'Aarkein', medium: 'Test concept', note: 'An early look, over his shades.', w: 432, h: 516, src: aarkeinShades, bg: '#e6e6e6', fg: '#1a1a1a' },
  { id: 'aarkein-flowers', section: 'oc', title: 'Aarkein', medium: 'Character art', note: 'Flowers in the dark.', w: 820, h: 916, src: aarkeinRaviel, bg: '#2a2a2a', fg: '#e6e6e6' },
  { id: 'raviel-mirror', section: 'oc', title: 'Raviel', medium: 'Digital painting', note: 'At the mirror.', w: 1266, h: 709, src: ravielMirror, bg: '#1b2838', fg: '#dde6ee' },
  { id: 'selena', section: 'oc', title: 'Selena', medium: 'Digital painting', note: 'Under the red lilies.', w: 543, h: 868, src: selena, bg: '#3e4f34', fg: '#f2e6e6' },
  { id: 'duo',    section: 'oc', scale: 1.3,      title: 'Duo with @Rimsha', medium: 'Digital painting', note: 'A painter, his easel and a spilled red, out in the snow. The portrait on the easel was painted by @Rimsha.', w: 1411, h: 2000, src: duo,    bg: '#0b1622', fg: '#dfe8ee' },
];

export default artworks;
