import React, { useState } from 'react';
import { BookOpen, Check, Lock, X } from 'lucide-react';
import { AD_START_LEVEL, TOTAL_CAMPAIGN_LEVELS } from '../game/engine';

interface LevelSelectModalProps {
  open: boolean;
  highestLevel: number;
  currentLevel: number;
  completedLevels: number[];
  onClose: () => void;
  onSelectLevel: (level: number) => void;
  onStartTutorial: () => void;
}

const CHAPTERS = [
  { id: 0, short: 'I', label: 'Ch I', start: 1, end: 50 },
  { id: 1, short: 'II', label: 'Ch II', start: 51, end: 110 },
  { id: 2, short: 'III', label: 'Ch III', start: 111, end: 170 },
  { id: 3, short: 'IV', label: 'Ch IV', start: 171, end: 230 },
  { id: 4, short: 'V', label: 'Ch V', start: 231, end: 290 },
  { id: 5, short: 'VI', label: 'Ch VI', start: 291, end: TOTAL_CAMPAIGN_LEVELS },
];

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  open,
  highestLevel,
  currentLevel,
  completedLevels,
  onClose,
  onSelectLevel,
  onStartTutorial,
}) => {
  const [chapterIdx, setChapterIdx] = useState(0);

  if (!open) return null;

  const chapter = CHAPTERS[chapterIdx];
  const levels: number[] = [];
  for (let i = chapter.start; i <= chapter.end; i++) {
    levels.push(i);
  }
  const completedSet = new Set(completedLevels);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select Campaign Level"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-2.5 sm:p-4"
    >
      <div className="flex flex-col w-full max-w-2xl max-h-[92dvh] rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3 border-b border-stone-200 dark:border-slate-700">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-stone-900 dark:text-white leading-tight">
              Campaign Levels
            </h2>
            <p className="text-[11px] text-stone-600 dark:text-slate-400 truncate">
              Unlocked: Lv {highestLevel} · Ads after Lv {AD_START_LEVEL}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartTutorial();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-slate-600 text-[11px] font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Tutorial
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Level Select"
              className="p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Non-scrolling 6-Column Chapter Bar */}
        <div className="px-3.5 py-2 sm:px-5 border-b border-stone-200/70 dark:border-slate-800">
          <div className="grid grid-cols-6 gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setChapterIdx(ch.id)}
                className={`py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-center whitespace-nowrap transition-colors ${
                  chapterIdx === ch.id
                    ? 'bg-white dark:bg-slate-700 text-stone-900 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{ch.short}</span>
                <span className="hidden sm:inline">{ch.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Level Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 sm:gap-2">
            {levels.map((lvl) => {
              const unlocked = lvl <= highestLevel;
              const isCurrent = lvl === currentLevel;
              const isDone = completedSet.has(lvl) || lvl < highestLevel;

              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    onClose();
                    onSelectLevel(lvl);
                  }}
                  aria-label={`Level ${lvl}${unlocked ? '' : ' (Locked)'}`}
                  className={`relative h-9 sm:h-10 rounded-lg font-mono-nums text-xs sm:text-sm font-bold flex items-center justify-center border transition-colors ${
                    isCurrent
                      ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                      : unlocked
                      ? 'bg-white dark:bg-[#222938] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-slate-700 hover:border-amber-500'
                      : 'bg-stone-100 dark:bg-slate-900/60 text-stone-400 dark:text-slate-600 border-stone-200/70 dark:border-slate-800 cursor-not-allowed'
                  }`}
                >
                  <span>{lvl}</span>
                  {!unlocked ? (
                    <Lock className="w-2.5 h-2.5 absolute bottom-0.5 right-0.5 opacity-55" />
                  ) : isDone && !isCurrent ? (
                    <Check className="w-2.5 h-2.5 absolute bottom-0.5 right-0.5 text-emerald-500" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
