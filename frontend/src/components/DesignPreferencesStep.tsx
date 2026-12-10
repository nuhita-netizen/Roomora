import React from 'react';
import { THEME_OPTIONS, THEME_COLOUR_PRESETS } from '../data/mockData';
import { Sparkles, IndianRupee, Palette, ArrowRight, ArrowLeft, ShieldCheck, Check } from 'lucide-react';

interface DesignPreferencesStepProps {
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  budget: number;
  onBudgetChange: (budget: number) => void;
  selectedColours: string;
  onColoursChange: (colours: string) => void;
  userPrompt: string;
  onPromptChange: (prompt: string) => void;
  onTriggerRedesign: () => void;
  onBackToChanges: () => void;
  isGenerating: boolean;
  generationProgress: number;
  generationStatus: string;
}

const BUDGET_PRESETS = [
  { label: '₹50,000 (Essential)', value: 50000, tag: 'Studio Sourced' },
  { label: '₹1,50,000 (Balanced)', value: 150000, tag: 'Curated Indian Craft' },
  { label: '₹3,50,000 (Premium)', value: 350000, tag: 'Architect Favorite' },
  { label: '₹7,00,000 (Luxury)', value: 700000, tag: 'Bespoke Teak & Stone' },
];

export const DesignPreferencesStep: React.FC<DesignPreferencesStepProps> = ({
  selectedThemeId,
  onSelectTheme,
  budget,
  onBudgetChange,
  selectedColours,
  onColoursChange,
  userPrompt,
  onPromptChange,
  onTriggerRedesign,
  onBackToChanges,
  isGenerating,
  generationProgress,
  generationStatus
}) => {
  const currentTheme = THEME_OPTIONS.find((t) => t.id === selectedThemeId) || THEME_OPTIONS[0];

  // Net furniture estimate
  const estimatedSubtotal = Math.floor(budget / 1.18);
  const estimatedGst = Math.round(estimatedSubtotal * 0.18);
  const guaranteedTotal = estimatedSubtotal + estimatedGst;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      
      {/* Step Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5F734A] font-outfit">
          Step 5 of 6 • Curated Aesthetics & Budget
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#2F3B2B] font-semibold mt-1 mb-2">
          Design Preferences & Budget Ceiling
        </h2>
        <p className="font-outfit text-sm text-[#5E5748] max-w-xl mx-auto">
          Choose your interior style, set your strict INR procurement ceiling, and customize your material palette.
        </p>
      </div>

      <div className="space-y-8">
        
        {/* SECTION 1: Style Cards */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#5F734A]" />
              <h3 className="font-editorial text-xl text-[#2F3B2B] font-semibold">
                1. Select Design Aesthetic
              </h3>
            </div>
            <span className="text-xs font-outfit text-[#5E5748]">
              Active: <strong className="text-[#4F633C]">{currentTheme.name}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {THEME_OPTIONS.map((theme) => {
              const isSelected = selectedThemeId === theme.id;
              return (
                <div
                  key={theme.id}
                  onClick={() => {
                    onSelectTheme(theme.id);
                    if (THEME_COLOUR_PRESETS[theme.id]) {
                      onColoursChange(THEME_COLOUR_PRESETS[theme.id]);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl p-3 border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-2 border-[#5F734A] bg-[#F6F0E1] shadow-md scale-[1.02]'
                      : 'border-[#D5CBB3] bg-[#F6F0E1]/90 hover:border-[#9C7148] hover:bg-[#FAF5E9]'
                  }`}
                >
                  <div>
                    <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-2.5 border border-[#D5CBB3]">
                      <img
                        src={theme.image}
                        alt={theme.name}
                        className="w-full h-full object-cover"
                      />
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#5F734A] text-[#FAF6EB] flex items-center justify-center shadow-xs">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                    <h4 className="font-editorial text-sm font-semibold text-[#2F3B2B] leading-tight mb-1">
                      {theme.name}
                    </h4>
                    <p className="font-outfit text-[11px] text-[#5E5748] line-clamp-2 leading-relaxed">
                      {theme.description}
                    </p>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-[#D5CBB3]/70 flex flex-wrap gap-1">
                    {theme.materials.slice(0, 2).map((mat, i) => (
                      <span
                        key={i}
                        className="text-[9px] font-outfit font-bold px-1.5 py-0.5 rounded-full bg-[#ECE4D0] text-[#5E5748]"
                      >
                        {mat}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: Budget in INR (With strict <= Budget Guarantee) */}
        <div className="rounded-3xl woodland-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <IndianRupee className="w-5 h-5 text-[#5F734A]" />
              <h3 className="font-editorial text-xl text-[#2F3B2B] font-semibold">
                2. Target Procurement Budget (INR)
              </h3>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCE5CC] border border-[#B5C69B] text-[#2F3E28] text-xs font-outfit font-bold">
              <ShieldCheck className="w-4 h-4 text-[#4F633C]" />
              <span>Strict Guarantee: Total Bill (with 18% GST) ≤ ₹{budget.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
            {BUDGET_PRESETS.map((preset) => {
              const isSelected = budget === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onBudgetChange(preset.value)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-2 border-[#5F734A] bg-[#DCE5CC]/70 shadow-xs'
                      : 'border-[#D5CBB3] bg-[#FAF5E9] hover:border-[#9C7148]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase text-[#7A725F] block font-outfit">
                    {preset.tag}
                  </span>
                  <span className="font-outfit text-sm font-bold text-[#2F3B2B] block mt-0.5">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Range Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-outfit text-[#5E5748]">
              <span>₹25,000 (Minimalist Starter)</span>
              <span className="text-base font-bold text-[#4F633C] font-mono">
                ₹{budget.toLocaleString('en-IN')}
              </span>
              <span>₹10,00,000 (Full Villa)</span>
            </div>
            <input
              type="range"
              min={25000}
              max={1000000}
              step={25000}
              value={budget}
              onChange={(e) => onBudgetChange(Number(e.target.value))}
              className="w-full accent-[#5F734A] cursor-pointer h-2 bg-[#DDD4BC] rounded-lg"
            />
          </div>

          {/* Calibrated Breakdown Math */}
          <div className="mt-4 p-3 rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3] flex flex-wrap items-center justify-between text-xs font-outfit text-[#5E5748] gap-2">
            <div>
              <span className="text-[#7A725F]">Net Furniture Budget: </span>
              <strong className="text-[#2F3B2B]">₹{estimatedSubtotal.toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span className="text-[#7A725F]">Estimated 18% GST: </span>
              <strong className="text-[#2F3B2B]">₹{estimatedGst.toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span className="text-[#7A725F]">Delivery across India: </span>
              <strong className="text-[#4F633C]">Complimentary</strong>
            </div>
            <div className="font-bold text-[#8C6138]">
              Max Total Procurement: ₹{guaranteedTotal.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* SECTION 3: Color Palette & Free-Text Request */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Color Preferences */}
          <div className="rounded-3xl woodland-card p-6">
            <h3 className="font-editorial text-lg text-[#2F3B2B] font-semibold mb-2">
              3. Color & Finish Notes
            </h3>
            <p className="font-outfit text-xs text-[#5E5748] mb-3">
              Preset harmonized for {currentTheme.name}:
            </p>
            <input
              type="text"
              value={selectedColours}
              onChange={(e) => onColoursChange(e.target.value)}
              placeholder="e.g. Warm Terracotta, Burma Cane, Raw Linen, Brass"
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-xs font-outfit text-[#363126] focus:outline-none focus:border-[#5F734A]"
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                'Warm Terracotta & Cane',
                'Raw Linen & Muted Oak',
                'Ivory Bouclé & Teak',
                'Indigo & Polished Brass',
                'Earthy Olive Clay'
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onColoursChange(chip)}
                  className="text-[11px] font-outfit font-semibold px-2.5 py-1 rounded-full border border-[#D5CBB3] bg-[#ECE4D0] hover:border-[#5F734A] hover:bg-[#E2D8BE] text-[#363126]"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Free-text Request */}
          <div className="rounded-3xl woodland-card p-6">
            <h3 className="font-editorial text-lg text-[#2F3B2B] font-semibold mb-2">
              4. Specific Designer Requests (Optional)
            </h3>
            <p className="font-outfit text-xs text-[#5E5748] mb-3">
              Tell the AI any specific material or functional wishes:
            </p>
            <textarea
              rows={3}
              value={userPrompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="e.g. Bangalore afternoon sunlight, pet-friendly durable linen, low-height coffee table suitable for tea..."
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-xs font-outfit text-[#363126] focus:outline-none focus:border-[#5F734A] resize-none"
            />
          </div>

        </div>

        {/* SECTION 4: Generation Status & Create My Redesign CTA */}
        {isGenerating && (
          <div className="rounded-3xl bg-[#F6F0E1] border-2 border-[#5F734A] p-6 text-center space-y-3 animate-pulse shadow-md">
            <div className="w-12 h-12 rounded-full bg-[#DCE5CC] text-[#4F633C] flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 animate-spin" />
            </div>
            <h4 className="font-editorial text-lg text-[#2F3B2B] font-semibold">
              Synthesizing Architectural Redesign...
            </h4>
            <p className="font-outfit text-xs text-[#5E5748]">
              {generationStatus || 'Inpainting targeted objects while locking your doors & windows...'}
            </p>
            <div className="w-full max-w-md mx-auto bg-[#DDD4BC] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#5F734A] h-full transition-all duration-300"
                style={{ width: `${generationProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={onBackToChanges}
            disabled={isGenerating}
            className="py-3.5 px-6 rounded-full btn-oat text-xs font-outfit flex items-center gap-2 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Object Changes</span>
          </button>

          <button
            onClick={onTriggerRedesign}
            disabled={isGenerating}
            className="flex items-center gap-3 py-4 px-9 rounded-full btn-woodland font-outfit font-bold text-base shadow-lg group hover:scale-[1.02] transition-all"
          >
            <Sparkles className="w-5 h-5 text-[#EFE0AE]" />
            <span>Create My Redesign</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

    </div>
  );
};
