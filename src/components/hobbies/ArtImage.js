import React from 'react';

// One artwork (or a blank placeholder box) at its true aspect ratio.
// The caller sizes it through `style`/`className`; aspect-ratio is always set, so giving it
// just a width or just a height is enough.
const ArtImage = ({ item, className = '', style, eager = false, ...rest }) => {
  const ratio = { aspectRatio: `${item.w} / ${item.h}` };
  if (item.src) {
    return (
      <img
        src={item.src}
        width={item.w}
        height={item.h}
        alt={`${item.title}: ${item.note}`}
        loading={eager ? 'eager' : 'lazy'}
        draggable='false'
        className={`ArtImage ${className}`}
        style={{ ...ratio, ...style }}
        {...rest}
      />
    );
  }
  return (
    <div
      role='img'
      aria-label={`${item.title} (empty slot)`}
      className={`ArtImage ArtPlaceholder ${className}`}
      style={{ ...ratio, background: item.bg, ...style }}
      {...rest}
    >
      <span style={{ color: item.fg }}>{item.title}</span>
      <small style={{ color: item.fg }}>your art here</small>
    </div>
  );
};

// Height that fits a piece inside a maxH x maxW box (CSS lengths), keeping its ratio.
export const fitHeight = (item, maxH, maxW) => `min(${maxH}, calc(${maxW} * ${(item.h / item.w).toFixed(4)}))`;

export default ArtImage;
