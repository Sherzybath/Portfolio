
import YouTubeEmbed from '../YouTubeEmbed'
import React, { useRef, useEffect } from 'react';
function SkillWeave({PillarsRef, overlayRef, heroRef, videoRef, titleRef, spanRefs, projectCont}) {
    const splitText = (text) => {
        return text.split('').map((char, index) => (
          <span style={{color: 'var(--primary-color)', fontFamily: 'Canopee',fontSize: '20vw'}} ref={(el) => spanRefs.current[index] = el} key={index} className="char">{char}</span>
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
            <span style={{marginTop: '10vw'}} ref={titleRef} className='Title' >{splitText('SKILLWEAVE')}</span>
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
                    <p>A freelance marketplace that connects clients with creative professionals, built to stay simple as it grows.</p>
                  </div>
                  <div className='ProjectDeetBottom'>
                      <div>
                        <span className='Head'>Role</span>
                        <span className='Text'>Full-Stack Developer</span>
                      </div>
                      <div>
                        <span className='Head'>Tasks</span>
                        <span className='Text'>React front end, TailwindCSS styling, PostgreSQL database, Python AI chatbot, user authentication, messaging, dashboards.</span>
                      </div>
                      <div>
                        <span className='Head'>Stack</span>
                        <span className='Text'>React, TailwindCSS, PostgreSQL, Python</span>
                      </div>
                  </div>
                </div>
                <div className='VIDEO'>
                    <YouTubeEmbed videoId="Vg4WWyK3m-o" />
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
                  <p className='Lead'>SkillWeave puts clients and freelancers in one place: build a profile, list a service, start a conversation.</p>
                  <p>The interface had to stay minimal while carrying profiles, service listings and messaging between users. React and TailwindCSS kept the front end light and responsive, PostgreSQL held the data, and a Python AI chatbot guides users and answers their questions. It was my first time pulling that many technologies into one product.</p>
                </div>
                <div className='VIDEO'>
                  <YouTubeEmbed videoId="ncwDZNP-Xnc" />
                    {/* <video ref={videoRef} 
    
                        autoPlay
                        muted
                        playsInline
                        loop
                        >
                        <source src={Portfolios} type="video/mp4" class="" />
                    </video> */}
                </div>
                <p>SkillWeave was my first serious full-stack build. Wiring a React front end to a PostgreSQL database showed me how a complete web app fits together, and the chatbot brought a second language and a new kind of complexity. Designing the experience, building profiles and listings, and moving data between client and server is where full-stack systems finally clicked for me.</p>
                <div className='VIDEO'>
                  <YouTubeEmbed videoId="kWO2BQfuBg0" />
                    {/* <video ref={videoRef} 
    
                        autoPlay
                        muted
                        playsInline
                        loop
                        >
                        <source src={Fork} type="video/mp4" class="" />
                    </video> */}
                </div>
                
                
            </div>

    </div>
    
 
  )
}

export default SkillWeave