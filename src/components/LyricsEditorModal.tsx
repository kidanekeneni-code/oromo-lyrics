import React, { useState, useEffect } from 'react';
import { Song, LyricLine } from '../types';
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
  Check,
} from 'lucide-react';

export const LyricsEditorModal: React.FC = () => {
  const {
    lyricsEditorSong,
    setLyricsEditorSong,
    getSongLyrics,
    savePersonalLyrics,
    importLrcFile,
    language,
    showToast,
  } = useMusic();

  const [activeTab, setActiveTab] = useState<'sync' | 'manual' | 'import'>('sync');
  const [lines, setLines] = useState<LyricLine[]>([]);
  const [manualText, setManualText] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedLineIndex, setSelectedLineIndex] = useState<number>(0);

  useEffect(() => {
    if (!lyricsEditorSong) return;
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
      setLines([
        { id: '1', time: 0, text: '' },
      ]);
      setManualText('');
    }
  }, [lyricsEditorSong, getSongLyrics]);

  if (!lyricsEditorSong) return null;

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
        showToast(language === 'om' ? 'Sagaleen hin jiru garuu jechoota qindeessuu dandeessa.' : 'Audio unavailable, but you can still synchronize timestamps.');
      }
    }
  };

  // Timestamp next unsynced or selected line to current audio playback time
  const handleTimestampCurrent = () => {
    const stampTime = Math.round(currentTime * 10) / 10;
    const targetIdx = selectedLineIndex >= 0 && selectedLineIndex < lines.length ? selectedLineIndex : 0;

    const updated = [...lines];
    updated[targetIdx] = {
      ...updated[targetIdx],
      time: stampTime,
    };
    setLines(updated);

    // Automatically advance to the next line for continuous live stamping!
    if (targetIdx + 1 < lines.length) {
      setSelectedLineIndex(targetIdx + 1);
    }
  };

  // Shift all timestamps offset
  const handleShiftOffset = (offset: number) => {
    setLines(shiftLyricTimestamps(lines, offset));
  };

  // Update line text
  const handleUpdateLineText = (index: number, newText: string) => {
    const updated = [...lines];
    updated[index].text = newText;
    setLines(updated);
  };

  // Update line timestamp directly
  const handleUpdateLineTime = (index: number, timeStr: string) => {
    const num = parseFloat(timeStr);
    const updated = [...lines];
    updated[index].time = isNaN(num) ? -1 : Math.max(0, num);
    setLines(updated);
  };

  // Add line
  const handleAddLine = () => {
    setLines([
      ...lines,
      {
        id: `line_${Date.now()}`,
        time: lines.length > 0 ? Math.max(0, lines[lines.length - 1].time + 3) : 0,
        text: '',
      },
    ]);
    setSelectedLineIndex(lines.length);
  };

  // Remove line
  const handleRemoveLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
    if (selectedLineIndex >= lines.length - 1) {
      setSelectedLineIndex(Math.max(0, lines.length - 2));
    }
  };

  // Convert manual text to lines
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
    showToast(language === 'om' ? 'Jechoonni gara qindeessaatti jijjiiramaniiru.' : 'Text converted to lyric lines.');
  };

  // Save changes locally
  const handleSave = () => {
    const validLines = lines.filter(l => l.text.trim().length > 0);
    const hasTimestamps = validLines.some(l => l.time >= 0);
    savePersonalLyrics(
      lyricsEditorSong.id,
      validLines,
      validLines.map(l => l.text).join('\n'),
      hasTimestamps ? 'synced' : 'unsynced'
    );
    showToast(t(language, 'sync_save_success'));
    setLyricsEditorSong(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const res = await importLrcFile(file, lyricsEditorSong.id);
    if (res.success) {
      showToast(language === 'om' ? `Jechoonni ${res.lineCount} galaniiru!` : `Imported ${res.lineCount} lines!`);
      setLyricsEditorSong(null);
    } else {
      showToast(t(language, 'sync_unmatched_lrc'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 animate-in fade-in"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
      }}
    >
      <div className="w-full sm:max-w-xl bg-[#20212B] border border-[#384252] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <header className="px-5 py-3 border-b border-[#384252] flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-base font-bold text-[#FED7A5]">{t(language, 'sync_editor_title')}</h2>
            <p className="text-xs text-[#73766A] truncate">
              {lyricsEditorSong.title} — {lyricsEditorSong.artist}
            </p>
          </div>
          <button
            onClick={() => setLyricsEditorSong(null)}
            className="p-1.5 text-[#FED7A5]/70 hover:text-[#FED7A5] rounded-full hover:bg-[#2D4354]"
            aria-label="Close editor"
          >
            <X size={20} />
          </button>
        </header>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#384252] px-4 bg-[#272C39]/50">
          <button
            onClick={() => setActiveTab('sync')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'sync'
                ? 'border-[#9E6752] text-[#FED7A5]'
                : 'border-transparent text-[#73766A] hover:text-[#FED7A5]'
            }`}
          >
            {t(language, 'sync_lyrics')}
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'manual'
                ? 'border-[#9E6752] text-[#FED7A5]'
                : 'border-transparent text-[#73766A] hover:text-[#FED7A5]'
            }`}
          >
            {t(language, 'sync_manual_tab')}
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`py-2 px-3 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'import'
                ? 'border-[#9E6752] text-[#FED7A5]'
                : 'border-transparent text-[#73766A] hover:text-[#FED7A5]'
            }`}
          >
            {t(language, 'sync_lrc_import_tab')}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'sync' && (
            <div className="space-y-4">
              {/* Playback preview controller */}
              <div className="bg-[#2D4354]/40 border border-[#384252] rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePreviewPlay}
                    aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                    className="w-10 h-10 rounded-full bg-[#9E6752] text-[#FED7A5] flex items-center justify-center hover:scale-105 transition-transform"
                  >
                    {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                  </button>
                  <div>
                    <span className="text-xs text-[#73766A] block">{t(language, 'sync_live_preview')}</span>
                    <span className="text-sm font-mono font-bold text-[#FED7A5]">{formatDuration(currentTime, true)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleShiftOffset(-0.5)}
                    className="px-2 py-1 text-xs rounded-lg bg-[#20212B] border border-[#384252] text-[#FED7A5] hover:bg-[#2D4354] flex items-center gap-1"
                    title="Shift all timestamps backward 0.5s"
                  >
                    <Rewind size={12} /> -0.5s
                  </button>
                  <button
                    onClick={() => handleShiftOffset(0.5)}
                    className="px-2 py-1 text-xs rounded-lg bg-[#20212B] border border-[#384252] text-[#FED7A5] hover:bg-[#2D4354] flex items-center gap-1"
                    title="Shift all timestamps forward 0.5s"
                  >
                    <FastForward size={12} /> +0.5s
                  </button>
                </div>
              </div>

              {/* Timestamp Next Line Primary Action Button */}
              <button
                onClick={handleTimestampCurrent}
                className="w-full py-3 rounded-2xl bg-[#9E6752] text-[#FED7A5] font-bold text-sm shadow-md hover:bg-[#9E6752]/90 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <Clock size={18} />
                <span>{t(language, 'sync_timestamp_next')}</span>
                <span className="text-xs opacity-75">
                  (Line #{selectedLineIndex + 1}: {lines[selectedLineIndex]?.text.slice(0, 15) || '...'})
                </span>
              </button>

              {/* Lyric Lines list */}
              <div className="space-y-2">
                {lines.map((line, idx) => {
                  const isSelected = idx === selectedLineIndex;
                  return (
                    <div
                      key={line.id || idx}
                      onClick={() => setSelectedLineIndex(idx)}
                      className={`flex items-center gap-2 p-2 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#2D4354]/60 border-[#FED7A5]/50 ring-1 ring-[#FED7A5]/30'
                          : 'bg-[#272C39]/40 border-[#384252]/40 hover:bg-[#2D4354]/20'
                      }`}
                    >
                      <span className="text-xs font-mono text-[#73766A] w-5 text-right">{idx + 1}</span>

                      {/* Timestamp input */}
                      <input
                        type="number"
                        step={0.1}
                        value={line.time >= 0 ? line.time : ''}
                        placeholder="--:--"
                        onChange={(e) => handleUpdateLineTime(idx, e.target.value)}
                        className="w-20 px-2 py-1 text-xs font-mono bg-[#20212B] border border-[#384252] rounded-lg text-[#FED7A5] focus:outline-none focus:border-[#FED7A5]"
                      />

                      {/* Line Text input */}
                      <input
                        type="text"
                        value={line.text}
                        onChange={(e) => handleUpdateLineText(idx, e.target.value)}
                        placeholder="Lyric line text..."
                        className="flex-1 px-2 py-1 text-xs bg-transparent border-b border-transparent focus:border-[#FED7A5] text-[#FED7A5] focus:outline-none"
                      />

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLine(idx);
                        }}
                        className="p-1 text-[#73766A] hover:text-[#9E6752]"
                        aria-label="Delete line"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handleAddLine}
                className="w-full py-2 border border-dashed border-[#384252] rounded-xl text-xs text-[#FED7A5]/70 hover:text-[#FED7A5] hover:border-[#FED7A5]/50 flex items-center justify-center gap-1.5"
              >
                <Plus size={14} />
                <span>Add New Line</span>
              </button>
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="space-y-3">
              <p className="text-xs text-[#73766A]">
                Type or paste lyrics line by line. You can then synchronize timestamps in the Sync tab.
              </p>
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={10}
                placeholder="Enter song lyrics here..."
                className="w-full p-3 bg-[#20212B] border border-[#384252] rounded-2xl text-sm text-[#FED7A5] focus:outline-none focus:border-[#FED7A5] font-sans"
              />
              <button
                onClick={handleApplyManualText}
                className="w-full py-2.5 rounded-xl bg-[#2D4354] text-[#FED7A5] font-semibold text-xs hover:bg-[#9E6752] transition-colors"
              >
                Convert to Lyric Lines
              </button>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="space-y-4 text-center py-6">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#2D4354]/40 flex items-center justify-center text-[#FED7A5] border border-[#384252]">
                <Upload size={28} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#FED7A5]">Import .LRC File</h4>
                <p className="text-xs text-[#73766A] mt-1">
                  Upload an existing LRC file with timestamps to link with this song.
                </p>
              </div>
              <label className="inline-block px-5 py-2.5 rounded-full bg-[#9E6752] text-[#FED7A5] font-semibold text-xs shadow-md cursor-pointer hover:bg-[#9E6752]/90">
                Choose .LRC File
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

        {/* Footer actions */}
        <footer className="p-4 border-t border-[#384252] flex items-center justify-between flex-shrink-0 bg-[#272C39]/40">
          <button
            onClick={() => setLyricsEditorSong(null)}
            className="px-4 py-2 text-xs font-semibold text-[#73766A] hover:text-[#FED7A5]"
          >
            {t(language, 'cancel_btn')}
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-[#9E6752] text-[#FED7A5] font-semibold text-xs flex items-center gap-1.5 shadow-md hover:bg-[#9E6752]/90"
          >
            <Save size={16} />
            <span>{t(language, 'save_btn')}</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
