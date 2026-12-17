import {
  Palette,
  LayoutGrid,
  Sparkles,
  BookOpen,
  Eye,
  Film,
  Cpu,
  Clapperboard,
} from 'lucide-react';

function BlenderLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Official Blender orange three-arm iris & center blue eye */}
      <path
        d="M35.2 12.2c-1.3-1-3.2-.8-4.2.5-1 1.3-.8 3.2.5 4.2l7.1 5.5H17.5c-1.7 0-3 1.3-3 3s1.3 3 3 3h11.3L12.7 40.9c-1.3 1-1.6 2.9-.5 4.2 1 1.3 2.9 1.6 4.2.5l9.3-7.3c-.1.7-.2 1.4-.2 2.2 0 7.7 6.3 14 14 14s14-6.3 14-14c0-4.4-2-8.4-5.2-11L35.2 12.2z"
        fill="#EA7600"
      />
      <circle cx="39.5" cy="40.5" r="8.2" fill="#FFFFFF" />
      <circle cx="39.5" cy="40.5" r="4.8" fill="#265787" />
    </svg>
  );
}

export default function Skills() {
  const mainDesignSkills = [
    { number: '01', name: 'Graphic Design', icon: Palette },
    { number: '02', name: 'Poster & Social Media Design', icon: LayoutGrid },
    { number: '03', name: 'Logo & Branding', icon: Sparkles },
    { number: '04', name: 'Print & Layout Design', icon: BookOpen },
    { number: '05', name: 'Creative Visual Design', icon: Eye },
  ];

  const softwareSkills: Array<{ name: string; code: string; category?: string; isBlender?: boolean }> = [
    { name: 'Adobe Photoshop', code: 'Ps' },
    { name: 'Adobe Illustrator', code: 'Ai' },
    { name: 'Adobe After Effects', code: 'Ae' },
    { name: 'Adobe Premiere Pro', code: 'Pr' },
    { name: 'Blender', code: 'Bl', category: '3D Modeling & Animation', isBlender: true },
  ];

  const additionalSkills = [
    { name: 'Video Editing', icon: Film },
    { name: 'AI Tools', icon: Cpu },
    { name: 'Motion Graphics', icon: Clapperboard },
  ];

  return (
    <section
      id="skills"
      className="py-16 sm:py-20 lg:py-24 relative overflow-hidden bg-[#F5F3E9] text-[#17110D]"
    >
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient warm glow */}
      <div className="absolute top-1/3 right-10 w-64 h-64 sm:w-96 sm:h-96 bg-[#FFAA0A]/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Floating Background Adobe Software Icons (Strictly behind z-10 content) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0"
      >
        {/* 1. Adobe Photoshop (Ps) — Top Right open space, sharp & crisp with soft orange glow */}
        <div className="absolute top-5 right-[5%] sm:top-7 sm:right-[10%] lg:right-[13%] animate-float-adobe-1 opacity-[0.15]">
          <div className="relative w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28 flex items-center justify-center">
            <div className="absolute -inset-3 rounded-full bg-[#FFAA0A]/40 blur-2xl" />
            <div className="relative w-full h-full rounded-2xl sm:rounded-3xl bg-[#001E36] border-[2.5px] sm:border-[3px] border-[#31A8FF] shadow-[0_14px_30px_rgba(23,17,13,0.18)] flex items-center justify-center">
              <span className="font-heading font-extrabold text-2xl sm:text-4xl lg:text-[2.65rem] tracking-tight text-[#31A8FF] leading-none">
                Ps
              </span>
            </div>
          </div>
        </div>

        {/* 2. Adobe Illustrator (Ai) — Upper Middle-Right, medium scale with soft orange glow */}
        <div className="absolute top-14 right-[28%] sm:top-10 sm:right-[32%] lg:right-[34%] animate-float-adobe-2 opacity-[0.17] blur-[0.4px]">
          <div className="relative w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 flex items-center justify-center">
            <div className="absolute -inset-3 rounded-full bg-[#FFAA0A]/45 blur-xl" />
            <div className="relative w-full h-full rounded-xl sm:rounded-2xl bg-[#330000] border-2 sm:border-[2.5px] border-[#FF9A00] shadow-[0_12px_26px_rgba(255,154,0,0.25)] flex items-center justify-center">
              <span className="font-heading font-extrabold text-lg sm:text-2xl lg:text-3xl tracking-tight text-[#FF9A00] leading-none">
                Ai
              </span>
            </div>
          </div>
        </div>

        {/* 3. Adobe After Effects (Ae) — Lower Left edge/margin, subtle depth blur */}
        <div className="absolute bottom-3 left-[3%] sm:bottom-5 sm:left-[2.5%] lg:bottom-7 lg:left-[2%] animate-float-adobe-3 opacity-[0.13] blur-[0.75px]">
          <div className="relative w-14 h-14 sm:w-20 sm:h-20 lg:w-24 lg:h-24 flex items-center justify-center">
            <div className="relative w-full h-full rounded-2xl bg-[#00005B] border-2 sm:border-[2.5px] border-[#9999FF] shadow-[0_12px_28px_rgba(23,17,13,0.16)] flex items-center justify-center">
              <span className="font-heading font-extrabold text-xl sm:text-3xl lg:text-4xl tracking-tight text-[#9999FF] leading-none">
                Ae
              </span>
            </div>
          </div>
        </div>

        {/* 4. Adobe Premiere Pro (Pr) — Bottom Right edge/margin, deeper field blur + orange halo */}
        <div className="absolute bottom-4 right-[4%] sm:bottom-5 sm:right-[3%] lg:bottom-7 lg:right-[2.5%] animate-float-adobe-4 opacity-[0.14] blur-[1px]">
          <div className="relative w-14 h-14 sm:w-18 sm:h-18 lg:w-22 lg:h-22 flex items-center justify-center">
            <div className="absolute -inset-2.5 rounded-full bg-[#FFAA0A]/35 blur-xl" />
            <div className="relative w-full h-full rounded-2xl bg-[#00005B] border-2 sm:border-[2.5px] border-[#9999FF] shadow-[0_12px_28px_rgba(23,17,13,0.16)] flex items-center justify-center">
              <span className="font-heading font-extrabold text-xl sm:text-2xl lg:text-3xl tracking-tight text-[#9999FF] leading-none">
                Pr
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Compact Section Header */}
        <div className="space-y-3 mb-10 sm:mb-12 text-left">
          <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFAA0A]" />
            <span>02. SPECIALIZATIONS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17110D] tracking-tight">
            My <span className="text-[#FFAA0A]">Skills</span>
          </h2>
        </div>

        {/* 1. MAIN DESIGN SKILLS (5 Compact Cards) */}
        <div className="mb-6 sm:mb-8">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375] mb-3.5">
            Core Design Skills
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {mainDesignSkills.map((skill) => {
              const Icon = skill.icon;
              return (
                <div
                  key={skill.name}
                  className="group bg-white border border-[#E6E2D3] hover:border-[#FFAA0A] rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#FFAA0A]/10 flex sm:flex-col items-center sm:items-start justify-between gap-3.5 sm:gap-5 min-w-0"
                >
                  <div className="flex items-center justify-between sm:w-full shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF6E5] text-[#FFAA0A] group-hover:bg-[#FFAA0A] group-hover:text-[#17110D] transition-colors duration-200 flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <span className="hidden sm:inline text-[11px] font-mono font-bold text-[#A8A190]">
                      {skill.number}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-bold text-[#17110D] group-hover:text-[#FFAA0A] transition-colors leading-snug flex-1 sm:flex-initial">
                    {skill.name}
                  </h3>

                  <span className="sm:hidden text-[11px] font-mono font-bold text-[#A8A190] shrink-0">
                    {skill.number}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. SOFTWARE SKILLS & 3. ADDITIONAL SKILLS (Compact Side-by-Side Row) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Software Skills */}
          <div className="md:col-span-7 bg-white border border-[#E6E2D3] rounded-2xl p-5 sm:p-6">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375] mb-3.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFAA0A]" />
              <span>Software Skills</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {softwareSkills.map((software) => (
                <div
                  key={software.name}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] hover:border-[#FFAA0A] transition-colors text-xs sm:text-[13px] font-semibold text-[#17110D]"
                >
                  {software.isBlender ? (
                    <span className="w-5 h-5 rounded-md bg-white border border-[#E6E2D3] flex items-center justify-center shrink-0 p-0.5">
                      <BlenderLogo className="w-full h-full" />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-md bg-[#FFAA0A] text-[#17110D] font-mono font-extrabold text-[10px] flex items-center justify-center shrink-0">
                      {software.code}
                    </span>
                  )}
                  <span>{software.name}</span>
                  {software.category && (
                    <span className="text-[10px] sm:text-[11px] font-mono font-medium text-[#8C8375] border-l border-[#E6E2D3] pl-2">
                      {software.category}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Additional Skills */}
          <div className="md:col-span-5 bg-white border border-[#E6E2D3] rounded-2xl p-5 sm:p-6">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375] mb-3.5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFAA0A]" />
              <span>Additional Skills</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {additionalSkills.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.name}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] hover:border-[#FFAA0A] transition-colors text-xs sm:text-[13px] font-semibold text-[#17110D]"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#FFAA0A] shrink-0" />
                    <span>{item.name}</span>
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
