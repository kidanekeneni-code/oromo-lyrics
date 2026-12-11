import React, { useRef, useEffect } from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { Heart, WifiOff } from 'lucide-react';

export const FavoritesView: React.FC = () => {
  const {
    favorites,
    allSongs,
    language,
    setContextMenuSong,
    isOnline,
    saveScrollPosition,
    getScrollPosition,
  } = useMusic();

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = getScrollPosition('favorites');
    }
  }, [getScrollPosition]);

  const favoriteSongs = favorites
    .map((id) => allSongs.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => saveScrollPosition('favorites', e.currentTarget.scrollTop)}
      className="flex-1 min-h-0 overflow-y-auto px-4 pb-36"
    >
      <div className="max-w-5xl mx-auto">
        <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

        <header className="pt-2 pb-4 flex items-center gap-2.5">
          <Heart size={22} className="text-[#9B2226]" fill="currentColor" />
          <h1 className="font-display text-3xl font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
            {t(language, 'favorites_title')}
          </h1>
          <span className="text-sm font-bold text-[#6A5344] dark:text-[#D6C4B2]">
            ({favoriteSongs.length})
          </span>
        </header>

        {!isOnline && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-[#2E6B4F]/15 border border-[#2E6B4F]/30 text-xs font-semibold text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-2">
            <WifiOff size={15} className="text-[#2E6B4F] flex-shrink-0" />
            <span>{t(language, 'offline_notice')}</span>
          </div>
        )}

        {favoriteSongs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favoriteSongs.map((song) => (
              <SongRow
                key={song.id}
                song={song}
                contextList={favoriteSongs}
                onOpenMenu={(s) => setContextMenuSong(s)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-[#F5E9D3] dark:bg-[#3A251B] border border-[#E5D4B8] dark:border-[#4D3427] flex items-center justify-center text-[#9B2226] dark:text-[#D9A441]">
              <Heart size={32} />
            </div>
            <div className="max-w-xs space-y-1">
              <h2 className="text-lg font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                {t(language, 'favorites_empty')}
              </h2>
              <p className="text-sm text-[#6A5344] dark:text-[#D6C4B2] leading-relaxed">
                {t(language, 'favorites_empty_desc')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
