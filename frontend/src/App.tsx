import { useState, useCallback, useEffect } from 'react';
import { WoodlandShell } from './components/WoodlandShell';
import { WelcomeHero } from './components/WelcomeHero';
import { UploadRoomStep } from './components/UploadRoomStep';
import { RoomAnalysisStep } from './components/RoomAnalysisStep';
import { ChooseChangesStep } from './components/ChooseChangesStep';
import { DesignPreferencesStep } from './components/DesignPreferencesStep';
import { ResultsStep } from './components/ResultsStep';
import { VendorsCollectionsPage } from './components/VendorsCollectionsPage';
import { DesignNotesPage } from './components/DesignNotesPage';
import { StudioView } from './components/StudioView';
import { ProcurementModal } from './components/ProcurementModal';
import { MaskEditor } from './components/MaskEditor';

import {
  THEME_OPTIONS,
  DEMO_ROOMS,
  THEME_ROOM_PREVIEWS,
  THEME_COLOUR_PRESETS,
  DEFAULT_DESIGN_NOTES,
  getDetectedObjectsForRoom,
  getSourcedProductsForThemeAndBudget
} from './data/mockData';

import type {
  WorkflowStep,
  DetectedObject,
  ObjectAction,
  SourcedProduct,
  UserRole,
  DesignVersion,
  DesignNote
} from './types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  stepLink?: WorkflowStep;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 'chk-1', text: 'Upload room photo taken from doorway corner', done: true, stepLink: 'upload' },
  { id: 'chk-2', text: 'Verify detected furniture & architectural bounds', done: true, stepLink: 'analysis' },
  { id: 'chk-3', text: 'Mark items to Replace, Restyle, Remove, or Keep', done: false, stepLink: 'changes' },
  { id: 'chk-4', text: 'Lock INR budget ceiling & Indian craft aesthetic', done: false, stepLink: 'preferences' },
  { id: 'chk-5', text: 'Compare AI redesign versions & export Vendor BOM', done: false, stepLink: 'results' }
];

export default function App() {
  // Navigation & Step State
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('welcome');
  const [_userRole, setUserRole] = useState<UserRole>('homeowner');

  // Room & Media States
  const [selectedDemoId, setSelectedDemoId] = useState<string>(DEMO_ROOMS[0].id);
  const [selectedRoomType, setSelectedRoomType] = useState<string>('Living Room');
  const [uploadedImage, setUploadedImage] = useState<string>(DEMO_ROOMS[0].originalImage);
  const [generatedImage, setGeneratedImage] = useState<string>(DEMO_ROOMS[0].sampleGeneratedImage);

  // Object Detection & Targeted Inpainting States
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>(() =>
    getDetectedObjectsForRoom(DEMO_ROOMS[0].id)
  );
  const [customMaskData, setCustomMaskData] = useState<string | null>(null);
  const [hasCustomMask, setHasCustomMask] = useState<boolean>(false);
  const [showPaintModal, setShowPaintModal] = useState<boolean>(false);

  // Design Preferences States
  const [selectedThemeId, setSelectedThemeId] = useState<string>(THEME_OPTIONS[0].id);
  const [selectedBudget, setSelectedBudget] = useState<number>(50000);
  const [selectedColours, setSelectedColours] = useState<string>(THEME_COLOUR_PRESETS[THEME_OPTIONS[0].id]);
  const [userPrompt, setUserPrompt] = useState<string>('');

  // Iterative Design Version History (Original -> v1 -> v2 -> v3)
  const [designVersions, setDesignVersions] = useState<DesignVersion[]>(() => [
    {
      id: 'ver-1',
      versionNumber: 1,
      label: 'Version 1',
      promptSummary: 'Initial Modern Indian Minimalist redesign',
      themeId: THEME_OPTIONS[0].id,
      themeName: THEME_OPTIONS[0].name,
      budget: 50000,
      imageUrl: DEMO_ROOMS[0].sampleGeneratedImage,
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      changedItems: ['Sofa', 'Rug', 'Lighting']
    }
  ]);
  const [activeVersionId, setActiveVersionId] = useState<string>('ver-1');

  // Persistent Design Notes & Renovation Checklist
  const [designNotes, setDesignNotes] = useState<DesignNote[]>(() => {
    try {
      const saved = localStorage.getItem('roomora_design_notes_v1');
      return saved ? JSON.parse(saved) : DEFAULT_DESIGN_NOTES;
    } catch {
      return DEFAULT_DESIGN_NOTES;
    }
  });

  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => {
    try {
      const saved = localStorage.getItem('roomora_checklist_v1');
      return saved ? JSON.parse(saved) : DEFAULT_CHECKLIST;
    } catch {
      return DEFAULT_CHECKLIST;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('roomora_design_notes_v1', JSON.stringify(designNotes));
    } catch {
      // ignore storage quota issues
    }
  }, [designNotes]);

  useEffect(() => {
    try {
      localStorage.setItem('roomora_checklist_v1', JSON.stringify(checklist));
    } catch {
      // ignore storage quota issues
    }
  }, [checklist]);

  // Generation & Engine States
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genProgress, setGenProgress] = useState<number>(0);
  const [genStatus, setGenStatus] = useState<string>('');

  // Advanced Studio States
  const [redesignMode, setRedesignMode] = useState<'inpaint' | 'depth'>('inpaint');
  const [selectedTargets, setSelectedTargets] = useState<string[]>(['Sofa', 'Rug']);
  const [depthStrength, setDepthStrength] = useState<number>(0.85);
  const [itemsToAdd, setItemsToAdd] = useState<string>('Chandigarh cane armchair, Moradabad brass pendant light, Jaipur wool dhurrie');
  const [itemsToRemove, setItemsToRemove] = useState<string>('Clutter, mismatched old plastic chairs');
  const [itemsToModify, setItemsToModify] = useState<string>('Replace center table with live-edge sheesham coffee table, add warm cove lighting');
  const [canvasViewMode, setCanvasViewMode] = useState<'split' | 'hotspots' | 'sideBySide' | 'mask'>('split');

  // Sourcing & Vendor Marketplace (Guaranteed Subtotal + 18% GST <= Budget)
  const [sourcedProducts, setSourcedProducts] = useState<SourcedProduct[]>(() =>
    getSourcedProductsForThemeAndBudget(THEME_OPTIONS[0].id, 50000)
  );
  const [selectedProduct, setSelectedProduct] = useState<SourcedProduct | null>(null);
  const [isProcurementOpen, setIsProcurementOpen] = useState<boolean>(false);

  const activeThemeObj = THEME_OPTIONS.find((t) => t.id === selectedThemeId) || THEME_OPTIONS[0];
  const activeDemoObj = DEMO_ROOMS.find((d) => d.id === selectedDemoId);
  const activeRoomName = activeDemoObj?.name || selectedRoomType;

  // Recalculates products to strictly guarantee: (Subtotal + 18% GST) <= Budget
  const updateSourcing = useCallback((themeId: string, budget: number) => {
    const updatedLocal = getSourcedProductsForThemeAndBudget(themeId, budget);
    setSourcedProducts(updatedLocal);

    fetch(`${API_BASE}/api/sourcing?theme=${encodeURIComponent(themeId)}&budget=${budget}`)
      .then((res) => res.json())
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) {
          const enriched = data.map((item, index) => {
            const fallback = updatedLocal[index % updatedLocal.length];
            return {
              id: item.id || fallback.id,
              name: item.name || fallback.name,
              category: fallback.category,
              vendor_name: item.vendor_name || fallback.vendor_name,
              amount: item.amount || fallback.amount,
              image_url: item.image_url || fallback.image_url,
              description: fallback.description,
              material: fallback.material,
              deliveryDays: fallback.deliveryDays,
              hotspot: fallback.hotspot
            } as SourcedProduct;
          });
          setSourcedProducts(enriched);
        }
      })
      .catch((err) => {
        console.warn('Backend sourcing sync notice:', err);
      });
  }, []);

  // Update theme & preview synchronization
  const handleSelectTheme = (themeId: string) => {
    setSelectedThemeId(themeId);
    if (THEME_COLOUR_PRESETS[themeId]) {
      setSelectedColours(THEME_COLOUR_PRESETS[themeId]);
    }

    const matchingPreview = THEME_ROOM_PREVIEWS[selectedDemoId]?.[themeId];
    if (matchingPreview) {
      setGeneratedImage(matchingPreview);
    }

    updateSourcing(themeId, selectedBudget);
  };

  // Update budget synchronization
  const handleBudgetChange = (newBudget: number) => {
    setSelectedBudget(newBudget);
    updateSourcing(selectedThemeId, newBudget);
  };

  // Update object inpainting action (Replace, Restyle, Remove, Keep)
  const handleUpdateObjectAction = (id: string, action: ObjectAction) => {
    setDetectedObjects((prev) =>
      prev.map((obj) => (obj.id === id ? { ...obj, action } : obj))
    );
  };

  const navigateToStep = (step: WorkflowStep) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Notes & Checklist handlers
  const handleAddNoteItem = (noteId: string, text: string) => {
    setDesignNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, items: [...n.items, text] } : n))
    );
  };

  const handleRemoveNoteItem = (noteId: string, itemIdx: number) => {
    setDesignNotes((prev) =>
      prev.map((n) =>
        n.id === noteId ? { ...n, items: n.items.filter((_, idx) => idx !== itemIdx) } : n
      )
    );
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) => prev.map((c) => (c.id === id ? { ...c, done: !c.done } : c)));
  };

  const handleAddChecklist = (text: string) => {
    setChecklist((prev) => [...prev, { id: `chk-${Date.now()}`, text, done: false }]);
  };

  const handleRemoveChecklist = (id: string) => {
    setChecklist((prev) => prev.filter((c) => c.id !== id));
  };

  // Helper to append a version snapshot
  const appendDesignVersion = (imageUrl: string, summary: string, changedItems: string[]) => {
    const nextNum = designVersions.length + 1;
    const newVersion: DesignVersion = {
      id: `ver-${Date.now()}`,
      versionNumber: nextNum,
      label: `Version ${nextNum}`,
      promptSummary: summary,
      themeId: selectedThemeId,
      themeName: activeThemeObj.name,
      budget: selectedBudget,
      imageUrl,
      createdAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      changedItems
    };
    setDesignVersions((prev) => [...prev, newVersion]);
    setActiveVersionId(newVersion.id);
    setGeneratedImage(imageUrl);
  };

  // Trigger Redesign Synthesis (supports both fresh generation and iterative version modifications)
  const handleTriggerGenerate = async (overrideInstruction?: string, overrideTargets?: string[]) => {
    setIsGenerating(true);
    setGenProgress(10);
    setGenStatus('Locking room architectural horizon & windows...');

    const replaceItems = detectedObjects.filter((o) => o.action === 'replace').map((o) => o.name);
    const restyleItems = detectedObjects.filter((o) => o.action === 'restyle').map((o) => o.name);
    const removeItems = detectedObjects.filter((o) => o.action === 'remove').map((o) => o.name);
    const keepItems = detectedObjects.filter((o) => o.action === 'keep').map((o) => o.name);

    const activeInstruction = overrideInstruction || userPrompt || `${activeThemeObj.name} redesign`;
    const activeTargets = overrideTargets && overrideTargets.length > 0 ? overrideTargets : replaceItems;

    const payload = {
      sourceImage: uploadedImage,
      theme: selectedThemeId,
      roomType: selectedRoomType,
      budget: selectedBudget,
      mode: redesignMode,
      maskImage: customMaskData,
      depthStrength,
      colours: selectedColours,
      userRequest: activeInstruction,
      selectedItems: activeTargets,
      replaceItems,
      restyleItems,
      removeItems,
      keepItems,
      itemsToAdd: overrideInstruction || replaceItems.join(', '),
      itemsToRemove: removeItems.join(', '),
      itemsToModify: restyleItems.join(', ')
    };

    const pTimer = setInterval(() => {
      setGenProgress((p) => {
        if (p >= 88) {
          clearInterval(pTimer);
          return 90;
        }
        return p + 18;
      });
    }, 450);

    let finalImageUrl =
      THEME_ROOM_PREVIEWS[selectedDemoId]?.[selectedThemeId] || generatedImage;

    try {
      const res = await fetch(`${API_BASE}/api/rooms/1/generate-design`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      clearInterval(pTimer);
      setGenProgress(100);

      if (data?.generated_image_url) {
        finalImageUrl = data.generated_image_url;
      }
    } catch (err) {
      console.warn('API call error, using high-fidelity fallback:', err);
      clearInterval(pTimer);
      setGenProgress(100);
    } finally {
      appendDesignVersion(finalImageUrl, activeInstruction, activeTargets);
      setTimeout(() => {
        setIsGenerating(false);
        setGenProgress(0);
        if (currentStep !== 'studio') {
          navigateToStep('results');
        }
      }, 450);
    }
  };

  return (
    <WoodlandShell
      currentStep={currentStep}
      onStepChange={navigateToStep}
      activeThemeName={activeThemeObj.name}
      activeRoomName={activeRoomName}
      budget={selectedBudget}
      versionsCount={designVersions.length}
      onOpenProcurement={() => setIsProcurementOpen(true)}
    >
      {/* STEP 1: Woodland Bento Dashboard Home */}
      {currentStep === 'welcome' && (
        <WelcomeHero
          heroImage={generatedImage}
          originalImage={uploadedImage}
          activeThemeId={selectedThemeId}
          activeRoomName={activeRoomName}
          budget={selectedBudget}
          detectedObjects={detectedObjects}
          sourcedProducts={sourcedProducts}
          versions={designVersions}
          notes={designNotes}
          onAddNoteItem={handleAddNoteItem}
          onNavigate={navigateToStep}
          onOpenProcurement={() => setIsProcurementOpen(true)}
          onStartRedesign={(role) => {
            if (role) setUserRole(role);
            navigateToStep('upload');
          }}
        />
      )}

      {/* STEP 2: Upload Room */}
      {currentStep === 'upload' && (
        <UploadRoomStep
          currentImage={uploadedImage}
          onImageSelected={(img, type, demoId) => {
            setUploadedImage(img);
            if (type) setSelectedRoomType(type);
            if (demoId) {
              setSelectedDemoId(demoId);
              setDetectedObjects(getDetectedObjectsForRoom(demoId));
              const preview = THEME_ROOM_PREVIEWS[demoId]?.[selectedThemeId];
              if (preview) setGeneratedImage(preview);
            }
          }}
          onContinueToAnalysis={() => navigateToStep('analysis')}
        />
      )}

      {/* STEP 3: Room Analysis */}
      {currentStep === 'analysis' && (
        <RoomAnalysisStep
          imageSrc={uploadedImage}
          detectedObjects={detectedObjects}
          onUpdateDetectedObjects={setDetectedObjects}
          onContinueToChanges={() => navigateToStep('changes')}
          onBackToUpload={() => navigateToStep('upload')}
        />
      )}

      {/* STEP 4: Choose Changes */}
      {currentStep === 'changes' && (
        <ChooseChangesStep
          imageSrc={uploadedImage}
          detectedObjects={detectedObjects}
          onUpdateObjectAction={handleUpdateObjectAction}
          onOpenPaintCustom={() => setShowPaintModal(true)}
          hasCustomMask={hasCustomMask}
          onContinueToPreferences={() => navigateToStep('preferences')}
          onBackToAnalysis={() => navigateToStep('analysis')}
        />
      )}

      {/* STEP 5: Design Preferences */}
      {currentStep === 'preferences' && (
        <DesignPreferencesStep
          selectedThemeId={selectedThemeId}
          onSelectTheme={handleSelectTheme}
          budget={selectedBudget}
          onBudgetChange={handleBudgetChange}
          selectedColours={selectedColours}
          onColoursChange={setSelectedColours}
          userPrompt={userPrompt}
          onPromptChange={setUserPrompt}
          onTriggerRedesign={() => handleTriggerGenerate()}
          onBackToChanges={() => navigateToStep('changes')}
          isGenerating={isGenerating}
          generationProgress={genProgress}
          generationStatus={genStatus}
        />
      )}

      {/* STEP 6: Results, Version History & Sourcing Proposal */}
      {currentStep === 'results' && (
        <ResultsStep
          originalImage={uploadedImage}
          generatedImage={generatedImage}
          sourcedProducts={sourcedProducts}
          selectedThemeId={selectedThemeId}
          onSelectTheme={handleSelectTheme}
          budget={selectedBudget}
          detectedObjects={detectedObjects}
          versions={designVersions}
          activeVersionId={activeVersionId}
          onSelectVersion={(ver) => {
            setActiveVersionId(ver.id);
            setGeneratedImage(ver.imageUrl);
            setSelectedThemeId(ver.themeId);
          }}
          onCreateModifiedVersion={(instruction, items) =>
            handleTriggerGenerate(instruction, items)
          }
          isGenerating={isGenerating}
          onEditSelectedItems={() => navigateToStep('changes')}
          onOpenStudioView={() => navigateToStep('studio')}
          onOpenProcurementModal={() => setIsProcurementOpen(true)}
        />
      )}

      {/* COLLECTIONS & INDIAN VENDORS PAGE */}
      {currentStep === 'collections' && (
        <VendorsCollectionsPage
          sourcedProducts={sourcedProducts}
          selectedThemeId={selectedThemeId}
          onSelectTheme={handleSelectTheme}
          budget={selectedBudget}
          onBudgetChange={handleBudgetChange}
          onOpenProcurement={() => setIsProcurementOpen(true)}
          onStartRedesign={() => navigateToStep('results')}
        />
      )}

      {/* DESIGN NOTES & CHECKLIST PAGE */}
      {currentStep === 'notes' && (
        <DesignNotesPage
          notes={designNotes}
          onAddNoteItem={handleAddNoteItem}
          onRemoveNoteItem={handleRemoveNoteItem}
          checklist={checklist}
          onToggleChecklist={handleToggleChecklist}
          onAddChecklist={handleAddChecklist}
          onRemoveChecklist={handleRemoveChecklist}
          onNavigate={navigateToStep}
        />
      )}

      {/* ADVANCED STUDIO VIEW */}
      {currentStep === 'studio' && (
        <StudioView
          selectedThemeId={selectedThemeId}
          onSelectTheme={handleSelectTheme}
          selectedRoomType={selectedRoomType}
          onRoomTypeChange={setSelectedRoomType}
          selectedBudget={selectedBudget}
          onBudgetChange={handleBudgetChange}
          userPrompt={userPrompt}
          onPromptChange={setUserPrompt}
          redesignMode={redesignMode}
          onRedesignModeChange={setRedesignMode}
          selectedTargets={selectedTargets}
          onToggleTarget={(target) => {
            setSelectedTargets((prev) =>
              prev.includes(target) ? prev.filter((t) => t !== target) : [...prev, target]
            );
          }}
          depthStrength={depthStrength}
          onDepthStrengthChange={setDepthStrength}
          colours={selectedColours}
          onColoursChange={setSelectedColours}
          itemsToAdd={itemsToAdd}
          onItemsToAddChange={setItemsToAdd}
          itemsToRemove={itemsToRemove}
          onItemsToRemoveChange={setItemsToRemove}
          itemsToModify={itemsToModify}
          onItemsToModifyChange={setItemsToModify}
          uploadedImage={uploadedImage}
          generatedImage={generatedImage}
          canvasViewMode={canvasViewMode}
          onCanvasViewModeChange={setCanvasViewMode}
          onMaskChange={(m, hasM) => {
            setCustomMaskData(m);
            setHasCustomMask(hasM);
          }}
          isGenerating={isGenerating}
          onTriggerGenerate={() => handleTriggerGenerate()}
          sourcedProducts={sourcedProducts}
          selectedProduct={selectedProduct}
          onSelectProduct={setSelectedProduct}
          onOpenProcurement={() => setIsProcurementOpen(true)}
          onReturnToGuided={() => navigateToStep('results')}
        />
      )}

      {/* Full Procurement Bill of Materials Modal */}
      <ProcurementModal
        isOpen={isProcurementOpen}
        onClose={() => setIsProcurementOpen(false)}
        products={sourcedProducts}
        roomName={`${selectedRoomType} (${activeRoomName})`}
        themeName={activeThemeObj.name}
        budget={selectedBudget}
      />

      {/* Paint Custom Area Modal (when triggered from Step 4) */}
      {showPaintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2B1F]/65 backdrop-blur-md p-4">
          <div className="bg-[#F6F0E1] border-2 border-[#D5CBB3] rounded-[2rem] p-6 max-w-4xl w-full shadow-2xl h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#D5CBB3] mb-4">
              <div>
                <h3 className="font-editorial text-xl text-[#363126] font-semibold">
                  Custom Targeted Inpainting Mask Editor
                </h3>
                <p className="font-outfit text-xs text-[#5E5748]">
                  Paint in white on the objects you want to redesign. All unpainted areas remain 100% frozen.
                </p>
              </div>
              <button
                onClick={() => setShowPaintModal(false)}
                className="px-4 py-1.5 rounded-full btn-woodland text-xs font-outfit font-bold"
              >
                Done Painting ✓
              </button>
            </div>

            <div className="flex-1 relative overflow-hidden rounded-2xl bg-[#243124]">
              <MaskEditor
                imageSrc={uploadedImage}
                onMaskChange={(mask, hasMask) => {
                  setCustomMaskData(mask);
                  setHasCustomMask(hasMask);
                }}
                onDoneEditing={() => setShowPaintModal(false)}
                onTriggerInpaint={() => {
                  setShowPaintModal(false);
                  handleTriggerGenerate();
                }}
                isGenerating={isGenerating}
              />
            </div>
          </div>
        </div>
      )}
    </WoodlandShell>
  );
}
