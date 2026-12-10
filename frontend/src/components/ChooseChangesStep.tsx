import React, { useState } from 'react';
import type { DetectedObject, ObjectAction } from '../types';
import {
  Paintbrush,
  RefreshCw,
  Trash2,
  Palette,
  Lock,
  ArrowRight,
  ArrowLeft,
  Check,
  ShieldCheck,
  Info
} from 'lucide-react';

interface ChooseChangesStepProps {
  imageSrc: string;
  detectedObjects: DetectedObject[];
  onUpdateObjectAction: (id: string, action: ObjectAction) => void;
  onOpenPaintCustom: () => void;
  hasCustomMask: boolean;
  onContinueToPreferences: () => void;
  onBackToAnalysis: () => void;
}

const ACTION_CONFIG: Record<
  ObjectAction,
  { label: string; icon: React.ReactNode; color: string; bg: string; desc: string }
> = {
  replace: {
    label: 'Replace',
    icon: <RefreshCw className="w-3.5 h-3.5" />,
    color: 'text-[#4F633C]',
    bg: 'bg-[#DCE5CC] border-[#5F734A]',
    desc: 'Swap with new artisan craft furniture'
  },
  restyle: {
    label: 'Restyle',
    icon: <Palette className="w-3.5 h-3.5" />,
    color: 'text-[#8C6138]',
    bg: 'bg-[#EFE3CC] border-[#9C7148]',
    desc: 'Keep form, refresh upholstery & texture'
  },
  remove: {
    label: 'Remove',
    icon: <Trash2 className="w-3.5 h-3.5" />,
    color: 'text-[#9F4A3B]',
    bg: 'bg-[#F2DFDA] border-[#B66454]',
    desc: 'Remove and blend with background wall/floor'
  },
  keep: {
    label: 'Keep',
    icon: <Lock className="w-3.5 h-3.5" />,
    color: 'text-[#2E3E2E]',
    bg: 'bg-[#D7E0C9] border-[#4B6148]',
    desc: 'Freeze 100% untouched and preserved'
  }
};

export const ChooseChangesStep: React.FC<ChooseChangesStepProps> = ({
  imageSrc,
  detectedObjects,
  onUpdateObjectAction,
  onOpenPaintCustom,
  hasCustomMask,
  onContinueToPreferences,
  onBackToAnalysis
}) => {
  const [selectedObjectId, setSelectedObjectId] = useState<string>(
    detectedObjects[0]?.id || ''
  );

  const selectedObject = detectedObjects.find((o) => o.id === selectedObjectId);

  // Statistics
  const replaceCount = detectedObjects.filter((o) => o.action === 'replace').length;
  const restyleCount = detectedObjects.filter((o) => o.action === 'restyle').length;
  const removeCount = detectedObjects.filter((o) => o.action === 'remove').length;
  const keepCount = detectedObjects.filter((o) => o.action === 'keep').length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      {/* Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5F734A] font-outfit">
          Step 4 of 6 • Targeted Inpainting Focus
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#2F3B2B] font-semibold mt-1 mb-2">
          Choose Changes for Each Object
        </h2>
        <p className="font-outfit text-sm text-[#5E5748] max-w-xl mx-auto">
          Tap any detected item or area. Decide whether to Replace, Restyle, Remove, or Keep it untouched.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Interactive Room Image with Clickable Object Hotspots */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border-2 border-[#D5CBB3] bg-[#F6F0E1] shadow-sm aspect-[16/10] select-none">
            <img
              src={imageSrc}
              alt="Room Space"
              className="w-full h-full object-cover"
            />

            {/* Render Clickable Bounding Regions */}
            {detectedObjects.map((obj) => {
              const isSelected = selectedObjectId === obj.id;
              const config = ACTION_CONFIG[obj.action];

              return (
                <div
                  key={obj.id}
                  onClick={() => setSelectedObjectId(obj.id)}
                  style={{
                    left: `${obj.region.x}%`,
                    top: `${obj.region.y}%`,
                    width: `${obj.region.width}%`,
                    height: `${obj.region.height}%`,
                  }}
                  className={`absolute rounded-2xl cursor-pointer transition-all border-2 flex items-center justify-center ${
                    isSelected
                      ? 'border-[#5F734A] bg-[#5F734A]/30 shadow-xl scale-[1.02] z-30 ring-4 ring-[#5F734A]/25'
                      : obj.action === 'keep'
                      ? 'border-[#8EB86B]/85 bg-[#2E3E2E]/20 hover:bg-[#2E3E2E]/30 z-10'
                      : obj.action === 'remove'
                      ? 'border-[#C67463]/85 bg-[#A34C3D]/20 hover:bg-[#A34C3D]/30 z-10'
                      : 'border-[#F6F0E1]/85 bg-[#2E3E2E]/20 hover:bg-[#2E3E2E]/35 z-10'
                  }`}
                >
                  {/* Action Badge on Top Left of Box */}
                  <div
                    className={`absolute -top-3 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-outfit font-bold flex items-center gap-1 shadow-md backdrop-blur-md ${
                      obj.action === 'keep'
                        ? 'bg-[#2E3E2E] text-[#F6F0E1]'
                        : obj.action === 'remove'
                        ? 'bg-[#9F4A3B] text-[#FAF5E9]'
                        : obj.action === 'restyle'
                        ? 'bg-[#9C7148] text-[#FAF5E9]'
                        : 'bg-[#5F734A] text-[#FAF5E9]'
                    }`}
                  >
                    <span>{config.icon}</span>
                    <span>{obj.name}: {config.label}</span>
                  </div>
                </div>
              );
            })}

            {/* Custom Painted Mask Indicator if active */}
            {hasCustomMask && (
              <div className="absolute top-4 right-4 px-3 py-1 rounded-full woodland-plaque text-xs font-outfit font-bold flex items-center gap-1.5 shadow-md">
                <Paintbrush className="w-3.5 h-3.5" />
                <span>Custom Painted Mask Active</span>
              </div>
            )}

            {/* Inpainting Clarity Banner */}
            <div className="absolute bottom-4 left-4 right-4 px-3.5 py-2 rounded-2xl bg-[#2E3E2E]/90 text-[#F6F0E1] text-xs font-outfit backdrop-blur-md flex items-center justify-between border border-[#F6F0E1]/15">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#9DC279] shrink-0" />
                <span>
                  {keepCount} items & all walls/windows 100% frozen
                </span>
              </span>
              <span className="text-[#DFC48C] font-bold">
                {replaceCount + restyleCount + removeCount} items targeted for inpaint
              </span>
            </div>

          </div>

          {/* Paint Custom Area CTA */}
          <div className="flex items-center justify-between p-4 rounded-2xl woodland-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECE4D0] text-[#5F734A] border border-[#D5CBB3] flex items-center justify-center shrink-0">
                <Paintbrush className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-outfit text-xs font-bold text-[#2F3B2B]">
                  Want pixel-level custom precision?
                </h4>
                <p className="font-outfit text-xs text-[#5E5748]">
                  Paint or erase freehand masks directly on any corner or surface.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenPaintCustom}
              className="px-4 py-2 rounded-full border border-[#5F734A] text-[#4F633C] bg-[#ECE4D0] hover:bg-[#5F734A] hover:text-[#FAF6EB] text-xs font-outfit font-bold transition-all shadow-xs"
            >
              {hasCustomMask ? 'Edit Custom Mask' : 'Paint Custom Area'}
            </button>
          </div>
        </div>

        {/* Right: Object Action Selector Panel */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Active Object Controller */}
          {selectedObject ? (
            <div className="rounded-3xl bg-[#F6F0E1] border-2 border-[#5F734A] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#5F734A] font-outfit">
                  Selected Object
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#ECE4D0] text-[#363126] border border-[#D5CBB3] font-outfit font-bold">
                  {selectedObject.category}
                </span>
              </div>
              <h3 className="font-editorial text-2xl text-[#2F3B2B] font-semibold mb-1">
                {selectedObject.name}
              </h3>
              <p className="font-outfit text-xs text-[#5E5748] mb-5">
                {selectedObject.notes || 'Choose the exact inpainting behavior for this item:'}
              </p>

              {/* 4 Action Buttons for Selected Object */}
              <div className="grid grid-cols-2 gap-2.5 mb-5">
                {(['replace', 'restyle', 'remove', 'keep'] as ObjectAction[]).map((actionKey) => {
                  const cfg = ACTION_CONFIG[actionKey];
                  const isActive = selectedObject.action === actionKey;

                  return (
                    <button
                      key={actionKey}
                      type="button"
                      onClick={() => onUpdateObjectAction(selectedObject.id, actionKey)}
                      className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                        isActive
                          ? `${cfg.bg} border-2 shadow-sm scale-[1.01]`
                          : 'border-[#D5CBB3] bg-[#FAF5E9] hover:border-[#9C7148] hover:bg-[#ECE4D0]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`flex items-center gap-1.5 font-outfit text-xs font-bold ${cfg.color}`}>
                          {cfg.icon}
                          {cfg.label}
                        </span>
                        {isActive && <Check className="w-3.5 h-3.5 text-[#4F633C]" />}
                      </div>
                      <p className="font-outfit text-[11px] text-[#5E5748] leading-tight">
                        {cfg.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-outfit text-[#5E5748] bg-[#ECE4D0] p-2.5 rounded-xl border border-[#D5CBB3] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#5F734A] shrink-0 mt-0.5" />
                <span>
                  {selectedObject.action === 'keep' && 'This item will remain 100% frozen in the final photo.'}
                  {selectedObject.action === 'replace' && 'This item will be cleanly swapped with a matching piece from your selected style.'}
                  {selectedObject.action === 'restyle' && 'The silhouette will stay, but upholstery texture and finishes will be updated.'}
                  {selectedObject.action === 'remove' && 'This item will be erased and the floor/wall seamlessly inpainted behind it.'}
                </span>
              </div>

            </div>
          ) : (
            <div className="rounded-3xl woodland-card p-6 text-center text-xs text-[#7A725F]">
              Select an item on the image or list below.
            </div>
          )}

          {/* Quick Item List to Switch Objects */}
          <div className="rounded-3xl woodland-card p-5">
            <h4 className="font-editorial text-sm font-semibold text-[#2F3B2B] mb-3">
              All Objects Status ({detectedObjects.length})
            </h4>
            <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1 custom-scrollbar">
              {detectedObjects.map((obj) => {
                const isSelected = selectedObjectId === obj.id;
                const cfg = ACTION_CONFIG[obj.action];

                return (
                  <div
                    key={obj.id}
                    onClick={() => setSelectedObjectId(obj.id)}
                    className={`cursor-pointer rounded-2xl p-2.5 border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-2 border-[#5F734A] bg-[#ECE4D0]'
                        : 'border-[#D5CBB3] bg-[#FAF5E9] hover:border-[#9C7148]'
                    }`}
                  >
                    <span className="font-outfit text-xs font-bold text-[#363126]">
                      {obj.name}
                    </span>
                    <span className={`text-xs font-outfit font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${cfg.color} ${cfg.bg}`}>
                      {cfg.icon}
                      <span>{cfg.label}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onBackToAnalysis}
              className="py-3.5 px-5 rounded-full btn-oat text-xs font-outfit flex items-center gap-1.5 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              onClick={onContinueToPreferences}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-full btn-woodland font-outfit font-bold text-sm shadow-md group"
            >
              <span>Design Preferences</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
