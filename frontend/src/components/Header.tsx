import React from 'react';
import { Sparkles, Sun, Moon, FileText, Wifi, WifiOff } from 'lucide-react';

interface HeaderProps {
  theme: string;
  toggleTheme: () => void;
  isConnected: boolean;
  totalCost: number;
  allocatedBudget: number;
  onOpenProcurement: () => void;
  canvasViewMode: 'split' | 'hotspots' | 'sideBySide' | 'mask';
  setCanvasViewMode: (mode: 'split' | 'hotspots' | 'sideBySide' | 'mask') => void;
  hasActiveMask?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  toggleTheme,
  isConnected,
  totalCost,
  allocatedBudget,
  onOpenProcurement,
  canvasViewMode,
  setCanvasViewMode,
  hasActiveMask = false
}) => {
  const budgetPercent = Math.min(100, Math.round((totalCost / allocatedBudget) * 100));

  return (
    <header className="roomora-header w-full bg-[#2E3E2E]/96 backdrop-blur-xl border-b border-[#223022] sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3.5 transition-colors">
      <div className="max-w-[1720px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Project Info */}
        <div className="flex items-center gap-3.5 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="roomora-mark w-10 h-10 rounded-xl woodland-plaque flex items-center justify-center text-[#FAF4E6] shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="roomora-wordmark font-editorial text-xl font-bold tracking-tight text-[#F6F0E1]">
                  Roomora
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-md bg-[#9C7148]/25 text-[#EFE0AE] border border-[#C69B6E]/40">
                  AI v2.4
                </span>
              </div>
              <p className="text-xs text-[#C2CEB2] font-medium">
                A room that feels like you
              </p>
            </div>
          </div>

          {/* Connection status for mobile */}
          <div className="md:hidden flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3C503B] text-[11px] font-semibold text-[#EFE9D8]">
            {isConnected ? (
              <span className="w-2 h-2 rounded-full bg-[#8EB86B] animate-pulse"></span>
            ) : (
              <span className="w-2 h-2 rounded-full bg-[#D4A13E]"></span>
            )}
            {isConnected ? 'Online' : 'Offline'}
          </div>
        </div>

        {/* Center: Live Budget Tracker Bar */}
        <div className="hidden lg:flex items-center gap-4 bg-[#394C38] px-4 py-2 rounded-2xl border border-[#4E644C]">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#B9C8AA]">
              Budget Allocated
            </span>
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#F6F0E1]">
              <span>₹{totalCost.toLocaleString()}</span>
              <span className="text-xs font-normal text-[#B9C8AA]">/ ₹{allocatedBudget.toLocaleString()}</span>
            </div>
          </div>
          <div className="w-28 h-2 bg-[#233023] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                budgetPercent > 90 ? 'bg-[#B8614D]' : budgetPercent > 70 ? 'bg-[#D4A13E]' : 'bg-[#839B67]'
              }`}
              style={{ width: `${budgetPercent}%` }}
            ></div>
          </div>
          <span className="text-xs font-bold text-[#EFE9D8]">
            {budgetPercent}%
          </span>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto justify-end">
          {/* Canvas Mode Switcher */}
          <div className="flex items-center bg-[#233023] p-1 rounded-xl border border-[#445742] text-xs font-semibold">
            <button
              onClick={() => setCanvasViewMode('split')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                canvasViewMode === 'split'
                  ? 'bg-[#F6F0E1] text-[#2E3E2E] shadow-sm'
                  : 'text-[#C2CEB2] hover:text-[#F6F0E1]'
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setCanvasViewMode('hotspots')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                canvasViewMode === 'hotspots'
                  ? 'bg-[#F6F0E1] text-[#2E3E2E] shadow-sm'
                  : 'text-[#C2CEB2] hover:text-[#F6F0E1]'
              }`}
            >
              Hotspot Pins
            </button>
            <button
              onClick={() => setCanvasViewMode('sideBySide')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                canvasViewMode === 'sideBySide'
                  ? 'bg-[#F6F0E1] text-[#2E3E2E] shadow-sm'
                  : 'text-[#C2CEB2] hover:text-[#F6F0E1]'
              }`}
            >
              Side-by-Side
            </button>
            <button
              onClick={() => setCanvasViewMode('mask')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                canvasViewMode === 'mask'
                  ? 'bg-[#9C7148] text-[#FAF4E6] shadow-sm font-bold'
                  : 'text-[#DFC48C] hover:bg-[#3A4D39]'
              }`}
            >
              <span>🖌️ Edit Mask</span>
              {hasActiveMask && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EB86B] animate-pulse"></span>
              )}
            </button>
          </div>

          {/* Export Procurement Estimate */}
          <button
            onClick={onOpenProcurement}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5F734A] hover:bg-[#4D5F3B] text-[#FAF6EB] text-xs font-bold shadow-sm transition-all border border-[#728A5A]"
            title="Download Procurement Spec & BOM"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Procurement BOM</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-xl bg-[#394C38] hover:bg-[#465C45] border border-[#526850] flex items-center justify-center text-[#EFE0AE] transition-all"
            title={theme === 'dark' ? 'Switch to Light Warm Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Socket Indicator for desktop */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#394C38] border border-[#526850] text-xs font-medium text-[#EFE9D8]">
            {isConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-[#8EB86B]" />
                <span className="text-[11px] font-semibold text-[#C8E0AE]">Live</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#D4A13E]" />
                <span className="text-[11px] font-semibold text-[#E8C87A]">Connecting</span>
              </>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
