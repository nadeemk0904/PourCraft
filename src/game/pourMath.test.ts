import test from 'node:test';
import assert from 'node:assert/strict';
import { computePourGeometry } from './pourMath';

const ARENA = { left: 0, top: 0, width: 1000, height: 600 };

test('pouring right places rotated right lip onto target bottle mouth', () => {
  const from = { left: 200, top: 200, width: 90, height: 190 };
  const to = { left: 420, top: 200, width: 90, height: 190 };

  const geom = computePourGeometry({
    fromSvgRect: from,
    toSvgRect: to,
    arenaRect: ARENA,
    targetUnitsBefore: 0,
  });

  assert.equal(geom.direction, 'right');
  assert.equal(geom.originXPercent, 72);
  assert.equal(geom.angleDeg, 74);

  // Verify the translated lip lands on the target mouth rim (within 2px kiss offset)
  const finalLipX = from.left + (geom.originXPercent / 100) * from.width + geom.dx;
  const finalLipY = from.top + (geom.originYPercent / 100) * from.height + geom.dy;
  const expectedMouthX = to.left + 0.48 * to.width;
  const expectedMouthY = to.top + 0.10 * to.height - 2;

  assert.ok(Math.abs(finalLipX - expectedMouthX) < 0.01);
  assert.ok(Math.abs(finalLipY - expectedMouthY) < 0.01);
  assert.ok(geom.streamBottomY > geom.streamTopY + 80);
});

test('pouring left places rotated left lip onto target bottle mouth', () => {
  const from = { left: 520, top: 200, width: 90, height: 190 };
  const to = { left: 200, top: 200, width: 90, height: 190 };

  const geom = computePourGeometry({
    fromSvgRect: from,
    toSvgRect: to,
    arenaRect: ARENA,
    targetUnitsBefore: 2,
  });

  assert.equal(geom.direction, 'left');
  assert.equal(geom.originXPercent, 28);
  assert.equal(geom.angleDeg, -74);

  const finalLipX = from.left + (geom.originXPercent / 100) * from.width + geom.dx;
  const expectedMouthX = to.left + 0.52 * to.width;
  assert.ok(Math.abs(finalLipX - expectedMouthX) < 0.01);
});

test('cross-row pouring computes exact vertical displacement to touch upper row mouth', () => {
  const fromRow2 = { left: 300, top: 410, width: 90, height: 190 };
  const toRow1 = { left: 450, top: 150, width: 90, height: 190 };

  const geom = computePourGeometry({
    fromSvgRect: fromRow2,
    toSvgRect: toRow1,
    arenaRect: ARENA,
    targetUnitsBefore: 1,
  });

  assert.ok(geom.dy < -250, 'Bottle must travel upward to reach Row 1 mouth');
  assert.equal(geom.streamTopY, toRow1.top + 0.10 * toRow1.height);
});
