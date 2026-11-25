import React, { useEffect, useRef, useState } from 'react';
import Sherzy from '../../Assets/Images/SherzyChibi.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import CommandInputBox from '../Projects/CommandInputBox';
import { helpProject, unhandleHelpCommand, undoLoad, onLoadAnimation } from '../../Commands';

// The command box on /hobbies. Same look and behaviour as the projects one:
// /help lists the pieces, /<piece> scrolls to it, /aboutme and /projects leave the page.
const GalleryCompiler = ({ compilerRef, artworks, currentId, scrollToPiece, onHelpChange }) => {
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
    '/help': () => (isHelp
      ? unhandleHelpCommand(compilerRef, listRef, setHelp)
      : helpProject(compilerRef, listRef, setHelp)),
    '/aboutme': () => navigate('/'),
    '/projects': () => navigate('/project'),
    '/top': () => jump('top'),
  };
  artworks.forEach((a) => { commands['/' + a.id] = () => jump(a.id); });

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
        {artworks.map((a) => (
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
