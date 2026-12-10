import React from 'react';
import type { SourcedProduct } from '../types';
import { THEME_OPTIONS, DEMO_ROOMS } from '../data/mockData';
import { DesignControls } from './DesignControls';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { MaskEditor } from './MaskEditor';
import { SourcingPanel } from './SourcingPanel';
import { Download, Sparkles, ArrowLeft } from 'lucide-react';

interface StudioViewProps {
  // Theme & Rooms
  selectedThemeId: string;
  onSelectTheme: (id: string) => void;
  selectedRoomType: string;
  onRoomTypeChange: (type: string) => void;
  selectedBudget: number;
  onBudgetChange: (budget: number) => void;
  userPrompt: string;
  onPromptChange: (prompt: string) => void;
  
  // Mode & Presets
  redesignMode: 'inpaint' | 'depth';
  onRedesignModeChange: (mode: 'inpaint' | 'depth') => void;
  selectedTargets: string[];
  onToggleTarget: (target: string) => void;
  depthStrength: number;
  onDepthStrengthChange: (val: number) => void;
  colours: string;
  onColoursChange: (val: string) => void;
  itemsToAdd: string;
  onItemsToAddChange: (val: string) => void;
  itemsToRemove: string;
  onItemsToRemoveChange: (val: string) => void;
  itemsToModify: string;
  onItemsToModifyChange: (val: string) => void;

  // Media & Canvas
  uploadedImage: string;
  generatedImage: string;
  canvasViewMode: 'split' | 'hotspots' | 'sideBySide' | 'mask';
  onCanvasViewModeChange: (mode: 'split' | 'hotspots' | 'sideBySide' | 'mask') => void;
  onMaskChange: (mask: string | null, hasMask: boolean) => void;
  isGenerating: boolean;
  onTriggerGenerate: () => void;

  // Sourcing & BOM
  sourcedProducts: SourcedProduct[];
  selectedProduct: SourcedProduct | null;
  onSelectProduct: (p: SourcedProduct) => void;
  onOpenProcurement: () => void;

  // Navigation
  onReturnToGuided: () => void;
}

export const StudioView: React.FC<StudioViewProps> = ({
  selectedThemeId,
  onSelectTheme,
  selectedRoomType,
  onRoomTypeChange,
  selectedBudget,
  onBudgetChange,
  userPrompt,
  onPromptChange,
  redesignMode,
  onRedesignModeChange,
  selectedTargets,
  onToggleTarget,
  depthStrength,
  onDepthStrengthChange,
  colours,
  onColoursChange,
  itemsToAdd,
  onItemsToAddChange,
  itemsToRemove,
  onItemsToRemoveChange,
  itemsToModify,
  onItemsToModifyChange,
  uploadedImage,
  generatedImage,
  canvasViewMode,
  onCanvasViewModeChange,
  onMaskChange,
  isGenerating,
  onTriggerGenerate,
  sourcedProducts,
  selectedProduct,
  onSelectProduct,
  onOpenProcurement,
  onReturnToGuided
}) => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-4 space-y-4">
      
      {/* Studio Header Bar with Exit to Guided Experience */}
      <div className="flex items-center justify-between bg-[#F6F0E1] border border-[#D5CBB3] rounded-2xl px-4 py-2.5 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onReturnToGuided}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-oat text-xs font-outfit transition-all"
          >
            <ArrowLeft className="w-4 h-4 text-[#5F734A]" />
            <span>← Return to Guided Flow</span>
          </button>
          <span className="hidden sm:inline text-xs font-outfit text-[#5E5748] font-medium">
            Power Studio: Fine-tune inpainting masks, depth weights & Indian catalog sourcing
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onTriggerGenerate}
            disabled={isGenerating}
            className="px-4 py-1.5 rounded-full btn-woodland text-xs font-outfit font-bold shadow-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EFE0AE]" />
            <span>{isGenerating ? 'Rendering...' : 'Regenerate'}</span>
          </button>
        </div>
      </div>

      {/* Three Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN: Controls & Presets (3.5 cols) */}
        <section className="lg:col-span-4 xl:col-span-3.5 h-[calc(100vh-140px)] lg:sticky lg:top-[80px]">
          <DesignControls
            themes={THEME_OPTIONS}
            selectedThemeId={selectedThemeId}
            onSelectTheme={onSelectTheme}
            demoRooms={DEMO_ROOMS}
            onSelectDemoRoom={(_d) => {}}
            roomType={selectedRoomType}
            setRoomType={onRoomTypeChange}
            budget={selectedBudget}
            setBudget={onBudgetChange}
            userPrompt={userPrompt}
            setUserPrompt={onPromptChange}
            colours={colours}
            setColours={onColoursChange}
            itemsToAdd={itemsToAdd}
            setItemsToAdd={onItemsToAddChange}
            itemsToRemove={itemsToRemove}
            setItemsToRemove={onItemsToRemoveChange}
            itemsToModify={itemsToModify}
            setItemsToModify={onItemsToModifyChange}
            onUploadImage={(_f) => {}}
            uploadedImage={uploadedImage}
            onTriggerGenerate={onTriggerGenerate}
            isGenerating={isGenerating}
            progress={isGenerating ? 75 : 0}
            statusMessage={isGenerating ? 'Synthesizing...' : 'Ready'}
            redesignMode={redesignMode}
            setRedesignMode={onRedesignModeChange}
            hasMask={canvasViewMode === 'mask'}
            onOpenMaskCanvas={() => onCanvasViewModeChange('mask')}
            selectedTargets={selectedTargets}
            onToggleTarget={onToggleTarget}
            depthStrength={depthStrength}
            setDepthStrength={onDepthStrengthChange}
          />
        </section>

        {/* CENTER COLUMN: Visual Viewport (5.5 cols) */}
        <section className="lg:col-span-5 xl:col-span-5.5 flex flex-col h-[calc(100vh-140px)]">
          <div className="flex-1 rounded-3xl woodland-card p-3 flex flex-col overflow-hidden">
            
            {/* View Mode Tabs */}
            <div className="flex items-center justify-between pb-3 border-b border-[#D5CBB3] mb-3">
              <div className="flex items-center gap-1 bg-[#ECE4D0] p-1 rounded-full border border-[#D5CBB3]">
                <button
                  onClick={() => onCanvasViewModeChange('split')}
                  className={`px-3 py-1 rounded-full text-xs font-outfit font-bold transition-all ${
                    canvasViewMode === 'split' ? 'bg-[#5F734A] text-[#FAF6EB] shadow-xs' : 'text-[#5E5748] hover:text-[#2F3B2B]'
                  }`}
                >
                  Slider
                </button>
                <button
                  onClick={() => onCanvasViewModeChange('hotspots')}
                  className={`px-3 py-1 rounded-full text-xs font-outfit font-bold transition-all ${
                    canvasViewMode === 'hotspots' ? 'bg-[#5F734A] text-[#FAF6EB] shadow-xs' : 'text-[#5E5748] hover:text-[#2F3B2B]'
                  }`}
                >
                  Hotspots
                </button>
                <button
                  onClick={() => onCanvasViewModeChange('sideBySide')}
                  className={`px-3 py-1 rounded-full text-xs font-outfit font-bold transition-all ${
                    canvasViewMode === 'sideBySide' ? 'bg-[#5F734A] text-[#FAF6EB] shadow-xs' : 'text-[#5E5748] hover:text-[#2F3B2B]'
                  }`}
                >
                  Side-by-Side
                </button>
                <button
                  onClick={() => onCanvasViewModeChange('mask')}
                  className={`px-3 py-1 rounded-full text-xs font-outfit font-bold transition-all ${
                    canvasViewMode === 'mask' ? 'bg-[#9C7148] text-[#FAF6EB] shadow-xs' : 'text-[#5E5748] hover:text-[#2F3B2B]'
                  }`}
                >
                  Mask Brush
                </button>
              </div>

              <a
                href={generatedImage}
                download="Roomora_Design.jpg"
                className="w-8 h-8 rounded-full border border-[#D5CBB3] bg-[#ECE4D0] hover:bg-[#E2D8BE] flex items-center justify-center text-[#2F3B2B] shadow-xs"
                title="Download Redesign"
              >
                <Download className="w-4 h-4 text-[#5F734A]" />
              </a>
            </div>

            {/* Canvas Core */}
            <div className="flex-1 relative rounded-2xl overflow-hidden bg-[#243124]">
              {canvasViewMode === 'mask' && (
                <MaskEditor
                  imageSrc={uploadedImage}
                  onMaskChange={onMaskChange}
                  onDoneEditing={() => onCanvasViewModeChange('split')}
                  onTriggerInpaint={onTriggerGenerate}
                  isGenerating={isGenerating}
                />
              )}

              {canvasViewMode === 'split' && (
                <BeforeAfterSlider
                  originalImage={uploadedImage}
                  generatedImage={generatedImage}
                  products={sourcedProducts}
                  selectedProductId={selectedProduct?.id}
                  onSelectProduct={onSelectProduct}
                  showHotspots={false}
                />
              )}

              {canvasViewMode === 'hotspots' && (
                <BeforeAfterSlider
                  originalImage={uploadedImage}
                  generatedImage={generatedImage}
                  products={sourcedProducts}
                  selectedProductId={selectedProduct?.id}
                  onSelectProduct={onSelectProduct}
                  showHotspots={true}
                />
              )}

              {canvasViewMode === 'sideBySide' && (
                <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-3 p-3">
                  <div className="relative rounded-xl overflow-hidden border border-[#445742]">
                    <img src={uploadedImage} alt="Original" className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-[10px] font-outfit font-bold">
                      Original Space
                    </div>
                  </div>
                  <div className="relative rounded-xl overflow-hidden border border-[#445742]">
                    <img src={generatedImage} alt="Redesign" className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#5F734A] text-[#FAF6EB] text-[10px] font-outfit font-bold">
                      AI Inpainted Redesign
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </section>

        {/* RIGHT COLUMN: Sourcing & Marketplace (3 cols) */}
        <section className="lg:col-span-3 xl:col-span-3 h-[calc(100vh-140px)] lg:sticky lg:top-[80px]">
          <SourcingPanel
            products={sourcedProducts}
            selectedProductId={selectedProduct?.id || null}
            onSelectProduct={onSelectProduct}
            allocatedBudget={selectedBudget}
            onOpenProcurement={onOpenProcurement}
          />
        </section>

      </div>

    </div>
  );
};
