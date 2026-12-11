import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Song, Playlist, LyricLine, RepeatMode, AppLanguage, AppTheme, LyricsTextSize, BackupData } from '../types';
import { INITIAL_CATALOG_SONGS, INITIAL_DEVICE_SONGS } from '../data/songs';
import { audioPlayer } from '../services/audioPlayer';
import { getNextSongIndex, getPreviousSongIndex, generateShuffledIndices } from '../utils/queue';
import { validateBackupData, mergeBackupData } from '../utils/backup';
import { parseLRC } from '../utils/lrc';

interface MusicContextType {
  // Navigation
  activeTab: 'home' | 'library' | 'favorites' | 'settings';
  setActiveTab: (tab: 'home' | 'library' | 'favorites' | 'settings') => void;
  librarySubTab: 'device' | 'catalog' | 'playlists';
  setLibrarySubTab: (tab: 'device' | 'catalog' | 'playlists') => void;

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

  // User Data
  deviceSongs: Song[];
  catalogSongs: Song[];
  allSongs: Song[];
  playlists: Playlist[];
  favorites: string[];
  recentlyPlayed: string[];
  personalLyrics: Record<string, { lyricsType: 'synced' | 'unsynced'; lines: LyricLine[]; rawLyrics?: string; updatedAt: number }>;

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
  deletePlaylist: (playlistId: string) => void;

  // Lyrics
  savePersonalLyrics: (songId: string, lines: LyricLine[], rawLyrics?: string, type?: 'synced' | 'unsynced') => void;
  getSongLyrics: (song: Song) => { lines: LyricLine[]; type: 'synced' | 'unsynced' | 'none'; rawLyrics?: string };
  importLrcFile: (file: File, targetSongId?: string) => Promise<{ success: boolean; matchedSongId?: string; lineCount: number }>;

  // Modals
  lyricsEditorSong: Song | null;
  setLyricsEditorSong: (song: Song | null) => void;
  playlistModalSong: Song | null;
  setPlaylistModalSong: (song: Song | null) => void;
  songDetailsSong: Song | null;
  setSongDetailsSong: (song: Song | null) => void;
  locateFileSong: Song | null;
  setLocateFileSong: (song: Song | null) => void;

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
  FAVORITES: 'oromolyrics_favorites',
  RECENT: 'oromolyrics_recent',
  PLAYLISTS: 'oromolyrics_playlists',
  PERSONAL_LYRICS: 'oromolyrics_personal_lyrics',
  DEVICE_SONGS: 'oromolyrics_device_songs',
};

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'home' | 'library' | 'favorites' | 'settings'>('home');
  const [librarySubTab, setLibrarySubTab] = useState<'device' | 'catalog' | 'playlists'>('catalog');

  // Preferences (Default Afaan Oromoo and Dark mode as required)
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANGUAGE) as AppLanguage) || 'om';
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    return (localStorage.getItem(STORAGE_KEYS.THEME) as AppTheme) || 'dark';
  });

  const [lyricsTextSize, setLyricsTextSizeState] = useState<LyricsTextSize>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LYRICS_SIZE) as LyricsTextSize) || 'md';
  });

  const [welcomeCompleted, setWelcomeCompletedState] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1') {
      return true;
    }
    return localStorage.getItem(STORAGE_KEYS.WELCOME) === 'true';
  });

  // Collections
  const [catalogSongs] = useState<Song[]>(INITIAL_CATALOG_SONGS);
  const [deviceSongs, setDeviceSongs] = useState<Song[]>(() => {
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
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now() - 86400000,
      },
    ];
  });

  const [personalLyrics, setPersonalLyrics] = useState<Record<string, { lyricsType: 'synced' | 'unsynced'; lines: LyricLine[]; rawLyrics?: string; updatedAt: number }>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PERSONAL_LYRICS);
    return saved ? JSON.parse(saved) : {};
  });

  // Playback state
  const [currentSong, setCurrentSong] = useState<Song | null>(() => INITIAL_CATALOG_SONGS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(INITIAL_CATALOG_SONGS[0].duration);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [activeQueue, setActiveQueue] = useState<Song[]>(INITIAL_CATALOG_SONGS);
  const [fullPlayerOpen, setFullPlayerOpen] = useState<boolean>(false);

  // Modals & Tools
  const [lyricsEditorSong, setLyricsEditorSong] = useState<Song | null>(null);
  const [playlistModalSong, setPlaylistModalSong] = useState<Song | null>(null);
  const [songDetailsSong, setSongDetailsSong] = useState<Song | null>(null);
  const [locateFileSong, setLocateFileSong] = useState<Song | null>(null);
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
    localStorage.setItem(STORAGE_KEYS.DEVICE_SONGS, JSON.stringify(deviceSongs));
  }, [deviceSongs]);

  // Combined songs dictionary
  const allSongs = useMemo(() => {
    const map = new Map<string, Song>();
    for (const s of catalogSongs) map.set(s.id, s);
    for (const s of deviceSongs) map.set(s.id, s);
    return Array.from(map.values());
  }, [catalogSongs, deviceSongs]);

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
  }, [currentSong, activeQueue, repeatMode, isShuffled, shuffledIndices]);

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
  }, [currentSong, activeQueue, repeatMode, isShuffled, shuffledIndices]);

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

  // Main play song function
  const playSong = async (song: Song, contextList?: Song[]): Promise<void> => {
    if (!song.isAvailable) {
      showToast(language === 'om' ? 'Sirbi kun hin argamu. Faayila barbaadi.' : 'This song is unavailable. Locate the file to play it again.');
      return;
    }

    setCurrentSong(song);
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
        (errMsg) => {
          showToast(errMsg);
          setIsPlaying(false);
        }
      );
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      showToast('Playback failed');
    }
  };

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
      return [songId, ...prev]; // Most recently favorited first
    });
  };

  const isFavorite = (songId: string) => {
    return favorites.includes(songId);
  };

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
    setPlaylists(prev =>
      prev.map(pl => (pl.id === playlistId ? { ...pl, name: newName.trim(), updatedAt: Date.now() } : pl))
    );
  };

  const reorderPlaylist = (playlistId: string, newSongIds: string[]) => {
    setPlaylists(prev =>
      prev.map(pl => (pl.id === playlistId ? { ...pl, songIds: newSongIds, updatedAt: Date.now() } : pl))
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
    type: 'synced' | 'unsynced' = 'synced'
  ) => {
    setPersonalLyrics(prev => ({
      ...prev,
      [songId]: {
        lyricsType: type,
        lines,
        rawLyrics,
        updatedAt: Date.now(),
      },
    }));
  };

  const importLrcFile = async (
    file: File,
    targetSongId?: string
  ): Promise<{ success: boolean; matchedSongId?: string; lineCount: number }> => {
    const text = await file.text();
    const { lines, metadata } = parseLRC(text);

    if (lines.length === 0) {
      return { success: false, lineCount: 0 };
    }

    let resolvedSongId = targetSongId;

    if (!resolvedSongId) {
      // Try to match by title or filename
      const titleCandidate = (metadata.ti || file.name.replace(/\.lrc$/i, '')).toLowerCase().trim();
      const matched = allSongs.find(s => s.title.toLowerCase().includes(titleCandidate) || titleCandidate.includes(s.title.toLowerCase()));
      if (matched) {
        resolvedSongId = matched.id;
      }
    }

    if (resolvedSongId) {
      savePersonalLyrics(resolvedSongId, lines, undefined, 'synced');
      return { success: true, matchedSongId: resolvedSongId, lineCount: lines.length };
    }

    return { success: false, lineCount: lines.length };
  };

  // Device Music Rescan & Manual File Selection
  const rescanDeviceMusic = async (): Promise<number> => {
    setIsScanning(true);
    await new Promise(r => setTimeout(r, 1200));

    // Simulated scanning with realistic discovery
    const updated = [...deviceSongs];
    let newFound = 0;
    if (!updated.some(s => s.id === 'dev_scanned_ebba')) {
      updated.push({
        id: 'dev_scanned_ebba',
        title: 'Bariin Bari\'e',
        artist: 'Ebba Kemal',
        album: 'Bariin',
        duration: 204,
        source: 'device',
        isAvailable: true,
        lyricsType: 'synced',
        coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=300&h=300&fit=crop',
        lyrics: [
          { id: 'ek_1', time: 5.0, text: 'Bariin bari\'ee ifeera' },
          { id: 'ek_2', time: 11.5, text: 'Qorra halkanis dabarsee' },
          { id: 'ek_3', time: 18.0, text: 'Gammachuu sabaa fidee' },
        ],
      });
      newFound++;
    }

    setDeviceSongs(updated);
    setIsScanning(false);
    return newFound;
  };

  const importAudioFiles = async (files: FileList | File[]): Promise<number> => {
    let addedCount = 0;
    const newSongs: Song[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const objectUrl = URL.createObjectURL(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const parts = cleanName.split('-');

      const artist = parts.length > 1 ? parts[0].trim() : 'Local Artist';
      const title = parts.length > 1 ? parts.slice(1).join('-').trim() : cleanName;

      newSongs.push({
        id: `local_user_${Date.now()}_${i}`,
        title: title || 'Unknown Title',
        artist: artist || 'Unknown Artist',
        album: 'Imported Audio',
        duration: 180, // rough duration estimate until metadata loads
        source: 'device',
        audioUrl: objectUrl,
        isAvailable: true,
        lyricsType: 'none',
      });
      addedCount++;
    }

    if (newSongs.length > 0) {
      setDeviceSongs(prev => [...newSongs, ...prev]);
    }
    return addedCount;
  };

  const locateMissingFile = async (songId: string, file: File): Promise<boolean> => {
    const objectUrl = URL.createObjectURL(file);
    setDeviceSongs(prev =>
      prev.map(s => {
        if (s.id === songId) {
          return {
            ...s,
            audioUrl: objectUrl,
            isAvailable: true,
          };
        }
        return s;
      })
    );
    showToast(language === 'om' ? 'Faayilli deebi\'ee wal qabateera!' : 'File reconnected successfully!');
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

      // Check if it's full backup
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

      // Check if it's playlists array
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
                createdAt: p.createdAt || Date.now(),
                updatedAt: p.updatedAt || Date.now(),
              });
            }
          }
          return Array.from(map.values());
        });
        return { success: true, message: language === 'om' ? 'Tarreewwan sirbaa milkaa\'inaan galaniiru.' : 'Playlists imported successfully.' };
      }

      // Check if it's personal lyrics object
      if (typeof parsed === 'object') {
        setPersonalLyrics(prev => ({ ...prev, ...parsed }));
        return { success: true, message: language === 'om' ? 'Jechoonni sirbaa milkaa\'inaan galaniiru.' : 'Personal lyrics imported successfully.' };
      }

      return { success: false, message: language === 'om' ? 'Format baakaappii hin beekamne.' : 'Unknown backup format.' };
    } catch {
      return { success: false, message: language === 'om' ? 'Faayilli hin dubbifamne. Maaloo irra deebi\'i.' : 'Failed to parse backup JSON.' };
    }
  };

  return (
    <MusicContext.Provider
      value={{
        activeTab,
        setActiveTab,
        librarySubTab,
        setLibrarySubTab,
        currentSong,
        isPlaying,
        currentTime,
        duration,
        repeatMode,
        isShuffled,
        fullPlayerOpen,
        setFullPlayerOpen,
        activeQueue,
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
        deletePlaylist,
        savePersonalLyrics,
        getSongLyrics,
        importLrcFile,
        lyricsEditorSong,
        setLyricsEditorSong,
        playlistModalSong,
        setPlaylistModalSong,
        songDetailsSong,
        setSongDetailsSong,
        locateFileSong,
        setLocateFileSong,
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
