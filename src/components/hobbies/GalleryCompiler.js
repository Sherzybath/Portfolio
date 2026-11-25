import React, { useEffect, useRef, useState } from 'react';
import Sherzy from '../../Assets/Images/SherzyChibi.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import CommandInputBox from '../Projects/CommandInputBox';
import { helpProject, unhandleHelpCommand, undoLoad, onLoadAnimation } from '../../Commands';

// The command box on /hobbies. Same look and behaviour as the projects one:
// /<piece> jumps to it, /aboutme and /projects leave the page. While the layout picker is on,
// /scroll /wall /index /strip /masonry /viewer switch layouts and /help lists those instead of pieces.
const GalleryCompiler = ({ compilerRef, artworks, currentId, scrollToPiece, onHelpChange, layouts = [], layout, setLayout }) => {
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
  artworks.forEach((a) => { commands['/' + a.id] = () => jump(a.id); });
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
          : artworks.map((a) => (
            <button key={a.id} onClick={commands['/' + a.id]} className='listItem'>
              <FontAwesomeIcon icon={currentId === a.id ? faPlus : faMinus} className='IconFA' />
              <span className={currentId === a.id ? 'active' : ''}>/{a.title}</span>
            </button>
          ))}
      </div>
    </div>
  );
};

export default GalleryCompiler;
