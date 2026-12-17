import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Globe, Keyboard, Maximize2, X } from 'lucide-react';

interface WebProject {
  id: string;
  name: string;
  liveUrl: string;
  description: string;
  screenshotPath: string;
  categoryLabel: string;
  highlights: string[];
}

const WEB_PROJECTS: WebProject[] = [
  {
    id: 'creative-shortcut-hub',
    name: 'Creative Shortcut Hub',
    liveUrl: 'https://creative-shortcut-hub.vercel.app/',
    description:
      'A creative platform featuring useful keyboard shortcuts for Photoshop, Illustrator, After Effects, Blender and other creative software.',
    screenshotPath: '/assets/aistudio/image_0491b6ca.png',
    categoryLabel: 'Web Platform · Interactive Tool',
    highlights: ['Photoshop', 'Illustrator', 'After Effects', 'Blender', '667+ Shortcuts'],
  },
];

export default function WebProjects() {
  const [previewImage, setPreviewImage] = useState<WebProject | null>(null);

  return (
    <section
      id="web-projects"
      className="py-20 sm:py-24 relative overflow-hidden bg-[#F5F3E9] text-[#17110D]"
    >
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient warm glow */}
      <div className="absolute top-1/3 left-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-[#FFAA0A]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-[#D97706]/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="space-y-3 max-w-2xl text-left mb-10 sm:mb-14">
          <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFAA0A]" />
            <span>WEB &amp; DIGITAL EXPERIENCES</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17110D] tracking-tight">
            My <span className="text-[#FFAA0A]">Web Projects</span>
          </h2>

          <p className="text-base sm:text-lg text-[#524941] font-medium leading-relaxed">
            Interactive digital platforms and creative web tools built for designers and editors.
          </p>
        </div>

        {/* Web Project Showcase Cards */}
        <div className="space-y-8">
          {WEB_PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group bg-white border border-[#E6E2D3] hover:border-[#FFAA0A] rounded-[28px] sm:rounded-[34px] p-4 sm:p-6 lg:p-8 shadow-sm hover:shadow-[0_24px_60px_rgba(255,170,10,0.16)] transition-all duration-300 hover:-translate-y-1.5"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                {/* Left / Top: Website Screenshot Preview */}
                <div className="lg:col-span-7">
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E6E2D3] bg-[#0B0D11] shadow-md">
                    {/* Subtle Browser Chrome Header */}
                    <div className="px-4 py-2.5 bg-[#17110D] border-b border-[#2B231D] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <div className="flex-1 max-w-xs mx-auto px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] sm:text-[11px] font-mono text-[#C4BFAC] truncate text-center">
                        creative-shortcut-hub.vercel.app
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewImage(project)}
                        className="p-1.5 rounded-lg text-[#C4BFAC] hover:text-[#FFAA0A] hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label={`Zoom ${project.name} screenshot`}
                        title="Expand screenshot"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Screenshot Image */}
                    <div
                      onClick={() => setPreviewImage(project)}
                      className="relative aspect-[16/9] w-full overflow-hidden cursor-pointer bg-[#0B0D11]"
                    >
                      <img
                        src={project.screenshotPath}
                        alt={`${project.name} live website preview`}
                        className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                      />

                      {/* Subtle Hover Overlay */}
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17110D]/90 text-[#FFAA0A] text-xs font-mono font-bold border border-[#FFAA0A]/40 shadow-xl">
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>View Full Screenshot</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right / Bottom: Project Details & Live Link */}
                <div className="lg:col-span-5 space-y-5 text-left">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF6E5] border border-[#FFAA0A]/40 text-[#17110D] text-xs font-mono font-bold">
                      <Keyboard className="w-3.5 h-3.5 text-[#FFAA0A]" />
                      <span>{project.categoryLabel}</span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-mono font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Live</span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#17110D] group-hover:text-[#D97706] transition-colors tracking-tight leading-snug">
                      {project.name}
                    </h3>
                    <p className="text-sm sm:text-base text-[#524941] leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Software & Feature Tags */}
                  <div className="pt-4 border-t border-[#E6E2D3] space-y-2.5">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375]">
                      Featured Software &amp; Highlights
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {project.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full text-xs font-mono font-semibold text-[#17110D] bg-[#FAF8F2] border border-[#E6E2D3]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Visit Live Website CTA */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/btn inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-xs sm:text-sm text-[#17110D] bg-[#FFAA0A] hover:bg-[#FFB72B] shadow-lg shadow-[#FFAA0A]/30 hover:shadow-[#FFAA0A]/45 hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <Globe className="w-4 h-4" />
                      <span>Visit Live Website</span>
                      <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setPreviewImage(project)}
                      className="inline-flex items-center gap-2 px-4 py-3.5 rounded-full font-bold text-xs text-white bg-[#17110D] hover:bg-[#2B231D] hover:text-[#FFAA0A] transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#FFAA0A]" />
                      <span>Preview</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Screenshot Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/88 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative w-full max-w-6xl bg-[#17110D] border border-[#33261E] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#2B231D] bg-[#120D0A]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xs font-mono font-bold text-[#17110D] px-3 py-1 rounded-full bg-[#FFAA0A] shrink-0">
                  {previewImage.name}
                </span>
                <span className="text-xs font-mono text-[#C4BFAC] truncate hidden sm:inline">
                  {previewImage.liveUrl}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewImage.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] transition-colors"
                >
                  <span>Visit Live Website</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  aria-label="Close screenshot preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-3 sm:p-6 bg-[#0B0D11] flex items-center justify-center">
              <img
                src={previewImage.screenshotPath}
                alt={`${previewImage.name} full preview`}
                className="max-h-[76vh] w-auto max-w-full rounded-xl border border-[#33261E] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
