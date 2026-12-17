import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
}

export default function Navbar({ activeSection }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Works', href: '#creative-works' },
    { label: '3D Works', href: '#blender-projects' },
    { label: 'Video Editing', href: '#video-editing' },
    { label: 'Web Projects', href: '#web-projects' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-4 z-50 w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Clean rounded black navigation bar */}
      <div
        className={`w-full rounded-full transition-all duration-300 px-4 sm:px-6 py-2.5 sm:py-3 bg-[#17110D] border border-[#2B231D] shadow-2xl flex items-center justify-between gap-3 md:gap-8 ${
          isScrolled ? 'shadow-black/25 py-2 sm:py-2.5' : 'py-3 sm:py-3.5'
        }`}
      >
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#home"
          onClick={(e) => handleScrollTo(e, '#home')}
          className="text-sm sm:text-lg font-extrabold tracking-tight text-white hover:text-[#FFAA0A] transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span className="font-heading tracking-wider">NABAJIT KALITA</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#FFAA0A]" />
          <span className="hidden sm:inline text-xs font-normal text-[#C4BFAC] font-mono pl-1 border-l border-white/10">
            Designer
          </span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-[#FAF8F2]/80">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.substring(1);
            return (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 relative text-xs tracking-wide ${
                  isActive ? 'text-[#FFAA0A] font-semibold' : 'text-[#FAF8F2]/80 hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-[#FFAA0A] rounded-full" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action - Vibrant Orange Pill Button */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            onClick={(e) => handleScrollTo(e, '#contact')}
            className="group inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-[#17110D] bg-[#FFAA0A] rounded-full hover:bg-[#FFB72B] hover:shadow-lg hover:shadow-[#FFAA0A]/30 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0"
          >
            <span>Let's Connect</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
        </div>

        {/* Mobile menu hamburger toggle */}
        <div className="flex md:hidden items-center gap-2">
          <a
            href="#contact"
            onClick={(e) => handleScrollTo(e, '#contact')}
            className="px-3.5 py-1.5 text-xs font-bold text-[#17110D] bg-[#FFAA0A] rounded-full hover:bg-[#FFB72B] transition-colors"
          >
            Connect
          </a>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#FFAA0A]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 bg-[#17110D] border border-[#2B231D] rounded-3xl p-5 shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col gap-3 text-sm font-medium">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className={`transition-colors py-1.5 px-2 rounded-lg ${
                  activeSection === link.href.substring(1)
                    ? 'text-[#FFAA0A] font-semibold bg-white/5'
                    : 'text-[#FAF8F2]/80 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 border-t border-white/10 mt-1">
              <a
                href="#contact"
                onClick={(e) => handleScrollTo(e, '#contact')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-[#17110D] bg-[#FFAA0A] rounded-full shadow-md"
              >
                <span>Let's Connect</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
