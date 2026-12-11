import React from 'react';
import { Song } from '../types';

interface ArtworkThumbProps {
  song: Song;
  size?: 'md' | 'lg';
}

const PALETTES = [
  { bg: '#2B1A12', ring: '#D9A441', accent: '#9B2226' },
  { bg: '#9B2226', ring: '#FFF7EA', accent: '#D9A441' },
  { bg: '#2E6B4F', ring: '#D9A441', accent: '#FFF7EA' },
  { bg: '#3E271C', ring: '#D9A441', accent: '#2E6B4F' },
];

export const ArtworkThumb: React.FC<ArtworkThumbProps> = ({ song, size = 'md' }) => {
  let hash = 0;
  for (let i = 0; i < song.id.length; i++) {
    hash = song.id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = PALETTES[Math.abs(hash) % PALETTES.length];
  const initials = song.title
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase();

  const dimensions = size === 'lg' ? 'w-16 h-16 text-lg' : 'w-14 h-14 text-base';

  return (
    <div
      className={`${dimensions} rounded-2xl flex-shrink-0 flex items-center justify-center relative overflow-hidden border border-[#2B1A12]/15 shadow-sm select-none`}
      style={{ backgroundColor: palette.bg, color: '#FFF7EA' }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full opacity-25"
        fill="none"
      >
        <circle cx="32" cy="32" r="26" stroke={palette.ring} strokeWidth="2" />
        <circle cx="32" cy="32" r="18" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="4 3" />
      </svg>
      <span className="relative z-10 font-display font-bold tracking-wide">
        {initials || 'OR'}
      </span>
    </div>
  );
};
