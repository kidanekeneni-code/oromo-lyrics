import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { X, ListPlus, FileEdit, FolderSearch, Info, ExternalLink } from 'lucide-react';

export const ContextMenuModal: React.FC = () => {
  const {
    contextMenuSong,
    setContextMenuSong,
    setPlaylistModalSong,
    setLyricsEditorSong,
    setLocateFileSong,
    setSongDetailsSong,
    openExternalLink,
    getSongLyrics,
    personalLyrics,
    language,
  } = useMusic();

  if (!contextMenuSong) return null;

  const { type } = getSongLyrics(contextMenuSong);
  const hasPersonal = Boolean(personalLyrics[contextMenuSong.id]);
  const hasLyrics = type !== 'none' || hasPersonal;
  const isMissingDeviceFile = contextMenuSong.source === 'device' && !contextMenuSong.isAvailable;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      onClick={() => setContextMenuSong(null)}
    >
      <div
        className="w-full sm:max-w-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E5D4B8] dark:border-[#4D3427] flex items-center justify-between">
          <div className="min-w-0 pr-3">
            <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA] truncate">
              {contextMenuSong.title}
            </h3>
            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate mt-0.5">
              {contextMenuSong.artist}
            </p>
          </div>
          <button
            onClick={() => setContextMenuSong(null)}
            className="w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B]"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-2 space-y-1">
          <button
            onClick={() => {
              setPlaylistModalSong(contextMenuSong);
              setContextMenuSong(null);
            }}
            className="w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-sm font-semibold text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] transition-colors"
          >
            <ListPlus size={18} className="text-[#9B2226] dark:text-[#D9A441] flex-shrink-0" />
            <span>{t(language, 'menu_add_to_playlist')}</span>
          </button>

          <button
            onClick={() => {
              setLyricsEditorSong(contextMenuSong);
              setContextMenuSong(null);
            }}
            className="w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-sm font-semibold text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] transition-colors"
          >
            <FileEdit size={18} className="text-[#2E6B4F] dark:text-[#D9A441] flex-shrink-0" />
            <span>{hasLyrics ? t(language, 'menu_edit_lyrics') : t(language, 'menu_add_lyrics')}</span>
          </button>

          {isMissingDeviceFile && (
            <button
              onClick={() => {
                setLocateFileSong(contextMenuSong);
                setContextMenuSong(null);
              }}
              className="w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-sm font-semibold text-[#9B2226] dark:text-[#D9A441] bg-[#9B2226]/10 hover:bg-[#9B2226]/20 transition-colors"
            >
              <FolderSearch size={18} className="text-[#9B2226] flex-shrink-0" />
              <span>{t(language, 'menu_locate_file')}</span>
            </button>
          )}

          <button
            onClick={() => {
              setSongDetailsSong(contextMenuSong);
              setContextMenuSong(null);
            }}
            className="w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-sm font-semibold text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] transition-colors"
          >
            <Info size={18} className="text-[#6A5344] dark:text-[#D6C4B2] flex-shrink-0" />
            <span>{t(language, 'menu_song_details')}</span>
          </button>

          {contextMenuSong.externalUrl && (
            <button
              onClick={() => {
                if (contextMenuSong.externalUrl) {
                  openExternalLink(contextMenuSong.externalUrl);
                }
                setContextMenuSong(null);
              }}
              className="w-full min-h-[44px] flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-sm font-semibold text-[#2B1A12] dark:text-[#FFF7EA] hover:bg-[#F5E9D3] dark:hover:bg-[#3A251B] transition-colors"
            >
              <ExternalLink size={18} className="text-[#6A5344] dark:text-[#D6C4B2] flex-shrink-0" />
              <span>{t(language, 'menu_open_external')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
