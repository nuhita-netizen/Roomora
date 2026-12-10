export interface ThemeOption {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  accent: string;
  materials: string[];
  image: string;
}

export interface DemoRoom {
  id: string;
  name: string;
  roomType: string;
  originalImage: string;
  sampleGeneratedImage: string;
  description: string;
}

export interface SourcedProduct {
  id: number;
  name: string;
  category: 'Seating' | 'Lighting' | 'Rugs & Decor' | 'Tables' | 'Storage';
  vendor_name: string;
  amount: number;
  image_url: string;
  description: string;
  material?: string;
  deliveryDays?: string;
  hotspot?: { x: number; y: number }; // percentage coordinates (0-100)
}

export interface GenerationStep {
  id: string;
  title: string;
  description: string;
}

export type ObjectAction = 'keep' | 'replace' | 'remove' | 'restyle';

export interface DetectedObject {
  id: string;
  name: string;
  category: 'Seating' | 'Lighting' | 'Rugs & Decor' | 'Tables' | 'Windows & Walls' | 'Other';
  confidence: number;
  region: {
    x: number;      // percentage from left
    y: number;      // percentage from top
    width: number;  // percentage width
    height: number; // percentage height
  };
  action: ObjectAction;
  notes?: string;
}

export type WorkflowStep =
  | 'welcome'
  | 'upload'
  | 'analysis'
  | 'changes'
  | 'preferences'
  | 'results'
  | 'collections'
  | 'notes'
  | 'studio';

export type UserRole = 'homeowner' | 'designer' | 'vendor';

export interface DesignVersion {
  id: string;
  versionNumber: number;
  label: string;
  promptSummary: string;
  themeId: string;
  themeName: string;
  budget: number;
  imageUrl: string;
  createdAt: string;
  changedItems: string[];
}

export interface VendorStudio {
  id: string;
  name: string;
  city: string;
  specialty: string;
  category: 'Seating' | 'Lighting' | 'Rugs & Decor' | 'Tables';
  rating: number;
  leadTime: string;
  tier: 'Essential' | 'Curated' | 'Atelier';
  avatarBg: string;
  initials: string;
  imageUrl: string;
  featuredItem: string;
}

export interface DesignNote {
  id: string;
  title: string;
  category: 'Ideas' | 'Sourcing' | 'Vision';
  items: string[];
  accentIcon: string;
}

export interface DesignTaskItem {
  id: string;
  title: string;
  current: number;
  target: number;
  unit?: string;
  stepTarget: WorkflowStep;
  icon: string;
}

