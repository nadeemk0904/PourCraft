import React, { useEffect, useState } from 'react';
import {
  Check,
  Coins,
  CreditCard,
  Film,
  Gift,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ARENA_THEMES,
  BOTTLE_SKINS,
  CHARACTER_SKINS,
  LIQUID_PALETTES,
  PLAY_STORE_PACKS,
  POWER_UPS,
  getPaletteById,
} from '../game/catalog';
import type {
  BottleSkinId,
  CharacterSkinId,
  PaletteId,
  PlayStorePackItem,
  PlayerProfile,
  PowerUpType,
  ThemeId,
} from '../game/types';
import {
  fetchLocalizedPlayPrices,
  restoreGooglePlayPurchases,
  startPlayStorePurchase,
} from '../services/playBilling';
import { BottleView } from './BottleView';
import { CharacterAvatar } from './CharacterAvatar';

export type ShopTab = 'coins' | 'bottles' | 'characters' | 'themes' | 'liquids' | 'powerups';

interface ShopModalProps {
  open: boolean;
  initialTab?: ShopTab;
  profile: PlayerProfile;
  onClose: () => void;
  onBuyBottleSkin: (id: BottleSkinId) => void;
  onEquipBottleSkin: (id: BottleSkinId) => void;
  onWatchAdForBottleSkin: (id: BottleSkinId) => void;
  onBuyCharacterSkin: (id: CharacterSkinId) => void;
  onEquipCharacterSkin: (id: CharacterSkinId) => void;
  onWatchAdForCharacterSkin: (id: CharacterSkinId) => void;
  onBuyTheme: (id: ThemeId) => void;
  onEquipTheme: (id: ThemeId) => void;
  onBuyPalette: (id: PaletteId) => void;
  onEquipPalette: (id: PaletteId) => void;
  onBuyPowerUp: (id: PowerUpType) => void;
  onBuyRemoveAds: () => void;
  onWatchAdForCoins: () => void;
  onFulfillPlayPack: (pack: PlayStorePackItem, mode: 'google_play' | 'sandbox') => void;
  onRestorePlaySkus: (skus: string[], isLivePlayBilling: boolean) => void;
}

const REMOVE_ADS_COST = 1500;

export const ShopModal: React.FC<ShopModalProps> = ({
  open,
  initialTab = 'bottles',
  profile,
  onClose,
  onBuyBottleSkin,
  onEquipBottleSkin,
  onWatchAdForBottleSkin,
  onBuyCharacterSkin,
  onEquipCharacterSkin,
  onWatchAdForCharacterSkin,
  onBuyTheme,
  onEquipTheme,
  onBuyPalette,
  onEquipPalette,
  onBuyPowerUp,
  onBuyRemoveAds,
  onWatchAdForCoins,
  onFulfillPlayPack,
  onRestorePlaySkus,
}) => {
  const [tab, setTab] = useState<ShopTab>(initialTab);
  const [localizedPrices, setLocalizedPrices] = useState<Record<string, string>>({});
  const [isLivePlayBilling, setIsLivePlayBilling] = useState(false);
  const [sandboxPack, setSandboxPack] = useState<PlayStorePackItem | null>(null);
  const [sandboxMethod, setSandboxMethod] = useState<'upi' | 'play_balance' | 'card'>('upi');
  const [processingSku, setProcessingSku] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const currentPalette = getPaletteById(profile.equippedPalette);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchLocalizedPlayPrices(PLAY_STORE_PACKS).then((res) => {
      if (!active) return;
      setIsLivePlayBilling(res.isLivePlayBilling);
      setLocalizedPrices(res.prices);
    });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const getPackPrice = (pack: PlayStorePackItem) => localizedPrices[pack.sku] ?? pack.priceInr;

  const handleTapPack = async (pack: PlayStorePackItem) => {
    if (pack.removesAds && profile.adsRemoved) return;
    setProcessingSku(pack.sku);
    const result = await startPlayStorePurchase(pack);
    setProcessingSku(null);

    if (result.status === 'purchased') {
      onFulfillPlayPack(pack, 'google_play');
    } else if (result.status === 'use_sandbox_sheet') {
      setSandboxPack(pack);
    }
  };

  const handleConfirmSandboxBuy = () => {
    if (!sandboxPack) return;
    const target = sandboxPack;
    setProcessingSku(target.sku);
    window.setTimeout(() => {
      setProcessingSku(null);
      setSandboxPack(null);
      onFulfillPlayPack(target, 'sandbox');
    }, 420);
  };

  const handleRestore = async () => {
    setRestoring(true);
    const res = await restoreGooglePlayPurchases();
    setRestoring(false);
    onRestorePlaySkus(res.ownedSkus, res.isLivePlayBilling);
  };

  const bundlePacks = PLAY_STORE_PACKS.filter((p) => p.category === 'pass' || p.category === 'bundle');
  const coinPacks = PLAY_STORE_PACKS.filter((p) => p.category === 'coins');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PourCraft Atelier Shop"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-2.5 sm:p-4"
    >
      <div className="flex flex-col w-full max-w-4xl max-h-[92dvh] rounded-2xl bg-[#fbf8f2] dark:bg-[#191e29] border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-stone-200 dark:border-slate-700/80">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-stone-900 dark:text-stone-100 leading-tight">
              Atelier Store
            </h2>
            <p className="hidden sm:block text-xs text-stone-600 dark:text-slate-400">
              Buy coins &amp; token packs via Google Play, or unlock skins, themes, and boosts
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('coins')}
              aria-label="Buy more coins"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/80 dark:border-amber-700/70 text-xs sm:text-sm font-mono-nums font-bold text-amber-800 dark:text-amber-300 hover:border-amber-500 transition-colors"
            >
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{profile.coins.toLocaleString()}</span>
              <span className="w-4 h-4 rounded-full bg-amber-600 text-white inline-flex items-center justify-center">
                <Plus className="w-2.5 h-2.5" />
              </span>
            </button>
            <button
              type="button"
              onClick={onWatchAdForCoins}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5" />
              +120 Free
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Shop"
              className="p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Non-scrolling Category Tabs (3x2 grid on mobile, single row on desktop) */}
        <div className="px-3.5 py-2 sm:px-5 border-b border-stone-200/70 dark:border-slate-800">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-slate-800/90 w-full sm:w-auto">
            {(
              [
                ['coins', 'Buy Coins', 'Buy Coins'],
                ['bottles', 'Bottles', 'Bottle Skins'],
                ['characters', 'Avatars', 'Characters'],
                ['themes', 'Themes', 'Themes'],
                ['liquids', 'Liquids', 'Liquid Colors'],
                ['powerups', 'Boosts', 'Power-Ups'],
              ] as [ShopTab, string, string][]
            ).map(([key, shortLabel, fullLabel]) => (
              <button
                key={key}
                type="button"
                data-testid={`shop-tab-${key}`}
                onClick={() => setTab(key)}
                className={`px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-center transition-colors whitespace-nowrap ${
                  tab === key
                    ? 'bg-white dark:bg-slate-700 text-stone-900 dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {tab === 'coins' && (
            <div className="space-y-4">
              {/* Google Play Billing Header Strip */}
              <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                      Google Play Billing
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                        {isLivePlayBilling ? 'Play Store Live' : 'Android Ready'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">
                      {isLivePlayBilling
                        ? 'Secure checkout via Google Play · UPI, Cards & Play Balance'
                        : 'Uses Google Play Digital Goods API on Android · Sandbox checkout active in preview'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onWatchAdForCoins}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold whitespace-nowrap"
                  >
                    <Film className="w-3.5 h-3.5" />
                    Free +120
                  </button>
                  <button
                    type="button"
                    disabled={restoring}
                    onClick={handleRestore}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-slate-600 text-[11px] font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${restoring ? 'animate-spin' : ''}`} />
                    Restore
                  </button>
                </div>
              </div>

              {/* Featured Token Bundles & Ad-Free Pass */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  Featured Bundles &amp; Pass
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {bundlePacks.map((pack) => {
                    const isOwnedPass = Boolean(pack.removesAds && profile.adsRemoved);
                    const isBusy = processingSku === pack.sku;
                    return (
                      <div
                        key={pack.sku}
                        className={`relative rounded-xl border p-3.5 flex flex-col justify-between transition-colors ${
                          pack.category === 'pass'
                            ? 'border-amber-400/90 dark:border-amber-600/70 bg-amber-50/70 dark:bg-amber-950/20'
                            : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-sm font-bold text-stone-900 dark:text-white">
                              {pack.category === 'pass' ? (
                                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                              ) : (
                                <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                              <span>{pack.name}</span>
                            </div>
                            {pack.badge && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white">
                                {pack.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300 leading-snug">
                            {pack.subtitle}
                          </p>
                        </div>

                        <div className="mt-3">
                          {isOwnedPass ? (
                            <div className="w-full py-2 px-3 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5">
                              <Check className="w-3.5 h-3.5" />
                              Owned
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              data-testid={`buy-pack-${pack.sku}`}
                              onClick={() => handleTapPack(pack)}
                              className="w-full py-2 px-3 rounded-lg bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 dark:hover:bg-amber-500 text-white text-xs font-mono-nums font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              {isBusy ? 'Processing...' : `Buy · ${getPackPrice(pack)}`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Coin Packs */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  Workshop Coin Packs
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {coinPacks.map((pack) => {
                    const isBusy = processingSku === pack.sku;
                    return (
                      <div
                        key={pack.sku}
                        className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-3 flex flex-col justify-between text-center"
                      >
                        <div>
                          <div className="flex items-center justify-center gap-1">
                            <span className="text-xs font-bold text-stone-900 dark:text-white">
                              {pack.name}
                            </span>
                            {pack.badge && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                                {pack.badge}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 inline-flex items-center justify-center gap-1 font-mono-nums text-lg font-extrabold text-amber-600 dark:text-amber-400">
                            <Coins className="w-4 h-4 text-amber-500" />
                            {pack.coinsGranted.toLocaleString()}
                          </div>
                          <p className="mt-0.5 text-[11px] text-stone-500 dark:text-slate-400">
                            {pack.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          data-testid={`buy-pack-${pack.sku}`}
                          onClick={() => handleTapPack(pack)}
                          className="mt-3 w-full py-2 px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-mono-nums font-bold transition-colors cursor-pointer"
                        >
                          {isBusy ? 'Processing...' : getPackPrice(pack)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'bottles' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BOTTLE_SKINS.map((item) => {
                const owned = profile.unlockedBottleSkins.includes(item.id);
                const equipped = profile.equippedBottleSkin === item.id;
                const progress = profile.adUnlockProgress[`bottle:${item.id}`] ?? 0;
                const canAfford = profile.coins >= item.coinPrice;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/20'
                        : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="shrink-0 pointer-events-none">
                        <BottleView
                          index={0}
                          bottle={[0, 2, 1, 3]}
                          palette={currentPalette.colors}
                          skin={item.id}
                          selected={false}
                          isHintSource={false}
                          isHintTarget={false}
                          showKeyHint={false}
                          showSymbols={false}
                          compact
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-base text-stone-900 dark:text-white">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                        {!owned && item.rewardAdsRequired > 0 && (
                          <p className="mt-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                            Reward Ads: {progress}/{item.rewardAdsRequired}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => onEquipBottleSkin(item.id)}
                          disabled={equipped}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 cursor-default'
                              : 'bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 dark:hover:bg-amber-500 text-white'
                          }`}
                        >
                          {equipped ? 'Equipped' : 'Equip Bottle'}
                        </button>
                      ) : (
                        <>
                          {item.rewardAdsRequired > 0 && (
                            <button
                              type="button"
                              onClick={() => onWatchAdForBottleSkin(item.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              <Film className="w-3.5 h-3.5" />
                              Watch Ad ({progress}/{item.rewardAdsRequired})
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyBottleSkin(item.id)}
                            className={`inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-xs font-mono-nums font-semibold transition-colors whitespace-nowrap ${
                              canAfford
                                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                : 'bg-stone-200 dark:bg-slate-800 text-stone-500 dark:text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            {item.coinPrice}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'characters' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CHARACTER_SKINS.map((char) => {
                const owned = profile.unlockedCharacterSkins.includes(char.id);
                const equipped = profile.equippedCharacterSkin === char.id;
                const progress = profile.adUnlockProgress[`char:${char.id}`] ?? 0;
                const canAfford = profile.coins >= char.coinPrice;

                return (
                  <div
                    key={char.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      equipped
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/20'
                        : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <CharacterAvatar skinId={char.id} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-base text-stone-900 dark:text-white">
                          {char.name}
                        </h3>
                        <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                          {char.title}
                        </p>
                        <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                          {char.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      {owned ? (
                        <button
                          type="button"
                          onClick={() => onEquipCharacterSkin(char.id)}
                          disabled={equipped}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 cursor-default'
                              : 'bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 dark:hover:bg-amber-500 text-white'
                          }`}
                        >
                          {equipped ? 'Active Character' : 'Equip Character'}
                        </button>
                      ) : (
                        <>
                          {char.rewardAdsRequired > 0 && (
                            <button
                              type="button"
                              onClick={() => onWatchAdForCharacterSkin(char.id)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              <Film className="w-3.5 h-3.5" />
                              Reward Ad ({progress}/{char.rewardAdsRequired})
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyCharacterSkin(char.id)}
                            className={`inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg text-xs font-mono-nums font-semibold transition-colors whitespace-nowrap ${
                              canAfford
                                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                : 'bg-stone-200 dark:bg-slate-800 text-stone-500 dark:text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            {char.coinPrice}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'themes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ARENA_THEMES.map((theme) => {
                const owned = profile.unlockedThemes.includes(theme.id);
                const equipped = profile.equippedTheme === theme.id;
                const canAfford = profile.coins >= theme.coinPrice;

                return (
                  <div
                    key={theme.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 ${
                      equipped
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/20'
                        : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
                    }`}
                  >
                    <div>
                      {/* Dual Light/Dark Theme Swatch Preview */}
                      <div className="h-20 rounded-lg overflow-hidden border border-stone-200 dark:border-slate-700 grid grid-cols-2">
                        <div className={`${theme.lightBg} p-2 flex flex-col justify-end`}>
                          <div className={`h-4 rounded ${theme.lightShelf} border`} />
                        </div>
                        <div className={`${theme.darkBg} p-2 flex flex-col justify-end`}>
                          <div className={`h-4 rounded ${theme.darkShelf} border`} />
                        </div>
                      </div>
                      <h3 className="mt-3 font-semibold text-base text-stone-900 dark:text-white">
                        {theme.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-600 dark:text-slate-300">
                        {theme.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      {owned ? (
                        <button
                          type="button"
                          disabled={equipped}
                          onClick={() => onEquipTheme(theme.id)}
                          className={`w-full py-2 rounded-lg text-xs font-semibold transition-colors ${
                            equipped
                              ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                              : 'bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 text-white'
                          }`}
                        >
                          {equipped ? 'Active Theme' : 'Apply Theme'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyTheme(theme.id)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono-nums font-semibold ${
                            canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-stone-200 dark:bg-slate-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="w-3.5 h-3.5" />
                          Unlock for {theme.coinPrice}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'liquids' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LIQUID_PALETTES.map((pal) => {
                const owned = profile.unlockedPalettes.includes(pal.id);
                const equipped = profile.equippedPalette === pal.id;
                const canAfford = profile.coins >= pal.coinPrice;

                return (
                  <div
                    key={pal.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 ${
                      equipped
                        ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/20'
                        : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735]'
                    }`}
                  >
                    <div>
                      <div className="flex h-10 rounded-lg overflow-hidden border border-stone-200 dark:border-slate-700">
                        {pal.colors.slice(0, 8).map((c) => (
                          <div
                            key={c.name}
                            className="flex-1"
                            style={{ backgroundColor: c.fill }}
                            title={c.name}
                          />
                        ))}
                      </div>
                      <h3 className="mt-3 font-semibold text-base text-stone-900 dark:text-white">
                        {pal.name}
                      </h3>
                      <p className="mt-1 text-xs text-stone-600 dark:text-slate-300">
                        {pal.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      {owned ? (
                        <button
                          type="button"
                          disabled={equipped}
                          onClick={() => onEquipPalette(pal.id)}
                          className={`w-full py-2 rounded-lg text-xs font-semibold ${
                            equipped
                              ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                              : 'bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 text-white'
                          }`}
                        >
                          {equipped ? 'Active Liquid Palette' : 'Apply Palette'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyPalette(pal.id)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-mono-nums font-semibold ${
                            canAfford
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-stone-200 dark:bg-slate-800 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="w-3.5 h-3.5" />
                          Unlock for {pal.coinPrice}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'powerups' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {POWER_UPS.map((pu) => {
                  const ownedCount = profile.powerUps[pu.id] ?? 0;
                  const canAfford = profile.coins >= pu.coinPrice;

                  return (
                    <div
                      key={pu.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-base text-stone-900 dark:text-white">
                            {pu.name}
                          </h3>
                          <span className="text-xs font-mono-nums text-stone-500 dark:text-slate-400">
                            Owned: {ownedCount}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                          {pu.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyPowerUp(pu.id)}
                        className={`mt-4 inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-lg text-xs font-semibold transition-colors ${
                          canAfford
                            ? 'bg-amber-600 hover:bg-amber-700 text-white'
                            : 'bg-stone-200 dark:bg-slate-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Buy +{pu.packSize} · {pu.coinPrice} Coins
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Ad-Free Pass + Rewarded Coins */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-200 dark:border-slate-700">
                <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-stone-900 dark:text-white font-semibold">
                      <ShieldCheck className="w-5 h-5 text-amber-500" />
                      Interstitial Ad-Free Pass
                    </div>
                    <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300">
                      Skip automatic interstitial ads between Level 5+ stages permanently while keeping optional rewarded videos.
                    </p>
                  </div>
                  {profile.adsRemoved ? (
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="w-4 h-4" />
                      Active on this account
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={profile.coins < REMOVE_ADS_COST}
                      onClick={onBuyRemoveAds}
                      className={`mt-4 py-2 px-4 rounded-lg text-xs font-mono-nums font-semibold ${
                        profile.coins >= REMOVE_ADS_COST
                          ? 'bg-stone-900 dark:bg-amber-600 hover:bg-stone-800 text-white'
                          : 'bg-stone-200 dark:bg-slate-800 text-stone-500 cursor-not-allowed'
                      }`}
                    >
                      Unlock Pass · {REMOVE_ADS_COST} Coins
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#212735] p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-stone-900 dark:text-white font-semibold">
                      <Film className="w-5 h-5 text-emerald-500" />
                      Sponsor Coin Bonus
                    </div>
                    <p className="mt-1.5 text-xs text-stone-600 dark:text-slate-300">
                      Watch a quick 5-second rewarded video to earn +120 Workshop Coins immediately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onWatchAdForCoins}
                    className="mt-4 py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    Watch Video · +120 Coins
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Android Google Play Checkout Sheet (Sandbox Preview when outside Play Store TWA) */}
      {sandboxPack && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Google Play Checkout"
          data-testid="play-checkout-sheet"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4"
        >
          <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#1b202b] border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            {/* Play Store Sheet Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                  <CreditCard className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-bold text-stone-900 dark:text-white">
                  Google Play
                </span>
                <span className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-slate-800 text-[10px] font-semibold text-stone-600 dark:text-slate-300">
                  Test Checkout
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSandboxPack(null)}
                aria-label="Close Google Play Checkout"
                className="p-1.5 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Item Summary */}
            <div className="p-4 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-bold text-stone-900 dark:text-white">
                    {sandboxPack.name}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-slate-400">
                    PourCraft · SKU: <span className="font-mono">{sandboxPack.sku}</span>
                  </div>
                </div>
                <div className="font-mono-nums text-lg font-extrabold text-stone-900 dark:text-white shrink-0">
                  {getPackPrice(sandboxPack)}
                </div>
              </div>

              <div className="rounded-xl bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 p-3 text-xs text-stone-700 dark:text-slate-200">
                {sandboxPack.subtitle}
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-stone-500 dark:text-slate-400">
                  Google Play Payment Method
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['upi', 'UPI / GPay'],
                      ['play_balance', 'Play Balance'],
                      ['card', 'Test Card'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSandboxMethod(id)}
                      className={`py-2 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                        sandboxMethod === id
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-stone-500 dark:text-slate-400 leading-snug">
                In your published Android Play Store build, this triggers the native Google Play Billing dialog automatically.
              </p>

              <button
                type="button"
                disabled={processingSku === sandboxPack.sku}
                data-testid="play-checkout-confirm"
                onClick={handleConfirmSandboxBuy}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                {processingSku === sandboxPack.sku
                  ? 'Confirming with Google Play...'
                  : `1-Tap Buy · ${getPackPrice(sandboxPack)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
