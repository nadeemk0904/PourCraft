import React, { useState } from 'react';
import { getCharacterById } from '../game/catalog';
import type { CharacterSkinId } from '../game/types';

interface CharacterAvatarProps {
  skinId: CharacterSkinId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-7 h-7',
  sm: 'w-10 h-10',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  skinId,
  size = 'md',
  className = '',
}) => {
  const skin = getCharacterById(skinId);
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-stone-200 dark:border-slate-600 bg-stone-100 dark:bg-slate-800 ${SIZE_CLASSES[size]} ${className}`}
      style={{ boxShadow: `0 0 0 2px ${skin.accentColor}33` }}
    >
      {skin.image && !imgError ? (
        <img
          src={skin.image}
          alt={`${skin.name} — ${skin.title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-label={`${skin.name} portrait`}>
          <defs>
            <linearGradient id={`frost-bg-${skin.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" fill={`url(#frost-bg-${skin.id})`} />
          <circle cx="40" cy="34" r="16" fill="#fef3c7" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M22 72 C22 54 58 54 58 72" fill="#0369a1" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M24 30 C26 16 54 16 56 30 C48 24 32 24 24 30 Z" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2" />
          <circle cx="34" cy="34" r="2.2" fill="#0f172a" />
          <circle cx="46" cy="34" r="2.2" fill="#0f172a" />
          <path d="M35 42 Q40 46 45 42" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
          <polygon points="40,8 43,14 40,20 37,14" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
        </svg>
      )}
    </div>
  );
};
