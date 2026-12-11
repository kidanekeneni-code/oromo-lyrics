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
    const newId = createPlaylist(newPlaylistName.trim(), playlistModalSong.id);
    showToast(t(language, 'playlists_added_success'));
    setNewPlaylistName('');
    setShowCreateInput(false);
    setPlaylistModalSong(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 animate-in fade-in"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
      }}
    >
      <div className="w-full sm:max-w-md bg-[#20212B] border border-[#384252] rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#384252]">
          <div>
            <h3 className="text-base font-bold text-[#FED7A5]">{t(language, 'menu_add_to_playlist')}</h3>
            <p className="text-xs text-[#73766A] truncate max-w-[280px]">
              {playlistModalSong.title} — {playlistModalSong.artist}
            </p>
          </div>
          <button
            onClick={() => setPlaylistModalSong(null)}
            className="p-1.5 text-[#FED7A5]/70 hover:text-[#FED7A5] rounded-full hover:bg-[#2D4354]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Create new playlist option */}
        {showCreateInput ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder={t(language, 'playlists_name_placeholder')}
              className="flex-1 px-3 py-2 text-xs bg-[#2D4354]/40 border border-[#384252] rounded-xl text-[#FED7A5] focus:outline-none focus:border-[#FED7A5]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateAndAdd();
              }}
            />
            <button
              onClick={handleCreateAndAdd}
              className="px-3 py-2 bg-[#9E6752] text-[#FED7A5] rounded-xl text-xs font-semibold hover:bg-[#9E6752]/90"
            >
              {t(language, 'playlists_create_btn')}
            </button>
            <button
              onClick={() => setShowCreateInput(false)}
              className="p-2 text-xs text-[#73766A] hover:text-[#FED7A5]"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateInput(true)}
            className="w-full py-2.5 px-3 border border-dashed border-[#384252] hover:border-[#FED7A5]/50 rounded-xl text-xs font-semibold text-[#FED7A5] flex items-center justify-center gap-2 bg-[#2D4354]/20 transition-all"
          >
            <Plus size={16} />
            <span>{t(language, 'playlists_create')}</span>
          </button>
        )}

        {/* Existing playlists list */}
        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
          {playlists.length === 0 ? (
            <p className="text-xs text-center text-[#73766A] py-4">{t(language, 'playlists_empty')}</p>
          ) : (
            playlists.map((pl) => {
              const alreadyIn = pl.songIds.includes(playlistModalSong.id);
              return (
                <button
                  key={pl.id}
                  onClick={() => handleSelectPlaylist(pl.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    alreadyIn
                      ? 'bg-[#2D4354]/40 border-[#384252] opacity-75'
                      : 'bg-[#272C39]/40 border-transparent hover:bg-[#2D4354]/30 hover:border-[#384252]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <ListMusic size={18} className="text-[#9E6752]" />
                    <div>
                      <p className="text-xs font-semibold text-[#FED7A5]">{pl.name}</p>
                      <p className="text-[10px] text-[#73766A]">
                        {pl.songIds.length} {t(language, 'playlists_song_count')}
                      </p>
                    </div>
                  </div>
                  {alreadyIn && <Check size={16} className="text-[#FED7A5]" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
