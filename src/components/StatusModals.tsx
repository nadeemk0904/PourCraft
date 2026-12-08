import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  Cloud,
  Copy,
  Eye,
  Film,
  LogIn,
  LogOut,
  Moon,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Share2,
  Sun,
  Swords,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getCharacterById } from '../game/catalog';
import type { FriendChallenge, PlayMode, PlayerProfile } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';
import { buildFacebookShareUrl } from './LeaderboardSocialModal';
import { PWAInstallButton } from './PWAInstallButton';

interface VictoryModalProps {
  open: boolean;
  mode: PlayMode;
  levelNumber: number;
  moves: number;
  parMoves: number;
  scoreEarned: number;
  coinsEarned: number;
  nextTriggersAd: boolean;
  activeChallenge: FriendChallenge | null;
  profile: PlayerProfile;
  onNext: () => void;
  onChallengeFriend: () => void;
  onOpenShop: () => void;
  onTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  open,
  mode,
  levelNumber,
  moves,
  parMoves,
  scoreEarned,
  coinsEarned,
  nextTriggersAd,
  activeChallenge,
  profile,
  onNext,
  onChallengeFriend,
  onOpenShop,
  onTitle,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const char = getCharacterById(profile.equippedCharacterSkin);
  const shareText =
    mode === 'tutorial'
      ? `I just completed the PourCraft Glassworks Tutorial in ${moves} moves (+${scoreEarned.toLocaleString()} pts)! Total Score: ${profile.totalScore.toLocaleString()}.`
      : mode === 'daily'
      ? `I cleared today’s PourCraft Daily Challenge in ${moves} moves for ${scoreEarned.toLocaleString()} points! Total Score: ${profile.totalScore.toLocaleString()}.`
      : `I just mastered Level ${levelNumber} in PourCraft in ${moves} moves (+${scoreEarned.toLocaleString()} pts)! Total Score: ${profile.totalScore.toLocaleString()}.`;

  const beatFriend =
    activeChallenge &&
    (scoreEarned > activeChallenge.targetScore || moves < activeChallenge.targetMoves);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Level Complete"
      data-testid="victory-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 p-5 shadow-2xl text-center">
        <button
          type="button"
          onClick={onTitle}
          aria-label="Close Level Complete"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center">
          <CharacterAvatar skinId={profile.equippedCharacterSkin} size="lg" />
          <p className="mt-2.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            {char.name} · “{char.cheerLine}”
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-stone-900 dark:text-white">
            {mode === 'tutorial'
              ? 'Tutorial Complete'
              : mode === 'daily'
              ? 'Daily Craft Mastered'
              : mode === 'challenge'
              ? beatFriend
                ? 'Duel Won!'
                : 'Duel Finished'
              : `Level ${levelNumber} Cleared`}
          </h2>
          {activeChallenge && (
            <p className="mt-1 text-xs text-stone-600 dark:text-slate-300">
              Target from {activeChallenge.creatorName}: {activeChallenge.targetScore.toLocaleString()} pts in{' '}
              {activeChallenge.targetMoves} moves
            </p>
          )}
        </div>

        {/* 3 Mastery Stat Tiles */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-xl bg-stone-100 dark:bg-slate-800/80 p-3.5 border border-stone-200 dark:border-slate-700">
          <div>
            <div className="text-[11px] text-stone-500 dark:text-slate-400">Score</div>
            <div className="font-mono-nums text-lg font-bold text-stone-900 dark:text-white">
              +{scoreEarned.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 dark:text-slate-400">Moves / Par</div>
            <div className="font-mono-nums text-lg font-bold text-stone-900 dark:text-white">
              {moves}/{parMoves}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-stone-500 dark:text-slate-400">Coins</div>
            <div className="font-mono-nums text-lg font-bold text-amber-600 dark:text-amber-400">
              +{coinsEarned}
            </div>
          </div>
        </div>

        {/* Primary Next Action */}
        <button
          type="button"
          data-start="true"
          onClick={onNext}
          className="mt-5 w-full py-3 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-base shadow-sm transition-colors cursor-pointer"
        >
          {mode === 'tutorial'
            ? 'Start Level 1'
            : mode === 'daily' || mode === 'challenge'
            ? `Continue Campaign (Level ${profile.currentLevel})`
            : nextTriggersAd
            ? `Next Level (Short Ad · Lv ${levelNumber + 1})`
            : `Next Level · Level ${levelNumber + 1}`}
        </button>

        {/* Social Share & Friend Challenge Row */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <a
            href={buildFacebookShareUrl(shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#1877F2] hover:bg-[#1565d8] text-white text-xs font-semibold transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Facebook
          </a>
          <button
            type="button"
            onClick={onChallengeFriend}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-stone-800 dark:text-slate-100 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Swords className="w-3.5 h-3.5" />
            Challenge Friend
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-stone-600 dark:text-slate-400 pt-2 border-t border-stone-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(shareText).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-white"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Score Copied' : 'Copy Score'}
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="hover:text-stone-900 dark:hover:text-white font-medium"
          >
            Visit Shop
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="hover:text-stone-900 dark:hover:text-white"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};

interface StuckModalProps {
  open: boolean;
  canUndo: boolean;
  extraBottleTokens: number;
  onClose: () => void;
  onUndo: () => void;
  onAddExtraBottle: () => void;
  onRetryWithAd: () => void;
}

export const StuckModal: React.FC<StuckModalProps> = ({
  open,
  canUndo,
  extraBottleTokens,
  onClose,
  onUndo,
  onAddExtraBottle,
  onRetryWithAd,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="No Moves Remaining"
      data-testid="stuck-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
    >
      <div className="relative w-full max-w-sm rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 p-5 shadow-2xl text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close No Moves Dialog"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="font-display text-2xl font-bold text-stone-900 dark:text-white pr-6">
          No Legal Pours Left
        </h2>
        <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
          Add a reserve bottle to keep going, step back with Undo, or retry this level.
        </p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onAddExtraBottle}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            {extraBottleTokens > 0
              ? `Use Reserve Bottle (${extraBottleTokens} owned)`
              : 'Watch Ad · +1 Empty Bottle'}
          </button>

          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-stone-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-stone-900 dark:text-white text-sm font-semibold hover:bg-stone-100 dark:hover:bg-slate-700"
            >
              <Undo2 className="w-4 h-4" />
              Undo Last Pour
            </button>
          )}

          <button
            type="button"
            onClick={onRetryWithAd}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
          >
            <Film className="w-4 h-4" />
            Retry Level (Short Ad)
          </button>
        </div>
      </div>
    </div>
  );
};

interface PauseSettingsModalProps {
  open: boolean;
  isPlaying: boolean;
  profile: PlayerProfile;
  userEmail: string | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline' | 'error';
  onClose: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onReplayTutorial: () => void;
  onToggleDarkMode: () => void;
  onToggleSound: () => void;
  onToggleColorBlind: () => void;
  onToggleNotifications: () => void;
  onTestNotification: () => void;
  onUpdateDisplayName: (name: string) => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}

export const PauseSettingsModal: React.FC<PauseSettingsModalProps> = ({
  open,
  isPlaying,
  profile,
  userEmail,
  syncStatus,
  onClose,
  onRestart,
  onReturnTitle,
  onReplayTutorial,
  onToggleDarkMode,
  onToggleSound,
  onToggleColorBlind,
  onToggleNotifications,
  onTestNotification,
  onUpdateDisplayName,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
}) => {
  const [nameInput, setNameInput] = useState(profile.displayName);

  React.useEffect(() => {
    setNameInput(profile.displayName);
  }, [profile.displayName, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game Settings and Cloud Save"
      data-testid="pause-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 p-4 sm:p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
            {isPlaying ? 'Workshop Paused' : 'Settings & Cloud Save'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cloud Save Account Block */}
        <div className="mt-3 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-white">
              <Cloud className="w-4 h-4 text-amber-500" />
              Cloud Save & Sync
            </div>
            <span className="text-xs text-stone-500 dark:text-slate-400">
              {syncStatus === 'syncing'
                ? 'Syncing...'
                : syncStatus === 'synced'
                ? 'Synced'
                : syncStatus === 'offline'
                ? 'Offline (Local Saved)'
                : userEmail
                ? 'Connected'
                : 'Local Only'}
            </span>
          </div>

          {userEmail ? (
            <div className="mt-3 space-y-2.5">
              <p className="text-xs text-stone-600 dark:text-slate-300 truncate">
                Signed in as <strong>{userEmail}</strong>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSyncNow}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Now
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 py-2 px-3 rounded-lg border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-700 dark:text-slate-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2.5">
              <p className="text-xs text-stone-600 dark:text-slate-300">
                Sign in with Google to sync your level progress, coins, skins, and global leaderboard rank across devices.
              </p>
              <button
                type="button"
                onClick={onSignInGoogle}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Google for Cloud Save
              </button>
            </div>
          )}

          {/* Display Name */}
          <div className="mt-3 pt-3 border-t border-stone-200 dark:border-slate-700">
            <label htmlFor="player-display-name" className="block text-xs font-medium text-stone-600 dark:text-slate-300">
              Leaderboard Name
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="player-display-name"
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={() => onUpdateDisplayName(nameInput)}
                className="flex-1 rounded-lg border border-stone-300 dark:border-slate-600 bg-stone-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-stone-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => onUpdateDisplayName(nameInput)}
                className="px-3 py-1.5 rounded-lg bg-stone-200 dark:bg-slate-700 text-xs font-semibold text-stone-900 dark:text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] text-sm font-medium text-stone-800 dark:text-stone-100"
          >
            <span className="inline-flex items-center gap-2">
              {profile.darkMode ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-600" />}
              Dark Mode
            </span>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {profile.darkMode ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] text-sm font-medium text-stone-800 dark:text-stone-100"
          >
            <span className="inline-flex items-center gap-2">
              {profile.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
              Pour Sound Effects
            </span>
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {profile.soundEnabled ? 'On' : 'Muted'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleColorBlind}
            aria-pressed={profile.colorBlindSymbols}
            data-testid="colorblind-toggle"
            className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-left transition-colors ${
              profile.colorBlindSymbols
                ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Eye className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-stone-900 dark:text-stone-100 leading-tight">
                  Color-Blind Mode
                </span>
                <span className="block text-[11px] text-stone-500 dark:text-slate-400 leading-tight mt-0.5">
                  Safe colors, patterns &amp; symbols on liquids
                </span>
              </span>
            </span>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold ${
                profile.colorBlindSymbols
                  ? 'bg-amber-600 text-white'
                  : 'bg-stone-200/80 dark:bg-slate-700 text-stone-700 dark:text-slate-300'
              }`}
            >
              {profile.colorBlindSymbols ? 'On' : 'Off'}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]">
            <button
              type="button"
              onClick={onToggleNotifications}
              className="flex-1 flex items-center justify-between text-sm font-medium text-stone-800 dark:text-stone-100 text-left"
            >
              <span className="inline-flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-500" />
                Daily Challenge Push Alerts
              </span>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 mr-2">
                {profile.notificationsEnabled ? 'On' : 'Off'}
              </span>
            </button>
            {profile.notificationsEnabled && (
              <button
                type="button"
                onClick={onTestNotification}
                className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-slate-800 text-[11px] font-semibold text-stone-700 dark:text-slate-200"
              >
                Test
              </button>
            )}
          </div>
        </div>

        {/* PWA Offline Install Button */}
        <div className="mt-4 flex justify-center">
          <PWAInstallButton />
        </div>

        {/* Navigation Actions */}
        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors"
          >
            {isPlaying ? 'Resume Pouring' : 'Done'}
          </button>

          {isPlaying && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRestart();
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart Level
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturnTitle();
                }}
                className="py-2.5 rounded-xl border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-800 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                Title Screen
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayTutorial();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Replay Guided Tutorial
          </button>
        </div>
      </div>
    </div>
  );
};
