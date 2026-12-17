import { ArrowUp, Mail, Instagram } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Works', href: '#creative-works' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <footer className="border-t border-[#33261E] bg-[#17110D] py-14 relative z-10 text-[#C4BFAC] text-xs">
      {/* Thin orange accent line on top */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-10 border-b border-[#33261E]">
          {/* Brand & Title */}
          <div className="space-y-1.5 text-center md:text-left">
            <a
              href="#home"
              className="text-base font-extrabold text-white tracking-wider font-heading hover:text-[#FFAA0A] transition-colors flex items-center gap-2 justify-center md:justify-start"
            >
              <span>NABAJIT KALITA</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFAA0A]" />
            </a>
            <div className="text-[#C4BFAC] font-mono text-xs">
              Multimedia Designer · Visual Design, Motion & Digital Experiences
            </div>
          </div>

          {/* Clean Nav Links */}
          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#C4BFAC] font-medium">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-[#FFAA0A] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social / Direct Channels */}
          <div className="flex items-center gap-3">
            <a
              href="mailto:nabajitkalita805@gmail.com"
              className="p-2.5 rounded-full bg-[#201813] hover:bg-[#FFAA0A] text-[#FAF8F2] hover:text-[#17110D] border border-[#33261E] transition-all"
              title="Send email to nabajitkalita805@gmail.com"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href="https://www.instagram.com/_naba_jit_kalita_/"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-full bg-[#201813] hover:bg-[#FFAA0A] text-[#FAF8F2] hover:text-[#17110D] border border-[#33261E] transition-all"
              title="Instagram profile"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <button
              onClick={scrollToTop}
              className="p-2.5 rounded-full bg-[#201813] hover:bg-[#FFAA0A] text-[#FAF8F2] hover:text-[#17110D] border border-[#33261E] transition-all cursor-pointer"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Bar with Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[#8C8375] text-[11px] font-mono">
          <div>
            © {new Date().getFullYear()} Nabajit Kalita. All rights reserved.
          </div>
          <div className="flex items-center gap-2">
            <span>Portfolio & Creative Practice</span>
            <span className="text-[#FFAA0A]">·</span>
            <span>Multimedia Design</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
