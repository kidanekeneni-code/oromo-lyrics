import React, { useState, useEffect } from 'react';
import { LyricLine } from '../types';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { formatDuration, shiftLyricTimestamps } from '../utils/lrc';
import { audioPlayer } from '../services/audioPlayer';
import {
  X,
  Play,
  Pause,
  Upload,
  Clock,
  Plus,
  Trash2,
  FastForward,
  Rewind,
  Save,
  ShieldAlert,
} from 'lucide-react';

export const LyricsEditorModal: React.FC = () => {
  const {
    lyricsEditorSong,
    setLyricsEditorSong,
    getSongLyrics,
    personalLyrics,
    savePersonalLyrics,
    deletePersonalLyrics,
    importLrcFile,
    language,
    showToast,
  } = useMusic();

  const [activeTab, setActiveTab] = useState<'sync' | 'manual' | 'import'>('sync');
  const [titleInput, setTitleInput] = useState<string>('');
  const [artistInput, setArtistInput] = useState<string>('');
  const [lines, setLines] = useState<LyricLine[]>([]);
  const [manualText, setManualText] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedLineIndex, setSelectedLineIndex] = useState<number>(0);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  useEffect(() => {
    if (!lyricsEditorSong) return;
    setTitleInput(lyricsEditorSong.title);
    setArtistInput(lyricsEditorSong.artist);
    setConfirmDelete(false);
    setIsPlaying(false);
    setCurrentTime(0);

    const { lines: currentLines, rawLyrics } = getSongLyrics(lyricsEditorSong);
    if (currentLines.length > 0) {
      setLines(JSON.parse(JSON.stringify(currentLines)));
      setManualText(currentLines.map(l => l.text).join('\n'));
    } else if (rawLyrics) {
      setManualText(rawLyrics);
      const split = rawLyrics.split('\n').filter(l => l.trim().length > 0);
      setLines(
        split.map((text, idx) => ({
          id: `line_${idx}`,
          time: -1,
          text: text.trim(),
        }))
      );
    } else {
      setLines([{ id: '1', time: 0, text: '' }]);
      setManualText('');
    }
  }, [lyricsEditorSong, getSongLyrics]);

  const closeModal = () => {
    if (isPlaying) {
      audioPlayer.pause();
      setIsPlaying(false);
    }
    setLyricsEditorSong(null);
  };

  if (!lyricsEditorSong) return null;

  const hasPersonalCopy = Boolean(personalLyrics[lyricsEditorSong.id]);

  const togglePreviewPlay = async () => {
    if (isPlaying) {
      audioPlayer.pause();
      setIsPlaying(false);
    } else {
      if (lyricsEditorSong.isAvailable) {
        setIsPlaying(true);
        await audioPlayer.playSong(
          lyricsEditorSong,
          (time) => setCurrentTime(time),
          () => setIsPlaying(false),
          () => setIsPlaying(false)
        );
      } else {
        showToast(t(language, 'no_audio_source'));
      }
    }
  };

  const handleTimestampCurrent = () => {
    const stampTime = Math.round(currentTime * 10) / 10;
    const targetIdx = selectedLineIndex >= 0 && selectedLineIndex < lines.length ? selectedLineIndex : 0;

    const updated = [...lines];
    updated[targetIdx] = {
      ...updated[targetIdx],
      time: stampTime,
    };
    setLines(updated);

    if (targetIdx + 1 < lines.length) {
      setSelectedLineIndex(targetIdx + 1);
    }
  };

  const handleShiftOffset = (offset: number) => {
    setLines(shiftLyricTimestamps(lines, offset));
  };

  const handleUpdateLineText = (index: number, newText: string) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], text: newText };
    setLines(updated);
  };

  const handleUpdateLineTime = (index: number, timeStr: string) => {
    const num = parseFloat(timeStr);
    const updated = [...lines];
    updated[index] = { ...updated[index], time: isNaN(num) ? -1 : Math.max(0, num) };
    setLines(updated);
  };

  const handleAddLine = () => {
    const nextIdx = lines.length;
    setLines([
      ...lines,
      {
        id: `line_${Date.now()}`,
        time: lines.length > 0 && lines[lines.length - 1].time >= 0 ? Math.max(0, lines[lines.length - 1].time + 3) : 0,
        text: '',
      },
    ]);
    setSelectedLineIndex(nextIdx);
  };

  const handleRemoveLine = (index: number) => {
    const next = lines.filter((_, i) => i !== index);
    setLines(next);
    if (selectedLineIndex >= next.length) {
      setSelectedLineIndex(Math.max(0, next.length - 1));
    }
  };

  const handleApplyManualText = () => {
    const split = manualText.split('\n').filter(l => l.trim().length > 0);
    setLines(
      split.map((text, idx) => ({
        id: `line_${idx}_${Date.now()}`,
        time: -1,
        text: text.trim(),
      }))
    );
    setActiveTab('sync');
    setSelectedLineIndex(0);
    showToast(t(language, 'sync_convert_lines'));
  };

  const handleSave = () => {
    const validLines = lines.filter(l => l.text.trim().length > 0);
    const hasTimestamps = validLines.some(l => l.time >= 0);
    savePersonalLyrics(
      lyricsEditorSong.id,
      validLines,
      validLines.map(l => l.text).join('\n'),
      hasTimestamps ? 'synced' : 'unsynced',
      titleInput.trim() !== lyricsEditorSong.title ? titleInput.trim() : undefined,
      artistInput.trim() !== lyricsEditorSong.artist ? artistInput.trim() : undefined
    );
    showToast(t(language, 'sync_save_success'));
    closeModal();
  };

  const handleDeletePersonal = () => {
    deletePersonalLyrics(lyricsEditorSong.id);
    showToast(t(language, 'sync_deleted_success'));
    closeModal();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const res = await importLrcFile(file, lyricsEditorSong.id);
    if (res.success) {
      showToast(t(language, 'sync_save_success'));
      closeModal();
    } else {
      showToast(t(language, 'sync_lrc_import_error'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)' }}
    >
      <div className="w-full sm:max-w-xl bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        <header className="px-5 py-3 border-b border-[#E5D4B8] dark:border-[#4D3427] flex items-center justify-between flex-shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA] truncate">
              {t(language, 'sync_editor_title')}
            </h2>
            <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate">
              {lyricsEditorSong.title} — {lyricsEditorSong.artist}
            </p>
          </div>
          <button
            onClick={closeModal}
            className="w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full"
            aria-label={t(language, 'close_btn')}
          >
            <X size={20} />
          </button>
        </header>

        <div className="px-4 pt-3 pb-2 bg-[#FFF7EA] dark:bg-[#2B1A12] border-b border-[#E5D4B8] dark:border-[#4D3427] space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#6A5344] dark:text-[#D6C4B2] mb-1">
                {t(language, 'sync_song_title_label')}
              </label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] focus:outline-none focus:border-[#9B2226]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#6A5344] dark:text-[#D6C4B2] mb-1">
                {t(language, 'sync_artist_label')}
              </label>
              <input
                type="text"
                value={artistInput}
                onChange={(e) => setArtistInput(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-[#2B1A12] dark:text-[#FFF7EA] focus:outline-none focus:border-[#9B2226]"
              />
            </div>
          </div>

          {lyricsEditorSong.source === 'catalog' && (
            <p className="text-[11px] text-[#6A5344] dark:text-[#D6C4B2] flex items-center gap-1.5">
              <ShieldAlert size={13} className="text-[#9B2226] dark:text-[#D9A441] flex-shrink-0" />
              <span>{t(language, 'sync_catalog_protected')}</span>
            </p>
          )}
        </div>

        <div className="flex border-b border-[#E5D4B8] dark:border-[#4D3427] px-4 bg-[#F5E9D3]/50 dark:bg-[#3A251B]/50">
          <button
            onClick={() => setActiveTab('sync')}
            className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'sync'
                ? 'border-[#9B2226] text-[#2B1A12] dark:text-[#FFF7EA]'
                : 'border-transparent text-[#6A5344] dark:text-[#D6C4B2]'
            }`}
          >
            {t(language, 'sync_lyrics')}
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'manual'
                ? 'border-[#9B2226] text-[#2B1A12] dark:text-[#FFF7EA]'
                : 'border-transparent text-[#6A5344] dark:text-[#D6C4B2]'
            }`}
          >
            {t(language, 'sync_manual_tab')}
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'import'
                ? 'border-[#9B2226] text-[#2B1A12] dark:text-[#FFF7EA]'
                : 'border-transparent text-[#6A5344] dark:text-[#D6C4B2]'
            }`}
          >
            {t(language, 'sync_lrc_import_tab')}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'sync' && (
            <div className="space-y-4">
              <div className="bg-[#F5E9D3] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePreviewPlay}
                    aria-label={isPlaying ? t(language, 'pause') : t(language, 'play')}
                    className="w-10 h-10 rounded-full bg-[#9B2226] text-[#FFF7EA] flex items-center justify-center"
                  >
                    {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                  </button>
                  <div>
                    <span className="text-xs text-[#6A5344] dark:text-[#D6C4B2] block">
                      {t(language, 'sync_live_preview')}
                    </span>
                    <span className="text-sm font-mono font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                      {formatDuration(currentTime, true)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleShiftOffset(-0.5)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-1"
                  >
                    <Rewind size={12} /> {t(language, 'sync_offset_back')}
                  </button>
                  <button
                    onClick={() => handleShiftOffset(0.5)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-1"
                  >
                    <FastForward size={12} /> {t(language, 'sync_offset_forward')}
                  </button>
                </div>
              </div>

              <button
                onClick={handleTimestampCurrent}
                className="w-full min-h-[46px] py-3 rounded-2xl bg-[#9B2226] text-[#FFF7EA] font-bold text-sm shadow-md flex items-center justify-center gap-2"
              >
                <Clock size={18} />
                <span>{t(language, 'sync_timestamp_next')}</span>
                <span className="text-xs opacity-80">(#{selectedLineIndex + 1})</span>
              </button>

              <div className="space-y-2">
                {lines.map((line, idx) => {
                  const isSelected = idx === selectedLineIndex;
                  return (
                    <div
                      key={line.id || idx}
                      onClick={() => setSelectedLineIndex(idx)}
                      className={`flex items-center gap-2 p-2 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#D9A441]/25 border-[#9B2226]'
                          : 'bg-[#FFF7EA] dark:bg-[#2B1A12] border-[#E5D4B8] dark:border-[#4D3427]'
                      }`}
                    >
                      <span className="text-xs font-mono text-[#6A5344] w-5 text-right">{idx + 1}</span>

                      <input
                        type="number"
                        step={0.1}
                        value={line.time >= 0 ? line.time : ''}
                        placeholder="--:--"
                        onChange={(e) => handleUpdateLineTime(idx, e.target.value)}
                        className="w-20 px-2 py-1 text-xs font-mono bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-lg text-[#2B1A12] dark:text-[#FFF7EA]"
                      />

                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => handleUpdateLineText(idx, e.target.value)}
                        placeholder="..."
                        className="flex-1 px-2 py-1 text-xs bg-transparent text-[#2B1A12] dark:text-[#FFF7EA] focus:outline-none"
                      />

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLine(idx);
                        }}
                        className="p-1 text-[#6A5344] hover:text-[#9B2226]"
                        aria-label={t(language, 'cancel_btn')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleAddLine}
                className="w-full py-2.5 border border-dashed border-[#E5D4B8] dark:border-[#4D3427] rounded-xl text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#9B2226] hover:border-[#9B2226] flex items-center justify-center gap-1.5"
              >
                <Plus size={14} />
                <span>{t(language, 'sync_add_line')}</span>
              </button>
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="space-y-3">
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={10}
                placeholder={t(language, 'sync_manual_tab')}
                className="w-full p-3 bg-[#FFF7EA] dark:bg-[#2B1A12] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl text-sm text-[#2B1A12] dark:text-[#FFF7EA] focus:outline-none focus:border-[#9B2226] font-sans"
              />
              <button
                onClick={handleApplyManualText}
                className="w-full min-h-[44px] rounded-xl bg-[#2E6B4F] text-[#FFF7EA] font-bold text-xs"
              >
                {t(language, 'sync_convert_lines')}
              </button>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-4 text-center py-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F5E9D3] dark:bg-[#2B1A12] flex items-center justify-center text-[#9B2226] dark:text-[#D9A441] border border-[#E5D4B8] dark:border-[#4D3427]">
                <Upload size={28} />
              </div>
              <h4 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                {t(language, 'sync_lrc_import_tab')}
              </h4>
              <label className="inline-block px-5 py-3 rounded-xl bg-[#9B2226] text-[#FFF7EA] font-bold text-xs shadow-md cursor-pointer">
                {t(language, 'sync_choose_lrc')}
                <input
                  type="file"
                  accept=".lrc"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        <footer className="p-4 border-t border-[#E5D4B8] dark:border-[#4D3427] flex items-center justify-between gap-2 flex-shrink-0 bg-[#FFF7EA] dark:bg-[#2B1A12]">
          <div>
            {hasPersonalCopy && !confirmDelete && (
              <button
                onClick={() => setConfirmDelete(true)}
                className="px-3 py-2 text-xs font-bold text-[#9B2226] hover:bg-[#9B2226]/10 rounded-xl flex items-center gap-1"
              >
                <Trash2 size={14} />
                <span>{t(language, 'sync_delete_personal')}</span>
              </button>
            )}
            {confirmDelete && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleDeletePersonal}
                  className="px-3 py-1.5 rounded-lg bg-[#9B2226] text-[#FFF7EA] text-xs font-bold"
                >
                  {t(language, 'confirm_btn')}
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1.5 text-xs text-[#6A5344]"
                >
                  {t(language, 'cancel_btn')}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={closeModal}
              className="px-4 py-2 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
            >
              {t(language, 'cancel_btn')}
            </button>
            <button
              onClick={handleSave}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#9B2226] text-[#FFF7EA] font-bold text-xs flex items-center gap-1.5 shadow-md"
            >
              <Save size={16} />
              <span>{t(language, 'save_btn')}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
