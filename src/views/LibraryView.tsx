import React, { useState, useMemo } from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { searchSongs } from '../utils/search';
import { Song, Playlist } from '../types';
import {
  Search,
  RefreshCw,
  FolderPlus,
  Plus,
  Play,
  ArrowUpDown,
  ListMusic,
  Trash2,
  ChevronRight,
  ChevronLeft,
  X,
  FileAudio,
} from 'lucide-react';

export const LibraryView: React.FC = () => {
  const {
    librarySubTab,
    setLibrarySubTab,
    deviceSongs,
    catalogSongs,
    allSongs,
    playlists,
    createPlaylist,
    removeSongFromPlaylist,
    reorderPlaylist,
    deletePlaylist,
    rescanDeviceMusic,
    isScanning,
    importAudioFiles,
    playSong,
    setFullPlayerOpen,
    language,
    setSongDetailsSong,
    showToast,
  } = useMusic();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'artist'>('title');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [showNewPlaylistModal, setShowNewPlaylistModal] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [selectedArtistFilter, setSelectedArtistFilter] = useState<string>('all');

  // Search Results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchSongs(allSongs, searchQuery);
  }, [allSongs, searchQuery]);

  // Unique artists for catalog browsing
  const catalogArtists = useMemo(() => {
    const set = new Set<string>();
    catalogSongs.forEach((s) => set.add(s.artist));
    return ['all', ...Array.from(set)];
  }, [catalogSongs]);

  // Filtered & sorted device songs
  const sortedDeviceSongs = useMemo(() => {
    return [...deviceSongs].sort((a, b) => {
      if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
      return a.title.localeCompare(b.title);
    });
  }, [deviceSongs, sortBy]);

  // Filtered & sorted catalog songs
  const sortedCatalogSongs = useMemo(() => {
    let list = catalogSongs;
    if (selectedArtistFilter !== 'all') {
      list = list.filter((s) => s.artist === selectedArtistFilter);
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'artist') return a.artist.localeCompare(b.artist);
      return a.title.localeCompare(b.title);
    });
  }, [catalogSongs, selectedArtistFilter, sortBy]);

  // Active Playlist
  const activePlaylist = playlists.find((p) => p.id === selectedPlaylistId);
  const activePlaylistSongs = useMemo(() => {
    if (!activePlaylist) return [];
    return activePlaylist.songIds
      .map((id) => allSongs.find((s) => s.id === id))
      .filter((s): s is Song => s !== undefined);
  }, [activePlaylist, allSongs]);

  const handleCreatePlaylist = () => {
    if (!newPlaylistTitle.trim()) return;
    const plId = createPlaylist(newPlaylistTitle.trim());
    setNewPlaylistTitle('');
    setShowNewPlaylistModal(false);
    setSelectedPlaylistId(plId);
    showToast(t(language, 'playlists_create_btn'));
  };

  const handleImportLocalFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const count = await importAudioFiles(e.target.files);
    showToast(
      language === 'om'
        ? `Faayiloonni sagalee ${count} dabalaniiru!`
        : `Imported ${count} audio files!`
    );
  };

  const movePlaylistSong = (index: number, direction: 'up' | 'down') => {
    if (!activePlaylist) return;
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= activePlaylist.songIds.length) return;

    const updatedIds = [...activePlaylist.songIds];
    const [moved] = updatedIds.splice(index, 1);
    updatedIds.splice(newIdx, 0, moved);
    reorderPlaylist(activePlaylist.id, updatedIds);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pb-28">
      {/* Critical Status Bar Safe Inset: Never overlaps Wi-Fi/Battery indicators! */}
      <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

      {/* Unified Search Bar */}
      <div className="pt-2 pb-3">
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-[#73766A] dark:text-[#FED7A5]/60 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(language, 'search_placeholder')}
            className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-[#272C39]/80 border border-[#DDD4C5] dark:border-[#384252] rounded-2xl text-xs text-[#20212B] dark:text-[#FED7A5] placeholder:text-[#73766A] focus:outline-none focus:border-[#9E6752] dark:focus:border-[#FED7A5] shadow-sm transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 p-1 text-[#73766A] hover:text-[#20212B] dark:text-[#FED7A5]/60 dark:hover:text-[#FED7A5]"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* If Search is Active: Show Unified Search Results */}
      {searchQuery.trim() ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#73766A] dark:text-[#FED7A5]/70">
              Search Results ({searchResults.length})
            </h2>
          </div>

          {searchResults.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#73766A]">
              No songs or lyrics matched &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map(({ song, matchedField, matchedSnippet }) => (
                <div key={song.id} className="space-y-1">
                  <SongRow song={song} onOpenMenu={(s) => setSongDetailsSong(s)} />
                  {matchedField === 'lyrics' && matchedSnippet && (
                    <div className="ml-14 -mt-1 px-2.5 py-1 rounded-lg bg-[#2D4354]/10 dark:bg-[#2D4354]/40 border border-[#DDD4C5] dark:border-[#384252]/40 text-[11px] text-[#20212B] dark:text-[#FED7A5]/90 italic">
                      &ldquo;{matchedSnippet}&rdquo;
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Regular Library Views */
        <div className="space-y-3">
          {/* Library Sub-Tabs */}
          {!selectedPlaylistId && (
            <div className="flex bg-[#EFE7DA] dark:bg-[#272C39]/60 p-1 rounded-2xl border border-[#DDD4C5] dark:border-[#384252]">
              <button
                onClick={() => setLibrarySubTab('device')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                  librarySubTab === 'device'
                    ? 'bg-[#9E6752] text-white shadow-sm'
                    : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                }`}
              >
                {t(language, 'tab_on_device')}
              </button>
              <button
                onClick={() => setLibrarySubTab('catalog')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                  librarySubTab === 'catalog'
                    ? 'bg-[#9E6752] text-white shadow-sm'
                    : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                }`}
              >
                {t(language, 'tab_catalog')}
              </button>
              <button
                onClick={() => setLibrarySubTab('playlists')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                  librarySubTab === 'playlists'
                    ? 'bg-[#9E6752] text-white shadow-sm'
                    : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                }`}
              >
                {t(language, 'tab_playlists')}
              </button>
            </div>
          )}

          {/* TAB 1: ON DEVICE */}
          {librarySubTab === 'device' && !selectedPlaylistId && (
            <div className="space-y-3">
              {/* Header actions: Rescan & Import Audio */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={rescanDeviceMusic}
                    disabled={isScanning}
                    className="px-3 py-1.5 rounded-xl bg-[#2D4354]/50 border border-[#384252] text-xs font-semibold text-[#FED7A5] hover:bg-[#2D4354] flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
                    <span>{isScanning ? t(language, 'scanning') : t(language, 'rescan')}</span>
                  </button>

                  <label className="px-3 py-1.5 rounded-xl bg-[#2D4354]/50 border border-[#384252] text-xs font-semibold text-[#FED7A5] hover:bg-[#2D4354] flex items-center gap-1.5 cursor-pointer">
                    <FolderPlus size={13} />
                    <span>{t(language, 'import_audio')}</span>
                    <input
                      type="file"
                      multiple
                      accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
                      onChange={handleImportLocalFiles}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Sort Toggle */}
                <button
                  onClick={() => setSortBy(sortBy === 'title' ? 'artist' : 'title')}
                  className="p-1.5 text-xs text-[#73766A] hover:text-[#FED7A5] flex items-center gap-1"
                  title="Toggle sort title/artist"
                >
                  <ArrowUpDown size={13} />
                  <span className="capitalize">{sortBy}</span>
                </button>
              </div>

              {/* Device Songs List */}
              <div className="space-y-2">
                {sortedDeviceSongs.map((song) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    contextList={sortedDeviceSongs}
                    onOpenMenu={(s) => setSongDetailsSong(s)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: CATALOG */}
          {librarySubTab === 'catalog' && !selectedPlaylistId && (
            <div className="space-y-3">
              {/* Artist Filter Pills & Sort */}
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar py-1">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {catalogArtists.map((artist) => {
                    const isSelected = selectedArtistFilter === artist;
                    return (
                      <button
                        key={artist}
                        onClick={() => setSelectedArtistFilter(artist)}
                        className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                          isSelected
                            ? 'bg-[#9E6752] text-[#FED7A5] shadow-sm'
                            : 'bg-[#272C39]/60 text-[#73766A] hover:text-[#FED7A5] border border-[#384252]'
                        }`}
                      >
                        {artist === 'all' ? 'All Artists' : artist}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setSortBy(sortBy === 'title' ? 'artist' : 'title')}
                  className="p-1.5 text-xs text-[#73766A] hover:text-[#FED7A5] flex items-center gap-1 flex-shrink-0"
                >
                  <ArrowUpDown size={13} />
                  <span className="capitalize">{sortBy}</span>
                </button>
              </div>

              {/* Catalog Songs List */}
              <div className="space-y-2">
                {sortedCatalogSongs.map((song) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    contextList={sortedCatalogSongs}
                    onOpenMenu={(s) => setSongDetailsSong(s)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PLAYLISTS */}
          {librarySubTab === 'playlists' && !selectedPlaylistId && (
            <div className="space-y-3">
              <button
                onClick={() => setShowNewPlaylistModal(true)}
                className="w-full py-3 px-4 rounded-2xl bg-[#9E6752] text-[#FED7A5] font-semibold text-xs flex items-center justify-center gap-2 shadow-md hover:bg-[#9E6752]/90 transition-all"
              >
                <Plus size={16} />
                <span>{t(language, 'playlists_create')}</span>
              </button>

              {playlists.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#73766A] space-y-1">
                  <p className="font-semibold text-[#FED7A5]">{t(language, 'playlists_empty')}</p>
                  <p>{t(language, 'playlists_empty_desc')}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {playlists.map((pl) => (
                    <div
                      key={pl.id}
                      onClick={() => setSelectedPlaylistId(pl.id)}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-[#272C39]/40 border border-transparent hover:border-[#384252] hover:bg-[#2D4354]/30 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#2D4354] flex items-center justify-center text-[#FED7A5] shadow-sm">
                          <ListMusic size={22} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#FED7A5]">{pl.name}</h3>
                          <p className="text-xs text-[#73766A]">
                            {pl.songIds.length} {t(language, 'playlists_song_count')}
                          </p>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-[#73766A]" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PLAYLIST DETAIL VIEW (When an individual playlist is selected) */}
          {selectedPlaylistId && activePlaylist && (
            <div className="space-y-4">
              {/* Back to Playlists Button & Title */}
              <div className="flex items-center justify-between pb-2 border-b border-[#384252]/50">
                <button
                  onClick={() => setSelectedPlaylistId(null)}
                  className="flex items-center gap-1 text-xs font-semibold text-[#73766A] hover:text-[#FED7A5]"
                >
                  <ChevronLeft size={16} />
                  <span>Back to Playlists</span>
                </button>
                <button
                  onClick={() => {
                    deletePlaylist(activePlaylist.id);
                    setSelectedPlaylistId(null);
                    showToast('Playlist deleted');
                  }}
                  className="p-1.5 text-[#73766A] hover:text-[#9E6752]"
                  aria-label="Delete playlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[#FED7A5]">{activePlaylist.name}</h2>
                  <p className="text-xs text-[#73766A]">
                    {activePlaylistSongs.length} {t(language, 'playlists_song_count')}
                  </p>
                </div>

                {activePlaylistSongs.length > 0 && (
                  <button
                    onClick={() => {
                      playSong(activePlaylistSongs[0], activePlaylistSongs);
                      setFullPlayerOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#9E6752] text-[#FED7A5] text-xs font-bold flex items-center gap-1.5 shadow-md hover:bg-[#9E6752]/90"
                  >
                    <Play size={14} fill="currentColor" />
                    <span>Play All</span>
                  </button>
                )}
              </div>

              {/* Playlist Song List with Reordering Controls */}
              {activePlaylistSongs.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#73766A]">
                  No songs in this playlist yet. Browse catalog or on-device songs and select &ldquo;Add to playlist&rdquo;.
                </div>
              ) : (
                <div className="space-y-2">
                  {activePlaylistSongs.map((song, idx) => (
                    <div key={`${song.id}_${idx}`} className="flex items-center gap-2">
                      <div className="flex flex-col gap-0.5 text-[#73766A]">
                        <button
                          disabled={idx === 0}
                          onClick={() => movePlaylistSong(idx, 'up')}
                          className="hover:text-[#FED7A5] disabled:opacity-20 text-[10px]"
                          aria-label="Move song up"
                        >
                          ▲
                        </button>
                        <button
                          disabled={idx === activePlaylistSongs.length - 1}
                          onClick={() => movePlaylistSong(idx, 'down')}
                          className="hover:text-[#FED7A5] disabled:opacity-20 text-[10px]"
                          aria-label="Move song down"
                        >
                          ▼
                        </button>
                      </div>

                      <div className="flex-1 min-w-0">
                        <SongRow
                          song={song}
                          contextList={activePlaylistSongs}
                          showRemoveFromPlaylist={true}
                          onRemoveFromPlaylist={(sId) => removeSongFromPlaylist(activePlaylist.id, sId)}
                          onOpenMenu={(s) => setSongDetailsSong(s)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* New Playlist Modal Prompt */}
      {showNewPlaylistModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#20212B] border border-[#384252] rounded-3xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-[#FED7A5]">{t(language, 'playlists_create')}</h3>
            <input
              type="text"
              autoFocus
              value={newPlaylistTitle}
              onChange={(e) => setNewPlaylistTitle(e.target.value)}
              placeholder={t(language, 'playlists_name_placeholder')}
              className="w-full px-3 py-2 text-xs bg-[#2D4354]/40 border border-[#384252] rounded-xl text-[#FED7A5] focus:outline-none focus:border-[#FED7A5]"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreatePlaylist();
              }}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowNewPlaylistModal(false)}
                className="px-3 py-1.5 text-xs text-[#73766A] hover:text-[#FED7A5]"
              >
                {t(language, 'cancel_btn')}
              </button>
              <button
                onClick={handleCreatePlaylist}
                className="px-4 py-2 bg-[#9E6752] text-[#FED7A5] rounded-xl text-xs font-semibold hover:bg-[#9E6752]/90"
              >
                {t(language, 'playlists_create_btn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
