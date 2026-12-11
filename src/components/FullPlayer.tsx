import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { findActiveLyricIndex, formatDuration } from '../utils/lrc';
import {
  ChevronDown,
  Heart,
  MoreVertical,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Sliders,
  Type,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

export const FullPlayer: React.FC = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playNext,
    playPrev,
    seek,
    repeatMode,
    cycleRepeat,
    isShuffled,
    toggleShuffle,
    isFavorite,
    toggleFavorite,
    fullPlayerOpen,
    setFullPlayerOpen,
    getSongLyrics,
    lyricsTextSize,
    setLyricsTextSize,
    setLyricsEditorSong,
    setPlaylistModalSong,
    language,
    showToast,
  } = useMusic();

  const [isUserScrolling, setIsUserScrolling] = useState<boolean>(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  const { lines, type: lyricsType, rawLyrics } = currentSong
    ? getSongLyrics(currentSong)
    : { lines: [], type: 'none' as const, rawLyrics: undefined };

  const favorited = currentSong ? isFavorite(currentSong.id) : false;

  // Active lyric index calculation
  const activeIndex = useMemo(() => {
    if (lyricsType !== 'synced') return -1;
    return findActiveLyricIndex(lines, currentTime);
  }, [lines, currentTime, lyricsType]);

  // Smooth auto-scroll to active lyric line if user is not actively scrolling
  useEffect(() => {
    if (fullPlayerOpen && lyricsType === 'synced' && activeIndex >= 0 && !isUserScrolling && activeLineRef.current && lyricsContainerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [fullPlayerOpen, activeIndex, isUserScrolling, lyricsType]);

  if (!fullPlayerOpen || !currentSong) return null;

  // Detect user scroll inside lyrics container
  const handleLyricsScroll = () => {
    setIsUserScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    // Auto-resume following after 4 seconds of idle
    scrollTimeoutRef.current = window.setTimeout(() => {
      setIsUserScrolling(false);
    }, 4000);
  };

  const resumeAutoScroll = () => {
    setIsUserScrolling(false);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Text size classes
  const getTextSizeClass = () => {
    if (lyricsTextSize === 'sm') return 'lyrics-text-sm';
    if (lyricsTextSize === 'lg') return 'lyrics-text-lg';
    return 'lyrics-text-md';
  };

  const cycleTextSize = () => {
    if (lyricsTextSize === 'sm') setLyricsTextSize('md');
    else if (lyricsTextSize === 'md') setLyricsTextSize('lg');
    else setLyricsTextSize('sm');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#20212B] text-[#FED7A5] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom duration-200"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
      }}
    >
      {/* Top App Bar with safe-area spacing */}
      <header className="px-4 py-2 flex items-center justify-between border-b border-[#384252]/50 flex-shrink-0">
        <button
          onClick={() => setFullPlayerOpen(false)}
          aria-label="Collapse player"
          className="p-2 -ml-2 text-[#FED7A5]/80 hover:text-[#FED7A5] hover:bg-[#2D4354]/50 rounded-full transition-colors"
        >
          <ChevronDown size={28} />
        </button>

        <div className="text-center px-2 flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FED7A5]/60 truncate">
            {currentSong.album || 'OromoLyrics'}
          </p>
          <p className="text-sm font-bold truncate text-[#FED7A5]">{currentSong.title}</p>
        </div>

        <div className="flex items-center gap-1 -mr-2">
          {/* Quick font size switch */}
          <button
            onClick={cycleTextSize}
            aria-label="Adjust lyric text size"
            className="p-2 text-[#FED7A5]/70 hover:text-[#FED7A5] hover:bg-[#2D4354]/50 rounded-full transition-colors"
            title={`Font size: ${lyricsTextSize.toUpperCase()}`}
          >
            <Type size={20} />
          </button>

          {/* Sync lyrics action */}
          <button
            onClick={() => setLyricsEditorSong(currentSong)}
            aria-label="Synchronize lyrics"
            className="p-2 text-[#FED7A5]/70 hover:text-[#FED7A5] hover:bg-[#2D4354]/50 rounded-full transition-colors"
            title={t(language, 'sync_lyrics')}
          >
            <Sliders size={20} />
          </button>

          {/* Favorite toggle */}
          <button
            onClick={() => toggleFavorite(currentSong.id)}
            aria-label={favorited ? 'Remove favorite' : 'Add favorite'}
            className="p-2 text-[#9E6752] hover:scale-110 transition-transform"
          >
            <Heart size={22} fill={favorited ? '#9E6752' : 'none'} />
          </button>
        </div>
      </header>

      {/* Main Lyrics Area (Occupies MOST of the screen per specification) */}
      <main className="relative flex-1 min-h-0 px-5 flex flex-col justify-center overflow-hidden">
        {/* Floating "Resume auto-scroll" banner when user manually scrolled */}
        {isUserScrolling && lyricsType === 'synced' && (
          <button
            onClick={resumeAutoScroll}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-[#9E6752] text-[#FED7A5] text-xs font-medium px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 hover:bg-[#9E6752]/90 transition-all"
          >
            <span>{t(language, 'auto_scroll_paused')}</span>
            <span className="font-bold underline ml-1">{t(language, 'resume_scroll')}</span>
          </button>
        )}

        {/* Lyrics scrollable container */}
        <div
          ref={lyricsContainerRef}
          onScroll={handleLyricsScroll}
          className="h-full overflow-y-auto py-8 text-center space-y-5 scroll-smooth no-scrollbar"
        >
          {lyricsType === 'synced' && lines.length > 0 ? (
            lines.map((line, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={line.id || idx}
                  ref={isActive ? activeLineRef : null}
                  onClick={() => {
                    if (line.time >= 0) seek(line.time);
                  }}
                  className={`transition-all duration-300 px-3 py-1 rounded-xl cursor-pointer ${getTextSizeClass()} ${
                    isActive
                      ? 'text-[#FED7A5] font-extrabold scale-105 opacity-100 bg-[#2D4354]/40 text-shadow'
                      : 'text-[#FED7A5]/40 font-medium hover:text-[#FED7A5]/80 opacity-60'
                  }`}
                >
                  {line.text}
                </div>
              );
            })
          ) : lyricsType === 'unsynced' && (lines.length > 0 || rawLyrics) ? (
            <div className={`space-y-4 text-[#FED7A5]/80 font-medium ${getTextSizeClass()} px-2`}>
              {(rawLyrics ? rawLyrics.split('\n') : lines.map((l) => l.text)).map((lineText, idx) => (
                <p key={idx} className="leading-relaxed">
                  {lineText}
                </p>
              ))}
            </div>
          ) : (
            // Lyrics unavailable state
            <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-[#2D4354]/40 flex items-center justify-center text-[#FED7A5]/60 border border-[#384252]">
                <Type size={32} />
              </div>
              <p className="text-lg font-bold text-[#FED7A5]">{t(language, 'lyrics_unavailable')}</p>
              <button
                onClick={() => setLyricsEditorSong(currentSong)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E6752] text-[#FED7A5] font-semibold text-sm shadow-lg hover:bg-[#9E6752]/90 transition-all"
              >
                <PlusCircle size={18} />
                <span>{t(language, 'add_lyrics')}</span>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Song Metadata Card & Compact Artwork */}
      <footer className="px-5 pt-2 pb-3 bg-[#20212B] border-t border-[#384252]/40 flex-shrink-0">
        <div className="flex items-center gap-3 mb-3">
          {/* Compact artwork */}
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#2D4354] flex-shrink-0 border border-[#384252] shadow-md flex items-center justify-center">
            {currentSong.coverUrl ? (
              <img
                src={currentSong.coverUrl}
                alt={currentSong.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-base font-bold text-[#FED7A5]">
                {currentSong.title.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-[#FED7A5] truncate">{currentSong.title}</h2>
            <p className="text-xs text-[#73766A] truncate mt-0.5">{currentSong.artist}</p>
            {!currentSong.isAvailable && (
              <p className="text-[11px] text-[#FED7A5]/70 mt-1 flex items-center gap-1">
                {t(language, 'audio_unavailable')}
              </p>
            )}
          </div>

          {currentSong.externalUrl && (
            <a
              href={currentSong.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open external link"
              className="p-2 text-[#FED7A5]/70 hover:text-[#FED7A5] bg-[#2D4354]/40 rounded-full"
              title={t(language, 'open_external')}
            >
              <ExternalLink size={18} />
            </a>
          )}

          <button
            onClick={() => setPlaylistModalSong(currentSong)}
            aria-label="Add to playlist"
            className="p-2 text-[#FED7A5]/70 hover:text-[#FED7A5] bg-[#2D4354]/40 rounded-full"
            title={t(language, 'menu_add_to_playlist')}
          >
            <MoreVertical size={18} />
          </button>
        </div>

        {/* Seek Bar & Progress */}
        <div className="space-y-1 mb-2">
          <input
            type="range"
            min={0}
            max={duration || 180}
            step={0.5}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-[#384252] rounded-lg appearance-none cursor-pointer accent-[#9E6752]"
            aria-label="Playback seek slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#FED7A5]/60">
            <span>{formatDuration(currentTime)}</span>
            <span>{formatDuration(duration)}</span>
          </div>
        </div>

        {/* Playback Controls Bar */}
        <div className="flex items-center justify-between px-2">
          {/* Shuffle Button */}
          <button
            onClick={toggleShuffle}
            aria-label={isShuffled ? 'Shuffle on' : 'Shuffle off'}
            className={`p-2.5 rounded-full transition-colors ${
              isShuffled ? 'text-[#FED7A5] bg-[#9E6752]/30' : 'text-[#73766A] hover:text-[#FED7A5]'
            }`}
          >
            <Shuffle size={20} />
          </button>

          {/* Previous Button */}
          <button
            onClick={playPrev}
            aria-label="Previous track"
            className="p-2.5 text-[#FED7A5] hover:text-[#FED7A5]/80 active:scale-95 transition-transform"
          >
            <SkipBack size={26} fill="currentColor" />
          </button>

          {/* Main Play/Pause Button (Terracotta circle) */}
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-16 h-16 rounded-full bg-[#9E6752] text-[#FED7A5] flex items-center justify-center shadow-lg shadow-[#9E6752]/40 hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? (
              <Pause size={28} fill="currentColor" />
            ) : (
              <Play size={28} fill="currentColor" className="ml-1" />
            )}
          </button>

          {/* Next Button */}
          <button
            onClick={playNext}
            aria-label="Next track"
            className="p-2.5 text-[#FED7A5] hover:text-[#FED7A5]/80 active:scale-95 transition-transform"
          >
            <SkipForward size={26} fill="currentColor" />
          </button>

          {/* Repeat Button (3 modes) */}
          <button
            onClick={cycleRepeat}
            aria-label={`Repeat mode: ${repeatMode}`}
            className={`p-2.5 rounded-full transition-colors ${
              repeatMode !== 'off'
                ? 'text-[#FED7A5] bg-[#9E6752]/30'
                : 'text-[#73766A] hover:text-[#FED7A5]'
            }`}
          >
            {repeatMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
          </button>
        </div>
      </footer>
    </div>
  );
};
