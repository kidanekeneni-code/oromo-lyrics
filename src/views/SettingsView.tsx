import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import {
  Globe,
  Moon,
  Sun,
  RefreshCw,
  Shield,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  FolderOpen,
  Info,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    rescanDeviceMusic,
    isScanning,
    importAudioFiles,
    clearHistory,
    clearFavorites,
    clearPlaylists,
    clearPersonalLyrics,
    exportData,
    importBackup,
    showToast,
  } = useMusic();

  // Confirmation modal state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    warning: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    warning: '',
    onConfirm: () => {},
  });

  const handleDownloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(language === 'om' ? 'Faayilli bu\'eera!' : 'File downloaded successfully!');
  };

  const handleImportBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const res = importBackup(text);
        showToast(res.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-4 pb-28">
      {/* Safe Area Top Spacer */}
      <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

      <header className="pt-2 pb-4">
        <h1 className="text-xl font-bold tracking-tight text-[#20212B] dark:text-[#FED7A5]">
          {t(language, 'settings_title')}
        </h1>
      </header>

      <div className="space-y-6">
        {/* 1. APPEARANCE SECTION */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#73766A] dark:text-[#FED7A5]/70">
            {t(language, 'settings_section_appearance')}
          </h2>

          <div className="bg-white dark:bg-[#272C39]/50 border border-[#DDD4C5] dark:border-[#384252] rounded-2xl p-4 space-y-4 shadow-sm">
            {/* Language Switch */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#2D4354] rounded-xl text-[#FED7A5]">
                  <Globe size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#20212B] dark:text-[#FED7A5]">{t(language, 'settings_language')}</p>
                  <p className="text-xs text-[#73766A]">
                    {language === 'om' ? 'Afaan Oromoo (Default)' : 'English'}
                  </p>
                </div>
              </div>

              <div className="flex bg-[#EFE7DA] dark:bg-[#20212B] p-1 rounded-xl border border-[#DDD4C5] dark:border-[#384252]">
                <button
                  onClick={() => setLanguage('om')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    language === 'om'
                      ? 'bg-[#9E6752] text-white shadow-sm'
                      : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                  }`}
                >
                  Afaan Oromoo
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    language === 'en'
                      ? 'bg-[#9E6752] text-white shadow-sm'
                      : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Theme Switch */}
            <div className="flex items-center justify-between pt-2 border-t border-[#DDD4C5] dark:border-[#384252]/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#2D4354] rounded-xl text-[#FED7A5]">
                  {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#20212B] dark:text-[#FED7A5]">{t(language, 'settings_theme')}</p>
                  <p className="text-xs text-[#73766A]">
                    {theme === 'dark' ? t(language, 'settings_theme_dark') : t(language, 'settings_theme_light')}
                  </p>
                </div>
              </div>

              <div className="flex bg-[#EFE7DA] dark:bg-[#20212B] p-1 rounded-xl border border-[#DDD4C5] dark:border-[#384252]">
                <button
                  onClick={() => setTheme('dark')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    theme === 'dark'
                      ? 'bg-[#9E6752] text-white shadow-sm'
                      : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                  }`}
                >
                  Dark
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                    theme === 'light'
                      ? 'bg-[#9E6752] text-white shadow-sm'
                      : 'text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]'
                  }`}
                >
                  Light
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. MUSIC SECTION */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#73766A] dark:text-[#FED7A5]/70">
            {t(language, 'settings_section_music')}
          </h2>

          <div className="bg-white dark:bg-[#272C39]/50 border border-[#DDD4C5] dark:border-[#384252] rounded-2xl p-4 space-y-4 shadow-sm">
            {/* Rescan local music */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#2D4354] rounded-xl text-[#FED7A5]">
                  <RefreshCw size={18} className={isScanning ? 'animate-spin' : ''} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#20212B] dark:text-[#FED7A5]">{t(language, 'settings_rescan_music')}</p>
                  <p className="text-xs text-[#73766A]">{t(language, 'settings_rescan_desc')}</p>
                </div>
              </div>

              <button
                onClick={rescanDeviceMusic}
                disabled={isScanning}
                className="px-3.5 py-1.5 rounded-xl bg-[#2D4354] hover:bg-[#9E6752] text-[#FED7A5] text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {isScanning ? t(language, 'scanning') : t(language, 'rescan')}
              </button>
            </div>

            {/* Manage music access & import */}
            <div className="flex items-center justify-between pt-2 border-t border-[#DDD4C5] dark:border-[#384252]/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#2D4354] rounded-xl text-[#FED7A5]">
                  <Shield size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#20212B] dark:text-[#FED7A5]">{t(language, 'settings_manage_access')}</p>
                  <p className="text-xs text-[#73766A]">{t(language, 'settings_manage_access_desc')}</p>
                </div>
              </div>

              <label className="px-3.5 py-1.5 rounded-xl bg-[#2D4354] hover:bg-[#9E6752] text-[#FED7A5] text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5">
                <FolderOpen size={14} />
                <span>{t(language, 'import_audio')}</span>
                <input
                  type="file"
                  multiple
                  accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
                  onChange={(e) => {
                    if (e.target.files) importAudioFiles(e.target.files);
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </section>

        {/* 3. DATA & BACKUP SECTION */}
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#73766A] dark:text-[#FED7A5]/70">
            {t(language, 'settings_section_data')}
          </h2>

          {/* Export & Backup */}
          <div className="bg-white dark:bg-[#272C39]/50 border border-[#DDD4C5] dark:border-[#384252] rounded-2xl p-4 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-[#20212B] dark:text-[#FED7A5] flex items-center gap-1.5">
              <Download size={14} className="text-[#9E6752]" /> Backup & Export
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => handleDownloadFile(exportData('all'), 'OromoLyrics_Backup_Full.json')}
                className="py-2.5 px-3 rounded-xl bg-[#2D4354] hover:bg-[#9E6752] text-xs font-semibold text-[#FED7A5] text-center transition-colors"
              >
                {t(language, 'settings_full_backup')}
              </button>
              <button
                onClick={() => handleDownloadFile(exportData('lyrics'), 'OromoLyrics_Personal_Lyrics.json')}
                className="py-2.5 px-3 rounded-xl bg-[#2D4354] hover:bg-[#9E6752] text-xs font-semibold text-[#FED7A5] text-center transition-colors"
              >
                {t(language, 'settings_export_lyrics')}
              </button>
              <button
                onClick={() => handleDownloadFile(exportData('playlists'), 'OromoLyrics_Playlists.json')}
                className="py-2.5 px-3 rounded-xl bg-[#2D4354] hover:bg-[#9E6752] text-xs font-semibold text-[#FED7A5] text-center transition-colors"
              >
                {t(language, 'settings_export_playlists')}
              </button>
            </div>

            {/* Restore / Import */}
            <div className="pt-2 border-t border-[#DDD4C5] dark:border-[#384252]/50 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#20212B] dark:text-[#FED7A5]">{t(language, 'settings_restore_backup')}</p>
                <p className="text-[11px] text-[#73766A]">
                  Safely merges with your existing data without loss.
                </p>
              </div>

              <label className="px-4 py-2 rounded-xl bg-[#9E6752] text-[#FED7A5] text-xs font-bold cursor-pointer hover:bg-[#9E6752]/90 shadow-md flex items-center gap-1.5">
                <Upload size={14} />
                <span>Restore Backup</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackupFile}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Destructive Clear Actions with mandatory confirmation dialogs */}
          <div className="bg-[#272C39]/40 border border-[#384252] rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-[#9E6752] flex items-center gap-1.5">
              <Trash2 size={14} /> Clear Data Safely
            </h3>
            <p className="text-[11px] text-[#73766A]">
              Clearing data will never delete audio files stored on your phone.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              {/* Clear History */}
              <button
                onClick={() =>
                  setConfirmDialog({
                    isOpen: true,
                    title: t(language, 'settings_clear_history'),
                    warning: t(language, 'clear_history_warning'),
                    onConfirm: () => {
                      clearHistory();
                      showToast('Recently Played history cleared.');
                    },
                  })
                }
                className="py-2 px-3 text-xs font-medium rounded-xl border border-[#384252] text-[#FED7A5]/80 hover:bg-[#9E6752]/20 hover:border-[#9E6752] transition-colors text-left flex items-center justify-between"
              >
                <span>{t(language, 'settings_clear_history')}</span>
                <Trash2 size={13} className="text-[#9E6752]" />
              </button>

              {/* Clear Favorites */}
              <button
                onClick={() =>
                  setConfirmDialog({
                    isOpen: true,
                    title: t(language, 'settings_clear_favorites'),
                    warning: t(language, 'clear_favs_warning'),
                    onConfirm: () => {
                      clearFavorites();
                      showToast('Favorites cleared.');
                    },
                  })
                }
                className="py-2 px-3 text-xs font-medium rounded-xl border border-[#384252] text-[#FED7A5]/80 hover:bg-[#9E6752]/20 hover:border-[#9E6752] transition-colors text-left flex items-center justify-between"
              >
                <span>{t(language, 'settings_clear_favorites')}</span>
                <Trash2 size={13} className="text-[#9E6752]" />
              </button>

              {/* Clear Playlists */}
              <button
                onClick={() =>
                  setConfirmDialog({
                    isOpen: true,
                    title: t(language, 'settings_clear_playlists'),
                    warning: t(language, 'clear_playlists_warning'),
                    onConfirm: () => {
                      clearPlaylists();
                      showToast('Playlists cleared.');
                    },
                  })
                }
                className="py-2 px-3 text-xs font-medium rounded-xl border border-[#384252] text-[#FED7A5]/80 hover:bg-[#9E6752]/20 hover:border-[#9E6752] transition-colors text-left flex items-center justify-between"
              >
                <span>{t(language, 'settings_clear_playlists')}</span>
                <Trash2 size={13} className="text-[#9E6752]" />
              </button>

              {/* Clear Personal Lyrics */}
              <button
                onClick={() =>
                  setConfirmDialog({
                    isOpen: true,
                    title: t(language, 'settings_clear_lyrics'),
                    warning: t(language, 'clear_lyrics_warning'),
                    onConfirm: () => {
                      clearPersonalLyrics();
                      showToast('Personal lyrics cleared.');
                    },
                  })
                }
                className="py-2 px-3 text-xs font-medium rounded-xl border border-[#384252] text-[#FED7A5]/80 hover:bg-[#9E6752]/20 hover:border-[#9E6752] transition-colors text-left flex items-center justify-between"
              >
                <span>{t(language, 'settings_clear_lyrics')}</span>
                <Trash2 size={13} className="text-[#9E6752]" />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Confirmation Dialog Modal */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-[#20212B] border border-[#384252] rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#9E6752]/20 text-[#FED7A5]">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#FED7A5]">{confirmDialog.title}</h3>
                <p className="text-xs text-[#73766A]">{t(language, 'confirm_title')}</p>
              </div>
            </div>

            <p className="text-xs text-[#FED7A5]/80 leading-relaxed bg-[#272C39]/60 p-3 rounded-xl border border-[#384252]/50">
              {confirmDialog.warning}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 text-xs font-semibold text-[#73766A] hover:text-[#FED7A5]"
              >
                {t(language, 'cancel_btn')}
              </button>
              <button
                onClick={() => {
                  confirmDialog.onConfirm();
                  setConfirmDialog(prev => ({ ...prev, isOpen: false }));
                }}
                className="px-4 py-2 bg-[#9E6752] text-[#FED7A5] rounded-xl text-xs font-bold hover:bg-[#9E6752]/90 shadow-md"
              >
                {t(language, 'confirm_btn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
