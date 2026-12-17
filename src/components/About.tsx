import { useState } from 'react';
import { Palette, Play, Sparkles, Layout, Compass, HeartHandshake } from 'lucide-react';

export default function About() {
  const [activePillar, setActivePillar] = useState<number>(0);

  const pillars = [
    {
      title: 'Graphic Design',
      icon: Palette,
      focus: 'Visual Balance & Typography',
      summary:
        'Exploring form, composition, and color relationships to build clear, impactful visual messages across digital and print media.',
      details: [
        'Editorial layout design & typographic hierarchy',
        'Vector asset creation & precise iconography',
        'Harmonious color schemes with high-contrast aesthetics',
      ],
    },
    {
      title: 'Motion Graphics',
      icon: Play,
      focus: 'Kinetic Energy & Flow',
      summary:
        'Transforming static visual ideas into living, moving stories through intentional animation curves and kinetic typography.',
      details: [
        'Dynamic keyframing and smooth easing curves',
        'Abstract 3D particle and geometric motion',
        'Title sequences and visual brand idents',
      ],
    },
    {
      title: 'Video Editing',
      icon: Sparkles,
      focus: 'Story Pacing & Rhythm',
      summary:
        'Crafting seamless sequences where cut timing, audio synchronization, and color grading evoke the right emotional response.',
      details: [
        'Narrative flow and temporal rhythm',
        'Cinematic mood setting & contrast grading',
        'Audio sync and beat-matched pacing',
      ],
    },
    {
      title: 'Digital Experiences',
      icon: Layout,
      focus: 'Interactive Modern Web',
      summary:
        'Bridging graphic artistry into modern responsive web interfaces that feel fluid, responsive, and delightful on every screen.',
      details: [
        'Responsive spatial UI and component grids',
        'Subtle micro-interactions and tactile feedback',
        'Clean typography and accessible readability',
      ],
    },
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden bg-[#17110D] text-white">
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient orange glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#FFAA0A]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D97706]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="space-y-3 mb-16 text-left max-w-3xl">
          <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFAA0A]" />
            <span>01. INTRODUCTION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            About <span className="text-[#FFAA0A]">Me</span>
          </h2>
          <div className="w-16 h-1 bg-[#FFAA0A] rounded-full" />
        </div>

        {/* Narrative & Statement Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* Main Statement Card */}
          <div className="lg:col-span-7 bg-[#201813] border border-[#33261E] rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-16 -top-16 w-48 h-48 bg-[#FFAA0A]/10 rounded-full blur-3xl pointer-events-none group-hover:bg-[#FFAA0A]/20 transition-all duration-500" />
            
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-6 leading-snug">
              Designing with <span className="text-[#FFAA0A]">Curiosity</span> & <span className="text-[#FFAA0A]">Purpose</span>
            </h3>

            {/* Exact provided quote */}
            <div className="relative pl-6 border-l-2 border-[#FFAA0A] my-6">
              <p className="text-base sm:text-lg text-[#FAF8F2] leading-relaxed font-normal">
                "I am Nabajit Kalita, a Multimedia Designer developing my skills in graphic design, motion graphics, video editing, and digital experiences. I enjoy learning new tools and exploring ways to communicate ideas through visual design."
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#C4BFAC] leading-relaxed mt-4">
              My creative process is centered on thoughtful exploration. Whether experimenting with lighting in 3D compositions, fine-tuning keyframes in After Effects, or drafting clean layouts, I am passionate about how visual elements coalesce into meaningful digital experiences.
            </p>

            {/* Three guiding principles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 mt-8 border-t border-[#33261E]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FFAA0A]">
                  <Compass className="w-4 h-4 text-[#FFAA0A]" />
                  <span>Always Curious</span>
                </div>
                <p className="text-xs text-[#C4BFAC]">
                  Continuously absorbing new design workflows and creative software techniques.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FFAA0A]">
                  <Sparkles className="w-4 h-4 text-[#FFAA0A]" />
                  <span>Detail-Oriented</span>
                </div>
                <p className="text-xs text-[#C4BFAC]">
                  Fine-tuning typography, spacing, lighting, and timeline pacing for polish.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FFAA0A]">
                  <HeartHandshake className="w-4 h-4 text-[#FFAA0A]" />
                  <span>Collaborative</span>
                </div>
                <p className="text-xs text-[#C4BFAC]">
                  Eager to connect, listen, and transform concepts into compelling visuals.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Discipline Explorer */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#C4BFAC] pb-1">
              Creative Disciplines
            </div>

            <div className="space-y-3">
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                const isSelected = activePillar === idx;
                return (
                  <div
                    key={pillar.title}
                    onClick={() => setActivePillar(idx)}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[#291F18] border-[#FFAA0A] shadow-lg shadow-[#FFAA0A]/10'
                        : 'bg-[#201813] border-[#33261E] hover:border-[#FFAA0A]/40 hover:bg-[#251C16]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2.5 rounded-xl transition-colors ${
                            isSelected ? 'bg-[#FFAA0A] text-[#17110D]' : 'bg-white/5 text-[#FFAA0A]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white">{pillar.title}</h4>
                          <span className="text-xs text-[#FFAA0A] font-mono">{pillar.focus}</span>
                        </div>
                      </div>
                      <span className="text-xs text-[#C4BFAC] font-mono font-bold">0{idx + 1}</span>
                    </div>

                    {isSelected && (
                      <div className="mt-4 pt-4 border-t border-[#33261E] text-xs text-[#FAF8F2] space-y-3 animate-in fade-in duration-200">
                        <p className="leading-relaxed">{pillar.summary}</p>
                        <ul className="space-y-1.5 text-[#C4BFAC]">
                          {pillar.details.map((point) => (
                            <li key={point} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FFAA0A]" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
