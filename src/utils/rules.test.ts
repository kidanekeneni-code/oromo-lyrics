import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseLRC,
  formatLRC,
  findActiveLyricIndex,
  shiftLyricTimestamps,
  matchSongForLrc,
  sortPlaylistSongIds,
} from './lrc';
import { getNextSongIndex, getPreviousSongIndex, generateShuffledIndices } from './queue';
import { validateBackupData, mergeBackupData } from './backup';
import { searchSongs } from './search';
import { Song, BackupData } from '../types';

test('LRC parsing and formatting', () => {
  const sampleLRC = `[ti:Karaa Manan Dhaqa]
[ar:Ali Birra]
[00:04.50] Karaa manan dhaqa
[00:08.20] Yaada keetu na qaba
[00:12.75] Si bira darbee hin beeku`;

  const { lines, metadata } = parseLRC(sampleLRC);
  assert.equal(metadata.ti, 'Karaa Manan Dhaqa');
  assert.equal(metadata.ar, 'Ali Birra');
  assert.equal(lines.length, 3);
  assert.equal(lines[0].time, 4.5);
  assert.equal(lines[0].text, 'Karaa manan dhaqa');
  assert.equal(lines[1].time, 8.2);

  const formatted = formatLRC(lines, metadata);
  assert.match(formatted, /Karaa manan dhaqa/);
  assert.match(formatted, /\[00:04.50\]/);
});

test('findActiveLyricIndex tracks playback position correctly', () => {
  const lines = [
    { id: '1', time: 5, text: 'First line' },
    { id: '2', time: 10, text: 'Second line' },
    { id: '3', time: 15, text: 'Third line' },
  ];

  assert.equal(findActiveLyricIndex(lines, 2), -1);
  assert.equal(findActiveLyricIndex(lines, 5.1), 0);
  assert.equal(findActiveLyricIndex(lines, 12), 1);
  assert.equal(findActiveLyricIndex(lines, 20), 2);
});

test('shiftLyricTimestamps shifts times safely without going below 0', () => {
  const lines = [
    { id: '1', time: 5, text: 'A' },
    { id: '2', time: 10, text: 'B' },
  ];
  const shiftedForward = shiftLyricTimestamps(lines, 1.5);
  assert.equal(shiftedForward[0].time, 6.5);
  assert.equal(shiftedForward[1].time, 11.5);

  const shiftedBackward = shiftLyricTimestamps(lines, -6);
  assert.equal(shiftedBackward[0].time, 0);
});

test('matchSongForLrc matches safely and returns null on ambiguity/mismatch', () => {
  const songs: Song[] = [
    { id: 's1', title: 'Karaa Manan Dhaqa', artist: 'Ali Birra', duration: 180, source: 'catalog', isAvailable: true },
    { id: 's2', title: 'Maalan Jira', artist: 'Hachalu Hundessa', duration: 200, source: 'catalog', isAvailable: true },
  ];

  const matchedByMeta = matchSongForLrc(songs, 'random.lrc', { ti: 'Karaa Manan Dhaqa', ar: 'Ali Birra' });
  assert.equal(matchedByMeta?.id, 's1');

  const matchedByFilename = matchSongForLrc(songs, 'Maalan Jira.lrc', {});
  assert.equal(matchedByFilename?.id, 's2');

  const unmatched = matchSongForLrc(songs, 'unknown_track_99.lrc', { ti: 'Nonexistent Song' });
  assert.equal(unmatched, null);
});

test('sortPlaylistSongIds sorts alphabetically by default and preserves manual order when manual', () => {
  const songs: Song[] = [
    { id: 'z', title: 'Zebra', artist: 'A', duration: 100, source: 'device', isAvailable: true },
    { id: 'a', title: 'Alpha', artist: 'B', duration: 100, source: 'device', isAvailable: true },
  ];

  assert.deepEqual(sortPlaylistSongIds(['z', 'a'], songs, 'alpha'), ['a', 'z']);
  assert.deepEqual(sortPlaylistSongIds(['z', 'a'], songs, 'manual'), ['z', 'a']);
});

test('Queue repeat and shuffle behavior', () => {
  const total = 3;
  assert.equal(getNextSongIndex(0, total, 'off', false, []), 1);
  assert.equal(getNextSongIndex(2, total, 'off', false, []), null);
  assert.equal(getNextSongIndex(2, total, 'all', false, []), 0);
  assert.equal(getNextSongIndex(1, total, 'one', false, []), 1);
  assert.equal(getPreviousSongIndex(1, total, 'off', false, []), 0);
  assert.equal(getPreviousSongIndex(0, total, 'all', false, []), 2);

  const shuffled = generateShuffledIndices(5, 2);
  assert.equal(shuffled.length, 5);
  assert.equal(shuffled[0], 2);
});

test('Backup validation and safe merge', () => {
  const validBackup: BackupData = {
    version: '2.0',
    exportedAt: 12345678,
    personalLyrics: {
      'song_1': {
        lyricsType: 'synced',
        lines: [{ id: 'l1', time: 1, text: 'Sirba' }],
        updatedAt: 100,
      },
    },
    playlists: [
      { id: 'p1', name: 'My Playlist', songIds: ['song_1'], createdAt: 1, updatedAt: 1 },
    ],
    favoriteIds: ['song_1'],
    historyIds: ['song_1'],
  };

  assert.equal(validateBackupData(validBackup), true);
  assert.equal(validateBackupData({ version: '1.0' }), false);

  const existing = {
    personalLyrics: {},
    playlists: [{ id: 'p1', name: 'My Playlist', songIds: ['song_2'], createdAt: 1, updatedAt: 1 }],
    favoriteIds: ['song_3'],
    historyIds: [],
  };

  const merged = mergeBackupData(existing, validBackup);
  assert.deepEqual(merged.playlists[0].songIds, ['song_2', 'song_1']);
  assert.ok(merged.favoriteIds.includes('song_1'));
  assert.ok(merged.favoriteIds.includes('song_3'));
  assert.ok(merged.personalLyrics['song_1']);
});

test('Unified search across song title, artist, and lyrics', () => {
  const sampleSongs: Song[] = [
    {
      id: 's1',
      title: 'Karaa Manan Dhaqa',
      artist: 'Ali Birra',
      duration: 180,
      source: 'catalog',
      isAvailable: true,
      lyrics: [{ id: '1', time: 10, text: 'Yaada keetu na qaba' }],
    },
    {
      id: 's2',
      title: 'Maalan Jira',
      artist: 'Hachalu Hundessa',
      duration: 210,
      source: 'catalog',
      isAvailable: true,
      lyrics: [{ id: '2', time: 12, text: 'Jirra jirra' }],
    },
  ];

  const res1 = searchSongs(sampleSongs, 'Ali');
  assert.equal(res1.length, 1);
  assert.equal(res1[0].song.id, 's1');
  assert.equal(res1[0].matchedField, 'artist');

  const res2 = searchSongs(sampleSongs, 'Yaada');
  assert.equal(res2.length, 1);
  assert.equal(res2[0].song.id, 's1');
  assert.equal(res2[0].matchedField, 'lyrics');
  assert.equal(res2[0].matchedSnippet, 'Yaada keetu na qaba');
});
