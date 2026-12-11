/**
 * Types and interfaces for OromoLyrics 2.0
 */

export interface LyricLine {
  id: string;
  time: number; // in seconds (e.g. 14.52) or -1 for unsynced
  text: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // in seconds
  source: 'device' | 'catalog' | 'external';
  audioUrl?: string; // local blob URL or streaming URL
  externalUrl?: string; // YouTube, Spotify, or web link
  coverUrl?: string;
  isAvailable: boolean; // if false, needs "Locate file" or indicates audio unavailable
  hasLocalBlob?: boolean; // true if stored in IndexedDB for offline persistence
  lyricsType?: 'synced' | 'unsynced' | 'none';
  lyrics?: LyricLine[]; // parsed synchronized lines or lines with time: -1 for unsynced
  rawLyrics?: string; // plain text if unsynced
  addedAt?: number;
  lastPlayedAt?: number;
  favoritedAt?: number;
  isPersonal?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  sortMode?: 'alpha' | 'manual';
  createdAt: number;
  updatedAt: number;
}

export interface PersonalLyricEntry {
  lyricsType: 'synced' | 'unsynced';
  lines: LyricLine[];
  rawLyrics?: string;
  titleOverride?: string;
  artistOverride?: string;
  updatedAt: number;
}

export interface BackupData {
  version: '2.0';
  exportedAt: number;
  personalLyrics: Record<string, PersonalLyricEntry>;
  playlists: Playlist[];
  favoriteIds: string[];
  historyIds: string[];
}

export interface PendingLrcImport {
  filename: string;
  lines: LyricLine[];
  metadata: Record<string, string>;
}

export type RepeatMode = 'off' | 'one' | 'all';
export type AppLanguage = 'om' | 'en';
export type AppTheme = 'dark' | 'light';
export type LyricsTextSize = 'sm' | 'md' | 'lg';
