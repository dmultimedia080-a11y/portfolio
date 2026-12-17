import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Box,
  Maximize2,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { ADMIN_EMAIL, auth } from '../firebase.ts';
import {
  BUILT_IN_BLENDER_PROJECTS,
  deleteBlenderProject,
  subscribeBlenderProjects,
} from '../services/blenderService.ts';
import { BlenderProject } from '../types/index.ts';
import BlenderStudioModal from './BlenderStudioModal.tsx';
import BlenderVideoModal from './BlenderVideoModal.tsx';

export default function BlenderProjects() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [projects, setProjects] = useState<BlenderProject[]>(BUILT_IN_BLENDER_PROJECTS);
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);
  const [activeModalProject, setActiveModalProject] = useState<BlenderProject | null>(null);

  const [studioOpen, setStudioOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<BlenderProject | null>(null);

  const isAdmin = Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const unsubscribe = subscribeBlenderProjects(
      isAdmin,
      (loaded) => {
        setProjects(loaded);
      },
      () => {
        // Keep built-in showcase visible if offline or network blocked
      }
    );
    return unsubscribe;
  }, [authReady, isAdmin]);

  // Visible cards for gallery (admins see drafts too, excluding hidden ones unless opened in Manage Library)
  const visibleProjects = projects.filter((p) => !p.isHidden && (p.published || isAdmin));

  const handleOpenFullscreenModal = (project: BlenderProject) => {
    setPlayingCardId(null);
    setActiveModalProject(project);
  };

  const handleEditProject = (project: BlenderProject) => {
    setEditingProject(project);
    setStudioOpen(true);
  };

  const handleDeleteProject = async (project: BlenderProject) => {
    try {
      await deleteBlenderProject(project);
      if (playingCardId === project.id) setPlayingCardId(null);
      if (activeModalProject?.id === project.id) setActiveModalProject(null);
    } catch {
      // handled in service / console
    }
  };

  return (
    <section
      id="blender-projects"
      className="py-20 sm:py-24 relative overflow-hidden bg-[#F5F3E9] text-[#17110D]"
    >
      {/* Thin orange top divider */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFAA0A] to-transparent opacity-80" />

      {/* Subtle ambient warm glow */}
      <div className="absolute top-1/3 left-10 w-72 h-72 sm:w-96 sm:h-96 bg-[#FFAA0A]/12 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-72 h-72 sm:w-96 sm:h-96 bg-[#D97706]/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div className="space-y-3 max-w-2xl text-left">
            <div className="text-xs font-mono font-bold tracking-widest text-[#FFAA0A] uppercase flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#FFAA0A]" />
              <span>04. 3D ANIMATION &amp; RENDERING</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17110D] tracking-tight">
              3D Projects &amp; <span className="text-[#FFAA0A]">Blender Animations</span>
            </h2>

            <p className="text-base sm:text-lg text-[#524941] font-medium leading-relaxed">
              Exploring 3D Modeling, Creative Rendering &amp; Animation.
            </p>
          </div>

          {/* Admin Upload / Studio Button */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setStudioOpen(true);
              }}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#17110D] hover:bg-[#FFAA0A] text-white hover:text-[#17110D] shadow-md shadow-black/10 transition-all duration-200 cursor-pointer"
            >
              {isAdmin ? (
                <>
                  <Plus className="w-4 h-4 text-[#FFAA0A] group-hover:text-[#17110D]" />
                  <span>Upload 3D Videos</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5 text-[#FFAA0A] group-hover:text-[#17110D]" />
                  <span>Manage 3D Videos</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Responsive Video Gallery Grid */}
        {visibleProjects.length === 0 ? (
          <div className="bg-white border border-[#E6E2D3] rounded-3xl p-10 sm:p-14 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF6E5] text-[#FFAA0A] mx-auto flex items-center justify-center">
              <Box className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-extrabold text-[#17110D]">
                No Blender Animations Published Yet
              </h3>
              <p className="text-sm text-[#524941]">
                Use the 3D Upload Studio to upload MP4 or WebM renders directly from your computer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add First 3D Animation</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {visibleProjects.map((project) => {
              const isPlayingInline = playingCardId === project.id;

              return (
                <article
                  key={project.id}
                  className="group bg-white border border-[#E6E2D3] hover:border-[#FFAA0A] rounded-3xl overflow-hidden shadow-sm hover:shadow-[0_20px_50px_rgba(255,170,10,0.16)] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
                >
                  {/* Video Thumbnail / Inline Player Area */}
                  <div className="relative aspect-video w-full bg-[#120D0A] overflow-hidden">
                    {isPlayingInline ? (
                      <video
                        src={project.videoUrl}
                        poster={project.thumbnailUrl || undefined}
                        controls
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setPlayingCardId(project.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPlayingCardId(project.id);
                          }
                        }}
                        aria-label={`Play ${project.title}`}
                        className="relative w-full h-full cursor-pointer"
                      >
                        {project.thumbnailUrl ? (
                          <img
                            src={project.thumbnailUrl}
                            alt={project.title}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        ) : (
                          <video
                            src={project.videoUrl}
                            preload="metadata"
                            muted
                            playsInline
                            onLoadedMetadata={(e) => {
                              const vid = e.currentTarget;
                              if (Number.isFinite(vid.duration) && vid.duration > 0.6) {
                                vid.currentTime = Math.min(1.2, vid.duration * 0.45);
                              }
                            }}
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] pointer-events-none"
                          />
                        )}

                        {/* Subtle Dark Bottom Scrim */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />

                        {/* Central Play Button */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FFAA0A]/95 group-hover:bg-[#FFAA0A] text-[#17110D] flex items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.45)] group-hover:scale-110 transition-transform duration-200">
                            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5" />
                          </div>
                        </div>

                        {/* Top Left Format / Status Badge */}
                        <div className="absolute top-3.5 left-3.5 z-10 flex items-center gap-1.5">
                          <span className="text-[11px] font-mono font-bold text-[#17110D] px-3 py-1 rounded-full bg-[#FFAA0A] shadow-md">
                            Blender 3D
                          </span>
                          {!project.published && (
                            <span className="text-[10px] font-mono font-bold text-white px-2.5 py-1 rounded-full bg-amber-600/90 shadow-md">
                              Draft
                            </span>
                          )}
                        </div>

                        {/* Top Right Duration & Format Pill */}
                        <div className="absolute top-3.5 right-3.5 z-10">
                          <span className="text-[10px] font-mono font-semibold text-white/95 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 uppercase">
                            {project.mimeType === 'video/webm' ? 'WEBM' : 'MP4'}
                            {project.durationLabel ? ` · ${project.durationLabel}` : ''}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Details & Actions */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-grow space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#17110D] group-hover:text-[#D97706] transition-colors tracking-tight leading-snug">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#524941] leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    </div>

                    {/* Footer Controls */}
                    <div className="pt-3.5 border-t border-[#E6E2D3] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPlayingCardId(isPlayingInline ? null : project.id)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] text-[#17110D] border border-[#E6E2D3] transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>{isPlayingInline ? 'Reset Cover' : 'Play Here'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenFullscreenModal(project)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#17110D] hover:bg-[#FFAA0A] text-white hover:text-[#17110D] transition-colors cursor-pointer"
                          title="Open theater player & fullscreen"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>Fullscreen</span>
                        </button>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditProject(project)}
                            className="p-2 rounded-full bg-[#FAF8F2] hover:bg-[#FFAA0A] text-[#17110D] border border-[#E6E2D3] transition-colors cursor-pointer"
                            title="Edit 3D project"
                            aria-label={`Edit ${project.title}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(project)}
                            className="p-2 rounded-full bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 transition-colors cursor-pointer"
                            title="Delete 3D project"
                            aria-label={`Delete ${project.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Theater & Fullscreen Video Lightbox */}
      <BlenderVideoModal
        project={activeModalProject}
        projects={visibleProjects}
        onClose={() => setActiveModalProject(null)}
        onSelectProject={(proj) => setActiveModalProject(proj)}
      />

      {/* Admin Upload & Management Studio */}
      <BlenderStudioModal
        isOpen={studioOpen}
        user={user}
        isAdmin={isAdmin}
        projects={projects}
        editingProject={editingProject}
        onClose={() => {
          setStudioOpen(false);
          setEditingProject(null);
        }}
        onClearEditing={() => setEditingProject(null)}
        onSelectEdit={(proj) => setEditingProject(proj)}
      />
    </section>
  );
}
