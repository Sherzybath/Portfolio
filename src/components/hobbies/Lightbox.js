import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ArtImage, { fitHeight } from './ArtImage';

const pad = (n) => String(n).padStart(2, '0');

// Full-screen view of one piece. Esc or a click on the backdrop closes it; arrow keys step.
const Lightbox = ({ items, openId, setOpenId }) => {
  const idx = items.findIndex((a) => a.id === openId);
  const item = idx >= 0 ? items[idx] : null;

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenId(null);
      if (e.key === 'ArrowRight') setOpenId(items[(idx + 1) % items.length].id);
      if (e.key === 'ArrowLeft') setOpenId(items[(idx - 1 + items.length) % items.length].id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, idx, items, setOpenId]);

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className='GalleryLightbox'
          style={{ background: item.bg, '--g-fg': item.fg }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={(e) => { if (e.target === e.currentTarget) setOpenId(null); }}
          role='dialog'
          aria-modal='true'
          aria-label={item.title}
        >
          <button className='lbClose' onClick={() => setOpenId(null)}>esc · close</button>
          <motion.div
            key={item.id}
            className='lbBody'
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <ArtImage item={item} eager style={{ height: fitHeight(item, '80vh', '84vw'), width: 'auto' }} />
            <div className='GalleryCaption'>
              <span className='num'>{pad(idx + 1)} / {pad(items.length)}</span>
              <span className='name'>{item.title}</span>
              <span className='meta'>{item.medium} · {item.note}</span>
            </div>
          </motion.div>
          <button className='lbStep prev' aria-label='Previous' onClick={() => setOpenId(items[(idx - 1 + items.length) % items.length].id)}>←</button>
          <button className='lbStep next' aria-label='Next' onClick={() => setOpenId(items[(idx + 1) % items.length].id)}>→</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Lightbox;
