import { useState } from 'react';
import { Mail, Instagram, Copy, Check, Send, ArrowUpRight } from 'lucide-react';

export default function Contact() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copiedMessage, setCopiedMessage] = useState(false);

  const emailAddress = 'nabajitkalita805@gmail.com';
  const instagramUrl = 'https://www.instagram.com/_naba_jit_kalita_/';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleCopyMessage = async () => {
    const fullText = `From: ${senderName || 'Anonymous'} (${senderEmail || 'Not provided'})\nSubject: ${subject || 'Portfolio Inquiry'}\n\n${message}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // fallback
    }
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(subject || 'Creative Collaboration Inquiry');
    const mailBody = encodeURIComponent(
      `Hi Nabajit,\n\n${message}\n\nBest regards,\n${senderName || 'A Visitor'}\n${senderEmail}`
    );
    window.location.href = `mailto:${emailAddress}?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-[#F5F3E9] text-[#17110D]">
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient warm glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#FFAA0A]/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with exact requested text */}
        <div className="space-y-4 mb-16 text-left max-w-3xl">
          <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFAA0A]" />
            <span>05. GET IN TOUCH</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17110D] tracking-tight">
            Let's Create <span className="text-[#FFAA0A]">Something Together</span>
          </h2>
          <p className="text-base sm:text-lg text-[#524941] leading-relaxed">
            Have an idea or want to connect? Feel free to reach out.
          </p>
        </div>

        {/* Contact Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Communication Cards */}
          <div className="lg:col-span-5 space-y-5">
            {/* Direct Email Card (White Service Card with Orange Accents) */}
            <div className="bg-white border border-[#E6E2D3] hover:border-[#FFAA0A] rounded-3xl p-7 shadow-sm hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3.5 rounded-2xl bg-[#FFF6E5] text-[#FFAA0A] group-hover:bg-[#FFAA0A] group-hover:text-[#17110D] transition-colors">
                  <Mail className="w-6 h-6" />
                </div>
                <button
                  onClick={handleCopyEmail}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] text-[#17110D] transition-colors cursor-pointer border border-[#E6E2D3]"
                  title="Copy email to clipboard"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#FFAA0A]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs font-mono font-bold text-[#8C8375] uppercase tracking-wider mb-1">
                Direct Email
              </div>
              <a
                href={`mailto:${emailAddress}`}
                className="text-base sm:text-lg font-bold text-[#17110D] hover:text-[#FFAA0A] transition-colors break-all flex items-center gap-1.5"
              >
                <span>{emailAddress}</span>
                <ArrowUpRight className="w-4 h-4 text-[#FFAA0A] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <p className="text-xs text-[#524941] mt-2">
                Click to open your default email client or use the copy button.
              </p>
            </div>

            {/* Direct Instagram Card */}
            <div className="bg-white border border-[#E6E2D3] hover:border-[#FFAA0A] rounded-3xl p-7 shadow-sm hover:shadow-xl transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3.5 rounded-2xl bg-[#FFF6E5] text-[#FFAA0A] group-hover:bg-[#FFAA0A] group-hover:text-[#17110D] transition-colors">
                  <Instagram className="w-6 h-6" />
                </div>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] text-[#17110D] transition-colors border border-[#E6E2D3]"
                >
                  <span>Visit Profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="text-xs font-mono font-bold text-[#8C8375] uppercase tracking-wider mb-1">
                Instagram
              </div>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-base sm:text-lg font-bold text-[#17110D] hover:text-[#FFAA0A] transition-colors flex items-center gap-1.5"
              >
                <span>@_naba_jit_kalita_</span>
                <ArrowUpRight className="w-4 h-4 text-[#FFAA0A] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
              <p className="text-xs text-[#524941] mt-2">
                Follow my creative experiments, visual WIPs, and design journey.
              </p>
            </div>

            {/* Availability Note */}
            <div className="p-5 rounded-2xl bg-[#FAF8F2] border border-[#E6E2D3] text-xs text-[#524941] space-y-1">
              <div className="font-bold text-[#17110D]">Open to Collaboration & Design Feedback</div>
              <p>
                Interested in creative discussions, constructive design critiques, and exploring upcoming project collaborations.
              </p>
            </div>
          </div>

          {/* Right Column: Direct Message Composer */}
          <div className="lg:col-span-7 bg-white border border-[#E6E2D3] rounded-3xl p-7 sm:p-9 shadow-lg relative overflow-hidden">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-[#17110D] mb-1">
                Send a Direct Message
              </h3>
              <p className="text-xs sm:text-sm text-[#524941]">
                Draft a message below to launch your email client with pre-filled details or copy the drafted text.
              </p>
            </div>

            <form onSubmit={handleSendMail} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-mono font-bold text-[#17110D] mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Alex Sharma"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E6E2D3] text-[#17110D] placeholder-[#A8A190] text-sm focus:outline-none focus:border-[#FFAA0A] focus:ring-1 focus:ring-[#FFAA0A] transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-xs font-mono font-bold text-[#17110D] mb-1.5">
                    Your Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="e.g. alex@example.com"
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E6E2D3] text-[#17110D] placeholder-[#A8A190] text-sm focus:outline-none focus:border-[#FFAA0A] focus:ring-1 focus:ring-[#FFAA0A] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-mono font-bold text-[#17110D] mb-1.5">
                  Subject / Topic
                </label>
                <input
                  id="subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Motion Design Inquiry / Feedback"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E6E2D3] text-[#17110D] placeholder-[#A8A190] text-sm focus:outline-none focus:border-[#FFAA0A] focus:ring-1 focus:ring-[#FFAA0A] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-mono font-bold text-[#17110D] mb-1.5">
                  Your Message
                </label>
                <textarea
                  id="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Hi Nabajit, I came across your portfolio and wanted to reach out regarding..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E6E2D3] text-[#17110D] placeholder-[#A8A190] text-sm focus:outline-none focus:border-[#FFAA0A] focus:ring-1 focus:ring-[#FFAA0A] transition-colors resize-none"
                />
              </div>

              {/* Orange Pill Button Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-bold text-xs text-[#17110D] bg-[#FFAA0A] hover:bg-[#FFB72B] shadow-lg shadow-[#FFAA0A]/30 hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send via Email Client</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  disabled={!message.trim()}
                  className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-full font-bold text-xs border transition-all cursor-pointer ${
                    !message.trim()
                      ? 'opacity-50 cursor-not-allowed border-[#E6E2D3] text-[#A8A190]'
                      : 'border-[#17110D] text-[#17110D] hover:bg-[#17110D] hover:text-[#FFAA0A] bg-transparent'
                  }`}
                >
                  {copiedMessage ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Message Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#FFAA0A]" />
                      <span>Copy Draft</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
