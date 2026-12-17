import { useEffect, useRef, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  Camera,
  CheckCircle2,
  Cloud,
  Film,
  ImagePlus,
  Link as LinkIcon,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase.ts';
import {
  captureVideoFrameAsFile,
  CloudStorageSetupError,
  deleteBlenderProject,
  detectVideoMimeType,
  formatDuration,
  loadMediaHostingSettings,
  saveBlenderProject,
  saveMediaHostingSettings,
  uploadMediaFile,
} from '../services/blenderService.ts';
import { BlenderProject, MediaHostingSettings } from '../types/index.ts';

interface QueuedUploadItem {
  localId: string;
  videoFile: File;
  videoPreviewUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  title: string;
  description: string;
  thumbnailFile: File | null;
  thumbnailPreviewUrl: string;
  durationLabel: string;
  published: boolean;
  status: 'ready' | 'uploading' | 'done' | 'error';
  progress: number;
  errorMsg?: string;
}

interface BlenderStudioModalProps {
  isOpen: boolean;
  user: User | null;
  isAdmin: boolean;
  projects: BlenderProject[];
  editingProject: BlenderProject | null;
  onClose: () => void;
  onClearEditing: () => void;
  onSelectEdit: (project: BlenderProject) => void;
}

function titleFromFileName(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 100);
}

export default function BlenderStudioModal({
  isOpen,
  user,
  isAdmin,
  projects,
  editingProject,
  onClose,
  onClearEditing,
  onSelectEdit,
}: BlenderStudioModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const editVideoRef = useRef<HTMLVideoElement | null>(null);
  const queueRef = useRef<QueuedUploadItem[]>([]);

  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'manage'>('upload');
  const [queue, setQueue] = useState<QueuedUploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isBatchUploading, setIsBatchUploading] = useState(false);

  // URL form state
  const [urlVideoSrc, setUrlVideoSrc] = useState('');
  const [urlThumbSrc, setUrlThumbSrc] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlDescription, setUrlDescription] = useState('');
  const [urlMimeType, setUrlMimeType] = useState<'video/mp4' | 'video/webm'>('video/mp4');
  const [urlPublished, setUrlPublished] = useState(true);
  const [urlSaving, setUrlSaving] = useState(false);
  const [urlError, setUrlError] = useState('');

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPublished, setEditPublished] = useState(true);
  const [editNewVideoFile, setEditNewVideoFile] = useState<File | null>(null);
  const [editNewVideoPreview, setEditNewVideoPreview] = useState('');
  const [editNewThumbFile, setEditNewThumbFile] = useState<File | null>(null);
  const [editNewThumbPreview, setEditNewThumbPreview] = useState('');
  const [editThumbUrlInput, setEditThumbUrlInput] = useState('');
  const [editDurationLabel, setEditDurationLabel] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editProgress, setEditProgress] = useState(0);
  const [editError, setEditError] = useState('');

  // Auth & Cloud Storage Settings
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showStorageSettings, setShowStorageSettings] = useState(false);
  const [hostingSettings, setHostingSettings] = useState<MediaHostingSettings>({
    cloudinaryCloudName: '',
    cloudinaryUploadPreset: '',
  });
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [storageNeedsSetupBanner, setStorageNeedsSetupBanner] = useState(false);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      queueRef.current.forEach((item) => {
        URL.revokeObjectURL(item.videoPreviewUrl);
        if (item.thumbnailPreviewUrl) URL.revokeObjectURL(item.thumbnailPreviewUrl);
      });
    };
  }, []);

  // Lock page scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  // Load media hosting settings when admin signs in
  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    let active = true;
    loadMediaHostingSettings()
      .then((settings) => {
        if (active) setHostingSettings(settings);
      })
      .catch(() => {
        // handled cleanly
      });
    return () => {
      active = false;
    };
  }, [isOpen, isAdmin]);

  // Populate edit form when editingProject changes
  useEffect(() => {
    if (!editingProject) return;
    setEditTitle(editingProject.title);
    setEditDescription(editingProject.description);
    setEditPublished(editingProject.published);
    setEditThumbUrlInput(editingProject.thumbnailUrl);
    setEditDurationLabel(editingProject.durationLabel);
    setEditNewVideoFile(null);
    setEditNewThumbFile(null);
    setEditError('');
    setEditProgress(0);
    setEditNewVideoPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setEditNewThumbPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
  }, [editingProject]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In failed. Please allow popups and try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const addVideoFilesToQueue = (files: FileList | File[]) => {
    const incomingList = Array.from(files);
    const nextItems: QueuedUploadItem[] = [];

    incomingList.forEach((file) => {
      const mimeType = detectVideoMimeType(file.name, file.type);
      if (!mimeType) return;
      nextItems.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        videoFile: file,
        videoPreviewUrl: URL.createObjectURL(file),
        mimeType,
        title: titleFromFileName(file.name) || 'Blender 3D Animation',
        description:
          '3D modeling, lighting, and animation crafted in Blender.',
        thumbnailFile: null,
        thumbnailPreviewUrl: '',
        durationLabel: '',
        published: true,
        status: 'ready',
        progress: 0,
      });
    });

    if (nextItems.length > 0) {
      setQueue((prev) => [...prev, ...nextItems]);
    }
  };

  const updateQueueItem = (localId: string, patch: Partial<QueuedUploadItem>) => {
    setQueue((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const removeQueueItem = (localId: string) => {
    setQueue((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) {
        URL.revokeObjectURL(target.videoPreviewUrl);
        if (target.thumbnailPreviewUrl) URL.revokeObjectURL(target.thumbnailPreviewUrl);
      }
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const handleSelectThumbnailForItem = (localId: string, file: File | null) => {
    if (!file) return;
    const item = queue.find((q) => q.localId === localId);
    if (item?.thumbnailPreviewUrl) URL.revokeObjectURL(item.thumbnailPreviewUrl);
    updateQueueItem(localId, {
      thumbnailFile: file,
      thumbnailPreviewUrl: URL.createObjectURL(file),
    });
  };

  const handleCaptureFrameForItem = async (localId: string, fileName: string) => {
    const videoEl = previewVideoRefs.current[localId];
    if (!videoEl) return;
    try {
      const capturedFile = await captureVideoFrameAsFile(videoEl, fileName);
      handleSelectThumbnailForItem(localId, capturedFile);
    } catch (err) {
      updateQueueItem(localId, {
        errorMsg: err instanceof Error ? err.message : 'Could not capture frame.',
      });
    }
  };

  const uploadSingleQueueItem = async (item: QueuedUploadItem) => {
    if (!item.title.trim() || !item.description.trim()) {
      updateQueueItem(item.localId, {
        status: 'error',
        errorMsg: 'Please enter a project title and short description.',
      });
      return;
    }

    updateQueueItem(item.localId, { status: 'uploading', progress: 2, errorMsg: undefined });

    try {
      const videoUrl = await uploadMediaFile(
        item.videoFile,
        'video',
        hostingSettings,
        (pct) => {
          const weighted = item.thumbnailFile ? Math.round(pct * 0.85) : pct;
          updateQueueItem(item.localId, { progress: Math.max(2, weighted) });
        }
      );

      let thumbnailUrl = '';
      if (item.thumbnailFile) {
        thumbnailUrl = await uploadMediaFile(
          item.thumbnailFile,
          'thumbnail',
          hostingSettings,
          (pct) => {
            updateQueueItem(item.localId, { progress: 85 + Math.round(pct * 0.15) });
          }
        );
      }

      await saveBlenderProject({
        title: item.title,
        description: item.description,
        videoUrl,
        thumbnailUrl,
        mimeType: item.mimeType,
        fileName: item.videoFile.name,
        durationLabel: item.durationLabel,
        published: item.published,
        isHidden: false,
      });

      updateQueueItem(item.localId, { status: 'done', progress: 100 });
    } catch (err) {
      if (err instanceof CloudStorageSetupError) {
        setStorageNeedsSetupBanner(true);
        setShowStorageSettings(true);
      }
      updateQueueItem(item.localId, {
        status: 'error',
        progress: 0,
        errorMsg: err instanceof Error ? err.message : 'Upload failed.',
      });
    }
  };

  const handleUploadAll = async () => {
    const pending = queue.filter((i) => i.status === 'ready' || i.status === 'error');
    if (pending.length === 0) return;
    setIsBatchUploading(true);
    for (const item of pending) {
      await uploadSingleQueueItem(item);
    }
    setIsBatchUploading(false);
  };

  const handlePublishUrlProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');
    if (!urlVideoSrc.trim() || !urlTitle.trim() || !urlDescription.trim()) {
      setUrlError('Please fill in the video URL, title, and short description.');
      return;
    }

    setUrlSaving(true);
    try {
      const inferredName = urlVideoSrc.split('/').pop()?.split('?')[0] || 'blender-animation.mp4';
      await saveBlenderProject({
        title: urlTitle,
        description: urlDescription,
        videoUrl: urlVideoSrc,
        thumbnailUrl: urlThumbSrc,
        mimeType: urlMimeType,
        fileName: inferredName,
        durationLabel: '',
        published: urlPublished,
        isHidden: false,
      });
      setUrlVideoSrc('');
      setUrlThumbSrc('');
      setUrlTitle('');
      setUrlDescription('');
      setActiveTab('manage');
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setUrlSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    setEditError('');
    if (!editTitle.trim() || !editDescription.trim()) {
      setEditError('Title and short description cannot be empty.');
      return;
    }

    setEditSaving(true);
    setEditProgress(5);
    try {
      let finalVideoUrl = editingProject.videoUrl;
      let finalMime = editingProject.mimeType;
      let finalFileName = editingProject.fileName;

      if (editNewVideoFile) {
        finalMime = detectVideoMimeType(editNewVideoFile.name, editNewVideoFile.type) || 'video/mp4';
        finalFileName = editNewVideoFile.name;
        finalVideoUrl = await uploadMediaFile(
          editNewVideoFile,
          'video',
          hostingSettings,
          (pct) => setEditProgress(Math.max(5, Math.round(pct * 0.8)))
        );
      }

      let finalThumbnailUrl = editThumbUrlInput;
      if (editNewThumbFile) {
        finalThumbnailUrl = await uploadMediaFile(
          editNewThumbFile,
          'thumbnail',
          hostingSettings,
          (pct) => setEditProgress(80 + Math.round(pct * 0.2))
        );
      }

      await saveBlenderProject({
        id: editingProject.id,
        title: editTitle,
        description: editDescription,
        videoUrl: finalVideoUrl,
        thumbnailUrl: finalThumbnailUrl,
        mimeType: finalMime,
        fileName: finalFileName,
        durationLabel: editDurationLabel || editingProject.durationLabel,
        published: editPublished,
        isHidden: false,
      });

      onClearEditing();
    } catch (err) {
      if (err instanceof CloudStorageSetupError) {
        setStorageNeedsSetupBanner(true);
        setShowStorageSettings(true);
      }
      setEditError(err instanceof Error ? err.message : 'Could not update project.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleSaveCloudSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg('');
    try {
      await saveMediaHostingSettings(hostingSettings);
      setStorageNeedsSetupBanner(false);
      setSettingsSavedMsg('Cloud media settings saved permanently.');
      setTimeout(() => setSettingsSavedMsg(''), 3500);
    } catch (err) {
      setSettingsSavedMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRestoreBuiltIn = async (project: BlenderProject) => {
    await saveBlenderProject({
      ...project,
      isHidden: false,
      published: true,
    });
  };

  const handleDelete = async (project: BlenderProject) => {
    await deleteBlenderProject(project);
    if (editingProject?.id === project.id) {
      onClearEditing();
    }
  };

  const cloudinaryConfigured =
    Boolean(hostingSettings.cloudinaryCloudName.trim()) &&
    Boolean(hostingSettings.cloudinaryUploadPreset.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#F5F3E9] text-[#17110D] border border-[#E6E2D3] rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[93vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Studio Header */}
        <div className="px-5 sm:px-7 py-4 bg-[#17110D] text-white flex items-center justify-between gap-3 border-b border-[#33261E]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FFAA0A] text-[#17110D] flex items-center justify-center shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold tracking-tight truncate">
                {editingProject ? 'Edit 3D Project' : '3D Animation Upload Studio'}
              </h3>
              <p className="text-[11px] font-mono text-[#C4BFAC] truncate">
                Permanent cloud publishing for live portfolio visitors
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (editingProject) onClearEditing();
              onClose();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6 flex-1">
          {/* Admin Auth Gate */}
          {!user ? (
            <div className="max-w-lg mx-auto my-8 bg-white border border-[#E6E2D3] rounded-3xl p-7 sm:p-9 text-center space-y-5 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF6E5] text-[#FFAA0A] mx-auto flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-[#17110D]">
                  Admin Sign-In Required
                </h4>
                <p className="text-sm text-[#524941] leading-relaxed">
                  Sign in with your Google account (<span className="font-mono font-semibold text-[#17110D]">{ADMIN_EMAIL}</span>) to upload MP4/WebM Blender animations, edit descriptions, upload custom thumbnails, or manage published videos.
                </p>
              </div>
              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {authError}
                </div>
              )}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] font-bold text-sm shadow-lg shadow-[#FFAA0A]/25 transition-all cursor-pointer disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>Sign In with Google</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto my-8 bg-white border border-red-200 rounded-3xl p-7 text-center space-y-4">
              <h4 className="text-lg font-extrabold text-[#17110D]">
                Signed in as {user.email}
              </h4>
              <p className="text-sm text-[#524941]">
                Only the portfolio owner (<span className="font-mono font-semibold">{ADMIN_EMAIL}</span>) can upload or modify live Blender 3D projects.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17110D] text-white text-xs font-bold hover:bg-[#2B231D] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Switch Account</span>
              </button>
            </div>
          ) : (
            <>
              {/* Admin Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E6E2D3] rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-semibold text-[#17110D]">
                    Admin: <span className="font-mono">{user.email}</span>
                  </span>
                  <span className="hidden sm:inline text-[#8C8375]">·</span>
                  <span className="hidden sm:inline font-mono text-[11px] text-[#524941]">
                    Storage: {cloudinaryConfigured ? 'Cloudinary CDN' : 'Firebase Cloud Storage'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowStorageSettings((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] text-[#17110D] border border-[#E6E2D3] transition-colors cursor-pointer"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Cloud Storage Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#524941] hover:text-[#17110D] bg-[#FAF8F2] border border-[#E6E2D3] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Optional Cloud Storage Setup Panel */}
              {showStorageSettings && (
                <form
                  onSubmit={handleSaveCloudSettings}
                  className="bg-white border border-[#FFAA0A] rounded-2xl p-5 space-y-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#FFAA0A] uppercase">
                        <Cloud className="w-4 h-4" />
                        <span>Permanent Video Hosting Setup</span>
                      </div>
                      <p className="text-xs text-[#524941] leading-relaxed">
                        {storageNeedsSetupBanner
                          ? 'Firebase Storage is not yet activated on your Firebase project. Either enable Storage in your Firebase Console OR enter a free Cloudinary Cloud Name & Unsigned Upload Preset below to upload MP4/WebM videos directly from your computer.'
                          : 'Uploads use Firebase Cloud Storage by default. Optionally connect a free Cloudinary Unsigned Preset for instant global CDN video streaming.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowStorageSettings(false)}
                      className="text-xs text-[#8C8375] hover:text-[#17110D] cursor-pointer"
                    >
                      Hide
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono font-bold text-[#17110D] mb-1">
                        Cloudinary Cloud Name (optional)
                      </label>
                      <input
                        type="text"
                        value={hostingSettings.cloudinaryCloudName}
                        onChange={(e) =>
                          setHostingSettings((prev) => ({
                            ...prev,
                            cloudinaryCloudName: e.target.value,
                          }))
                        }
                        placeholder="e.g. nabajit-media"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-xs focus:outline-none focus:border-[#FFAA0A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono font-bold text-[#17110D] mb-1">
                        Unsigned Upload Preset (optional)
                      </label>
                      <input
                        type="text"
                        value={hostingSettings.cloudinaryUploadPreset}
                        onChange={(e) =>
                          setHostingSettings((prev) => ({
                            ...prev,
                            cloudinaryUploadPreset: e.target.value,
                          }))
                        }
                        placeholder="e.g. portfolio_unsigned"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-xs focus:outline-none focus:border-[#FFAA0A]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[11px] text-[#8C8375]">
                      Leave both blank to use Firebase Cloud Storage.
                    </span>
                    <div className="flex items-center gap-3">
                      {settingsSavedMsg && (
                        <span className="text-xs font-semibold text-emerald-700">
                          {settingsSavedMsg}
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="px-4 py-2 rounded-full text-xs font-bold bg-[#17110D] hover:bg-[#FFAA0A] text-white hover:text-[#17110D] transition-colors cursor-pointer"
                      >
                        {savingSettings ? 'Saving...' : 'Save Storage Settings'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* EDIT EXISTING PROJECT FORM */}
              {editingProject ? (
                <form
                  onSubmit={handleSaveEdit}
                  className="bg-white border border-[#E6E2D3] rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E6E2D3]">
                    <div>
                      <h4 className="text-base font-extrabold text-[#17110D]">
                        Editing: {editingProject.title}
                      </h4>
                      <p className="text-xs text-[#524941]">
                        Preview changes and save directly to the live website.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onClearEditing}
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] border border-[#E6E2D3] hover:border-[#17110D] cursor-pointer"
                    >
                      Back to Studio
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    {/* Video Preview */}
                    <div className="lg:col-span-6 space-y-3">
                      <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-[#E6E2D3]">
                        <video
                          ref={editVideoRef}
                          src={editNewVideoPreview || editingProject.videoUrl}
                          poster={editNewThumbPreview || editThumbUrlInput || undefined}
                          controls
                          playsInline
                          onLoadedMetadata={(e) => {
                            const dur = formatDuration(e.currentTarget.duration);
                            if (dur) setEditDurationLabel(dur);
                          }}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Replace Video (MP4/WebM)</span>
                          <input
                            type="file"
                            accept=".mp4,.webm,video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file || !detectVideoMimeType(file.name, file.type)) return;
                              if (editNewVideoPreview) URL.revokeObjectURL(editNewVideoPreview);
                              setEditNewVideoFile(file);
                              setEditNewVideoPreview(URL.createObjectURL(file));
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={async () => {
                            if (!editVideoRef.current) return;
                            try {
                              const captured = await captureVideoFrameAsFile(
                                editVideoRef.current,
                                editingProject.fileName
                              );
                              if (editNewThumbPreview) URL.revokeObjectURL(editNewThumbPreview);
                              setEditNewThumbFile(captured);
                              setEditNewThumbPreview(URL.createObjectURL(captured));
                            } catch (err) {
                              setEditError(
                                err instanceof Error ? err.message : 'Frame capture failed.'
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Capture Frame as Thumbnail</span>
                        </button>
                      </div>
                    </div>

                    {/* Metadata Fields */}
                    <div className="lg:col-span-6 space-y-4">
                      <div>
                        <label className="block text-xs font-mono font-bold text-[#17110D] mb-1">
                          Project Title
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono font-bold text-[#17110D] mb-1">
                          Short Description
                        </label>
                        <textarea
                          rows={3}
                          required
                          maxLength={600}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A] resize-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-bold text-[#17110D]">
                          Custom Thumbnail
                        </label>
                        <div className="flex items-center gap-3">
                          {(editNewThumbPreview || editThumbUrlInput) && (
                            <img
                              src={editNewThumbPreview || editThumbUrlInput}
                              alt="Thumbnail preview"
                              className="w-20 h-12 rounded-lg object-cover border border-[#E6E2D3] shrink-0"
                            />
                          )}
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors">
                            <ImagePlus className="w-3.5 h-3.5" />
                            <span>Upload Thumbnail Image</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                if (editNewThumbPreview) URL.revokeObjectURL(editNewThumbPreview);
                                setEditNewThumbFile(file);
                                setEditNewThumbPreview(URL.createObjectURL(file));
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editPublished}
                          onChange={(e) => setEditPublished(e.target.checked)}
                          className="accent-[#FFAA0A] w-4 h-4"
                        />
                        <span>Published on live website</span>
                      </label>
                    </div>
                  </div>

                  {editError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {editError}
                    </div>
                  )}

                  {editSaving && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono text-[#524941]">
                        <span>Uploading &amp; saving changes...</span>
                        <span>{editProgress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E6E2D3] overflow-hidden">
                        <div
                          className="h-full bg-[#FFAA0A] transition-all duration-200"
                          style={{ width: `${editProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E2D3]">
                    <button
                      type="button"
                      onClick={onClearEditing}
                      className="px-4 py-2.5 rounded-full text-xs font-bold text-[#524941] hover:text-[#17110D] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={editSaving}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] shadow-md cursor-pointer disabled:opacity-60"
                    >
                      {editSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Mode Tabs */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        activeTab === 'upload'
                          ? 'bg-[#17110D] text-[#FFAA0A] shadow-md'
                          : 'bg-white text-[#524941] border border-[#E6E2D3] hover:border-[#FFAA0A]'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload from Computer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('url')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        activeTab === 'url'
                          ? 'bg-[#17110D] text-[#FFAA0A] shadow-md'
                          : 'bg-white text-[#524941] border border-[#E6E2D3] hover:border-[#FFAA0A]'
                      }`}
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                      <span>Add Hosted Video URL</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('manage')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        activeTab === 'manage'
                          ? 'bg-[#17110D] text-[#FFAA0A] shadow-md'
                          : 'bg-white text-[#524941] border border-[#E6E2D3] hover:border-[#FFAA0A]'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Manage Library ({projects.length})</span>
                    </button>
                  </div>

                  {/* TAB 1: UPLOAD FROM COMPUTER */}
                  {activeTab === 'upload' && (
                    <div className="space-y-5">
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          if (e.dataTransfer.files?.length) {
                            addVideoFilesToQueue(e.dataTransfer.files);
                          }
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        className={`rounded-3xl border-2 border-dashed p-7 sm:p-10 text-center transition-all cursor-pointer ${
                          isDragging
                            ? 'border-[#FFAA0A] bg-[#FFF6E5]'
                            : 'border-[#D8D2C0] bg-white hover:border-[#FFAA0A] hover:bg-[#FAF8F2]'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-2xl bg-[#FFF6E5] text-[#FFAA0A] mx-auto mb-3 flex items-center justify-center">
                          <Plus className="w-6 h-6" />
                        </div>
                        <h4 className="text-base font-extrabold text-[#17110D] mb-1">
                          Select or Drag &amp; Drop Blender Videos
                        </h4>
                        <p className="text-xs sm:text-sm text-[#524941] max-w-md mx-auto">
                          Upload multiple <span className="font-mono font-bold text-[#17110D]">MP4</span> or{' '}
                          <span className="font-mono font-bold text-[#17110D]">WebM</span> animations from your computer, preview them, and customize titles &amp; thumbnails before publishing.
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".mp4,.webm,video/mp4,video/webm"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.length) {
                              addVideoFilesToQueue(e.target.files);
                              e.target.value = '';
                            }
                          }}
                        />
                      </div>

                      {/* Batch Queue Preview Cards */}
                      {queue.length > 0 && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <h5 className="text-sm font-extrabold text-[#17110D]">
                              Upload Queue ({queue.length}) — Preview Before Publishing
                            </h5>
                            <button
                              type="button"
                              onClick={handleUploadAll}
                              disabled={
                                isBatchUploading ||
                                !queue.some((i) => i.status === 'ready' || i.status === 'error')
                              }
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] shadow-md cursor-pointer disabled:opacity-50"
                            >
                              {isBatchUploading ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              <span>Upload &amp; Publish All</span>
                            </button>
                          </div>

                          <div className="space-y-4">
                            {queue.map((item) => (
                              <div
                                key={item.localId}
                                className="bg-white border border-[#E6E2D3] rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm"
                              >
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                  {/* Video Preview */}
                                  <div className="lg:col-span-5 space-y-2.5">
                                    <div className="aspect-video rounded-xl overflow-hidden bg-black border border-[#E6E2D3]">
                                      <video
                                        ref={(el) => {
                                          previewVideoRefs.current[item.localId] = el;
                                        }}
                                        src={item.videoPreviewUrl}
                                        poster={item.thumbnailPreviewUrl || undefined}
                                        controls
                                        playsInline
                                        onLoadedMetadata={(e) => {
                                          const dur = formatDuration(e.currentTarget.duration);
                                          if (dur) {
                                            updateQueueItem(item.localId, { durationLabel: dur });
                                          }
                                        }}
                                        className="w-full h-full object-contain"
                                      />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors">
                                        <ImagePlus className="w-3.5 h-3.5" />
                                        <span>
                                          {item.thumbnailFile ? 'Change Thumbnail' : 'Custom Thumbnail'}
                                        </span>
                                        <input
                                          type="file"
                                          accept="image/jpeg,image/png,image/webp"
                                          className="hidden"
                                          onChange={(e) =>
                                            handleSelectThumbnailForItem(
                                              item.localId,
                                              e.target.files?.[0] || null
                                            )
                                          }
                                        />
                                      </label>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleCaptureFrameForItem(item.localId, item.videoFile.name)
                                        }
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors"
                                      >
                                        <Camera className="w-3.5 h-3.5" />
                                        <span>Capture Frame</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* Title / Description / Publish Controls */}
                                  <div className="lg:col-span-7 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-mono text-[#8C8375] truncate">
                                        {item.videoFile.name} ·{' '}
                                        {(item.videoFile.size / (1024 * 1024)).toFixed(1)} MB
                                        {item.durationLabel ? ` · ${item.durationLabel}` : ''}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => removeQueueItem(item.localId)}
                                        className="text-xs text-[#8C8375] hover:text-red-600 cursor-pointer"
                                        aria-label="Remove from queue"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>

                                    <input
                                      type="text"
                                      maxLength={120}
                                      value={item.title}
                                      onChange={(e) =>
                                        updateQueueItem(item.localId, { title: e.target.value })
                                      }
                                      placeholder="Project title"
                                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm font-semibold focus:outline-none focus:border-[#FFAA0A]"
                                    />

                                    <textarea
                                      rows={2}
                                      maxLength={600}
                                      value={item.description}
                                      onChange={(e) =>
                                        updateQueueItem(item.localId, {
                                          description: e.target.value,
                                        })
                                      }
                                      placeholder="Short project description"
                                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-xs focus:outline-none focus:border-[#FFAA0A] resize-none"
                                    />

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                      <div className="flex items-center gap-3">
                                        {item.thumbnailPreviewUrl && (
                                          <img
                                            src={item.thumbnailPreviewUrl}
                                            alt="Selected thumbnail"
                                            className="w-14 h-9 rounded-lg object-cover border border-[#E6E2D3]"
                                          />
                                        )}
                                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                                          <input
                                            type="checkbox"
                                            checked={item.published}
                                            onChange={(e) =>
                                              updateQueueItem(item.localId, {
                                                published: e.target.checked,
                                              })
                                            }
                                            className="accent-[#FFAA0A] w-4 h-4"
                                          />
                                          <span>Publish immediately</span>
                                        </label>
                                      </div>

                                      {item.status === 'done' ? (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                          <CheckCircle2 className="w-4 h-4" />
                                          <span>Published to Cloud!</span>
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          disabled={item.status === 'uploading' || isBatchUploading}
                                          onClick={() => uploadSingleQueueItem(item)}
                                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#17110D] hover:bg-[#FFAA0A] text-white hover:text-[#17110D] transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          {item.status === 'uploading' ? (
                                            <>
                                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                              <span>Uploading {item.progress}%</span>
                                            </>
                                          ) : (
                                            <>
                                              <Upload className="w-3.5 h-3.5" />
                                              <span>Publish Video</span>
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </div>

                                    {item.status === 'uploading' && (
                                      <div className="w-full h-1.5 rounded-full bg-[#E6E2D3] overflow-hidden">
                                        <div
                                          className="h-full bg-[#FFAA0A] transition-all duration-200"
                                          style={{ width: `${item.progress}%` }}
                                        />
                                      </div>
                                    )}

                                    {item.errorMsg && (
                                      <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                                        {item.errorMsg}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: ADD HOSTED VIDEO URL */}
                  {activeTab === 'url' && (
                    <form
                      onSubmit={handlePublishUrlProject}
                      className="bg-white border border-[#E6E2D3] rounded-3xl p-5 sm:p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <div className="lg:col-span-5">
                          <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-[#E6E2D3] flex items-center justify-center">
                            {urlVideoSrc.trim() ? (
                              <video
                                src={urlVideoSrc}
                                poster={urlThumbSrc || undefined}
                                controls
                                playsInline
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <div className="text-center px-4 text-xs text-[#C4BFAC] font-mono">
                                Paste an MP4/WebM URL to preview before publishing
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="lg:col-span-7 space-y-3">
                          <div>
                            <label className="block text-xs font-mono font-bold mb-1">
                              Hosted Video URL (MP4 / WebM)
                            </label>
                            <input
                              type="url"
                              required
                              value={urlVideoSrc}
                              onChange={(e) => setUrlVideoSrc(e.target.value)}
                              placeholder="https://.../my-blender-animation.mp4"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-mono font-bold mb-1">
                                Format
                              </label>
                              <select
                                value={urlMimeType}
                                onChange={(e) =>
                                  setUrlMimeType(e.target.value as 'video/mp4' | 'video/webm')
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A]"
                              >
                                <option value="video/mp4">MP4 Video</option>
                                <option value="video/webm">WebM Video</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-mono font-bold mb-1">
                                Thumbnail Image URL (optional)
                              </label>
                              <input
                                type="url"
                                value={urlThumbSrc}
                                onChange={(e) => setUrlThumbSrc(e.target.value)}
                                placeholder="https://.../thumbnail.jpg"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-mono font-bold mb-1">
                              Project Title
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={120}
                              value={urlTitle}
                              onChange={(e) => setUrlTitle(e.target.value)}
                              placeholder="e.g. Cyberpunk Alley Lighting Study"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-mono font-bold mb-1">
                              Short Description
                            </label>
                            <textarea
                              rows={2}
                              required
                              maxLength={600}
                              value={urlDescription}
                              onChange={(e) => setUrlDescription(e.target.value)}
                              placeholder="Briefly describe the 3D scene, shaders, or animation workflow."
                              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#E6E2D3] text-sm focus:outline-none focus:border-[#FFAA0A] resize-none"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={urlPublished}
                                onChange={(e) => setUrlPublished(e.target.checked)}
                                className="accent-[#FFAA0A] w-4 h-4"
                              />
                              <span>Publish immediately</span>
                            </label>

                            <button
                              type="submit"
                              disabled={urlSaving}
                              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-[#FFAA0A] hover:bg-[#FFB72B] text-[#17110D] shadow-md cursor-pointer disabled:opacity-60"
                            >
                              {urlSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                              <span>Save 3D Project</span>
                            </button>
                          </div>

                          {urlError && (
                            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                              {urlError}
                            </div>
                          )}
                        </div>
                      </div>
                    </form>
                  )}

                  {/* TAB 3: MANAGE EXISTING LIBRARY */}
                  {activeTab === 'manage' && (
                    <div className="space-y-3">
                      {projects.length === 0 ? (
                        <div className="bg-white border border-[#E6E2D3] rounded-2xl p-8 text-center text-sm text-[#524941]">
                          No 3D animation projects yet. Upload your first MP4 or WebM render!
                        </div>
                      ) : (
                        projects.map((proj) => (
                          <div
                            key={proj.id}
                            className="bg-white border border-[#E6E2D3] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-24 aspect-video rounded-xl overflow-hidden bg-black border border-[#E6E2D3] shrink-0">
                                {proj.thumbnailUrl ? (
                                  <img
                                    src={proj.thumbnailUrl}
                                    alt={proj.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <video
                                    src={`${proj.videoUrl}#t=1.0`}
                                    preload="metadata"
                                    muted
                                    playsInline
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h5 className="text-sm font-extrabold text-[#17110D] truncate">
                                    {proj.title}
                                  </h5>
                                  {proj.isHidden ? (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                                      Hidden
                                    </span>
                                  ) : proj.published ? (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                                      Live
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                                      Draft
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#524941] line-clamp-1 mt-0.5">
                                  {proj.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              {proj.isHidden ? (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreBuiltIn(proj)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Restore</span>
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => onSelectEdit(proj)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FAF8F2] hover:bg-[#FFAA0A] border border-[#E6E2D3] cursor-pointer transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(proj)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 hover:bg-red-600 text-red-700 hover:text-white border border-red-200 cursor-pointer transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
