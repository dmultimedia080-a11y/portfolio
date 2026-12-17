import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BlenderProject } from '../types/index.ts';

interface BlenderVideoModalProps {
  project: BlenderProject | null;
  projects: BlenderProject[];
  onClose: () => void;
  onSelectProject: (project: BlenderProject) => void;
}

function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function BlenderVideoModal({
  project,
  projects,
  onClose,
  onSelectProject,
}: BlenderVideoModalProps) {
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;

  const goToPrev = () => {
    if (currentIndex === -1 || projects.length <= 1) return;
    onSelectProject(projects[(currentIndex - 1 + projects.length) % projects.length]);
  };

  const goToNext = () => {
    if (currentIndex === -1 || projects.length <= 1) return;
    onSelectProject(projects[(currentIndex + 1) % projects.length]);
  };

  // Reset player state when switching videos
  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
  }, [project?.id]);

  // Lock page scroll while modal is open
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [project]);

  // Sync fullscreen change listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
    } else {
      vid.pause();
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const toggleFullscreen = async () => {
    const container = playerContainerRef.current;
    const vid = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container?.requestFullscreen) {
        await container.requestFullscreen();
      } else if (vid?.webkitEnterFullscreen) {
        vid.webkitEnterFullscreen();
      }
    } catch {
      // Fullscreen denied or unsupported
    }
  };

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!document.fullscreenElement) onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight' && projects.length > 1) {
        goToNext();
      } else if (e.key === 'ArrowLeft' && projects.length > 1) {
        goToPrev();
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, currentIndex, projects]);

  if (!project) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#17110D] border border-[#33261E] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[94vh] flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#2B231D] bg-[#120D0A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[11px] sm:text-xs font-mono font-bold text-[#17110D] uppercase tracking-wider px-2.5 sm:px-3 py-1 rounded-full bg-[#FFAA0A] shrink-0">
              Blender 3D
            </span>
            <span className="text-xs font-mono text-[#C4BFAC] uppercase truncate">
              {project.mimeType === 'video/webm' ? 'WEBM' : 'MP4'} Animation
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer shrink-0"
            aria-label="Close video player"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Theater & Details */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5">
          <div
            ref={playerContainerRef}
            className="relative w-full rounded-2xl overflow-hidden bg-black border border-[#33261E] group"
          >
            <video
              ref={videoRef}
              key={project.videoUrl}
              src={project.videoUrl}
              poster={project.thumbnailUrl || undefined}
              autoPlay
              loop
              playsInline
              controls
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={() => {
                if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
              }}
              onLoadedMetadata={() => {
                if (videoRef.current) setDuration(videoRef.current.duration);
              }}
              className="w-full max-h-[62vh] object-contain bg-black mx-auto block"
            />

            {/* Quick Prev / Next Overlays */}
            {projects.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrev}
                  className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/65 hover:bg-[#FFAA0A] text-white hover:text-[#17110D] backdrop-blur-md transition-colors border border-white/15 cursor-pointer opacity-0 group-hover:opacity-100"
                  aria-label="Previous animation"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/65 hover:bg-[#FFAA0A] text-white hover:text-[#17110D] backdrop-blur-md transition-colors border border-white/15 cursor-pointer opacity-0 group-hover:opacity-100"
                  aria-label="Next animation"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Custom Playback & Fullscreen Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#201813] border border-[#33261E]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <span className="text-xs font-mono text-[#C4BFAC] tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Interactive Scrub Bar */}
            <div className="flex-1 min-w-[140px] flex items-center">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.05}
                value={currentTime}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (videoRef.current) {
                    videoRef.current.currentTime = next;
                    setCurrentTime(next);
                  }
                }}
                aria-label="Seek video timeline"
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#FFAA0A]"
                style={{
                  background: `linear-gradient(to right, #FFAA0A ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/10 hover:bg-[#FFAA0A] text-white hover:text-[#17110D] transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize className="w-3.5 h-3.5" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize className="w-3.5 h-3.5" />
                  <span>Fullscreen</span>
                </>
              )}
            </button>
          </div>

          {/* Project Info */}
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {project.title}
            </h3>
            <p className="text-sm sm:text-base text-[#C4BFAC] leading-relaxed">
              {project.description}
            </p>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-[#2B231D] bg-[#120D0A] flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-[#C4BFAC]">
            Animation {currentIndex + 1} of {projects.length}
          </span>

          <div className="flex items-center gap-2">
            {projects.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrev}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-white/10 hover:bg-[#FFAA0A] hover:text-[#17110D] rounded-full transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-white/10 hover:bg-[#FFAA0A] hover:text-[#17110D] rounded-full transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-[#17110D] bg-[#FFAA0A] hover:bg-[#FFB72B] rounded-full transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
