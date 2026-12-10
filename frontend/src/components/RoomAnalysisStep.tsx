import React, { useState } from 'react';
import type { DetectedObject } from '../types';
import {
  X,
  Plus,
  ArrowRight,
  Sliders,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface RoomAnalysisStepProps {
  imageSrc: string;
  detectedObjects: DetectedObject[];
  onUpdateDetectedObjects: (objects: DetectedObject[]) => void;
  onContinueToChanges: () => void;
  onBackToUpload: () => void;
}

export const RoomAnalysisStep: React.FC<RoomAnalysisStepProps> = ({
  imageSrc,
  detectedObjects,
  onUpdateDetectedObjects,
  onContinueToChanges,
  onBackToUpload
}) => {
  const [hoveredObjectId, setHoveredObjectId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newItemName, setNewItemName] = useState<string>('');
  const [newItemCategory, setNewItemCategory] = useState<DetectedObject['category']>('Seating');
  
  // Optional dimensions accordion (as requested by user)
  const [showDimensions, setShowDimensions] = useState<boolean>(false);
  const [roomLength, setRoomLength] = useState<string>('16');
  const [roomWidth, setRoomWidth] = useState<string>('12');
  const [roomHeight, setRoomHeight] = useState<string>('10');

  const handleRemoveObject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateDetectedObjects(detectedObjects.filter(obj => obj.id !== id));
  };

  const handleAddObject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newObj: DetectedObject = {
      id: `custom-obj-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      confidence: 100,
      region: { x: 30, y: 40, width: 40, height: 30 },
      action: 'replace',
      notes: 'Manually specified item'
    };

    onUpdateDetectedObjects([...detectedObjects, newObj]);
    setNewItemName('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      {/* Step Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5F734A] font-outfit">
          Step 3 of 6 • Spatial Intelligence
        </span>
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#2F3B2B] font-semibold mt-1 mb-2">
          Room Analysis & Object Detection
        </h2>
        <p className="font-outfit text-sm text-[#5E5748] max-w-xl mx-auto">
          We analyzed your room geometry and located these primary furniture and architectural elements.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Scanned Image with Interactive Object Bounding Boxes */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-3xl overflow-hidden border-2 border-[#D5CBB3] bg-[#F6F0E1] shadow-sm aspect-[16/10] select-none">
            <img
              src={imageSrc}
              alt="Scanned Room"
              className="w-full h-full object-cover"
            />

            {/* Subtle animated scanning horizon overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-[#5F734A]/15 to-transparent opacity-60 animate-pulse" />

            {/* Render Bounding Boxes on the Image */}
            {detectedObjects.map((obj) => {
              const isHovered = hoveredObjectId === obj.id;
              return (
                <div
                  key={obj.id}
                  onMouseEnter={() => setHoveredObjectId(obj.id)}
                  onMouseLeave={() => setHoveredObjectId(null)}
                  style={{
                    left: `${obj.region.x}%`,
                    top: `${obj.region.y}%`,
                    width: `${obj.region.width}%`,
                    height: `${obj.region.height}%`,
                  }}
                  className={`absolute rounded-xl transition-all pointer-events-auto border-2 ${
                    isHovered
                      ? 'border-[#5F734A] bg-[#5F734A]/25 shadow-lg scale-[1.01] z-20'
                      : 'border-[#F6F0E1]/85 bg-[#2E3E2E]/15 hover:border-[#5F734A] z-10'
                  }`}
                >
                  <div className="absolute -top-3 left-2 px-2 py-0.5 rounded-full bg-[#2E3E2E]/92 text-[#F6F0E1] text-[10px] font-outfit font-semibold backdrop-blur-md flex items-center gap-1 shadow-xs border border-[#F6F0E1]/15">
                    <span>{obj.name}</span>
                    <span className="text-[#9DC279] font-mono text-[9px]">{obj.confidence}%</span>
                  </div>
                </div>
              );
            })}

            {/* Telemetry pill */}
            <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-[#2E3E2E]/88 text-[#F6F0E1] text-xs font-outfit font-semibold backdrop-blur-md flex items-center gap-2 border border-[#F6F0E1]/15">
              <span className="w-2 h-2 rounded-full bg-[#9DC279] animate-pulse" />
              <span>{detectedObjects.length} objects mapped to 3D room plane</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[#5E5748] px-2 font-outfit font-medium">
            <span>Hover over any tag to preview its spatial position</span>
            <button
              onClick={onBackToUpload}
              className="text-[#4F633C] font-bold hover:underline"
            >
              ← Choose another photo
            </button>
          </div>
        </div>

        {/* Right: Detected Objects List & Management */}
        <div className="lg:col-span-5 space-y-5">
          
          <div className="rounded-3xl woodland-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-editorial text-lg text-[#2F3B2B] font-semibold">
                  Detected Items ({detectedObjects.length})
                </h3>
                <p className="font-outfit text-xs text-[#5E5748]">
                  Remove errors or add missing furniture:
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-outfit font-bold text-[#4F633C] bg-[#ECE4D0] border border-[#D5CBB3] hover:bg-[#E2D8BE] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            {/* Object Cards */}
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
              {detectedObjects.map((obj) => {
                const isHovered = hoveredObjectId === obj.id;
                return (
                  <div
                    key={obj.id}
                    onMouseEnter={() => setHoveredObjectId(obj.id)}
                    onMouseLeave={() => setHoveredObjectId(null)}
                    className={`rounded-2xl p-3 border transition-all flex items-center justify-between ${
                      isHovered
                        ? 'border-[#5F734A] bg-[#ECE4D0] shadow-xs'
                        : 'border-[#D5CBB3] bg-[#FAF5E9] hover:border-[#9C7148]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#ECE4D0] text-[#5F734A] border border-[#D5CBB3] flex items-center justify-center font-bold text-xs shrink-0">
                        {obj.category === 'Seating' && '🛋️'}
                        {obj.category === 'Tables' && '🪑'}
                        {obj.category === 'Lighting' && '💡'}
                        {obj.category === 'Rugs & Decor' && '🪴'}
                        {obj.category === 'Windows & Walls' && '🪟'}
                        {obj.category === 'Other' && '📦'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-outfit text-xs font-bold text-[#363126]">
                            {obj.name}
                          </span>
                          <span className="text-[10px] font-mono text-[#4F633C] bg-[#DCE5CC] px-1.5 py-0.5 rounded-full font-bold">
                            {obj.confidence}%
                          </span>
                        </div>
                        <span className="font-outfit text-[11px] text-[#7A725F] block">
                          {obj.category}
                        </span>
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={(e) => handleRemoveObject(obj.id, e)}
                      title="Remove incorrect detection"
                      className="w-7 h-7 rounded-full text-[#7A725F] hover:text-[#A34C3D] hover:bg-[#F2E0DA] flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}

              {detectedObjects.length === 0 && (
                <div className="text-center py-6 text-xs text-[#7A725F]">
                  No items detected. Click "+ Add Item" to specify objects manually.
                </div>
              )}
            </div>

            {/* Optional Room Dimensions */}
            <div className="mt-5 pt-4 border-t border-[#D5CBB3]">
              <button
                type="button"
                onClick={() => setShowDimensions(!showDimensions)}
                className="w-full flex items-center justify-between text-xs font-outfit text-[#5E5748] hover:text-[#2F3B2B] font-bold"
              >
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#5F734A]" />
                  <span>Room Dimensions (Optional)</span>
                </span>
                {showDimensions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showDimensions && (
                <div className="mt-3 p-3 rounded-2xl bg-[#ECE4D0] border border-[#D5CBB3] space-y-3">
                  <p className="font-outfit text-[11px] text-[#5E5748]">
                    Helps calibrate exact furniture scale and lead times.
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-xs font-outfit">
                    <div>
                      <label className="text-[10px] uppercase text-[#7A725F] font-bold block mb-1">Length (ft)</label>
                      <input
                        type="number"
                        value={roomLength}
                        onChange={(e) => setRoomLength(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-center text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase text-[#7A725F] font-bold block mb-1">Width (ft)</label>
                      <input
                        type="number"
                        value={roomWidth}
                        onChange={(e) => setRoomWidth(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-center text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase text-[#7A725F] font-bold block mb-1">Height (ft)</label>
                      <input
                        type="number"
                        value={roomHeight}
                        onChange={(e) => setRoomHeight(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-center text-xs font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Proceed CTA */}
          <div>
            <button
              onClick={onContinueToChanges}
              className="w-full flex items-center justify-center gap-2 px-8 py-4 rounded-full btn-woodland font-outfit font-bold text-base shadow-md group"
            >
              <span>Choose Changes</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="text-center font-outfit text-[11px] text-[#5E5748] mt-2">
              Next: Pick which objects to replace, remove, restyle, or keep
            </p>
          </div>

        </div>

      </div>

      {/* Manual Add Object Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2B1F]/55 backdrop-blur-sm p-4">
          <div className="bg-[#F6F0E1] border-2 border-[#D5CBB3] rounded-3xl p-6 max-w-sm w-full shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-editorial text-lg text-[#2F3B2B] font-semibold">
                Add Room Object
              </h4>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full text-[#7A725F] hover:bg-[#ECE4D0] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddObject} className="space-y-4">
              <div>
                <label className="block text-xs font-outfit font-bold text-[#363126] mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cane Armchair, Bookshelf"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-xs font-outfit focus:outline-none focus:border-[#5F734A]"
                />
              </div>

              <div>
                <label className="block text-xs font-outfit font-bold text-[#363126] mb-1">
                  Category
                </label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value as DetectedObject['category'])}
                  className="w-full px-3 py-2 rounded-2xl border border-[#CFC3A7] bg-[#FAF5E9] text-[#363126] text-xs font-outfit focus:outline-none focus:border-[#5F734A]"
                >
                  <option value="Seating">Seating</option>
                  <option value="Tables">Tables</option>
                  <option value="Lighting">Lighting</option>
                  <option value="Rugs & Decor">Rugs & Decor</option>
                  <option value="Windows & Walls">Windows & Walls</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 rounded-full btn-oat text-xs font-outfit"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-full btn-woodland text-xs font-outfit font-bold"
                >
                  Add Object
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
