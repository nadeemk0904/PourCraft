import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_PROFILE,
  PLAY_STORE_PACKS,
  applyStorePackToProfile,
} from './catalog.ts';

test('coin packs grant exact coin totals without altering unrelated inventory', () => {
  const chest = PLAY_STORE_PACKS.find((p) => p.sku === 'pourcraft_coins_1500');
  assert.ok(chest);
  const next = applyStorePackToProfile(DEFAULT_PROFILE, chest);
  assert.equal(next.coins, DEFAULT_PROFILE.coins + 1500);
  assert.equal(next.adsRemoved, DEFAULT_PROFILE.adsRemoved);
  assert.deepEqual(next.powerUps, DEFAULT_PROFILE.powerUps);
});

test('token bundles grant both coins and all included power-up tokens', () => {
  const starter = PLAY_STORE_PACKS.find((p) => p.sku === 'pourcraft_bundle_starter');
  assert.ok(starter);
  const next = applyStorePackToProfile(DEFAULT_PROFILE, starter);
  assert.equal(next.coins, DEFAULT_PROFILE.coins + 1200);
  assert.equal(next.powerUps.hint, DEFAULT_PROFILE.powerUps.hint + 5);
  assert.equal(next.powerUps.undo, DEFAULT_PROFILE.powerUps.undo + 5);
  assert.equal(next.powerUps.extraBottle, DEFAULT_PROFILE.powerUps.extraBottle + 2);
  assert.equal(next.powerUps.shuffle, DEFAULT_PROFILE.powerUps.shuffle + 2);
});

test('ad-free pass sets adsRemoved permanently and grants bonus coins', () => {
  const pass = PLAY_STORE_PACKS.find((p) => p.sku === 'pourcraft_ad_free_pass');
  assert.ok(pass);
  const next = applyStorePackToProfile(DEFAULT_PROFILE, pass);
  assert.equal(next.adsRemoved, true);
  assert.equal(next.coins, DEFAULT_PROFILE.coins + 500);
});
