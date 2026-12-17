import { useState, useEffect, useRef } from 'react';
import {
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Flame,
} from 'lucide-react';
import { CREATIVE_WORKS } from '../data/creativeWorks.ts';
import { CreativeWork } from '../types/index.ts';

type FilterType = 'All' | 'Social Media Designs' | 'Logo Design';

export default function CreativeWorks() {
  const [works] = useState<CreativeWork[]>(CREATIVE_WORKS);
  const [activeFilter, setActiveFilter] = useState<FilterType>('Social Media Designs');
  const [activeModalWork, setActiveModalWork] = useState<CreativeWork | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Filtered works
  const filteredWorks = works.filter((item) => {
    if (activeFilter === 'All') return true;
    return item.category === activeFilter;
  });

  // Current modal index for prev/next
  const currentModalIndex = activeModalWork
    ? filteredWorks.findIndex((w) => w.id === activeModalWork.id)
    : -1;

  const goToPrevModal = () => {
    if (currentModalIndex === -1 || filteredWorks.length <= 1) return;
    const prevIndex = (currentModalIndex - 1 + filteredWorks.length) % filteredWorks.length;
    setActiveModalWork(filteredWorks[prevIndex]);
  };

  const goToNextModal = () => {
    if (currentModalIndex === -1 || filteredWorks.length <= 1) return;
    const nextIndex = (currentModalIndex + 1) % filteredWorks.length;
    setActiveModalWork(filteredWorks[nextIndex]);
  };

  // Lock background scroll when lightbox is open
  useEffect(() => {
    if (!activeModalWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeModalWork]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeModalWork) return;
      if (e.key === 'Escape') {
        setActiveModalWork(null);
      } else if (e.key === 'ArrowRight' && currentModalIndex !== -1) {
        const nextIndex = (currentModalIndex + 1) % filteredWorks.length;
        setActiveModalWork(filteredWorks[nextIndex]);
      } else if (e.key === 'ArrowLeft' && currentModalIndex !== -1) {
        const prevIndex =
          (currentModalIndex - 1 + filteredWorks.length) % filteredWorks.length;
        setActiveModalWork(filteredWorks[prevIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalWork, currentModalIndex, filteredWorks]);

  // Featured 3 posters requested by user
  const featuredPosters = works.filter((w) => w.featured);

  return (
    <section
      id="creative-works"
      className="py-24 relative overflow-hidden bg-[#17110D] text-white"
    >
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Elegant Orange & Yellow 3D Ambient Glow Effects */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[700px] h-[500px] bg-[#FFAA0A]/12 rounded-full blur-[170px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[450px] bg-[#FFB72B]/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with exact requested text */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-8 mb-10 lg:mb-14">
          <div className="space-y-3 max-w-2xl text-left">
            <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FFAA0A] shadow-[0_0_8px_rgba(255,170,10,0.8)]" />
              <span>03. PORTFOLIO SHOWCASE</span>
            </div>
            
            {/* Requested Section Heading */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Social Media <span className="text-[#FFAA0A]">Designs</span>
            </h2>
            
            {/* Requested Subtitle */}
            <p className="text-base sm:text-lg text-[#C4BFAC] font-medium leading-relaxed">
              Selected Poster Designs by Nabajit Kalita
            </p>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 bg-[#201813] rounded-2xl sm:rounded-full border border-[#33261E] self-start lg:self-auto lg:shrink-0 max-w-full shadow-xl">
            {(
              [
                {
                  id: 'Social Media Designs',
                  label: 'Social Media Posters',
                  count: works.filter((w) => w.category === 'Social Media Designs').length,
                },
                {
                  id: 'Logo Design',
                  label: 'Logo Design',
                  count: works.filter((w) => w.category === 'Logo Design').length,
                },
                { id: 'All', label: 'All Works', count: works.length },
              ] as const
            ).map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setActiveModalWork(null);
                  }}
                  className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-xl sm:rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FFAA0A] text-[#17110D] shadow-lg shadow-[#FFAA0A]/30 font-extrabold'
                      : 'text-[#C4BFAC] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="ml-1.5 opacity-75 font-mono">({tab.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FEATURED 3 POSTERS SPOTLIGHT (When Social Media or All is selected) */}
        {activeFilter !== 'Logo Design' && (
          <div className="mb-12 md:mb-14 space-y-5 md:space-y-6">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#33261E]">
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-[#FFAA0A] shrink-0" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FFAA0A]">
                  Latest Commercial Poster Showcases
                </span>
              </div>
              <span className="text-[11px] text-[#C4BFAC] font-mono md:hidden shrink-0">
                Swipe →
              </span>
              <span className="text-xs text-[#C4BFAC] font-mono hidden md:inline">
                Click any poster to view full-resolution artwork
              </span>
            </div>

            {/* Mobile Horizontal Scrollable Carousel (~1.25 cards) / Desktop 3-Column Grid */}
            <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none scroll-smooth pb-3 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {featuredPosters.map((poster) => (
                <div
                  key={poster.id}
                  onClick={() => setActiveModalWork(poster)}
                  className="shrink-0 w-[76vw] sm:w-[56vw] md:w-auto snap-start group relative bg-[#201813] border border-[#33261E] hover:border-[#FFAA0A] rounded-[28px] md:rounded-[32px] overflow-hidden transition-all duration-300 md:hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(255,170,10,0.22)] cursor-pointer flex flex-col justify-between"
                >
                  {/* Image Presentation Container: Portrait 4:5 without cropping */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#120D0A]">
                    <img
                      src={poster.imagePath}
                      alt={poster.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />

                    {/* Subtle corner light sheen */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#201813] via-transparent to-transparent opacity-80" />

                    {/* Dark hover scrim with zoom button */}
                    <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs text-[#17110D] bg-[#FFAA0A] shadow-xl shadow-black/50 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                        <Maximize2 className="w-4 h-4" />
                        <span>View Large Poster</span>
                      </div>
                    </div>

                    {/* Specific Requested Category Label Badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="text-xs font-mono font-bold text-[#17110D] px-3.5 py-1.5 rounded-full bg-[#FFAA0A] shadow-lg shadow-black/40">
                        {poster.categoryLabel}
                      </span>
                    </div>

                    <div className="absolute top-4 right-4 z-10">
                      <span className="text-[11px] font-mono text-white/90 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10">
                        Poster Art
                      </span>
                    </div>
                  </div>

                  {/* Card Content & Details */}
                  <div className="p-6 sm:p-7 flex flex-col justify-between flex-grow">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#FFAA0A] uppercase tracking-wider mb-1.5">
                        {poster.subtitle}
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black text-white mb-2.5 tracking-tight group-hover:text-[#FFAA0A] transition-colors">
                        {poster.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#C4BFAC] leading-relaxed line-clamp-2 mb-4 font-normal">
                        {poster.description}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="pt-4 border-t border-[#33261E] flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#8C8375] font-mono">
                        {poster.toolsUsed.slice(0, 2).map((t, idx) => (
                          <span key={t} className="inline-flex items-center gap-1.5">
                            <span>{t}</span>
                            {idx === 0 && <span aria-hidden="true" className="text-[#FFAA0A]">·</span>}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold text-[#FFAA0A] group-hover:text-[#FFB72B] transition-colors shrink-0">
                        <span>Preview</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FULL PORTFOLIO GRID: Mobile Horizontal Scrollable Carousel / Desktop Grid */}
        <div>
          {activeFilter !== 'Logo Design' && (
            <div className="pb-3 mb-5 md:mb-6 border-b border-[#33261E] flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#C4BFAC]">
                {activeFilter === 'All' ? 'All Portfolio Works' : 'Additional Social Media & Brand Explorations'}
              </span>
              <span className="text-[11px] text-[#C4BFAC] font-mono md:hidden shrink-0">
                Swipe →
              </span>
            </div>
          )}

          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-7 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none scroll-smooth pb-3 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {filteredWorks
              // If on Social Media Designs or All, skip the 3 featured to avoid duplicate cards on the same screen
              .filter((w) => (activeFilter === 'Logo Design' ? true : !w.featured))
              .map((work) => {
                const isLogo = work.category === 'Logo Design';

                return (
                  <div
                    key={work.id}
                    onClick={() => setActiveModalWork(work)}
                    className="shrink-0 w-[76vw] sm:w-[56vw] md:w-auto snap-start group relative bg-[#201813] border border-[#33261E] hover:border-[#FFAA0A] rounded-3xl overflow-hidden transition-all duration-300 md:hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#FFAA0A]/15 flex flex-col justify-between cursor-pointer"
                  >
                    {/* Media Container */}
                    <div
                      className={`relative w-full overflow-hidden ${
                        isLogo
                          ? 'aspect-[4/3] p-6 flex items-center justify-center'
                          : 'aspect-[4/5]'
                      }`}
                      style={{
                        backgroundColor: isLogo ? work.bgColor || '#17181A' : '#120D0A',
                      }}
                    >
                      {/* Ambient card background glow */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-black/25 via-transparent to-white/5 opacity-60 pointer-events-none" />

                      <img
                        src={work.imagePath}
                        alt={work.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                          isLogo
                            ? 'object-contain max-h-full max-w-full drop-shadow-md'
                            : work.id === 'avora-chai-shop'
                              ? 'object-contain'
                              : 'object-cover'
                        }`}
                      />

                      {/* Dark hover scrim with zoom affordance */}
                      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs text-[#17110D] bg-[#FFAA0A] shadow-lg shadow-black/40 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>View Full Artwork</span>
                        </div>
                      </div>

                      {/* Category Badge */}
                      <div className="absolute top-3.5 left-3.5 z-10">
                        <span className="text-[11px] font-mono font-bold text-[#17110D] px-3 py-1 rounded-full bg-[#FFAA0A] shadow-md">
                          {work.categoryLabel || work.category}
                        </span>
                      </div>

                      {/* Aspect Ratio / Format Indicator */}
                      <div className="absolute top-3.5 right-3.5 z-10">
                        <span className="text-[10px] font-mono font-medium text-white/90 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                          {isLogo ? 'Logomark' : 'Poster'}
                        </span>
                      </div>
                    </div>

                    {/* Card Content & Metadata */}
                    <div className="p-6 flex flex-col justify-between flex-grow">
                      <div>
                        <div className="text-[11px] font-mono font-bold text-[#FFAA0A] uppercase tracking-wider mb-1">
                          {work.subtitle}
                        </div>
                        <h3 className="text-lg font-extrabold text-white mb-2 tracking-tight group-hover:text-[#FFAA0A] transition-colors leading-snug">
                          {work.title}
                        </h3>
                        <p className="text-xs text-[#C4BFAC] leading-relaxed line-clamp-2 mb-4 font-normal">
                          {work.description}
                        </p>
                      </div>

                      {/* Bottom Footer: Tools & Inspect Arrow */}
                      <div className="pt-3 border-t border-[#33261E] flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#8C8375] font-mono">
                          {work.toolsUsed.slice(0, 2).map((t, idx) => (
                            <span key={t} className="inline-flex items-center gap-1.5">
                              <span>{t}</span>
                              {idx === 0 && (
                                <span aria-hidden="true" className="text-[#FFAA0A]">
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveModalWork(work);
                          }}
                          className="flex items-center gap-1 text-xs font-bold text-[#FFAA0A] group-hover:text-[#FFB72B] transition-colors shrink-0 cursor-pointer"
                        >
                          <span>Explore</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Lightbox / High-Resolution Modal Without Image Distortion */}
      {activeModalWork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/92 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setActiveModalWork(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-[#17110D] border border-[#33261E] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[94vh] sm:max-h-[92vh] flex flex-col text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#2B231D] bg-[#120D0A]">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <span className="text-[11px] sm:text-xs font-mono font-bold text-[#FFAA0A] uppercase tracking-wider px-2.5 sm:px-3 py-1 rounded-full bg-[#FFAA0A]/15 border border-[#FFAA0A]/30 truncate">
                  {activeModalWork.categoryLabel || activeModalWork.category}
                </span>
                <span className="text-white/30 hidden sm:inline">·</span>
                <span className="text-xs text-[#C4BFAC] hidden sm:inline truncate">
                  {activeModalWork.subtitle}
                </span>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setActiveModalWork(null)}
                className="p-2 text-white sm:text-[#C4BFAC] hover:text-white rounded-full bg-white/10 sm:bg-transparent hover:bg-white/15 transition-colors cursor-pointer shrink-0"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-4 sm:p-8 space-y-5 sm:space-y-6">
              {/* Media Preview Box - Preserving exact original proportions without distortion + Touch Swipe */}
              <div
                onTouchStart={(e) => {
                  touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  if (touchStartXRef.current === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
                  const diff = endX - touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (Math.abs(diff) > 45) {
                    if (diff < 0) goToNextModal();
                    else goToPrevModal();
                  }
                }}
                className="relative w-full min-h-[260px] sm:min-h-[400px] max-h-[62vh] sm:max-h-[68vh] rounded-2xl overflow-hidden flex items-center justify-center border border-[#33261E] bg-[#0F0B08]"
                style={{
                  backgroundColor:
                    activeModalWork.category === 'Logo Design'
                      ? activeModalWork.bgColor || '#111111'
                      : '#100C09',
                }}
              >
                <img
                  src={activeModalWork.imagePath}
                  alt={activeModalWork.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[58vh] sm:max-h-[65vh] w-auto max-w-full object-contain rounded-xl select-none"
                />

                {/* Lightbox Prev / Next Overlay Buttons */}
                {filteredWorks.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        goToPrevModal();
                      }}
                      className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-[#FFAA0A] text-white hover:text-[#17110D] backdrop-blur-md transition-colors border border-white/15 cursor-pointer"
                      aria-label="Previous artwork"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        goToNextModal();
                      }}
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-2 sm:p-2.5 rounded-full bg-black/70 hover:bg-[#FFAA0A] text-white hover:text-[#17110D] backdrop-blur-md transition-colors border border-white/15 cursor-pointer"
                      aria-label="Next artwork"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Title & Detailed Overview */}
              <div className="space-y-2.5 sm:space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                  <h3 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {activeModalWork.title}
                  </h3>
                  <span className="text-xs font-mono text-[#FFAA0A] font-bold">
                    {activeModalWork.subtitle}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#FAF8F2] leading-relaxed font-normal">
                  {activeModalWork.description}
                </p>
              </div>

              {/* Tools & Workflow Tagging */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#201813] border border-[#33261E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#FFAA0A] font-bold">
                    Creative Tools & Disciplines
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeModalWork.toolsUsed.map((tool) => (
                      <span
                        key={tool}
                        className="px-3 py-1 rounded-full text-xs font-mono font-semibold text-white bg-white/5 border border-white/10"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#2B231D] bg-[#120D0A] flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-[#C4BFAC]">
                Artwork {currentModalIndex + 1} of {filteredWorks.length}
              </span>

              <div className="flex items-center gap-2 sm:gap-3">
                {filteredWorks.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPrevModal}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-white/10 hover:bg-[#FFAA0A] hover:text-[#17110D] rounded-full transition-colors cursor-pointer"
                      aria-label="Previous poster"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Prev</span>
                    </button>
                    <button
                      type="button"
                      onClick={goToNextModal}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-white/10 hover:bg-[#FFAA0A] hover:text-[#17110D] rounded-full transition-colors cursor-pointer"
                      aria-label="Next poster"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => setActiveModalWork(null)}
                  className="px-4 sm:px-5 py-2 text-xs font-bold text-[#17110D] sm:text-white bg-[#FFAA0A] sm:bg-white/10 hover:bg-[#FFB72B] sm:hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
