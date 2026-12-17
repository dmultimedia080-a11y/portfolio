/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar.tsx';
import Hero from './components/Hero.tsx';
import About from './components/About.tsx';
import Skills from './components/Skills.tsx';
import CreativeWorks from './components/CreativeWorks.tsx';
import BlenderProjects from './components/BlenderProjects.tsx';
import VideoEditing from './components/VideoEditing.tsx';
import WebProjects from './components/WebProjects.tsx';
import Contact from './components/Contact.tsx';
import Footer from './components/Footer.tsx';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const handleScrollSpy = () => {
      const sections = ['home', 'about', 'skills', 'creative-works', 'blender-projects', 'video-editing', 'web-projects', 'contact'];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F3E9] text-[#17110D] flex flex-col font-sans selection:bg-[#FFAA0A]/40 selection:text-[#17110D]">
      {/* Sticky Top Navbar */}
      <Navbar activeSection={activeSection} />

      {/* Main Content Sections */}
      <main className="flex-grow">
        {/* Hero Section with 3D Abstract Canvas */}
        <Hero />

        {/* About Me Section */}
        <About />

        {/* Skills & Disciplines Section */}
        <Skills />

        {/* My Creative Works Gallery */}
        <CreativeWorks />

        {/* 3D Projects & Blender Animations */}
        <BlenderProjects />

        {/* Video Editing Projects */}
        <VideoEditing />

        {/* My Web Projects */}
        <WebProjects />

        {/* Contact: Let's Create Something Together */}
        <Contact />
      </main>

      {/* Dignified Clean Footer */}
      <Footer />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
