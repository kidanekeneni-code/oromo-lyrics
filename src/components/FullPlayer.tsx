import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { findActiveLyricIndex, formatDuration } from '../utils/lrc';
import {
  ArrowLeft,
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
  AlertCircle,
  RotateCcw,
  FolderSearch,
} from 'lucide-react';
import { ArtworkThumb } from './ArtworkThumb';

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
    setContextMenuSong,
    setLocateFileSong,
    openExternalLink,
    playbackError,
    retryPlayback,
    language,
  } = useMusic();

  const [isUserScrolling, setIsUserScrolling] = useState<boolean>(false);
  const scrollTimeoutRef = useRef<number | null>(null);
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  const { lines, type: lyricsType, rawLyrics } = currentSong
    ? getSongLyrics(currentSong)
    : { lines: [], type: 'none' as const, rawLyrics: undefined };

  const favorited = currentSong ? isFavorite(currentSong.id) : false;

  const activeIndex = useMemo(() => {
    if (lyricsType !== 'synced') return -1;
    return findActiveLyricIndex(lines, currentTime);
  }, [lines, currentTime, lyricsType]);

  useEffect(() => {
    if (
      fullPlayerOpen &&
      lyricsType === 'synced' &&
      activeIndex >= 0 &&
      !isUserScrolling &&
      activeLineRef.current &&
      lyricsContainerRef.current
    ) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [fullPlayerOpen, activeIndex, isUserScrolling, lyricsType]);

  if (!fullPlayerOpen || !currentSong) return null;

  const handleLyricsScroll = () => {
    setIsUserScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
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

  const hasAnyLyrics =
    (lyricsType === 'synced' && lines.length > 0) ||
    (lyricsType === 'unsynced' && (lines.length > 0 || Boolean(rawLyrics)));

  return (
    <div
      className="fixed inset-0 z-40 bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] flex flex-col overflow-hidden"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)',
      }}
    >
      {/* Clear Back Top Bar */}
      <header className="px-4 py-2 border-b border-[#E5D4B8] dark:border-[#4D3427] flex-shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <button
            onClick={() => setFullPlayerOpen(false)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#F5E9D3] dark:bg-[#3A251B] border border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 text-[#2B1A12] dark:text-[#FFF7EA] font-bold text-sm inline-flex items-center gap-2 hover:border-[#9B2226] transition-colors flex-shrink-0"
          >
            <ArrowLeft size={18} />
            <span>{t(language, 'back_btn')}</span>
          </button>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={cycleTextSize}
              aria-label={t(language, 'font_size')}
              className="min-h-[44px] px-3 rounded-xl border border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] inline-flex items-center gap-1"
            >
              <Type size={16} />
              <span className="uppercase">{lyricsTextSize}</span>
            </button>

            <button
              onClick={() => toggleFavorite(currentSong.id)}
              aria-label={t(language, 'nav_favorites')}
              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                favorited
                  ? 'bg-[#D9A441]/25 border-[#D9A441] text-[#9B2226] dark:text-[#D9A441]'
                  : 'border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 text-[#6A5344] dark:text-[#D6C4B2]'
              }`}
            >
              <Heart size={20} fill={favorited ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => setContextMenuSong(currentSong)}
              aria-label={t(language, 'menu_song_details')}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] flex items-center justify-center"
            >
              <MoreVertical size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Big Song Heading & Big Lyrics Area */}
      <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        {isUserScrolling && lyricsType === 'synced' && (
          <button
            onClick={resumeAutoScroll}
            className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-[#9B2226] text-[#FFF7EA] text-xs font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5"
          >
            <span>{t(language, 'auto_scroll_paused')}</span>
            <span className="underline ml-1">{t(language, 'resume_scroll')}</span>
          </button>
        )}

        <div
          ref={lyricsContainerRef}
          onScroll={handleLyricsScroll}
          className="h-full overflow-y-auto px-5 py-6"
        >
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Song Title & Artist Block */}
            <div className="flex items-start gap-4 pb-5 border-b border-[#E5D4B8] dark:border-[#4D3427]">
              <ArtworkThumb song={currentSong} size="lg" />
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1A12] dark:text-[#FFF7EA] leading-tight break-words">
                  {currentSong.title}
                </h1>
                <p className="text-base font-semibold text-[#6A5344] dark:text-[#D6C4B2] mt-1 break-words">
                  {currentSong.artist}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5 text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                  {currentSong.album && <span>{currentSong.album}</span>}
                  {currentSong.album && <span aria-hidden="true">·</span>}
                  <span className="font-mono tabular-nums">{formatDuration(duration)}</span>
                  {!currentSong.isAvailable && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#9B2226] dark:text-[#D9A441]">
                        {currentSong.source === 'device'
                          ? t(language, 'file_unavailable')
                          : t(language, 'audio_unavailable')}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3">
                  {hasAnyLyrics && (
                    <button
                      onClick={() => setLyricsEditorSong(currentSong)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#2E6B4F] text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-95"
                    >
                      <Sliders size={14} />
                      <span>{t(language, 'sync_lyrics')}</span>
                    </button>
                  )}
                  {currentSong.externalUrl && (
                    <button
                      onClick={() => {
                        if (currentSong.externalUrl) openExternalLink(currentSong.externalUrl);
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#F5E9D3] dark:bg-[#3A251B] border border-[#2B1A12]/15 dark:border-[#FFF7EA]/15 text-[#2B1A12] dark:text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink size={14} />
                      <span>{t(language, 'open_external')}</span>
                    </button>
                  )}
                  {!currentSong.isAvailable && currentSong.source === 'device' && (
                    <button
                      onClick={() => setLocateFileSong(currentSong)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#9B2226] text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <FolderSearch size={14} />
                      <span>{t(language, 'locate_file')}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Big Readable Lyrics */}
            {lyricsType === 'synced' && lines.length > 0 ? (
              <div className="space-y-4 pb-10">
                {lines.map((line, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={line.id || idx}
                      ref={isActive ? activeLineRef : null}
                      onClick={() => {
                        if (line.time >= 0) seek(line.time);
                      }}
                      className={`px-4 py-2.5 rounded-2xl cursor-pointer transition-colors break-words ${getTextSizeClass()} ${
                        isActive
                          ? 'bg-[#D9A441]/30 dark:bg-[#D9A441]/25 text-[#9B2226] dark:text-[#FFF7EA] font-extrabold ring-1 ring-[#D9A441]'
                          : 'text-[#2B1A12]/80 dark:text-[#FFF7EA]/75 font-medium hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B]'
                      }`}
                    >
                      {line.text}
                    </div>
                  );
                })}
              </div>
            ) : lyricsType === 'unsynced' && (lines.length > 0 || rawLyrics) ? (
              <div className={`space-y-4 pb-10 text-[#2B1A12] dark:text-[#FFF7EA] font-medium ${getTextSizeClass()}`}>
                {(rawLyrics ? rawLyrics.split('\n') : lines.map((l) => l.text)).map((lineText, idx) => (
                  <p key={idx} className="leading-relaxed break-words">
                    {lineText}
                  </p>
                ))}
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                <p className="text-lg font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                  {t(language, 'lyrics_unavailable')}
                </p>
                <button
                  onClick={() => setLyricsEditorSong(currentSong)}
                  className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#9B2226] text-[#FFF7EA] font-bold text-sm shadow-md hover:opacity-95"
                >
                  <PlusCircle size={18} />
                  <span>{t(language, 'add_lyrics')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Clean Bottom Player Bar */}
      <footer className="px-4 pt-3 pb-2 bg-white dark:bg-[#332017] border-t border-[#E5D4B8] dark:border-[#4D3427] flex-shrink-0">
        <div className="max-w-3xl mx-auto">
          {playbackError && (
            <div className="mb-2.5 px-3 py-2 rounded-xl bg-[#9B2226]/10 border border-[#9B2226]/30 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#9B2226] dark:text-[#D9A441] min-w-0">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span className="truncate font-semibold">{playbackError}</span>
              </div>
              <button
                onClick={retryPlayback}
                className="min-h-[36px] px-3 rounded-lg bg-[#9B2226] text-[#FFF7EA] font-bold flex items-center gap-1 flex-shrink-0"
              >
                <RotateCcw size={12} />
                <span>{t(language, 'retry')}</span>
              </button>
            </div>
          )}

          {/* Seek Bar */}
          <div className="space-y-1 mb-2">
            <input
              type="range"
              min={0}
              max={duration || 180}
              step={0.5}
              value={currentTime}
              onChange={(e) => seek(parseFloat(e.target.value))}
              className="w-full h-2 bg-[#F5E9D3] dark:bg-[#2B1A12] rounded-lg appearance-none cursor-pointer accent-[#9B2226]"
              aria-label="Seek slider"
            />
            <div className="flex justify-between text-xs font-mono tabular-nums text-[#6A5344] dark:text-[#D6C4B2]">
              <span>{formatDuration(currentTime)}</span>
              <span>{formatDuration(duration)}</span>
            </div>
          </div>

          {/* Few Big Controls */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={toggleShuffle}
              aria-label={t(language, 'shuffle')}
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                isShuffled
                  ? 'bg-[#D9A441]/30 text-[#9B2226] dark:text-[#D9A441]'
                  : 'text-[#6A5344] dark:text-[#D6C4B2] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B]'
              }`}
            >
              <Shuffle size={19} />
            </button>

            <button
              onClick={playPrev}
              aria-label="Previous"
              className="min-h-[48px] min-w-[48px] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] flex items-center justify-center"
            >
              <SkipBack size={25} fill="currentColor" />
            </button>

            <button
              onClick={togglePlay}
              disabled={!currentSong.isAvailable}
              aria-label={isPlaying ? t(language, 'pause') : t(language, 'play')}
              className="w-15 h-15 rounded-full bg-[#9B2226] text-[#FFF7EA] flex items-center justify-center shadow-md hover:opacity-95 disabled:opacity-40 transition-opacity"
            >
              {isPlaying ? (
                <Pause size={26} fill="currentColor" />
              ) : (
                <Play size={26} fill="currentColor" className="ml-0.5" />
              )}
            </button>

            <button
              onClick={playNext}
              aria-label="Next"
              className="min-h-[48px] min-w-[48px] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] flex items-center justify-center"
            >
              <SkipForward size={25} fill="currentColor" />
            </button>

            <button
              onClick={cycleRepeat}
              aria-label={
                repeatMode === 'one'
                  ? t(language, 'repeat_one')
                  : repeatMode === 'all'
                  ? t(language, 'repeat_all')
                  : t(language, 'repeat_off')
              }
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors ${
                repeatMode !== 'off'
                  ? 'bg-[#D9A441]/30 text-[#9B2226] dark:text-[#D9A441]'
                  : 'text-[#6A5344] dark:text-[#D6C4B2] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B]'
              }`}
            >
              {repeatMode === 'one' ? <Repeat1 size={19} /> : <Repeat size={19} />}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
