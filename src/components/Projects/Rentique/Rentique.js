import React, { useRef, useEffect } from 'react';
import YouTubeEmbed from '../YouTubeEmbed'
function Rentique({PillarsRef, overlayRef, heroRef, videoRef, titleRef, spanRefs, projectCont}) {
    const splitText = (text) => {
        return text.split('').map((char, index) => (
          <span style={{color: 'var(--primary-color)', fontFamily:'Canopee',fontSize: '23vw'}} ref={(el) => spanRefs.current[index] = el} key={index} className="char">{char}</span>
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
            <span style={{marginTop: '10vw'}} ref={titleRef} className='Title' >{splitText('RENTIQUE')}</span>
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
                <p>A rental platform for traditional Indian wedding wear. Browse, pick and book the right outfit for every celebration.</p>
              </div>
              <div className='ProjectDeetBottom'>
                  <div>
                    <span className='Head'>Role</span>
                    <span className='Text'>Full-Stack Developer</span>
                  </div>
                  <div>
                    <span className='Head'>Tasks</span>
                    <span className='Text'>UI/UX design, GSAP animations, React front end, PostgreSQL back end, inventory and bookings, testing and deployment.</span>
                  </div>
                  <div>
                    <span className='Head'>Stack</span>
                    <span className='Text'>React, GSAP, PostgreSQL</span>
                  </div>
              </div>
            </div>
            <div className='VIDEO'>
              <YouTubeEmbed videoId="G4Ljb9DzPn0" />
                {/* <video ref={videoRef} 

                    autoPlay
                    muted
                    playsInline
                    loop
                    >
                    <source src={Homepage} type="video/mp4" class="" />
                </video> */}
            </div>
            <div>
              <p className='Lead'>Rentique makes renting an outfit for an Indian wedding simple, stylish and stress-free.</p>
              <p>It had to feel elegant but never fussy. I built the front end in React, with small GSAP animations that carry you from browsing to booking. Behind it, PostgreSQL keeps track of inventory, accounts and every booking, and the whole thing stays responsive on any screen.</p>
            </div>
            <div className='VIDEO'>
            <YouTubeEmbed videoId="PDxsa0LJjJc" />
            
                {/* <video ref={videoRef} 

                    autoPlay
                    muted
                    playsInline
                    loop
                    >
                    <source src={List} type="video/mp4" class="" />
                </video> */}
            </div>
            <p>Rentique is where full-stack really sank in, especially the link between PostgreSQL and React. I was at home on the front end; here I had to own the data too. I designed and queried the database, set up the endpoints and kept client and server in step. Handling users, inventory and rental requests as they came in taught me a lot about state, async code and backend logic, and it was a big step towards building apps that scale.</p>
            <div className='VIDEO'>
              <YouTubeEmbed videoId="rJA1ifnbG0g" />
                {/* <video ref={videoRef} 

                    autoPlay
                    muted
                    playsInline
                    loop
                    >
                    <source src={Display} type="video/mp4" class="" />
                </video> */}
            </div>
            
            
        </div>
          {/* <div className='Finale'>
            <span>Website Link</span>
            <button>http://Rilli.vercel.com</button>
          </div>      */}
    </div>
    
  )
}

export default Rentique