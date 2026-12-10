import React, { useRef, useState } from 'react';
import {
  Upload,
  Sparkles,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Copy,
  CheckCheck,
  Palette,
  PlusCircle,
  MinusCircle,
  RefreshCcw,
  Paintbrush,
  Layers,
  Box
} from 'lucide-react';
import type { ThemeOption, DemoRoom } from '../types';

interface DesignControlsProps {
  themes: ThemeOption[];
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  demoRooms: DemoRoom[];
  onSelectDemoRoom: (demo: DemoRoom) => void;
  roomType: string;
  setRoomType: (type: string) => void;
  budget: number;
  setBudget: (val: number) => void;
  userPrompt: string;
  setUserPrompt: (val: string) => void;
  colours: string;
  setColours: (val: string) => void;
  itemsToAdd: string;
  setItemsToAdd: (val: string) => void;
  itemsToRemove: string;
  setItemsToRemove: (val: string) => void;
  itemsToModify: string;
  setItemsToModify: (val: string) => void;
  onUploadImage: (file: File) => void;
  uploadedImage: string | null;
  onTriggerGenerate: () => void;
  isGenerating: boolean;
  progress: number;
  statusMessage: string;

  // New inpainting & depth mode controls
  redesignMode: 'inpaint' | 'depth';
  setRedesignMode: (mode: 'inpaint' | 'depth') => void;
  hasMask: boolean;
  onOpenMaskCanvas: () => void;
  selectedTargets: string[];
  onToggleTarget: (target: string) => void;
  depthStrength: number;
  setDepthStrength: (val: number) => void;
}

const ROOM_TYPES = [
  'Living Room',
  'Master Bedroom',
  'Dining & Lounge',
  'Balcony / Verandah',
  'Pooja Room',
  'Home Studio'
];

const BUDGET_PRESETS = [
  { label: '₹50K', value: 50000, desc: 'Budget Refresh' },
  { label: '₹1.5L', value: 150000, desc: 'Balanced' },
  { label: '₹3.5L', value: 350000, desc: 'Premium Teak' },
  { label: '₹7.0L', value: 700000, desc: 'Luxury Bespoke' }
];

const COLOUR_PRESETS = [
  'Warm Terracotta, Amber & Khadi Cream',
  'Burma Teak, Raw Sand & Brass',
  'Muted Sage Green, Off-White & Teak',
  'Royal Indigo, Marigold & Antique Copper'
];

const CHANGE_TARGET_OPTIONS = [
  { id: 'Sofa', label: 'Sofa / Seating', icon: '🛋️' },
  { id: 'Bed', label: 'Bed & Bedding', icon: '🛏️' },
  { id: 'Curtains', label: 'Curtains & Drapes', icon: '🪟' },
  { id: 'Lighting', label: 'Lighting Fixtures', icon: '💡' },
  { id: 'Wall colour', label: 'Wall Colour / Textures', icon: '🎨' },
  { id: 'Rug', label: 'Rug & Flooring', icon: '🪴' }
];

export const DesignControls: React.FC<DesignControlsProps> = ({
  themes,
  selectedThemeId,
  onSelectTheme,
  demoRooms,
  onSelectDemoRoom,
  roomType,
  setRoomType,
  budget,
  setBudget,
  colours,
  setColours,
  itemsToAdd,
  setItemsToAdd,
  itemsToRemove,
  setItemsToRemove,
  itemsToModify,
  setItemsToModify,
  onUploadImage,
  uploadedImage,
  onTriggerGenerate,
  isGenerating,
  progress,
  statusMessage,
  redesignMode,
  setRedesignMode,
  hasMask,
  onOpenMaskCanvas,
  selectedTargets,
  onToggleTarget,
  depthStrength,
  setDepthStrength
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPromptInspector, setShowPromptInspector] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  const selectedTheme = themes.find((t) => t.id === selectedThemeId);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUploadImage(e.dataTransfer.files[0]);
    }
  };

  const renderedPrompt = `### AI Room Redesign — fal.ai Architecture Preservation

**Engine Mode:** ${redesignMode === 'inpaint' ? 'Targeted Inpainting (Mask Controlled)' : 'Full Room Depth-Guided ControlNet'}
**Primary Objective:** Transform room into requested interior style while strictly freezing structural architecture, window positions, and perspective vanishing lines.

**Requested Design:**
- Theme: ${selectedTheme?.name || 'Modern Indian Minimalist'}
- Room type: ${roomType}
- Target Items to Change: ${selectedTargets.length > 0 ? selectedTargets.join(', ') : 'Custom Masked Areas'}
- Preferred colours: ${colours || 'Warm Terracotta, Teakwood Amber, Raw Linen, Brass'}
- Budget: ₹${budget.toLocaleString('en-IN')}
- Items to add: ${itemsToAdd || 'Chandigarh cane armchair, Moradabad brass pendant light, Jaipur wool dhurrie'}
- Items to remove: ${itemsToRemove || 'Clutter, mismatched old furniture'}
- Items to modify: ${itemsToModify || 'Replace center table with live-edge sheesham coffee table'}

**Preservation Guarantees:**
1. Walls, ceiling lines, door frames and windows are 100% frozen.
2. Perspective angle, camera height and room boundaries are fixed.
3. Shadows and light bounce match original camera capture.`;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(renderedPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="roomora-card design-controls flex flex-col gap-5 p-4 sm:p-5 lg:p-6 bg-[#F6F0E1] rounded-3xl border border-[#D5CBB3] shadow-lg overflow-y-auto custom-scrollbar h-full">
      
      {/* MODE SELECTOR: TARGETED INPAINTING VS DEPTH REDESIGN */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F]">
            Redesign Methodology
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCE5CC] text-[#3F5330] border border-[#B5C69B]">
            fal.ai Engine
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-[#ECE4D0] p-1.5 rounded-2xl border border-[#D5CBB3]">
          <button
            onClick={() => setRedesignMode('inpaint')}
            className={`flex flex-col text-left p-2.5 rounded-xl transition-all ${
              redesignMode === 'inpaint'
                ? 'bg-[#FAF5E9] shadow-sm border border-[#5F734A]'
                : 'hover:bg-[#E2D8BE]/70'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-xs text-[#2F3B2B]">
              <Paintbrush className="w-3.5 h-3.5 text-[#5F734A]" />
              <span>Targeted Inpaint</span>
            </div>
            <span className="text-[10px] text-[#5E5748] mt-0.5 leading-snug">
              Brush mask to swap furniture. Walls & layout remain 100% frozen.
            </span>
          </button>

          <button
            onClick={() => setRedesignMode('depth')}
            className={`flex flex-col text-left p-2.5 rounded-xl transition-all ${
              redesignMode === 'depth'
                ? 'bg-[#FAF5E9] shadow-sm border border-[#5F734A]'
                : 'hover:bg-[#E2D8BE]/70'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-xs text-[#2F3B2B]">
              <Layers className="w-3.5 h-3.5 text-[#9C7148]" />
              <span>Depth Redesign</span>
            </div>
            <span className="text-[10px] text-[#5E5748] mt-0.5 leading-snug">
              Full room restyle via ControlNet Depth locking 3D room mesh.
            </span>
          </button>
        </div>
      </div>

      {/* MODE-SPECIFIC CONFIGURATION */}
      {redesignMode === 'inpaint' ? (
        <div className="p-3.5 rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Paintbrush className="w-4 h-4 text-[#5F734A]" />
              <span className="font-bold text-xs text-[#2F3B2B]">
                Editable Inpainting Mask
              </span>
            </div>
            <button
              onClick={onOpenMaskCanvas}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-xs transition-all ${
                hasMask
                  ? 'bg-[#5F734A] text-[#FAF6EB]'
                  : 'woodland-plaque hover:opacity-95'
              }`}
            >
              {hasMask ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Mask Ready (Edit)</span>
                </>
              ) : (
                <>
                  <Paintbrush className="w-3 h-3" />
                  <span>Paint Mask</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-[#5E5748] leading-relaxed mb-2.5">
            Select items to redesign or paint freely. Everything outside the mask is preserved pixel-for-pixel:
          </p>

          {/* Quick Change Targets from Specification */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {CHANGE_TARGET_OPTIONS.map((item) => {
              const isChecked = selectedTargets.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => onToggleTarget(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold text-left transition-all ${
                    isChecked
                      ? 'border-[#5F734A] bg-[#DCE5CC] text-[#2F3E28] shadow-xs'
                      : 'border-[#D5CBB3] bg-[#FAF5E9] text-[#5E5748] hover:border-[#9C7148]'
                  }`}
                >
                  <span className="text-xs">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-[#EFE5CF] border border-[#D4C3A3]">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-[#8C6138]" />
              <span className="font-bold text-xs text-[#2F3B2B]">
                ControlNet 3D Depth Conditioning
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-[#8C6138]">
              {Math.round(depthStrength * 100)}% Lock
            </span>
          </div>

          <p className="text-[11px] text-[#5E5748] leading-relaxed mb-2">
            Extracts a 3D depth map to lock walls, angles, and window frames while restyling all materials:
          </p>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-[#7A725F] font-semibold">
              <span>Flexible Restyle (0.60)</span>
              <span>Strict Structural Lock (0.95)</span>
            </div>
            <input
              type="range"
              min="0.60"
              max="0.95"
              step="0.05"
              value={depthStrength}
              onChange={(e) => setDepthStrength(Number(e.target.value))}
              className="w-full h-1.5 bg-[#D5CBB3] rounded-lg appearance-none cursor-pointer accent-[#5F734A]"
            />
          </div>
        </div>
      )}

      {/* STEP 1: Room Visual Input */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#9C7148]/15 text-[#8C6138] flex items-center justify-center font-bold text-xs">
              1
            </span>
            <h3 className="font-editorial font-bold text-sm text-[#2F3B2B] uppercase tracking-wider">
              Room Capture (Fixed Baseline)
            </h3>
          </div>
          {uploadedImage && (
            <span className="text-[11px] font-bold text-[#4F633C] flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Geometry Loaded
            </span>
          )}
        </div>

        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
            uploadedImage
              ? 'border-[#7A8E62] bg-[#DCE5CC]/45 hover:border-[#5F734A]'
              : 'border-[#C9BEA2] bg-[#FAF5E9] hover:border-[#5F734A] hover:bg-[#ECE4D0]'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && onUploadImage(e.target.files[0])}
          />
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-[#F6F0E1] border border-[#D5CBB3] shadow-xs flex items-center justify-center group-hover:scale-110 transition-transform">
              <Upload className="w-4 h-4 text-[#5F734A]" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#2F3B2B]">
                {uploadedImage ? 'Change Room Reference Image' : 'Upload Original Room Photograph'}
              </p>
              <p className="text-[10px] text-[#7A725F] mt-0.5">
                PNG, JPG or camera capture — architecture will be preserved
              </p>
            </div>
          </div>
        </div>

        {/* Quick Demo Spaces */}
        <div className="mt-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block mb-1">
            Or select sample space:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {demoRooms.map((room) => (
              <button
                key={room.id}
                onClick={() => onSelectDemoRoom(room)}
                className="relative rounded-xl overflow-hidden group text-left border border-[#D5CBB3] hover:border-[#5F734A] transition-all shadow-xs"
              >
                <img
                  src={room.originalImage}
                  alt={room.name}
                  className="w-full h-12 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#233023]/85 via-transparent to-transparent"></div>
                <div className="absolute bottom-1 left-1 right-1">
                  <span className="text-[9px] font-bold text-[#F6F0E1] block truncate leading-tight">
                    {room.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="h-px bg-[#D5CBB3]"></div>

      {/* STEP 2: Theme & Room Type */}
      <div>
        <div className="flex items-center gap-2 mb-2.5">
          <span className="w-6 h-6 rounded-lg bg-[#5F734A]/15 text-[#4F633C] flex items-center justify-center font-bold text-xs">
            2
          </span>
          <h3 className="font-editorial font-bold text-sm text-[#2F3B2B] uppercase tracking-wider">
            Theme & Room Type
          </h3>
        </div>

        {/* Room Type Pills */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {ROOM_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setRoomType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                roomType === type
                  ? 'bg-[#2E3E2E] text-[#F6F0E1] shadow-xs'
                  : 'bg-[#ECE4D0] text-[#5E5748] hover:text-[#2F3B2B] hover:bg-[#E2D8BE]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Curated Theme Cards */}
        <div className="space-y-2">
          {themes.map((th) => {
            const isSelected = selectedThemeId === th.id;
            return (
              <div
                key={th.id}
                onClick={() => onSelectTheme(th.id)}
                className={`relative flex items-center gap-3 p-2.5 rounded-2xl cursor-pointer border transition-all ${
                  isSelected
                    ? 'border-[#5F734A] bg-[#DCE5CC]/60 shadow-xs ring-1 ring-[#5F734A]/50'
                    : 'border-[#D5CBB3] hover:border-[#9C7148] bg-[#FAF5E9]'
                }`}
              >
                <img
                  src={th.image}
                  alt={th.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#D5CBB3]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="text-xs font-bold text-[#2F3B2B] truncate">
                      {th.name}
                    </h4>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[#5F734A] text-[#FAF6EB] flex items-center justify-center text-[10px] shrink-0">
                        ✓
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5E5748] truncate">
                    {th.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-[#D5CBB3]"></div>

      {/* STEP 3: STRUCTURE PRESERVATION DIRECTIVES & BUDGET */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-lg bg-[#DCE5CC] text-[#4F633C] flex items-center justify-center font-bold text-xs">
              3
            </span>
            <h3 className="font-editorial font-bold text-sm text-[#2F3B2B] uppercase tracking-wider">
              Budget & Specifications
            </h3>
          </div>
          <span className="text-xs font-extrabold text-[#4F633C]">
            ₹{budget.toLocaleString()}
          </span>
        </div>

        {/* Budget Slider */}
        <div className="space-y-2 mb-3.5">
          <div className="flex justify-between items-center text-[11px] font-semibold text-[#7A725F]">
            <span>Budget Constraint</span>
            <span className="font-bold text-[#2F3B2B]">₹{budget.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min="25000"
            max="1000000"
            step="10000"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full h-1.5 bg-[#DDD4BC] rounded-lg appearance-none cursor-pointer accent-[#5F734A]"
          />
          <div className="grid grid-cols-4 gap-1">
            {BUDGET_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setBudget(p.value)}
                className={`py-1 rounded-lg text-center border transition-all ${
                  budget === p.value
                    ? 'border-[#5F734A] bg-[#DCE5CC] text-[#2F3E28] font-bold text-[10px]'
                    : 'border-[#D5CBB3] bg-[#FAF5E9] hover:bg-[#ECE4D0] text-[#5E5748] text-[10px]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Field 1: Preferred Colours */}
        <div className="space-y-1.5 mb-3">
          <label className="text-[11px] font-bold text-[#363126] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-[#9C7148]" />
            <span>Preferred Colours:</span>
          </label>
          <input
            type="text"
            value={colours}
            onChange={(e) => setColours(e.target.value)}
            placeholder="e.g. Warm Terracotta, Burma Teak Amber, Off-white Khadi..."
            className="w-full bg-[#FAF5E9] border border-[#CFC3A7] rounded-xl px-3 py-2 text-xs text-[#363126] placeholder:text-[#968D78] focus:outline-none focus:ring-2 focus:ring-[#5F734A]"
          />
          <div className="flex flex-wrap gap-1 mt-1">
            {COLOUR_PRESETS.map((cp) => (
              <button
                key={cp}
                onClick={() => setColours(cp)}
                className="text-[9px] px-2 py-0.5 rounded-md bg-[#ECE4D0] text-[#5E5748] border border-[#D5CBB3] hover:bg-[#E2D8BE]"
              >
                {cp}
              </button>
            ))}
          </div>
        </div>

        {/* Field 2: Items to Add */}
        <div className="space-y-1.5 mb-3">
          <label className="text-[11px] font-bold text-[#363126] flex items-center gap-1.5">
            <PlusCircle className="w-3.5 h-3.5 text-[#5F734A]" />
            <span>Items to Add into Space:</span>
          </label>
          <input
            type="text"
            value={itemsToAdd}
            onChange={(e) => setItemsToAdd(e.target.value)}
            placeholder="e.g. Chandigarh cane armchair, brass jali pendant light, wool dhurrie"
            className="w-full bg-[#FAF5E9] border border-[#CFC3A7] rounded-xl px-3 py-2 text-xs text-[#363126] placeholder:text-[#968D78] focus:outline-none focus:ring-2 focus:ring-[#5F734A]"
          />
        </div>

        {/* Field 3: Items to Remove */}
        <div className="space-y-1.5 mb-3">
          <label className="text-[11px] font-bold text-[#363126] flex items-center gap-1.5">
            <MinusCircle className="w-3.5 h-3.5 text-[#9F4A3B]" />
            <span>Items to Remove:</span>
          </label>
          <input
            type="text"
            value={itemsToRemove}
            onChange={(e) => setItemsToRemove(e.target.value)}
            placeholder="e.g. Clutter, mismatched old plastic chairs, heavy curtains"
            className="w-full bg-[#FAF5E9] border border-[#CFC3A7] rounded-xl px-3 py-2 text-xs text-[#363126] placeholder:text-[#968D78] focus:outline-none focus:ring-2 focus:ring-[#5F734A]"
          />
        </div>

        {/* Field 4: Items to Replace or Modify */}
        <div className="space-y-1.5 mb-3">
          <label className="text-[11px] font-bold text-[#363126] flex items-center gap-1.5">
            <RefreshCcw className="w-3.5 h-3.5 text-[#9C7148]" />
            <span>Items to Replace or Modify:</span>
          </label>
          <input
            type="text"
            value={itemsToModify}
            onChange={(e) => setItemsToModify(e.target.value)}
            placeholder="e.g. Replace center table with live-edge sheesham coffee table"
            className="w-full bg-[#FAF5E9] border border-[#CFC3A7] rounded-xl px-3 py-2 text-xs text-[#363126] placeholder:text-[#968D78] focus:outline-none focus:ring-2 focus:ring-[#5F734A]"
          />
        </div>

        {/* Prompt Inspector Toggle */}
        <div className="mt-2 pt-2 border-t border-[#D5CBB3]">
          <button
            onClick={() => setShowPromptInspector(!showPromptInspector)}
            className="w-full flex items-center justify-between text-[11px] font-bold text-[#5E5748] hover:text-[#2F3B2B] py-1"
          >
            <span>Inspect Engine Directives</span>
            {showPromptInspector ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showPromptInspector && (
            <div className="mt-2 p-3 rounded-xl bg-[#243124] text-[#ECE4D0] font-mono text-[10px] leading-relaxed border border-[#3E523D] relative">
              <button
                onClick={handleCopyPrompt}
                className="absolute top-2 right-2 px-2 py-1 rounded bg-[#394C38] hover:bg-[#496147] text-[#F6F0E1] text-[10px] flex items-center gap-1"
              >
                {copiedPrompt ? <CheckCheck className="w-3 h-3 text-[#9DC279]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedPrompt ? 'Copied' : 'Copy'}</span>
              </button>
              <pre className="whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar pr-2">
                {renderedPrompt}
              </pre>
            </div>
          )}
        </div>

      </div>

      {/* GENERATE CTA BUTTON */}
      <div className="pt-2">
        <button
          onClick={onTriggerGenerate}
          disabled={isGenerating || !uploadedImage}
          className={`w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg transition-all ${
            isGenerating
              ? 'bg-[#2E3E2E] text-[#F6F0E1] cursor-wait'
              : !uploadedImage
              ? 'bg-[#DDD4BC] text-[#8E8570] cursor-not-allowed'
              : 'ai-shimmer text-[#FAF6EB] hover:opacity-95 hover:scale-[1.01] active:scale-[0.99]'
          }`}
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-[#EFE0AE]" />
              <span>{statusMessage || 'fal.ai Synthesizing...'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-[#EFE0AE]" />
              <span>
                {redesignMode === 'inpaint'
                  ? hasMask
                    ? 'Generate Inpainted Redesign (fal.ai)'
                    : 'Inpaint Selected Target Items (fal.ai)'
                  : 'Generate Depth-Locked Redesign (fal.ai)'}
              </span>
            </>
          )}
        </button>

        {/* Live Progress Bar */}
        {isGenerating && (
          <div className="mt-3">
            <div className="w-full bg-[#DDD4BC] h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#5F734A] via-[#9C7148] to-[#3E543B] h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-[10px] text-[#7A725F] mt-1 font-semibold">
              <span className="truncate pr-2">{statusMessage}</span>
              <span>{progress}%</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
