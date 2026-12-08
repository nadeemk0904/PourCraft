import React, { useEffect, useState } from 'react';
import { Film, Gift, Sparkles, Volume2, X } from 'lucide-react';
import type { ActiveAdRequest } from '../game/types';

interface AdOverlayModalProps {
  ad: ActiveAdRequest | null;
  onFinish: () => void;
  onDismiss: () => void;
  onOpenRemoveAds: () => void;
}

const SPONSOR_SPOTS = [
  {
    brand: 'Solstice Glassworks',
    headline: 'Hand-Blown Carafes & Botanical Pitchers',
    tagline: 'Precision kiln-fired borosilicate designed for everyday rituals.',
    accent: '#d97706',
    bg: 'from-amber-950 via-stone-900 to-stone-950',
  },
  {
    brand: 'Verdant Apothecary',
    headline: 'Cold-Pressed Botanical Elixirs',
    tagline: 'Small-batch herbal infusions crafted with pure mountain spring water.',
    accent: '#059669',
    bg: 'from-emerald-950 via-slate-900 to-slate-950',
  },
  {
    brand: 'Kuroda Tea House',
    headline: 'Ceremonial Matcha & Cedar Vessels',
    tagline: 'Stone-milled Uji tea leaves harvested at first spring bloom.',
    accent: '#e11d48',
    bg: 'from-rose-950 via-stone-900 to-slate-950',
  },
];

export const AdOverlayModal: React.FC<AdOverlayModalProps> = ({
  ad,
  onFinish,
  onDismiss,
  onOpenRemoveAds,
}) => {
  const [remaining, setRemaining] = useState(5);
  const [spotIndex, setSpotIndex] = useState(0);

  useEffect(() => {
    if (!ad) return;
    setRemaining(ad.durationSec);
    setSpotIndex(Math.floor(Math.random() * SPONSOR_SPOTS.length));

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [ad]);

  if (!ad) return null;

  const isRewarded =
    ad.reason === 'reward_bottle_skin' ||
    ad.reason === 'reward_character_skin' ||
    ad.reason === 'reward_coins' ||
    ad.reason === 'extra_bottle';

  const spot = SPONSOR_SPOTS[spotIndex % SPONSOR_SPOTS.length];
  const progressPct = Math.min(100, Math.round(((ad.durationSec - remaining) / ad.durationSec) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ad.title}
      data-testid="ad-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-stone-950 text-stone-100 border border-stone-700 shadow-2xl">
        {/* Top Ad Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-stone-900 border-b border-stone-800">
          <div className="flex items-center gap-2 text-xs text-stone-300">
            <Film className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-white">
              {isRewarded ? 'Rewarded Video' : 'Sponsored Interstitial'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">
              {remaining > 0 ? `${remaining}s remaining` : 'Ready'}
            </span>
          </div>

          {remaining === 0 ? (
            <button
              type="button"
              onClick={onFinish}
              aria-label={isRewarded ? 'Claim and close ad' : 'Close ad and continue'}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs transition-colors"
            >
              {isRewarded ? 'Claim' : 'Continue'}
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cancel ad"
              className="text-xs text-stone-400 hover:text-white inline-flex items-center gap-1 px-2 py-1 rounded"
            >
              <X className="w-3.5 h-3.5" />
              {isRewarded ? 'Skip (No Reward)' : 'Close'}
            </button>
          )}
        </div>

        {/* Animated Simulated Ad Stage */}
        <div className={`relative p-6 sm:p-8 bg-gradient-to-br ${spot.bg}`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-300/90">{spot.brand}</p>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-white leading-tight">
                {spot.headline}
              </h3>
              <p className="mt-2 text-sm text-stone-300 max-w-sm leading-relaxed">
                {spot.tagline}
              </p>
            </div>
            <div className="shrink-0 w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
              {isRewarded ? (
                <Gift className="w-7 h-7 text-amber-400" />
              ) : (
                <Sparkles className="w-7 h-7 text-amber-400" />
              )}
            </div>
          </div>

          {/* Animated Bottle Preview inside Video Ad */}
          <div className="mt-6 rounded-xl bg-black/35 border border-white/10 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs text-stone-400">{ad.subtitle}</div>
                <div className="text-sm font-semibold text-white">{ad.rewardLabel}</div>
              </div>
            </div>
            <span className="font-mono-nums text-lg font-bold text-amber-400">
              {remaining > 0 ? `0:0${remaining}` : 'DONE'}
            </span>
          </div>

          {/* Progress Track */}
          <div className="mt-5 h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-700 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Bottom Action Footer */}
        <div className="px-5 py-3.5 bg-stone-900 border-t border-stone-800 flex items-center justify-between gap-3">
          {!isRewarded ? (
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenRemoveAds();
              }}
              className="text-xs font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Remove Interstitial Ads in Shop
            </button>
          ) : (
            <span className="text-xs text-stone-400">
              Watch until timer finishes to unlock reward.
            </span>
          )}

          <button
            type="button"
            disabled={remaining > 0}
            onClick={onFinish}
            data-testid="ad-claim-btn"
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              remaining === 0
                ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 cursor-pointer'
                : 'bg-stone-800 text-stone-500 cursor-not-allowed'
            }`}
          >
            {remaining > 0
              ? `Wait ${remaining}s...`
              : isRewarded
              ? 'Claim Reward'
              : 'Continue Game'}
          </button>
        </div>
      </div>
    </div>
  );
};
