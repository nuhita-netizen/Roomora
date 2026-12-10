import React, { useState } from 'react';
import type {
  UserRole,
  WorkflowStep,
  DetectedObject,
  SourcedProduct,
  DesignVersion,
  DesignNote
} from '../types';
import { INDIAN_VENDOR_STUDIOS, THEME_OPTIONS } from '../data/mockData';
import {
  Leaf,
  Star,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Check,
  Copy,
  MapPin,
  Store,
  Plus,
  Calendar as CalendarIcon
} from 'lucide-react';

interface WelcomeHeroProps {
  onStartRedesign: (role?: UserRole) => void;
  onNavigate: (step: WorkflowStep) => void;
  onOpenProcurement: () => void;
  heroImage: string;
  originalImage: string;
  activeThemeId: string;
  activeRoomName: string;
  budget: number;
  detectedObjects: DetectedObject[];
  sourcedProducts: SourcedProduct[];
  versions: DesignVersion[];
  notes: DesignNote[];
  onAddNoteItem: (noteId: string, text: string) => void;
}

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const WelcomeHero: React.FC<WelcomeHeroProps> = ({
  onStartRedesign,
  onNavigate,
  onOpenProcurement,
  heroImage,
  originalImage,
  activeThemeId,
  activeRoomName,
  budget,
  detectedObjects,
  sourcedProducts,
  versions,
  notes,
  onAddNoteItem
}) => {
  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [copiedCode, setCopiedCode] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [quickNoteTarget, setQuickNoteTarget] = useState<string>(notes[0]?.id || 'note-ideas');

  const activeTheme = THEME_OPTIONS.find((t) => t.id === activeThemeId) || THEME_OPTIONS[0];
  const projectCode = `RM-${calYear}-BLR-01`;

  // Billing Math
  const subtotal = sourcedProducts.reduce((sum, p) => sum + p.amount, 0);
  const gst = Math.round(subtotal * 0.18);
  const totalProcurement = subtotal + gst;
  const budgetPct = Math.min(100, Math.round((totalProcurement / Math.max(1, budget)) * 100));
  const savings = Math.max(0, budget - totalProcurement);

  // Task progress metrics
  const targetedObjectsCount = detectedObjects.filter((o) => o.action !== 'keep').length;
  const milestoneTasks: {
    id: string;
    icon: string;
    label: string;
    current: number;
    target: number;
    step: WorkflowStep;
  }[] = [
    {
      id: 't-upload',
      icon: '📷',
      label: 'Capture room photo',
      current: originalImage ? 1 : 0,
      target: 1,
      step: 'upload'
    },
    {
      id: 't-scan',
      icon: '🪴',
      label: 'Detect room objects',
      current: detectedObjects.length,
      target: Math.max(6, detectedObjects.length),
      step: 'analysis'
    },
    {
      id: 't-changes',
      icon: '🖌️',
      label: 'Pick items to transform',
      current: targetedObjectsCount,
      target: Math.max(1, detectedObjects.length),
      step: 'changes'
    },
    {
      id: 't-style',
      icon: '🎨',
      label: 'Calibrate style & budget',
      current: 1,
      target: 1,
      step: 'preferences'
    },
    {
      id: 't-versions',
      icon: '✨',
      label: 'Create AI design versions',
      current: versions.length,
      target: Math.max(3, versions.length),
      step: 'results'
    }
  ];

  // Calendar calculation (Monday-first grid)
  const firstDayOfMonth = new Date(calYear, calMonth, 1);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // 0 = Mon
  const monthLabel = firstDayOfMonth.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric'
  });

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(projectCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleQuickNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteText.trim()) return;
    onAddNoteItem(quickNoteTarget, quickNoteText.trim());
    setQuickNoteText('');
  };

  // Category counts for Sourcing Collections tile strip
  const collectionTiles = [
    {
      label: 'Seating',
      icon: '🛋️',
      count: sourcedProducts.filter((p) => p.category === 'Seating').length,
      total: 12
    },
    {
      label: 'Lighting',
      icon: '💡',
      count: sourcedProducts.filter((p) => p.category === 'Lighting').length,
      total: 10
    },
    {
      label: 'Rugs',
      icon: '🧶',
      count: sourcedProducts.filter((p) => p.category === 'Rugs & Decor').length,
      total: 14
    },
    {
      label: 'Tables',
      icon: '🪵',
      count: sourcedProducts.filter((p) => p.category === 'Tables').length,
      total: 8
    },
    {
      label: 'Themes',
      icon: '🏛️',
      count: THEME_OPTIONS.length,
      total: THEME_OPTIONS.length
    }
  ];

  const milestoneEventMessage =
    selectedDay === today.getDate()
      ? 'Today: Room scan ready & vendor pricing locked.'
      : selectedDay % 3 === 0
      ? `Day ${selectedDay}: Complimentary designer review slot available.`
      : `Day ${selectedDay}: Estimated artisan studio dispatch window.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      
      {/* ROW 1: Overview + Calendar | Redesign Milestones | Latest Redesign */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* CARD 1: Room Overview & Calendar (4 cols) */}
        <section className="lg:col-span-4 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#5F734A]" />
              <span>Overview</span>
            </h2>
            <button
              onClick={() => onNavigate('studio')}
              className="text-[11px] font-outfit font-bold text-[#5F734A] hover:underline"
            >
              Open Studio
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            {/* Left Metrics Stack */}
            <div className="sm:col-span-5 space-y-2.5">
              {/* Harmony Rating */}
              <div className="woodland-subcard rounded-2xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block mb-1">
                  Style Harmony
                </span>
                <div className="flex items-center gap-0.5 text-[#D4A13E]">
                  {[1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-[#D4A13E]" />
                  ))}
                  <Star className="w-3.5 h-3.5 text-[#C7BC9F]" />
                  <span className="ml-1 text-xs font-extrabold text-[#2F3B2B]">4.8</span>
                </div>
              </div>

              {/* Project Code */}
              <div
                onClick={handleCopyCode}
                className="woodland-subcard rounded-2xl p-3 cursor-pointer hover:border-[#9C7148] transition-colors"
                title="Click to copy project reference"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F]">
                    Project ID
                  </span>
                  {copiedCode ? (
                    <Check className="w-3 h-3 text-[#4F633C]" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#7A725F]" />
                  )}
                </div>
                <span className="text-[11px] font-mono font-bold text-[#363126] block mt-0.5 truncate">
                  {projectCode}
                </span>
              </div>

              {/* Objects Tracked */}
              <div className="woodland-subcard rounded-2xl p-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block">
                  Room Objects
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-[#2F3B2B]">
                    {detectedObjects.length}
                  </span>
                  <span className="text-[11px] font-semibold text-[#7A725F]">
                    / {targetedObjectsCount} targeted
                  </span>
                </div>
              </div>
            </div>

            {/* Right Mini Calendar */}
            <div className="sm:col-span-7 flex flex-col justify-between">
              <div className="woodland-subcard rounded-2xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <button
                    onClick={handlePrevMonth}
                    className="w-6 h-6 rounded-full hover:bg-[#DFD6BE] flex items-center justify-center text-[#5E5748]"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-extrabold text-[#2F3B2B]">{monthLabel}</span>
                  <button
                    onClick={handleNextMonth}
                    className="w-6 h-6 rounded-full hover:bg-[#DFD6BE] flex items-center justify-center text-[#5E5748]"
                    aria-label="Next month"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-bold text-[#7A725F] mb-1">
                  {WEEKDAYS.map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] font-semibold text-[#363126]">
                  {Array.from({ length: startOffset }).map((_, i) => (
                    <span key={`empty-${i}`} />
                  ))}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const isSelected = day === selectedDay;
                    const isToday =
                      day === today.getDate() &&
                      calMonth === today.getMonth() &&
                      calYear === today.getFullYear();

                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-[11px] transition-all ${
                          isSelected
                            ? 'bg-[#5F734A] text-[#FAF6EB] font-extrabold shadow-xs'
                            : isToday
                            ? 'bg-[#DCE5CC] text-[#2F3B2B] font-bold'
                            : 'hover:bg-[#E2D8BE]'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Calendar Schedule Callout */}
              <div className="mt-2.5 rounded-2xl bg-[#EFE7D4] border border-[#D5CBB3] px-3 py-2 flex items-start gap-2">
                <CalendarIcon className="w-3.5 h-3.5 text-[#9C7148] shrink-0 mt-0.5" />
                <p className="text-[10px] leading-snug text-[#5E5748] font-semibold">
                  {milestoneEventMessage}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CARD 2: Redesign Milestones / Tasks (4 cols) */}
        <section className="lg:col-span-4 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#5F734A]" />
                <span>Redesign Tasks</span>
              </h2>
              <button
                onClick={() => onNavigate('notes')}
                className="text-[11px] font-outfit font-bold text-[#5F734A] hover:underline"
              >
                View all
              </button>
            </div>

            <div className="space-y-3.5">
              {milestoneTasks.map((task) => {
                const pct = Math.min(100, Math.round((task.current / task.target) * 100));
                return (
                  <button
                    key={task.id}
                    onClick={() => onNavigate(task.step)}
                    className="w-full text-left group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-2 font-bold text-[#363126] group-hover:text-[#5F734A] transition-colors">
                        <span className="text-sm">{task.icon}</span>
                        <span>{task.label}</span>
                      </span>
                      <span className="text-[11px] font-extrabold text-[#5E5748]">
                        {task.current} / {task.target}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#DFD7C1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D8256] to-[#879E6B] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Role Shortcuts */}
          <div className="mt-4 pt-3 border-t border-[#D5CBB3] flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#7A725F] font-semibold">Start workflow as:</span>
            <div className="flex items-center gap-1.5">
              {(['homeowner', 'designer', 'vendor'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => onStartRedesign(role)}
                  className="px-2.5 py-1 rounded-full bg-[#ECE4D0] hover:bg-[#5F734A] hover:text-[#FAF6EB] text-[#363126] border border-[#D5CBB3] font-bold capitalize transition-colors"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CARD 3: Latest Redesign Preview (4 cols) */}
        <section className="lg:col-span-4 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#5F734A]" />
                <span>Latest Redesign</span>
              </h2>
              <button
                onClick={() => onNavigate('results')}
                className="text-[11px] font-outfit font-bold text-[#5F734A] hover:underline"
              >
                View all
              </button>
            </div>

            <div
              onClick={() => onNavigate('results')}
              className="relative rounded-2xl overflow-hidden aspect-[16/10] border-2 border-[#D5CBB3] cursor-pointer group shadow-inner"
            >
              <img
                src={heroImage}
                alt="Latest Roomora AI Redesign"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#233023]/70 via-transparent to-transparent" />
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-[10px] font-bold backdrop-blur-sm border border-[#F6F0E1]/20">
                v{versions.length} • Structure Locked
              </div>
              <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[#FAF6EB] text-[11px] font-bold">
                <span className="truncate">{activeTheme.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-[#5F734A]/90 text-[10px]">
                  Compare
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="font-outfit text-xs font-extrabold text-[#2F3B2B]">
                  {activeRoomName} ✨
                </p>
                <p className="font-outfit text-[11px] text-[#7A725F]">
                  Budget cap ₹{budget.toLocaleString('en-IN')} • {sourcedProducts.length} artisan pieces
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2">
            <button
              onClick={() => onStartRedesign('homeowner')}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full btn-woodland text-xs font-bold group"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EFE0AE]" />
              <span>Redesign My Room</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>

      </div>

      {/* ROW 2: Sourcing Collections | My Room Map | Curated Indian Vendors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* CARD 4: Sourcing Collections & Budget Goal (5 cols) */}
        <section className="lg:col-span-5 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#5F734A]" />
                <span>Sourcing Collections</span>
              </h2>
              <button
                onClick={() => onNavigate('collections')}
                className="text-[11px] font-outfit font-bold text-[#5F734A] hover:underline"
              >
                View all
              </button>
            </div>

            {/* 5 Category Tiles */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              {collectionTiles.map((tile) => (
                <button
                  key={tile.label}
                  onClick={() => onNavigate('collections')}
                  className="woodland-subcard rounded-2xl py-3 px-1.5 text-center hover:border-[#5F734A] hover:bg-[#E4DAC2] transition-all group"
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    {tile.icon}
                  </div>
                  <span className="block text-[10px] font-bold text-[#5E5748] truncate">
                    {tile.label}
                  </span>
                  <span className="block text-[11px] font-extrabold text-[#2F3B2B] mt-0.5">
                    {tile.count} / {tile.total}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Goal Progress Bar Card */}
          <div className="woodland-subcard rounded-2xl p-3.5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#DCE5CC] border border-[#B5C69B] flex items-center justify-center text-xl shrink-0">
              🏺
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-extrabold text-[#2F3B2B] truncate">
                  Goal: Stay within ₹{budget.toLocaleString('en-IN')} BOM
                </span>
                <span className="text-[11px] font-extrabold text-[#4F633C] shrink-0">
                  {budgetPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#D8CFAF] overflow-hidden mb-1">
                <div
                  className="h-full rounded-full bg-[#5F734A] transition-all duration-500"
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
              <span className="text-[11px] text-[#5E5748] font-semibold">
                Total incl. 18% GST: ₹{totalProcurement.toLocaleString('en-IN')} (₹{savings.toLocaleString('en-IN')} saved)
              </span>
            </div>
          </div>
        </section>

        {/* CARD 5: My Room Spatial Map (3.5 -> 3 cols) */}
        <section className="lg:col-span-3 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#5F734A]" />
              <span>My Room Map</span>
            </h2>
          </div>

          <div
            onClick={() => onNavigate('changes')}
            className="relative flex-1 min-h-[165px] rounded-2xl overflow-hidden border-2 border-[#C5BC9F] cursor-pointer group bg-[#243124]"
          >
            <img
              src={originalImage}
              alt="Spatial Room Map"
              className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-[#2E3E2E]/25" />

            {/* Live Spatial Pins */}
            {detectedObjects.map((obj) => (
              <div
                key={obj.id}
                style={{
                  left: `${Math.min(88, Math.max(12, obj.region.x + obj.region.width / 2))}%`,
                  top: `${Math.min(86, Math.max(14, obj.region.y + obj.region.height / 2))}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                title={`${obj.name} (${obj.action})`}
                className={`absolute w-5 h-5 rounded-full border-2 border-[#F6F0E1] shadow-md flex items-center justify-center text-[9px] font-bold text-[#FAF6EB] ${
                  obj.action === 'keep'
                    ? 'bg-[#2E3E2E]'
                    : obj.action === 'remove'
                    ? 'bg-[#9F4A3B]'
                    : obj.action === 'restyle'
                    ? 'bg-[#9C7148]'
                    : 'bg-[#5F734A]'
                }`}
              >
                <MapPin className="w-2.5 h-2.5" />
              </div>
            ))}
          </div>

          <div className="mt-3 flex justify-center">
            <button
              onClick={() => onNavigate('analysis')}
              className="w-full py-2 px-4 rounded-full btn-oat text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>Inspect Room Map</span>
              <MapPin className="w-3.5 h-3.5 text-[#5F734A]" />
            </button>
          </div>
        </section>

        {/* CARD 6: Curated Indian Vendors Grid (4 cols) */}
        <section className="lg:col-span-4 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#5F734A]" />
                <span>Artisan Vendors</span>
              </h2>
              <button
                onClick={() => onNavigate('collections')}
                className="text-[11px] font-outfit font-bold text-[#5F734A] hover:underline"
              >
                View all
              </button>
            </div>

            {/* 4x2 Circular Vendor Avatars */}
            <div className="grid grid-cols-4 gap-y-3 gap-x-2 mb-4">
              {INDIAN_VENDOR_STUDIOS.slice(0, 8).map((vendor) => (
                <button
                  key={vendor.id}
                  onClick={() => onNavigate('collections')}
                  className="flex flex-col items-center group"
                  title={`${vendor.name} — ${vendor.city} (${vendor.specialty})`}
                >
                  <div
                    className="w-12 h-12 rounded-full p-0.5 border-2 border-[#D5CBB3] group-hover:border-[#5F734A] transition-all overflow-hidden shadow-xs"
                    style={{ backgroundColor: vendor.avatarBg }}
                  >
                    <img
                      src={vendor.imageUrl}
                      alt={vendor.name}
                      className="w-full h-full rounded-full object-cover group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <span className="mt-1 text-[10px] font-bold text-[#363126] truncate w-full text-center group-hover:text-[#5F734A]">
                    {vendor.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onNavigate('collections')}
              className="flex-1 py-2.5 px-3 rounded-full btn-woodland text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5 text-[#EFE0AE]" />
              <span>Browse Indian Vendors</span>
            </button>
            <button
              onClick={onOpenProcurement}
              className="py-2.5 px-3.5 rounded-full btn-oat text-xs font-bold"
              title="Open Bill of Materials"
            >
              BOM
            </button>
          </div>
        </section>

      </div>

      {/* ROW 3: Design Notes & Moodboard Ideas (Full-Width Card) */}
      <section className="woodland-card rounded-3xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h2 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#5F734A]" />
            <span>Design Notes</span>
          </h2>

          {/* Inline Quick Note Form */}
          <form onSubmit={handleQuickNoteSubmit} className="flex flex-wrap items-center gap-2">
            <select
              value={quickNoteTarget}
              onChange={(e) => setQuickNoteTarget(e.target.value)}
              className="px-2.5 py-1.5 rounded-full bg-[#ECE4D0] border border-[#D5CBB3] text-xs font-bold text-[#363126] focus:outline-none focus:border-[#5F734A]"
            >
              {notes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={quickNoteText}
              onChange={(e) => setQuickNoteText(e.target.value)}
              placeholder="Jot down a room idea..."
              className="px-3 py-1.5 rounded-full bg-[#FAF5E9] border border-[#CFC3A7] text-xs text-[#363126] focus:outline-none focus:border-[#5F734A] w-48 sm:w-56"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full btn-woodland text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="text-xs font-bold text-[#5F734A] hover:underline px-1"
            >
              Manage all
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {notes.slice(0, 3).map((note) => (
            <div
              key={note.id}
              onClick={() => onNavigate('notes')}
              className="woodland-subcard rounded-2xl p-4 cursor-pointer hover:border-[#9C7148] transition-all flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <h3 className="font-editorial text-sm font-bold text-[#2F3B2B] mb-1.5">
                  {note.title}
                </h3>
                <ul className="space-y-1 text-xs text-[#5E5748] font-medium">
                  {note.items.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-[#5F734A] font-bold">•</span>
                      <span className="line-clamp-2">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <span className="text-2xl shrink-0 select-none">{note.accentIcon}</span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
