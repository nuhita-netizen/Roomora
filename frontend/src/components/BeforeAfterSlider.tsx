import React, { useState, useRef, useCallback } from 'react';
import type { SourcedProduct } from '../types';

interface BeforeAfterSliderProps {
  originalImage: string;
  generatedImage: string;
  products?: SourcedProduct[];
  selectedProductId?: number | null;
  onSelectProduct?: (product: SourcedProduct) => void;
  showHotspots?: boolean;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  originalImage,
  generatedImage,
  products = [],
  selectedProductId,
  onSelectProduct,
  showHotspots = true
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl bg-[#243124] border border-[#445742]">
      <div
        ref={containerRef}
        className="relative w-full h-full cursor-ew-resize overflow-hidden"
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={() => setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
        onTouchMove={handleTouchMove}
      >
        {/* Background Image: Original Room */}
        <div className="absolute inset-0 w-full h-full">
          <img
            src={originalImage}
            alt="Original Space"
            className="w-full h-full object-cover pointer-events-none"
          />
          <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-[#2E3E2E]/88 backdrop-blur-md text-[#F6F0E1] text-[11px] font-bold tracking-wider uppercase border border-[#F6F0E1]/20 shadow-lg">
            📷 Original Space
          </div>
        </div>

        {/* Foreground Image: AI Redesigned Room (Clipped) */}
        <div
          className="absolute inset-0 w-full h-full overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <img
            src={generatedImage}
            alt="AI Redesigned Room"
            className="w-full h-full object-cover pointer-events-none"
          />
          
          <div className="absolute top-4 right-4 z-10 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#5F734A]/95 to-[#9C7148]/95 backdrop-blur-md text-[#FAF6EB] text-[11px] font-bold tracking-wider uppercase border border-[#F6F0E1]/30 shadow-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#D8ECAC] animate-pulse"></span>
            ✨ Roomora AI Redesign
          </div>

          {/* Interactive Hotspot Pins on Redesigned Canvas */}
          {showHotspots && products.map((product) => {
            if (!product.hotspot) return null;
            const isSelected = selectedProductId === product.id;
            return (
              <div
                key={product.id}
                style={{
                  left: `${product.hotspot.x}%`,
                  top: `${product.hotspot.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-20 group cursor-pointer transition-transform ${isSelected ? 'scale-125' : 'hover:scale-110'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProduct?.(product);
                }}
              >
                {/* Glowing Marker */}
                <div className="relative flex items-center justify-center">
                  <div className="w-7 h-7 rounded-full bg-[#5F734A] text-[#FAF6EB] flex items-center justify-center font-bold text-xs shadow-xl ring-2 ring-[#F6F0E1] hotspot-pulse">
                    ₹
                  </div>
                  {/* Tooltip on hover */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                    <div className="bg-[#2E3E2E]/96 text-[#F6F0E1] px-3 py-1.5 rounded-xl shadow-2xl border border-[#5B7257] text-center whitespace-nowrap">
                      <p className="text-[11px] font-bold leading-tight">{product.name}</p>
                      <p className="text-[10px] text-[#DFC48C] font-semibold">₹{product.amount.toLocaleString()} • {product.vendor_name}</p>
                    </div>
                    <div className="w-2 h-2 bg-[#2E3E2E] rotate-45 -mt-1 border-r border-b border-[#5B7257]"></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Divider Bar & Handle */}
        <div
          className="absolute top-0 bottom-0 z-30 w-1 bg-[#F6F0E1] shadow-[0_0_12px_rgba(30,42,30,0.6)] cursor-ew-resize flex items-center justify-center"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="w-9 h-9 rounded-full bg-[#F6F0E1] border-2 border-[#5F734A] shadow-2xl flex items-center justify-center text-[#2E3E2E] transition-transform hover:scale-110">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M8 9l-3 3m0 0l3 3m-3-3h14m-3-6l3 3m0 0l-3 3"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Floating Control Bar for Slider */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#2E3E2E]/88 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#F6F0E1]/20 text-[#F6F0E1] text-xs shadow-2xl">
        <button
          onClick={() => setSliderPosition(0)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${sliderPosition <= 5 ? 'bg-[#F6F0E1] text-[#2E3E2E] font-bold' : 'hover:bg-[#F6F0E1]/15'}`}
        >
          Original (Before)
        </button>
        <button
          onClick={() => setSliderPosition(50)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${sliderPosition > 40 && sliderPosition < 60 ? 'bg-[#F6F0E1] text-[#2E3E2E] font-bold' : 'hover:bg-[#F6F0E1]/15'}`}
        >
          50 / 50 Split
        </button>
        <button
          onClick={() => setSliderPosition(100)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${sliderPosition >= 95 ? 'bg-[#F6F0E1] text-[#2E3E2E] font-bold' : 'hover:bg-[#F6F0E1]/15'}`}
        >
          AI Redesign (After)
        </button>
      </div>
    </div>
  );
};
