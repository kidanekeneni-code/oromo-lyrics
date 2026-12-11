import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { X, Plus, Check, ListMusic } from 'lucide-react';

export const PlaylistModal: React.FC = () => {
  const {
    playlistModalSong,
    setPlaylistModalSong,
    playlists,
    createPlaylist,
    addSongToPlaylist,
    language,
    showToast,
  } = useMusic();

  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [showCreateInput, setShowCreateInput] = useState(false);

  if (!playlistModalSong) return null;

  const handleSelectPlaylist = (playlistId: string) => {
    const res = addSongToPlaylist(playlistId, playlistModalSong.id);
    if (res.isDuplicate) {
      showToast(t(language, 'playlists_duplicate_warn'));
    } else {
      showToast(t(language, 'playlists_added_success'));
      setPlaylistModalSong(null);
    }
  };

  const handleCreateAndAdd = () => {
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName.trim(), playlistModalSong.id);
    showToast(t(language, 'playlists_added_success'));
    setNewPlaylistName('');
    setShowCreateInput(false);
    setPlaylistModalSong(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)' }}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5D4B8] dark:border-[#4D3427]">
          <div className="min-w-0 pr-2">
            <h3 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
              {t(language, 'menu_add_to_playlist')}
            </h3>
            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate max-w-[280px]">
              {playlistModalSong.title} — {playlistModalSong.artist}
            </p>
          </div>
          <button
            onClick={() => setPlaylistModalSong(null)}
            className="w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>
        </div>

        {showCreateInput ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder={t(language, 'playlists_name_placeholder')}
              className="flex-1 h-11 px-3 text-xs bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateAndAdd();
              }}
            />
            <button
              onClick={handleCreateAndAdd}
              className="min-h-[44px] px-3 bg-[#9B2226] text-[#FFF7EA] rounded-xl text-xs font-bold"
            >
              {t(language, 'playlists_create_btn')}
            </button>
            <button
              onClick={() => setShowCreateInput(false)}
              className="p-2 text-xs text-[#6A5344]"
              aria-label={t(language, 'cancel_btn')}
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateInput(true)}
            className="w-full min-h-[44px] px-3 border border-dashed border-[#E5D4B8] dark:border-[#4D3427] hover:border-[#9B2226] rounded-xl text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] flex items-center justify-center gap-2 bg-[#FFF7EA] dark:bg-[#2B1A12]"
          >
            <Plus size={16} />
            <span>{t(language, 'playlists_create')}</span>
          </button>
        )}

        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
          {playlists.length === 0 ? (
            <p className="text-xs text-center text-[#6A5344] py-4">{t(language, 'playlists_empty')}</p>
          ) : (
            playlists.map((pl) => {
              const alreadyIn = pl.songIds.includes(playlistModalSong.id);
              return (
                <button
                  key={pl.id}
                  onClick={() => handleSelectPlaylist(pl.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                    alreadyIn
                      ? 'bg-[#F5E9D3] dark:bg-[#3A251B] border-[#E5D4B8] dark:border-[#4D3427] opacity-80'
                      : 'bg-[#FFF7EA] dark:bg-[#2B1A12] border-[#E5D4B8] dark:border-[#4D3427] hover:border-[#9B2226]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ListMusic size={18} className="text-[#9B2226] dark:text-[#D9A441]" />
                    <div>
                      <p className="text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA]">{pl.name}</p>
                      <p className="text-[10px] text-[#6A5344] dark:text-[#D6C4B2]">
                        {pl.songIds.length} {t(language, 'playlists_song_count')}
                      </p>
                    </div>
                  </div>
                  {alreadyIn && <Check size={16} className="text-[#2E6B4F] dark:text-[#D9A441]" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
