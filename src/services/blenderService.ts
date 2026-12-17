import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../firebase.ts';
import { BlenderProject, MediaHostingSettings } from '../types/index.ts';

export const BUILT_IN_BLENDER_PROJECTS: BlenderProject[] = [
  {
    id: 'featured-blender-bottle-render',
    title: 'Studio Product Drop — 3D Bottle Animation',
    description:
      '3D product modeling, softbox studio lighting, procedural materials, and smooth keyframed drop-and-settle motion animated in Blender.',
    videoUrl: '/assets/aistudio/blender_81bd8bf2.mp4',
    thumbnailUrl: '',
    mimeType: 'video/mp4',
    fileName: 'blender_81bd8bf2.mp4',
    durationLabel: '0:03',
    published: true,
    isHidden: false,
    ownerId: 'built-in',
    createdAtMs: 1734300000000,
    updatedAtMs: 1734300000000,
    isBuiltIn: true,
  },
];

export class CloudStorageSetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CloudStorageSetupError';
  }
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return cleaned || `proj-${Date.now()}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function detectVideoMimeType(fileName: string, mimeType?: string): 'video/mp4' | 'video/webm' | null {
  const lowerMime = (mimeType || '').toLowerCase();
  const lowerName = fileName.toLowerCase();
  if (lowerMime === 'video/mp4' || lowerName.endsWith('.mp4')) return 'video/mp4';
  if (lowerMime === 'video/webm' || lowerName.endsWith('.webm')) return 'video/webm';
  return null;
}

export function subscribeBlenderProjects(
  isAdmin: boolean,
  onUpdate: (projects: BlenderProject[]) => void,
  onError?: (err: Error) => void
): () => void {
  const colPath = 'blenderProjects';
  const q = isAdmin
    ? query(collection(db, colPath), limit(50))
    : query(collection(db, colPath), where('published', '==', true), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const firestoreMap = new Map<string, BlenderProject>();

      snapshot.docs.forEach((docSnap) => {
        const d = docSnap.data();
        firestoreMap.set(docSnap.id, {
          id: docSnap.id,
          title: typeof d.title === 'string' ? d.title : 'Untitled 3D Project',
          description: typeof d.description === 'string' ? d.description : '',
          videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : '',
          thumbnailUrl: typeof d.thumbnailUrl === 'string' ? d.thumbnailUrl : '',
          mimeType: d.mimeType === 'video/webm' ? 'video/webm' : 'video/mp4',
          fileName: typeof d.fileName === 'string' ? d.fileName : 'render.mp4',
          durationLabel: typeof d.durationLabel === 'string' ? d.durationLabel : '',
          published: Boolean(d.published),
          isHidden: Boolean(d.isHidden),
          ownerId: typeof d.ownerId === 'string' ? d.ownerId : '',
          createdAtMs: toMillis(d.createdAt),
          updatedAtMs: toMillis(d.updatedAt),
          isBuiltIn: docSnap.id === 'featured-blender-bottle-render',
        });
      });

      const merged: BlenderProject[] = [];

      // Merge built-in starter render unless overridden or hidden in Firestore
      for (const builtIn of BUILT_IN_BLENDER_PROJECTS) {
        const override = firestoreMap.get(builtIn.id);
        if (override) {
          if (!override.isHidden || isAdmin) {
            merged.push(override);
          }
          firestoreMap.delete(builtIn.id);
        } else {
          merged.push(builtIn);
        }
      }

      // Add remaining Firestore projects
      firestoreMap.forEach((proj) => {
        if (!proj.isHidden || isAdmin) {
          merged.push(proj);
        }
      });

      merged.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(merged);
    },
    (error) => {
      if (onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
      handleFirestoreError(error, OperationType.LIST, colPath);
    }
  );
}

export interface SaveBlenderProjectInput {
  id?: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  fileName: string;
  durationLabel: string;
  published: boolean;
  isHidden?: boolean;
}

export async function saveBlenderProject(input: SaveBlenderProjectInput): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with your admin Google account first.');
  }

  const projectId = sanitizeId(
    input.id || `blender-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );
  const docPath = `blenderProjects/${projectId}`;
  const docRef = doc(db, 'blenderProjects', projectId);

  const sanitizedTitle = input.title.trim().slice(0, 120);
  const sanitizedDescription = input.description.trim().slice(0, 600);
  const sanitizedVideoUrl = input.videoUrl.trim().slice(0, 2048);
  const sanitizedThumbnailUrl = input.thumbnailUrl.trim().slice(0, 2048);
  const sanitizedFileName = (input.fileName.trim() || 'animation.mp4').slice(0, 255);
  const sanitizedDuration = input.durationLabel.trim().slice(0, 24);

  if (!sanitizedTitle || !sanitizedDescription || !sanitizedVideoUrl) {
    throw new Error('Title, short description, and video source are required.');
  }

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        title: sanitizedTitle,
        description: sanitizedDescription,
        videoUrl: sanitizedVideoUrl,
        thumbnailUrl: sanitizedThumbnailUrl,
        mimeType: input.mimeType,
        fileName: sanitizedFileName,
        durationLabel: sanitizedDuration,
        published: Boolean(input.published),
        isHidden: Boolean(input.isHidden ?? false),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        title: sanitizedTitle,
        description: sanitizedDescription,
        videoUrl: sanitizedVideoUrl,
        thumbnailUrl: sanitizedThumbnailUrl,
        mimeType: input.mimeType,
        fileName: sanitizedFileName,
        durationLabel: sanitizedDuration,
        published: Boolean(input.published),
        isHidden: Boolean(input.isHidden ?? false),
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return projectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteBlenderProject(project: BlenderProject): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with your admin Google account first.');
  }

  const docPath = `blenderProjects/${project.id}`;
  const docRef = doc(db, 'blenderProjects', project.id);

  if (project.isBuiltIn) {
    // Hide the bundled starter video cleanly across all live visitors
    await saveBlenderProject({
      ...project,
      published: true,
      isHidden: true,
    });
    return;
  }

  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function loadMediaHostingSettings(): Promise<MediaHostingSettings> {
  const docPath = 'siteSettings/mediaHosting';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'mediaHosting'));
    if (snap.exists()) {
      const d = snap.data();
      return {
        cloudinaryCloudName:
          typeof d.cloudinaryCloudName === 'string' ? d.cloudinaryCloudName : '',
        cloudinaryUploadPreset:
          typeof d.cloudinaryUploadPreset === 'string' ? d.cloudinaryUploadPreset : '',
      };
    }
    return { cloudinaryCloudName: '', cloudinaryUploadPreset: '' };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function saveMediaHostingSettings(settings: MediaHostingSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with your admin Google account first.');
  }
  const docPath = 'siteSettings/mediaHosting';
  const docRef = doc(db, 'siteSettings', 'mediaHosting');
  const payload = {
    cloudinaryCloudName: settings.cloudinaryCloudName.trim().slice(0, 120),
    cloudinaryUploadPreset: settings.cloudinaryUploadPreset.trim().slice(0, 120),
  };

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...payload,
        ownerId: uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

async function optimizeThumbnailBlob(file: Blob): Promise<Blob> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1280;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url);
          resolve(blob || file);
        },
        'image/jpeg',
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export async function captureVideoFrameAsFile(
  videoEl: HTMLVideoElement,
  baseName: string
): Promise<File> {
  const width = videoEl.videoWidth || 1280;
  const height = videoEl.videoHeight || 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas to capture thumbnail frame.');
  }
  ctx.drawImage(videoEl, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.88)
  );
  if (!blob) {
    throw new Error('Could not extract frame from the video preview.');
  }
  const safeBase = baseName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
  return new File([blob], `${safeBase || 'blender-thumb'}-thumb.jpg`, {
    type: 'image/jpeg',
  });
}

function uploadViaCloudinary(
  file: Blob,
  fileName: string,
  resourceType: 'video' | 'image',
  cloudName: string,
  uploadPreset: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
    const formData = new FormData();
    formData.append('file', file, fileName);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'nabajit-blender-portfolio');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
          onProgress?.(100);
          resolve(parsed.secure_url as string);
        } else {
          reject(
            new Error(
              parsed?.error?.message || `Cloudinary upload failed (${xhr.status}).`
            )
          );
        }
      } catch {
        reject(new Error(`Cloudinary upload failed (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading media to Cloudinary.'));
    };

    xhr.send(formData);
  });
}

function uploadViaFirebaseStorage(
  file: Blob,
  storagePath: string,
  contentType: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, {
      contentType,
      cacheControl: 'public,max-age=31536000',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        const code = (error as { code?: string })?.code || '';
        if (
          code === 'storage/unauthorized' ||
          code === 'storage/bucket-not-found' ||
          code === 'storage/unknown'
        ) {
          reject(
            new CloudStorageSetupError(
              'Firebase Storage needs to be activated in your Firebase Console (or configure free Cloudinary upload below) to host uploaded video files.'
            )
          );
          return;
        }
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function uploadMediaFile(
  file: File,
  kind: 'video' | 'thumbnail',
  hostingSettings: MediaHostingSettings,
  onProgress?: (pct: number) => void
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with your admin Google account first.');
  }

  let uploadBlob: Blob = file;
  let contentType = file.type;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');

  if (kind === 'video') {
    const validMime = detectVideoMimeType(file.name, file.type);
    if (!validMime) {
      throw new Error('Only MP4 and WebM video files are supported.');
    }
    contentType = validMime;
  } else {
    uploadBlob = await optimizeThumbnailBlob(file);
    contentType = uploadBlob.type || 'image/jpeg';
  }

  const useCloudinary =
    Boolean(hostingSettings.cloudinaryCloudName.trim()) &&
    Boolean(hostingSettings.cloudinaryUploadPreset.trim());

  if (useCloudinary) {
    return uploadViaCloudinary(
      uploadBlob,
      safeName,
      kind === 'video' ? 'video' : 'image',
      hostingSettings.cloudinaryCloudName.trim(),
      hostingSettings.cloudinaryUploadPreset.trim(),
      onProgress
    );
  }

  const folder = kind === 'video' ? 'blender-videos' : 'blender-thumbnails';
  const storagePath = `${folder}/${uid}/${Date.now()}-${safeName}`;
  return uploadViaFirebaseStorage(uploadBlob, storagePath, contentType, onProgress);
}
