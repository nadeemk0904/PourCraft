import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOTTLE_CAPACITY,
  TOTAL_CAMPAIGN_LEVELS,
  calculateLevelCoins,
  calculateLevelScore,
  canPour,
  executePour,
  findHintMove,
  formatCountdown,
  generateDailyChallengeLevel,
  generateLevel,
  generateTutorialLevel,
  getDailyChallengeInfo,
  hasAnyValidMove,
  isBottleSolved,
  isPuzzleWon,
  shouldShowInterstitialAd,
  shuffleUncompletedBottles,
} from './engine';

test('tutorial level solves cleanly following guided steps', () => {
  const tut = generateTutorialLevel();
  assert.equal(tut.levelNumber, 0);
  assert.equal(tut.tutorialSteps?.length, 3);
  let state = tut.bottles;
  for (const step of tut.tutorialSteps!) {
    assert.equal(canPour(state, step.from, step.to), true);
    const res = executePour(state, step.from, step.to);
    assert.ok(res);
    state = res.nextBottles;
  }
  assert.equal(isPuzzleWon(state), true);
});

test('pour rules enforce matching top color, capacity, and multi-unit pours', () => {
  const bottles = [
    [0, 1, 1],
    [2, 1],
    [2, 2, 2, 2],
    [],
  ];
  // Can pour 2 units of color 1 from bottle 0 into bottle 1 (space = 2)
  assert.equal(canPour(bottles, 0, 1), true);
  const res = executePour(bottles, 0, 1);
  assert.ok(res);
  assert.equal(res.count, 2);
  assert.equal(res.color, 1);
  assert.deepEqual(res.nextBottles[0], [0]);
  assert.deepEqual(res.nextBottles[1], [2, 1, 1, 1]);

  // Cannot pour into full bottle
  assert.equal(canPour(bottles, 0, 2), false);
  // Cannot pour mismatched colors
  assert.equal(canPour(bottles, 2, 0), false);
  // Cannot pour into self
  assert.equal(canPour(bottles, 0, 0), false);
  // Can pour into empty bottle
  assert.equal(canPour(bottles, 0, 3), true);
});

test('350 campaign levels generate deterministically with valid color counts', () => {
  assert.equal(TOTAL_CAMPAIGN_LEVELS, 350);
  const sampleLevels = [1, 2, 5, 25, 100, 200, 300, 350];
  for (const lvl of sampleLevels) {
    const a = generateLevel(lvl);
    const b = generateLevel(lvl);
    assert.deepEqual(a.bottles, b.bottles, `Level ${lvl} must be deterministic`);

    // Verify exact 4 units per color
    const counts = new Map<number, number>();
    for (const tube of a.bottles) {
      assert.ok(tube.length <= BOTTLE_CAPACITY);
      for (const c of tube) {
        counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
    assert.equal(counts.size, a.colorCount);
    for (const [, qty] of counts.entries()) {
      assert.equal(qty, BOTTLE_CAPACITY, `Level ${lvl} must have exactly 4 units per color`);
    }
    assert.equal(hasAnyValidMove(a.bottles), true);
    assert.equal(isPuzzleWon(a.bottles), false);
  }
});

test('BFS hint solver returns legal moves and solves early levels completely', () => {
  const level1 = generateLevel(1);
  let state = level1.bottles;
  let steps = 0;
  while (!isPuzzleWon(state) && steps < 40) {
    const hint = findHintMove(state);
    assert.ok(hint, `Expected valid hint on step ${steps}`);
    assert.equal(canPour(state, hint.from, hint.to), true);
    const res = executePour(state, hint.from, hint.to);
    assert.ok(res);
    state = res.nextBottles;
    steps++;
  }
  assert.equal(isPuzzleWon(state), true, 'Level 1 should solve via hints');
});

test('interstitial ads begin at level 5 and respect adsRemoved flag', () => {
  assert.equal(shouldShowInterstitialAd(1, false), false);
  assert.equal(shouldShowInterstitialAd(4, false), false);
  assert.equal(shouldShowInterstitialAd(5, false), true);
  assert.equal(shouldShowInterstitialAd(350, false), true);
  assert.equal(shouldShowInterstitialAd(20, true), false);
});

test('daily challenge is deterministic per UTC date and computes reset countdown', () => {
  const fixedDate = new Date('2026-12-07T14:30:00Z');
  const info = getDailyChallengeInfo(fixedDate);
  assert.equal(info.dateKey, '2026-12-07');
  assert.equal(formatCountdown(info.msUntilReset), '09:30:00');
  const dailyA = generateDailyChallengeLevel(fixedDate);
  const dailyB = generateDailyChallengeLevel(new Date('2026-12-07T23:59:00Z'));
  assert.deepEqual(dailyA.bottles, dailyB.bottles);
});

test('scoring, coin rewards, and shuffle preserve invariants', () => {
  assert.ok(calculateLevelScore(10, 12, 18, 25, false) > calculateLevelScore(10, 30, 18, 120, false));
  assert.equal(calculateLevelCoins(1, 10, 12, true), 250);

  const mixed = [
    [0, 0, 0, 0], // solved bottle must remain untouched
    [1, 2, 1, 2],
    [2, 1, 2, 1],
    [],
  ];
  const shuffled = shuffleUncompletedBottles(mixed, 4, 12345);
  assert.equal(isBottleSolved(shuffled[0]), true);
  assert.deepEqual(shuffled[0], [0, 0, 0, 0]);
  assert.equal(shuffled[3].length, 0);
});
