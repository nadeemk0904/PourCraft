import type { PlayStorePackItem } from '../game/types';

export const GOOGLE_PLAY_BILLING_METHOD = 'https://play.google.com/billing';

interface DigitalGoodsPrice {
  currency: string;
  value: string;
}

interface DigitalGoodsItemDetails {
  itemId: string;
  title: string;
  price: DigitalGoodsPrice;
  description?: string;
}

interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

interface DigitalGoodsService {
  getDetails(itemIds: string[]): Promise<DigitalGoodsItemDetails[]>;
  listPurchases(): Promise<DigitalGoodsPurchaseDetails[]>;
  consume(purchaseToken: string): Promise<void>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsService | null>;
  }
}

export interface PlayBillingResult {
  status: 'purchased' | 'cancelled' | 'use_sandbox_sheet' | 'error';
  mode?: 'google_play' | 'sandbox';
  purchaseToken?: string;
  message?: string;
}

let cachedServicePromise: Promise<DigitalGoodsService | null> | null = null;

export async function getPlayBillingService(): Promise<DigitalGoodsService | null> {
  if (typeof window === 'undefined' || typeof window.getDigitalGoodsService !== 'function') {
    return null;
  }
  if (!cachedServicePromise) {
    cachedServicePromise = window
      .getDigitalGoodsService(GOOGLE_PLAY_BILLING_METHOD)
      .catch(() => null);
  }
  return cachedServicePromise;
}

/**
 * Queries localized Play Store prices when running inside an Android Trusted Web Activity (TWA).
 * Returns a map of sku -> formatted price string (e.g. "₹129" or "$2.49").
 */
export async function fetchLocalizedPlayPrices(
  packs: PlayStorePackItem[]
): Promise<{ isLivePlayBilling: boolean; prices: Record<string, string> }> {
  const prices: Record<string, string> = {};
  for (const pack of packs) {
    prices[pack.sku] = pack.priceInr;
  }

  const service = await getPlayBillingService();
  if (!service) {
    return { isLivePlayBilling: false, prices };
  }

  try {
    const details = await service.getDetails(packs.map((p) => p.sku));
    for (const item of details) {
      try {
        const formatted = new Intl.NumberFormat(undefined, {
          style: 'currency',
          currency: item.price.currency,
        }).format(Number(item.price.value));
        prices[item.itemId] = formatted;
      } catch {
        prices[item.itemId] = `${item.price.currency} ${item.price.value}`;
      }
    }
    return { isLivePlayBilling: true, prices };
  } catch {
    return { isLivePlayBilling: false, prices };
  }
}

/**
 * Initiates a Google Play Billing purchase via the W3C Payment Request + Digital Goods API
 * when running in an Android Play Store TWA. Outside Play Store (browser / preview),
 * returns `use_sandbox_sheet` so the app opens the interactive Play Billing preview sheet.
 */
export async function startPlayStorePurchase(pack: PlayStorePackItem): Promise<PlayBillingResult> {
  const service = await getPlayBillingService();
  if (!service || typeof window === 'undefined' || typeof window.PaymentRequest === 'undefined') {
    return { status: 'use_sandbox_sheet' };
  }

  try {
    const paymentMethods: PaymentMethodData[] = [
      {
        supportedMethods: GOOGLE_PLAY_BILLING_METHOD,
        data: { sku: pack.sku },
      },
    ];

    const paymentDetails: PaymentDetailsInit = {
      total: {
        label: pack.name,
        amount: { currency: 'INR', value: '0' },
      },
    };

    const request = new PaymentRequest(paymentMethods, paymentDetails);
    const response = await request.show();
    const details = (response.details ?? {}) as { token?: string; purchaseToken?: string };
    const purchaseToken = details.token || details.purchaseToken || '';

    if (pack.consumable && purchaseToken) {
      await service.consume(purchaseToken).catch(() => {});
    }

    await response.complete('success');
    return { status: 'purchased', mode: 'google_play', purchaseToken };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('abort') || msg.toLowerCase().includes('cancel')) {
      return { status: 'cancelled' };
    }
    return { status: 'error', message: msg || 'Google Play Billing request failed.' };
  }
}

/**
 * Restores non-consumable Google Play purchases (such as the permanent Ad-Free Pass).
 */
export async function restoreGooglePlayPurchases(): Promise<{
  isLivePlayBilling: boolean;
  ownedSkus: string[];
}> {
  const service = await getPlayBillingService();
  if (!service) {
    return { isLivePlayBilling: false, ownedSkus: [] };
  }
  try {
    const purchases = await service.listPurchases();
    return {
      isLivePlayBilling: true,
      ownedSkus: purchases.map((p) => p.itemId),
    };
  } catch {
    return { isLivePlayBilling: true, ownedSkus: [] };
  }
}
