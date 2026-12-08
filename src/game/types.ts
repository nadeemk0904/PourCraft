export type ColorId = number; // 0..11

export type Bottle = ColorId[];

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type PlayMode = 'campaign' | 'tutorial' | 'daily' | 'challenge';

export type BottleSkinId =
  | 'classic'
  | 'crystal'
  | 'alchemist'
  | 'perfume'
  | 'bamboo'
  | 'chalice'
  | 'mineral'
  | 'sodacan'
  | 'chiraag';

export type CharacterSkinId =
  | 'apprentice'
  | 'botanist'
  | 'sommelier'
  | 'automaton'
  | 'frost';

export type ThemeId =
  | 'conservatory'
  | 'apothecary'
  | 'kyoto'
  | 'artdeco'
  | 'nordic';

export type PaletteId =
  | 'classic'
  | 'citrus'
  | 'jewels'
  | 'sorbet'
  | 'prism'
  | 'autumn';

export type PowerUpType = 'hint' | 'undo' | 'extraBottle' | 'shuffle';

export interface MoveRecord {
  from: number;
  to: number;
  color: ColorId;
  count: number;
}

export interface PourAnimationState {
  from: number;
  to: number;
  color: ColorId;
  count: number;
  stage: 'moving' | 'pouring' | 'returning';
  direction: 'left' | 'right';
  dx: number;
  dy: number;
  angleDeg: number;
  originXPercent: number;
  originYPercent: number;
  streamX: number;
  streamTopY: number;
  streamBottomY: number;
  targetUnitsBefore: number;
}

export interface LevelDefinition {
  levelNumber: number; // 0 = tutorial, 1..350 = campaign, 999 = daily/challenge
  seed: number;
  title: string;
  chapter: string;
  capacity: number;
  colorCount: number;
  emptyCount: number;
  parMoves: number;
  bottles: Bottle[];
  isTutorial?: boolean;
  tutorialSteps?: { from: number; to: number; prompt: string }[];
}

export interface BottleSkinItem {
  id: BottleSkinId;
  name: string;
  description: string;
  coinPrice: number;
  rewardAdsRequired: number; // 0 = free/starter, >0 = unlockable by watching rewarded videos
  tier: 'starter' | 'shop' | 'reward';
}

export interface CharacterSkinItem {
  id: CharacterSkinId;
  name: string;
  title: string;
  description: string;
  image?: string;
  accentColor: string;
  coinPrice: number;
  rewardAdsRequired: number;
  cheerLine: string;
}

export interface ThemeItem {
  id: ThemeId;
  name: string;
  description: string;
  coinPrice: number;
  lightBg: string;
  darkBg: string;
  lightShelf: string;
  darkShelf: string;
  accentHex: string;
}

export interface LiquidColorSpec {
  name: string;
  fill: string;
  highlight: string;
  shadow: string;
  symbol: string;
}

export interface PaletteItem {
  id: PaletteId;
  name: string;
  description: string;
  coinPrice: number;
  colors: LiquidColorSpec[];
}

export interface PowerUpItem {
  id: PowerUpType;
  name: string;
  description: string;
  packSize: number;
  coinPrice: number;
}

export interface PlayStorePackItem {
  sku: string; // Google Play Console product ID
  category: 'coins' | 'bundle' | 'pass';
  name: string;
  subtitle: string;
  priceInr: string;
  priceUsd: string;
  badge?: string;
  consumable: boolean;
  coinsGranted: number;
  powerUpsGranted?: Partial<Record<PowerUpType, number>>;
  removesAds?: boolean;
}

export interface PlayerProfile {
  displayName: string;
  highestLevel: number; // 1..350
  currentLevel: number; // 1..350
  tutorialCompleted: boolean;
  totalScore: number;
  coins: number;
  completedLevels: number[];
  dailyStreak: number;
  lastDailyDate: string | null;
  dailyBestScore: number;
  equippedBottleSkin: BottleSkinId;
  equippedCharacterSkin: CharacterSkinId;
  equippedTheme: ThemeId;
  equippedPalette: PaletteId;
  unlockedBottleSkins: BottleSkinId[];
  unlockedCharacterSkins: CharacterSkinId[];
  unlockedThemes: ThemeId[];
  unlockedPalettes: PaletteId[];
  adUnlockProgress: Record<string, number>; // itemId -> ads watched count
  powerUps: Record<PowerUpType, number>;
  darkMode: boolean;
  soundEnabled: boolean;
  colorBlindSymbols: boolean;
  notificationsEnabled: boolean;
  adsRemoved: boolean;
  updatedAtMs: number;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  totalScore: number;
  highestLevel: number;
  dailyScore: number;
  characterSkin: CharacterSkinId;
  isCurrentUser?: boolean;
  isSeeded?: boolean;
}

export interface FriendChallenge {
  id: string;
  code: string;
  creatorUid: string;
  creatorName: string;
  creatorCharacter: CharacterSkinId;
  levelNumber: number;
  seed: number;
  targetScore: number;
  targetMoves: number;
  status: 'open' | 'completed';
  challengerName?: string;
  challengerScore?: number;
  challengerMoves?: number;
  createdAtMs: number;
}

export type AdReason =
  | 'next_level'
  | 'retry_fail'
  | 'hint'
  | 'extra_bottle'
  | 'reward_bottle_skin'
  | 'reward_character_skin'
  | 'reward_coins';

export interface ActiveAdRequest {
  reason: AdReason;
  title: string;
  subtitle: string;
  durationSec: number;
  rewardLabel: string;
  onComplete: () => void;
  onCancel?: () => void;
}
