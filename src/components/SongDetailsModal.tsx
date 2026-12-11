import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { formatDuration } from '../utils/lrc';
import { X, ExternalLink, Play, Disc, User, AlertCircle, FileText } from 'lucide-react';
import { ArtworkThumb } from './ArtworkThumb';

export const SongDetailsModal: React.FC = () => {
  const {
    songDetailsSong,
    setSongDetailsSong,
    openSongPage,
    getSongLyrics,
    setLyricsEditorSong,
    openExternalLink,
    language,
  } = useMusic();

  if (!songDetailsSong) return null;

  const { lines, rawLyrics } = getSongLyrics(songDetailsSong);

  const handlePlay = () => {
    openSongPage(songDetailsSong);
    setSongDetailsSong(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)' }}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="relative p-5 pb-4 bg-[#F5E9D3] dark:bg-[#3A251B] flex items-center gap-4 border-b border-[#E5D4B8] dark:border-[#4D3427]">
          <button
            onClick={() => setSongDetailsSong(null)}
            className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>

          <ArtworkThumb song={songDetailsSong} size="lg" />

          <div className="flex-1 min-w-0 pr-6">
            <h3 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA] break-words">
              {songDetailsSong.title}
            </h3>
            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate flex items-center gap-1 mt-0.5">
              <User size={12} /> {songDetailsSong.artist}
            </p>
            {songDetailsSong.album && (
              <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate flex items-center gap-1 mt-0.5">
                <Disc size={12} /> {songDetailsSong.album}
              </p>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {!songDetailsSong.isAvailable && (
            <div className="p-3 rounded-2xl bg-[#9B2226]/10 border border-[#9B2226]/30 text-xs text-[#2B1A12] dark:text-[#FFF7EA] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#9B2226] dark:text-[#D9A441]">
                <AlertCircle size={15} />
                <span>{t(language, 'audio_unavailable')}</span>
              </div>
              <p className="text-[11px] opacity-85">{t(language, 'no_audio_source')}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427]">
              <span className="text-[#6A5344] dark:text-[#D6C4B2] block text-[10px] uppercase">
                {t(language, 'detail_duration')}
              </span>
              <span className="font-bold font-mono text-[#2B1A12] dark:text-[#FFF7EA]">
                {formatDuration(songDetailsSong.duration)}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427]">
              <span className="text-[#6A5344] dark:text-[#D6C4B2] block text-[10px] uppercase">
                {t(language, 'detail_source')}
              </span>
              <span className="font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                {songDetailsSong.source === 'catalog'
                  ? t(language, 'source_catalog')
                  : songDetailsSong.source === 'device'
                  ? t(language, 'source_device')
                  : t(language, 'source_external')}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2] flex items-center gap-1">
                <FileText size={13} /> {t(language, 'detail_lyrics')}
              </span>
              <button
                onClick={() => {
                  setLyricsEditorSong(songDetailsSong);
                  setSongDetailsSong(null);
                }}
                className="text-xs text-[#9B2226] dark:text-[#D9A441] hover:underline font-bold"
              >
                {t(language, 'menu_edit_lyrics')}
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] max-h-36 overflow-y-auto text-xs text-[#2B1A12] dark:text-[#FFF7EA]/85 space-y-1">
              {lines.length > 0 ? (
                lines.map((l, i) => <p key={i}>{l.text}</p>)
              ) : rawLyrics ? (
                rawLyrics.split('\n').map((l, i) => <p key={i}>{l}</p>)
              ) : (
                <p className="text-[#6A5344] italic">{t(language, 'lyrics_unavailable')}</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#E5D4B8] dark:border-[#4D3427] flex items-center gap-2 bg-[#FFF7EA] dark:bg-[#2B1A12]">
          {songDetailsSong.isAvailable ? (
            <button
              onClick={handlePlay}
              className="flex-1 min-h-[44px] rounded-xl bg-[#9B2226] text-[#FFF7EA] font-bold text-xs flex items-center justify-center gap-2 shadow-md"
            >
              <Play size={16} fill="currentColor" />
              <span>{t(language, 'open_lyrics')}</span>
            </button>
          ) : songDetailsSong.externalUrl ? (
            <button
              onClick={() => {
                if (songDetailsSong.externalUrl) {
                  openExternalLink(songDetailsSong.externalUrl);
                  setSongDetailsSong(null);
                }
              }}
              className="flex-1 min-h-[44px] rounded-xl bg-[#2E6B4F] text-[#FFF7EA] font-bold text-xs flex items-center justify-center gap-2"
            >
              <ExternalLink size={16} />
              <span>{t(language, 'open_external')}</span>
            </button>
          ) : null}

          <button
            onClick={() => setSongDetailsSong(null)}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA]"
          >
            {t(language, 'close_btn')}
          </button>
        </div>
      </div>
    </div>
  );
};
