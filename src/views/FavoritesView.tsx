import React from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { Heart } from 'lucide-react';

export const FavoritesView: React.FC = () => {
  const { favorites, allSongs, language, setSongDetailsSong } = useMusic();

  // Resolve favorited songs in exact most-recently favorited order
  const favoriteSongs = favorites
    .map((id) => allSongs.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pb-28">
      {/* Safe Area Top Spacer */}
      <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

      {/* Screen Title */}
      <header className="pt-2 pb-4">
        <div className="flex items-center gap-2">
          <Heart size={18} className="text-[#9E6752]" fill="#9E6752" />
          <h1 className="text-xl font-bold tracking-tight text-[#20212B] dark:text-[#FED7A5]">
            {t(language, 'favorites_title')}
          </h1>
          <span className="text-xs text-[#73766A] font-semibold">({favoriteSongs.length})</span>
        </div>
      </header>

      {/* Favorites List */}
      {favoriteSongs.length > 0 ? (
        <div className="space-y-2">
          {favoriteSongs.map((song) => (
            <SongRow
              key={song.id}
              song={song}
              contextList={favoriteSongs}
              onOpenMenu={(s) => setSongDetailsSong(s)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#2D4354]/40 border border-[#384252] flex items-center justify-center text-[#FED7A5]">
            <Heart size={32} />
          </div>
          <div className="max-w-xs space-y-1">
            <h2 className="text-base font-bold text-[#FED7A5]">
              {t(language, 'favorites_empty')}
            </h2>
            <p className="text-xs text-[#73766A] leading-relaxed">
              {t(language, 'favorites_empty_desc')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
