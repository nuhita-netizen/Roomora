import React from 'react';
import { X, Download, Printer, ShieldCheck } from 'lucide-react';
import type { SourcedProduct } from '../types';

interface ProcurementModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: SourcedProduct[];
  roomName: string;
  themeName: string;
  budget: number;
}

export const ProcurementModal: React.FC<ProcurementModalProps> = ({
  isOpen,
  onClose,
  products,
  roomName,
  themeName,
  budget
}) => {
  if (!isOpen) return null;

  const subtotal = products.reduce((acc, p) => acc + (p.amount || 0), 0);
  const gst = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gst;

  const handleExportCSV = () => {
    const headers = 'Item Name,Category,Vendor,Material,Delivery,Price (INR)\n';
    const rows = products.map(p => 
      `"${p.name}","${p.category}","${p.vendor_name}","${p.material || 'N/A'}","${p.deliveryDays || 'N/A'}",${p.amount}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Roomora_BOM_${roomName.replace(/\s+/g, '_')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2B1F]/65 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-[#F6F0E1] rounded-3xl border-2 border-[#D5CBB3] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#223022] bg-[#2E3E2E] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl woodland-plaque flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-editorial text-base sm:text-lg font-bold text-[#F6F0E1]">
                Procurement Bill of Materials (BOM)
              </h2>
              <p className="text-xs text-[#C4CEB2]">
                Project: {roomName} • Aesthetic: {themeName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#3C503B] hover:bg-[#4B6349] flex items-center justify-center text-[#F6F0E1] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scrollbar space-y-6">
          
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3] text-center">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block">
                Target Budget
              </span>
              <span className="text-sm font-extrabold text-[#2F3B2B]">
                ₹{budget.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block">
                Matched Items
              </span>
              <span className="text-sm font-extrabold text-[#2F3B2B]">
                {products.length} Items
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A725F] block">
                Estimated GST (18%)
              </span>
              <span className="text-sm font-extrabold text-[#2F3B2B]">
                ₹{gst.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#D5CBB3] text-[#7A725F] uppercase font-bold text-[10px]">
                  <th className="pb-2.5">Item & Material</th>
                  <th className="pb-2.5">Category</th>
                  <th className="pb-2.5">Vendor</th>
                  <th className="pb-2.5">Lead Time</th>
                  <th className="pb-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3D9C3]">
                {products.map((item) => (
                  <tr key={item.id} className="hover:bg-[#ECE4D0]/60">
                    <td className="py-3 pr-2">
                      <div className="font-bold text-[#2F3B2B]">{item.name}</div>
                      <div className="text-[10px] text-[#7A725F]">{item.material || 'Solid Craft'}</div>
                    </td>
                    <td className="py-3 text-[#5E5748]">{item.category}</td>
                    <td className="py-3">
                      <span className="font-bold text-[#8C6138]">
                        {item.vendor_name}
                      </span>
                    </td>
                    <td className="py-3 text-[#5E5748]">
                      {item.deliveryDays || '5-7 Days'}
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#2F3B2B]">
                      ₹{item.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Totals */}
          <div className="flex justify-end pt-2">
            <div className="w-full sm:w-64 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5E5748]">
                <span>Subtotal (Furniture):</span>
                <span className="font-semibold text-[#2F3B2B]">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#5E5748]">
                <span>GST (18% Input):</span>
                <span className="font-semibold text-[#2F3B2B]">₹{gst.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#5E5748]">
                <span>Standard Delivery:</span>
                <span className="text-[#4F633C] font-bold">Complimentary</span>
              </div>
              <div className="border-t border-[#D5CBB3] pt-2 flex justify-between font-extrabold text-sm text-[#2F3B2B]">
                <span>Total Procurement:</span>
                <span className={grandTotal > budget ? "text-[#9F4A3B]" : "text-[#4F633C]"}>
                  ₹{grandTotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px] pt-1.5 px-2.5 py-1.5 rounded-lg bg-[#ECE4D0] border border-[#D5CBB3]">
                <span className="text-[#5E5748] font-semibold">Budget Status:</span>
                <span className={grandTotal <= budget ? "font-bold text-[#4F633C]" : "font-bold text-[#9F4A3B]"}>
                  {grandTotal <= budget ? `✅ Within Budget (₹${Math.max(0, budget - grandTotal).toLocaleString()} saved)` : `⚠️ Over Budget by ₹${(grandTotal - budget).toLocaleString()}`}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-5 sm:p-6 border-t border-[#D5CBB3] bg-[#ECE4D0] flex items-center justify-between gap-3">
          <p className="text-[11px] text-[#7A725F] hidden sm:block">
            Prices verified with Indian vendor catalogs. Valid for 14 days.
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-full btn-oat text-xs font-bold transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Specs</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-full btn-woodland text-xs font-bold transition-all flex items-center gap-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export BOM (.CSV)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
