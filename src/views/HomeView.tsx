import React from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { Music2, Clock } from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    recentlyPlayed,
    allSongs,
    setActiveTab,
    setLibrarySubTab,
    language,
    setSongDetailsSong,
  } = useMusic();

  // Resolve recently played songs in exact recent order
  const recentSongs = recentlyPlayed
    .map((id) => allSongs.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => s !== undefined);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pb-28">
      {/* Status Bar Safe-Area Spacer */}
      <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

      {/* Screen Title */}
      <header className="pt-2 pb-4">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-[#9E6752]" />
          <h1 className="text-xl font-bold tracking-tight text-[#20212B] dark:text-[#FED7A5]">
            {t(language, 'home_title')}
          </h1>
        </div>
      </header>

      {/* Recently Played List Only */}
      {recentSongs.length > 0 ? (
        <div className="space-y-2">
          {recentSongs.map((song) => (
            <SongRow
              key={song.id}
              song={song}
              contextList={recentSongs}
              onOpenMenu={(s) => setSongDetailsSong(s)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-[#2D4354]/40 border border-[#384252] flex items-center justify-center text-[#FED7A5]">
            <Music2 size={32} />
          </div>
          <div className="max-w-xs space-y-1">
            <h2 className="text-base font-bold text-[#FED7A5]">
              {t(language, 'home_empty_title')}
            </h2>
            <p className="text-xs text-[#73766A] leading-relaxed">
              {t(language, 'home_empty_desc')}
            </p>
          </div>
          <button
            onClick={() => {
              setActiveTab('library');
              setLibrarySubTab('catalog');
            }}
            className="px-5 py-2.5 rounded-full bg-[#9E6752] text-[#FED7A5] font-semibold text-xs shadow-md hover:bg-[#9E6752]/90 transition-all"
          >
            {t(language, 'home_open_library')}
          </button>
        </div>
      )}
    </div>
  );
};
