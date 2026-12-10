import React, { useState } from 'react';
import type { SourcedProduct, DetectedObject, DesignVersion } from '../types';
import { THEME_OPTIONS } from '../data/mockData';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import {
  Sparkles,
  Download,
  FileSpreadsheet,
  UserCheck,
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck,
  CheckCircle2,
  X,
  History,
  Wand2,
  ShoppingBag
} from 'lucide-react';

interface ResultsStepProps {
  originalImage: string;
  generatedImage: string;
  sourcedProducts: SourcedProduct[];
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  budget: number;
  detectedObjects: DetectedObject[];
  versions: DesignVersion[];
  activeVersionId: string;
  onSelectVersion: (version: DesignVersion) => void;
  onCreateModifiedVersion: (instruction: string, itemsToChange: string[]) => void;
  isGenerating: boolean;
  onEditSelectedItems: () => void;
  onOpenStudioView: () => void;
  onOpenProcurementModal: () => void;
}

const QUICK_CHANGE_OPTIONS = ['Sofa', 'Bed', 'Curtains', 'Lighting', 'Wall colour', 'Rug'];

export const ResultsStep: React.FC<ResultsStepProps> = ({
  originalImage,
  generatedImage,
  sourcedProducts,
  selectedThemeId,
  onSelectTheme,
  budget,
  detectedObjects,
  versions,
  activeVersionId,
  onSelectVersion,
  onCreateModifiedVersion,
  isGenerating,
  onEditSelectedItems,
  onOpenStudioView,
  onOpenProcurementModal
}) => {
  const [selectedProduct, setSelectedProduct] = useState<SourcedProduct | null>(null);
  const [showDesignerModal, setShowDesignerModal] = useState<boolean>(false);
  const [designerFormData, setDesignerFormData] = useState({ name: '', phone: '', city: 'Bengaluru' });
  const [designerFormSubmitted, setDesignerFormSubmitted] = useState<boolean>(false);
  const [modifyPrompt, setModifyPrompt] = useState<string>('');
  const [checkedItems, setCheckedItems] = useState<string[]>(['Sofa', 'Lighting']);

  const toggleCheckedItem = (item: string) => {
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleQuickModifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const instruction =
      modifyPrompt.trim() ||
      (checkedItems.length > 0 ? `Update ${checkedItems.join(', ')}` : 'Refine lighting & decor');
    onCreateModifiedVersion(instruction, checkedItems);
    setModifyPrompt('');
  };

  const currentTheme = THEME_OPTIONS.find((t) => t.id === selectedThemeId) || THEME_OPTIONS[0];

  // Billing Math
  const subtotal = sourcedProducts.reduce((sum, item) => sum + item.amount, 0);
  const gst = Math.round(subtotal * 0.18);
  const totalProcurement = subtotal + gst;
  const isWithinBudget = totalProcurement <= budget;
  const savings = Math.max(0, budget - totalProcurement);

  const keptItemsCount = detectedObjects.filter((o) => o.action === 'keep').length;
  const replacedItemsCount = detectedObjects.filter((o) => o.action === 'replace' || o.action === 'restyle').length;

  const handleDownloadImage = () => {
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `Roomora_${currentTheme.id}_redesign.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDesignerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDesignerFormSubmitted(true);
    setTimeout(() => {
      setShowDesignerModal(false);
      setDesignerFormSubmitted(false);
    }, 2400);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      
      {/* Step Header & Primary Action Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#C5BC9F] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6F0E1] border border-[#C9BEA2] text-[#4F633C] text-xs font-outfit font-bold mb-2 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-[#5F734A]" />
            <span>Targeted Transformation Complete • Architecture Preserved</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#2F3B2B] font-semibold">
            Your Room Redesign & Procurement Proposal
          </h2>
          <p className="font-outfit text-sm text-[#5E5748] mt-1">
            Aesthetic: <strong className="text-[#8C6138]">{currentTheme.name}</strong> • Sourced across verified Indian artisan studios
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onEditSelectedItems}
            className="px-4 py-2 rounded-full bg-[#F6F0E1] border border-[#D5CBB3] hover:bg-[#ECE4D0] text-xs font-outfit font-bold text-[#363126] flex items-center gap-1.5 shadow-xs transition-all"
            title="Return to Step 4 to change object actions"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5F734A]" />
            <span>Edit Selected Items</span>
          </button>

          <button
            onClick={handleDownloadImage}
            className="px-4 py-2 rounded-full bg-[#F6F0E1] border border-[#D5CBB3] hover:bg-[#ECE4D0] text-xs font-outfit font-bold text-[#363126] flex items-center gap-1.5 shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[#5F734A]" />
            <span>Save Design</span>
          </button>

          <button
            onClick={onOpenStudioView}
            className="px-4 py-2 rounded-full bg-[#2E3E2E] hover:bg-[#233023] text-[#F6F0E1] text-xs font-outfit font-bold flex items-center gap-1.5 shadow-sm transition-all border border-[#445742]"
            title="Open 3-column studio for fine-tuning masks & depth conditioning"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#DFC48C]" />
            <span>Advanced Studio</span>
          </button>
        </div>
      </div>

      {/* QUICK STYLE CHIPS ("Try another style" in 1 click) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        <span className="text-xs font-outfit font-bold text-[#5E5748] shrink-0">
          Try Another Style:
        </span>
        {THEME_OPTIONS.map((theme) => {
          const isCurrent = theme.id === selectedThemeId;
          return (
            <button
              key={theme.id}
              onClick={() => onSelectTheme(theme.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-outfit transition-all flex items-center gap-1.5 ${
                isCurrent
                  ? 'bg-[#5F734A] text-[#FAF6EB] font-bold shadow-xs'
                  : 'bg-[#F6F0E1] border border-[#D5CBB3] text-[#363126] font-semibold hover:border-[#5F734A] hover:bg-[#ECE4D0]'
              }`}
            >
              <span>{theme.name}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: THE FOCAL POINT - Large Before / After Slider */}
      <div className="relative rounded-[2rem] overflow-hidden border-2 border-[#D5CBB3] bg-[#F6F0E1] shadow-md p-3 sm:p-4">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#243124]">
          <BeforeAfterSlider
            originalImage={originalImage}
            generatedImage={generatedImage}
            products={sourcedProducts}
            selectedProductId={selectedProduct?.id}
            onSelectProduct={(p) => setSelectedProduct(p)}
            showHotspots={true}
          />
        </div>

        {/* Telemetry Footer under Visual */}
        <div className="mt-3 flex flex-wrap items-center justify-between text-xs font-outfit text-[#5E5748] px-2 gap-2">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#9C7148]" />
            <span>
              Targeted inpainting refreshed {replacedItemsCount || 'selected'} objects while freezing {keptItemsCount || 'original'} structures and windows untouched.
            </span>
          </span>
          <span className="hidden sm:inline font-medium text-[#7A725F]">
            Drag vertical slider to inspect real-world material transformation
          </span>
        </div>
      </div>

      {/* SECTION 1.5: ITERATIVE VERSION HISTORY & QUICK MODIFY (Original -> v1 -> v2 -> v3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Version Timeline Chain */}
        <div className="lg:col-span-7 woodland-card rounded-3xl p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
              <History className="w-4 h-4 text-[#5F734A]" />
              <span>Design Version History ({versions.length} versions)</span>
            </h3>
            <span className="text-[11px] font-bold text-[#7A725F]">
              Click any version to inspect
            </span>
          </div>

          <div className="flex items-stretch gap-3 overflow-x-auto pb-2 custom-scrollbar">
            {/* Original Baseline Card */}
            <div className="shrink-0 w-36 woodland-subcard rounded-2xl p-2 flex flex-col justify-between opacity-90">
              <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-1.5 border border-[#D5CBB3]">
                <img src={originalImage} alt="Original Room" className="w-full h-full object-cover" />
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#2E3E2E]/90 text-[#F6F0E1] text-[9px] font-bold">
                  Original
                </span>
              </div>
              <p className="text-[10px] font-bold text-[#363126] truncate">Original Room</p>
              <p className="text-[9px] text-[#7A725F] truncate">Frozen architecture</p>
            </div>

            {versions.map((ver) => {
              const isActive = ver.id === activeVersionId;
              return (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => onSelectVersion(ver)}
                  className={`shrink-0 w-44 text-left rounded-2xl p-2 border transition-all flex flex-col justify-between ${
                    isActive
                      ? 'border-2 border-[#5F734A] bg-[#DCE5CC]/65 shadow-sm'
                      : 'border-[#D5CBB3] bg-[#FAF5E9] hover:border-[#9C7148]'
                  }`}
                >
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-1.5 border border-[#D5CBB3]">
                    <img src={ver.imageUrl} alt={ver.label} className="w-full h-full object-cover" />
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#5F734A] text-[#FAF6EB] text-[9px] font-bold">
                      {ver.label}
                    </span>
                  </div>
                  <p className="text-[11px] font-extrabold text-[#2F3B2B] truncate">
                    {ver.promptSummary}
                  </p>
                  <p className="text-[9px] text-[#5E5748] truncate mt-0.5">
                    {ver.themeName} • ₹{ver.budget.toLocaleString('en-IN')}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Modify & Regenerate Next Version */}
        <div className="lg:col-span-5 woodland-card rounded-3xl p-5 flex flex-col justify-between">
          <form onSubmit={handleQuickModifySubmit} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#2F3B2B] flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#9C7148]" />
                <span>Modify Design (Create v{versions.length + 1})</span>
              </h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_CHANGE_OPTIONS.map((item) => {
                const active = checkedItems.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCheckedItem(item)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                      active
                        ? 'bg-[#DCE5CC] border-[#5F734A] text-[#2F3E28]'
                        : 'bg-[#FAF5E9] border-[#D5CBB3] text-[#5E5748] hover:border-[#9C7148]'
                    }`}
                  >
                    {active ? '☑ ' : '☐ '}
                    {item}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={modifyPrompt}
              onChange={(e) => setModifyPrompt(e.target.value)}
              placeholder='e.g. "Change sofa to L-shaped dark walnut" or "Add warm pendant lighting"'
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5E9] border border-[#CFC3A7] text-xs font-outfit text-[#363126] focus:outline-none focus:border-[#5F734A]"
            />

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={isGenerating}
                className="flex-1 py-2.5 px-4 rounded-full btn-woodland text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#EFE0AE]" />
                <span>{isGenerating ? 'Synthesizing...' : `Regenerate (Version ${versions.length + 1})`}</span>
              </button>
              <a
                href="#sourced-furniture-section"
                className="py-2.5 px-3.5 rounded-full btn-oat text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#5F734A]" />
                <span>Find Products</span>
              </a>
            </div>
          </form>
        </div>

      </div>

      {/* SECTION 2: CURATED FURNITURE RECOMMENDATIONS */}
      <div id="sourced-furniture-section" className="space-y-6 pt-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5F734A] font-outfit">
              Regional Craft Marketplace
            </span>
            <h3 className="font-editorial text-2xl sm:text-3xl text-[#2F3B2B] font-semibold">
              Curated Furniture & Material Sourcing
            </h3>
            <p className="font-outfit text-xs text-[#5E5748] mt-0.5">
              Verified Indian craft studios matched to this design and calibrated within your ceiling.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenProcurementModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-woodland font-outfit font-bold text-xs shadow-md"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Full Procurement BOM</span>
            </button>
            <button
              onClick={() => setShowDesignerModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#5F734A] text-[#4F633C] bg-[#F6F0E1] hover:bg-[#ECE4D0] font-outfit font-bold text-xs shadow-xs"
            >
              <UserCheck className="w-4 h-4" />
              <span>Connect with a Designer</span>
            </button>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sourcedProducts.map((product) => {
            const isSelected = selectedProduct?.id === product.id;
            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className={`cursor-pointer rounded-2xl p-3 border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-2 border-[#5F734A] bg-[#ECE4D0] shadow-sm scale-[1.01]'
                    : 'border-[#D5CBB3] bg-[#F6F0E1] hover:border-[#9C7148] hover:bg-[#FAF5E9]'
                }`}
              >
                <div>
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-3 border border-[#D5CBB3]">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-[10px] font-outfit font-bold backdrop-blur-md">
                      {product.category}
                    </div>
                  </div>

                  <h4 className="font-editorial text-sm font-semibold text-[#2F3B2B] leading-tight mb-1">
                    {product.name}
                  </h4>
                  <p className="font-outfit text-xs text-[#8C6138] font-bold mb-1">
                    {product.vendor_name}
                  </p>
                  <p className="font-outfit text-[11px] text-[#5E5748] line-clamp-2 leading-relaxed">
                    {product.material || product.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#D5CBB3]/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#7A725F] uppercase block font-outfit font-bold">Lead Time</span>
                    <span className="text-[11px] font-outfit font-semibold text-[#363126]">
                      {product.deliveryDays || '4-7 days'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#7A725F] uppercase block font-outfit font-bold">Amount</span>
                    <span className="font-outfit text-sm font-extrabold text-[#2F3B2B]">
                      ₹{product.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SECTION 3: PROCUREMENT BILLING SUMMARY */}
        <div className="rounded-3xl woodland-card p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            <div className="md:col-span-6 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs uppercase font-bold tracking-wider text-[#8C6138] font-outfit">
                  Proposal Bill of Materials (BOM)
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full font-outfit ${
                    isWithinBudget
                      ? 'bg-[#DCE5CC] text-[#2F3E28] border border-[#B5C69B]'
                      : 'bg-[#F2DFDA] text-[#9F4A3B] border border-[#D4A499]'
                  }`}
                >
                  {isWithinBudget ? `✅ Within Budget (₹${savings.toLocaleString('en-IN')} saved)` : '⚠️ Exceeds Budget'}
                </span>
              </div>
              <h4 className="font-editorial text-2xl text-[#2F3B2B] font-semibold">
                Guaranteed Project Billing
              </h4>
              <p className="font-outfit text-xs text-[#5E5748]">
                Calculated against your ₹{budget.toLocaleString('en-IN')} budget target. Includes GST input credit and pan-India insured shipping.
              </p>
            </div>

            <div className="md:col-span-6">
              <div className="rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3] p-4 space-y-2 text-xs font-outfit text-[#5E5748]">
                <div className="flex justify-between">
                  <span>Subtotal ({sourcedProducts.length} Artisan Items):</span>
                  <strong className="text-[#2F3B2B]">₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between">
                  <span>GST (18% Input Credit):</span>
                  <strong className="text-[#2F3B2B]">₹{gst.toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Insured Pan-India Delivery:</span>
                  <strong className="text-[#4F633C]">Complimentary</strong>
                </div>
                <div className="pt-2 border-t border-[#D5CBB3] flex justify-between items-center text-sm">
                  <span className="font-bold text-[#2F3B2B]">Total Procurement:</span>
                  <span className="font-bold font-mono text-base text-[#4F633C]">
                    ₹{totalProcurement.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* CONNECT WITH A DESIGNER MODAL */}
      {showDesignerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2B1F]/60 backdrop-blur-sm p-4">
          <div className="bg-[#F6F0E1] border-2 border-[#D5CBB3] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setShowDesignerModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full text-[#7A725F] hover:bg-[#ECE4D0] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {!designerFormSubmitted ? (
              <form onSubmit={handleDesignerSubmit} className="space-y-4">
                <div className="text-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-[#DCE5CC] text-[#4F633C] flex items-center justify-center mx-auto mb-2">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <h4 className="font-editorial text-2xl text-[#2F3B2B] font-semibold">
                    Connect with a Verified Designer
                  </h4>
                  <p className="font-outfit text-xs text-[#5E5748] mt-1">
                    Book a complimentary 30-min architectural consultation with a designer specializing in {currentTheme.name}.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-outfit font-bold text-[#363126] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priyanshu Sharma"
                    value={designerFormData.name}
                    onChange={(e) => setDesignerFormData({ ...designerFormData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-xs font-outfit focus:outline-none focus:border-[#5F734A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-outfit font-bold text-[#363126] mb-1">
                    Phone / WhatsApp (for BOM coordination)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={designerFormData.phone}
                    onChange={(e) => setDesignerFormData({ ...designerFormData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-xs font-outfit focus:outline-none focus:border-[#5F734A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-outfit font-bold text-[#363126] mb-1">
                    City
                  </label>
                  <select
                    value={designerFormData.city}
                    onChange={(e) => setDesignerFormData({ ...designerFormData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-xs font-outfit focus:outline-none focus:border-[#5F734A]"
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Jaipur">Jaipur</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full btn-woodland font-outfit font-bold text-xs shadow-md mt-2"
                >
                  Schedule Free Consultation
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#DCE5CC] text-[#4F633C] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="font-editorial text-2xl text-[#2F3B2B] font-semibold">
                  Request Received!
                </h4>
                <p className="font-outfit text-xs text-[#5E5748]">
                  A senior spatial architect will reach out via WhatsApp with your {currentTheme.name} material moodboard.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
