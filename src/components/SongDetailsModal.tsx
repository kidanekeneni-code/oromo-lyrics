import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { formatDuration } from '../utils/lrc';
import { X, ExternalLink, Play, Disc, User, AlertCircle, FileText } from 'lucide-react';

export const SongDetailsModal: React.FC = () => {
  const {
    songDetailsSong,
    setSongDetailsSong,
    playSong,
    setFullPlayerOpen,
    getSongLyrics,
    setLyricsEditorSong,
    language,
  } = useMusic();

  if (!songDetailsSong) return null;

  const { lines, rawLyrics } = getSongLyrics(songDetailsSong);

  const handlePlay = () => {
    if (songDetailsSong.isAvailable) {
      playSong(songDetailsSong);
      setFullPlayerOpen(true);
      setSongDetailsSong(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 animate-in fade-in"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
      }}
    >
      <div className="w-full sm:max-w-md bg-[#20212B] border border-[#384252] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        {/* Header with artwork */}
        <div className="relative p-5 pb-4 bg-gradient-to-b from-[#2D4354]/60 to-[#20212B] flex items-center gap-4 border-b border-[#384252]">
          <button
            onClick={() => setSongDetailsSong(null)}
            className="absolute top-3 right-3 p-1.5 text-[#FED7A5]/70 hover:text-[#FED7A5] rounded-full hover:bg-[#20212B]"
            aria-label="Close"
          >
            <X size={18} />
          </button>

          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#2D4354] flex-shrink-0 border border-[#384252] shadow-md flex items-center justify-center">
            {songDetailsSong.coverUrl ? (
              <img
                src={songDetailsSong.coverUrl}
                alt={songDetailsSong.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-[#FED7A5]">
                {songDetailsSong.title.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 pr-6">
            <h3 className="text-base font-bold text-[#FED7A5] truncate">{songDetailsSong.title}</h3>
            <p className="text-xs text-[#73766A] truncate flex items-center gap-1 mt-0.5">
              <User size={12} /> {songDetailsSong.artist}
            </p>
            {songDetailsSong.album && (
              <p className="text-xs text-[#73766A] truncate flex items-center gap-1 mt-0.5">
                <Disc size={12} /> {songDetailsSong.album}
              </p>
            )}
          </div>
        </div>

        {/* Details & Status */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Audio availability notice */}
          {!songDetailsSong.isAvailable && (
            <div className="p-3 rounded-2xl bg-[#9E6752]/20 border border-[#9E6752]/40 text-xs text-[#FED7A5] space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertCircle size={15} />
                <span>{t(language, 'audio_unavailable')}</span>
              </div>
              <p className="text-[11px] opacity-80">{t(language, 'no_audio_source')}</p>
            </div>
          )}

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-[#272C39]/50 border border-[#384252]/50">
              <span className="text-[#73766A] block text-[10px] uppercase">Duration</span>
              <span className="font-semibold text-[#FED7A5]">{formatDuration(songDetailsSong.duration)}</span>
            </div>
            <div className="p-3 rounded-xl bg-[#272C39]/50 border border-[#384252]/50">
              <span className="text-[#73766A] block text-[10px] uppercase">Source</span>
              <span className="font-semibold text-[#FED7A5] uppercase">
                {songDetailsSong.source === 'catalog'
                  ? t(language, 'source_catalog')
                  : songDetailsSong.source === 'device'
                  ? t(language, 'source_device')
                  : t(language, 'source_external')}
              </span>
            </div>
          </div>

          {/* Lyrics Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#73766A] flex items-center gap-1">
                <FileText size={13} /> Lyrics
              </span>
              <button
                onClick={() => {
                  setLyricsEditorSong(songDetailsSong);
                  setSongDetailsSong(null);
                }}
                className="text-[11px] text-[#9E6752] hover:underline font-semibold"
              >
                {t(language, 'menu_edit_lyrics')}
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#272C39]/30 border border-[#384252]/30 max-h-36 overflow-y-auto text-xs text-[#FED7A5]/80 space-y-1 font-sans">
              {lines.length > 0 ? (
                lines.map((l, i) => <p key={i}>{l.text}</p>)
              ) : rawLyrics ? (
                rawLyrics.split('\n').map((l, i) => <p key={i}>{l}</p>)
              ) : (
                <p className="text-[#73766A] italic">{t(language, 'lyrics_unavailable')}</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-[#384252] flex items-center gap-2 bg-[#272C39]/30">
          {songDetailsSong.isAvailable ? (
            <button
              onClick={handlePlay}
              className="flex-1 py-2.5 rounded-xl bg-[#9E6752] text-[#FED7A5] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#9E6752]/90 shadow-md"
            >
              <Play size={16} fill="currentColor" />
              <span>{t(language, 'play')}</span>
            </button>
          ) : songDetailsSong.externalUrl ? (
            <a
              href={songDetailsSong.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 rounded-xl bg-[#2D4354] text-[#FED7A5] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-[#9E6752] transition-colors"
            >
              <ExternalLink size={16} />
              <span>{t(language, 'open_external')}</span>
            </a>
          ) : null}

          <button
            onClick={() => setSongDetailsSong(null)}
            className="px-4 py-2.5 rounded-xl bg-[#20212B] border border-[#384252] text-xs font-semibold text-[#FED7A5] hover:bg-[#2D4354]"
          >
            {t(language, 'close_btn')}
          </button>
        </div>
      </div>
    </div>
  );
};
