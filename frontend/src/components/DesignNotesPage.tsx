import React, { useState } from 'react';
import type { DesignNote, WorkflowStep } from '../types';
import { Leaf, Plus, Trash2, CheckCircle2, Circle, ArrowRight } from 'lucide-react';

interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
  stepLink?: WorkflowStep;
}

interface DesignNotesPageProps {
  notes: DesignNote[];
  onAddNoteItem: (noteId: string, text: string) => void;
  onRemoveNoteItem: (noteId: string, itemIdx: number) => void;
  checklist: ChecklistItem[];
  onToggleChecklist: (id: string) => void;
  onAddChecklist: (text: string) => void;
  onRemoveChecklist: (id: string) => void;
  onNavigate: (step: WorkflowStep) => void;
}

export const DesignNotesPage: React.FC<DesignNotesPageProps> = ({
  notes,
  onAddNoteItem,
  onRemoveNoteItem,
  checklist,
  onToggleChecklist,
  onAddChecklist,
  onRemoveChecklist,
  onNavigate
}) => {
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [newTaskText, setNewTaskText] = useState('');

  const completedCount = checklist.filter((c) => c.done).length;
  const pct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const handleNoteAdd = (noteId: string, e: React.FormEvent) => {
    e.preventDefault();
    const val = (noteDrafts[noteId] || '').trim();
    if (!val) return;
    onAddNoteItem(noteId, val);
    setNoteDrafts((prev) => ({ ...prev, [noteId]: '' }));
  };

  const handleTaskAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    onAddChecklist(newTaskText.trim());
    setNewTaskText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Renovation Checklist Card */}
      <section className="woodland-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#2F3B2B] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#5F734A]" />
              <span>Room Redesign Checklist</span>
            </h2>
            <p className="text-xs text-[#5E5748] mt-0.5">
              Track measurements, material swatches, vendor quotes, and room prep steps.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#ECE4D0] border border-[#D5CBB3] rounded-2xl px-4 py-2">
            <span className="text-xs font-extrabold text-[#2F3B2B]">
              {completedCount} / {checklist.length} Done
            </span>
            <div className="w-24 h-2 rounded-full bg-[#D8CFAF] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5F734A] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#4F633C]">{pct}%</span>
          </div>
        </div>

        <form onSubmit={handleTaskAdd} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            placeholder="Add a renovation task (e.g. Confirm sofa doorway width, request brass finish sample)..."
            className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF5E9] border border-[#CFC3A7] text-xs font-outfit text-[#363126] focus:outline-none focus:border-[#5F734A]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full btn-woodland text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {checklist.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl p-3 border flex items-center justify-between gap-2 transition-all ${
                item.done
                  ? 'bg-[#DCE5CC]/55 border-[#B5C69B]'
                  : 'bg-[#FAF5E9] border-[#D5CBB3]'
              }`}
            >
              <button
                onClick={() => onToggleChecklist(item.id)}
                className="flex items-center gap-2.5 text-left flex-1 min-w-0"
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[#4F633C] shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-[#9C7148] shrink-0" />
                )}
                <span
                  className={`text-xs font-bold truncate ${
                    item.done ? 'line-through text-[#6C775E]' : 'text-[#2F3B2B]'
                  }`}
                >
                  {item.text}
                </span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {item.stepLink && (
                  <button
                    onClick={() => onNavigate(item.stepLink!)}
                    className="px-2.5 py-1 rounded-full bg-[#ECE4D0] hover:bg-[#E2D8BE] text-[10px] font-bold text-[#4F633C] flex items-center gap-0.5"
                  >
                    <span>Go</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
                <button
                  onClick={() => onRemoveChecklist(item.id)}
                  className="w-7 h-7 rounded-full text-[#7A725F] hover:text-[#9F4A3B] hover:bg-[#F2DFDA] flex items-center justify-center"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editable Moodboard Notes Board */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {notes.map((note) => (
          <div
            key={note.id}
            className="woodland-card rounded-3xl p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#D5CBB3]">
                <h3 className="font-editorial text-lg font-bold text-[#2F3B2B]">
                  {note.title}
                </h3>
                <span className="text-2xl">{note.accentIcon}</span>
              </div>

              <ul className="space-y-2 mb-4">
                {note.items.map((text, idx) => (
                  <li
                    key={idx}
                    className="woodland-subcard rounded-xl px-3 py-2 text-xs text-[#363126] font-medium flex items-start justify-between gap-2"
                  >
                    <span className="leading-relaxed">{text}</span>
                    <button
                      onClick={() => onRemoveNoteItem(note.id, idx)}
                      className="text-[#8E846E] hover:text-[#9F4A3B] shrink-0 mt-0.5"
                      title="Remove note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
                {note.items.length === 0 && (
                  <li className="text-xs text-[#7A725F] italic py-2">
                    No notes yet — add your first idea below.
                  </li>
                )}
              </ul>
            </div>

            <form onSubmit={(e) => handleNoteAdd(note.id, e)} className="flex gap-2 pt-2 border-t border-[#D5CBB3]">
              <input
                type="text"
                value={noteDrafts[note.id] || ''}
                onChange={(e) =>
                  setNoteDrafts((prev) => ({ ...prev, [note.id]: e.target.value }))
                }
                placeholder={`Add to ${note.title}...`}
                className="flex-1 px-3 py-2 rounded-full bg-[#FAF5E9] border border-[#CFC3A7] text-xs text-[#363126] focus:outline-none focus:border-[#5F734A]"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-full btn-woodland text-xs font-bold"
                aria-label={`Add note to ${note.title}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ))}
      </section>

    </div>
  );
};
