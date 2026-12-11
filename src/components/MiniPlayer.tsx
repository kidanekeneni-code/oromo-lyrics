import React from 'react';
import { useMusic } from '../context/MusicContext';
import { Play, Pause, SkipForward } from 'lucide-react';

export const MiniPlayer: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playNext,
    setFullPlayerOpen,
  } = useMusic();

  if (!currentSong) return null;

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      className="fixed left-0 right-0 z-20 px-3"
      style={{
        bottom: 'calc(62px + max(env(safe-area-inset-bottom, 0px), 10px))',
      }}
    >
      <div
        onClick={() => setFullPlayerOpen(true)}
        className="max-w-md mx-auto relative overflow-hidden bg-white/95 dark:bg-[#272C39]/95 backdrop-blur-md border border-[#DDD4C5] dark:border-[#384252] rounded-2xl shadow-xl flex items-center p-2.5 gap-3 cursor-pointer hover:border-[#9E6752]/40 dark:hover:border-[#FED7A5]/40 transition-all"
      >
        {/* Progress bar line along top */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#2D4354]/20 dark:bg-[#20212B]/40">
          <div
            className="h-full bg-[#9E6752] transition-all duration-200 ease-linear rounded-r-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Artwork */}
        <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#2D4354] flex-shrink-0 flex items-center justify-center border border-[#DDD4C5] dark:border-[#384252]/60 shadow-sm">
          {currentSong.coverUrl ? (
            <img
              src={currentSong.coverUrl}
              alt={currentSong.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs font-bold text-[#FED7A5]">
              {currentSong.title.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        {/* Song info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#20212B] dark:text-[#FED7A5] truncate">{currentSong.title}</p>
          <p className="text-xs text-[#73766A] dark:text-[#B3ADA3] truncate">{currentSong.artist}</p>
        </div>

        {/* Play/Pause & Next controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-full bg-[#9E6752] text-[#FED7A5] flex items-center justify-center shadow-md hover:scale-105 transition-all"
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
            className="p-2 text-[#FED7A5]/70 hover:text-[#FED7A5] transition-colors"
          >
            <SkipForward size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
