import React from 'react';
import { Song } from '../types';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { formatDuration } from '../utils/lrc';
import { Play, Pause, MoreVertical, Heart, BookOpen, FolderSearch } from 'lucide-react';
import { ArtworkThumb } from './ArtworkThumb';

interface SongRowProps {
  song: Song;
  contextList?: Song[];
  onOpenMenu?: (song: Song, e: React.MouseEvent) => void;
  showRemoveFromPlaylist?: boolean;
  onRemoveFromPlaylist?: (songId: string) => void;
  matchedSnippet?: string;
}

export const SongRow: React.FC<SongRowProps> = ({
  song,
  contextList,
  onOpenMenu,
  showRemoveFromPlaylist,
  onRemoveFromPlaylist,
  matchedSnippet,
}) => {
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlay,
    openSongPage,
    isFavorite,
    toggleFavorite,
    getSongLyrics,
    language,
    setLocateFileSong,
    setContextMenuSong,
  } = useMusic();

  const isCurrent = currentSong?.id === song.id;
  const isThisPlaying = isCurrent && isPlaying;
  const favorited = isFavorite(song.id);
  const { lines, rawLyrics } = getSongLyrics(song);
  const lineCount = lines.length > 0 ? lines.length : rawLyrics ? rawLyrics.split('\n').filter(Boolean).length : 0;

  const handlePrimaryPlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!song.isAvailable) {
      openSongPage(song, contextList);
      return;
    }
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(song, contextList);
    }
  };

  const handleMenuClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOpenMenu) {
      onOpenMenu(song, e);
    } else {
      setContextMenuSong(song);
    }
  };

  return (
    <article
      onClick={() => openSongPage(song, contextList)}
      className={`group rounded-2xl p-4 transition-colors cursor-pointer border ${
        isCurrent
          ? 'bg-[#F5E9D3] dark:bg-[#3A251B] border-[#9B2226]/50 dark:border-[#D9A441]/50'
          : 'bg-white dark:bg-[#332017] border-[#E5D4B8] dark:border-[#4D3427] hover:border-[#D9A441]'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <ArtworkThumb song={song} size="md" />

        <div className="flex-1 min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-[#2B1A12] dark:text-[#FFF7EA] leading-snug break-words">
            {song.title}
          </h3>
          <p className="text-sm font-medium text-[#6A5344] dark:text-[#D6C4B2] mt-0.5 break-words">
            {song.artist}
          </p>

          {/* Clean unboxed metadata row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1.5 text-xs text-[#6A5344] dark:text-[#D6C4B2] font-mono tabular-nums">
            <span>{formatDuration(song.duration)}</span>
            {lineCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans">
                  {lineCount} {t(language, 'lines_label')}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-sans">
              {song.source === 'catalog'
                ? t(language, 'source_catalog')
                : song.source === 'device'
                ? t(language, 'source_device')
                : t(language, 'source_external')}
            </span>
            {!song.isAvailable && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-sans font-semibold text-[#9B2226] dark:text-[#D9A441]">
                  {song.source === 'device' ? t(language, 'file_unavailable') : t(language, 'audio_unavailable')}
                </span>
              </>
            )}
          </div>

          {matchedSnippet && (
            <p className="mt-2 text-xs italic text-[#2E6B4F] dark:text-[#D9A441] break-words">
              &ldquo;{matchedSnippet}&rdquo;
            </p>
          )}
        </div>

        {/* Context menu button (44x44 hitbox) */}
        <button
          onClick={handleMenuClick}
          aria-label={t(language, 'menu_song_details')}
          className="w-11 h-11 -mt-1 -mr-1.5 rounded-xl flex items-center justify-center text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] flex-shrink-0"
        >
          <MoreVertical size={20} />
        </button>
      </div>

      {/* Few Big Action Buttons */}
      <div className="flex items-center gap-2.5 mt-3.5 pt-3 border-t border-[#E5D4B8]/70 dark:border-[#4D3427]/70">
        {song.isAvailable ? (
          <button
            onClick={handlePrimaryPlay}
            className={`flex-1 min-h-[44px] px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-opacity hover:opacity-95 ${
              isThisPlaying
                ? 'bg-[#2E6B4F] text-[#FFF7EA]'
                : 'bg-[#9B2226] text-[#FFF7EA]'
            }`}
          >
            {isThisPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            <span>{isThisPlaying ? t(language, 'pause') : t(language, 'open_lyrics')}</span>
          </button>
        ) : song.source === 'device' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLocateFileSong(song);
            }}
            className="flex-1 min-h-[44px] px-4 rounded-xl font-bold text-sm bg-[#9B2226] text-[#FFF7EA] flex items-center justify-center gap-2"
          >
            <FolderSearch size={17} />
            <span>{t(language, 'locate_file')}</span>
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              openSongPage(song, contextList);
            }}
            className="flex-1 min-h-[44px] px-4 rounded-xl font-bold text-sm bg-[#2E6B4F] text-[#FFF7EA] flex items-center justify-center gap-2"
          >
            <BookOpen size={17} />
            <span>{t(language, 'open_lyrics')}</span>
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song.id);
          }}
          aria-label={t(language, 'nav_favorites')}
          className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center transition-colors ${
            favorited
              ? 'bg-[#D9A441]/25 border-[#D9A441] text-[#9B2226] dark:text-[#D9A441]'
              : 'bg-[#FFF7EA] dark:bg-[#2B1A12] border-[#E5D4B8] dark:border-[#4D3427] text-[#6A5344] dark:text-[#D6C4B2] hover:border-[#9B2226]'
          }`}
        >
          <Heart size={19} fill={favorited ? 'currentColor' : 'none'} />
        </button>

        {showRemoveFromPlaylist && onRemoveFromPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFromPlaylist(song.id);
            }}
            aria-label={t(language, 'playlists_removed_success')}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#9B2226]/30 text-[#9B2226] font-bold text-sm hover:bg-[#9B2226]/10"
          >
            ✕
          </button>
        )}
      </div>
    </article>
  );
};
