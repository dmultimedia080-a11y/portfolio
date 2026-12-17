export interface SkillItem {
  id: string;
  name: string;
  category: 'design' | 'motion' | 'tools' | 'web';
  description: string;
  focusAreas: string[];
}

export interface SoftwareTool {
  id: string;
  name: string;
  category: string;
  role: string;
  description: string;
  keyWorkflows: string[];
  icon: string;
}


export interface JourneyMilestone {
  step: string;
  title: string;
  focus: string;
  description: string;
  disciplines: string[];
}

export interface CreativeWork {
  id: string;
  title: string;
  subtitle: string;
  category: 'Logo Design' | 'Social Media Designs';
  categoryLabel?: string;
  imagePath: string;
  description: string;
  toolsUsed: string[];
  aspectRatio: 'landscape' | 'portrait' | 'square';
  bgColor?: string;
  isCustomUploadable?: boolean;
  featured?: boolean;
}

export interface BlenderProject {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  mimeType: 'video/mp4' | 'video/webm';
  fileName: string;
  durationLabel: string;
  published: boolean;
  isHidden: boolean;
  ownerId: string;
  createdAtMs: number;
  updatedAtMs: number;
  isBuiltIn?: boolean;
}

export interface MediaHostingSettings {
  cloudinaryCloudName: string;
  cloudinaryUploadPreset: string;
}

