import React from 'react';
import type { WorkflowStep } from '../types';
import { Sparkles, SlidersHorizontal, ArrowLeft } from 'lucide-react';

interface StepProgressBarProps {
  currentStep: WorkflowStep;
  onStepChange: (step: WorkflowStep) => void;
  canNavigateTo: (step: WorkflowStep) => boolean;
  onToggleStudio: () => void;
}

const STEPS: { id: WorkflowStep; label: string; number: number }[] = [
  { id: 'welcome', label: 'Welcome', number: 1 },
  { id: 'upload', label: 'Upload Room', number: 2 },
  { id: 'analysis', label: 'Room Analysis', number: 3 },
  { id: 'changes', label: 'Choose Changes', number: 4 },
  { id: 'preferences', label: 'Preferences', number: 5 },
  { id: 'results', label: 'Results & BOM', number: 6 },
];

export const StepProgressBar: React.FC<StepProgressBarProps> = ({
  currentStep,
  onStepChange,
  canNavigateTo,
  onToggleStudio
}) => {
  const currentIndex = STEPS.findIndex(s => s.id === currentStep);

  return (
    <header className="sticky top-0 z-40 bg-[#2E3E2E]/96 backdrop-blur-md border-b border-[#223022] px-4 lg:px-8 py-3 shadow-[0_6px_22px_rgba(30,42,30,0.2)] transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Seal & Name */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onStepChange('welcome')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
            title="Return to Welcome"
          >
            <div className="w-10 h-10 rounded-xl woodland-plaque flex items-center justify-center font-editorial text-lg font-bold group-hover:scale-105 transition-transform">
              R
            </div>
            <div>
              <span className="font-editorial text-xl font-semibold tracking-tight text-[#F6F0E1] block leading-none">
                Roomora
              </span>
              <span className="font-outfit text-[10px] tracking-wider uppercase text-[#C4CEB2] font-semibold block mt-0.5">
                AI Interior Architecture
              </span>
            </div>
          </button>
        </div>

        {/* Workflow Stepper (Hidden on mobile or compact) */}
        {currentStep !== 'studio' ? (
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            {STEPS.map((step, idx) => {
              const isActive = currentStep === step.id;
              const isPassed = currentIndex > idx;
              const isAccessible = canNavigateTo(step.id);

              return (
                <button
                  key={step.id}
                  disabled={!isAccessible}
                  onClick={() => onStepChange(step.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-outfit transition-all ${
                    isActive
                      ? 'bg-[#F6F0E1] text-[#2E3E2E] font-bold shadow-sm'
                      : isPassed
                      ? 'bg-[#3C503B] text-[#EFE9D8] border border-[#526850] hover:bg-[#475E46]'
                      : isAccessible
                      ? 'bg-transparent text-[#C6D1B8] hover:text-[#F6F0E1] hover:bg-[#3A4D39]'
                      : 'opacity-40 cursor-not-allowed text-[#94A488]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                      isActive
                        ? 'bg-[#5F734A] text-[#FAF6EB] font-bold'
                        : isPassed
                        ? 'bg-[#7A9162] text-[#FAF6EB] font-bold'
                        : 'bg-[#3D503C] text-[#C6D1B8]'
                    }`}
                  >
                    {isPassed ? '✓' : step.number}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onStepChange('results')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F6F0E1] border border-[#D5CBB3] text-[#2E3E2E] hover:bg-[#ECE4D0] transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Guided View</span>
            </button>
            <span className="text-xs font-bold px-3 py-1 rounded-full woodland-plaque font-outfit">
              Studio Power Mode Active
            </span>
          </div>
        )}

        {/* Right Action: Studio Mode Toggle */}
        <div className="flex items-center gap-2">
          {currentStep !== 'studio' ? (
            <button
              onClick={onToggleStudio}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-outfit font-bold bg-[#3E523D] text-[#F6F0E1] border border-[#5A7156] hover:bg-[#4D644B] transition-all shadow-xs"
              title="Switch to 3-column power studio"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#DFC48C]" />
              <span className="hidden sm:inline">Advanced</span> Studio
            </button>
          ) : (
            <button
              onClick={() => onStepChange('results')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-outfit font-bold btn-woodland"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EFE0AE]" />
              <span>View Results</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
