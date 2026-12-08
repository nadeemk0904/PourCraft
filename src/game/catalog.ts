import type {
  BottleSkinItem,
  CharacterSkinItem,
  LeaderboardEntry,
  PaletteItem,
  PlayStorePackItem,
  PlayerProfile,
  PowerUpItem,
  ThemeItem,
} from './types';

export const TITLE_BG_IMAGE = '/src/assets/images/title_bg_1796706165911.jpg';

export const BOTTLE_SKINS: BottleSkinItem[] = [
  {
    id: 'classic',
    name: 'Apothecary Tube',
    description: 'Hand-blown cylindrical laboratory glass with rolled lip.',
    coinPrice: 0,
    rewardAdsRequired: 0,
    tier: 'starter',
  },
  {
    id: 'crystal',
    name: 'Crystal Decanter',
    description: 'Faceted lead-free crystal vessel with flared collar.',
    coinPrice: 450,
    rewardAdsRequired: 1,
    tier: 'reward',
  },
  {
    id: 'alchemist',
    name: 'Alchemist Flask',
    description: 'Bulbous workshop flask prized by master glassblowers.',
    coinPrice: 650,
    rewardAdsRequired: 2,
    tier: 'reward',
  },
  {
    id: 'perfume',
    name: 'Atelier Flacon',
    description: 'Architectural beveled glass bottle with brass neck ring.',
    coinPrice: 800,
    rewardAdsRequired: 2,
    tier: 'shop',
  },
  {
    id: 'bamboo',
    name: 'Kyoto Vessel',
    description: 'Tall organic reed-ribbed glass inspired by tea houses.',
    coinPrice: 950,
    rewardAdsRequired: 2,
    tier: 'shop',
  },
  {
    id: 'chalice',
    name: 'Royal Chalice',
    description: 'Gilded stemmed goblet unlocked via rewarded videos or mastery.',
    coinPrice: 1200,
    rewardAdsRequired: 3,
    tier: 'reward',
  },
  {
    id: 'mineral',
    name: 'Spring Mineral',
    description: 'Ribbed clear PET mineral water bottle with classic teal screw collar.',
    coinPrice: 2200,
    rewardAdsRequired: 5,
    tier: 'shop',
  },
  {
    id: 'sodacan',
    name: 'Crystal Fizz Can',
    description: 'Transparent glass soda can with brushed aluminum rim and wave etch.',
    coinPrice: 3000,
    rewardAdsRequired: 6,
    tier: 'shop',
  },
  {
    id: 'chiraag',
    name: "Genie's Chiraag",
    description: 'Enchanted golden magic lamp with sweeping handle, spout, and crystal belly.',
    coinPrice: 4500,
    rewardAdsRequired: 8,
    tier: 'reward',
  },
];

export const CHARACTER_SKINS: CharacterSkinItem[] = [
  {
    id: 'apprentice',
    name: 'Clara',
    title: 'Glassblower Apprentice',
    description: 'Eager studio artisan with brass workshop goggles.',
    image: '/src/assets/images/char_apprentice_1796706160019.jpg',
    accentColor: '#d97706',
    coinPrice: 0,
    rewardAdsRequired: 0,
    cheerLine: 'Clean pour! Every drop counts.',
  },
  {
    id: 'botanist',
    name: 'Linnea',
    title: 'Botanical Chemist',
    description: 'Greenhouse herbalist who distills vivid plant pigments.',
    image: '/src/assets/images/char_botanist_1796706167484.jpg',
    accentColor: '#059669',
    coinPrice: 600,
    rewardAdsRequired: 1,
    cheerLine: 'Balanced to the last botanical drop.',
  },
  {
    id: 'sommelier',
    name: 'Sora',
    title: 'Starlight Sommelier',
    description: 'Velvet-robed master of rare nocturnal elixirs.',
    image: '/src/assets/images/char_sommelier_1796706161333.jpg',
    accentColor: '#4f46e5',
    coinPrice: 900,
    rewardAdsRequired: 2,
    cheerLine: 'An immaculate blend under starlight.',
  },
  {
    id: 'automaton',
    name: 'Cogsley',
    title: 'Gilded Automaton',
    description: 'Clockwork pouring prodigy calibrated to perfection.',
    image: '/src/assets/images/char_automaton_1796706162038.jpg',
    accentColor: '#b45309',
    coinPrice: 1100,
    rewardAdsRequired: 2,
    cheerLine: 'Precision viscosity verified!',
  },
  {
    id: 'frost',
    name: 'Freya',
    title: 'Nordic Frost Artisan',
    description: 'Glacial glass sculptor from the northern fjords.',
    accentColor: '#0284c7',
    coinPrice: 1300,
    rewardAdsRequired: 3,
    cheerLine: 'Crystal clear and cool as ice.',
  },
];

export const ARENA_THEMES: ThemeItem[] = [
  {
    id: 'conservatory',
    name: 'Sunlit Conservatory',
    description: 'Warm sunlit plaster and natural oak worktable.',
    coinPrice: 0,
    lightBg: 'bg-[#f6f1e7]',
    darkBg: 'bg-[#141821]',
    lightShelf: 'bg-[#e6dac6] border-[#d3c1a5]',
    darkShelf: 'bg-[#1f2533] border-[#2f384b]',
    accentHex: '#d97706',
  },
  {
    id: 'apothecary',
    name: 'Botanical Apothecary',
    description: 'Sage botanical wall and rich walnut counter.',
    coinPrice: 500,
    lightBg: 'bg-[#eef4ee]',
    darkBg: 'bg-[#121c18]',
    lightShelf: 'bg-[#d7e5d8] border-[#b7cfb9]',
    darkShelf: 'bg-[#1a2b24] border-[#2a4238]',
    accentHex: '#059669',
  },
  {
    id: 'kyoto',
    name: 'Kyoto Tea House',
    description: 'Washi paper tones with warm cedar joinery.',
    coinPrice: 700,
    lightBg: 'bg-[#f7f2f0]',
    darkBg: 'bg-[#1d1619]',
    lightShelf: 'bg-[#ebd9d3] border-[#d8bbb1]',
    darkShelf: 'bg-[#2b2025] border-[#423139]',
    accentHex: '#e11d48',
  },
  {
    id: 'artdeco',
    name: 'Art Deco Lounge',
    description: 'Champagne limestone and midnight brass accents.',
    coinPrice: 900,
    lightBg: 'bg-[#f4f1ea]',
    darkBg: 'bg-[#131522]',
    lightShelf: 'bg-[#e4dcc8] border-[#c9ba96]',
    darkShelf: 'bg-[#1e2136] border-[#333857]',
    accentHex: '#b45309',
  },
  {
    id: 'nordic',
    name: 'Nordic Glassworks',
    description: 'Crisp fjord mist and frosted birch shelving.',
    coinPrice: 1000,
    lightBg: 'bg-[#edf3f7]',
    darkBg: 'bg-[#101923]',
    lightShelf: 'bg-[#d8e5ef] border-[#b8cede]',
    darkShelf: 'bg-[#182635] border-[#283e54]',
    accentHex: '#0284c7',
  },
];

const SYMBOLS = ['●', '▲', '■', '◆', '★', '✚', '✕', '⬟', '☾', '☀', '✿', '❖'];

function makeColors(specs: Array<[string, string, string, string]>): PaletteItem['colors'] {
  return specs.map(([name, fill, highlight, shadow], i) => ({
    name,
    fill,
    highlight,
    shadow,
    symbol: SYMBOLS[i % SYMBOLS.length],
  }));
}

/**
 * Scientifically tuned Okabe-Ito + Paul Tol high-contrast palette paired with
 * unique geometric SVG patterns & symbols so every liquid is unmistakable for
 * protanopia, deuteranopia, tritanopia, and monochrome vision.
 */
export const COLOR_BLIND_PALETTE: PaletteItem = {
  id: 'classic',
  name: 'Color-Blind Safe',
  description: 'Okabe-Ito high-contrast hues paired with distinct patterns and symbols.',
  coinPrice: 0,
  colors: makeColors([
    ['Vermilion', '#d55e00', '#ff944d', '#8c3d00'],
    ['Ocean Blue', '#0072b2', '#4db8ff', '#004770'],
    ['Sun Yellow', '#e6b800', '#fff08a', '#997a00'],
    ['Sky Cyan', '#56b4e9', '#a6dcff', '#1b78ad'],
    ['Reddish Purple', '#cc79a7', '#f0b8d7', '#8c3f6b'],
    ['Teal Green', '#009e73', '#4de6bc', '#006147'],
    ['Deep Indigo', '#332288', '#7a68d1', '#1c1252'],
    ['Warm Orange', '#f08c00', '#ffc266', '#9e5c00'],
    ['Charcoal Slate', '#3b4252', '#7b88a1', '#1e222b'],
    ['Sand Gold', '#c2a83e', '#ebd988', '#7a681f'],
    ['Wine Plum', '#882255', '#cc5c94', '#521031'],
    ['Ice Steel', '#6c8ebf', '#b4cbe8', '#3c5a85'],
  ]),
};

export const LIQUID_PALETTES: PaletteItem[] = [
  {
    id: 'classic',
    name: 'Classic Apothecary',
    description: 'High-contrast vivid studio inks and botanical tinctures.',
    coinPrice: 0,
    colors: makeColors([
      ['Crimson', '#e11d48', '#fb7185', '#9f1239'],
      ['Cobalt', '#2563eb', '#60a5fa', '#1e40af'],
      ['Amber', '#f59e0b', '#fcd34d', '#b45309'],
      ['Emerald', '#10b981', '#6ee7b7', '#047857'],
      ['Violet', '#7c3aed', '#a78bfa', '#5b21b6'],
      ['Teal', '#0891b2', '#67e8f9', '#155e75'],
      ['Tangerine', '#ea580c', '#fb923c', '#9a3412'],
      ['Magenta', '#db2777', '#f472b6', '#9d174d'],
      ['Olive', '#65a30d', '#a3e635', '#3f6212'],
      ['Slate', '#475569', '#94a3b8', '#1e293b'],
      ['Coral', '#f43f5e', '#fda4af', '#be123c'],
      ['Indigo', '#4338ca', '#818cf8', '#312e81'],
    ]),
  },
  {
    id: 'citrus',
    name: 'Citrus & Berry',
    description: 'Zesty orchard juices and ripe berry reductions.',
    coinPrice: 400,
    colors: makeColors([
      ['Blood Orange', '#ea580c', '#fdba74', '#9a3412'],
      ['Blueberry', '#1d4ed8', '#93c5fd', '#1e3a8a'],
      ['Lemon Zest', '#eab308', '#fef08a', '#a16207'],
      ['Limeade', '#16a34a', '#86efac', '#166534'],
      ['Blackberry', '#6d28d9', '#c4b5fd', '#4c1d95'],
      ['Raspberry', '#e11d48', '#fda4af', '#881337'],
      ['Grapefruit', '#fb7185', '#fecdd3', '#be123c'],
      ['Mint', '#0d9488', '#5eead4', '#115e59'],
      ['Mango', '#d97706', '#fde68a', '#92400e'],
      ['Plum', '#9333ea', '#d8b4fe', '#581c87'],
      ['Kiwi', '#84cc16', '#bef264', '#4d7c0f'],
      ['Currant', '#9f1239', '#fb7185', '#4c0519'],
    ]),
  },
  {
    id: 'jewels',
    name: 'Mineral Jewels',
    description: 'Deep gem-toned pigments inspired by Venetian glass.',
    coinPrice: 550,
    colors: makeColors([
      ['Ruby', '#be123c', '#fb7185', '#881337'],
      ['Sapphire', '#1e40af', '#60a5fa', '#1e3a8a'],
      ['Topaz', '#d97706', '#fcd34d', '#78350f'],
      ['Jade', '#047857', '#34d399', '#064e3b'],
      ['Amethyst', '#7e22ce', '#c084fc', '#581c87'],
      ['Turquoise', '#0284c7', '#38bdf8', '#075985'],
      ['Garnet', '#991b1b', '#f87171', '#450a0a'],
      ['Peridot', '#4d7c0f', '#a3e635', '#365314'],
      ['Opal', '#0f766e', '#5eead4', '#134e4a'],
      ['Tourmaline', '#be185d', '#f472b6', '#831843'],
      ['Citrine', '#ca8a04', '#fde047', '#713f12'],
      ['Onyx', '#334155', '#94a3b8', '#0f172a'],
    ]),
  },
  {
    id: 'sorbet',
    name: 'Pastel Sorbet',
    description: 'Soft gelato tones easy on the eyes during late-night play.',
    coinPrice: 600,
    colors: makeColors([
      ['Peach', '#fb923c', '#fed7aa', '#c2410c'],
      ['Sky', '#38bdf8', '#bae6fd', '#0284c7'],
      ['Buttercup', '#facc15', '#fef08a', '#ca8a04'],
      ['Pistachio', '#4ade80', '#bbf7d0', '#16a34a'],
      ['Lavender', '#a78bfa', '#ddd6fe', '#7c3aed'],
      ['Rose', '#f472b6', '#fbcfe8', '#db2777'],
      ['Aqua', '#2dd4bf', '#99f6e4', '#0d9488'],
      ['Apricot', '#f87171', '#fecaca', '#dc2626'],
      ['Periwinkle', '#818cf8', '#c7d2fe', '#4f46e5'],
      ['Matcha', '#a3e635', '#d9f99d', '#65a30d'],
      ['Berry Cream', '#e879f9', '#f5d0fe', '#c026d3'],
      ['Cocoa', '#a8a29e', '#d6d3d1', '#57534e'],
    ]),
  },
  {
    id: 'prism',
    name: 'Midnight Prism',
    description: 'Luminous twilight hues crafted to pop in Dark Mode.',
    coinPrice: 750,
    colors: makeColors([
      ['Electric Rose', '#f43f5e', '#fda4af', '#be123c'],
      ['Cerulean', '#0ea5e9', '#7dd3fc', '#0369a1'],
      ['Solar Gold', '#fbbf24', '#fef08a', '#b45309'],
      ['Aurora Mint', '#10b981', '#6ee7b7', '#047857'],
      ['Ultraviolet', '#8b5cf6', '#c4b5fd', '#5b21b6'],
      ['Cyan Glow', '#06b6d4', '#67e8f9', '#0e7490'],
      ['Flame', '#f97316', '#fdba74', '#c2410c'],
      ['Orchid', '#ec4899', '#f9a8d4', '#9d174d'],
      ['Chartreuse', '#84cc16', '#bef264', '#4d7c0f'],
      ['Cobalt Night', '#3b82f6', '#93c5fd', '#1d4ed8'],
      ['Fuchsia', '#d946ef', '#f0abfc', '#86198f'],
      ['Silver Mist', '#64748b', '#cbd5e1', '#334155'],
    ]),
  },
  {
    id: 'autumn',
    name: 'Autumn Botanical',
    description: 'Earthy spiced pigments of harvest leaves and clay.',
    coinPrice: 700,
    colors: makeColors([
      ['Cinnamon', '#b45309', '#f59e0b', '#78350f'],
      ['Deep Pine', '#15803d', '#4ade80', '#14532d'],
      ['Ochre', '#ca8a04', '#facc15', '#854d0e'],
      ['Burgundy', '#9f1239', '#f43f5e', '#4c0519'],
      ['Slate Blue', '#1d4ed8', '#60a5fa', '#1e3a8a'],
      ['Terracotta', '#c2410c', '#fb923c', '#7c2d12'],
      ['Plum Wine', '#6b21a8', '#c084fc', '#3b0764'],
      ['Sage', '#0f766e', '#2dd4bf', '#134e4a'],
      ['Moss', '#4d7c0f', '#a3e635', '#365314'],
      ['Chestnut', '#7c2d12', '#ea580c', '#431407'],
      ['Heather', '#be185d', '#f472b6', '#831843'],
      ['Charcoal', '#374151', '#9ca3af', '#111827'],
    ]),
  },
];

export const POWER_UPS: PowerUpItem[] = [
  {
    id: 'hint',
    name: 'Smart Hint Pack',
    description: 'Reveals an optimal winning pour instantly without watching an ad.',
    packSize: 3,
    coinPrice: 180,
  },
  {
    id: 'undo',
    name: 'Undo Token Pack',
    description: 'Rewind tricky pours freely without resetting the bottle board.',
    packSize: 5,
    coinPrice: 120,
  },
  {
    id: 'extraBottle',
    name: 'Reserve Empty Tube',
    description: 'Add a bonus empty bottle mid-level to escape tight bottlenecks.',
    packSize: 2,
    coinPrice: 260,
  },
  {
    id: 'shuffle',
    name: 'Alchemist Shuffle',
    description: 'Gently redistributes uncompleted layers while preserving progress.',
    packSize: 2,
    coinPrice: 220,
  },
];

export const PLAY_STORE_PACKS: PlayStorePackItem[] = [
  {
    sku: 'pourcraft_ad_free_pass',
    category: 'pass',
    name: 'Ad-Free Pass (Forever)',
    subtitle: 'Removes all interstitial ads permanently + 500 bonus coins.',
    priceInr: '₹249',
    priceUsd: '$3.99',
    badge: 'Forever',
    consumable: false,
    coinsGranted: 500,
    removesAds: true,
  },
  {
    sku: 'pourcraft_bundle_starter',
    category: 'bundle',
    name: 'Starter Token Pack',
    subtitle: '1,200 Coins · 5 Hints · 5 Undos · 2 Extra Bottles · 2 Shuffles',
    priceInr: '₹149',
    priceUsd: '$2.99',
    badge: 'Popular',
    consumable: true,
    coinsGranted: 1200,
    powerUpsGranted: { hint: 5, undo: 5, extraBottle: 2, shuffle: 2 },
  },
  {
    sku: 'pourcraft_bundle_master',
    category: 'bundle',
    name: 'Master Artisan Crate',
    subtitle: '3,500 Coins · 12 Hints · 12 Undos · 5 Extra Bottles · 5 Shuffles',
    priceInr: '₹349',
    priceUsd: '$5.99',
    badge: 'Best Value',
    consumable: true,
    coinsGranted: 3500,
    powerUpsGranted: { hint: 12, undo: 12, extraBottle: 5, shuffle: 5 },
  },
  {
    sku: 'pourcraft_coins_500',
    category: 'coins',
    name: 'Artisan Pouch',
    subtitle: '500 Workshop Coins',
    priceInr: '₹49',
    priceUsd: '$0.99',
    consumable: true,
    coinsGranted: 500,
  },
  {
    sku: 'pourcraft_coins_1500',
    category: 'coins',
    name: 'Glassmaker Chest',
    subtitle: '1,500 Coins (+15% Bonus)',
    priceInr: '₹129',
    priceUsd: '$2.49',
    badge: '+15%',
    consumable: true,
    coinsGranted: 1500,
  },
  {
    sku: 'pourcraft_coins_4000',
    category: 'coins',
    name: 'Royal Treasury',
    subtitle: '4,000 Coins (+30% Bonus)',
    priceInr: '₹299',
    priceUsd: '$4.99',
    badge: '+30%',
    consumable: true,
    coinsGranted: 4000,
  },
  {
    sku: 'pourcraft_coins_10000',
    category: 'coins',
    name: "Genie's Vault",
    subtitle: '10,000 Coins (+45% Bonus)',
    priceInr: '₹649',
    priceUsd: '$9.99',
    badge: '+45%',
    consumable: true,
    coinsGranted: 10000,
  },
];

export function applyStorePackToProfile(
  profile: PlayerProfile,
  pack: PlayStorePackItem
): PlayerProfile {
  const pu = pack.powerUpsGranted ?? {};
  return {
    ...profile,
    coins: profile.coins + pack.coinsGranted,
    adsRemoved: profile.adsRemoved || Boolean(pack.removesAds),
    powerUps: {
      hint: profile.powerUps.hint + (pu.hint ?? 0),
      undo: profile.powerUps.undo + (pu.undo ?? 0),
      extraBottle: profile.powerUps.extraBottle + (pu.extraBottle ?? 0),
      shuffle: profile.powerUps.shuffle + (pu.shuffle ?? 0),
    },
    updatedAtMs: Date.now(),
  };
}

export const SEEDED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', displayName: 'Elena_Glassworks', totalScore: 184250, highestLevel: 312, dailyScore: 4820, characterSkin: 'sommelier', isSeeded: true },
  { id: 'seed-2', displayName: 'KenjiPourMaster', totalScore: 162900, highestLevel: 287, dailyScore: 4610, characterSkin: 'automaton', isSeeded: true },
  { id: 'seed-3', displayName: 'BotanicaMila', totalScore: 141400, highestLevel: 245, dailyScore: 4490, characterSkin: 'botanist', isSeeded: true },
  { id: 'seed-4', displayName: 'NordicVessel', totalScore: 118800, highestLevel: 204, dailyScore: 4310, characterSkin: 'frost', isSeeded: true },
  { id: 'seed-5', displayName: 'AtelierLucas', totalScore: 96500, highestLevel: 168, dailyScore: 4120, characterSkin: 'apprentice', isSeeded: true },
  { id: 'seed-6', displayName: 'SaffronDrops', totalScore: 74200, highestLevel: 132, dailyScore: 3980, characterSkin: 'botanist', isSeeded: true },
  { id: 'seed-7', displayName: 'VialVirtuoso', totalScore: 52900, highestLevel: 98, dailyScore: 3790, characterSkin: 'sommelier', isSeeded: true },
  { id: 'seed-8', displayName: 'PrismScribe', totalScore: 38400, highestLevel: 71, dailyScore: 3560, characterSkin: 'automaton', isSeeded: true },
  { id: 'seed-9', displayName: 'TinctureToby', totalScore: 21800, highestLevel: 44, dailyScore: 3320, characterSkin: 'apprentice', isSeeded: true },
  { id: 'seed-10', displayName: 'Hana_TeaPour', totalScore: 12450, highestLevel: 26, dailyScore: 3100, characterSkin: 'frost', isSeeded: true },
  { id: 'seed-11', displayName: 'AmberFlask99', totalScore: 6200, highestLevel: 14, dailyScore: 2850, characterSkin: 'apprentice', isSeeded: true },
  { id: 'seed-12', displayName: 'GlassNovice', totalScore: 2400, highestLevel: 6, dailyScore: 2400, characterSkin: 'botanist', isSeeded: true },
];

export const DEFAULT_PROFILE: PlayerProfile = {
  displayName: 'PourArtisan',
  highestLevel: 1,
  currentLevel: 1,
  tutorialCompleted: false,
  totalScore: 0,
  coins: 350,
  completedLevels: [],
  dailyStreak: 0,
  lastDailyDate: null,
  dailyBestScore: 0,
  equippedBottleSkin: 'classic',
  equippedCharacterSkin: 'apprentice',
  equippedTheme: 'conservatory',
  equippedPalette: 'classic',
  unlockedBottleSkins: ['classic'],
  unlockedCharacterSkins: ['apprentice'],
  unlockedThemes: ['conservatory'],
  unlockedPalettes: ['classic'],
  adUnlockProgress: {},
  powerUps: {
    hint: 1,
    undo: 5,
    extraBottle: 1,
    shuffle: 1,
  },
  darkMode: false,
  soundEnabled: true,
  colorBlindSymbols: false,
  notificationsEnabled: false,
  adsRemoved: false,
  updatedAtMs: Date.now(),
};

export function getPaletteById(id: string): PaletteItem {
  return LIQUID_PALETTES.find((p) => p.id === id) ?? LIQUID_PALETTES[0];
}

export function getThemeById(id: string): ThemeItem {
  return ARENA_THEMES.find((t) => t.id === id) ?? ARENA_THEMES[0];
}

export function getCharacterById(id: string): CharacterSkinItem {
  return CHARACTER_SKINS.find((c) => c.id === id) ?? CHARACTER_SKINS[0];
}

export function getBottleSkinById(id: string): BottleSkinItem {
  return BOTTLE_SKINS.find((b) => b.id === id) ?? BOTTLE_SKINS[0];
}
