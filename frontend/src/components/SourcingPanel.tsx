import React, { useState } from 'react';
import { ShoppingBag, ExternalLink, Truck, ShieldCheck } from 'lucide-react';
import type { SourcedProduct } from '../types';

interface SourcingPanelProps {
  products: SourcedProduct[];
  selectedProductId: number | null;
  onSelectProduct: (product: SourcedProduct) => void;
  allocatedBudget: number;
  onOpenProcurement: () => void;
}

const CATEGORIES = ['All', 'Seating', 'Lighting', 'Rugs & Decor', 'Tables'];

export const SourcingPanel: React.FC<SourcingPanelProps> = ({
  products,
  selectedProductId,
  onSelectProduct,
  allocatedBudget,
  onOpenProcurement
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  const totalCost = products.reduce((sum, p) => sum + (p.amount || 0), 0);
  const remainingBudget = allocatedBudget - totalCost;

  return (
    <div className="roomora-card sourcing-panel flex flex-col h-full bg-[#F6F0E1] rounded-3xl border border-[#D5CBB3] shadow-lg overflow-hidden">
      
      {/* Panel Header */}
      <div className="p-4 sm:p-5 border-b border-[#D5CBB3] bg-[#ECE4D0]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#DCE5CC] text-[#4F633C] border border-[#B5C69B] flex items-center justify-center font-bold text-sm">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-editorial font-bold text-sm text-[#2F3B2B] leading-tight">
                Indian Vendor Sourcing
              </h3>
              <p className="text-[11px] text-[#5E5748]">
                AI Matched Craft & Catalog Items
              </p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#DCE5CC] text-[#2F3E28] border border-[#B5C69B]">
            {products.length} Matched
          </span>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-[#2E3E2E] text-[#F6F0E1] shadow-xs'
                  : 'bg-[#FAF5E9] text-[#5E5748] hover:text-[#2F3B2B] border border-[#D5CBB3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 custom-scrollbar">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-[#7A725F] text-xs">
            No products found for this category.
          </div>
        ) : (
          filteredProducts.map((product) => {
            const isSelected = selectedProductId === product.id;
            return (
              <div
                key={product.id}
                onClick={() => onSelectProduct(product)}
                className={`group p-3 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#5F734A] bg-[#DCE5CC]/55 shadow-sm ring-1 ring-[#5F734A]/50'
                    : 'border-[#D5CBB3] hover:border-[#9C7148] bg-[#FAF5E9]'
                }`}
              >
                <div className="flex gap-3">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#ECE4D0] shrink-0 border border-[#D5CBB3]">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.hotspot && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-[#2E3E2E]/88 text-[9px] font-bold text-[#DFC48C] backdrop-blur-sm">
                        Pin in 3D
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="text-xs font-bold text-[#2F3B2B] truncate">
                        {product.name}
                      </h4>
                      <span className="text-xs font-extrabold text-[#4F633C] shrink-0">
                        ₹{product.amount ? product.amount.toLocaleString() : 'N/A'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] font-bold text-[#8C6138] bg-[#EFE3CC] px-1.5 py-0.5 rounded border border-[#D5C1A0]">
                        {product.vendor_name || 'Artisan Direct'}
                      </span>
                      <span className="text-[10px] text-[#9A907A]">•</span>
                      <span className="text-[10px] text-[#7A725F] truncate">
                        {product.category}
                      </span>
                    </div>

                    {product.material && (
                      <p className="text-[10px] text-[#5E5748] mt-1 line-clamp-1">
                        {product.material}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#E3D9C3]">
                      <div className="flex items-center gap-1 text-[10px] text-[#7A725F]">
                        <Truck className="w-3 h-3 text-[#7A8E62]" />
                        <span>{product.deliveryDays || 'Pan-India Delivery'}</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#5F734A] group-hover:underline flex items-center gap-0.5">
                        View Spec <ExternalLink className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cost & Procurement Summary Footer */}
      <div className="p-4 sm:p-5 border-t border-[#D5CBB3] bg-[#ECE4D0]">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[#5E5748] font-semibold">
            Total Sourced Furniture:
          </span>
          <span className="font-extrabold text-[#2F3B2B] text-sm">
            ₹{totalCost.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs mb-3">
          <span className="text-[#5E5748] font-semibold">
            Remaining Budget:
          </span>
          <span
            className={`font-bold ${
              remainingBudget < 0 ? 'text-[#9F4A3B]' : 'text-[#4F633C]'
            }`}
          >
            {remainingBudget < 0 ? `- ₹${Math.abs(remainingBudget).toLocaleString()}` : `₹${remainingBudget.toLocaleString()}`}
          </span>
        </div>

        <button
          onClick={onOpenProcurement}
          className="w-full py-2.5 rounded-xl btn-woodland font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4 text-[#DFC48C]" />
          <span>Procurement Bill of Materials (BOM)</span>
        </button>
      </div>

    </div>
  );
};
