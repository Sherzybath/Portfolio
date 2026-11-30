import React, { useEffect, useRef, useState } from 'react';
import Sherzy from '../../Assets/Images/SherzyChibi.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import CommandInputBox from '../Projects/CommandInputBox';
import { helpProject, unhandleHelpCommand, undoLoad, onLoadAnimation } from '../../Commands';

import { SECTIONS } from './artworks';

// The command box on /gallery. Same look and behaviour as the projects one:
// /oc /portraits /fanart scroll to that section, /top back up, /aboutme and /projects leave the
// page. (Pieces have no commands of their own: there are too many.) While the layout picker is
// on, /scroll /wall /index /strip /masonry /viewer switch layouts and /help lists those.
const goToSection = (id) => {
  const el = document.getElementById(`section-${id}`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const GalleryCompiler = ({ compilerRef, scrollToPiece, onHelpChange, layouts = [], layout, setLayout }) => {
  const listRef = useRef(null);
  const navigate = useNavigate();
  const [isOpen, setOpen] = useState(false);
  const [isHelp, setHelp] = useState(false);
  // Lets the page hide its left index while the help list is open (they overlap).
  useEffect(() => { if (onHelpChange) onHelpChange(isHelp); }, [isHelp, onHelpChange]);

  const jump = (id) => {
    undoLoad(compilerRef, setOpen, setHelp, listRef);
    scrollToPiece(id);
  };

  const commands = {
    '/help': () => {
      if (isHelp) { unhandleHelpCommand(compilerRef, listRef, setHelp); return; }
      if (!isOpen) onLoadAnimation(compilerRef, setOpen); // widen first so the list sits inside the panel
      helpProject(compilerRef, listRef, setHelp);
    },
    '/aboutme': () => navigate('/'),
    '/projects': () => navigate('/project'),
    '/top': () => jump('top'),
  };
  SECTIONS.forEach((sec) => {
    commands['/' + sec.id] = () => { undoLoad(compilerRef, setOpen, setHelp, listRef); goToSection(sec.id); };
  });
  layouts.forEach((l) => {
    commands['/' + l.id] = () => { undoLoad(compilerRef, setOpen, setHelp, listRef); setLayout(l.id); };
  });

  return (
    <div className='compiler galleryCompiler' ref={compilerRef}>
      <div className='Nav'>
        <img
          className='logo'
          src={Sherzy}
          onClick={() => (isOpen ? undoLoad(compilerRef, setOpen, setHelp, listRef) : onLoadAnimation(compilerRef, setOpen))}
          alt="logo"
          draggable="false"
        />
        <CommandInputBox commands={commands} compilerRef={compilerRef} />
      </div>
      <div className='list' ref={listRef}>
        <button onClick={commands['/aboutme']} className='listItem'>
          <FontAwesomeIcon icon={faMinus} className='IconFA' />
          <span>/aboutME</span>
        </button>
        <button onClick={commands['/projects']} className='listItem'>
          <FontAwesomeIcon icon={faMinus} className='IconFA' />
          <span>/projects</span>
        </button>
        {layouts.length
          ? layouts.map((l) => (
            <button key={l.id} onClick={commands['/' + l.id]} className='listItem'>
              <FontAwesomeIcon icon={layout === l.id ? faPlus : faMinus} className='IconFA' />
              <span className={layout === l.id ? 'active' : ''}>/{l.id}</span>
            </button>
          ))
          : SECTIONS.map((sec) => (
            <button key={sec.id} onClick={commands['/' + sec.id]} className='listItem'>
              <FontAwesomeIcon icon={faMinus} className='IconFA' />
              <span>/{sec.id}</span>
            </button>
          ))}
      </div>
    </div>
  );
};

export default GalleryCompiler;
