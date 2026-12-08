export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PourGeometry {
  direction: 'left' | 'right';
  originXPercent: number; // 72 when pouring right, 28 when pouring left
  originYPercent: number; // 10 (glass mouth rim)
  dx: number;
  dy: number;
  angleDeg: number;
  // Stream coordinates relative to arena container
  streamX: number;
  streamTopY: number;
  streamBottomY: number;
}

/**
 * Computes exact CSS transform (translate3d + rotate around the bottle's pouring lip)
 * so the source bottle's tilted glass mouth physically touches the target bottle's mouth rim,
 * along with the liquid stream coordinates inside the arena container.
 */
export function computePourGeometry(params: {
  fromSvgRect: RectBox;
  toSvgRect: RectBox;
  arenaRect: RectBox;
  targetUnitsBefore: number;
  capacity?: number;
}): PourGeometry {
  const { fromSvgRect, toSvgRect, arenaRect, targetUnitsBefore, capacity = 4 } = params;

  const fromCenterX = fromSvgRect.left + fromSvgRect.width * 0.5;
  const toCenterX = toSvgRect.left + toSvgRect.width * 0.5;

  // Pour clockwise (right lip touches target mouth) if target is to the right or directly aligned
  const pouringRight = toCenterX >= fromCenterX;
  const direction: 'left' | 'right' = pouringRight ? 'right' : 'left';

  // Pouring lip point on source SVG (viewBox 0 0 90 190, mouth rim sits at y ≈ 19/190 = 10%, lip edges at 28% / 72%)
  const originXPercent = pouringRight ? 72 : 28;
  const originYPercent = 10;

  const srcLipX = fromSvgRect.left + (originXPercent / 100) * fromSvgRect.width;
  const srcLipY = fromSvgRect.top + (originYPercent / 100) * fromSvgRect.height;

  // Target mouth contact point (center-rim of target bottle's glass mouth, slightly toward incoming side so rims kiss)
  const targetMouthX = toSvgRect.left + (pouringRight ? 0.48 : 0.52) * toSvgRect.width;
  const targetMouthY = toSvgRect.top + 0.10 * toSvgRect.height;

  // Because rotate() pivots around (originXPercent, originYPercent), translate3d(dx, dy)
  // places the rotated pouring lip directly on top of (targetMouthX, targetMouthY)
  const dx = targetMouthX - srcLipX;
  const dy = targetMouthY - srcLipY - 2; // 2px kiss above glass rim
  const angleDeg = pouringRight ? 74 : -74;

  // Liquid stream falls straight from the touching mouth down to the receiving bottle's current liquid surface
  const streamX = toCenterX - arenaRect.left;
  const streamTopY = targetMouthY - arenaRect.top;

  // Inside viewBox 0..190, liquid spans y=42 (~22%) to y=170 (~89.5%)
  const liquidTopFrac = 0.22;
  const liquidBottomFrac = 0.895;
  const fillFraction = Math.max(0, Math.min(1, targetUnitsBefore / capacity));
  const surfaceFrac = liquidBottomFrac - fillFraction * (liquidBottomFrac - liquidTopFrac);
  const streamBottomY = toSvgRect.top + surfaceFrac * toSvgRect.height - arenaRect.top;

  return {
    direction,
    originXPercent,
    originYPercent,
    dx,
    dy,
    angleDeg,
    streamX,
    streamTopY,
    streamBottomY: Math.max(streamTopY + 14, streamBottomY),
  };
}
