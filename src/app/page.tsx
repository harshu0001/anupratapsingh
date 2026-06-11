"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Award,
  Compass,
  Palette,
  Layers,
  FileSpreadsheet,
  Database,
  Users,
  Briefcase
} from "lucide-react";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type RoomType = "about" | "skills" | "contact" | "experience" | null;

export default function Home() {
  const [activeRoom, setActiveRoom] = useState<RoomType>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Scroll Z translation tracker
  const scrollZRef = useRef(0);
  const isEnteringRef = useRef(false);

  // DOM Refs
  const viewportRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Facade & Corridor Refs
  const facadeRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const starfieldRef = useRef<HTMLDivElement>(null);

  // 1. Simulation of Preloader Progress
  useEffect(() => {
    // Lock scroll during loading
    document.body.style.overflow = "hidden";

    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsLoading(false);
            // Unlock scroll once loaded
            document.body.style.overflow = "auto";
          }, 1200); // Wait for sliding gate transition
          return 100;
        }
        return prev + Math.floor(Math.random() * 8) + 4;
      });
    }, 60);

    return () => {
      clearInterval(interval);
      document.body.style.overflow = "auto";
    };
  }, []);

  // 2. Core GSAP Scroll-Based Animation Setup
  useEffect(() => {
    if (isLoading) return;

    // Set initial 3D transforms
    gsap.set(worldRef.current, { z: -800 });
    gsap.set(leftDoorRef.current, { rotateY: 0 });
    gsap.set(rightDoorRef.current, { rotateY: 0 });

    // Timeline for the 3D scroll progression
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: scrollContainerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        invalidateOnRefresh: true,
        onUpdate: () => {
          if (!isEnteringRef.current && worldRef.current) {
            scrollZRef.current = gsap.getProperty(worldRef.current, "z") as number;
          }
        }
      }
    });

    // Phase A: Approach the house & open double doors (0% to 15% scroll)
    tl.to(worldRef.current, {
      z: 850, // Move past the facade doorway
      ease: "power1.inOut"
    }, 0);

    tl.to(leftDoorRef.current, {
      rotateY: -110,
      ease: "power1.inOut"
    }, 0);

    tl.to(rightDoorRef.current, {
      rotateY: 110,
      ease: "power1.inOut"
    }, 0);

    // Fade out stars as we enter the house
    tl.to(starfieldRef.current, {
      opacity: 0,
      ease: "power2.inOut"
    }, 0);

    // Phase B: Walk down the 3D corridor (15% to 100% scroll progress)
    tl.to(worldRef.current, {
      z: 5500, // Pulls the tunnel all the way through
      ease: "none"
    }, 0.15);

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [isLoading]);

  // 3. Interactive Camera Swoop & Room Entry
  const enterRoom = (room: RoomType, doorZ: number, wall: "left" | "right") => {
    if (isEnteringRef.current) return;
    isEnteringRef.current = true;

    // Lock scroll bar
    document.body.style.overflow = "hidden";

    // Read current Z translation
    const currentScrollZ = scrollZRef.current;

    // target transforms
    let targetX = 0;
    let targetY = 0;
    const targetZ = -doorZ - currentScrollZ; // Lock Z translation offset in view

    if (wall === "left") {
      targetX = 400; // Pan camera right to center left door
      targetY = -90; // Rotate camera left to face wall
    } else if (wall === "right") {
      targetX = -400; // Pan camera left to center right door
      targetY = 90;  // Rotate camera right to face wall
    }

    // GSAP camera swoop timeline
    const swooptl = gsap.timeline({
      onComplete: () => {
        setActiveRoom(room);
        isEnteringRef.current = false;
      }
    });

    // Camera movement
    swooptl.to(sceneRef.current, {
      x: targetX,
      z: targetZ,
      rotateY: targetY,
      duration: 1.2,
      ease: "power2.inOut"
    }, 0);
  };

  // 4. Zoom out & Exit Room mechanic
  const exitRoom = () => {
    if (isEnteringRef.current) return;
    isEnteringRef.current = true;

    // Fade out overlay
    setActiveRoom(null);

    // Reverse camera swoop
    const exittl = gsap.timeline({
      onComplete: () => {
        // Unlock scroll bar
        document.body.style.overflow = "auto";
        isEnteringRef.current = false;
      }
    });

    // Reset camera position
    exittl.to(sceneRef.current, {
      x: 0,
      z: 0,
      rotateY: 0,
      duration: 1.2,
      ease: "power2.inOut"
    }, 0);
  };

  // 5. Shortcut navigation click handler
  const handleShortcutClick = (target: "about" | "skills" | "contact" | "experience") => {
    if (isLoading || isEnteringRef.current) return;

    if (activeRoom) {
      setActiveRoom(null);
      
      gsap.to(sceneRef.current, {
        x: 0,
        z: 0,
        rotateY: 0,
        duration: 0.5,
        onComplete: () => {
          document.body.style.overflow = "auto";
          triggerShortcutScroll(target);
        }
      });
    } else {
      triggerShortcutScroll(target);
    }
  };

  const triggerShortcutScroll = (target: "about" | "skills" | "contact" | "experience") => {
    let scrollPercent = 0;
    let doorZ = 0;
    let wall: "left" | "right" = "left";

    // Z placements in the corridor
    // About: Z = -1200
    // Skills: Z = -2400
    // Experience: Z = -3600
    // Contact: Z = -4800

    if (target === "about") {
      scrollPercent = 0.21; 
      doorZ = -1200;
      wall = "left";
    } else if (target === "skills") {
      scrollPercent = 0.43;
      doorZ = -2400;
      wall = "right";
    } else if (target === "experience") {
      scrollPercent = 0.65;
      doorZ = -3600;
      wall = "left";
    } else {
      scrollPercent = 0.87;
      doorZ = -4800;
      wall = "right";
    }

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    
    // Smooth scroll offset transition
    const scrollObj = { y: window.scrollY };
    gsap.to(scrollObj, {
      y: scrollPercent * maxScroll,
      duration: 1.5,
      ease: "power2.inOut",
      onUpdate: () => {
        window.scrollTo(0, scrollObj.y);
      },
      onComplete: () => {
        enterRoom(target, doorZ, wall);
      }
    });
  };

  return (
    <>
      {/* Split Gate Preloader */}
      <div id="preloader" className={!isLoading ? "fade-out" : ""}>
        <div className="starfield-bg"></div>
        <svg className="preloader-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="none">
          {/* Left panel slide */}
          <path
            className="left-slide"
            d="M 0,0 L 600,0 L 605,120 L 585,240 L 620,360 L 575,480 L 615,600 L 595,720 L 600,800 L 0,800 Z"
            fill="#09090b"
          />
          {/* Right panel slide */}
          <path
            className="right-slide"
            d="M 1200,0 L 600,0 L 605,120 L 585,240 L 620,360 L 575,480 L 615,600 L 595,720 L 600,800 L 1200,800 Z"
            fill="#09090b"
          />
          {/* Center splitting line */}
          <path
            className="line-slide"
            d="M 600,0 L 605,120 L 585,240 L 620,360 L 575,480 L 615,600 L 595,720 L 600,800"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
        </svg>

        <div className="preloader-content">
          <h1 className="preloader-title">ANU PRATAP SINGH</h1>
          <p className="preloader-subtitle">Loading Portfolio Blueprint...</p>
          <div className="progress-bar-container">
            <div className="progress-bar" style={{ width: `${loadingProgress}%` }}></div>
          </div>
          <div className="progress-text">{loadingProgress}%</div>
        </div>
      </div>

      {/* Floating Header UI */}
      <header className="main-header">
        <div className="logo" onClick={exitRoom}>APS.</div>
        <nav className="shortcut-nav">
          <button className="nav-shortcut" onClick={() => handleShortcutClick("about")}>
            About
          </button>
          <button className="nav-shortcut" onClick={() => handleShortcutClick("skills")}>
            Skills
          </button>
          <button className="nav-shortcut" onClick={() => handleShortcutClick("experience")}>
            Experience
          </button>
          <button className="nav-shortcut" onClick={() => handleShortcutClick("contact")}>
            Contact
          </button>
        </nav>
      </header>

      {/* Mouse Scroll Indicator */}
      <div className="scroll-indicator" style={{ opacity: activeRoom ? 0 : 1 }}>
        <span className="indicator-text">SCROLL TO ENTER</span>
        <div className="mouse">
          <div className="wheel"></div>
        </div>
      </div>

      {/* The 3D Scene Viewport */}
      <div id="viewport" ref={viewportRef}>
        <div className="starfield-bg" ref={starfieldRef}></div>
        
        <div id="scene" ref={sceneRef}>
          <div className="world-3d" ref={worldRef}>
            
            {/* 1. HOUSE FACADE (SVG architectural wire drawing + Wall mask) */}
            <div className="house-facade" ref={facadeRef}>
              
              {/* Solid black walls forming a mask with a 240x360 hole in the center for the door */}
              <div className="facade-wall wall-top"></div>
              <div className="facade-wall wall-bottom"></div>
              <div className="facade-wall wall-left"></div>
              <div className="facade-wall wall-right"></div>
              
              {/* The house sketch SVG overlay */}
              <div className="house-svg-wrapper">
                <svg viewBox="0 0 800 800" width="100%" height="100%">
                   <defs>
                     <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                       <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
                       <feMerge>
                         <feMergeNode in="coloredBlur"/>
                         <feMergeNode in="SourceGraphic"/>
                       </feMerge>
                     </filter>
                     <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                       <feGaussianBlur stdDeviation="15" result="coloredBlur"/>
                       <feMerge>
                         <feMergeNode in="coloredBlur"/>
                         <feMergeNode in="SourceGraphic"/>
                       </feMerge>
                     </filter>
                     <filter id="glowYellow" x="-50%" y="-50%" width="200%" height="200%">
                       <feGaussianBlur stdDeviation="6" result="blur"/>
                       <feMerge>
                         <feMergeNode in="blur"/>
                         <feMergeNode in="SourceGraphic"/>
                       </feMerge>
                     </filter>
                     <filter id="softGlowYellow" x="-50%" y="-50%" width="200%" height="200%">
                       <feGaussianBlur stdDeviation="15" result="blur"/>
                       <feMerge>
                         <feMergeNode in="blur"/>
                         <feMergeNode in="SourceGraphic"/>
                       </feMerge>
                     </filter>
                     
                     <pattern id="bricks" width="40" height="20" patternUnits="userSpaceOnUse">
                       <path d="M 0 10 L 40 10 M 0 20 L 40 20 M 20 0 L 20 10 M 0 10 L 0 20 M 40 10 L 40 20" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />
                     </pattern>
                     <pattern id="roofLines" width="20" height="20" patternUnits="userSpaceOnUse">
                       <line x1="0" y1="20" x2="20" y2="20" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                     </pattern>
                   </defs>

                   {/* BACKGROUND ELEMENTS */}
                   {/* Crescent Moon (with opaque dark side to block stars) */}
                   <g className="moon-group">
                     <circle cx="115" cy="95" r="30" fill="#000" />
                     <path d="M 100 70 A 30 30 0 1 0 130 120 A 40 40 0 1 1 100 70 Z" fill="#fef08a" filter="url(#glowYellow)" className="moon" />
                   </g>
                   
                   {/* Clouds */}
                   <g className="clouds" fill="#000" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                     <path className="cloud-1" d="M 40 120 Q 60 90 90 110 Q 120 90 140 120 Q 170 110 170 140 L 20 140 Q 10 110 40 120 Z" />
                     <path className="cloud-2" d="M 680 130 Q 700 110 720 120 Q 740 100 760 130 Q 790 120 780 150 L 660 150 Q 650 130 680 130 Z" />
                     <path className="cloud-3" d="M -20 250 Q 0 230 20 240 Q 40 220 60 250 Q 90 240 80 270 L -40 270 Q -50 250 -20 250 Z" />
                   </g>

                   {/* Street Background/Horizon */}
                   <line x1="-200" y1="620" x2="1000" y2="620" stroke="white" strokeWidth="4" />
                   <line x1="-200" y1="640" x2="1000" y2="640" stroke="white" strokeWidth="2" strokeDasharray="20, 20" />
                   <line x1="-200" y1="680" x2="1000" y2="680" stroke="white" strokeWidth="6" />

                   {/* Street Light (Moved right to be clear of house) */}
                   <g className="street-light">
                     <line x1="770" y1="620" x2="770" y2="200" stroke="white" strokeWidth="6" />
                     <line x1="760" y1="620" x2="780" y2="620" stroke="white" strokeWidth="8" />
                     <path d="M 770 200 Q 720 200 720 230" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" />
                     <circle cx="720" cy="235" r="10" fill="#fef08a" filter="url(#glowYellow)" className="lamp-glow" />
                     <polygon points="710,240 730,240 850,620 550,620" fill="rgba(254, 240, 138, 0.15)" />
                   </g>

                   {/* Chimney (Drawn before roof so base is hidden) */}
                   <rect x="580" y="80" width="40" height="150" fill="#000" stroke="white" strokeWidth="6" />
                   <line x1="570" y1="80" x2="630" y2="80" stroke="white" strokeWidth="8" strokeLinecap="round" />
                   <g className="smoke" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                     <path className="smoke-1" d="M 600 60 Q 590 40 610 20" />
                     <path className="smoke-2" d="M 610 40 Q 620 20 600 0" />
                   </g>

                   {/* FOREGROUND: Main House Box */}
                   <polygon points="100,220 400,50 700,220" fill="#000" stroke="white" strokeWidth="6" strokeLinejoin="round" />
                   <polygon points="100,220 400,50 700,220" fill="url(#roofLines)" />
                   
                   {/* Doorway frame */}
                   <rect x="270" y="210" width="260" height="370" fill="none" stroke="white" strokeWidth="4" />
                   
                   <path d="M 150 220 L 280 220 L 280 580 L 150 580 Z" fill="#000" stroke="none" />
                   <path d="M 520 220 L 650 220 L 650 580 L 520 580 Z" fill="#000" stroke="none" />
                   
                   <path d="M 150 220 L 280 220 L 280 580 L 150 580 Z" fill="url(#bricks)" stroke="none" />
                   <path d="M 520 220 L 650 220 L 650 580 L 520 580 Z" fill="url(#bricks)" stroke="none" />
                   
                   <rect x="150" y="220" width="500" height="360" fill="none" stroke="white" strokeWidth="6" />
                   
                   {/* Stairs */}
                   <rect x="250" y="580" width="300" height="20" fill="#000" stroke="white" strokeWidth="4" />
                   <rect x="200" y="600" width="400" height="20" fill="#000" stroke="white" strokeWidth="4" />
                   
                   {/* Windows */}
                   <rect x="180" y="300" width="70" height="100" fill="rgba(254, 240, 138, 0.4)" filter="url(#softGlowYellow)" className="window-glow" />
                   <rect x="180" y="300" width="70" height="100" fill="none" stroke="white" strokeWidth="4" />
                   <line x1="215" y1="300" x2="215" y2="400" stroke="white" strokeWidth="2" />
                   <line x1="180" y1="350" x2="250" y2="350" stroke="white" strokeWidth="2" />
                   <polygon points="180,400 250,400 300,580 130,580" fill="rgba(254, 240, 138, 0.15)" />

                   <rect x="550" y="300" width="70" height="100" fill="rgba(254, 240, 138, 0.4)" filter="url(#softGlowYellow)" className="window-glow" />
                   <rect x="550" y="300" width="70" height="100" fill="none" stroke="white" strokeWidth="4" />
                   <line x1="585" y1="300" x2="585" y2="400" stroke="white" strokeWidth="2" />
                   <line x1="550" y1="350" x2="620" y2="350" stroke="white" strokeWidth="2" />
                   <polygon points="550,400 620,400 670,580 500,580" fill="rgba(254, 240, 138, 0.15)" />
                   
                   {/* Glowing Sign */}
                   <line x1="320" y1="120" x2="320" y2="160" stroke="white" strokeWidth="2" />
                   <line x1="480" y1="120" x2="480" y2="160" stroke="white" strokeWidth="2" />
                   <rect x="230" y="160" width="340" height="40" rx="8" fill="#000" stroke="#fef08a" strokeWidth="4" filter="url(#glowYellow)" />
                   <rect x="230" y="160" width="340" height="40" rx="8" fill="none" stroke="#fff" strokeWidth="1" />
                   <text x="400" y="186" fill="#fef08a" fontSize="18" fontFamily="monospace" fontWeight="bold" textAnchor="middle" letterSpacing="4">ANU PRATAP SINGH</text>
                </svg>
              </div>

              {/* 3D Double Doors blocking the hole */}
              <div className="doors-container">
                {/* Left Door Panel */}
                <div className="house-door-panel left" ref={leftDoorRef}>
                  <div className="house-door-grid"></div>
                  <div className="house-door-knob"></div>
                </div>
                {/* Right Door Panel */}
                <div className="house-door-panel right" ref={rightDoorRef}>
                  <div className="house-door-grid"></div>
                  <div className="house-door-knob"></div>
                </div>
              </div>
            </div>

            {/* 2. 3D CORRIDOR / HALLWAY */}
            <div className="corridor">
              
              {/* LEFT WALL */}
              <div className="corridor-wall left-wall">
                <div className="room-gate" style={{ left: "1200px" }} onClick={() => enterRoom("about", -1200, "left")}>
                  <div className="gate-door-inner"><div className="gate-title">ABOUT</div></div>
                </div>
                
                <div className="room-gate" style={{ left: "3600px" }} onClick={() => enterRoom("experience", -3600, "left")}>
                  <div className="gate-door-inner"><div className="gate-title">EXPERIENCE</div></div>
                </div>
              </div>

              {/* RIGHT WALL */}
              <div className="corridor-wall right-wall">
                <div className="room-gate" style={{ right: "2400px" }} onClick={() => enterRoom("skills", -2400, "right")}>
                  <div className="gate-door-inner"><div className="gate-title">SKILLS</div></div>
                </div>

                <div className="room-gate" style={{ right: "4800px" }} onClick={() => enterRoom("contact", -4800, "right")}>
                  <div className="gate-door-inner"><div className="gate-title">CONTACT</div></div>
                </div>
              </div>

              {/* FLOOR & CEILING */}
              <div className="corridor-wall floor"></div>
              <div className="corridor-wall ceiling"></div>

              {/* END OF CORRIDOR */}
              <div className="corridor-wall end-wall">
                <div style={{ border: "4px dashed white", width: "300px", height: "300px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                   <span style={{ fontFamily: "monospace", color: "white", fontSize: "20px" }}>THE END</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Scroll Trigger Dummy Height Container */}
      <div id="scroll-container" ref={scrollContainerRef}>
        <div className="scroll-spacer"></div>
      </div>


      {/* ==================== ROOM PAGES OVERLAYS ==================== */}

      {/* ABOUT ROOM */}
      <div id="about-room" className={`room-overlay ${activeRoom === "about" ? "active" : ""}`}>
        <button className="exit-room-btn" onClick={exitRoom} aria-label="Exit Room">
          <ArrowLeft /> <span>EXIT ROOM</span>
        </button>
        <div className="room-container">
          <div className="room-blueprint-bg"></div>
          <div className="room-content-wrapper grid-split">
            {/* Column 1 */}
            <div className="room-column left-col">
              <div className="profile-frame">
                <div className="profile-image-placeholder">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <circle cx="50" cy="35" r="15" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M25 80 C 25 60, 75 60, 75 80" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M35 35 Q 45 42, 50 35 Q 55 42, 65 35" fill="none" stroke="currentColor" strokeWidth="1" />
                    <path d="M48 20 L 52 20 M 45 23 L 55 23" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="50" y1="50" x2="50" y2="58" stroke="currentColor" strokeWidth="1.5" />
                    <circle cx="45" cy="33" r="1.5" fill="currentColor" />
                    <circle cx="55" cy="33" r="1.5" fill="currentColor" />
                    <path d="M46 42 Q 50 45, 54 42" fill="none" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </div>
                <div className="frame-label">ANU PRATAP SINGH // DESIGNER</div>
              </div>
              <div className="profile-meta">
                <h3>Biographical Summary</h3>
                <p className="profile-bio">
                  I am a designer and graphics leader based in Delhi, India. Drawing upon a background in commerce combined with a passion for precise visual composition, I design graphics and brand identities that blend structured layouts with creative aesthetics.
                </p>
              </div>
            </div>

            {/* Column 2 */}
            <div className="room-column right-col">
              <div className="room-header-block">
                <span className="room-section-tag">PORTFOLIO // SECTION 01</span>
                <h2 className="room-title">ABOUT ME</h2>
              </div>

              <div className="info-block">
                <h3 className="info-title"><GraduationCap /> EDUCATION</h3>
                <div className="education-item">
                  <span className="edu-date">2023 – 2026</span>
                  <h4 className="edu-degree">Bachelor of Commerce (Honors)</h4>
                  <p className="edu-school">Dr. Bhim Rao Ambedkar College, University of Delhi</p>
                  <p className="edu-grade">Academic Performance: <strong>CGPA 8.00</strong></p>
                </div>
              </div>

              <div className="info-block">
                <h3 className="info-title"><Award /> KEY ACHIEVEMENTS</h3>
                <ul className="achievements-list">
                  <li>
                    <div className="ach-head">5th World Environment Summit</div>
                    <div className="ach-desc">Managed and coordinated crucial backend support, logistics, and data processes for the international summit.</div>
                  </li>
                  <li>
                    <div className="ach-head">Graphics Society Leadership</div>
                    <div className="ach-desc">Spearheaded full branding design for multiple large-scale college events, increasing engagement by over 40%.</div>
                  </li>
                </ul>
              </div>

              <div className="info-block">
                <h3 className="info-title"><Compass /> DESIGN PHILOSOPHY</h3>
                <p className="philosophy-text">
                  &ldquo;Great design is like clean architecture: it requires a solid structural foundation before any decorative elements can shine. Form follows function, but form is what builds the soul.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SKILLS ROOM */}
      <div id="skills-room" className={`room-overlay ${activeRoom === "skills" ? "active" : ""}`}>
        <button className="exit-room-btn" onClick={exitRoom} aria-label="Exit Room">
          <ArrowLeft /> <span>EXIT ROOM</span>
        </button>
        <div className="room-container">
          <div className="room-blueprint-bg"></div>
          <div className="room-content-wrapper">
            <div className="room-header-block centered">
              <span className="room-section-tag">PORTFOLIO // SECTION 02</span>
              <h2 className="room-title">SKILL WORKSHOP</h2>
              <p className="room-subtitle">A compilation of technical tools, creative workflows, and management capabilities.</p>
            </div>

            <div className="skills-grid">
              <div className="skill-card">
                <div className="skill-icon"><Palette /></div>
                <h3 className="skill-name">Graphics Designing</h3>
                <p className="skill-desc">Expert in visual identity design, vector drawings, layouts, typography, and brand assets for social media and prints.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "92%" }}></div></div>
                <span className="skill-percentage">92%</span>
              </div>

              <div className="skill-card">
                <div className="skill-icon"><Layers /></div>
                <h3 className="skill-name">Multimedia</h3>
                <p className="skill-desc">Creating promotional videos, dynamic visual assets, and animations for events, marketing, and interactive digital interfaces.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "85%" }}></div></div>
                <span className="skill-percentage">85%</span>
              </div>

              <div className="skill-card">
                <div className="skill-icon"><FileSpreadsheet /></div>
                <h3 className="skill-name">MS Office Suite</h3>
                <p className="skill-desc">Advanced data analysis using Excel, data processing, formatting, pivots, and formatting clean executive spreadsheets.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "90%" }}></div></div>
                <span className="skill-percentage">90%</span>
              </div>

              <div className="skill-card">
                <div className="skill-icon"><Database /></div>
                <h3 className="skill-name">Tally</h3>
                <p className="skill-desc">Applying structured ledger records, accounts management, and bookkeeping principles to maintain fiscal transparency.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "78%" }}></div></div>
                <span className="skill-percentage">78%</span>
              </div>

              <div className="skill-card">
                <div className="skill-icon"><Users /></div>
                <h3 className="skill-name">Leadership</h3>
                <p className="skill-desc">Directing graphics teams, delegating design deliverables, managing project lifecycles, and ensuring high brand alignment.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "88%" }}></div></div>
                <span className="skill-percentage">88%</span>
              </div>

              <div className="skill-card">
                <div className="skill-icon"><Briefcase /></div>
                <h3 className="skill-name">HR & Operations</h3>
                <p className="skill-desc">Experienced in screening candidates, onboarding processes, resolving operations inquiries, and internal communication.</p>
                <div className="skill-level-bar"><div className="skill-level" style={{ width: "80%" }}></div></div>
                <span className="skill-percentage">80%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EXPERIENCE ROOM */}
      <div id="experience-room" className={`room-overlay ${activeRoom === "experience" ? "active" : ""}`}>
        <button className="exit-room-btn" onClick={exitRoom} aria-label="Exit Room">
          <ArrowLeft /> <span>EXIT ROOM</span>
        </button>
        <div className="room-container">
          <div className="room-blueprint-bg"></div>
          <div className="room-content-wrapper">
            <div className="room-header-block centered">
              <span className="room-section-tag">PORTFOLIO // SECTION 03</span>
              <h2 className="room-title">EXPERIENCE GALLERY</h2>
              <p className="room-subtitle">Professional highlights and graphic leadership coordinates.</p>
            </div>

            <div className="timeline-container">
              <div className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-card">
                  <span className="timeline-date">FEB 2026 – PRESENT</span>
                  <h3 className="timeline-title">Accounts Management</h3>
                  <h4 className="timeline-company">Harvex Studio</h4>
                  <ul className="timeline-bullets">
                    <li>Spearheaded the founding and strategic development of Harvex Studio, guiding the company from initial conceptualization to full-scale operations.</li>
                    <li>Directs all financial operations and accounting processes, ensuring fiscal accuracy, effective budget management, and long-term business profitability.</li>
                  </ul>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-card">
                  <span className="timeline-date">APR 2025 – APR 2026</span>
                  <h3 className="timeline-title">Graphics Head</h3>
                  <h4 className="timeline-company">Vyavsaaye, The Commerce Society of BRAC</h4>
                  <ul className="timeline-bullets">
                    <li>Oversaw the design and execution of all visual content for events, social media, and publications, ensuring consistency with brand identity.</li>
                    <li>Coordinated a team of designers, delegated tasks, and ensured timely delivery of posters, digital assets, and promotional materials.</li>
                    <li>Managed multiple projects simultaneously, meeting tight deadlines and maintaining premium quality standards.</li>
                  </ul>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-card">
                  <span className="timeline-date">OCT 2025 – JAN 2026</span>
                  <h3 className="timeline-title">Graphics Head</h3>
                  <h4 className="timeline-company">TEDxBRAC</h4>
                  <ul className="timeline-bullets">
                    <li>Spearheaded the end-to-end design strategy for TEDxBRAC, conceptualizing and executing high-impact visual assets—including posters, digital promotions, and stage graphics.</li>
                    <li>Managed a creative team to deliver consistent branding across all platforms, ensuring professional aesthetic standards for large-scale audience engagement.</li>
                  </ul>
                </div>
              </div>

              <div className="timeline-item">
                <div className="timeline-marker"></div>
                <div className="timeline-card">
                  <span className="timeline-date">MAR 2025 – JUL 2025</span>
                  <h3 className="timeline-title">Data Entry Intern</h3>
                  <h4 className="timeline-company">Growthclues (Remote)</h4>
                  <ul className="timeline-bullets">
                    <li>Utilized Excel and database systems to organize, sort, filter, and maintain confidential information.</li>
                    <li>Performed data verification and cleaning tasks to ensure data integrity and consistency for reliable analysis.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONTACT ROOM */}
      <div id="contact-room" className={`room-overlay ${activeRoom === "contact" ? "active" : ""}`}>
        <button className="exit-room-btn" onClick={exitRoom} aria-label="Exit Room">
          <ArrowLeft /> <span>EXIT ROOM</span>
        </button>
        <div className="room-container">
          <div className="room-blueprint-bg"></div>
          <div className="room-content-wrapper">
            <div className="room-header-block centered">
              <span className="room-section-tag">PORTFOLIO // SECTION 04</span>
              <h2 className="room-title">COMMUNICATION ARRAY</h2>
              <p className="room-subtitle">Connect for professional inquiries, collaborations, and project discussions.</p>
            </div>

            <div className="contact-grid">
              <div className="contact-card">
                <div className="contact-icon"><Mail /></div>
                <h3 className="contact-label">EMAIL ADDRESS</h3>
                <a href="mailto:pratapanu3@gmail.com" className="contact-value">pratapanu3@gmail.com</a>
              </div>
              
              <div className="contact-card">
                <div className="contact-icon"><Phone /></div>
                <h3 className="contact-label">PHONE NUMBER</h3>
                <a href="tel:+918630918826" className="contact-value">+91 86309 18826</a>
              </div>
              
              <div className="contact-card">
                <div className="contact-icon"><MapPin /></div>
                <h3 className="contact-label">LOCATION</h3>
                <span className="contact-value" style={{ borderBottom: "none" }}>Delhi, India</span>
              </div>
              
              <div className="contact-card">
                <div className="contact-icon"><Briefcase /></div>
                <h3 className="contact-label">LINKEDIN</h3>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="contact-value">Anu Pratap Singh</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
