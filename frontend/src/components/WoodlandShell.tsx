import React, { useState } from 'react';
import type { WorkflowStep } from '../types';
import { DAILY_DESIGN_TIPS } from '../data/mockData';
import {
  Home,
  UploadCloud,
  ScanSearch,
  Paintbrush,
  Palette,
  Sparkles,
  Store,
  NotebookPen,
  SlidersHorizontal,
  Leaf,
  Calendar,
  Clock,
  IndianRupee,
  FileSpreadsheet,
  Menu,
  X,
  RefreshCw
} from 'lucide-react';

interface WoodlandShellProps {
  currentStep: WorkflowStep;
  onStepChange: (step: WorkflowStep) => void;
  activeThemeName: string;
  activeRoomName: string;
  budget: number;
  versionsCount: number;
  onOpenProcurement: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: WorkflowStep;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}[] = [
  { id: 'welcome', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'upload', label: 'Upload Room', icon: <UploadCloud className="w-4 h-4" /> },
  { id: 'analysis', label: 'Room Analysis', icon: <ScanSearch className="w-4 h-4" /> },
  { id: 'changes', label: 'Choose Changes', icon: <Paintbrush className="w-4 h-4" /> },
  { id: 'preferences', label: 'Preferences', icon: <Palette className="w-4 h-4" /> },
  { id: 'results', label: 'Results & Versions', icon: <Sparkles className="w-4 h-4" /> },
  { id: 'collections', label: 'Collections & Vendors', icon: <Store className="w-4 h-4" /> },
  { id: 'notes', label: 'Design Notes', icon: <NotebookPen className="w-4 h-4" /> },
  { id: 'studio', label: 'Advanced Studio', icon: <SlidersHorizontal className="w-4 h-4" /> },
];

const PAGE_HEADINGS: Record<WorkflowStep, { title: string; subtitle: string }> = {
  welcome: {
    title: 'Welcome back!',
    subtitle: 'Here is an overview of your Roomora spatial redesign & sourcing studio'
  },
  upload: {
    title: 'Capture Your Space',
    subtitle: 'Upload a well-lit room photo or choose a curated Indian floorplan template'
  },
  analysis: {
    title: 'Room Spatial Analysis',
    subtitle: 'Detected architectural surfaces, furniture bounds, and lighting geometry'
  },
  changes: {
    title: 'Choose Object Changes',
    subtitle: 'Decide which items to replace, restyle, remove, or keep 100% untouched'
  },
  preferences: {
    title: 'Aesthetic & Budget Ceiling',
    subtitle: 'Calibrate your design theme, material palette, and strict INR budget cap'
  },
  results: {
    title: 'Redesign Results & Versions',
    subtitle: 'Inspect before/after transformations, iterate versions, and review your BOM'
  },
  collections: {
    title: 'Collections & Indian Vendors',
    subtitle: 'Explore handcrafted furniture and verified artisan studios across India'
  },
  notes: {
    title: 'Design Notes & Checklist',
    subtitle: 'Organize room ideas, material swatches, and renovation milestones'
  },
  studio: {
    title: 'Advanced Power Studio',
    subtitle: 'Fine-tune freehand inpainting masks, ControlNet depth weights, and live catalog sourcing'
  }
};

export const WoodlandShell: React.FC<WoodlandShellProps> = ({
  currentStep,
  onStepChange,
  activeThemeName,
  activeRoomName,
  budget,
  versionsCount,
  onOpenProcurement,
  children
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const heading = PAGE_HEADINGS[currentStep];

  const handleNavClick = (step: WorkflowStep) => {
    onStepChange(step);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between px-4 py-5 bg-[#2E3E2E] text-[#E6EBD8] select-none">
      {/* Top: Brand Plaque + Navigation */}
      <div className="space-y-5">
        {/* Wooden Signboard Plaque (Inspired by reference top-left sign) */}
        <button
          onClick={() => handleNavClick('welcome')}
          className="w-full relative group focus:outline-none text-center pt-2"
          title="Return to Roomora Dashboard"
        >
          <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#3D523B] border border-[#6E865B] flex items-center justify-center shadow-sm z-10">
            <Leaf className="w-3.5 h-3.5 text-[#C2D99B]" />
          </div>
          <div className="woodland-plaque rounded-2xl px-4 py-3.5 pt-4 transition-transform group-hover:scale-[1.01]">
            <span className="block text-[10px] font-outfit font-bold uppercase tracking-[0.16em] text-[#F5E7CE]/90">
              Welcome to
            </span>
            <span className="block font-editorial text-2xl font-bold tracking-tight text-[#FFF9EC] leading-tight mt-0.5">
              Roomora
            </span>
            <span className="block text-[10px] font-outfit font-semibold tracking-wider text-[#F2DFC0]/85 mt-0.5">
              Interior Studio
            </span>
          </div>
        </button>

        {/* Vertical Navigation Menu */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentStep === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] font-outfit transition-all ${
                  isActive
                    ? 'bg-[#F6F0E1] text-[#2B3A2A] font-extrabold shadow-sm'
                    : 'text-[#C8D4B8] hover:bg-[#3A4D39] hover:text-[#FAF6EB] font-semibold'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={isActive ? 'text-[#5F734A]' : 'text-[#9DB286]'}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'results' && versionsCount > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-[#5F734A] text-[#FAF6EB]'
                        : 'bg-[#3E523D] text-[#D7E3C6]'
                    }`}
                  >
                    v{versionsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Daily Design Tip Card ("Dagens tips" equivalent) */}
      <div className="mt-6 pt-3">
        <div className="relative rounded-2xl bg-gradient-to-b from-[#495C3F] to-[#3B4B34] border border-[#687D56]/60 p-4 text-center shadow-inner overflow-hidden">
          <div className="absolute -top-3 -right-3 w-12 h-12 rounded-full bg-[#87A167]/15 pointer-events-none" />
          <div className="inline-flex items-center gap-1.5 text-[11px] font-editorial font-bold text-[#EFE4C8] mb-1.5">
            <Leaf className="w-3.5 h-3.5 text-[#B4CE8E]" />
            <span>Today&apos;s Design Tip</span>
          </div>
          <p className="font-outfit text-[11px] leading-relaxed text-[#E2E9D6] mb-3">
            {DAILY_DESIGN_TIPS[tipIndex]}
          </p>
          <button
            onClick={() => setTipIndex((prev) => (prev + 1) % DAILY_DESIGN_TIPS.length)}
            className="inline-flex items-center gap-1 text-[10px] font-outfit font-bold text-[#DFC48C] hover:text-[#FAF4E6] transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Next studio tip</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex woodland-canvas text-[#363126] font-outfit selection:bg-[#5F734A] selection:text-[#FAF6EB]">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[245px] xl:w-[260px] shrink-0 sticky top-0 h-screen overflow-y-auto custom-scrollbar border-r border-[#212E21] shadow-[4px_0_24px_rgba(30,42,30,0.16)] z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1B261B]/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[265px] max-w-[82vw] h-full overflow-y-auto z-10 shadow-2xl">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#3C503B] text-[#F6F0E1] flex items-center justify-center"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Scenic Top Banner Header (Inspired by reference top landscape bar) */}
        <header className="relative overflow-hidden border-b border-[#C6CEB4] bg-gradient-to-r from-[#ECE9DB] via-[#E1E7D2] to-[#D4DFC4] px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          {/* Subtle Scenic Woodland & Architectural Hill Silhouettes */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 w-full h-16 sm:h-20 pointer-events-none opacity-35"
          >
            <path
              d="M0,120 L0,78 Q180,35 360,72 T740,62 T1060,48 L1200,72 L1200,120 Z"
              fill="#9CAF85"
            />
            <path
              d="M0,120 L0,96 Q240,65 490,92 T920,76 L1200,90 L1200,120 Z"
              fill="#7A9162"
            />
            {/* Pine silhouettes on right side */}
            <polygon points="840,95 858,42 876,95" fill="#4E6545" />
            <polygon points="872,95 894,30 916,95" fill="#3D5238" />
            <polygon points="908,95 925,52 942,95" fill="#5A734E" />
          </svg>

          <div className="relative z-10 max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Left: Mobile Menu Button + Greeting */}
            <div className="flex items-start sm:items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden mt-0.5 w-10 h-10 rounded-xl bg-[#2E3E2E] text-[#F6F0E1] flex items-center justify-center shadow-sm shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-[#5F734A] shrink-0" />
                  <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2F3B2B] tracking-tight leading-tight">
                    {heading.title}
                  </h1>
                </div>
                <p className="font-outfit text-xs sm:text-sm text-[#5A5445] font-medium mt-0.5">
                  {heading.subtitle} • <span className="text-[#4F633C] font-bold">{activeRoomName}</span>
                </p>
              </div>
            </div>

            {/* Right: Top-Right Status Cluster (Date, Style, Budget & Quick BOM) */}
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <div className="hidden md:flex flex-col items-end text-[11px] font-outfit text-[#4A4639] bg-[#F6F0E1]/85 backdrop-blur-sm border border-[#D5CBB3] rounded-2xl px-3.5 py-2 shadow-xs">
                <div className="flex items-center gap-3 font-bold">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#5F734A]" />
                    {formattedDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#9C7148]" />
                    {formattedTime}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                  <span className="text-[#5F734A] font-bold">{activeThemeName}</span>
                  <span className="text-[#B7AC93]">•</span>
                  <span className="flex items-center font-extrabold text-[#2F3B2B]">
                    <IndianRupee className="w-3 h-3" />
                    {budget.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                onClick={onOpenProcurement}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl btn-woodland text-xs font-outfit font-bold shadow-sm shrink-0"
                title="Open Procurement Bill of Materials"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#EFE0AE]" />
                <span>BOM</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Main Content */}
        <main className="flex-1 w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
