import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Coins,
  Grid3X3,
  Moon,
  Settings,
  ShoppingBag,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { COLOR_BLIND_PALETTE, TITLE_BG_IMAGE, getPaletteById } from '../game/catalog';
import type { PlayerProfile } from '../game/types';
import { BottleView } from './BottleView';
import { CharacterAvatar } from './CharacterAvatar';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  profile: PlayerProfile;
  userEmail: string | null;
  onStartPlay: () => void;
  onStartTutorial: () => void;
  onOpenLevels: () => void;
  onOpenShop: () => void;
  onOpenDaily: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profile,
  userEmail,
  onStartPlay,
  onStartTutorial,
  onOpenLevels,
  onOpenShop,
  onOpenDaily,
  onOpenLeaderboard,
  onOpenSettings,
  onToggleDarkMode,
  onToggleSound,
}) => {
  const [bgFailed, setBgFailed] = useState(false);
  const palette = profile.colorBlindSymbols
    ? COLOR_BLIND_PALETTE
    : getPaletteById(profile.equippedPalette);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#f5efe4] dark:bg-[#121620]">
      {/* Illustrated Key Art Backdrop */}
      {!bgFailed && (
        <img
          src={TITLE_BG_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01] select-none pointer-events-none"
        />
      )}

      {/* Calm Scrim ensuring WCAG AA contrast in both Light and Dark modes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#faf5eb]/82 via-[#f7efe0]/72 to-[#2a1f16]/75 dark:from-[#0f131d]/90 dark:via-[#121724]/82 dark:to-[#090c12]/92 pointer-events-none"
      />

      {/* Top Perimeter Cluster (Player Profile + Utility Controls — strictly no website navbar) */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open player profile and cloud save settings"
          className="flex items-center gap-2.5 rounded-2xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 px-3 py-1.5 shadow-sm hover:border-amber-500 transition-colors"
        >
          <CharacterAvatar skinId={profile.equippedCharacterSkin} size="sm" />
          <div className="text-left leading-tight">
            <div className="text-xs font-bold text-stone-900 dark:text-white truncate max-w-[130px]">
              {profile.displayName}
            </div>
            <div className="text-[11px] font-mono-nums text-stone-600 dark:text-slate-300 flex items-center gap-1.5">
              <span>Level {profile.currentLevel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300 font-semibold">
                <Coins className="w-3 h-3" />
                {profile.coins}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={profile.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-10 h-10 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 flex items-center justify-center text-stone-800 dark:text-amber-300 hover:border-amber-500 transition-colors"
          >
            {profile.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={profile.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="w-10 h-10 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 flex items-center justify-center text-stone-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
          >
            {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings and Cloud Sync"
            className="w-10 h-10 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 flex items-center justify-center text-stone-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Stage: Custom Inline SVG Wordmark Emblem + Live Floating Glass Showcase + Primary CTA */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center my-auto">
        {/* Custom Inline SVG Crest & Wordmark */}
        <svg
          viewBox="0 0 420 118"
          className="w-[290px] sm:w-[400px] h-auto drop-shadow-sm"
          role="img"
          aria-label="PourCraft"
        >
          <g transform="translate(186, 4)">
            <path
              d="M24 2 L35 19 C39 25 36 34 24 34 C12 34 9 25 13 19 Z"
              fill="#d97706"
              stroke="#78350f"
              strokeWidth="2.2"
            />
            <path d="M21 15 C18 20 19 25 22 27" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>
          <text
            x="210"
            y="88"
            textAnchor="middle"
            className="fill-stone-900 dark:fill-stone-50"
            style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontWeight: 700,
              fontSize: '58px',
              letterSpacing: '-0.02em',
            }}
          >
            PourCraft
          </text>
          <line x1="94" y1="104" x2="326" y2="104" stroke="#d97706" strokeWidth="2" strokeOpacity="0.65" />
        </svg>

        <p className="mt-1 text-sm sm:text-base font-medium text-stone-800 dark:text-stone-200 max-w-md">
          Handcrafted bottle-sorting puzzles{userEmail ? ' · Cloud Synced' : ''}
        </p>

        {/* Live Animated Bottle Centerpiece Preview (Equipped Skin & Palette) */}
        <div
          aria-hidden="true"
          className="mt-5 sm:mt-6 flex items-end justify-center gap-3 sm:gap-5 pointer-events-none"
        >
          <div className="animate-float-slow" style={{ animationDelay: '0ms' }}>
            <BottleView
              index={0}
              bottle={[0, 0, 2, 2]}
              palette={palette.colors}
              skin={profile.equippedBottleSkin}
              selected={false}
              isHintSource={false}
              isHintTarget={false}
              showKeyHint={false}
              showSymbols={profile.colorBlindSymbols}
              compact
            />
          </div>
          <div className="animate-float-slow -translate-y-2" style={{ animationDelay: '450ms' }}>
            <BottleView
              index={1}
              bottle={[1, 1, 1, 1]}
              palette={palette.colors}
              skin={profile.equippedBottleSkin}
              selected={false}
              isHintSource={false}
              isHintTarget={false}
              showKeyHint={false}
              showSymbols={profile.colorBlindSymbols}
              compact
            />
          </div>
          <div className="animate-float-slow" style={{ animationDelay: '900ms' }}>
            <BottleView
              index={2}
              bottle={[3, 3, 0, 2]}
              palette={palette.colors}
              skin={profile.equippedBottleSkin}
              selected={false}
              isHintSource={false}
              isHintTarget={false}
              showKeyHint={false}
              showSymbols={profile.colorBlindSymbols}
              compact
            />
          </div>
        </div>

        {/* Primary CTA + Compact Menu Row (<= 3 primary actions in focus cluster) */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md">
          <button
            type="button"
            data-start="true"
            onClick={onStartPlay}
            className="w-full sm:w-auto min-w-[210px] px-7 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base shadow-lg shadow-amber-900/20 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            {profile.tutorialCompleted
              ? `Play Level ${profile.currentLevel}`
              : 'Play · Start Pouring'}
          </button>

          {!profile.tutorialCompleted && (
            <button
              type="button"
              onClick={onStartTutorial}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#fbf8f2]/95 dark:bg-[#1d2433]/95 hover:bg-white dark:hover:bg-[#252e40] border border-stone-300 dark:border-slate-600 text-stone-900 dark:text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Guided Tutorial
            </button>
          )}
        </div>

        {/* Compact Secondary Game Mode Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onOpenDaily}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-900 dark:text-stone-100 hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Daily Challenge
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-900 dark:text-stone-100 hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Shop & Skins
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-900 dark:text-stone-100 hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Leaderboards & Duels
          </button>
          <button
            type="button"
            onClick={onOpenLevels}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fbf8f2]/92 dark:bg-[#1a202d]/92 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-900 dark:text-stone-100 hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-stone-600 dark:text-slate-300" />
            Levels
          </button>
        </div>
      </div>

      {/* Bottom Safe-Margin Control Hint Line (Desktop only — hidden on mobile & tablet) */}
      <div className="relative z-10 hidden xl:block pb-4 px-4 text-center">
        <p className="text-xs font-medium text-stone-100/90 dark:text-slate-300/85 tracking-wide [@media(pointer:coarse)]:hidden">
          Tap or Press 1–9 Pour · Z Undo · H Hint · R Restart · Esc Pause
        </p>
      </div>
    </main>
  );
};
