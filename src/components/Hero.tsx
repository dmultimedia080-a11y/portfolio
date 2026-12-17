import { useState, useRef, useEffect } from 'react';
import { ArrowDown, Mail, Sparkles, Camera, RotateCcw } from 'lucide-react';
import Soft3DBackground from './Soft3DBackground.tsx';
import HeroHeadline from './HeroHeadline.tsx';

export default function Hero() {
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);

  const defaultPhotoSrc = '/assets/aistudio/WhatsApp_Image_2026-12-17_at_1.15.14_AM_d08e63cb.jpeg';

  // Load custom photo if saved in localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('nabajit_custom_hero_photo_v3');
      if (saved) {
        setCustomPhoto(saved);
      }
    } catch {
      // storage unavailable
    }
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setCustomPhoto(result);
          try {
            localStorage.setItem('nabajit_custom_hero_photo_v3', result);
          } catch {
            // storage quota
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPhoto(null);
    try {
      localStorage.removeItem('nabajit_custom_hero_photo_v3');
    } catch {
      // storage unavailable
    }
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = imageContainerRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const activePhotoSrc = customPhoto || defaultPhotoSrc;

  return (
    <section
      id="home"
      className="relative min-h-[calc(100vh-52px)] min-h-[calc(100svh-52px)] lg:min-h-[calc(100vh-100px)] flex flex-col justify-center pt-5 pb-6 sm:pt-7 sm:pb-8 lg:pt-8 lg:pb-16 overflow-hidden bg-[#F5F3E9]"
    >
      {/* Subtle warm orange & cream ambient glow */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[450px] lg:w-[550px] h-[320px] sm:h-[450px] lg:h-[550px] bg-[#FFAA0A]/12 rounded-full blur-[110px] lg:blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[280px] sm:w-[400px] lg:w-[480px] h-[280px] sm:h-[400px] lg:h-[480px] bg-[#D97706]/10 rounded-full blur-[110px] lg:blur-[140px] pointer-events-none" />

      {/* Soft 3D Ambient Spatial Canvas */}
      <Soft3DBackground />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 flex flex-col justify-between flex-grow">
        
        {/* Responsive Hero Grid:
            - Mobile (< lg): Row 1 = Name/Title (Left) + Compact Photo (Right); Row 2 = Intro + Buttons (Full Width)
            - Desktop (lg+): Left Column (Cols 1-6) = Name/Title + Intro/Buttons; Right Column (Cols 7-12) = Large Portrait */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-12 lg:grid-rows-[auto_auto] gap-x-3.5 sm:gap-x-6 gap-y-6 lg:gap-x-14 lg:gap-y-7 items-center my-auto py-3 sm:py-6 lg:py-10">
          
          {/* TOP-LEFT: Kicker, Name & Professional Title */}
          <div className="col-start-1 row-start-1 lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:self-end space-y-2.5 sm:space-y-3 lg:space-y-7 text-left min-w-0">
            {/* Clean Kicker */}
            <div className="flex items-center gap-2 sm:gap-2.5 text-[11px] min-[380px]:text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#17110D] font-mono">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#FFAA0A] shadow-[0_0_8px_rgba(255,170,10,0.8)] shrink-0" />
              <span>HELLO, I'M</span>
            </div>

            {/* Main Headline */}
            <HeroHeadline />
          </div>

          {/* RIGHT SIDE: Personal Photo (Inline Right of Name on Mobile, Right Column on Desktop) */}
          <div className="col-start-2 row-start-1 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 flex justify-end lg:justify-center items-center relative">
            
            {/* Ambient Orange & Gold Halo Glow Rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-32 h-32 sm:w-56 sm:h-56 lg:w-[480px] lg:h-[480px] bg-[#FFAA0A]/22 rounded-full blur-[45px] sm:blur-[75px] lg:blur-[100px] animate-pulse-warm" />
              <div className="hidden sm:block w-40 lg:w-72 h-40 lg:h-72 bg-[#FFB72B]/15 rounded-full blur-[60px] lg:blur-[75px] translate-x-4 translate-y-4" />
            </div>

            {/* Entrance Animation & Gentle Floating Wrapper */}
            <div className="relative w-[114px] min-[380px]:w-[134px] sm:w-[186px] md:w-[216px] lg:w-full lg:max-w-[440px] xl:max-w-[460px] animate-hero-entrance">
              <div className="animate-float-gentle">
                
                {/* Floating 3D Glossy Accent Orb (Top Right) */}
                <div className="absolute -top-1.5 -right-1.5 sm:-top-3 sm:-right-3 lg:-top-5 lg:-right-4 z-30 pointer-events-none">
                  <div className="w-6 h-6 sm:w-9 sm:h-9 lg:w-14 lg:h-14 rounded-full bg-gradient-to-tr from-[#FFAA0A] via-[#FFB72B] to-[#FFF3D1] shadow-[0_6px_16px_rgba(255,170,10,0.45)] lg:shadow-[0_10px_25px_rgba(255,170,10,0.45)] border border-white/60 flex items-center justify-center backdrop-blur-sm">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 lg:w-4 lg:h-4 rounded-full bg-white/70 blur-[0.5px] lg:blur-[1px] -translate-x-0.5 -translate-y-0.5 lg:-translate-x-1 lg:-translate-y-1" />
                  </div>
                </div>

                {/* Floating 3D Identity Tag (Bottom Left — Desktop Only for Clean Mobile Alignment) */}
                <div className="hidden lg:block absolute -bottom-6 -left-4 z-30 pointer-events-none">
                  <div className="flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#17110D]/95 backdrop-blur-md text-white border border-[#FFAA0A]/50 shadow-2xl shadow-black/40">
                    <div className="p-1.5 rounded-xl bg-[#FFAA0A]/20 text-[#FFAA0A]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white tracking-wide">
                        Nabajit Kalita
                      </div>
                      <div className="text-[11px] text-[#FFAA0A] font-mono tracking-wider">
                        Multimedia Designer
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive 3D Perspective Card Container */}
                <div
                  ref={imageContainerRef}
                  onMouseMove={handleMouseMove}
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    perspective: '1200px',
                  }}
                  className="relative w-full cursor-pointer group"
                >
                  {/* Softly Rounded Portrait Frame with Subtle Orange Glow & Depth Shadow */}
                  <div
                    style={{
                      transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${isHovered ? 1.02 : 1}, ${isHovered ? 1.02 : 1}, 1)`,
                      transition: isHovered
                        ? 'transform 0.1s ease-out'
                        : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                      transformStyle: 'preserve-3d',
                    }}
                    className="relative rounded-[22px] sm:rounded-[30px] lg:rounded-[42px] p-1 sm:p-1.5 lg:p-2.5 bg-gradient-to-tr from-[#17110D] via-[#FFAA0A] to-[#2B231D] shadow-[0_14px_34px_-10px_rgba(255,170,10,0.38),0_8px_18px_-8px_rgba(23,17,13,0.3)] lg:shadow-[0_25px_60px_-15px_rgba(255,170,10,0.38),0_15px_30px_-10px_rgba(23,17,13,0.3)] hover:shadow-[0_30px_70px_-10px_rgba(255,170,10,0.55)] transition-shadow duration-300"
                  >
                    {/* Inner Photo Frame: Properly Cropped using object-fit: cover */}
                    <div className="w-full aspect-[4/5] rounded-[18px] sm:rounded-[24px] lg:rounded-[36px] overflow-hidden bg-[#FAF8F2] relative border border-[#17110D]/10">
                      
                      {/* Nabajit Kalita's Real Personal Photo */}
                      <img
                        src={activePhotoSrc}
                        alt="Nabajit Kalita - Multimedia Designer"
                        className="w-full h-full object-cover object-bottom select-none transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        loading="eager"
                      />

                      {/* Warm Vignette Scrim */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#17110D]/55 lg:from-[#17110D]/65 via-transparent to-transparent pointer-events-none" />

                      {/* Subtle Orange/Gold Rim Light Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#FFAA0A]/20 via-transparent to-white/10 opacity-75 pointer-events-none" />

                      {/* Photo Upload / Update Control Overlay on Hover */}
                      <div className="hidden sm:flex absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#17110D]/90 backdrop-blur-md text-[#FFAA0A] hover:bg-[#FFAA0A] hover:text-[#17110D] text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-lg border border-[#FFAA0A]/40 transition-colors"
                          title="Upload new photo"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Change Photo</span>
                        </button>
                        {customPhoto && (
                          <button
                            type="button"
                            onClick={handleResetPhoto}
                            className="p-1.5 rounded-full bg-[#17110D]/90 backdrop-blur-md text-white hover:text-[#FFAA0A] text-xs shadow-lg border border-white/20 transition-colors"
                            title="Reset to original photo"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Hidden File Input for Photo Upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </div>

              </div>
            </div>

          </div>

          {/* BELOW PROFILE ROW ON MOBILE / LOWER-LEFT ON DESKTOP: Introduction & Action Buttons */}
          <div className="col-span-2 col-start-1 row-start-2 lg:col-span-6 lg:col-start-1 lg:row-start-2 lg:self-start space-y-6 lg:space-y-7 text-left">
            {/* Supporting Introduction Text with Orange Highlights */}
            <p className="text-[15px] min-[380px]:text-base lg:text-lg text-[#17110D]/80 leading-relaxed max-w-xl font-normal">
              “I explore the intersection of{' '}
              <strong className="text-[#17110D] font-semibold underline decoration-[#FFAA0A] decoration-2 underline-offset-4">
                visual design
              </strong>
              ,{' '}
              <strong className="text-[#17110D] font-semibold underline decoration-[#FFAA0A] decoration-2 underline-offset-4">
                motion
              </strong>
              , and{' '}
              <strong className="text-[#FFAA0A] font-bold">
                digital experiences
              </strong>
              .”
            </p>

            {/* Action Buttons: Explore My Skills & Contact Me */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-0.5 lg:pt-2">
              <button
                onClick={() => scrollTo('skills')}
                className="group inline-flex items-center gap-2 px-5 py-3.5 lg:px-6 lg:py-3.5 rounded-full font-bold text-xs min-[380px]:text-sm text-[#17110D] bg-[#FFAA0A] hover:bg-[#FFB72B] shadow-lg shadow-[#FFAA0A]/30 hover:shadow-[#FFAA0A]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <span>Explore My Skills</span>
                <ArrowDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-y-1 transition-transform" />
              </button>

              <button
                onClick={() => scrollTo('contact')}
                className="group inline-flex items-center gap-2 px-5 py-3.5 lg:px-6 lg:py-3.5 rounded-full font-semibold text-xs min-[380px]:text-sm text-white bg-[#17110D] hover:bg-[#2B231D] hover:text-[#FFAA0A] shadow-md shadow-black/15 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFAA0A]" />
                <span>Contact Me</span>
              </button>
            </div>
          </div>

        </div>

        {/* SKILLS STRIP AT THE BOTTOM OF THE HERO SECTION */}
        <div className="mt-4 lg:mt-0 pt-5 pb-1 lg:pt-8 lg:pb-2 border-t border-[#E6E2D3] w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
            <div className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375]">
              Core Disciplines & Creative Practice
            </div>
            <div className="flex flex-wrap items-center gap-y-1.5 gap-x-2.5 sm:gap-x-3 text-[11px] sm:text-xs text-[#524941] font-mono">
              <span className="text-[#17110D] font-semibold">Graphic Design</span>
              <span aria-hidden="true" className="text-[#FFAA0A]">·</span>
              <span className="text-[#17110D] font-semibold">Motion Graphics</span>
              <span aria-hidden="true" className="text-[#FFAA0A]">·</span>
              <span className="text-[#17110D] font-semibold">Video Editing</span>
              <span aria-hidden="true" className="text-[#FFAA0A]">·</span>
              <span className="text-[#17110D] font-semibold">Digital Experiences</span>
              <span aria-hidden="true" className="text-[#FFAA0A]">·</span>
              <span className="text-[#17110D] font-semibold">Brand Identity</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
