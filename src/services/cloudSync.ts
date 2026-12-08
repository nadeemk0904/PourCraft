import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { DEFAULT_PROFILE, SEEDED_LEADERBOARD } from '../game/catalog';
import { hashStringToSeed } from '../game/engine';
import type {
  BottleSkinId,
  CharacterSkinId,
  FriendChallenge,
  LeaderboardEntry,
  PaletteId,
  PlayerProfile,
  ThemeId,
} from '../game/types';

const LOCAL_STORAGE_KEY = 'pourcraft_profile_v1';
const LOCAL_CHALLENGES_KEY = 'pourcraft_challenges_v1';

export function loadLocalProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE, updatedAtMs: Date.now() };
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
      powerUps: {
        ...DEFAULT_PROFILE.powerUps,
        ...(parsed.powerUps ?? {}),
      },
      adUnlockProgress: {
        ...(parsed.adUnlockProgress ?? {}),
      },
      unlockedBottleSkins: Array.from(
        new Set(['classic', ...(parsed.unlockedBottleSkins ?? [])])
      ) as BottleSkinId[],
      unlockedCharacterSkins: Array.from(
        new Set(['apprentice', ...(parsed.unlockedCharacterSkins ?? [])])
      ) as CharacterSkinId[],
      unlockedThemes: Array.from(
        new Set(['conservatory', ...(parsed.unlockedThemes ?? [])])
      ) as ThemeId[],
      unlockedPalettes: Array.from(
        new Set(['classic', ...(parsed.unlockedPalettes ?? [])])
      ) as PaletteId[],
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
    };
  } catch {
    return { ...DEFAULT_PROFILE, updatedAtMs: Date.now() };
  }
}

export function saveLocalProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocalChallenges(): FriendChallenge[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHALLENGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalChallenge(challenge: FriendChallenge): void {
  try {
    const existing = loadLocalChallenges().filter((c) => c.code !== challenge.code);
    localStorage.setItem(LOCAL_CHALLENGES_KEY, JSON.stringify([challenge, ...existing].slice(0, 20)));
  } catch {
    // Ignore
  }
}

function sanitizeDisplayName(name: string): string {
  const cleaned = name.trim().slice(0, 32);
  return cleaned.length > 0 ? cleaned : 'PourArtisan';
}

function clampInt(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(Number.isFinite(val) ? val : min)));
}

export function mergeProfiles(local: PlayerProfile, remote: Partial<PlayerProfile>): PlayerProfile {
  return {
    ...local,
    ...remote,
    displayName: sanitizeDisplayName(remote.displayName || local.displayName),
    highestLevel: Math.max(local.highestLevel, remote.highestLevel ?? 1),
    currentLevel: Math.max(local.currentLevel, remote.currentLevel ?? 1),
    tutorialCompleted: local.tutorialCompleted || Boolean(remote.tutorialCompleted),
    totalScore: Math.max(local.totalScore, remote.totalScore ?? 0),
    coins: Math.max(local.coins, remote.coins ?? 0),
    dailyStreak: Math.max(local.dailyStreak, remote.dailyStreak ?? 0),
    dailyBestScore: Math.max(local.dailyBestScore, remote.dailyBestScore ?? 0),
    unlockedBottleSkins: Array.from(
      new Set([...local.unlockedBottleSkins, ...(remote.unlockedBottleSkins ?? [])])
    ).slice(0, 12) as BottleSkinId[],
    unlockedCharacterSkins: Array.from(
      new Set([...local.unlockedCharacterSkins, ...(remote.unlockedCharacterSkins ?? [])])
    ).slice(0, 12) as CharacterSkinId[],
    unlockedThemes: Array.from(
      new Set([...local.unlockedThemes, ...(remote.unlockedThemes ?? [])])
    ).slice(0, 12) as ThemeId[],
    unlockedPalettes: Array.from(
      new Set([...local.unlockedPalettes, ...(remote.unlockedPalettes ?? [])])
    ).slice(0, 12) as PaletteId[],
    powerUps: {
      hint: Math.max(local.powerUps.hint, remote.powerUps?.hint ?? 0),
      undo: Math.max(local.powerUps.undo, remote.powerUps?.undo ?? 0),
      extraBottle: Math.max(local.powerUps.extraBottle, remote.powerUps?.extraBottle ?? 0),
      shuffle: Math.max(local.powerUps.shuffle, remote.powerUps?.shuffle ?? 0),
    },
    adsRemoved: local.adsRemoved || Boolean(remote.adsRemoved),
    updatedAtMs: Date.now(),
  };
}

export async function loadProfileFromCloud(uid: string): Promise<Partial<PlayerProfile> | null> {
  const path = `saves/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'saves', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      displayName: typeof data.displayName === 'string' ? data.displayName : undefined,
      highestLevel: typeof data.highestLevel === 'number' ? data.highestLevel : undefined,
      currentLevel: typeof data.currentLevel === 'number' ? data.currentLevel : undefined,
      tutorialCompleted: typeof data.tutorialCompleted === 'boolean' ? data.tutorialCompleted : undefined,
      totalScore: typeof data.totalScore === 'number' ? data.totalScore : undefined,
      coins: typeof data.coins === 'number' ? data.coins : undefined,
      dailyStreak: typeof data.dailyStreak === 'number' ? data.dailyStreak : undefined,
      lastDailyDate: typeof data.lastDailyDate === 'string' && data.lastDailyDate ? data.lastDailyDate : null,
      dailyBestScore: typeof data.dailyBestScore === 'number' ? data.dailyBestScore : undefined,
      equippedBottleSkin: data.equippedBottleSkin as BottleSkinId,
      equippedCharacterSkin: data.equippedCharacterSkin as CharacterSkinId,
      equippedTheme: data.equippedTheme as ThemeId,
      equippedPalette: data.equippedPalette as PaletteId,
      unlockedBottleSkins: Array.isArray(data.unlockedBottleSkins) ? data.unlockedBottleSkins : undefined,
      unlockedCharacterSkins: Array.isArray(data.unlockedCharacterSkins) ? data.unlockedCharacterSkins : undefined,
      unlockedThemes: Array.isArray(data.unlockedThemes) ? data.unlockedThemes : undefined,
      unlockedPalettes: Array.isArray(data.unlockedPalettes) ? data.unlockedPalettes : undefined,
      powerUps: data.powerUps,
      darkMode: typeof data.darkMode === 'boolean' ? data.darkMode : undefined,
      soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : undefined,
      colorBlindSymbols: typeof data.colorBlindSymbols === 'boolean' ? data.colorBlindSymbols : undefined,
      notificationsEnabled: typeof data.notificationsEnabled === 'boolean' ? data.notificationsEnabled : undefined,
      adsRemoved: typeof data.adsRemoved === 'boolean' ? data.adsRemoved : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncProfileToCloud(uid: string, profile: PlayerProfile): Promise<void> {
  const saveRef = doc(db, 'saves', uid);
  const lbRef = doc(db, 'leaderboard', uid);

  const sanitizedDisplayName = sanitizeDisplayName(profile.displayName);
  const saveBody = {
    ownerId: uid,
    displayName: sanitizedDisplayName,
    highestLevel: clampInt(profile.highestLevel, 1, 350),
    currentLevel: clampInt(profile.currentLevel, 1, 350),
    tutorialCompleted: Boolean(profile.tutorialCompleted),
    totalScore: clampInt(profile.totalScore, 0, 100000000),
    coins: clampInt(profile.coins, 0, 10000000),
    dailyStreak: clampInt(profile.dailyStreak, 0, 10000),
    lastDailyDate: (profile.lastDailyDate ?? '').slice(0, 16),
    dailyBestScore: clampInt(profile.dailyBestScore, 0, 1000000),
    equippedBottleSkin: profile.equippedBottleSkin.slice(0, 24),
    equippedCharacterSkin: profile.equippedCharacterSkin.slice(0, 24),
    equippedTheme: profile.equippedTheme.slice(0, 24),
    equippedPalette: profile.equippedPalette.slice(0, 24),
    unlockedBottleSkins: profile.unlockedBottleSkins.slice(0, 12),
    unlockedCharacterSkins: profile.unlockedCharacterSkins.slice(0, 12),
    unlockedThemes: profile.unlockedThemes.slice(0, 12),
    unlockedPalettes: profile.unlockedPalettes.slice(0, 12),
    powerUps: {
      hint: clampInt(profile.powerUps.hint, 0, 999),
      undo: clampInt(profile.powerUps.undo, 0, 999),
      extraBottle: clampInt(profile.powerUps.extraBottle, 0, 999),
      shuffle: clampInt(profile.powerUps.shuffle, 0, 999),
    },
    darkMode: Boolean(profile.darkMode),
    soundEnabled: Boolean(profile.soundEnabled),
    colorBlindSymbols: Boolean(profile.colorBlindSymbols),
    notificationsEnabled: Boolean(profile.notificationsEnabled),
    adsRemoved: Boolean(profile.adsRemoved),
  };

  try {
    const existingSnap = await getDoc(saveRef);
    if (!existingSnap.exists()) {
      await setDoc(saveRef, {
        ...saveBody,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _ignored, ...updateFields } = saveBody;
      await updateDoc(saveRef, {
        ...updateFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `saves/${uid}`);
  }

  // Sync public leaderboard entry
  try {
    const lbSnap = await getDoc(lbRef);
    if (!lbSnap.exists()) {
      await setDoc(lbRef, {
        userId: uid,
        displayName: sanitizedDisplayName,
        totalScore: saveBody.totalScore,
        highestLevel: saveBody.highestLevel,
        dailyScore: saveBody.dailyBestScore,
        characterSkin: saveBody.equippedCharacterSkin,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(lbRef, {
        displayName: sanitizedDisplayName,
        totalScore: saveBody.totalScore,
        highestLevel: saveBody.highestLevel,
        dailyScore: saveBody.dailyBestScore,
        characterSkin: saveBody.equippedCharacterSkin,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leaderboard/${uid}`);
  }
}

export async function fetchGlobalLeaderboard(
  currentProfile: PlayerProfile,
  currentUid: string | null
): Promise<LeaderboardEntry[]> {
  const remoteEntries: LeaderboardEntry[] = [];

  if (typeof navigator === 'undefined' || navigator.onLine) {
    try {
      const q = query(
        collection(db, 'leaderboard'),
        where('isPublic', '==', true),
        orderBy('totalScore', 'desc'),
        limit(25)
      );
      const snap = await getDocs(q);
      snap.forEach((d) => {
        const data = d.data();
        remoteEntries.push({
          id: d.id,
          displayName: String(data.displayName || 'PourArtisan'),
          totalScore: Number(data.totalScore || 0),
          highestLevel: Number(data.highestLevel || 1),
          dailyScore: Number(data.dailyScore || 0),
          characterSkin: (data.characterSkin as CharacterSkinId) || 'apprentice',
          isCurrentUser: currentUid === d.id,
        });
      });
    } catch {
      // Offline or index warming — fall back gracefully to local + seeded entries
    }
  }

  const byId = new Map<string, LeaderboardEntry>();
  for (const seed of SEEDED_LEADERBOARD) {
    byId.set(seed.id, seed);
  }
  for (const r of remoteEntries) {
    byId.set(r.id, r);
  }

  const selfId = currentUid ?? 'local-player';
  byId.set(selfId, {
    id: selfId,
    displayName: sanitizeDisplayName(currentProfile.displayName),
    totalScore: currentProfile.totalScore,
    highestLevel: currentProfile.highestLevel,
    dailyScore: currentProfile.dailyBestScore,
    characterSkin: currentProfile.equippedCharacterSkin,
    isCurrentUser: true,
  });

  return Array.from(byId.values()).sort((a, b) => b.totalScore - a.totalScore);
}

export function generateChallengeCode(levelNumber: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PC${levelNumber}-${suffix}`;
}

export async function createFriendChallenge(params: {
  uid: string | null;
  displayName: string;
  characterSkin: CharacterSkinId;
  levelNumber: number;
  seed: number;
  targetScore: number;
  targetMoves: number;
}): Promise<FriendChallenge> {
  const code = generateChallengeCode(params.levelNumber);
  const challenge: FriendChallenge = {
    id: code,
    code,
    creatorUid: params.uid ?? 'offline-local',
    creatorName: sanitizeDisplayName(params.displayName),
    creatorCharacter: params.characterSkin,
    levelNumber: clampInt(params.levelNumber, 1, 350),
    seed: clampInt(params.seed, 0, 4294967295),
    targetScore: clampInt(params.targetScore, 0, 1000000),
    targetMoves: clampInt(params.targetMoves, 1, 500),
    status: 'open',
    createdAtMs: Date.now(),
  };

  saveLocalChallenge(challenge);

  if (params.uid && (typeof navigator === 'undefined' || navigator.onLine)) {
    try {
      await setDoc(doc(db, 'challenges', code), {
        code: challenge.code,
        creatorUid: params.uid,
        creatorName: challenge.creatorName,
        creatorCharacter: challenge.creatorCharacter,
        levelNumber: challenge.levelNumber,
        seed: challenge.seed,
        targetScore: challenge.targetScore,
        targetMoves: challenge.targetMoves,
        status: 'open',
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `challenges/${code}`);
    }
  }

  return challenge;
}

export async function lookupFriendChallenge(codeRaw: string): Promise<FriendChallenge | null> {
  const code = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (code.length < 4 || code.length > 16) return null;

  // Check local cache first
  const localMatch = loadLocalChallenges().find((c) => c.code === code);
  if (localMatch && (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return localMatch;
  }

  if (typeof navigator === 'undefined' || navigator.onLine) {
    try {
      const snap = await getDoc(doc(db, 'challenges', code));
      if (snap.exists()) {
        const d = snap.data();
        const found: FriendChallenge = {
          id: snap.id,
          code: String(d.code),
          creatorUid: String(d.creatorUid),
          creatorName: String(d.creatorName),
          creatorCharacter: (d.creatorCharacter as CharacterSkinId) || 'apprentice',
          levelNumber: Number(d.levelNumber || 1),
          seed: Number(d.seed || 1),
          targetScore: Number(d.targetScore || 1000),
          targetMoves: Number(d.targetMoves || 18),
          status: d.status === 'completed' ? 'completed' : 'open',
          challengerName: d.challengerName ? String(d.challengerName) : undefined,
          challengerScore: typeof d.challengerScore === 'number' ? d.challengerScore : undefined,
          challengerMoves: typeof d.challengerMoves === 'number' ? d.challengerMoves : undefined,
          createdAtMs: Date.now(),
        };
        saveLocalChallenge(found);
        return found;
      }
    } catch {
      // Fallback below
    }
  }

  if (localMatch) return localMatch;

  // Allow deterministic offline challenge code resolution for format PC<level>-<4chars>
  const match = /^PC(\d{1,3})-([A-Z0-9]{4})$/.exec(code);
  if (match) {
    const levelNumber = clampInt(Number(match[1]), 1, 350);
    return {
      id: code,
      code,
      creatorUid: 'shared-code',
      creatorName: 'Friend Challenger',
      creatorCharacter: 'sommelier',
      levelNumber,
      seed: hashStringToSeed(`pourcraft-v1-level-${levelNumber}`),
      targetScore: 450 + levelNumber * 20,
      targetMoves: Math.max(8, Math.round(levelNumber * 0.1 + 14)),
      status: 'open',
      createdAtMs: Date.now(),
    };
  }

  return null;
}

export async function submitFriendChallengeResult(params: {
  challenge: FriendChallenge;
  uid: string | null;
  challengerName: string;
  score: number;
  moves: number;
}): Promise<FriendChallenge> {
  const updated: FriendChallenge = {
    ...params.challenge,
    status: 'completed',
    challengerName: sanitizeDisplayName(params.challengerName),
    challengerScore: clampInt(params.score, 0, 1000000),
    challengerMoves: clampInt(params.moves, 1, 500),
  };
  saveLocalChallenge(updated);

  if (params.uid && params.challenge.creatorUid !== 'offline-local' && params.challenge.creatorUid !== 'shared-code') {
    try {
      await updateDoc(doc(db, 'challenges', params.challenge.code), {
        status: 'completed',
        challengerUid: params.uid,
        challengerName: updated.challengerName,
        challengerScore: updated.challengerScore,
        challengerMoves: updated.challengerMoves,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // If challenge was already completed or offline, local save still succeeds
    }
  }
  return updated;
}

export async function fetchMyChallenges(uid: string | null): Promise<FriendChallenge[]> {
  const local = loadLocalChallenges();
  if (!uid || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return local;
  }
  try {
    const q = query(
      collection(db, 'challenges'),
      where('creatorUid', '==', uid),
      limit(15)
    );
    const snap = await getDocs(q);
    const remote: FriendChallenge[] = [];
    snap.forEach((d) => {
      const data = d.data();
      remote.push({
        id: d.id,
        code: String(data.code),
        creatorUid: String(data.creatorUid),
        creatorName: String(data.creatorName),
        creatorCharacter: (data.creatorCharacter as CharacterSkinId) || 'apprentice',
        levelNumber: Number(data.levelNumber || 1),
        seed: Number(data.seed || 1),
        targetScore: Number(data.targetScore || 0),
        targetMoves: Number(data.targetMoves || 1),
        status: data.status === 'completed' ? 'completed' : 'open',
        challengerName: data.challengerName ? String(data.challengerName) : undefined,
        challengerScore: typeof data.challengerScore === 'number' ? data.challengerScore : undefined,
        challengerMoves: typeof data.challengerMoves === 'number' ? data.challengerMoves : undefined,
        createdAtMs: Date.now(),
      });
    });
    const merged = new Map<string, FriendChallenge>();
    for (const c of local) merged.set(c.code, c);
    for (const c of remote) merged.set(c.code, c);
    return Array.from(merged.values());
  } catch {
    return local;
  }
}
