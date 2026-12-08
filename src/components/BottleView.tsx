import React from 'react';
import { BOTTLE_CAPACITY, isBottleSolved } from '../game/engine';
import type { Bottle, BottleSkinId, LiquidColorSpec, PourAnimationState } from '../game/types';

interface BottleViewProps {
  index: number;
  bottle: Bottle;
  palette: LiquidColorSpec[];
  skin: BottleSkinId;
  selected: boolean;
  isHintSource: boolean;
  isHintTarget: boolean;
  pourAnim?: PourAnimationState | null;
  showKeyHint?: boolean;
  showSymbols: boolean;
  compact?: boolean;
  disabled?: boolean;
  svgSlotRef?: (el: HTMLDivElement | null) => void;
  onClick?: () => void;
}

function getBottleGeometry(skin: BottleSkinId): {
  clipPathD: string;
  outlinePathD: string;
  neckPathD: string;
  liquidTopY: number;
  liquidBottomY: number;
} {
  switch (skin) {
    case 'crystal':
      return {
        clipPathD: 'M24 34 L66 34 L72 52 L72 152 L60 172 L30 172 L18 152 L18 52 Z',
        outlinePathD: 'M26 16 L64 16 L64 26 L60 28 L66 34 L72 52 L72 152 L60 172 L30 172 L18 152 L18 52 L24 34 L30 28 L26 26 Z',
        neckPathD: 'M24 14 H66 V22 H24 Z',
        liquidTopY: 42,
        liquidBottomY: 170,
      };
    case 'alchemist':
      return {
        clipPathD: 'M32 34 L58 34 C60 54 76 68 76 112 C76 150 64 172 45 172 C26 172 14 150 14 112 C14 68 30 54 32 34 Z',
        outlinePathD: 'M28 16 H62 V24 H58 V34 C60 54 76 68 76 112 C76 150 64 172 45 172 C26 172 14 150 14 112 C14 68 30 54 32 34 V24 H28 Z',
        neckPathD: 'M26 14 H64 V23 H26 Z',
        liquidTopY: 46,
        liquidBottomY: 170,
      };
    case 'perfume':
      return {
        clipPathD: 'M24 44 L66 44 L72 56 L72 162 C72 168 68 172 62 172 L28 172 C22 172 18 168 18 162 L18 56 Z',
        outlinePathD: 'M30 16 H60 V28 H56 V44 L66 44 L72 56 L72 162 C72 168 68 172 62 172 L28 172 C22 172 18 168 18 162 L18 56 L24 44 L34 44 V28 H30 Z',
        neckPathD: 'M28 24 H62 V34 H28 Z',
        liquidTopY: 48,
        liquidBottomY: 170,
      };
    case 'bamboo':
      return {
        clipPathD: 'M23 32 H67 V76 Q71 84 67 92 V132 Q71 140 67 148 V162 C67 168 61 172 45 172 C29 172 23 168 23 162 V148 Q19 140 23 132 V92 Q19 84 23 76 Z',
        outlinePathD: 'M20 18 H70 V26 H67 V76 Q71 84 67 92 V132 Q71 140 67 148 V162 C67 168 61 172 45 172 C29 172 23 168 23 162 V148 Q19 140 23 132 V92 Q19 84 23 76 V26 H20 Z',
        neckPathD: 'M19 16 H71 V25 H19 Z',
        liquidTopY: 40,
        liquidBottomY: 170,
      };
    case 'chalice':
      return {
        clipPathD: 'M18 30 H72 L68 118 C67 140 57 148 45 148 C33 148 23 140 22 118 Z',
        outlinePathD: 'M15 22 H75 V30 H72 L68 118 C67 140 57 148 45 148 C33 148 23 140 22 118 L18 30 H15 Z',
        neckPathD: 'M14 20 H76 V28 H14 Z',
        liquidTopY: 36,
        liquidBottomY: 146,
      };
    case 'mineral':
      return {
        clipPathD: 'M33 27 H57 C62 34 71 42 71 54 V88 Q66 100 71 112 V158 C71 167 64 172 56 172 Q45 168 34 172 C26 172 19 167 19 158 V112 Q24 100 19 88 V54 C19 42 28 34 33 27 Z',
        outlinePathD: 'M31 15 H59 V24 H57 V27 C62 34 71 42 71 54 V88 Q66 100 71 112 V158 C71 167 64 172 56 172 Q45 168 34 172 C26 172 19 167 19 158 V112 Q24 100 19 88 V54 C19 42 28 34 33 27 V24 H31 Z',
        neckPathD: 'M30 20 H60 V26 H30 Z',
        liquidTopY: 44,
        liquidBottomY: 170,
      };
    case 'sodacan':
      return {
        clipPathD: 'M22 24 H68 L74 36 V158 L67 170 H23 L16 158 V36 Z',
        outlinePathD: 'M21 17 H69 V24 H68 L74 36 V158 L67 170 H23 L16 158 V36 L22 24 H21 Z',
        neckPathD: 'M20 17 H70 V24 H20 Z',
        liquidTopY: 38,
        liquidBottomY: 168,
      };
    case 'chiraag':
      return {
        clipPathD: 'M31 28 H59 C62 40 74 58 74 96 C74 128 62 146 45 146 C28 146 16 128 16 96 C16 58 28 40 31 28 Z',
        outlinePathD: 'M26 18 H64 V25 H59 V28 C62 40 74 58 74 96 C74 128 62 146 45 146 C28 146 16 128 16 96 C16 58 28 40 31 28 V25 H26 Z',
        neckPathD: 'M25 18 H65 V26 H25 Z',
        liquidTopY: 42,
        liquidBottomY: 145,
      };
    case 'classic':
    default:
      return {
        clipPathD: 'M23 30 H67 V150 C67 163 57 172 45 172 C33 172 23 163 23 150 Z',
        outlinePathD: 'M19 18 H71 V26 H67 V150 C67 163 57 172 45 172 C33 172 23 163 23 150 V26 H19 Z',
        neckPathD: 'M18 16 H72 V24 H18 Z',
        liquidTopY: 42,
        liquidBottomY: 170,
      };
  }
}

export const BottleView: React.FC<BottleViewProps> = ({
  index,
  bottle,
  palette,
  skin,
  selected,
  isHintSource,
  isHintTarget,
  pourAnim = null,
  showKeyHint = true,
  showSymbols,
  compact = false,
  disabled = false,
  svgSlotRef,
  onClick,
}) => {
  const isPouringOut = pourAnim?.from === index;
  const isReceiving = pourAnim?.to === index;
  const isActivelyPouring = isPouringOut && pourAnim?.stage === 'pouring';
  const isActivelyReceiving = isReceiving && pourAnim?.stage === 'pouring';

  const solved = isBottleSolved(bottle, BOTTLE_CAPACITY);
  const geom = getBottleGeometry(skin);
  const clipId = `bottle-clip-${skin}-${index}-${compact ? 'sm' : 'lg'}`;

  const totalH = geom.liquidBottomY - geom.liquidTopY;
  const unitH = totalH / BOTTLE_CAPACITY;

  const colorSummary =
    bottle.length === 0
      ? 'Empty'
      : bottle
          .map((c) => palette[c % palette.length]?.name ?? `Color ${c}`)
          .reverse()
          .join(', ');

  // Compute exact CSS transform for the inner animated SVG container.
  // Keeping the outer <button> & slotRef stationary ensures rock-solid bounding rects!
  let animatedStyle: React.CSSProperties | undefined;
  let idleMotionClass = 'transition-transform duration-200 ease-out';

  if (isPouringOut && pourAnim) {
    const isAtTarget = pourAnim.stage === 'moving' || pourAnim.stage === 'pouring';
    animatedStyle = {
      transformOrigin: `${pourAnim.originXPercent}% ${pourAnim.originYPercent}%`,
      transform: isAtTarget
        ? `translate3d(${pourAnim.dx}px, ${pourAnim.dy}px, 0) rotate(${pourAnim.angleDeg}deg)`
        : 'translate3d(0px, 0px, 0) rotate(0deg)',
      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
    idleMotionClass = '';
  } else if (selected) {
    idleMotionClass = 'transition-transform duration-200 ease-out -translate-y-4 scale-[1.03]';
  } else if (isReceiving) {
    idleMotionClass = 'transition-transform duration-200 ease-out';
  } else {
    idleMotionClass = 'transition-transform duration-200 ease-out group-hover:-translate-y-1.5';
  }

  // During active pouring stage, show smooth visual drain in source and smooth fill rise in target
  const displayBottle = bottle;
  const drainingFromSlot =
    isActivelyPouring && pourAnim ? Math.max(0, bottle.length - pourAnim.count) : bottle.length;
  const incomingSpec =
    isActivelyReceiving && pourAnim ? palette[pourAnim.color % palette.length] : null;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      data-testid={`bottle-${index}`}
      data-selected={selected ? 'true' : 'false'}
      data-solved={solved ? 'true' : 'false'}
      data-pouring={isPouringOut ? pourAnim?.stage : 'idle'}
      aria-label={`Bottle ${index + 1}${solved ? ' (Complete)' : ''}: ${colorSummary}`}
      className={`group relative flex flex-col items-center justify-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-2xl cursor-pointer select-none ${
        compact ? 'w-[68px] h-[142px]' : 'w-[78px] h-[164px] sm:w-[92px] sm:h-[194px]'
      } ${isPouringOut ? 'z-40' : isReceiving ? 'z-30' : 'z-10'}`}
    >
      {/* Hint / Tutorial Callout Pointer */}
      {(isHintSource || isHintTarget) && !isPouringOut && (
        <span
          aria-hidden="true"
          className={`absolute -top-6 z-20 px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-tight shadow-sm whitespace-nowrap ${
            isHintSource
              ? 'bg-amber-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {isHintSource ? 'Pour' : 'Here'}
        </span>
      )}

      {/* Stationary SVG Slot Reference Box (measured cleanly without transform offsets) */}
      <div
        ref={svgSlotRef}
        className="relative w-full flex-1 flex items-center justify-center"
      >
        {/* Animated Bottle Vessel Layer */}
        <div
          style={animatedStyle}
          className={`w-full h-full will-change-transform ${idleMotionClass}`}
        >
          <svg
            viewBox="0 0 90 190"
            className={`w-full h-full overflow-visible transition-shadow ${
              selected && !isPouringOut
                ? 'drop-shadow-[0_12px_16px_rgba(217,119,6,0.28)]'
                : isHintSource && !isPouringOut
                ? 'drop-shadow-[0_0_12px_rgba(217,119,6,0.65)]'
                : isHintTarget && !isReceiving
                ? 'drop-shadow-[0_0_12px_rgba(16,185,129,0.65)]'
                : solved
                ? 'drop-shadow-[0_6px_14px_rgba(16,185,129,0.48)]'
                : 'drop-shadow-sm'
            }`}
          >
            <defs>
              <clipPath id={clipId}>
                <path d={geom.clipPathD} />
              </clipPath>
              {showSymbols && (
                <>
                  {/* 0: Diagonal Stripes */}
                  <pattern id={`${clipId}-pat-0`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="3" />
                  </pattern>
                  {/* 1: Polka Dots */}
                  <pattern id={`${clipId}-pat-1`} width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="5" cy="5" r="2.1" fill="#ffffff" fillOpacity="0.36" />
                  </pattern>
                  {/* 2: Horizontal Bars */}
                  <pattern id={`${clipId}-pat-2`} width="8" height="7" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="3.5" x2="8" y2="3.5" stroke="#000000" strokeOpacity="0.22" strokeWidth="2.2" />
                  </pattern>
                  {/* 3: Crosshatch */}
                  <pattern id={`${clipId}-pat-3`} width="9" height="9" patternUnits="userSpaceOnUse">
                    <path d="M0 0 L9 9 M9 0 L0 9" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="1.4" />
                  </pattern>
                  {/* 4: Vertical Bars */}
                  <pattern id={`${clipId}-pat-4`} width="8" height="8" patternUnits="userSpaceOnUse">
                    <line x1="4" y1="0" x2="4" y2="8" stroke="#ffffff" strokeOpacity="0.32" strokeWidth="2.4" />
                  </pattern>
                  {/* 5: Hollow Rings */}
                  <pattern id={`${clipId}-pat-5`} width="12" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="6" cy="6" r="3.4" fill="none" stroke="#ffffff" strokeOpacity="0.36" strokeWidth="1.4" />
                  </pattern>
                  {/* 6: Reverse Diagonal */}
                  <pattern id={`${clipId}-pat-6`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff" strokeOpacity="0.34" strokeWidth="3" />
                  </pattern>
                  {/* 7: Checker Squares */}
                  <pattern id={`${clipId}-pat-7`} width="10" height="10" patternUnits="userSpaceOnUse">
                    <rect x="0" y="0" width="5" height="5" fill="#000000" fillOpacity="0.18" />
                    <rect x="5" y="5" width="5" height="5" fill="#000000" fillOpacity="0.18" />
                  </pattern>
                  {/* 8: Diamond Lattice */}
                  <pattern id={`${clipId}-pat-8`} width="12" height="12" patternUnits="userSpaceOnUse">
                    <path d="M6 1 L11 6 L6 11 L1 6 Z" fill="none" stroke="#ffffff" strokeOpacity="0.36" strokeWidth="1.3" />
                  </pattern>
                  {/* 9: Chevron Waves */}
                  <pattern id={`${clipId}-pat-9`} width="12" height="8" patternUnits="userSpaceOnUse">
                    <path d="M0 6 L6 2 L12 6" fill="none" stroke="#000000" strokeOpacity="0.24" strokeWidth="1.8" />
                  </pattern>
                  {/* 10: Plus Grid */}
                  <pattern id={`${clipId}-pat-10`} width="11" height="11" patternUnits="userSpaceOnUse">
                    <path d="M5.5 2.5 V8.5 M2.5 5.5 H8.5" stroke="#ffffff" strokeOpacity="0.38" strokeWidth="1.5" />
                  </pattern>
                  {/* 11: Micro Dots */}
                  <pattern id={`${clipId}-pat-11`} width="7" height="7" patternUnits="userSpaceOnUse">
                    <circle cx="3.5" cy="3.5" r="1.2" fill="#000000" fillOpacity="0.26" />
                  </pattern>
                </>
              )}
            </defs>

            {/* Chalice Stem & Foot */}
            {skin === 'chalice' && (
              <g>
                <rect x="41" y="147" width="8" height="24" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="2" />
                <ellipse cx="45" cy="173" rx="22" ry="5" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
              </g>
            )}

            {/* Genie's Chiraag Ornate Golden Handle, Curved Spout & Carved Pedestal */}
            {skin === 'chiraag' && (
              <g>
                {/* Sweeping Left Coiled Handle */}
                <path
                  d="M22 66 C5 62 4 108 20 114 C13 106 13 78 21 75"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 66 C5 62 4 108 20 114"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {/* Curved Arabian Lamp Spout Flare on Right Shoulder */}
                <path
                  d="M66 56 C78 50 84 38 84 28 C78 33 74 40 62 44 Z"
                  fill="#f59e0b"
                  stroke="#78350f"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {/* Carved Pedestal Stem & Flared Foot */}
                <path
                  d="M35 145 H55 L52 162 L65 170 V174 H25 V170 L38 162 Z"
                  fill="#f59e0b"
                  stroke="#78350f"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <ellipse cx="45" cy="153" rx="11" ry="3.2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
              </g>
            )}

            {/* Transparent Soda Can Pull-Tab Silhouette */}
            {skin === 'sodacan' && (
              <g>
                <ellipse
                  cx="49"
                  cy="14.5"
                  rx="7"
                  ry="2.6"
                  fill="#cbd5e1"
                  stroke="#475569"
                  strokeWidth="1.6"
                />
                <ellipse cx="50.5" cy="14.5" rx="2.8" ry="1.1" fill="#f8fafc" />
              </g>
            )}

            {/* Glass interior backdrop */}
            <path
              d={geom.outlinePathD}
              className="fill-white/55 dark:fill-slate-900/55"
            />

            {/* Clipped Liquid Layers */}
            <g clipPath={`url(#${clipId})`}>
              {/* Stationary / Remaining Liquid Layers */}
              {displayBottle.slice(0, drainingFromSlot).map((colorId, slotIdx) => {
                const spec = palette[colorId % palette.length];
                const layerBottom = geom.liquidBottomY - slotIdx * unitH;
                const layerTop = layerBottom - unitH;
                const isTopLayer = slotIdx === drainingFromSlot - 1;
                const sameAbove = !isTopLayer && displayBottle[slotIdx + 1] === colorId;

                return (
                  <g key={`${slotIdx}-${colorId}`}>
                    <rect
                      x="10"
                      y={layerTop - 0.8}
                      width="70"
                      height={unitH + 1.6}
                      fill={spec.fill}
                    />
                    {showSymbols && (
                      <rect
                        x="10"
                        y={layerTop - 0.8}
                        width="70"
                        height={unitH + 1.6}
                        fill={`url(#${clipId}-pat-${colorId % 12})`}
                      />
                    )}
                    <rect
                      x="22"
                      y={layerTop}
                      width="9"
                      height={unitH}
                      fill={spec.highlight}
                      fillOpacity="0.28"
                    />
                    <rect
                      x="57"
                      y={layerTop}
                      width="12"
                      height={unitH}
                      fill={spec.shadow}
                      fillOpacity="0.22"
                    />
                    {!sameAbove && (
                      <ellipse
                        cx="45"
                        cy={layerTop + 1}
                        rx="27"
                        ry={isTopLayer ? 4.2 : 2.2}
                        fill={spec.highlight}
                        fillOpacity={isTopLayer ? 0.72 : 0.35}
                      />
                    )}
                    {showSymbols && !sameAbove && !isTopLayer && (
                      <line
                        x1="14"
                        y1={layerTop}
                        x2="76"
                        y2={layerTop}
                        stroke="#ffffff"
                        strokeOpacity="0.85"
                        strokeWidth="1.8"
                      />
                    )}
                    {showSymbols && (
                      <g>
                        <circle
                          cx="45"
                          cy={layerTop + unitH * 0.52}
                          r="9.5"
                          fill="#111827"
                          fillOpacity="0.68"
                          stroke="#ffffff"
                          strokeOpacity="0.88"
                          strokeWidth="1.2"
                        />
                        <text
                          x="45"
                          y={layerTop + unitH * 0.52 + 4.4}
                          textAnchor="middle"
                          fontSize="12.5"
                          fontWeight="800"
                          fill="#ffffff"
                        >
                          {spec.symbol}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Contiguous Draining Liquid Block (shrinks seamlessly as one solid mass during active pour) */}
              {isActivelyPouring && drainingFromSlot < displayBottle.length && (() => {
                const drainBlockBottom = geom.liquidBottomY - drainingFromSlot * unitH;
                const drainCount = displayBottle.length - drainingFromSlot;
                const drainColorId = displayBottle[drainingFromSlot];
                const drainSpec = palette[drainColorId % palette.length];
                const drainHeight = drainCount * unitH;
                const drainTop = drainBlockBottom - drainHeight;

                return (
                  <g
                    style={{
                      transformOrigin: `45px ${drainBlockBottom}px`,
                      animation: 'liquidDrainOut 310ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                    }}
                  >
                    <rect
                      x="10"
                      y={drainTop - 0.8}
                      width="70"
                      height={drainHeight + 1.6}
                      fill={drainSpec.fill}
                    />
                    {showSymbols && (
                      <rect
                        x="10"
                        y={drainTop - 0.8}
                        width="70"
                        height={drainHeight + 1.6}
                        fill={`url(#${clipId}-pat-${drainColorId % 12})`}
                      />
                    )}
                    <rect
                      x="22"
                      y={drainTop}
                      width="9"
                      height={drainHeight}
                      fill={drainSpec.highlight}
                      fillOpacity="0.28"
                    />
                    <rect
                      x="57"
                      y={drainTop}
                      width="12"
                      height={drainHeight}
                      fill={drainSpec.shadow}
                      fillOpacity="0.22"
                    />
                    <ellipse
                      cx="45"
                      cy={drainTop + 1}
                      rx="27"
                      ry="4.2"
                      fill={drainSpec.highlight}
                      fillOpacity="0.72"
                    />
                  </g>
                );
              })()}

              {/* Rising Incoming Liquid inside Receiving Bottle during active pour */}
              {isActivelyReceiving && pourAnim && incomingSpec && (
                <g>
                  {(() => {
                    const fillBottom = geom.liquidBottomY - bottle.length * unitH;
                    const fillHeight = pourAnim.count * unitH;
                    const fillTop = fillBottom - fillHeight;
                    return (
                      <g
                        style={{
                          transformOrigin: `45px ${fillBottom}px`,
                          animation: 'liquidRiseIn 310ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                        }}
                      >
                        <rect
                          x="10"
                          y={fillTop - 0.8}
                          width="70"
                          height={fillHeight + 1.6}
                          fill={incomingSpec.fill}
                        />
                        {showSymbols && (
                          <rect
                            x="10"
                            y={fillTop - 0.8}
                            width="70"
                            height={fillHeight + 1.6}
                            fill={`url(#${clipId}-pat-${pourAnim.color % 12})`}
                          />
                        )}
                        <rect
                          x="22"
                          y={fillTop}
                          width="9"
                          height={fillHeight}
                          fill={incomingSpec.highlight}
                          fillOpacity="0.28"
                        />
                        <ellipse
                          cx="45"
                          cy={fillTop + 1}
                          rx="27"
                          ry="4.2"
                          fill={incomingSpec.highlight}
                          fillOpacity="0.78"
                        />
                      </g>
                    );
                  })()}
                </g>
              )}

              {/* Subtle shimmer bubbles when receiving or solved */}
              {(isActivelyReceiving || solved) && (bottle.length > 0 || isActivelyReceiving) && (
                <g className="animate-bubble-rise" aria-hidden="true">
                  <circle cx="38" cy={geom.liquidBottomY - 26} r="2.5" fill="#ffffff" fillOpacity="0.75" />
                  <circle cx="52" cy={geom.liquidBottomY - 48} r="1.8" fill="#ffffff" fillOpacity="0.65" />
                  <circle cx="44" cy={geom.liquidBottomY - 70} r="2.2" fill="#ffffff" fillOpacity="0.7" />
                </g>
              )}
            </g>

            {/* Glass Specular Reflection */}
            <path
              d="M28 48 L28 144"
              stroke="#ffffff"
              strokeOpacity="0.52"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M34 54 L34 86"
              stroke="#ffffff"
              strokeOpacity="0.3"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Brass / Gold Ring Accent for Atelier Perfume, Royal Chalice & Genie's Chiraag */}
            {(skin === 'perfume' || skin === 'chalice' || skin === 'chiraag') && (
              <path
                d={geom.neckPathD}
                fill="#d97706"
                fillOpacity="0.9"
                stroke="#92400e"
                strokeWidth="1.8"
              />
            )}

            {/* Bisleri-style Mineral Water Bottle Grip Ribs & Teal Collar Ring */}
            {skin === 'mineral' && (
              <g aria-hidden="true">
                <path
                  d={geom.neckPathD}
                  fill="#0d9488"
                  fillOpacity="0.92"
                  stroke="#115e59"
                  strokeWidth="1.6"
                />
                {[60, 72, 84, 124, 136, 148].map((ry) => (
                  <line
                    key={ry}
                    x1="22"
                    y1={ry}
                    x2="68"
                    y2={ry}
                    stroke="#ffffff"
                    strokeOpacity="0.45"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                ))}
                {/* Subtle embossed waist label band */}
                <rect
                  x="21"
                  y="93"
                  width="48"
                  height="16"
                  rx="3"
                  fill="#0d9488"
                  fillOpacity="0.16"
                  stroke="#0f766e"
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
              </g>
            )}

            {/* Transparent Soda Can Aluminum Rims & Frosted Classic Wave Etch */}
            {skin === 'sodacan' && (
              <g aria-hidden="true">
                {/* Brushed silver top rim */}
                <path
                  d={geom.neckPathD}
                  fill="#cbd5e1"
                  fillOpacity="0.92"
                  stroke="#475569"
                  strokeWidth="1.6"
                />
                <line x1="25" y1="20.5" x2="65" y2="20.5" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.4" />
                {/* Brushed silver bottom heel */}
                <path
                  d="M18 161 H72 L67 170 H23 Z"
                  fill="#cbd5e1"
                  fillOpacity="0.82"
                  stroke="#475569"
                  strokeWidth="1.4"
                />
                {/* Iconic frosted curved beverage wave etched on clear can */}
                <path
                  d="M18 96 Q34 80 48 96 T72 90"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.58"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Genie's Chiraag Golden Filigree Belly Bands */}
            {skin === 'chiraag' && (
              <g aria-hidden="true">
                <path
                  d="M24 48 Q45 55 66 48"
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M23 130 Q45 138 67 130"
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Bottle Glass Outline */}
            <path
              d={geom.outlinePathD}
              fill="none"
              strokeWidth={(selected && !isPouringOut) || (isHintSource && !isPouringOut) || (isHintTarget && !isReceiving) ? 3.2 : 2.4}
              strokeLinejoin="round"
              className={
                selected && !isPouringOut
                  ? 'stroke-amber-600 dark:stroke-amber-400'
                  : isHintSource && !isPouringOut
                  ? 'stroke-amber-500'
                  : isHintTarget && !isReceiving
                  ? 'stroke-emerald-500'
                  : solved
                  ? 'stroke-emerald-600/90 dark:stroke-emerald-400/90'
                  : 'stroke-stone-700/75 dark:stroke-slate-300/75'
              }
            />

            {/* Skin-Matched Cap / Lid / Cork Stopper when Bottle is Solved */}
            {solved && (
              skin === 'mineral' ? (
                <g>
                  <rect x="30" y="6" width="30" height="12" rx="3" fill="#0d9488" stroke="#115e59" strokeWidth="2" />
                  <line x1="36" y1="8" x2="36" y2="16" stroke="#99f6e4" strokeOpacity="0.6" strokeWidth="1.4" />
                  <line x1="45" y1="8" x2="45" y2="16" stroke="#99f6e4" strokeOpacity="0.6" strokeWidth="1.4" />
                  <line x1="54" y1="8" x2="54" y2="16" stroke="#99f6e4" strokeOpacity="0.6" strokeWidth="1.4" />
                </g>
              ) : skin === 'sodacan' ? (
                <g>
                  <rect x="24" y="10" width="42" height="8" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.8" />
                  <circle cx="45" cy="14" r="2.2" fill="#fecaca" />
                </g>
              ) : skin === 'chiraag' ? (
                <g>
                  <path
                    d="M28 19 Q45 4 62 19 Z"
                    fill="#f59e0b"
                    stroke="#78350f"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle cx="45" cy="6" r="3.4" fill="#fde68a" stroke="#78350f" strokeWidth="1.6" />
                </g>
              ) : (
                <g>
                  <path
                    d="M31 6 H59 L56 20 H34 Z"
                    fill="#b45309"
                    stroke="#78350f"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <line x1="36" y1="11" x2="54" y2="11" stroke="#fde68a" strokeOpacity="0.45" strokeWidth="1.5" />
                </g>
              )
            )}
          </svg>
        </div>

        {/* Subtle Ground Contact Shadow (Emerald tint when bottle is filled/solved) */}
        {!compact && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-10 sm:w-12 rounded-full blur-[2.5px] transition-all duration-200 ${
              solved
                ? 'bg-emerald-500/55 dark:bg-emerald-400/55'
                : 'bg-stone-900/15 dark:bg-black/40'
            } ${
              isPouringOut
                ? 'opacity-0 scale-50'
                : selected
                ? 'opacity-50 scale-75'
                : 'opacity-100 scale-100'
            }`}
          />
        )}
      </div>
    </button>
  );
};
