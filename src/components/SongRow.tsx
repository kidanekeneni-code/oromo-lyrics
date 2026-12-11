import React from 'react';
import { Song } from '../types';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { Play, Pause, MoreVertical, Heart, AlertCircle, ExternalLink } from 'lucide-react';

interface SongRowProps {
  song: Song;
  contextList?: Song[];
  onOpenMenu?: (song: Song, e: React.MouseEvent) => void;
  showRemoveFromPlaylist?: boolean;
  onRemoveFromPlaylist?: (songId: string) => void;
}

export const SongRow: React.FC<SongRowProps> = ({
  song,
  contextList,
  onOpenMenu,
  showRemoveFromPlaylist,
  onRemoveFromPlaylist,
}) => {
  const {
    currentSong,
    isPlaying,
    playSong,
    togglePlay,
    setFullPlayerOpen,
    isFavorite,
    toggleFavorite,
    language,
    setLocateFileSong,
  } = useMusic();

  const isCurrent = currentSong?.id === song.id;
  const isThisPlaying = isCurrent && isPlaying;
  const favorited = isFavorite(song.id);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!song.isAvailable) {
      if (song.source === 'device') {
        setLocateFileSong(song);
      }
      return;
    }
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(song, contextList);
    }
  };

  const handleRowClick = () => {
    if (isCurrent) {
      setFullPlayerOpen(true);
    } else if (song.isAvailable) {
      playSong(song, contextList);
      setFullPlayerOpen(true);
    } else {
      // If unavailable, still open full player to view lyrics or locate file
      setFullPlayerOpen(true);
    }
  };

  return (
    <div
      onClick={handleRowClick}
      className={`group relative flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer border ${
        isCurrent
          ? 'bg-[#2D4354]/30 border-[#9E6752]/50 dark:bg-[#2D4354]/50 dark:border-[#FED7A5]/30'
          : 'bg-white dark:bg-[#272C39]/50 border-[#DDD4C5] dark:border-[#384252] hover:bg-[#2D4354]/10 dark:hover:bg-[#2D4354]/30'
      }`}
    >
      {/* Cover / Placeholder */}
      <div className="relative w-12 h-12 flex-shrink-0 rounded-xl overflow-hidden bg-[#20212B] flex items-center justify-center border border-[#384252]/50 shadow-sm">
        {song.coverUrl ? (
          <img
            src={song.coverUrl}
            alt={song.title}
            className={`w-full h-full object-cover transition-opacity ${!song.isAvailable ? 'opacity-40 grayscale' : ''}`}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-[#2D4354] flex items-center justify-center text-[#FED7A5] font-bold text-base">
            {song.title.slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* Play indicator overlay */}
        {isThisPlaying && (
          <div className="absolute inset-0 bg-[#20212B]/60 flex items-center justify-center">
            <span className="flex gap-0.5 items-end h-4">
              <span className="w-1 bg-[#FED7A5] rounded-full animate-bounce h-3"></span>
              <span className="w-1 bg-[#FED7A5] rounded-full animate-bounce [animation-delay:0.15s] h-4"></span>
              <span className="w-1 bg-[#FED7A5] rounded-full animate-bounce [animation-delay:0.3s] h-2"></span>
            </span>
          </div>
        )}
      </div>

      {/* Title & Artist & Source tag */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={`text-sm font-semibold truncate ${
              isCurrent
                ? 'text-[#9E6752] dark:text-[#FED7A5]'
                : 'text-[#20212B] dark:text-[#FED7A5]'
            }`}
          >
            {song.title}
          </p>
          {!song.isAvailable && (
            <span className="inline-flex items-center gap-1 text-[10px] text-white dark:text-[#FED7A5]/80 bg-[#9E6752] dark:bg-[#9E6752]/40 px-1.5 py-0.5 rounded-md flex-shrink-0">
              <AlertCircle size={10} />
              {song.source === 'device' ? t(language, 'locate_file') : t(language, 'audio_unavailable')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          <p className="text-xs text-[#73766A] dark:text-[#FED7A5]/60 truncate">{song.artist}</p>
          <span className="text-[10px] text-[#73766A]/60 dark:text-[#FED7A5]/40">•</span>
          <span className="text-[10px] font-medium text-[#73766A] dark:text-[#FED7A5]/50 uppercase tracking-wider">
            {song.source === 'catalog'
              ? t(language, 'source_catalog')
              : song.source === 'device'
              ? t(language, 'source_device')
              : t(language, 'source_external')}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Favorite heart */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song.id);
          }}
          aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
          className={`p-2 rounded-full transition-colors ${
            favorited
              ? 'text-[#9E6752] hover:text-[#9E6752]/80'
              : 'text-[#FED7A5]/30 hover:text-[#FED7A5]/70'
          }`}
        >
          <Heart size={18} fill={favorited ? '#9E6752' : 'none'} />
        </button>

        {/* Play / Action button */}
        {song.isAvailable ? (
          <button
            onClick={handlePlayClick}
            aria-label={isThisPlaying ? 'Pause song' : 'Play song'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isThisPlaying
                ? 'bg-[#9E6752] text-[#FED7A5] shadow-md shadow-[#9E6752]/30'
                : 'bg-[#2D4354] text-[#FED7A5] hover:bg-[#9E6752] hover:scale-105'
            }`}
          >
            {isThisPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
          </button>
        ) : song.externalUrl ? (
          <a
            href={song.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Open external song link"
            className="w-9 h-9 rounded-full bg-[#2D4354] text-[#FED7A5] flex items-center justify-center hover:bg-[#9E6752] transition-colors"
          >
            <ExternalLink size={16} />
          </a>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLocateFileSong(song);
            }}
            aria-label="Locate missing file"
            className="px-2 py-1 text-xs rounded-lg bg-[#9E6752]/30 text-[#FED7A5] border border-[#9E6752]/50 hover:bg-[#9E6752]"
          >
            {t(language, 'locate_file')}
          </button>
        )}

        {/* Context Menu Button */}
        {onOpenMenu && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenMenu(song, e);
            }}
            aria-label="Song options"
            className="p-2 text-[#FED7A5]/50 hover:text-[#FED7A5] rounded-full hover:bg-[#2D4354]/50 transition-colors"
          >
            <MoreVertical size={18} />
          </button>
        )}

        {/* Remove from playlist option if in playlist view */}
        {showRemoveFromPlaylist && onRemoveFromPlaylist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemoveFromPlaylist(song.id);
            }}
            aria-label="Remove from playlist"
            className="p-1.5 text-xs text-[#9E6752] hover:bg-[#9E6752]/20 rounded-md"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
