import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Song,
  Playlist,
  LyricLine,
  PersonalLyricEntry,
  PendingLrcImport,
  RepeatMode,
  AppLanguage,
  AppTheme,
  LyricsTextSize,
  BackupData,
} from '../types';
import { INITIAL_CATALOG_SONGS, INITIAL_DEVICE_SONGS } from '../data/songs';
import { audioPlayer } from '../services/audioPlayer';
import { getNextSongIndex, getPreviousSongIndex, generateShuffledIndices } from '../utils/queue';
import { validateBackupData, mergeBackupData } from '../utils/backup';
import { parseLRC, matchSongForLrc } from '../utils/lrc';
import { saveAudioBlob, loadAudioBlobUrl, readAudioDuration } from '../utils/audioStorage';
import { t } from '../utils/i18n';

interface MusicContextType {
  // Navigation & Preserved UI State
  activeTab: 'home' | 'library' | 'favorites' | 'settings';
  setActiveTab: (tab: 'home' | 'library' | 'favorites' | 'settings') => void;
  librarySubTab: 'device' | 'catalog' | 'playlists';
  setLibrarySubTab: (tab: 'device' | 'catalog' | 'playlists') => void;
  librarySearchQuery: string;
  setLibrarySearchQuery: (q: string) => void;
  librarySortBy: 'title' | 'artist';
  setLibrarySortBy: (s: 'title' | 'artist') => void;
  selectedPlaylistId: string | null;
  setSelectedPlaylistId: (id: string | null) => void;
  selectedArtistFilter: string;
  setSelectedArtistFilter: (artist: string) => void;
  saveScrollPosition: (key: string, pos: number) => void;
  getScrollPosition: (key: string) => number;

  // Connectivity & Permissions
  isOnline: boolean;
  musicAccessGranted: boolean;
  setMusicAccessGranted: (granted: boolean) => void;

  // Player state
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  isShuffled: boolean;
  fullPlayerOpen: boolean;
  setFullPlayerOpen: (open: boolean) => void;
  activeQueue: Song[];
  playbackError: string | null;
  retryPlayback: () => void;
  clearPlaybackError: () => void;

  // User Data
  deviceSongs: Song[];
  catalogSongs: Song[];
  allSongs: Song[];
  playlists: Playlist[];
  favorites: string[];
  recentlyPlayed: string[];
  personalLyrics: Record<string, PersonalLyricEntry>;

  // Preferences
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  lyricsTextSize: LyricsTextSize;
  setLyricsTextSize: (size: LyricsTextSize) => void;
  welcomeCompleted: boolean;
  setWelcomeCompleted: (completed: boolean) => void;

  // Actions
  playSong: (song: Song, contextList?: Song[]) => Promise<void>;
  openSongPage: (song: Song, contextList?: Song[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  seek: (seconds: number) => void;
  toggleFavorite: (songId: string) => void;
  isFavorite: (songId: string) => boolean;
  toggleShuffle: () => void;
  cycleRepeat: () => void;

  // Playlists
  createPlaylist: (name: string, initialSongId?: string) => string;
  addSongToPlaylist: (playlistId: string, songId: string) => { success: boolean; isDuplicate?: boolean };
  removeSongFromPlaylist: (playlistId: string, songId: string) => void;
  renamePlaylist: (playlistId: string, newName: string) => void;
  reorderPlaylist: (playlistId: string, newSongIds: string[]) => void;
  setPlaylistSortMode: (playlistId: string, mode: 'alpha' | 'manual') => void;
  deletePlaylist: (playlistId: string) => void;

  // Lyrics
  savePersonalLyrics: (
    songId: string,
    lines: LyricLine[],
    rawLyrics?: string,
    type?: 'synced' | 'unsynced',
    titleOverride?: string,
    artistOverride?: string
  ) => void;
  deletePersonalLyrics: (songId: string) => void;
  getSongLyrics: (song: Song) => { lines: LyricLine[]; type: 'synced' | 'unsynced' | 'none'; rawLyrics?: string };
  importLrcFile: (
    file: File,
    targetSongId?: string
  ) => Promise<{ success: boolean; matchedSongId?: string; needsSelection?: boolean; lineCount: number }>;
  pendingLrcImport: PendingLrcImport | null;
  setPendingLrcImport: (pending: PendingLrcImport | null) => void;
  resolvePendingLrcImport: (songId: string) => void;

  // Modals & Menus
  contextMenuSong: Song | null;
  setContextMenuSong: (song: Song | null) => void;
  lyricsEditorSong: Song | null;
  setLyricsEditorSong: (song: Song | null) => void;
  playlistModalSong: Song | null;
  setPlaylistModalSong: (song: Song | null) => void;
  addSongsPlaylistId: string | null;
  setAddSongsPlaylistId: (playlistId: string | null) => void;
  songDetailsSong: Song | null;
  setSongDetailsSong: (song: Song | null) => void;
  locateFileSong: Song | null;
  setLocateFileSong: (song: Song | null) => void;
  externalLinkUrl: string | null;
  openExternalLink: (url: string) => void;
  closeExternalLink: () => void;

  // File & Access management
  rescanDeviceMusic: () => Promise<number>;
  isScanning: boolean;
  importAudioFiles: (files: FileList | File[]) => Promise<number>;
  locateMissingFile: (songId: string, file: File) => Promise<boolean>;

  // Data management & Backup
  clearHistory: () => void;
  clearFavorites: () => void;
  clearPlaylists: () => void;
  clearPersonalLyrics: () => void;
  exportData: (type: 'all' | 'lyrics' | 'playlists') => string;
  importBackup: (jsonContent: string) => { success: boolean; message: string };

  // Toast / Status notification
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MusicContext = createContext<MusicContextType | null>(null);

const STORAGE_KEYS = {
  LANGUAGE: 'oromolyrics_lang',
  THEME: 'oromolyrics_theme',
  LYRICS_SIZE: 'oromolyrics_lyrics_size',
  WELCOME: 'oromolyrics_welcome_completed',
  MUSIC_ACCESS: 'oromolyrics_music_access',
  FAVORITES: 'oromolyrics_favorites',
  RECENT: 'oromolyrics_recent',
  PLAYLISTS: 'oromolyrics_playlists',
  PERSONAL_LYRICS: 'oromolyrics_personal_lyrics',
  DEVICE_SONGS: 'oromolyrics_device_songs',
};

const AUDIO_EXTENSIONS = ['.mp3', '.m4a', '.aac', '.wav', '.ogg', '.flac'];

function isSupportedAudioFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  return file.type.startsWith('audio/') || AUDIO_EXTENSIONS.some(ext => lower.endsWith(ext));
}

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation & preserved Library UI state
  const [activeTab, setActiveTab] = useState<'home' | 'library' | 'favorites' | 'settings'>('home');
  const [librarySubTab, setLibrarySubTab] = useState<'device' | 'catalog' | 'playlists'>('catalog');
  const [librarySearchQuery, setLibrarySearchQuery] = useState<string>('');
  const [librarySortBy, setLibrarySortBy] = useState<'title' | 'artist'>('title');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [selectedArtistFilter, setSelectedArtistFilter] = useState<string>('all');
  const scrollPositionsRef = useRef<Record<string, number>>({});

  const saveScrollPosition = useCallback((key: string, pos: number) => {
    scrollPositionsRef.current[key] = pos;
  }, []);

  const getScrollPosition = useCallback((key: string) => {
    return scrollPositionsRef.current[key] || 0;
  }, []);

  // Online / Offline state
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Preferences (Default Afaan Oromoo and Dark mode as required)
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as AppLanguage) || 'om';
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    return (localStorage.getItem(STORAGE_KEYS.THEME) as AppTheme) || 'light';
  });

  const [lyricsTextSize, setLyricsTextSizeState] = useState<LyricsTextSize>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LYRICS_SIZE) as LyricsTextSize) || 'md';
  });

  const [welcomeCompleted, setWelcomeCompletedState] = useState<boolean>(() => {
    return true;
  });

  const [musicAccessGranted, setMusicAccessGrantedState] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.MUSIC_ACCESS) !== 'false';
  });

  // Collections
  const [rawCatalogSongs] = useState<Song[]>(INITIAL_CATALOG_SONGS);
  const [rawDeviceSongs, setRawDeviceSongs] = useState<Song[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DEVICE_SONGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_DEVICE_SONGS;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return saved ? JSON.parse(saved) : ['cat_ali_birra_karaa', 'cat_hachalu_maalan_jira'];
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.RECENT);
    return saved ? JSON.parse(saved) : ['cat_ali_birra_karaa'];
  });

  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PLAYLISTS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [
      {
        id: 'pl_favorites_mix',
        name: 'Sirboota Filataman (Favorites Mix)',
        songIds: ['cat_ali_birra_karaa', 'cat_hachalu_maalan_jira', 'cat_ali_birra_ammaleen'],
        sortMode: 'alpha',
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now() - 86400000,
      },
    ];
  });

  const [personalLyrics, setPersonalLyrics] = useState<Record<string, PersonalLyricEntry>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PERSONAL_LYRICS);
    return saved ? JSON.parse(saved) : {};
  });

  // Hydrate persisted audio blobs from IndexedDB on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const updates: Record<string, { url: string | null }> = {};
      let needsUpdate = false;

      for (const s of rawDeviceSongs) {
        if (s.hasLocalBlob) {
          const url = await loadAudioBlobUrl(s.id);
          updates[s.id] = { url };
          needsUpdate = true;
        } else if (s.audioUrl && s.audioUrl.startsWith('blob:')) {
          updates[s.id] = { url: null };
          needsUpdate = true;
        }
      }

      if (!cancelled && needsUpdate) {
        setRawDeviceSongs(prev =>
          prev.map(song => {
            if (updates[song.id]) {
              const restoredUrl = updates[song.id].url;
              if (restoredUrl) {
                return { ...song, audioUrl: restoredUrl, isAvailable: true };
              }
              return { ...song, audioUrl: undefined, isAvailable: false };
            }
            return song;
          })
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Playback state
  const [currentSongId, setCurrentSongId] = useState<string | null>(() => INITIAL_CATALOG_SONGS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(INITIAL_CATALOG_SONGS[0].duration);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [activeQueue, setActiveQueue] = useState<Song[]>(INITIAL_CATALOG_SONGS);
  const [fullPlayerOpen, setFullPlayerOpen] = useState<boolean>(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  // Modals & Menus
  const [contextMenuSong, setContextMenuSong] = useState<Song | null>(null);
  const [lyricsEditorSong, setLyricsEditorSong] = useState<Song | null>(null);
  const [playlistModalSong, setPlaylistModalSong] = useState<Song | null>(null);
  const [addSongsPlaylistId, setAddSongsPlaylistId] = useState<string | null>(null);
  const [songDetailsSong, setSongDetailsSong] = useState<Song | null>(null);
  const [locateFileSong, setLocateFileSong] = useState<Song | null>(null);
  const [externalLinkUrl, setExternalLinkUrl] = useState<string | null>(null);
  const [pendingLrcImport, setPendingLrcImport] = useState<PendingLrcImport | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Apply Theme class to document root
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  // Save changes to localStorage
  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  };

  const setTheme = (th: AppTheme) => {
    setThemeState(th);
    localStorage.setItem(STORAGE_KEYS.THEME, th);
  };

  const setLyricsTextSize = (size: LyricsTextSize) => {
    setLyricsTextSizeState(size);
    localStorage.setItem(STORAGE_KEYS.LYRICS_SIZE, size);
  };

  const setWelcomeCompleted = (completed: boolean) => {
    setWelcomeCompletedState(completed);
    localStorage.setItem(STORAGE_KEYS.WELCOME, String(completed));
  };

  const setMusicAccessGranted = (granted: boolean) => {
    setMusicAccessGrantedState(granted);
    localStorage.setItem(STORAGE_KEYS.MUSIC_ACCESS, String(granted));
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentlyPlayed));
  }, [recentlyPlayed]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));
  }, [playlists]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PERSONAL_LYRICS, JSON.stringify(personalLyrics));
  }, [personalLyrics]);

  useEffect(() => {
    // Strip temporary blob URLs before serializing to localStorage
    const serializable = rawDeviceSongs.map(s =>
      s.audioUrl && s.audioUrl.startsWith('blob:') ? { ...s, audioUrl: undefined } : s
    );
    localStorage.setItem(STORAGE_KEYS.DEVICE_SONGS, JSON.stringify(serializable));
  }, [rawDeviceSongs]);

  // Apply personal metadata overrides non-destructively
  const applyPersonalOverrides = useCallback(
    (song: Song): Song => {
      const p = personalLyrics[song.id];
      if (!p) return song;
      return {
        ...song,
        title: p.titleOverride?.trim() ? p.titleOverride.trim() : song.title,
        artist: p.artistOverride?.trim() ? p.artistOverride.trim() : song.artist,
        isPersonal: true,
      };
    },
    [personalLyrics]
  );

  const catalogSongs = useMemo(
    () => rawCatalogSongs.map(applyPersonalOverrides),
    [rawCatalogSongs, applyPersonalOverrides]
  );

  const deviceSongs = useMemo(
    () => rawDeviceSongs.map(applyPersonalOverrides),
    [rawDeviceSongs, applyPersonalOverrides]
  );

  const allSongs = useMemo(() => {
    const map = new Map<string, Song>();
    for (const s of catalogSongs) map.set(s.id, s);
    for (const s of deviceSongs) map.set(s.id, s);
    return Array.from(map.values());
  }, [catalogSongs, deviceSongs]);

  const currentSong = useMemo(() => {
    if (!currentSongId) return null;
    return allSongs.find(s => s.id === currentSongId) || null;
  }, [allSongs, currentSongId]);

  // Merge personal lyrics into song resolution
  const getSongLyrics = useCallback(
    (song: Song): { lines: LyricLine[]; type: 'synced' | 'unsynced' | 'none'; rawLyrics?: string } => {
      if (personalLyrics[song.id]) {
        const p = personalLyrics[song.id];
        return {
          lines: p.lines,
          type: p.lyricsType,
          rawLyrics: p.rawLyrics,
        };
      }
      return {
        lines: song.lyrics || [],
        type: song.lyricsType || (song.lyrics && song.lyrics.length > 0 ? 'synced' : 'none'),
        rawLyrics: song.rawLyrics,
      };
    },
    [personalLyrics]
  );

  // Main play song function
  const playSong = useCallback(
    async (song: Song, contextList?: Song[]): Promise<void> => {
      if (!song.isAvailable) {
        audioPlayer.pause();
        setIsPlaying(false);
        setPlaybackError(null);
        setCurrentSongId(song.id);
        setDuration(song.duration || 180);
        setCurrentTime(0);
        showToast(
          song.source === 'device'
            ? t(language, 'file_unavailable')
            : t(language, 'audio_unavailable')
        );
        return;
      }

      setPlaybackError(null);
      setCurrentSongId(song.id);
      setDuration(song.duration || 180);
      setCurrentTime(0);

      // Update active queue
      if (contextList && contextList.length > 0) {
        setActiveQueue(contextList);
        if (isShuffled) {
          const cIdx = contextList.findIndex(s => s.id === song.id);
          setShuffledIndices(generateShuffledIndices(contextList.length, cIdx));
        }
      }

      // Update Recently Played (most recent first)
      setRecentlyPlayed(prev => {
        const filtered = prev.filter(id => id !== song.id);
        return [song.id, ...filtered];
      });

      try {
        await audioPlayer.playSong(
          song,
          (time) => setCurrentTime(time),
          () => {
            if (repeatMode === 'one') {
              audioPlayer.seek(0);
              audioPlayer.resume();
            } else {
              playNext();
            }
          },
          () => {
            setIsPlaying(false);
            setPlaybackError(t(language, 'playback_error_stopped'));
            showToast(t(language, 'playback_error_stopped'));
          }
        );
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setPlaybackError(t(language, 'playback_error_stopped'));
        showToast(t(language, 'playback_error_stopped'));
      }
    },
    [isShuffled, repeatMode, language, showToast]
  );

  const openSongPage = useCallback(
    (song: Song, contextList?: Song[]) => {
      setPlaybackError(null);
      setCurrentSongId(song.id);
      setDuration(song.duration || 180);
      if (contextList && contextList.length > 0) {
        setActiveQueue(contextList);
      }
      setFullPlayerOpen(true);
      if (song.isAvailable) {
        if (currentSongId !== song.id || !isPlaying) {
          void playSong(song, contextList);
        }
      } else {
        audioPlayer.pause();
        setIsPlaying(false);
        setCurrentTime(0);
      }
    },
    [currentSongId, isPlaying, playSong]
  );

  // Play next handler
  const playNext = useCallback(() => {
    if (!currentSong || activeQueue.length === 0) return;
    const currentIndex = activeQueue.findIndex(s => s.id === currentSong.id);
    const nextIdx = getNextSongIndex(
      currentIndex,
      activeQueue.length,
      repeatMode,
      isShuffled,
      shuffledIndices
    );

    if (nextIdx !== null && nextIdx >= 0 && nextIdx < activeQueue.length) {
      const nextSong = activeQueue[nextIdx];
      playSong(nextSong, activeQueue);
    } else {
      audioPlayer.pause();
      setIsPlaying(false);
    }
  }, [currentSong, activeQueue, repeatMode, isShuffled, shuffledIndices, playSong]);

  // Play previous handler
  const playPrev = useCallback(() => {
    if (!currentSong || activeQueue.length === 0) return;
    const currentIndex = activeQueue.findIndex(s => s.id === currentSong.id);
    const prevIdx = getPreviousSongIndex(
      currentIndex,
      activeQueue.length,
      repeatMode,
      isShuffled,
      shuffledIndices
    );

    if (prevIdx !== null && prevIdx >= 0 && prevIdx < activeQueue.length) {
      const prevSong = activeQueue[prevIdx];
      playSong(prevSong, activeQueue);
    }
  }, [currentSong, activeQueue, repeatMode, isShuffled, shuffledIndices, playSong]);

  const retryPlayback = useCallback(() => {
    if (currentSong) {
      playSong(currentSong, activeQueue);
    }
  }, [currentSong, activeQueue, playSong]);

  const clearPlaybackError = useCallback(() => {
    setPlaybackError(null);
  }, []);

  // Register MediaSession integration on mount
  useEffect(() => {
    audioPlayer.registerMediaSessionHandlers({
      onPlay: () => {
        audioPlayer.resume();
        setIsPlaying(true);
      },
      onPause: () => {
        audioPlayer.pause();
        setIsPlaying(false);
      },
      onNext: () => playNext(),
      onPrev: () => playPrev(),
      onSeek: (pos) => {
        audioPlayer.seek(pos);
        setCurrentTime(pos);
      },
    });
  }, [playNext, playPrev]);

  const togglePlay = () => {
    if (!currentSong) {
      if (activeQueue.length > 0) {
        playSong(activeQueue[0], activeQueue);
      }
      return;
    }

    if (isPlaying) {
      audioPlayer.pause();
      setIsPlaying(false);
    } else {
      setPlaybackError(null);
      audioPlayer.resume();
      setIsPlaying(true);
    }
  };

  const seek = (seconds: number) => {
    audioPlayer.seek(seconds);
    setCurrentTime(seconds);
  };

  const toggleFavorite = (songId: string) => {
    setFavorites(prev => {
      if (prev.includes(songId)) {
        return prev.filter(id => id !== songId);
      }
      return [songId, ...prev];
    });
  };

  const isFavorite = (songId: string) => favorites.includes(songId);

  const toggleShuffle = () => {
    const nextShuffle = !isShuffled;
    setIsShuffled(nextShuffle);
    if (nextShuffle && activeQueue.length > 0 && currentSong) {
      const idx = activeQueue.findIndex(s => s.id === currentSong.id);
      setShuffledIndices(generateShuffledIndices(activeQueue.length, idx));
    }
  };

  const cycleRepeat = () => {
    setRepeatMode(prev => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  };

  // Playlists
  const createPlaylist = (name: string, initialSongId?: string): string => {
    const newId = `playlist_${Date.now()}`;
    const newPl: Playlist = {
      id: newId,
      name: name.trim() || 'My Playlist',
      songIds: initialSongId ? [initialSongId] : [],
      sortMode: 'alpha',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setPlaylists(prev => [newPl, ...prev]);
    return newId;
  };

  const addSongToPlaylist = (playlistId: string, songId: string) => {
    let duplicate = false;
    setPlaylists(prev =>
      prev.map(pl => {
        if (pl.id === playlistId) {
          if (pl.songIds.includes(songId)) {
            duplicate = true;
            return pl;
          }
          return {
            ...pl,
            songIds: [...pl.songIds, songId],
            updatedAt: Date.now(),
          };
        }
        return pl;
      })
    );
    return { success: !duplicate, isDuplicate: duplicate };
  };

  const removeSongFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists(prev =>
      prev.map(pl => {
        if (pl.id === playlistId) {
          return {
            ...pl,
            songIds: pl.songIds.filter(id => id !== songId),
            updatedAt: Date.now(),
          };
        }
        return pl;
      })
    );
  };

  const renamePlaylist = (playlistId: string, newName: string) => {
    if (!newName.trim()) return;
    setPlaylists(prev =>
      prev.map(pl => (pl.id === playlistId ? { ...pl, name: newName.trim(), updatedAt: Date.now() } : pl))
    );
  };

  const reorderPlaylist = (playlistId: string, newSongIds: string[]) => {
    setPlaylists(prev =>
      prev.map(pl =>
        pl.id === playlistId ? { ...pl, songIds: newSongIds, sortMode: 'manual', updatedAt: Date.now() } : pl
      )
    );
  };

  const setPlaylistSortMode = (playlistId: string, mode: 'alpha' | 'manual') => {
    setPlaylists(prev =>
      prev.map(pl => (pl.id === playlistId ? { ...pl, sortMode: mode, updatedAt: Date.now() } : pl))
    );
  };

  const deletePlaylist = (playlistId: string) => {
    setPlaylists(prev => prev.filter(pl => pl.id !== playlistId));
  };

  // Personal Lyrics
  const savePersonalLyrics = (
    songId: string,
    lines: LyricLine[],
    rawLyrics?: string,
    type: 'synced' | 'unsynced' = 'synced',
    titleOverride?: string,
    artistOverride?: string
  ) => {
    setPersonalLyrics(prev => ({
      ...prev,
      [songId]: {
        lyricsType: type,
        lines,
        rawLyrics,
        titleOverride,
        artistOverride,
        updatedAt: Date.now(),
      },
    }));
  };

  const deletePersonalLyrics = (songId: string) => {
    setPersonalLyrics(prev => {
      const next = { ...prev };
      delete next[songId];
      return next;
    });
  };

  const importLrcFile = async (
    file: File,
    targetSongId?: string
  ): Promise<{ success: boolean; matchedSongId?: string; needsSelection?: boolean; lineCount: number }> => {
    try {
      const text = await file.text();
      const { lines, metadata } = parseLRC(text);

      if (lines.length === 0) {
        return { success: false, lineCount: 0 };
      }

      if (targetSongId) {
        savePersonalLyrics(targetSongId, lines, lines.map(l => l.text).join('\n'), 'synced');
        return { success: true, matchedSongId: targetSongId, lineCount: lines.length };
      }

      const matched = matchSongForLrc(allSongs, file.name, metadata);
      if (matched) {
        savePersonalLyrics(matched.id, lines, lines.map(l => l.text).join('\n'), 'synced');
        return { success: true, matchedSongId: matched.id, lineCount: lines.length };
      }

      // Matching failed -> let the user pick the right song manually (never attach to wrong song)
      setPendingLrcImport({
        filename: file.name,
        lines,
        metadata,
      });
      return { success: false, needsSelection: true, lineCount: lines.length };
    } catch {
      return { success: false, lineCount: 0 };
    }
  };

  const resolvePendingLrcImport = (songId: string) => {
    if (!pendingLrcImport) return;
    savePersonalLyrics(
      songId,
      pendingLrcImport.lines,
      pendingLrcImport.lines.map(l => l.text).join('\n'),
      'synced'
    );
    showToast(t(language, 'sync_save_success'));
    setPendingLrcImport(null);
  };

  // External Links (with leaving app notice)
  const openExternalLink = (url: string) => {
    setExternalLinkUrl(url);
  };

  const closeExternalLink = () => {
    setExternalLinkUrl(null);
  };

  // Device Music Rescan & Manual File Selection
  const rescanDeviceMusic = async (): Promise<number> => {
    setIsScanning(true);
    await new Promise(r => setTimeout(r, 900));

    let newFound = 0;
    setRawDeviceSongs(prev => {
      if (prev.some(s => s.id === 'dev_scanned_ebba')) {
        return prev;
      }
      newFound = 1;
      return [
        ...prev,
        {
          id: 'dev_scanned_ebba',
          title: "Bariin Bari'e",
          artist: 'Ebba Kemal',
          album: 'Bariin',
          duration: 204,
          source: 'device',
          isAvailable: true,
          lyricsType: 'synced',
          coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&h=300&fit=crop',
          lyrics: [
            { id: 'ek_1', time: 5.0, text: "Bariin bari'ee ifeera" },
            { id: 'ek_2', time: 11.5, text: 'Qorra halkanis dabarsee' },
            { id: 'ek_3', time: 18.0, text: 'Gammachuu sabaa fidee' },
          ],
        },
      ];
    });

    setMusicAccessGranted(true);
    setIsScanning(false);
    return newFound;
  };

  const importAudioFiles = async (files: FileList | File[]): Promise<number> => {
    const newSongs: Song[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!isSupportedAudioFile(file)) continue;

      const songId = `local_user_${Date.now()}_${i}`;
      await saveAudioBlob(songId, file);
      const objectUrl = URL.createObjectURL(file);
      const durationSeconds = await readAudioDuration(objectUrl);

      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const parts = cleanName.split(' - ');

      const artist = parts.length > 1 ? parts[0].trim() : '';
      const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : cleanName;

      newSongs.push({
        id: songId,
        title: title || cleanName || 'Audio Track',
        artist: artist || t(language, 'unknown_artist'),
        album: t(language, 'unknown_album'),
        duration: durationSeconds,
        source: 'device',
        audioUrl: objectUrl,
        hasLocalBlob: true,
        isAvailable: true,
        lyricsType: 'none',
        addedAt: Date.now(),
      });
    }

    if (newSongs.length > 0) {
      setRawDeviceSongs(prev => [...newSongs, ...prev]);
    }
    return newSongs.length;
  };

  const locateMissingFile = async (songId: string, file: File): Promise<boolean> => {
    if (!isSupportedAudioFile(file)) {
      showToast(t(language, 'sync_lrc_import_error'));
      return false;
    }
    await saveAudioBlob(songId, file);
    const objectUrl = URL.createObjectURL(file);
    const durationSeconds = await readAudioDuration(objectUrl);

    setRawDeviceSongs(prev =>
      prev.map(s =>
        s.id === songId
          ? {
              ...s,
              audioUrl: objectUrl,
              duration: durationSeconds || s.duration,
              hasLocalBlob: true,
              isAvailable: true,
            }
          : s
      )
    );
    showToast(language === 'om' ? "Faayilli deebi'ee wal qabateera!" : 'File reconnected successfully!');
    return true;
  };

  // Data clearing actions with non-destructive guarantees
  const clearHistory = () => {
    setRecentlyPlayed([]);
    localStorage.removeItem(STORAGE_KEYS.RECENT);
  };

  const clearFavorites = () => {
    setFavorites([]);
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
  };

  const clearPlaylists = () => {
    setPlaylists([]);
    localStorage.removeItem(STORAGE_KEYS.PLAYLISTS);
  };

  const clearPersonalLyrics = () => {
    setPersonalLyrics({});
    localStorage.removeItem(STORAGE_KEYS.PERSONAL_LYRICS);
  };

  // Backup & Export
  const exportData = (type: 'all' | 'lyrics' | 'playlists'): string => {
    if (type === 'lyrics') {
      return JSON.stringify(personalLyrics, null, 2);
    }
    if (type === 'playlists') {
      return JSON.stringify(playlists, null, 2);
    }

    const fullBackup: BackupData = {
      version: '2.0',
      exportedAt: Date.now(),
      personalLyrics,
      playlists,
      favoriteIds: favorites,
      historyIds: recentlyPlayed,
    };
    return JSON.stringify(fullBackup, null, 2);
  };

  const importBackup = (jsonContent: string): { success: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonContent);

      if (validateBackupData(parsed)) {
        const merged = mergeBackupData(
          {
            personalLyrics,
            playlists,
            favoriteIds: favorites,
            historyIds: recentlyPlayed,
          },
          parsed
        );
        setPersonalLyrics(merged.personalLyrics);
        setPlaylists(merged.playlists);
        setFavorites(merged.favoriteIds);
        setRecentlyPlayed(merged.historyIds);
        return {
          success: true,
          message:
            language === 'om'
              ? `Baakaappiin deebi'eera! Jechoonni: +${merged.stats.lyricsAdded}, Tarreewwan: +${merged.stats.playlistsAdded}`
              : `Backup restored! Added ${merged.stats.lyricsAdded} lyrics, ${merged.stats.playlistsAdded} playlists.`,
        };
      }

      if (Array.isArray(parsed)) {
        setPlaylists(prev => {
          const map = new Map<string, Playlist>();
          for (const p of prev) map.set(p.name.toLowerCase(), p);
          for (const p of parsed) {
            if (p.name && Array.isArray(p.songIds)) {
              map.set(p.name.toLowerCase(), {
                id: p.id || `pl_${Date.now()}_${Math.random()}`,
                name: p.name,
                songIds: p.songIds,
                sortMode: p.sortMode || 'alpha',
                createdAt: p.createdAt || Date.now(),
                updatedAt: p.updatedAt || Date.now(),
              });
            }
          }
          return Array.from(map.values());
        });
        return {
          success: true,
          message: language === 'om' ? "Tarreewwan sirbaa milkaa'inaan galaniiru." : 'Playlists imported successfully.',
        };
      }

      if (typeof parsed === 'object' && parsed !== null) {
        setPersonalLyrics(prev => ({ ...prev, ...parsed }));
        return {
          success: true,
          message: language === 'om' ? "Jechoonni sirbaa milkaa'inaan galaniiru." : 'Personal lyrics imported successfully.',
        };
      }

      return { success: false, message: t(language, 'sync_lrc_import_error') };
    } catch {
      return { success: false, message: t(language, 'sync_lrc_import_error') };
    }
  };

  return (
    <MusicContext.Provider
      value={{
        activeTab,
        setActiveTab,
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
        musicAccessGranted,
        setMusicAccessGranted,
        currentSong,
        isPlaying,
        currentTime,
        duration,
        repeatMode,
        isShuffled,
        fullPlayerOpen,
        setFullPlayerOpen,
        activeQueue,
        playbackError,
        retryPlayback,
        clearPlaybackError,
        deviceSongs,
        catalogSongs,
        allSongs,
        playlists,
        favorites,
        recentlyPlayed,
        personalLyrics,
        language,
        setLanguage,
        theme,
        setTheme,
        lyricsTextSize,
        setLyricsTextSize,
        welcomeCompleted,
        setWelcomeCompleted,
        playSong,
        openSongPage,
        togglePlay,
        playNext,
        playPrev,
        seek,
        toggleFavorite,
        isFavorite,
        toggleShuffle,
        cycleRepeat,
        createPlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        renamePlaylist,
        reorderPlaylist,
        setPlaylistSortMode,
        deletePlaylist,
        savePersonalLyrics,
        deletePersonalLyrics,
        getSongLyrics,
        importLrcFile,
        pendingLrcImport,
        setPendingLrcImport,
        resolvePendingLrcImport,
        contextMenuSong,
        setContextMenuSong,
        lyricsEditorSong,
        setLyricsEditorSong,
        playlistModalSong,
        setPlaylistModalSong,
        addSongsPlaylistId,
        setAddSongsPlaylistId,
        songDetailsSong,
        setSongDetailsSong,
        locateFileSong,
        setLocateFileSong,
        externalLinkUrl,
        openExternalLink,
        closeExternalLink,
        rescanDeviceMusic,
        isScanning,
        importAudioFiles,
        locateMissingFile,
        clearHistory,
        clearFavorites,
        clearPlaylists,
        clearPersonalLyrics,
        exportData,
        importBackup,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used within MusicProvider');
  return ctx;
};
