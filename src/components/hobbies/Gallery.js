import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import Transition from '../../Transition';
import GalleryCompiler from './GalleryCompiler';
import artworks from './artworks';

// /hobbies: one big gallery. Every piece gets its own screen, shown large and uncropped,
// one after another. The page colours follow whichever piece is in view (like the
// per-project themes on /project), and a sticky index on the left shows where you are.
const INTRO = { bg: '#1a1a1a', fg: '#e8e2d9' };
const pad = (n) => String(n).padStart(2, '0');

function Gallery() {
  const boardRef = useRef(null);
  const compilerRef = useRef(null);
  const titleRef = useRef([]);
  const pieceRefs = useRef({});
  const [currentId, setCurrentId] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);

  // Fade the page colours to the piece in view.
  useEffect(() => {
    const t = artworks.find((a) => a.id === currentId) || INTRO;
    gsap.to(boardRef.current, { '--g-bg': t.bg, '--g-fg': t.fg, duration: 0.8, ease: 'power2.out' });
  }, [currentId]);

  // Track which piece is mostly on screen.
  useEffect(() => {
    window.scrollTo(0, 0);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrentId(e.target.dataset.id === 'top' ? null : e.target.dataset.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px' } // the piece crossing the middle of the screen wins
    );
    Object.values(pieceRefs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Intro: title letters rise in, compiler fades in.
  useEffect(() => {
    const tl = gsap.timeline({ delay: 1.2 });
    tl.to(titleRef.current, { y: 0, stagger: 0.07, duration: 1.4, ease: 'power4.out' })
      .to(compilerRef.current, { opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.3);
    return () => tl.kill();
  }, []);

  const scrollToPiece = (id) => {
    const el = pieceRefs.current[id];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div ref={boardRef} className={helpOpen ? 'Gallery helpOpen' : 'Gallery'}>
      <GalleryCompiler compilerRef={compilerRef} artworks={artworks} currentId={currentId} scrollToPiece={scrollToPiece} onHelpChange={setHelpOpen} />

      <header className='GalleryHero' data-id='top' ref={(el) => (pieceRefs.current.top = el)}>
        <h1 className='GalleryTitle' aria-label='Gallery'>
          {'GALLERY'.split('').map((c, i) => (
            <span key={i} className='GalleryTitleClip'>
              <span ref={(el) => (titleRef.current[i] = el)}>{c}</span>
            </span>
          ))}
        </h1>
        <p className='GalleryIntro'>Drawings and digital paintings, made between the code. Scroll, or type a piece's name in the box.</p>
        <span className='GalleryCount'>{pad(artworks.length)} pieces</span>
      </header>

      <nav className='GalleryIndex' aria-label='Pieces'>
        {artworks.map((a, i) => (
          <button key={a.id} className={currentId === a.id ? 'on' : ''} onClick={() => scrollToPiece(a.id)}>
            <span className='num'>{pad(i + 1)}</span>
            <span className='name'>{a.title}</span>
          </button>
        ))}
      </nav>

      {artworks.map((a, i) => (
        <section key={a.id} className='GalleryPiece' data-id={a.id} ref={(el) => (pieceRefs.current[a.id] = el)}>
          <motion.img
            src={a.src}
            width={a.w}
            height={a.h}
            alt={`${a.title}: ${a.note}`}
            loading={i < 2 ? 'eager' : 'lazy'}
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            draggable='false'
          />
          <div className='GalleryCaption'>
            <span className='num'>{pad(i + 1)} / {pad(artworks.length)}</span>
            <span className='name'>{a.title}</span>
            <span className='meta'>{a.medium} · {a.note}</span>
          </div>
        </section>
      ))}

      <footer className='GalleryEnd'>
        <span>That's all for now.</span>
        <button onClick={() => scrollToPiece('top')}>Back to the top</button>
      </footer>
    </div>
  );
}

export default Transition(Gallery);
