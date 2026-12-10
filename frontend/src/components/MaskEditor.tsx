import React, { useRef, useState, useCallback } from 'react';
import { Paintbrush, Eraser, RotateCcw, Eye, EyeOff, Sparkles, Sliders, Shield } from 'lucide-react';

interface MaskEditorProps {
  imageSrc: string;
  onMaskChange: (maskDataUrl: string | null, hasMask: boolean) => void;
  onDoneEditing?: () => void;
  onTriggerInpaint?: () => void;
  isGenerating?: boolean;
}

export const MaskEditor: React.FC<MaskEditorProps> = ({
  imageSrc,
  onMaskChange,
  onDoneEditing,
  onTriggerInpaint,
  isGenerating = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [activeTool, setActiveTool] = useState<'brush' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState<number>(36);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasMask, setHasMask] = useState<boolean>(false);
  const [showMaskOverlay, setShowMaskOverlay] = useState<boolean>(true);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);

  // Update canvas size when image loads or resizes
  const handleImageLoad = () => {
    if (imgRef.current && canvasRef.current) {
      const naturalWidth = imgRef.current.naturalWidth || 800;
      const naturalHeight = imgRef.current.naturalHeight || 600;
      
      canvasRef.current.width = naturalWidth;
      canvasRef.current.height = naturalHeight;
      
      // Initialize blank canvas
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, naturalWidth, naturalHeight);
      }
    }
  };

  // Convert current drawing to binary black & white mask (White = Inpaint target, Black = Protected structure)
  const generateBinaryMask = useCallback(() => {
    if (!canvasRef.current) return null;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const exportCtx = exportCanvas.getContext('2d');
    if (!exportCtx) return null;

    // Fill black background (Protected)
    exportCtx.fillStyle = '#000000';
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // Get alpha data from visual canvas
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    let paintedPixels = 0;

    const maskData = exportCtx.createImageData(canvas.width, canvas.height);
    const mData = maskData.data;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha > 15) {
        paintedPixels++;
        mData[i] = 255;     // R
        mData[i + 1] = 255; // G
        mData[i + 2] = 255; // B
        mData[i + 3] = 255; // Alpha
      } else {
        mData[i] = 0;
        mData[i + 1] = 0;
        mData[i + 2] = 0;
        mData[i + 3] = 255;
      }
    }

    exportCtx.putImageData(maskData, 0, 0);
    const hasAnyMask = paintedPixels > 100;
    setHasMask(hasAnyMask);

    const maskUrl = hasAnyMask ? exportCanvas.toDataURL('image/png') : null;
    onMaskChange(maskUrl, hasAnyMask);
    return maskUrl;
  }, [onMaskChange]);

  // Save state for undo
  const saveState = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHistory((prev) => [...prev.slice(-10), snapshot]);
  };

  const handleUndo = () => {
    if (!canvasRef.current || history.length === 0) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    const newHistory = [...history];
    const previousState = newHistory.pop();
    setHistory(newHistory);
    
    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
    } else {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    generateBinaryMask();
  };

  const handleClear = () => {
    if (!canvasRef.current) return;
    saveState();
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setHasMask(false);
    onMaskChange(null, false);
  };

  // Convert mouse/touch coordinates from display space to canvas natural coordinate space
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  // Drawing Handlers
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    saveState();
    setIsDrawing(true);
    const { x, y } = getCanvasCoords(e);
    draw(x, y, true);
  };

  const draw = (x: number, y: number, isStarting = false) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (activeTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      // High-visibility warm moss/amber overlay for user visual feedback
      ctx.strokeStyle = 'rgba(130, 165, 92, 0.72)';
      ctx.fillStyle = 'rgba(130, 165, 92, 0.72)';
    }

    if (isStarting) {
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handlePointerMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

    if (!isDrawing) return;
    const { x, y } = getCanvasCoords(e);
    draw(x, y);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDrawing) return;
    const { x, y } = getCanvasCoords(e);
    draw(x, y);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.beginPath();
    }
    generateBinaryMask();
  };

  // Quick Preset Mask helpers (1-click auto selection)
  const applyPresetMask = (preset: 'sofa' | 'rug' | 'lighting' | 'wall') => {
    if (!canvasRef.current) return;
    saveState();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const w = canvasRef.current.width;
    const h = canvasRef.current.height;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(130, 165, 92, 0.72)';

    ctx.beginPath();
    if (preset === 'sofa') {
      // Seating area: middle-lower portion
      ctx.roundRect(w * 0.18, h * 0.45, w * 0.64, h * 0.38, 20);
    } else if (preset === 'rug') {
      // Floor plane: bottom trapezoid
      ctx.moveTo(w * 0.15, h * 0.95);
      ctx.lineTo(w * 0.85, h * 0.95);
      ctx.lineTo(w * 0.70, h * 0.62);
      ctx.lineTo(w * 0.30, h * 0.62);
      ctx.closePath();
    } else if (preset === 'lighting') {
      // Ceiling center
      ctx.arc(w * 0.5, h * 0.22, Math.min(w, h) * 0.14, 0, Math.PI * 2);
    } else if (preset === 'wall') {
      // Center accent wall
      ctx.roundRect(w * 0.22, h * 0.15, w * 0.56, h * 0.42, 10);
    }
    ctx.fill();
    generateBinaryMask();
  };

  return (
    <div className="relative w-full h-full flex flex-col rounded-3xl overflow-hidden bg-[#222F22] border border-[#3E523D] shadow-2xl select-none">
      
      {/* Top Floating Header & Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#2E3E2E]/95 backdrop-blur-md border-b border-[#3F533E] z-20">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl woodland-plaque font-bold text-xs">
            <Paintbrush className="w-3.5 h-3.5" />
            <span>Targeted Inpainting Mask</span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#C6D1B8]">
            <Shield className="w-3 h-3 text-[#9DC279]" />
            Unpainted walls, windows & geometry remain 100% frozen
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Mask Visibility */}
          <button
            onClick={() => setShowMaskOverlay(!showMaskOverlay)}
            className="p-1.5 rounded-lg bg-[#3C503B] hover:bg-[#496147] text-[#EFE9D8] text-xs flex items-center gap-1"
            title={showMaskOverlay ? 'Hide Mask Overlay' : 'Show Mask Overlay'}
          >
            {showMaskOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#DFC48C]" />}
            <span className="text-[10px] hidden md:inline">{showMaskOverlay ? 'Mask Visible' : 'Mask Hidden'}</span>
          </button>

          {/* Undo */}
          <button
            onClick={handleUndo}
            disabled={history.length === 0}
            className="p-1.5 rounded-lg bg-[#3C503B] hover:bg-[#496147] text-[#EFE9D8] disabled:opacity-40 text-xs"
            title="Undo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Clear */}
          <button
            onClick={handleClear}
            className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#496147] text-[#EFE9D8] text-[11px] font-semibold"
          >
            Clear Mask
          </button>

          {/* Done Editing */}
          {onDoneEditing && (
            <button
              onClick={onDoneEditing}
              className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#496147] text-[#EFE9D8] text-[11px] font-semibold"
            >
              Done
            </button>
          )}

          {/* Done / Trigger */}
          {onTriggerInpaint && (
            <button
              onClick={onTriggerInpaint}
              disabled={isGenerating || !hasMask}
              className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all ${
                !hasMask
                  ? 'bg-[#364735] text-[#8E9F82] cursor-not-allowed'
                  : 'btn-woodland'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EFE0AE]" />
              <span>Inpaint Marked Area</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Canvas Viewport */}
      <div
        ref={containerRef}
        className="relative flex-1 flex items-center justify-center overflow-hidden bg-[#1D281D] p-2 cursor-crosshair"
        onMouseLeave={() => {
          setCursorPos(null);
          stopDrawing();
        }}
      >
        <div className="relative max-w-full max-h-full flex items-center justify-center">
          {/* Base Original Room Image */}
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Room Reference"
            onLoad={handleImageLoad}
            className="max-h-[calc(100vh-250px)] max-w-full object-contain pointer-events-none select-none rounded-xl"
          />

          {/* Interactive Mask Overlay Canvas */}
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={handlePointerMove}
            onMouseUp={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={handleTouchMove}
            onTouchEnd={stopDrawing}
            style={{
              opacity: showMaskOverlay ? 1 : 0,
              pointerEvents: 'auto'
            }}
            className="absolute inset-0 w-full h-full object-contain rounded-xl"
          />

          {/* Visual Brush Cursor Ring */}
          {cursorPos && (
            <div
              style={{
                left: cursorPos.x,
                top: cursorPos.y,
                width: brushSize,
                height: brushSize,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute rounded-full pointer-events-none border-2 transition-transform duration-75 ${
                activeTool === 'eraser'
                  ? 'border-[#F6F0E1] bg-[#F6F0E1]/20'
                  : 'border-[#9DC279] bg-[#82A55C]/30 ring-2 ring-[#82A55C]/25'
              }`}
            />
          )}
        </div>

        {/* Empty mask hint banner */}
        {!hasMask && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#2E3E2E]/92 backdrop-blur-md border border-[#F6F0E1]/15 text-[#F6F0E1] text-xs font-medium shadow-2xl flex items-center gap-2 pointer-events-none">
            <Paintbrush className="w-3.5 h-3.5 text-[#DFC48C]" />
            <span>Brush over any furniture, rugs, or lighting you want fal.ai to replace</span>
          </div>
        )}
      </div>

      {/* Bottom Floating Brush & Preset Toolbar */}
      <div className="p-3 bg-[#2E3E2E]/95 backdrop-blur-md border-t border-[#3F533E] flex flex-wrap items-center justify-between gap-3 z-20">
        
        {/* Tool Selector: Brush vs Eraser */}
        <div className="flex items-center gap-1.5 bg-[#222F22] p-1 rounded-xl border border-[#3F533E]">
          <button
            onClick={() => setActiveTool('brush')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTool === 'brush'
                ? 'bg-[#5F734A] text-[#FAF6EB] shadow-sm'
                : 'text-[#B9C8AA] hover:text-[#F6F0E1]'
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span>Brush (Paint)</span>
          </button>
          <button
            onClick={() => setActiveTool('eraser')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTool === 'eraser'
                ? 'bg-[#F6F0E1] text-[#2E3E2E] shadow-sm'
                : 'text-[#B9C8AA] hover:text-[#F6F0E1]'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>
        </div>

        {/* Brush Size Slider */}
        <div className="flex items-center gap-2 bg-[#222F22] px-3 py-1.5 rounded-xl border border-[#3F533E]">
          <Sliders className="w-3.5 h-3.5 text-[#B9C8AA]" />
          <span className="text-[11px] font-semibold text-[#B9C8AA]">Size:</span>
          <input
            type="range"
            min="12"
            max="90"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-24 accent-[#7A9162] cursor-pointer h-1.5 bg-[#3F533E] rounded-lg"
          />
          <span className="text-xs font-mono text-[#F6F0E1] w-6 text-right">{brushSize}px</span>
        </div>

        {/* 1-Click Quick Mask Presets */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase font-bold text-[#A5B697] tracking-wider hidden lg:inline">
            Quick Auto-Select:
          </span>
          <button
            onClick={() => applyPresetMask('sofa')}
            className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#4B6349] text-[#EFE9D8] text-[11px] font-semibold"
          >
            🛋️ Sofa Area
          </button>
          <button
            onClick={() => applyPresetMask('rug')}
            className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#4B6349] text-[#EFE9D8] text-[11px] font-semibold"
          >
            🪴 Floor / Rug
          </button>
          <button
            onClick={() => applyPresetMask('lighting')}
            className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#4B6349] text-[#EFE9D8] text-[11px] font-semibold"
          >
            💡 Pendant Light
          </button>
          <button
            onClick={() => applyPresetMask('wall')}
            className="px-2.5 py-1 rounded-lg bg-[#3C503B] hover:bg-[#4B6349] text-[#EFE9D8] text-[11px] font-semibold"
          >
            🖼️ Wall
          </button>
        </div>

      </div>

    </div>
  );
};
