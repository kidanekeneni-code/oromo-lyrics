import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useMusic } from '../context/MusicContext';
import { SongRow } from '../components/SongRow';
import { t } from '../utils/i18n';
import { searchSongs } from '../utils/search';
import { sortPlaylistSongIds } from '../utils/lrc';
import { Song } from '../types';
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
  ArrowLeft,
  X,
  FileText,
  Edit3,
  FolderOpen,
  WifiOff,
  AlertTriangle,
} from 'lucide-react';

export const LibraryView: React.FC = () => {
  const {
    librarySubTab,
    setLibrarySubTab,
    librarySearchQuery,
    setLibrarySearchQuery,
    librarySortBy,
    setLibrarySortBy,
    selectedPlaylistId,
    setSelectedPlaylistId,
    selectedArtistFilter,
    setSelectedArtistFilter,
    saveScrollPosition,
    getScrollPosition,
    isOnline,
    deviceSongs,
    catalogSongs,
    allSongs,
    playlists,
    createPlaylist,
    renamePlaylist,
    removeSongFromPlaylist,
    reorderPlaylist,
    setPlaylistSortMode,
    deletePlaylist,
    setAddSongsPlaylistId,
    rescanDeviceMusic,
    isScanning,
    importAudioFiles,
    importLrcFile,
    playSong,
    setFullPlayerOpen,
    language,
    setContextMenuSong,
    showToast,
  } = useMusic();

  const [showNewPlaylistModal, setShowNewPlaylistModal] = useState(false);
  const [newPlaylistTitle, setNewPlaylistTitle] = useState('');
  const [renamingPlaylist, setRenamingPlaylist] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeletePlaylist, setConfirmDeletePlaylist] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = getScrollPosition('library');
    }
  }, [getScrollPosition]);

  // Unified Search Results
  const searchResults = useMemo(() => {
    if (!librarySearchQuery.trim()) return [];
    return searchSongs(allSongs, librarySearchQuery);
  }, [allSongs, librarySearchQuery]);

  // Unique artists for catalog browsing
  const catalogArtists = useMemo(() => {
    const set = new Set<string>();
    catalogSongs.forEach((s) => set.add(s.artist));
    return ['all', ...Array.from(set)];
  }, [catalogSongs]);

  // Filtered & sorted device songs
  const sortedDeviceSongs = useMemo(() => {
    return [...deviceSongs].sort((a, b) => {
      if (librarySortBy === 'artist') return a.artist.localeCompare(b.artist);
      return a.title.localeCompare(b.title);
    });
  }, [deviceSongs, librarySortBy]);

  // Filtered & sorted catalog songs
  const sortedCatalogSongs = useMemo(() => {
    let list = catalogSongs;
    if (selectedArtistFilter !== 'all') {
      list = list.filter((s) => s.artist === selectedArtistFilter);
    }
    return [...list].sort((a, b) => {
      if (librarySortBy === 'artist') return a.artist.localeCompare(b.artist);
      return a.title.localeCompare(b.title);
    });
  }, [catalogSongs, selectedArtistFilter, librarySortBy]);

  // Active Playlist with alphabetical default / manual reorder sorting
  const activePlaylist = playlists.find((p) => p.id === selectedPlaylistId);
  const activePlaylistSortMode = activePlaylist?.sortMode || 'alpha';

  const activePlaylistSongs = useMemo(() => {
    if (!activePlaylist) return [];
    const orderedIds = sortPlaylistSongIds(
      activePlaylist.songIds,
      allSongs,
      activePlaylistSortMode
    );
    return orderedIds
      .map((id) => allSongs.find((s) => s.id === id))
      .filter((s): s is Song => s !== undefined);
  }, [activePlaylist, activePlaylistSortMode, allSongs]);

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
    if (count > 0) {
      showToast(
        language === 'om'
          ? `Faayiloonni sagalee ${count} dabalaniiru!`
          : `Imported ${count} audio files!`
      );
    }
  };

  const handleStandaloneLrcImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const res = await importLrcFile(file);
    if (res.success) {
      showToast(t(language, 'sync_save_success'));
    } else if (!res.needsSelection) {
      showToast(t(language, 'sync_lrc_import_error'));
    }
    e.target.value = '';
  };

  const movePlaylistSong = (index: number, direction: 'up' | 'down') => {
    if (!activePlaylist) return;
    const currentOrder = activePlaylistSongs.map(s => s.id);
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= currentOrder.length) return;

    const updatedIds = [...currentOrder];
    const [moved] = updatedIds.splice(index, 1);
    updatedIds.splice(newIdx, 0, moved);
    reorderPlaylist(activePlaylist.id, updatedIds);
  };

  return (
    <div
      ref={scrollRef}
      onScroll={(e) => saveScrollPosition('library', e.currentTarget.scrollTop)}
      className="flex-1 min-h-0 overflow-y-auto px-4 pb-36"
    >
      <div className="max-w-5xl mx-auto">
        <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

        <header className="pt-2 pb-3">
          <h1 className="font-display text-3xl font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
            {t(language, 'nav_library')}
          </h1>
        </header>

        {!isOnline && (
          <div className="mb-3 px-4 py-3 rounded-2xl bg-[#2E6B4F]/15 border border-[#2E6B4F]/30 text-xs font-semibold text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-2">
            <WifiOff size={15} className="text-[#2E6B4F] flex-shrink-0" />
            <span>{t(language, 'offline_notice')}</span>
          </div>
        )}

        {/* Unified Search Bar */}
        <div className="pb-4">
          <div className="relative flex items-center">
            <Search size={18} className="absolute left-3.5 text-[#6A5344] dark:text-[#D6C4B2] pointer-events-none" />
            <input
              type="text"
              value={librarySearchQuery}
              onChange={(e) => setLibrarySearchQuery(e.target.value)}
              placeholder={t(language, 'search_placeholder')}
              className="w-full h-12 pl-10 pr-10 bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl text-sm text-[#2B1A12] dark:text-[#FFF7EA] placeholder:text-[#6A5344] focus:outline-none focus:border-[#9B2226]"
            />
            {librarySearchQuery && (
              <button
                onClick={() => setLibrarySearchQuery('')}
                className="absolute right-2.5 w-8 h-8 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA]"
                aria-label={t(language, 'close_btn')}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Unified Search Results */}
        {librarySearchQuery.trim() ? (
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A5344] dark:text-[#D6C4B2]">
              {t(language, 'search_results')} ({searchResults.length})
            </h2>

            {searchResults.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#6A5344] dark:text-[#D6C4B2]">
                {t(language, 'search_empty')}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map(({ song, matchedField, matchedSnippet }) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    matchedSnippet={matchedField === 'lyrics' ? matchedSnippet : undefined}
                    onOpenMenu={(s) => setContextMenuSong(s)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* 3 Library Sub-Tabs */}
            {!selectedPlaylistId && (
              <div className="grid grid-cols-3 gap-1.5 bg-[#F5E9D3] dark:bg-[#3A251B] p-1 rounded-2xl border border-[#E5D4B8] dark:border-[#4D3427]">
                <button
                  onClick={() => setLibrarySubTab('device')}
                  className={`min-h-[42px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap ${
                    librarySubTab === 'device'
                      ? 'bg-[#9B2226] text-[#FFF7EA]'
                      : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                  }`}
                >
                  {t(language, 'tab_on_device')}
                </button>
                <button
                  onClick={() => setLibrarySubTab('catalog')}
                  className={`min-h-[42px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap ${
                    librarySubTab === 'catalog'
                      ? 'bg-[#9B2226] text-[#FFF7EA]'
                      : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                  }`}
                >
                  {t(language, 'tab_catalog')}
                </button>
                <button
                  onClick={() => setLibrarySubTab('playlists')}
                  className={`min-h-[42px] px-2 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap ${
                    librarySubTab === 'playlists'
                      ? 'bg-[#9B2226] text-[#FFF7EA]'
                      : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                  }`}
                >
                  {t(language, 'tab_playlists')}
                </button>
              </div>
            )}

            {/* TAB 1: ON DEVICE */}
            {librarySubTab === 'device' && !selectedPlaylistId && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={rescanDeviceMusic}
                      disabled={isScanning}
                      className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
                      <span>{isScanning ? t(language, 'scanning') : t(language, 'rescan')}</span>
                    </button>

                    <label className="min-h-[40px] px-3 rounded-xl bg-[#2E6B4F] text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      <FolderPlus size={13} />
                      <span>{t(language, 'import_audio')}</span>
                      <input
                        type="file"
                        multiple
                        accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac"
                        onChange={handleImportLocalFiles}
                        className="hidden"
                      />
                    </label>

                    <label className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1.5 cursor-pointer">
                      <FolderOpen size={13} />
                      <span>{t(language, 'import_folder')}</span>
                      <input
                        type="file"
                        multiple
                        {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
                        onChange={handleImportLocalFiles}
                        className="hidden"
                      />
                    </label>

                    <label className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1.5 cursor-pointer">
                      <FileText size={13} />
                      <span>{t(language, 'import_lrc_btn')}</span>
                      <input
                        type="file"
                        accept=".lrc"
                        onChange={handleStandaloneLrcImport}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    onClick={() => setLibrarySortBy(librarySortBy === 'title' ? 'artist' : 'title')}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA] inline-flex items-center gap-1.5"
                  >
                    <ArrowUpDown size={13} />
                    <span>{librarySortBy === 'title' ? t(language, 'sort_title') : t(language, 'sort_artist')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortedDeviceSongs.map((song) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      contextList={sortedDeviceSongs}
                      onOpenMenu={(s) => setContextMenuSong(s)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: CATALOG */}
            {librarySubTab === 'catalog' && !selectedPlaylistId && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                    {catalogArtists.map((artist) => {
                      const isSelected = selectedArtistFilter === artist;
                      return (
                        <button
                          key={artist}
                          onClick={() => setSelectedArtistFilter(artist)}
                          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                            isSelected
                              ? 'bg-[#9B2226] text-[#FFF7EA]'
                              : 'bg-white dark:bg-[#332017] text-[#6A5344] dark:text-[#D6C4B2] border border-[#E5D4B8] dark:border-[#4D3427]'
                          }`}
                        >
                          {artist === 'all' ? t(language, 'all_artists') : artist}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setLibrarySortBy(librarySortBy === 'title' ? 'artist' : 'title')}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2] inline-flex items-center gap-1.5 flex-shrink-0"
                  >
                    <ArrowUpDown size={13} />
                    <span>{librarySortBy === 'title' ? t(language, 'sort_title') : t(language, 'sort_artist')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortedCatalogSongs.map((song) => (
                    <SongRow
                      key={song.id}
                      song={song}
                      contextList={sortedCatalogSongs}
                      onOpenMenu={(s) => setContextMenuSong(s)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PLAYLISTS */}
            {librarySubTab === 'playlists' && !selectedPlaylistId && (
              <div className="space-y-4">
                <button
                  onClick={() => setShowNewPlaylistModal(true)}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-[#9B2226] text-[#FFF7EA] font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:opacity-95"
                >
                  <Plus size={18} />
                  <span>{t(language, 'playlists_create')}</span>
                </button>

                {playlists.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#6A5344] dark:text-[#D6C4B2] space-y-1">
                    <p className="font-bold text-[#2B1A12] dark:text-[#FFF7EA]">{t(language, 'playlists_empty')}</p>
                    <p>{t(language, 'playlists_empty_desc')}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {playlists.map((pl) => (
                      <div
                        key={pl.id}
                        onClick={() => setSelectedPlaylistId(pl.id)}
                        className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] hover:border-[#D9A441] cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-[#2B1A12] flex items-center justify-center text-[#D9A441] flex-shrink-0">
                            <ListMusic size={22} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA] truncate">
                              {pl.name}
                            </h3>
                            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                              {pl.songIds.length} {t(language, 'playlists_song_count')}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-[#6A5344] flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PLAYLIST DETAIL VIEW */}
            {selectedPlaylistId && activePlaylist && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#E5D4B8] dark:border-[#4D3427]">
                  <button
                    onClick={() => {
                      setSelectedPlaylistId(null);
                      setRenamingPlaylist(false);
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-[#F5E9D3] dark:bg-[#3A251B] flex items-center gap-1.5 text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA]"
                  >
                    <ArrowLeft size={16} />
                    <span>{t(language, 'playlists_back')}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setRenameValue(activePlaylist.name);
                        setRenamingPlaylist(true);
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1"
                    >
                      <Edit3 size={14} />
                      <span>{t(language, 'playlists_rename')}</span>
                    </button>

                    <button
                      onClick={() => setConfirmDeletePlaylist(true)}
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-[#9B2226]/30 text-[#9B2226] flex items-center justify-center"
                      aria-label={t(language, 'playlists_delete')}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {renamingPlaylist ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      className="flex-1 h-11 px-3 text-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA]"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && renameValue.trim()) {
                          renamePlaylist(activePlaylist.id, renameValue);
                          setRenamingPlaylist(false);
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        if (renameValue.trim()) {
                          renamePlaylist(activePlaylist.id, renameValue);
                        }
                        setRenamingPlaylist(false);
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-[#9B2226] text-[#FFF7EA] text-xs font-bold"
                    >
                      {t(language, 'save_btn')}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                        {activePlaylist.name}
                      </h2>
                      <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                        {activePlaylistSongs.length} {t(language, 'playlists_song_count')}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setAddSongsPlaylistId(activePlaylist.id)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-[#2E6B4F] text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus size={15} />
                        <span>{t(language, 'playlists_add_songs')}</span>
                      </button>

                      <button
                        onClick={() =>
                          setPlaylistSortMode(
                            activePlaylist.id,
                            activePlaylistSortMode === 'alpha' ? 'manual' : 'alpha'
                          )
                        }
                        className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-xs font-bold text-[#2B1A12] dark:text-[#FFF7EA] inline-flex items-center gap-1"
                      >
                        <ArrowUpDown size={13} />
                        <span>
                          {activePlaylistSortMode === 'alpha'
                            ? t(language, 'playlists_sort_alpha')
                            : t(language, 'playlists_sort_manual')}
                        </span>
                      </button>

                      {activePlaylistSongs.length > 0 && (
                        <button
                          onClick={() => {
                            playSong(activePlaylistSongs[0], activePlaylistSongs);
                            setFullPlayerOpen(true);
                          }}
                          className="min-h-[42px] px-4 rounded-xl bg-[#9B2226] text-[#FFF7EA] text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Play size={14} fill="currentColor" />
                          <span>{t(language, 'playlists_play_all')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activePlaylistSongs.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#6A5344] dark:text-[#D6C4B2]">
                    {t(language, 'playlists_empty_songs')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activePlaylistSongs.map((song, idx) => (
                      <div key={`${song.id}_${idx}`} className="flex items-center gap-2">
                        {activePlaylistSortMode === 'manual' && (
                          <div className="flex flex-col gap-1 text-[#6A5344]">
                            <button
                              disabled={idx === 0}
                              onClick={() => movePlaylistSong(idx, 'up')}
                              className="w-8 h-8 rounded-lg border border-[#E5D4B8] dark:border-[#4D3427] disabled:opacity-25 text-xs font-bold"
                              aria-label="Move up"
                            >
                              ▲
                            </button>
                            <button
                              disabled={idx === activePlaylistSongs.length - 1}
                              onClick={() => movePlaylistSong(idx, 'down')}
                              className="w-8 h-8 rounded-lg border border-[#E5D4B8] dark:border-[#4D3427] disabled:opacity-25 text-xs font-bold"
                              aria-label="Move down"
                            >
                              ▼
                            </button>
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <SongRow
                            song={song}
                            contextList={activePlaylistSongs}
                            showRemoveFromPlaylist={true}
                            onRemoveFromPlaylist={(sId) => {
                              removeSongFromPlaylist(activePlaylist.id, sId);
                              showToast(t(language, 'playlists_removed_success'));
                            }}
                            onOpenMenu={(s) => setContextMenuSong(s)}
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

        {/* New Playlist Modal */}
        {showNewPlaylistModal && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-3xl p-5 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                {t(language, 'playlists_create')}
              </h3>
              <input
                type="text"
                autoFocus
                value={newPlaylistTitle}
                onChange={(e) => setNewPlaylistTitle(e.target.value)}
                placeholder={t(language, 'playlists_name_placeholder')}
                className="w-full h-11 px-3 text-sm bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreatePlaylist();
                }}
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowNewPlaylistModal(false)}
                  className="min-h-[40px] px-3 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
                >
                  {t(language, 'cancel_btn')}
                </button>
                <button
                  onClick={handleCreatePlaylist}
                  className="min-h-[40px] px-4 bg-[#9B2226] text-[#FFF7EA] rounded-xl text-xs font-bold"
                >
                  {t(language, 'playlists_create_btn')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Playlist Confirmation */}
        {confirmDeletePlaylist && activePlaylist && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#9B2226]/15 text-[#9B2226]">
                  <AlertTriangle size={20} />
                </div>
                <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                  {t(language, 'playlists_delete')}
                </h3>
              </div>
              <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                {t(language, 'playlists_delete_confirm')}
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setConfirmDeletePlaylist(false)}
                  className="min-h-[40px] px-3 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
                >
                  {t(language, 'cancel_btn')}
                </button>
                <button
                  onClick={() => {
                    deletePlaylist(activePlaylist.id);
                    setSelectedPlaylistId(null);
                    setConfirmDeletePlaylist(false);
                    showToast(t(language, 'playlists_delete'));
                  }}
                  className="min-h-[40px] px-4 bg-[#9B2226] text-[#FFF7EA] rounded-xl text-xs font-bold"
                >
                  {t(language, 'confirm_btn')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
