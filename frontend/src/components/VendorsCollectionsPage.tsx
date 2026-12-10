import React, { useState } from 'react';
import type { SourcedProduct } from '../types';
import { INDIAN_VENDOR_STUDIOS, THEME_OPTIONS } from '../data/mockData';
import {
  Leaf,
  Search,
  MapPin,
  Star,
  Truck,
  FileSpreadsheet,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

interface VendorsCollectionsPageProps {
  sourcedProducts: SourcedProduct[];
  selectedThemeId: string;
  onSelectTheme: (themeId: string) => void;
  budget: number;
  onBudgetChange: (val: number) => void;
  onOpenProcurement: () => void;
  onStartRedesign: () => void;
}

const CATEGORIES = ['All', 'Seating', 'Lighting', 'Rugs & Decor', 'Tables'] as const;

export const VendorsCollectionsPage: React.FC<VendorsCollectionsPageProps> = ({
  sourcedProducts,
  selectedThemeId,
  onSelectTheme,
  budget,
  onBudgetChange,
  onOpenProcurement,
  onStartRedesign
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVendorCity, setSelectedVendorCity] = useState<string>('All');

  const cities = ['All', ...Array.from(new Set(INDIAN_VENDOR_STUDIOS.map((v) => v.city)))];

  const filteredProducts = sourcedProducts.filter((p) => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchQuery =
      !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.vendor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.material || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  const filteredVendors = INDIAN_VENDOR_STUDIOS.filter((v) => {
    const matchCat = activeCategory === 'All' || v.category === activeCategory;
    const matchCity = selectedVendorCity === 'All' || v.city === selectedVendorCity;
    const matchQuery =
      !searchQuery.trim() ||
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchCity && matchQuery;
  });

  const subtotal = sourcedProducts.reduce((sum, p) => sum + p.amount, 0);
  const totalWithGst = subtotal + Math.round(subtotal * 0.18);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Filter & Budget Calibration Bar */}
      <section className="woodland-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#7A725F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teak chairs, Jaipur rugs, Moradabad brass..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FAF5E9] border border-[#CFC3A7] text-xs font-outfit text-[#363126] focus:outline-none focus:border-[#5F734A]"
            />
          </div>

          {/* Quick Theme Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {THEME_OPTIONS.map((theme) => (
              <button
                key={theme.id}
                onClick={() => onSelectTheme(theme.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedThemeId === theme.id
                    ? 'bg-[#5F734A] text-[#FAF6EB] shadow-xs'
                    : 'bg-[#ECE4D0] text-[#5E5748] border border-[#D5CBB3] hover:bg-[#E2D8BE]'
                }`}
              >
                {theme.name}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs + Live Budget Slider */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-[#D5CBB3]">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeCategory === cat
                    ? 'bg-[#2E3E2E] text-[#F6F0E1]'
                    : 'bg-[#FAF5E9] border border-[#D5CBB3] text-[#5E5748] hover:border-[#5F734A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-[#ECE4D0] border border-[#D5CBB3] rounded-full px-3.5 py-1.5">
              <span className="text-[11px] font-bold text-[#5E5748]">Budget:</span>
              <input
                type="range"
                min={25000}
                max={750000}
                step={25000}
                value={budget}
                onChange={(e) => onBudgetChange(Number(e.target.value))}
                className="w-24 accent-[#5F734A] h-1.5 bg-[#D5CBB3] rounded-lg cursor-pointer"
              />
              <span className="text-xs font-extrabold text-[#2F3B2B] font-mono">
                ₹{budget.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              onClick={onOpenProcurement}
              className="px-4 py-2 rounded-full btn-woodland text-xs font-bold flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#EFE0AE]" />
              <span>View BOM (₹{totalWithGst.toLocaleString('en-IN')})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Matched Furniture Catalog Section */}
      <section className="woodland-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#2F3B2B] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#5F734A]" />
              <span>Matched Furniture Collection ({filteredProducts.length})</span>
            </h2>
            <p className="text-xs text-[#5E5748] mt-0.5">
              Prices auto-calibrated so your full room + 18% GST stays strictly under ₹{budget.toLocaleString('en-IN')}.
            </p>
          </div>
          <button
            onClick={onStartRedesign}
            className="self-start sm:self-auto px-4 py-2 rounded-full btn-oat text-xs font-bold flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5F734A]" />
            <span>Preview in My Room</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProducts.map((item) => (
            <div
              key={item.id}
              className="woodland-subcard rounded-2xl p-3.5 flex flex-col justify-between hover:border-[#5F734A] transition-all group"
            >
              <div>
                <div className="relative rounded-xl overflow-hidden aspect-[4/3] mb-3 border border-[#D5CBB3]">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-[10px] font-bold">
                    {item.category}
                  </span>
                </div>
                <h3 className="font-editorial text-sm font-bold text-[#2F3B2B] leading-snug">
                  {item.name}
                </h3>
                <p className="text-xs font-bold text-[#8C6138] mt-0.5">{item.vendor_name}</p>
                <p className="text-[11px] text-[#5E5748] mt-1 line-clamp-2">
                  {item.material || item.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#D5CBB3] flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5E5748]">
                  <Truck className="w-3 h-3 text-[#5F734A]" />
                  {item.deliveryDays || '4–7 days'}
                </span>
                <span className="text-sm font-extrabold text-[#2F3B2B]">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Indian Artisan Studios Directory */}
      <section className="woodland-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#2F3B2B] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#5F734A]" />
              <span>Verified Indian Craft Studios ({filteredVendors.length})</span>
            </h2>
            <p className="text-xs text-[#5E5748] mt-0.5">
              Direct sourcing partners across Bengaluru, Jaipur, Jodhpur, Mirzapur, Udaipur, and New Delhi.
            </p>
          </div>

          {/* City Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedVendorCity(city)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                  selectedVendorCity === city
                    ? 'bg-[#5F734A] text-[#FAF6EB]'
                    : 'bg-[#ECE4D0] text-[#5E5748] border border-[#D5CBB3] hover:bg-[#E2D8BE]'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredVendors.map((vendor) => (
            <div
              key={vendor.id}
              className="woodland-subcard rounded-2xl p-4 flex flex-col justify-between hover:border-[#9C7148] transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={vendor.imageUrl}
                    alt={vendor.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#D5CBB3] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-editorial text-sm font-bold text-[#2F3B2B] truncate">
                      {vendor.name}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-[#5E5748] font-semibold">
                      <MapPin className="w-3 h-3 text-[#5F734A]" />
                      <span>{vendor.city}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs font-bold text-[#363126] mb-1">{vendor.specialty}</p>
                <p className="text-[11px] text-[#5E5748] mb-3">
                  Signature: <span className="font-semibold text-[#8C6138]">{vendor.featuredItem}</span>
                </p>
              </div>

              <div className="pt-2.5 border-t border-[#D5CBB3] flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-bold text-[#2F3B2B]">
                  <Star className="w-3.5 h-3.5 fill-[#D4A13E] text-[#D4A13E]" />
                  {vendor.rating}
                </span>
                <span className="inline-flex items-center gap-1 text-[#4F633C] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {vendor.leadTime}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#DCE5CC] text-[#2F3E28] font-bold text-[10px]">
                  {vendor.tier}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
