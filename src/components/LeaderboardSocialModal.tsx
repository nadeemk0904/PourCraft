import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  Check,
  Copy,
  Flame,
  Share2,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { formatCountdown, getDailyChallengeInfo } from '../game/engine';
import type { FriendChallenge, LeaderboardEntry, PlayerProfile } from '../game/types';
import { CharacterAvatar } from './CharacterAvatar';

type SocialTab = 'leaderboard' | 'daily' | 'friends';

interface LeaderboardSocialModalProps {
  open: boolean;
  initialTab?: SocialTab;
  profile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
  myChallenges: FriendChallenge[];
  isSignedIn: boolean;
  notificationsPermission: string;
  onClose: () => void;
  onPlayDaily: () => void;
  onEnableNotifications: () => void;
  onDisableNotifications: () => void;
  onTestNotification: () => void;
  onCreateChallenge: (levelNumber: number) => Promise<FriendChallenge>;
  onAcceptChallengeCode: (code: string) => Promise<boolean>;
  onPlayChallenge: (challenge: FriendChallenge) => void;
}

export function buildFacebookShareUrl(text: string): string {
  const url = typeof window !== 'undefined' ? window.location.origin : 'https://pourcraft.app';
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
}

export const LeaderboardSocialModal: React.FC<LeaderboardSocialModalProps> = ({
  open,
  initialTab = 'leaderboard',
  profile,
  leaderboard,
  myChallenges,
  isSignedIn,
  onClose,
  onPlayDaily,
  onEnableNotifications,
  onDisableNotifications,
  onTestNotification,
  onCreateChallenge,
  onAcceptChallengeCode,
  onPlayChallenge,
}) => {
  const [tab, setTab] = useState<SocialTab>(initialTab);
  const [countdown, setCountdown] = useState(() => formatCountdown(getDailyChallengeInfo().msUntilReset));
  const [challengeLevel, setChallengeLevel] = useState(profile.currentLevel);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [createdChallenge, setCreatedChallenge] = useState<FriendChallenge | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setChallengeLevel(profile.currentLevel);
    }
  }, [open, initialTab, profile.currentLevel]);

  useEffect(() => {
    if (!open) return;
    const interval = window.setInterval(() => {
      setCountdown(formatCountdown(getDailyChallengeInfo().msUntilReset));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open]);

  if (!open) return null;

  const dailyInfo = getDailyChallengeInfo();
  const dailyDoneToday = profile.lastDailyDate === dailyInfo.dateKey;
  const selfRank = leaderboard.findIndex((e) => e.isCurrentUser) + 1;
  const fbShareQuote = `I reached Level ${profile.highestLevel} with ${profile.totalScore.toLocaleString()} points in PourCraft! Can you beat my bottle-sorting score?`;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const ch = await onCreateChallenge(challengeLevel);
      setCreatedChallenge(ch);
    } finally {
      setCreating(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    if (!joinCode.trim()) {
      setJoinError('Enter a challenge code like PC5-AB12.');
      return;
    }
    const ok = await onAcceptChallengeCode(joinCode.trim());
    if (!ok) {
      setJoinError('Challenge code not found. Check the code and try again.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Leaderboards, Daily Challenge, and Friend Duels"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-2.5 sm:p-4"
    >
      <div className="flex flex-col w-full max-w-3xl max-h-[92dvh] rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-stone-200 dark:border-slate-700">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-stone-900 dark:text-white leading-tight">
              Global Arena
            </h2>
            <p className="hidden sm:block text-xs text-stone-600 dark:text-slate-400">
              Global rankings, daily challenges, push reminders, and friend duels
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Arena"
            className="p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Non-scrolling Tabs */}
        <div className="px-3.5 py-2 sm:px-5 border-b border-stone-200/70 dark:border-slate-800">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setTab('leaderboard')}
              className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === 'leaderboard'
                  ? 'bg-white dark:bg-slate-700 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-slate-300'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Ranks</span>
              <span className="hidden sm:inline">Global Leaderboard</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('daily')}
              className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === 'daily'
                  ? 'bg-white dark:bg-slate-700 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-slate-300'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Daily</span>
              <span className="hidden sm:inline">Daily Challenge</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('friends')}
              className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                tab === 'friends'
                  ? 'bg-white dark:bg-slate-700 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-slate-300'
              }`}
            >
              <Swords className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">Duels</span>
              <span className="hidden sm:inline">Challenge Friends</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {tab === 'leaderboard' && (
            <div className="space-y-4">
              {/* Self Summary & Facebook Share */}
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CharacterAvatar skinId={profile.equippedCharacterSkin} size="md" />
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-white">
                      {profile.displayName}
                    </div>
                    <div className="text-xs text-stone-600 dark:text-slate-300 font-mono-nums">
                      Global Rank #{selfRank || '—'} · Level {profile.highestLevel} ·{' '}
                      {profile.totalScore.toLocaleString()} pts
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={buildFacebookShareUrl(fbShareQuote)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#1565d8] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share on Facebook
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(fbShareQuote, 'score')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    {copiedId === 'score' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === 'score' ? 'Copied' : 'Copy Score'}
                  </button>
                </div>
              </div>

              {!isSignedIn && (
                <p className="text-xs text-stone-600 dark:text-slate-400">
                  Playing locally — sign in with Google under Settings to publish your score to the live global Firestore board across devices.
                </p>
              )}

              {/* Rankings Table */}
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 dark:border-slate-700 text-[11px] font-semibold text-stone-500 dark:text-slate-400">
                      <th className="py-2 px-2 sm:px-4 w-9 sm:w-auto">
                        <span className="sm:hidden">#</span>
                        <span className="hidden sm:inline">Rank</span>
                      </th>
                      <th className="py-2 px-1.5 sm:px-3">Artisan</th>
                      <th className="py-2 px-1.5 sm:px-3 text-right whitespace-nowrap">
                        <span className="sm:hidden">Lv</span>
                        <span className="hidden sm:inline">Highest Level</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 text-right whitespace-nowrap">
                        <span className="sm:hidden">Score</span>
                        <span className="hidden sm:inline">Total Score</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-slate-800 text-xs sm:text-sm">
                    {leaderboard.map((entry, idx) => (
                      <tr
                        key={entry.id}
                        className={
                          entry.isCurrentUser
                            ? 'bg-amber-50/90 dark:bg-amber-950/30 font-semibold'
                            : 'hover:bg-stone-50 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-2 px-2 sm:px-4 font-mono-nums text-[11px] sm:text-xs text-stone-600 dark:text-slate-300 whitespace-nowrap">
                          #{idx + 1}
                        </td>
                        <td className="py-2 px-1.5 sm:px-3">
                          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                            <CharacterAvatar skinId={entry.characterSkin} size="xs" />
                            <span className="text-stone-900 dark:text-stone-100 truncate max-w-[110px] sm:max-w-[240px]">
                              {entry.displayName}
                              {entry.isCurrentUser ? ' (You)' : ''}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 px-1.5 sm:px-3 text-right font-mono-nums text-[11px] sm:text-xs text-stone-600 dark:text-slate-300 whitespace-nowrap">
                          Lv {entry.highestLevel}
                        </td>
                        <td className="py-2 px-2 sm:px-4 text-right font-mono-nums font-bold text-stone-900 dark:text-amber-300 whitespace-nowrap">
                          {entry.totalScore.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'daily' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Daily Challenge · {dailyInfo.formattedDate} (UTC)
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-stone-900 dark:text-white">
                      7-Color Master Blend
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-600 dark:text-slate-300">
                      Complete today’s global puzzle seed for +250 Workshop Coins and +2,500 bonus leaderboard points.
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-stone-500 dark:text-slate-400">Next Reset In</div>
                    <div className="font-mono-nums text-2xl font-bold text-stone-900 dark:text-amber-300">
                      {countdown}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-stone-200 dark:border-slate-700 pt-4">
                  <div>
                    <div className="text-xs text-stone-500 dark:text-slate-400">Current Streak</div>
                    <div className="mt-0.5 flex items-center gap-1 font-mono-nums text-lg font-bold text-stone-900 dark:text-white">
                      <Flame className="w-4 h-4 text-amber-500" />
                      {profile.dailyStreak} days
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-500 dark:text-slate-400">Daily Best</div>
                    <div className="mt-0.5 font-mono-nums text-lg font-bold text-stone-900 dark:text-white">
                      {profile.dailyBestScore.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-500 dark:text-slate-400">Today’s Status</div>
                    <div className="mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      {dailyDoneToday ? 'Completed' : 'Available'}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPlayDaily();
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors"
                  >
                    {dailyDoneToday ? 'Replay Daily Challenge' : 'Play Daily Challenge'}
                  </button>
                </div>
              </div>

              {/* Push Notification Daily Reset Reminder */}
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-base text-stone-900 dark:text-white">
                    Daily Reset Push Notifications
                  </h4>
                  <p className="mt-1 text-xs text-stone-600 dark:text-slate-300 max-w-md">
                    Get notified immediately when the Daily Challenge resets at midnight UTC and when limited events go live.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {profile.notificationsEnabled ? (
                    <>
                      <button
                        type="button"
                        onClick={onTestNotification}
                        className="px-3 py-2 rounded-lg border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 whitespace-nowrap"
                      >
                        Send Test Alert
                      </button>
                      <button
                        type="button"
                        onClick={onDisableNotifications}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-200 dark:bg-slate-700 text-stone-800 dark:text-slate-100 text-xs font-semibold whitespace-nowrap"
                      >
                        <BellOff className="w-3.5 h-3.5" />
                        Mute Alerts
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={onEnableNotifications}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      Enable Reminders
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'friends' && (
            <div className="space-y-5">
              {/* Enter a Friend's Code */}
              <form
                onSubmit={handleJoinSubmit}
                className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4"
              >
                <label
                  htmlFor="friend-challenge-code"
                  className="block text-sm font-semibold text-stone-900 dark:text-white"
                >
                  Accept a Friend’s Challenge
                </label>
                <p className="mt-0.5 text-xs text-stone-600 dark:text-slate-300">
                  Paste a challenge code (e.g. PC5-K8M2) to play their exact bottle arrangement and beat their moves.
                </p>
                <div className="mt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    id="friend-challenge-code"
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    placeholder="Enter code (e.g. PC5-AB12)"
                    className="flex-1 rounded-lg border border-stone-300 dark:border-slate-600 bg-stone-50 dark:bg-slate-900 px-3.5 py-2 text-sm font-mono-nums text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold whitespace-nowrap"
                  >
                    Play Duel
                  </button>
                </div>
                {joinError && (
                  <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {joinError}
                  </p>
                )}
              </form>

              {/* Create a Direct Challenge */}
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4">
                <h3 className="text-sm font-semibold text-stone-900 dark:text-white">
                  Challenge a Friend Directly
                </h3>
                <p className="mt-0.5 text-xs text-stone-600 dark:text-slate-300">
                  Generate a shareable challenge code for any unlocked level so friends can race your score.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label htmlFor="challenge-lvl-select" className="text-xs font-medium text-stone-700 dark:text-slate-300">
                    Level (1–{profile.highestLevel}):
                  </label>
                  <input
                    id="challenge-lvl-select"
                    type="number"
                    min={1}
                    max={profile.highestLevel}
                    value={challengeLevel}
                    onChange={(e) =>
                      setChallengeLevel(
                        Math.max(1, Math.min(profile.highestLevel, Number(e.target.value) || 1))
                      )
                    }
                    className="w-24 rounded-lg border border-stone-300 dark:border-slate-600 bg-stone-50 dark:bg-slate-900 px-3 py-1.5 text-sm font-mono-nums text-stone-900 dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={creating}
                    onClick={handleCreate}
                    className="px-4 py-2 rounded-lg bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
                  >
                    {creating ? 'Creating...' : 'Create Challenge Link'}
                  </button>
                </div>

                {createdChallenge && (
                  <div className="mt-4 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-amber-800 dark:text-amber-300">
                        Challenge Ready · Level {createdChallenge.levelNumber}
                      </div>
                      <div className="font-mono-nums text-lg font-bold text-stone-900 dark:text-white">
                        {createdChallenge.code}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const shareUrl = `${window.location.origin}/?challenge=${createdChallenge.code}`;
                          handleCopy(
                            `Beat my PourCraft Level ${createdChallenge.levelNumber} challenge! Code: ${createdChallenge.code} — ${shareUrl}`,
                            createdChallenge.code
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-stone-300 dark:border-slate-600 text-xs font-semibold text-stone-800 dark:text-white"
                      >
                        {copiedId === createdChallenge.code ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === createdChallenge.code ? 'Copied' : 'Copy Invite'}
                      </button>
                      <a
                        href={buildFacebookShareUrl(
                          `I challenge you in PourCraft Level ${createdChallenge.levelNumber}! Enter code ${createdChallenge.code} to beat my bottle-sorting run!`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Facebook
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Challenges List */}
              {myChallenges.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-stone-500 dark:text-slate-400 mb-2">
                    Recent Friend Challenges
                  </h4>
                  <div className="space-y-2">
                    {myChallenges.slice(0, 6).map((ch) => (
                      <div
                        key={ch.code}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] px-4 py-3"
                      >
                        <div>
                          <div className="font-mono-nums text-sm font-bold text-stone-900 dark:text-white">
                            {ch.code} · Level {ch.levelNumber}
                          </div>
                          <div className="text-xs text-stone-600 dark:text-slate-400">
                            Target: {ch.targetScore.toLocaleString()} pts in {ch.targetMoves} moves
                            {ch.status === 'completed' && ch.challengerName
                              ? ` · Completed by ${ch.challengerName} (${ch.challengerScore} pts)`
                              : ' · Open'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onPlayChallenge(ch);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 text-xs font-semibold text-stone-800 dark:text-white"
                        >
                          Play Seed
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
