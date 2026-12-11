import React, { useState, useMemo } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { X, Search, Plus, Check } from 'lucide-react';

export const AddSongsToPlaylistModal: React.FC = () => {
  const {
    addSongsPlaylistId,
    setAddSongsPlaylistId,
    playlists,
    allSongs,
    addSongToPlaylist,
    language,
    showToast,
  } = useMusic();

  const [query, setQuery] = useState('');

  const playlist = playlists.find(p => p.id === addSongsPlaylistId);

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allSongs;
    return allSongs.filter(
      s => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  }, [allSongs, query]);

  if (!addSongsPlaylistId || !playlist) return null;

  const handleToggleAdd = (songId: string) => {
    const res = addSongToPlaylist(playlist.id, songId);
    if (res.isDuplicate) {
      showToast(t(language, 'playlists_duplicate_warn'));
    } else {
      showToast(t(language, 'playlists_added_success'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)' }}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5D4B8] dark:border-[#4D3427]">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
              {t(language, 'playlists_add_songs')}
            </h3>
            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate">{playlist.name}</p>
          </div>
          <button
            onClick={() => setAddSongsPlaylistId(null)}
            className="w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative flex items-center">
          <Search size={15} className="absolute left-3 text-[#6A5344]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(language, 'search_placeholder')}
            className="w-full h-11 pl-9 pr-3 text-xs bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] focus:outline-none focus:border-[#9B2226]"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredSongs.map((song) => {
            const alreadyIn = playlist.songIds.includes(song.id);
            return (
              <button
                key={song.id}
                onClick={() => handleToggleAdd(song.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                  alreadyIn
                    ? 'bg-[#F5E9D3] dark:bg-[#3A251B] border-[#E5D4B8] dark:border-[#4D3427] opacity-80'
                    : 'bg-[#FFF7EA] dark:bg-[#2B1A12] border-[#E5D4B8] dark:border-[#4D3427] hover:border-[#9B2226]'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] truncate">
                    {song.title}
                  </p>
                  <p className="text-[11px] text-[#6A5344] dark:text-[#D6C4B2] truncate">{song.artist}</p>
                </div>
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    alreadyIn
                      ? 'bg-[#2E6B4F] text-[#FFF7EA]'
                      : 'bg-[#9B2226] text-[#FFF7EA]'
                  }`}
                >
                  {alreadyIn ? <Check size={14} /> : <Plus size={14} />}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setAddSongsPlaylistId(null)}
          className="w-full min-h-[44px] rounded-xl bg-[#2B1A12] dark:bg-[#D9A441] text-[#FFF7EA] dark:text-[#2B1A12] text-xs font-bold"
        >
          {t(language, 'close_btn')}
        </button>
      </div>
    </div>
  );
};
