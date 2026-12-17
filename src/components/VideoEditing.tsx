import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Film, Maximize, Pause, Play } from 'lucide-react';

const VIDEO_SRC = '/assets/aistudio/kaziranga_8530e4d5.mp4';
const POSTER_SRC = '/assets/aistudio/kaziranga_poster.jpg';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function VideoEditing() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState('');

  // Ensure duration is read even if metadata was cached before hydration
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.readyState >= 1 && Number.isFinite(vid.duration) && vid.duration > 0) {
      setDuration(vid.duration);
    }
  }, []);

  const handleTogglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    setLoadError('');

    if (vid.paused || vid.ended) {
      try {
        await vid.play();
        setHasStarted(true);
      } catch {
        setLoadError('Unable to start playback automatically. Please press play on the video bar.');
      }
    } else {
      vid.pause();
    }
  };

  const handleFullscreen = async () => {
    const vid = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!vid) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (vid.requestFullscreen) {
        await vid.requestFullscreen();
      } else if (vid.webkitEnterFullscreen) {
        vid.webkitEnterFullscreen();
      }
    } catch {
      // Fullscreen unsupported or blocked
    }
  };

  return (
    <section
      id="video-editing"
      className="py-20 sm:py-24 relative overflow-hidden bg-[#17110D] text-white"
    >
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient orange glow */}
      <div className="absolute top-1/4 right-1/4 w-[480px] h-[380px] bg-[#FFAA0A]/12 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[420px] h-[360px] bg-[#FFB72B]/8 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="space-y-3 max-w-2xl text-left mb-10 sm:mb-14">
          <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FFAA0A] shadow-[0_0_8px_rgba(255,170,10,0.8)]" />
            <span>VIDEO EDITING SHOWCASE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
            Video <span className="text-[#FFAA0A]">Editing</span>
          </h2>

          <p className="text-base sm:text-lg text-[#C4BFAC] font-medium leading-relaxed">
            Cinematic storytelling, seamless pacing, motion graphics, and sound design.
          </p>
        </div>

        {/* Featured Video Editing Showcase Card */}
        <div className="bg-[#201813] border border-[#33261E] hover:border-[#FFAA0A]/75 rounded-[28px] sm:rounded-[34px] p-4 sm:p-6 lg:p-8 shadow-2xl shadow-black/40 transition-all duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
            {/* Premium Video Player Container (Exact 3:2 aspect ratio to avoid black bars) */}
            <div className="lg:col-span-8">
              <div className="relative aspect-[3/2] w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-[#120D0A] border border-[#33261E] shadow-xl group">
                <video
                  ref={videoRef}
                  controls
                  autoPlay={false}
                  playsInline
                  preload="metadata"
                  poster={POSTER_SRC}
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                  }}
                  onDurationChange={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                  }}
                  onPlay={() => {
                    setHasStarted(true);
                    setIsPlaying(true);
                    setLoadError('');
                  }}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onError={() => {
                    setLoadError('Video failed to load. Please refresh or try again.');
                  }}
                  className="w-full h-full object-contain bg-black block"
                >
                  <source src={VIDEO_SRC} type="video/mp4" />
                  Your browser does not support HTML5 MP4 video playback.
                </video>

                {/* Non-blocking Top Badges */}
                {!isPlaying && (
                  <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#17110D] px-3 py-1 rounded-full bg-[#FFAA0A] shadow-lg">
                      <Film className="w-3.5 h-3.5" />
                      <span>Featured Edit</span>
                    </span>

                    {duration > 0 && (
                      <span className="text-[11px] font-mono font-semibold text-white/95 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15">
                        MP4 · {formatTime(duration)}
                      </span>
                    )}
                  </div>
                )}

                {/* Center Play Trigger Before First Playback (never blocks bottom native controls) */}
                {!hasStarted && !isPlaying && (
                  <button
                    type="button"
                    onClick={() => void handleTogglePlay()}
                    aria-label="Play Creative Video Editing video"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] flex items-center justify-center shadow-[0_0_40px_rgba(255,170,10,0.6)] hover:scale-110 transition-transform duration-200 border-4 border-white/30 cursor-pointer"
                  >
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                  </button>
                )}
              </div>

              {loadError && (
                <p className="mt-2.5 text-xs font-mono text-amber-400">
                  {loadError}
                </p>
              )}
            </div>

            {/* Project Details Column */}
            <div className="lg:col-span-4 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFAA0A]/15 border border-[#FFAA0A]/35 text-[#FFAA0A] text-xs font-mono font-bold uppercase tracking-wider">
                <Clapperboard className="w-3.5 h-3.5" />
                <span>Documentary &amp; Motion Edit</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                  Creative Video Editing
                </h3>
                <p className="text-sm sm:text-base text-[#C4BFAC] leading-relaxed">
                  A collection of my video editing work, showcasing creative storytelling, transitions and visual effects.
                </p>
              </div>

              {/* Workflow & Craft Tags */}
              <div className="pt-4 border-t border-[#33261E] space-y-2.5">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8C8375]">
                  Editing Workflow &amp; Focus
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Adobe Premiere Pro',
                    'Adobe After Effects',
                    'Map & Motion Transitions',
                    'Visual Storytelling',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-xs font-mono font-medium text-[#FAF8F2] bg-[#17110D] border border-[#33261E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void handleTogglePlay()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] shadow-lg shadow-[#FFAA0A]/25 transition-all cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pause Video</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{hasStarted ? 'Resume Video' : 'Play Video'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleFullscreen()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                >
                  <Maximize className="w-3.5 h-3.5 text-[#FFAA0A]" />
                  <span>Fullscreen</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
