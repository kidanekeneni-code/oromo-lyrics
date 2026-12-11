import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { Play, Pause, SkipForward } from 'lucide-react';
import { ArtworkThumb } from './ArtworkThumb';

export const MiniPlayer: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playNext,
    setFullPlayerOpen,
    language,
  } = useMusic();

  if (!currentSong) return null;

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className="fixed left-0 right-0 z-20 px-3"
      style={{
        bottom: 'calc(58px + max(env(safe-area-inset-bottom, 0px), 6px))',
      }}
    >
      <div
        onClick={() => setFullPlayerOpen(true)}
        className="max-w-5xl mx-auto relative overflow-hidden bg-white/95 dark:bg-[#332017]/95 backdrop-blur-md border border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 rounded-2xl shadow-lg flex items-center px-2.5 py-1.5 gap-2.5 cursor-pointer hover:border-[#9B2226]/50 transition-colors"
      >
        {/* Top progress bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#2B1A12]/10 dark:bg-[#FFF7EA]/10">
          <div
            className="h-full bg-[#9B2226] transition-all duration-200 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ArtworkThumb song={currentSong} size="md" />

        {/* Song info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA] truncate">
            {currentSong.title}
          </p>
          <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate">
            {currentSong.artist}
          </p>
        </div>

        {/* Big Play/Pause & Next controls */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label={isPlaying ? t(language, 'pause') : t(language, 'play')}
            className="w-10 h-10 rounded-xl bg-[#9B2226] text-[#FFF7EA] flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
          >
            {isPlaying ? (
              <Pause size={17} fill="currentColor" />
            ) : (
              <Play size={17} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              playNext();
            }}
            aria-label="Next song"
            className="w-10 h-10 rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] flex items-center justify-center transition-colors"
          >
            <SkipForward size={19} />
          </button>
        </div>
      </div>
    </div>
  );
};
