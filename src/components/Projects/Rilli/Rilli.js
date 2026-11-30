
import YouTubeEmbed from '../YouTubeEmbed';
import React, { useRef, useEffect } from 'react';
function Rilli({PillarsRef, overlayRef, heroRef, videoRef, titleRef, spanRefs, projectCont}) {
    const splitText = (text) => {
        return text.split('').map((char, index) => (
          <span style={{color: 'var(--primary-color)', fontFamily:'Canopee'}} ref={(el) => spanRefs.current[index] = el} key={index} className="char">{char}</span>
        ));
      };


      // LINE ANIMATION
            // LINE ANIMATION
            // LINE ANIMATION
            const lineRef = useRef(null);
            useEffect(() => {
              const handleScroll = () => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            
                const scrollPercent = scrollTop / docHeight;
                const maxHeight = 70; // in vh
                const heightInVh = Math.min(scrollPercent * maxHeight, maxHeight); // clamp to 70
            
                if (lineRef.current) {
                  lineRef.current.style.height = `${heightInVh}vh`;
                }
              };
            
              window.addEventListener('scroll', handleScroll);
              return () => window.removeEventListener('scroll', handleScroll);
            }, []);




  return (
    <div>
      <div ref={heroRef} className='Rilli' style={{background: 'var(--secondary-color)'}}> 
        <div ref={overlayRef} className='overlay' style={{background: 'var(--primary-color)'}}> </div>
        <header>
            <span style={{marginTop: '10vw'}} ref={titleRef} className='Title' >{splitText('RILLI')}</span>
        </header>

          
      </div>
          <div ref={el => PillarsRef.current[0] = el} className='Pillar1'></div>

          <div ref={el => PillarsRef.current[1] = el} className='Pillar2'>
            <span className='TagName'>@Sherzybath</span>
            <div ref={lineRef} className='line'></div>
          </div>
        <div ref={projectCont} className='ProjectCont'>
            <div className='ProjectDeet'>
              <div className='ProjectDeetTop'>
                <p>A university timetable system. Administrators build the schedule; students and teachers open it and pin their own notes to it.</p>
              </div>
              <div className='ProjectDeetBottom'>
                  <div>
                    <span className='Head'>Role</span>
                    <span className='Text'>Web Developer</span>
                  </div>
                  <div>
                    <span className='Head'>Tasks</span>
                    <span className='Text'>UI/UX design, custom GSAP animations, core features, responsive layout, testing and deployment.</span>
                  </div>
                  <div>
                    <span className='Head'>Stack</span>
                    <span className='Text'>HTML, CSS, JavaScript, GSAP</span>
                  </div>
              </div>
            </div>
            <div className='VIDEO'>
              <YouTubeEmbed videoId="whsnWzTCneE" />
                {/* <video ref={videoRef} 

                    autoPlay
                    muted
                    playsInline
                    loop
                    >
                    <source src={Intro} type="video/mp4" class="" />
                </video> */}
            </div>
            <div>
              <p className='Lead'>Rilli was built together with the university's administrators, who needed a timetable that students and faculty could find their way around without help.</p>
              <p>That meant a clean interface, quick interactions and nothing to learn. I wrote custom GSAP animations so moving through the week feels smooth, and made every screen responsive, so the same timetable holds up on a phone and on a desktop.</p>
            </div>
            <div className='VIDEO'>
              <YouTubeEmbed videoId="Aq-mfDkpXQk" />
                {/* <video ref={videoRef} 

                    autoPlay
                    muted
                    playsInline
                    loop
                    >
                    <source src={Function} type="video/mp4" class="" />
                </video> */}
            </div>
            <p>Rilli is where I really started with HTML, CSS and JavaScript. Design and layout already came naturally; making things actually work was the new part. It pulled me into GSAP, sharpened my responsive layouts and had me building features from scratch to make the system easier to use. Much of how I approach front-end work today started here.</p>

            
            
        </div>
          {/* <div className='Finale'>
            <span>Website Link</span>
            <button>http://Rilli.vercel.com</button>
          </div>      */}
    </div>
    
  )
}

export default Rilli