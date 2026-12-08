import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Bell,
  Coins,
  Grid3X3,
  Lightbulb,
  Moon,
  Pause,
  PlusCircle,
  RotateCcw,
  ShoppingBag,
  Shuffle,
  Sun,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AdOverlayModal } from './components/AdOverlayModal';
import { BottleView } from './components/BottleView';
import { CharacterAvatar } from './components/CharacterAvatar';
import { LeaderboardSocialModal } from './components/LeaderboardSocialModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ShopModal, type ShopTab } from './components/ShopModal';
import { PauseSettingsModal, StuckModal, VictoryModal } from './components/StatusModals';
import { TitleScreen } from './components/TitleScreen';
import { auth, googleProvider } from './firebase';
import { soundEngine } from './game/audio';
import {
  ARENA_THEMES,
  BOTTLE_SKINS,
  CHARACTER_SKINS,
  COLOR_BLIND_PALETTE,
  LIQUID_PALETTES,
  PLAY_STORE_PACKS,
  POWER_UPS,
  applyStorePackToProfile,
  getCharacterById,
  getPaletteById,
  getThemeById,
} from './game/catalog';
import {
  BOTTLE_CAPACITY,
  TOTAL_CAMPAIGN_LEVELS,
  calculateLevelCoins,
  calculateLevelScore,
  canPour,
  cloneBottles,
  executePour,
  findHintMove,
  generateDailyChallengeLevel,
  generateFriendChallengeLevel,
  generateLevel,
  generateTutorialLevel,
  getDailyChallengeInfo,
  hasAnyValidMove,
  isPuzzleWon,
  shouldShowInterstitialAd,
  shuffleUncompletedBottles,
  type HintMove,
} from './game/engine';
import { computePourGeometry } from './game/pourMath';
import type {
  ActiveAdRequest,
  Bottle,
  BottleSkinId,
  CharacterSkinId,
  FriendChallenge,
  GamePhase,
  LeaderboardEntry,
  LevelDefinition,
  MoveRecord,
  PaletteId,
  PlayMode,
  PlayStorePackItem,
  PlayerProfile,
  PourAnimationState,
  PowerUpType,
  ThemeId,
} from './game/types';
import { useDailyNotifications } from './hooks/useNotifications';
import { useOnlineStatus } from './hooks/usePWA';
import {
  createFriendChallenge,
  fetchGlobalLeaderboard,
  fetchMyChallenges,
  loadLocalProfile,
  loadProfileFromCloud,
  lookupFriendChallenge,
  mergeProfiles,
  saveLocalProfile,
  submitFriendChallengeResult,
  syncProfileToCloud,
} from './services/cloudSync';

const REMOVE_ADS_COST = 1500;

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => loadLocalProfile());
  const [phase, setPhase] = useState<GamePhase>('title');
  const [mode, setMode] = useState<PlayMode>('campaign');
  const [levelDef, setLevelDef] = useState<LevelDefinition>(() =>
    generateLevel(loadLocalProfile().currentLevel)
  );
  const [bottles, setBottles] = useState<Bottle[]>(() => cloneBottles(levelDef.bottles));
  const [history, setHistory] = useState<{ bottles: Bottle[]; move: MoveRecord }[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hintMove, setHintMove] = useState<HintMove | null>(null);
  const [pourAnim, setPourAnim] = useState<PourAnimationState | null>(null);
  const [moves, setMoves] = useState(0);
  const [extraBottlesAdded, setExtraBottlesAdded] = useState(0);
  const [levelStartMs, setLevelStartMs] = useState<number>(() => Date.now());
  const [stuckOpen, setStuckOpen] = useState(false);

  // Victory frozen snapshot
  const [victoryStats, setVictoryStats] = useState<{
    scoreEarned: number;
    coinsEarned: number;
    moves: number;
    parMoves: number;
    levelNumber: number;
  } | null>(null);

  // Active Modals
  const [shopOpen, setShopOpen] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('bottles');
  const [socialOpen, setSocialOpen] = useState(false);
  const [socialTab, setSocialTab] = useState<'leaderboard' | 'daily' | 'friends'>('leaderboard');
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeAd, setActiveAd] = useState<ActiveAdRequest | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Social / Cloud State
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline' | 'error'>('idle');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [myChallenges, setMyChallenges] = useState<FriendChallenge[]>([]);
  const [activeChallenge, setActiveChallenge] = useState<FriendChallenge | null>(null);

  const isOnline = useOnlineStatus();
  const syncTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const animTimersRef = useRef<number[]>([]);
  const arenaRef = useRef<HTMLElement | null>(null);
  const bottleSlotRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const clearAnimTimers = useCallback(() => {
    for (const id of animTimersRef.current) {
      window.clearTimeout(id);
    }
    animTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAnimTimers();
  }, [clearAnimTimers]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  // Push Notifications for Daily Challenge reset
  const handleToggleNotifPref = useCallback((next: boolean) => {
    setProfile((prev) => ({ ...prev, notificationsEnabled: next, updatedAtMs: Date.now() }));
  }, []);

  const notifications = useDailyNotifications(profile.notificationsEnabled, handleToggleNotifPref);

  // Mirror game state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  // Sync Dark Mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', profile.darkMode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', profile.darkMode ? '#14171f' : '#f5f0e6');
    }
  }, [profile.darkMode]);

  // Sync Audio Mute
  useEffect(() => {
    soundEngine.setEnabled(profile.soundEnabled);
  }, [profile.soundEnabled]);

  // Persist local profile immediately & debounce cloud sync when signed in
  useEffect(() => {
    saveLocalProfile(profile);
    if (!user) return;
    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }

    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      setSyncStatus('syncing');
      syncProfileToCloud(user.uid, profile)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }, 1500);

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [profile, user, isOnline]);

  // Firebase Auth listener + initial Cloud Load & Merge
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setSyncStatus('syncing');
        try {
          const remote = await loadProfileFromCloud(firebaseUser.uid);
          if (remote) {
            setProfile((local) => {
              const merged = mergeProfiles(local, {
                ...remote,
                displayName: remote.displayName || firebaseUser.displayName || local.displayName,
              });
              saveLocalProfile(merged);
              return merged;
            });
          } else if (firebaseUser.displayName) {
            setProfile((local) => ({
              ...local,
              displayName:
                local.displayName === 'PourArtisan'
                  ? firebaseUser.displayName!.slice(0, 32)
                  : local.displayName,
            }));
          }
          setSyncStatus('synced');
        } catch {
          setSyncStatus('offline');
        }
      } else {
        setSyncStatus('idle');
      }
    });
    return unsub;
  }, []);

  // Load Leaderboard & Challenges when modal opens or user/profile changes
  useEffect(() => {
    if (!socialOpen) return;
    fetchGlobalLeaderboard(profile, user?.uid ?? null).then(setLeaderboard);
    fetchMyChallenges(user?.uid ?? null).then(setMyChallenges);
  }, [socialOpen, profile.totalScore, profile.highestLevel, profile.displayName, profile.equippedCharacterSkin, user]);

  // Launch a specific level definition cleanly
  const loadBoard = useCallback((def: LevelDefinition, nextMode: PlayMode, challenge: FriendChallenge | null = null) => {
    clearAnimTimers();
    setMode(nextMode);
    setActiveChallenge(challenge);
    setLevelDef(def);
    setBottles(cloneBottles(def.bottles));
    setHistory([]);
    setSelectedIdx(null);
    setHintMove(null);
    setPourAnim(null);
    setMoves(0);
    setExtraBottlesAdded(0);
    setLevelStartMs(Date.now());
    setStuckOpen(false);
    setVictoryStats(null);
    setPhase('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const startCampaignLevel = useCallback(
    (levelNum: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_CAMPAIGN_LEVELS, levelNum));
      setProfile((prev) => ({ ...prev, currentLevel: clamped }));
      loadBoard(generateLevel(clamped), 'campaign');
    },
    [loadBoard]
  );

  const startTutorial = useCallback(() => {
    loadBoard(generateTutorialLevel(), 'tutorial');
  }, [loadBoard]);

  const startDailyChallenge = useCallback(() => {
    loadBoard(generateDailyChallengeLevel(), 'daily');
  }, [loadBoard]);

  const startFriendChallenge = useCallback(
    (challenge: FriendChallenge) => {
      const def = generateFriendChallengeLevel(challenge.seed, challenge.levelNumber);
      loadBoard(def, 'challenge', challenge);
    },
    [loadBoard]
  );

  // Handle ?autostart=1 and ?challenge=CODE on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const challengeParam = params.get('challenge');
    if (challengeParam) {
      lookupFriendChallenge(challengeParam).then((found) => {
        if (found) {
          startFriendChallenge(found);
          showToast(`Loaded ${found.creatorName}’s duel (${found.code})!`);
        }
      });
      return;
    }
    if (params.get('autostart') === '1') {
      const current = loadLocalProfile();
      if (!current.tutorialCompleted) {
        startTutorial();
      } else {
        startCampaignLevel(current.currentLevel);
      }
    }
  }, [startCampaignLevel, startFriendChallenge, startTutorial, showToast]);

  // Primary Play handler from Title Screen
  const handleTitleStart = useCallback(() => {
    if (!profile.tutorialCompleted && profile.highestLevel === 1) {
      startTutorial();
    } else {
      startCampaignLevel(profile.currentLevel);
    }
  }, [profile.tutorialCompleted, profile.highestLevel, profile.currentLevel, startTutorial, startCampaignLevel]);

  // Active Tutorial Step (when actively playing Level 0)
  const activeTutorialStep = useMemo(() => {
    if (phase !== 'playing' || mode !== 'tutorial' || !levelDef.tutorialSteps) return null;
    return levelDef.tutorialSteps[Math.min(moves, levelDef.tutorialSteps.length - 1)] ?? null;
  }, [phase, mode, levelDef, moves]);

  // Handle Victory Completion
  const handleWin = useCallback(
    (finalMoves: number) => {
      soundEngine.playVictory();
      const elapsedSec = Math.max(1, (Date.now() - levelStartMs) / 1000);
      const isDaily = mode === 'daily';
      const isTut = mode === 'tutorial';
      const scoreEarned = isTut
        ? 150
        : calculateLevelScore(levelDef.levelNumber, finalMoves, levelDef.parMoves, elapsedSec, isDaily);
      const coinsEarned = isTut
        ? 100
        : calculateLevelCoins(levelDef.levelNumber, finalMoves, levelDef.parMoves, isDaily);

      setVictoryStats({
        scoreEarned,
        coinsEarned,
        moves: finalMoves,
        parMoves: levelDef.parMoves,
        levelNumber: levelDef.levelNumber,
      });

      setProfile((prev) => {
        const nextHighest =
          mode === 'campaign'
            ? Math.min(TOTAL_CAMPAIGN_LEVELS, Math.max(prev.highestLevel, levelDef.levelNumber + 1))
            : prev.highestLevel;
        const nextCompleted =
          mode === 'campaign' && !prev.completedLevels.includes(levelDef.levelNumber)
            ? [...prev.completedLevels, levelDef.levelNumber]
            : prev.completedLevels;

        let dailyStreak = prev.dailyStreak;
        let lastDailyDate = prev.lastDailyDate;
        let dailyBestScore = prev.dailyBestScore;
        if (isDaily) {
          const todayKey = getDailyChallengeInfo().dateKey;
          if (prev.lastDailyDate !== todayKey) {
            dailyStreak += 1;
            lastDailyDate = todayKey;
          }
          dailyBestScore = Math.max(prev.dailyBestScore, scoreEarned);
        }

        return {
          ...prev,
          tutorialCompleted: prev.tutorialCompleted || isTut,
          highestLevel: nextHighest,
          totalScore: prev.totalScore + scoreEarned,
          coins: prev.coins + coinsEarned,
          completedLevels: nextCompleted,
          dailyStreak,
          lastDailyDate,
          dailyBestScore,
          updatedAtMs: Date.now(),
        };
      });

      if (mode === 'challenge' && activeChallenge) {
        submitFriendChallengeResult({
          challenge: activeChallenge,
          uid: user?.uid ?? null,
          challengerName: profile.displayName,
          score: scoreEarned,
          moves: finalMoves,
        }).then((updated) => setActiveChallenge(updated));
      }

      setPhase('gameover');
    },
    [mode, levelDef, levelStartMs, activeChallenge, user, profile.displayName]
  );

  // Tap/Click a bottle
  const handleBottleClick = useCallback(
    (idx: number) => {
      if (phase !== 'playing' || pourAnim || activeAd || stuckOpen) return;

      // Selecting source bottle
      if (selectedIdx === null) {
        if (bottles[idx].length === 0) return;
        soundEngine.playSelect();
        setSelectedIdx(idx);
        return;
      }

      // Deselecting same bottle
      if (selectedIdx === idx) {
        setSelectedIdx(null);
        return;
      }

      // Attempt pour
      if (!canPour(bottles, selectedIdx, idx, BOTTLE_CAPACITY)) {
        // If tapped another non-empty bottle, switch selection smoothly
        if (bottles[idx].length > 0) {
          soundEngine.playSelect();
          setSelectedIdx(idx);
        } else {
          soundEngine.playInvalid();
          setSelectedIdx(null);
        }
        return;
      }

      const result = executePour(bottles, selectedIdx, idx, BOTTLE_CAPACITY);
      if (!result) return;

      const prevSnapshot = cloneBottles(bottles);
      const fromIndex = selectedIdx;
      const targetUnitsBefore = bottles[idx].length;
      setSelectedIdx(null);
      setHintMove(null);

      const fromEl = bottleSlotRefs.current[fromIndex];
      const toEl = bottleSlotRefs.current[idx];
      const arenaEl = arenaRef.current;

      const fallbackFrom = { left: fromIndex * 110, top: 200, width: 90, height: 190 };
      const fallbackTo = { left: idx * 110, top: 200, width: 90, height: 190 };
      const fallbackArena = { left: 0, top: 0, width: 1000, height: 600 };

      const geom = computePourGeometry({
        fromSvgRect: fromEl ? fromEl.getBoundingClientRect() : fallbackFrom,
        toSvgRect: toEl ? toEl.getBoundingClientRect() : fallbackTo,
        arenaRect: arenaEl ? arenaEl.getBoundingClientRect() : fallbackArena,
        targetUnitsBefore,
        capacity: BOTTLE_CAPACITY,
      });

      const baseAnim: PourAnimationState = {
        from: fromIndex,
        to: idx,
        color: result.color,
        count: result.count,
        stage: 'moving',
        direction: geom.direction,
        dx: geom.dx,
        dy: geom.dy,
        angleDeg: geom.angleDeg,
        originXPercent: geom.originXPercent,
        originYPercent: geom.originYPercent,
        streamX: geom.streamX,
        streamTopY: geom.streamTopY,
        streamBottomY: geom.streamBottomY,
        targetUnitsBefore,
      };

      clearAnimTimers();
      setPourAnim(baseAnim);

      // Stage 2: Bottle mouth touches target mouth — start pouring stream & sound
      const tPour = window.setTimeout(() => {
        setPourAnim((curr) => (curr ? { ...curr, stage: 'pouring' } : null));
        soundEngine.playPour(result.count);
      }, 220);

      // Stage 3: Commit updated liquid volumes and glide bottle back to shelf
      const tReturn = window.setTimeout(() => {
        setBottles(result.nextBottles);
        const nextMoves = moves + 1;
        setMoves(nextMoves);
        setHistory((h) => [
          ...h,
          {
            bottles: prevSnapshot,
            move: { from: fromIndex, to: idx, color: result.color, count: result.count },
          },
        ]);

        if (result.completedBottle && !result.won) {
          soundEngine.playBottleComplete();
        }

        setPourAnim((curr) => (curr ? { ...curr, stage: 'returning' } : null));
      }, 540);

      // Stage 4: Complete pour & check victory / stuck state
      const tDone = window.setTimeout(() => {
        setPourAnim(null);
        const nextMoves = moves + 1;
        if (result.won) {
          handleWin(nextMoves);
        } else if (!hasAnyValidMove(result.nextBottles, BOTTLE_CAPACITY)) {
          setStuckOpen(true);
        }
      }, 760);

      animTimersRef.current = [tPour, tReturn, tDone];
    },
    [phase, pourAnim, activeAd, stuckOpen, selectedIdx, bottles, moves, handleWin, clearAnimTimers]
  );

  // Undo action
  const handleUndo = useCallback(() => {
    if (history.length === 0 || pourAnim) return;
    if (profile.powerUps.undo <= 0 && mode !== 'tutorial') {
      setActiveAd({
        reason: 'retry_fail',
        title: 'Watch Ad for +3 Undo Tokens',
        subtitle: 'Out of Undo Tokens',
        durationSec: 4,
        rewardLabel: 'Rewind last pour + 2 extra Undos',
        onComplete: () => {
          setProfile((p) => ({
            ...p,
            powerUps: { ...p.powerUps, undo: p.powerUps.undo + 2 },
          }));
          const last = history[history.length - 1];
          setBottles(last.bottles);
          setHistory((h) => h.slice(0, -1));
          setMoves((m) => Math.max(0, m - 1));
          setStuckOpen(false);
          setSelectedIdx(null);
        },
      });
      return;
    }

    const last = history[history.length - 1];
    setBottles(last.bottles);
    setHistory((h) => h.slice(0, -1));
    setMoves((m) => Math.max(0, m - 1));
    setStuckOpen(false);
    setSelectedIdx(null);
    setHintMove(null);
    soundEngine.playSelect();
    if (mode !== 'tutorial') {
      setProfile((p) => ({
        ...p,
        powerUps: { ...p.powerUps, undo: Math.max(0, p.powerUps.undo - 1) },
      }));
    }
  }, [history, pourAnim, profile.powerUps.undo, mode]);

  // Hint action (uses Hint power-up token if owned, otherwise shows an Ad as requested!)
  const handleHint = useCallback(() => {
    if (phase !== 'playing' || pourAnim) return;

    const revealHint = () => {
      const best = findHintMove(bottles, BOTTLE_CAPACITY);
      if (!best) {
        setStuckOpen(true);
        return;
      }
      setHintMove(best);
      setSelectedIdx(best.from);
      soundEngine.playReward();
      showToast(`Hint: Pour Bottle ${best.from + 1} into Bottle ${best.to + 1}`);
    };

    if (mode === 'tutorial' || profile.powerUps.hint > 0) {
      if (mode !== 'tutorial') {
        setProfile((p) => ({
          ...p,
          powerUps: { ...p.powerUps, hint: Math.max(0, p.powerUps.hint - 1) },
        }));
      }
      revealHint();
      return;
    }

    // No Hint token -> Watch short ad to unlock hint!
    setActiveAd({
      reason: 'hint',
      title: 'Sponsored Hint',
      subtitle: 'Watch a short ad to reveal the optimal winning pour',
      durationSec: 4,
      rewardLabel: 'Reveal Best Move',
      onComplete: revealHint,
    });
  }, [phase, pourAnim, bottles, mode, profile.powerUps.hint, showToast]);

  // Add +1 Extra Empty Bottle
  const handleAddExtraBottle = useCallback(() => {
    if (extraBottlesAdded >= 2) {
      showToast('Maximum reserve bottles already added on this board.');
      return;
    }

    const addTube = () => {
      setBottles((prev) => [...prev, []]);
      setExtraBottlesAdded((n) => n + 1);
      setStuckOpen(false);
      soundEngine.playReward();
      showToast('Added +1 empty reserve bottle!');
    };

    if (profile.powerUps.extraBottle > 0) {
      setProfile((p) => ({
        ...p,
        powerUps: { ...p.powerUps, extraBottle: Math.max(0, p.powerUps.extraBottle - 1) },
      }));
      addTube();
      return;
    }

    setActiveAd({
      reason: 'extra_bottle',
      title: 'Rewarded Video · Reserve Bottle',
      subtitle: 'Watch a short video to add an empty bottle',
      durationSec: 5,
      rewardLabel: '+1 Reserve Empty Bottle',
      onComplete: addTube,
    });
  }, [extraBottlesAdded, profile.powerUps.extraBottle, showToast]);

  // Shuffle uncompleted layers power-up
  const handleShuffle = useCallback(() => {
    if (phase !== 'playing' || pourAnim || mode === 'tutorial') return;
    if (profile.powerUps.shuffle <= 0) {
      showToast('No Shuffle potions left — grab more in the Atelier Store!');
      setShopTab('powerups');
      setShopOpen(true);
      return;
    }
    setProfile((p) => ({
      ...p,
      powerUps: { ...p.powerUps, shuffle: Math.max(0, p.powerUps.shuffle - 1) },
    }));
    setBottles((prev) => shuffleUncompletedBottles(prev, BOTTLE_CAPACITY));
    setSelectedIdx(null);
    setHintMove(null);
    setStuckOpen(false);
    soundEngine.playReward();
    showToast('Unsolved bottle layers gently shuffled!');
  }, [phase, pourAnim, mode, profile.powerUps.shuffle, showToast]);

  // Restart / Retry Level (triggers ad on failed attempt / retry after making moves if !adsRemoved)
  const handleRestartLevel = useCallback(
    (fromFail = false) => {
      const doReset = () => {
        loadBoard(levelDef, mode, activeChallenge);
      };

      if (mode !== 'tutorial' && !profile.adsRemoved && (fromFail || moves >= 3)) {
        setStuckOpen(false);
        setActiveAd({
          reason: 'retry_fail',
          title: 'Retry Attempt Sponsor Break',
          subtitle: 'Quick ad before resetting your bottles',
          durationSec: 4,
          rewardLabel: 'Fresh Retry Ready',
          onComplete: doReset,
        });
        return;
      }

      doReset();
    },
    [levelDef, mode, activeChallenge, profile.adsRemoved, moves, loadBoard]
  );

  // Advance to Next Level from Victory (triggers Interstitial Ad after Level 5!)
  const handleVictoryNext = useCallback(() => {
    if (mode === 'tutorial') {
      startCampaignLevel(1);
      return;
    }
    if (mode === 'daily' || mode === 'challenge') {
      startCampaignLevel(profile.currentLevel);
      return;
    }

    const nextLevelNum = Math.min(TOTAL_CAMPAIGN_LEVELS, levelDef.levelNumber + 1);
    if (shouldShowInterstitialAd(levelDef.levelNumber, profile.adsRemoved)) {
      setActiveAd({
        reason: 'next_level',
        title: `Up Next: Level ${nextLevelNum}`,
        subtitle: 'Sponsor break before advancing to the next craft',
        durationSec: 5,
        rewardLabel: `Unlock Level ${nextLevelNum}`,
        onComplete: () => startCampaignLevel(nextLevelNum),
      });
    } else {
      startCampaignLevel(nextLevelNum);
    }
  }, [mode, levelDef.levelNumber, profile.adsRemoved, profile.currentLevel, startCampaignLevel]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (activeAd) return;

      if (phase === 'title' && !shopOpen && !socialOpen && !levelsOpen && !settingsOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTitleStart();
        }
        return;
      }

      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (shopOpen) {
          setShopOpen(false);
        } else if (socialOpen) {
          setSocialOpen(false);
        } else if (levelsOpen) {
          setLevelsOpen(false);
        } else if (phase === 'playing') {
          setSettingsOpen(true);
          setPhase('paused');
        } else if (phase === 'paused') {
          setSettingsOpen(false);
          setPhase('playing');
        }
        return;
      }

      if (phase !== 'playing' || shopOpen || socialOpen || levelsOpen || settingsOpen) return;

      if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < bottles.length) handleBottleClick(idx);
      } else if (e.key === '0' && bottles.length >= 10) {
        handleBottleClick(9);
      } else if (e.key.toLowerCase() === 'z') {
        handleUndo();
      } else if (e.key.toLowerCase() === 'h') {
        handleHint();
      } else if (e.key.toLowerCase() === 'r') {
        handleRestartLevel(false);
      } else if (e.key.toLowerCase() === 'm') {
        setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    activeAd,
    shopOpen,
    socialOpen,
    levelsOpen,
    settingsOpen,
    bottles.length,
    handleTitleStart,
    handleBottleClick,
    handleUndo,
    handleHint,
    handleRestartLevel,
  ]);

  // Shop Actions
  const handleBuyBottleSkin = (id: BottleSkinId) => {
    const item = BOTTLE_SKINS.find((b) => b.id === id);
    if (!item || profile.coins < item.coinPrice || profile.unlockedBottleSkins.includes(id)) return;
    soundEngine.playReward();
    setProfile((p) => ({
      ...p,
      coins: p.coins - item.coinPrice,
      unlockedBottleSkins: [...p.unlockedBottleSkins, id],
      equippedBottleSkin: id,
    }));
    showToast(`Unlocked & equipped ${item.name}!`);
  };

  const handleWatchAdForBottleSkin = (id: BottleSkinId) => {
    const item = BOTTLE_SKINS.find((b) => b.id === id);
    if (!item) return;
    const key = `bottle:${id}`;
    const watched = (profile.adUnlockProgress[key] ?? 0) + 1;
    const completes = watched >= item.rewardAdsRequired;

    setActiveAd({
      reason: 'reward_bottle_skin',
      title: `Unlock ${item.name}`,
      subtitle: 'Rewarded Video for Premium Bottle Skin',
      durationSec: 5,
      rewardLabel: completes
        ? `Unlocks ${item.name} permanently!`
        : `Progress: ${watched}/${item.rewardAdsRequired} videos watched`,
      onComplete: () => {
        soundEngine.playReward();
        setProfile((p) => {
          const nextUnlocked = completes
            ? Array.from(new Set([...p.unlockedBottleSkins, id]))
            : p.unlockedBottleSkins;
          return {
            ...p,
            adUnlockProgress: { ...p.adUnlockProgress, [key]: watched },
            unlockedBottleSkins: nextUnlocked,
            equippedBottleSkin: completes ? id : p.equippedBottleSkin,
          };
        });
        showToast(
          completes
            ? `${item.name} unlocked and equipped!`
            : `Reward progress: ${watched}/${item.rewardAdsRequired} videos for ${item.name}`
        );
      },
    });
  };

  const handleBuyCharacterSkin = (id: CharacterSkinId) => {
    const item = CHARACTER_SKINS.find((c) => c.id === id);
    if (!item || profile.coins < item.coinPrice || profile.unlockedCharacterSkins.includes(id)) return;
    soundEngine.playReward();
    setProfile((p) => ({
      ...p,
      coins: p.coins - item.coinPrice,
      unlockedCharacterSkins: [...p.unlockedCharacterSkins, id],
      equippedCharacterSkin: id,
    }));
    showToast(`Unlocked & equipped ${item.name}!`);
  };

  const handleWatchAdForCharacterSkin = (id: CharacterSkinId) => {
    const item = CHARACTER_SKINS.find((c) => c.id === id);
    if (!item) return;
    const key = `char:${id}`;
    const watched = (profile.adUnlockProgress[key] ?? 0) + 1;
    const completes = watched >= item.rewardAdsRequired;

    setActiveAd({
      reason: 'reward_character_skin',
      title: `Unlock ${item.name} (${item.title})`,
      subtitle: 'Rewarded Video for Exclusive Character Skin',
      durationSec: 5,
      rewardLabel: completes
        ? `Unlocks ${item.name} permanently!`
        : `Progress: ${watched}/${item.rewardAdsRequired} videos watched`,
      onComplete: () => {
        soundEngine.playReward();
        setProfile((p) => {
          const nextUnlocked = completes
            ? Array.from(new Set([...p.unlockedCharacterSkins, id]))
            : p.unlockedCharacterSkins;
          return {
            ...p,
            adUnlockProgress: { ...p.adUnlockProgress, [key]: watched },
            unlockedCharacterSkins: nextUnlocked,
            equippedCharacterSkin: completes ? id : p.equippedCharacterSkin,
          };
        });
        showToast(
          completes
            ? `${item.name} joined your workshop!`
            : `Reward progress: ${watched}/${item.rewardAdsRequired} videos for ${item.name}`
        );
      },
    });
  };

  const handleBuyTheme = (id: ThemeId) => {
    const item = ARENA_THEMES.find((t) => t.id === id);
    if (!item || profile.coins < item.coinPrice || profile.unlockedThemes.includes(id)) return;
    soundEngine.playReward();
    setProfile((p) => ({
      ...p,
      coins: p.coins - item.coinPrice,
      unlockedThemes: [...p.unlockedThemes, id],
      equippedTheme: id,
    }));
    showToast(`Applied ${item.name} theme!`);
  };

  const handleBuyPalette = (id: PaletteId) => {
    const item = LIQUID_PALETTES.find((l) => l.id === id);
    if (!item || profile.coins < item.coinPrice || profile.unlockedPalettes.includes(id)) return;
    soundEngine.playReward();
    setProfile((p) => ({
      ...p,
      coins: p.coins - item.coinPrice,
      unlockedPalettes: [...p.unlockedPalettes, id],
      equippedPalette: id,
    }));
    showToast(`Switched liquids to ${item.name}!`);
  };

  const handleBuyPowerUp = (id: PowerUpType) => {
    const item = POWER_UPS.find((pu) => pu.id === id);
    if (!item || profile.coins < item.coinPrice) return;
    soundEngine.playReward();
    setProfile((p) => ({
      ...p,
      coins: p.coins - item.coinPrice,
      powerUps: { ...p.powerUps, [id]: (p.powerUps[id] ?? 0) + item.packSize },
    }));
    showToast(`Added +${item.packSize} ${item.name}!`);
  };

  const handleBuyRemoveAds = () => {
    if (profile.coins < REMOVE_ADS_COST || profile.adsRemoved) return;
    soundEngine.playReward();
    setProfile((p) => ({ ...p, coins: p.coins - REMOVE_ADS_COST, adsRemoved: true }));
    showToast('Interstitial Ad-Free Pass activated!');
  };

  const handleWatchAdForCoins = () => {
    setActiveAd({
      reason: 'reward_coins',
      title: 'Workshop Coin Bonus',
      subtitle: 'Watch a short rewarded video for coins',
      durationSec: 5,
      rewardLabel: '+120 Workshop Coins',
      onComplete: () => {
        soundEngine.playReward();
        setProfile((p) => ({ ...p, coins: p.coins + 120 }));
        showToast('Earned +120 Workshop Coins!');
      },
    });
  };

  const handleFulfillPlayPack = (pack: PlayStorePackItem, mode: 'google_play' | 'sandbox') => {
    soundEngine.playReward();
    setProfile((p) => applyStorePackToProfile(p, pack));
    const via = mode === 'google_play' ? 'Google Play' : 'Play Billing Test';
    showToast(`${pack.name} unlocked via ${via}!`);
  };

  const handleRestorePlaySkus = (skus: string[], isLivePlayBilling: boolean) => {
    if (!isLivePlayBilling) {
      showToast('Restore Purchases checks your Google Play account on Android.');
      return;
    }
    const hasAdFree = skus.includes('pourcraft_ad_free_pass');
    if (hasAdFree && !profile.adsRemoved) {
      const passPack = PLAY_STORE_PACKS.find((p) => p.sku === 'pourcraft_ad_free_pass');
      if (passPack) {
        setProfile((p) => ({ ...p, adsRemoved: true }));
        showToast('Google Play Ad-Free Pass restored!');
        return;
      }
    }
    showToast('All Google Play purchases are already up to date.');
  };

  // Cloud Sign-In & Manual Sync
  const handleSignInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in! Cloud save synced.');
    } catch {
      showToast('Sign-in popup closed or blocked — local offline play stays active.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Signed out. Local save remains on this device.');
    } catch {
      // ignore
    }
  };

  const handleSyncNow = async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      await syncProfileToCloud(user.uid, profile);
      setSyncStatus('synced');
      showToast('Cloud save & global leaderboard updated!');
    } catch {
      setSyncStatus('error');
      showToast('Could not reach cloud right now — saved locally.');
    }
  };

  // Friend Challenges
  const handleCreateChallenge = async (targetLevel: number) => {
    const def = generateLevel(targetLevel);
    const score = victoryStats?.levelNumber === targetLevel ? victoryStats.scoreEarned : 450 + targetLevel * 20;
    const targetMoves = victoryStats?.levelNumber === targetLevel ? victoryStats.moves : def.parMoves;
    const ch = await createFriendChallenge({
      uid: user?.uid ?? null,
      displayName: profile.displayName,
      characterSkin: profile.equippedCharacterSkin,
      levelNumber: targetLevel,
      seed: def.seed,
      targetScore: score,
      targetMoves,
    });
    setMyChallenges((prev) => [ch, ...prev.filter((x) => x.code !== ch.code)]);
    return ch;
  };

  const handleAcceptChallengeCode = async (code: string) => {
    const found = await lookupFriendChallenge(code);
    if (!found) return false;
    setSocialOpen(false);
    startFriendChallenge(found);
    showToast(`Accepted duel ${found.code} vs ${found.creatorName}!`);
    return true;
  };

  const activeTheme = getThemeById(profile.equippedTheme);
  const activePalette = profile.colorBlindSymbols
    ? COLOR_BLIND_PALETTE
    : getPaletteById(profile.equippedPalette);
  const activeCharacter = getCharacterById(profile.equippedCharacterSkin);

  // Split bottles neatly into 1 or 2 balanced shelves so >=85% playfield breathes cleanly
  const topRowCount = bottles.length <= 6 ? bottles.length : Math.ceil(bottles.length / 2);
  const bottleRows = useMemo(() => {
    if (bottles.length <= 6) return [bottles.map((b, i) => ({ b, i }))];
    return [
      bottles.slice(0, topRowCount).map((b, i) => ({ b, i })),
      bottles.slice(topRowCount).map((b, i) => ({ b, i: i + topRowCount })),
    ];
  }, [bottles, topRowCount]);

  return (
    <div className="min-h-[100dvh] w-full">
      {phase === 'title' ? (
        <TitleScreen
          profile={profile}
          userEmail={user?.email ?? null}
          onStartPlay={handleTitleStart}
          onStartTutorial={startTutorial}
          onOpenLevels={() => setLevelsOpen(true)}
          onOpenShop={() => {
            setShopTab('bottles');
            setShopOpen(true);
          }}
          onOpenDaily={() => {
            setSocialTab('daily');
            setSocialOpen(true);
          }}
          onOpenLeaderboard={() => {
            setSocialTab('leaderboard');
            setSocialOpen(true);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleDarkMode={() => setProfile((p) => ({ ...p, darkMode: !p.darkMode }))}
          onToggleSound={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        />
      ) : (
        <div
          className={`relative h-[100dvh] w-full overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
            profile.darkMode ? activeTheme.darkBg : activeTheme.lightBg
          }`}
        >
          {/* Unified Top Game HUD Strip */}
          <header className="relative z-20 flex items-center justify-between gap-2 px-3 sm:px-6 py-2.5 border-b border-stone-900/10 dark:border-white/10">
            {/* Left: Character Companion + Level / Chapter Readout */}
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setShopTab('characters');
                  setShopOpen(true);
                }}
                aria-label={`Change character skin (Currently ${activeCharacter.name})`}
                className="shrink-0"
              >
                <CharacterAvatar skinId={profile.equippedCharacterSkin} size="sm" />
              </button>
              <div className="min-w-0 leading-tight">
                <div className="flex items-baseline gap-2">
                  <h1 className="font-display text-base sm:text-xl font-bold text-stone-900 dark:text-white truncate leading-tight">
                    {levelDef.title}
                  </h1>
                  <span className="hidden md:inline text-xs text-stone-500 dark:text-slate-400 truncate">
                    {levelDef.chapter}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono-nums text-stone-600 dark:text-slate-300 whitespace-nowrap">
                  <span data-testid="moves-counter" className="whitespace-nowrap">
                    Moves {moves}/{levelDef.parMoves}
                  </span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShopTab('coins');
                      setShopOpen(true);
                    }}
                    aria-label="Buy Coins and Token Packs"
                    className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold whitespace-nowrap hover:underline cursor-pointer"
                  >
                    <Coins className="w-3.5 h-3.5 shrink-0" />
                    {profile.coins.toLocaleString()}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Compact HUD Utility Controls (uniform h-9 height, crisp w-9 squares on mobile) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLevelsOpen(true)}
                aria-label="Open Levels Map"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors"
              >
                <Grid3X3 className="w-4 h-4 shrink-0" />
                Levels
              </button>
              <button
                type="button"
                onClick={() => {
                  setShopTab('bottles');
                  setShopOpen(true);
                }}
                aria-label="Open Shop"
                className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors"
              >
                <ShoppingBag className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">Shop</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSocialTab('leaderboard');
                  setSocialOpen(true);
                }}
                aria-label="Open Global Leaderboard and Daily Challenge"
                className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors"
              >
                <Trophy className="w-4 h-4 shrink-0 text-amber-500" />
                <span className="hidden sm:inline">Arena</span>
              </button>
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, darkMode: !p.darkMode }))}
                aria-label={profile.darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                tabIndex={-1}
                onMouseUp={(e) => e.currentTarget.blur()}
                className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 inline-flex items-center justify-center text-stone-800 dark:text-amber-300 hover:border-amber-500 transition-colors"
              >
                {profile.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
                aria-label={profile.soundEnabled ? 'Mute sound' : 'Unmute sound'}
                tabIndex={-1}
                onMouseUp={(e) => e.currentTarget.blur()}
                className="hidden sm:inline-flex w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 items-center justify-center text-stone-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
              >
                {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(true);
                  setPhase('paused');
                }}
                aria-label="Pause and Settings"
                tabIndex={-1}
                onMouseUp={(e) => e.currentTarget.blur()}
                className="w-9 h-9 rounded-xl bg-white/80 dark:bg-slate-800/85 border border-stone-300/80 dark:border-slate-700 inline-flex items-center justify-center text-stone-800 dark:text-slate-200 hover:border-amber-500 transition-colors"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Tutorial Banner or Friend Duel Target Banner */}
          {mode === 'tutorial' && activeTutorialStep && (
            <div className="relative z-10 mx-auto mt-2 px-4 max-w-xl w-full">
              <div className="rounded-xl bg-amber-600 text-white px-4 py-2.5 shadow-md text-center text-xs sm:text-sm font-semibold">
                Tutorial Step {Math.min(moves + 1, 3)} of 3 · {activeTutorialStep.prompt}
              </div>
            </div>
          )}

          {mode === 'challenge' && activeChallenge && (
            <div className="relative z-10 mx-auto mt-2 px-4 max-w-xl w-full">
              <div className="rounded-xl bg-stone-900 dark:bg-slate-800 text-stone-100 px-4 py-2 shadow-sm text-center text-xs font-medium">
                Duel vs <strong>{activeChallenge.creatorName}</strong> · Target:{' '}
                <span className="font-mono-nums font-bold text-amber-400">
                  {activeChallenge.targetScore.toLocaleString()} pts
                </span>{' '}
                in {activeChallenge.targetMoves} moves
              </div>
            </div>
          )}

          {/* Center Playfield Arena (Unobstructed Interactive Bottle Shelves) */}
          <main
            ref={arenaRef}
            data-testid="bottle-arena"
            className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 sm:gap-8 px-3 sm:px-6 py-4 overflow-y-auto"
          >
            {/* Precision Liquid Pour Stream Overlay flowing from touching bottle mouth into receiving vessel */}
            {pourAnim && pourAnim.stage === 'pouring' && (() => {
              const streamSpec = activePalette.colors[pourAnim.color % activePalette.colors.length];
              return (
                <svg
                  aria-hidden="true"
                  data-testid="pour-stream"
                  className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
                >
                  {/* Main liquid jet from touching mouth lip into target bottle */}
                  <line
                    x1={pourAnim.streamX}
                    y1={pourAnim.streamTopY - 2}
                    x2={pourAnim.streamX}
                    y2={pourAnim.streamBottomY}
                    stroke={streamSpec.fill}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {/* Inner bright specular core */}
                  <line
                    x1={pourAnim.streamX - 1.2}
                    y1={pourAnim.streamTopY}
                    x2={pourAnim.streamX - 1.2}
                    y2={pourAnim.streamBottomY - 4}
                    stroke={streamSpec.highlight}
                    strokeOpacity="0.65"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  {/* Surface splash ring & droplets */}
                  <ellipse
                    cx={pourAnim.streamX}
                    cy={pourAnim.streamBottomY}
                    rx="11"
                    ry="3.5"
                    fill={streamSpec.highlight}
                    fillOpacity="0.7"
                  />
                  <circle
                    cx={pourAnim.streamX - 8}
                    cy={pourAnim.streamBottomY - 8}
                    r="2.2"
                    fill={streamSpec.fill}
                  />
                  <circle
                    cx={pourAnim.streamX + 9}
                    cy={pourAnim.streamBottomY - 6}
                    r="1.9"
                    fill={streamSpec.highlight}
                  />
                </svg>
              );
            })()}

            {bottleRows.map((row, rowIndex) => (
              <div key={rowIndex} className="flex flex-col items-center w-full max-w-4xl">
                <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-7 px-2">
                  {row.map(({ b, i }) => {
                    const isTutSource =
                      mode === 'tutorial' &&
                      activeTutorialStep?.from === i &&
                      selectedIdx === null;
                    const isTutTarget =
                      mode === 'tutorial' &&
                      activeTutorialStep?.to === i &&
                      selectedIdx === activeTutorialStep.from;

                    const isHintSrc = isTutSource || hintMove?.from === i;
                    const isHintDst = isTutTarget || hintMove?.to === i;

                    return (
                      <BottleView
                        key={i}
                        index={i}
                        bottle={b}
                        palette={activePalette.colors}
                        skin={profile.equippedBottleSkin}
                        selected={selectedIdx === i}
                        isHintSource={isHintSrc}
                        isHintTarget={isHintDst}
                        pourAnim={pourAnim}
                        showSymbols={profile.colorBlindSymbols}
                        svgSlotRef={(el) => {
                          bottleSlotRefs.current[i] = el;
                        }}
                        onClick={() => handleBottleClick(i)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </main>

          {/* Unified Bottom Power-Up & Control Dock */}
          <footer className="relative z-20 px-3 sm:px-6 pb-3 pt-2 border-t border-stone-900/10 dark:border-white/10">
            <div className="mx-auto max-w-2xl flex items-center justify-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleUndo}
                disabled={history.length === 0}
                aria-label="Undo last pour"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <Undo2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Undo</span>
                {mode !== 'tutorial' && (
                  <span className="font-mono-nums text-[11px] text-stone-500 dark:text-slate-400">
                    ({profile.powerUps.undo})
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleHint}
                aria-label="Get smart hint"
                data-testid="hint-btn"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Hint</span>
                <span className="font-mono-nums text-[11px] text-stone-500 dark:text-slate-400">
                  {profile.powerUps.hint > 0 ? `(${profile.powerUps.hint})` : '(Ad)'}
                </span>
              </button>

              {mode !== 'tutorial' && (
                <>
                  <button
                    type="button"
                    onClick={handleAddExtraBottle}
                    disabled={extraBottlesAdded >= 2}
                    aria-label="Add reserve empty bottle"
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 disabled:opacity-45 transition-colors whitespace-nowrap"
                  >
                    <PlusCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="hidden sm:inline">+Bottle</span>
                    <span className="sm:hidden">+1</span>
                    <span className="font-mono-nums text-[11px] text-stone-500 dark:text-slate-400">
                      {profile.powerUps.extraBottle > 0 ? `(${profile.powerUps.extraBottle})` : '(Ad)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShuffle}
                    aria-label="Shuffle unsolved bottles"
                    className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors whitespace-nowrap"
                  >
                    <Shuffle className="w-4 h-4 text-indigo-500" />
                    <span>Shuffle</span>
                    <span className="font-mono-nums text-[11px] text-stone-500 dark:text-slate-400">
                      ({profile.powerUps.shuffle})
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleRestartLevel(false)}
                aria-label="Restart level"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-stone-300/80 dark:border-slate-700 text-xs font-semibold text-stone-800 dark:text-slate-100 hover:border-amber-500 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-stone-600 dark:text-slate-300" />
                <span className="hidden sm:inline">Retry</span>
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* Push Notification In-App Reminder Banner */}
      {notifications.lastBanner && (
        <div
          role="status"
          className="fixed top-4 right-4 z-50 max-w-sm rounded-xl bg-stone-900 dark:bg-amber-600 text-white px-4 py-3 shadow-xl flex items-start gap-3"
        >
          <Bell className="w-4 h-4 mt-0.5 shrink-0 text-amber-400 dark:text-white" />
          <p className="text-xs font-medium leading-relaxed flex-1">{notifications.lastBanner}</p>
          <button
            type="button"
            onClick={notifications.dismissBanner}
            aria-label="Dismiss notification"
            className="text-stone-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Subtle Action Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-stone-900 dark:bg-slate-100 text-white dark:text-stone-900 px-4 py-2 text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}

      <OfflineIndicator />

      {/* Modals */}
      <ShopModal
        open={shopOpen}
        initialTab={shopTab}
        profile={profile}
        onClose={() => setShopOpen(false)}
        onBuyBottleSkin={handleBuyBottleSkin}
        onEquipBottleSkin={(id) => {
          setProfile((p) => ({ ...p, equippedBottleSkin: id }));
          showToast('Bottle vessel equipped!');
        }}
        onWatchAdForBottleSkin={handleWatchAdForBottleSkin}
        onBuyCharacterSkin={handleBuyCharacterSkin}
        onEquipCharacterSkin={(id) => {
          setProfile((p) => ({ ...p, equippedCharacterSkin: id }));
          showToast('Character equipped!');
        }}
        onWatchAdForCharacterSkin={handleWatchAdForCharacterSkin}
        onBuyTheme={handleBuyTheme}
        onEquipTheme={(id) => {
          setProfile((p) => ({ ...p, equippedTheme: id }));
          showToast('Theme applied!');
        }}
        onBuyPalette={handleBuyPalette}
        onEquipPalette={(id) => {
          setProfile((p) => ({ ...p, equippedPalette: id }));
          showToast('Liquid palette applied!');
        }}
        onBuyPowerUp={handleBuyPowerUp}
        onBuyRemoveAds={handleBuyRemoveAds}
        onWatchAdForCoins={handleWatchAdForCoins}
        onFulfillPlayPack={handleFulfillPlayPack}
        onRestorePlaySkus={handleRestorePlaySkus}
      />

      <LeaderboardSocialModal
        open={socialOpen}
        initialTab={socialTab}
        profile={profile}
        leaderboard={leaderboard}
        myChallenges={myChallenges}
        isSignedIn={Boolean(user)}
        notificationsPermission={notifications.permission}
        onClose={() => setSocialOpen(false)}
        onPlayDaily={startDailyChallenge}
        onEnableNotifications={() => {
          notifications.enableNotifications();
        }}
        onDisableNotifications={notifications.disableNotifications}
        onTestNotification={notifications.sendTestReminder}
        onCreateChallenge={handleCreateChallenge}
        onAcceptChallengeCode={handleAcceptChallengeCode}
        onPlayChallenge={startFriendChallenge}
      />

      <LevelSelectModal
        open={levelsOpen}
        highestLevel={profile.highestLevel}
        currentLevel={profile.currentLevel}
        completedLevels={profile.completedLevels}
        onClose={() => setLevelsOpen(false)}
        onSelectLevel={startCampaignLevel}
        onStartTutorial={startTutorial}
      />

      <VictoryModal
        open={phase === 'gameover' && Boolean(victoryStats)}
        mode={mode}
        levelNumber={victoryStats?.levelNumber ?? levelDef.levelNumber}
        moves={victoryStats?.moves ?? moves}
        parMoves={victoryStats?.parMoves ?? levelDef.parMoves}
        scoreEarned={victoryStats?.scoreEarned ?? 0}
        coinsEarned={victoryStats?.coinsEarned ?? 0}
        nextTriggersAd={
          mode === 'campaign' && shouldShowInterstitialAd(levelDef.levelNumber, profile.adsRemoved)
        }
        activeChallenge={activeChallenge}
        profile={profile}
        onNext={handleVictoryNext}
        onChallengeFriend={() => {
          setSocialTab('friends');
          setSocialOpen(true);
        }}
        onOpenShop={() => {
          setShopTab('bottles');
          setShopOpen(true);
        }}
        onTitle={() => {
          setVictoryStats(null);
          setPhase('title');
        }}
      />

      <StuckModal
        open={stuckOpen}
        canUndo={history.length > 0}
        extraBottleTokens={profile.powerUps.extraBottle}
        onClose={() => setStuckOpen(false)}
        onUndo={handleUndo}
        onAddExtraBottle={handleAddExtraBottle}
        onRetryWithAd={() => handleRestartLevel(true)}
      />

      <PauseSettingsModal
        open={settingsOpen}
        isPlaying={phase === 'playing' || phase === 'paused'}
        profile={profile}
        userEmail={user?.email ?? null}
        syncStatus={syncStatus}
        onClose={() => {
          setSettingsOpen(false);
          if (phase === 'paused') setPhase('playing');
        }}
        onRestart={() => handleRestartLevel(false)}
        onReturnTitle={() => {
          setSettingsOpen(false);
          setPhase('title');
        }}
        onReplayTutorial={startTutorial}
        onToggleDarkMode={() => setProfile((p) => ({ ...p, darkMode: !p.darkMode }))}
        onToggleSound={() => setProfile((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onToggleColorBlind={() =>
          setProfile((p) => ({ ...p, colorBlindSymbols: !p.colorBlindSymbols }))
        }
        onToggleNotifications={() => {
          if (profile.notificationsEnabled) notifications.disableNotifications();
          else notifications.enableNotifications();
        }}
        onTestNotification={notifications.sendTestReminder}
        onUpdateDisplayName={(name) => {
          const clean = name.trim().slice(0, 32);
          if (clean) {
            setProfile((p) => ({ ...p, displayName: clean }));
            showToast('Leaderboard name updated!');
          }
        }}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onSyncNow={handleSyncNow}
      />

      <AdOverlayModal
        ad={activeAd}
        onFinish={() => {
          const cb = activeAd?.onComplete;
          setActiveAd(null);
          cb?.();
        }}
        onDismiss={() => {
          const cancelCb = activeAd?.onCancel;
          setActiveAd(null);
          cancelCb?.();
        }}
        onOpenRemoveAds={() => {
          setShopTab('powerups');
          setShopOpen(true);
        }}
      />
    </div>
  );
}
