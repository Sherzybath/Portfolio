// The artworks shown on /hobbies, in gallery order.
// To add a piece: drop a web-sized JPG (about 2000px on the long side, under ~400KB) into
// src/Assets/Images/Art/, import it here and add an entry with its pixel `w`/`h` (reserves space so the page doesn't jump). `bg`/`fg` are the page colours used
// while that piece is on screen; pick `bg` from the painting's own background.
import duo from '../../Assets/Images/Art/duo.jpg';
import blue from '../../Assets/Images/Art/blue.jpg';
import bloom from '../../Assets/Images/Art/bloom.jpg';
import saul from '../../Assets/Images/Art/saul.jpg';
import raviel from '../../Assets/Images/Art/raviel.jpg';

const artworks = [
  { id: 'duo',    title: 'Duo',    medium: 'Digital painting', note: 'A painter, his easel and a spilled red, out in the snow.', w: 1411, h: 2000, src: duo,    bg: '#0b1622', fg: '#dfe8ee' },
  { id: 'blue',   title: 'Blue',   medium: 'Digital portrait', note: 'Portrait on cobalt.',                                       w: 811,  h: 1154, src: blue,   bg: '#022a78', fg: '#e6ecff' },
  { id: 'bloom',  title: 'Bloom',  medium: 'Digital portrait', note: 'Lilies over one eye.',                                      w: 780,  h: 834,  src: bloom,  bg: '#070707', fg: '#f0d4da' },
  { id: 'saul',   title: 'Saul',   medium: 'Fan art',          note: 'Better Call Saul.',                                         w: 821,  h: 1161, src: saul,   bg: '#05060f', fg: '#e05252' },
  { id: 'raviel', title: 'Raviel', medium: 'Character art',    note: 'Cover study.',                                              w: 572,  h: 873,  src: raviel, bg: '#d9d3d2', fg: '#1d2320' },
];

export default artworks;
