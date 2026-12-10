import React, { useState, useRef } from 'react';
import type { DemoRoom } from '../types';
import { DEMO_ROOMS } from '../data/mockData';
import { UploadCloud, Image as ImageIcon, Sparkles, Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';

interface UploadRoomStepProps {
  onImageSelected: (imageUrl: string, roomType: string, demoId?: string) => void;
  onContinueToAnalysis: () => void;
  currentImage: string;
}

export const UploadRoomStep: React.FC<UploadRoomStepProps> = ({
  onImageSelected,
  onContinueToAnalysis,
  currentImage
}) => {
  const [selectedDemoId, setSelectedDemoId] = useState<string>(DEMO_ROOMS[0].id);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelected(event.target.result as string, 'Custom Living Space');
          setSelectedDemoId('');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelected(event.target.result as string, 'Custom Living Space');
          setSelectedDemoId('');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectDemo = (demo: DemoRoom) => {
    setSelectedDemoId(demo.id);
    onImageSelected(demo.originalImage, demo.roomType, demo.id);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      
      {/* Title */}
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5F734A] font-outfit">
          Step 2 of 6 • Spatial Capture
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#2F3B2B] font-semibold mt-1 mb-2">
          Upload your room photo
        </h2>
        <p className="font-outfit text-sm text-[#5E5748] max-w-xl mx-auto">
          Our spatial AI engine reads your room's depth planes, window light sources, and furniture positions.
        </p>
      </div>

      {/* Main Grid: Upload Area & Quick Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Upload Box & Image Preview */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Immediate Image Preview (if image selected) */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-[#D5CBB3] bg-[#F6F0E1] shadow-sm aspect-[16/10] group">
            <img
              src={currentImage}
              alt="Room Preview"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-xs font-outfit font-semibold backdrop-blur-md flex items-center gap-1.5 border border-[#F6F0E1]/20">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#9DC279]" />
              <span>Room Ready for Scan</span>
            </div>
            <div className="absolute bottom-4 right-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-full bg-[#F6F0E1]/95 hover:bg-[#F6F0E1] text-[#2F3B2B] border border-[#D5CBB3] text-xs font-outfit font-bold shadow-md backdrop-blur-md transition-all"
              >
                Change Photo
              </button>
            </div>
          </div>

          {/* Drag & Drop Box */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? 'border-[#5F734A] bg-[#5F734A]/10'
                : 'border-[#C9BEA2] bg-[#F6F0E1] hover:border-[#5F734A] hover:bg-[#ECE4D0]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-[#ECE4D0] text-[#5F734A] flex items-center justify-center mx-auto mb-3 border border-[#D5CBB3]">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="font-outfit text-sm font-bold text-[#363126]">
              Drop your room photo here, or <span className="text-[#5F734A] underline">browse files</span>
            </p>
            <p className="font-outfit text-xs text-[#7A725F] mt-1">
              Supports JPEG, PNG, WEBP (up to 15MB)
            </p>
          </div>

          {/* Architectural Pro Tip */}
          <div className="rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3] p-4 flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-full bg-[#9C7148]/15 text-[#9C7148] flex items-center justify-center shrink-0 mt-0.5">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-outfit text-xs font-bold uppercase tracking-wider text-[#2F3B2B]">
                Architectural Tip for Best Results
              </h4>
              <p className="font-outfit text-xs text-[#5E5748] leading-relaxed mt-0.5">
                Use one well-lit, wide view of the room taken at chest height from a corner or doorway. This gives the AI clear sightlines of your door frames, window light, and floor geometry.
              </p>
            </div>
          </div>

        </div>

        {/* Right: Curated Sample Spaces & Analyze CTA */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="rounded-3xl woodland-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-4 h-4 text-[#5F734A]" />
              <h3 className="font-editorial text-lg text-[#2F3B2B] font-semibold">
                Or try with sample Indian spaces
              </h3>
            </div>
            <p className="font-outfit text-xs text-[#5E5748] mb-4">
              Don't have a photo right now? Explore with real architectural layout templates:
            </p>

            <div className="space-y-3">
              {DEMO_ROOMS.map((demo) => {
                const isSelected = selectedDemoId === demo.id;
                return (
                  <div
                    key={demo.id}
                    onClick={() => handleSelectDemo(demo)}
                    className={`cursor-pointer rounded-2xl p-3 border transition-all flex items-center gap-3.5 ${
                      isSelected
                        ? 'border-2 border-[#5F734A] bg-[#ECE4D0] shadow-xs'
                        : 'border-[#D5CBB3] hover:border-[#9C7148] bg-[#FAF5E9]'
                    }`}
                  >
                    <img
                      src={demo.originalImage}
                      alt={demo.name}
                      className="w-16 h-14 rounded-xl object-cover shrink-0 border border-[#D5CBB3]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-outfit text-xs font-bold text-[#363126] truncate">
                          {demo.name}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] font-bold text-[#5F734A] uppercase tracking-wide">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="font-outfit text-[11px] text-[#7A725F] truncate mt-0.5">
                        {demo.roomType} • {demo.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Primary CTA: Analyze My Room */}
          <div className="pt-2">
            <button
              onClick={onContinueToAnalysis}
              className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-full btn-woodland font-outfit font-bold text-base shadow-md group"
            >
              <Sparkles className="w-5 h-5 text-[#EFE0AE]" />
              <span>Analyze My Room</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="text-center font-outfit text-[11px] text-[#5E5748] mt-2">
              Runs instant spatial object detection and structural horizon scan
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
