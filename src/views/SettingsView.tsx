import React, { useState, useRef, useEffect } from 'react';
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
    musicAccessGranted,
    setMusicAccessGranted,
    clearHistory,
    clearFavorites,
    clearPlaylists,
    clearPersonalLyrics,
    exportData,
    importBackup,
    showToast,
    saveScrollPosition,
    getScrollPosition,
  } = useMusic();

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = getScrollPosition('settings');
    }
  }, [getScrollPosition]);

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
    showToast(language === 'om' ? "Faayilli bu'eera!" : 'File downloaded successfully!');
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
    <div
      ref={scrollRef}
      onScroll={(e) => saveScrollPosition('settings', e.currentTarget.scrollTop)}
      className="flex-1 min-h-0 overflow-y-auto px-4 pb-36"
    >
      <div className="max-w-5xl mx-auto">
        <div style={{ height: 'max(env(safe-area-inset-top, 0px), 16px)' }} />

        <header className="pt-2 pb-4">
          <h1 className="font-display text-3xl font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
            {t(language, 'settings_title')}
          </h1>
        </header>

        <div className="space-y-6">
          {/* 1. APPEARANCE SECTION */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A5344] dark:text-[#D6C4B2]">
              {t(language, 'settings_section_appearance')}
            </h2>

            <div className="bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl p-4 space-y-4">
              {/* Language Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 bg-[#2B1A12] rounded-xl text-[#D9A441]">
                    <Globe size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                      {t(language, 'settings_language')}
                    </p>
                    <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                      {language === 'om' ? 'Afaan Oromoo' : 'English'}
                    </p>
                  </div>
                </div>

                <div className="flex bg-[#F5E9D3] dark:bg-[#2B1A12] p-1 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427]">
                  <button
                    onClick={() => setLanguage('om')}
                    className={`min-h-[40px] px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      language === 'om'
                        ? 'bg-[#9B2226] text-[#FFF7EA]'
                        : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                    }`}
                  >
                    Afaan Oromoo
                  </button>
                  <button
                    onClick={() => setLanguage('en')}
                    className={`min-h-[40px] px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      language === 'en'
                        ? 'bg-[#9B2226] text-[#FFF7EA]'
                        : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              {/* Theme Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5D4B8] dark:border-[#4D3427]">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#2B1A12] rounded-xl text-[#D9A441]">
                    {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                      {t(language, 'settings_theme')}
                    </p>
                    <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                      {theme === 'dark' ? t(language, 'settings_theme_dark') : t(language, 'settings_theme_light')}
                    </p>
                  </div>
                </div>

                <div className="flex bg-[#F5E9D3] dark:bg-[#2B1A12] p-1 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427]">
                  <button
                    onClick={() => setTheme('light')}
                    className={`min-h-[40px] px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      theme === 'light'
                        ? 'bg-[#9B2226] text-[#FFF7EA]'
                        : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                    }`}
                  >
                    {t(language, 'settings_theme_light')}
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`min-h-[40px] px-3 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                      theme === 'dark'
                        ? 'bg-[#9B2226] text-[#FFF7EA]'
                        : 'text-[#6A5344] dark:text-[#D6C4B2] hover:text-[#2B1A12] dark:hover:text-[#FFF7EA]'
                    }`}
                  >
                    {t(language, 'settings_theme_dark')}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. MUSIC SECTION */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A5344] dark:text-[#D6C4B2]">
              {t(language, 'settings_section_music')}
            </h2>

            <div className="bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="p-2.5 bg-[#2E6B4F] rounded-xl text-[#FFF7EA] flex-shrink-0">
                    <RefreshCw size={18} className={isScanning ? 'animate-spin' : ''} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                      {t(language, 'settings_rescan_music')}
                    </p>
                    <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                      {t(language, 'settings_rescan_desc')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={rescanDeviceMusic}
                  disabled={isScanning}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2E6B4F] hover:opacity-90 text-[#FFF7EA] text-xs font-bold transition-opacity disabled:opacity-50 whitespace-nowrap"
                >
                  {isScanning ? t(language, 'scanning') : t(language, 'rescan')}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5D4B8] dark:border-[#4D3427]">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="p-2.5 bg-[#2B1A12] rounded-xl text-[#D9A441] flex-shrink-0">
                    <Shield size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                      {t(language, 'settings_manage_access')}
                    </p>
                    <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                      {musicAccessGranted
                        ? t(language, 'settings_access_status_on')
                        : t(language, 'settings_access_status_off')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!musicAccessGranted && (
                    <button
                      onClick={() => {
                        setMusicAccessGranted(true);
                        void rescanDeviceMusic();
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-[#9B2226] text-[#FFF7EA] text-xs font-bold"
                    >
                      {t(language, 'settings_restore_access_btn')}
                    </button>
                  )}

                  <label className="min-h-[44px] px-4 rounded-xl bg-[#2B1A12] dark:bg-[#D9A441] text-[#FFF7EA] dark:text-[#2B1A12] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap">
                    <FolderOpen size={14} />
                    <span>{t(language, 'import_audio')}</span>
                    <input
                      type="file"
                      multiple
                      accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac"
                      onChange={async (e) => {
                        if (e.target.files) {
                          const count = await importAudioFiles(e.target.files);
                          if (count > 0) {
                            showToast(
                              language === 'om'
                                ? `Faayiloonni sagalee ${count} galaniiru.`
                                : `Imported ${count} audio files.`
                            );
                          }
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* 3. DATA & BACKUP SECTION */}
          <section className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A5344] dark:text-[#D6C4B2]">
              {t(language, 'settings_section_data')}
            </h2>

            <div className="bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA] flex items-center gap-1.5">
                <Download size={16} className="text-[#9B2226] dark:text-[#D9A441]" />
                <span>{t(language, 'settings_backup_export_title')}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  onClick={() => handleDownloadFile(exportData('all'), 'OromoLyrics_Backup_Full.json')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#2B1A12] dark:bg-[#4D3427] hover:bg-[#9B2226] text-xs font-bold text-[#FFF7EA] text-center transition-colors"
                >
                  {t(language, 'settings_full_backup')}
                </button>
                <button
                  onClick={() => handleDownloadFile(exportData('lyrics'), 'OromoLyrics_Personal_Lyrics.json')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#2B1A12] dark:bg-[#4D3427] hover:bg-[#9B2226] text-xs font-bold text-[#FFF7EA] text-center transition-colors"
                >
                  {t(language, 'settings_export_lyrics')}
                </button>
                <button
                  onClick={() => handleDownloadFile(exportData('playlists'), 'OromoLyrics_Playlists.json')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#2B1A12] dark:bg-[#4D3427] hover:bg-[#9B2226] text-xs font-bold text-[#FFF7EA] text-center transition-colors"
                >
                  {t(language, 'settings_export_playlists')}
                </button>
              </div>

              <div className="pt-3 border-t border-[#E5D4B8] dark:border-[#4D3427] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                    {t(language, 'settings_restore_backup')}
                  </p>
                  <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                    {t(language, 'settings_restore_desc')}
                  </p>
                </div>

                <label className="min-h-[44px] px-4 py-2 rounded-xl bg-[#9B2226] text-[#FFF7EA] text-xs font-bold cursor-pointer hover:opacity-90 inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Upload size={14} />
                  <span>{t(language, 'settings_restore_btn')}</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportBackupFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Clear Data Safely */}
            <div className="bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-2xl p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#9B2226] dark:text-[#D9A441] flex items-center gap-1.5">
                <Trash2 size={15} />
                <span>{t(language, 'settings_clear_title')}</span>
              </h3>
              <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                {t(language, 'settings_clear_note')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  onClick={() =>
                    setConfirmDialog({
                      isOpen: true,
                      title: t(language, 'settings_clear_history'),
                      warning: t(language, 'clear_history_warning'),
                      onConfirm: () => {
                        clearHistory();
                        showToast(t(language, 'settings_clear_history'));
                      },
                    })
                  }
                  className="min-h-[44px] py-2.5 px-3 text-xs font-bold rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#9B2226] transition-colors text-left flex items-center justify-between"
                >
                  <span>{t(language, 'settings_clear_history')}</span>
                  <Trash2 size={14} className="text-[#9B2226] flex-shrink-0" />
                </button>

                <button
                  onClick={() =>
                    setConfirmDialog({
                      isOpen: true,
                      title: t(language, 'settings_clear_favorites'),
                      warning: t(language, 'clear_favs_warning'),
                      onConfirm: () => {
                        clearFavorites();
                        showToast(t(language, 'settings_clear_favorites'));
                      },
                    })
                  }
                  className="min-h-[44px] py-2.5 px-3 text-xs font-bold rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#9B2226] transition-colors text-left flex items-center justify-between"
                >
                  <span>{t(language, 'settings_clear_favorites')}</span>
                  <Trash2 size={14} className="text-[#9B2226] flex-shrink-0" />
                </button>

                <button
                  onClick={() =>
                    setConfirmDialog({
                      isOpen: true,
                      title: t(language, 'settings_clear_playlists'),
                      warning: t(language, 'clear_playlists_warning'),
                      onConfirm: () => {
                        clearPlaylists();
                        showToast(t(language, 'settings_clear_playlists'));
                      },
                    })
                  }
                  className="min-h-[44px] py-2.5 px-3 text-xs font-bold rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#9B2226] transition-colors text-left flex items-center justify-between"
                >
                  <span>{t(language, 'settings_clear_playlists')}</span>
                  <Trash2 size={14} className="text-[#9B2226] flex-shrink-0" />
                </button>

                <button
                  onClick={() =>
                    setConfirmDialog({
                      isOpen: true,
                      title: t(language, 'settings_clear_lyrics'),
                      warning: t(language, 'clear_lyrics_warning'),
                      onConfirm: () => {
                        clearPersonalLyrics();
                        showToast(t(language, 'settings_clear_lyrics'));
                      },
                    })
                  }
                  className="min-h-[44px] py-2.5 px-3 text-xs font-bold rounded-xl border border-[#E5D4B8] dark:border-[#4D3427] bg-[#FFF7EA] dark:bg-[#2B1A12] text-[#2B1A12] dark:text-[#FFF7EA] hover:border-[#9B2226] transition-colors text-left flex items-center justify-between"
                >
                  <span>{t(language, 'settings_clear_lyrics')}</span>
                  <Trash2 size={14} className="text-[#9B2226] flex-shrink-0" />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Confirmation Dialog Modal */}
        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-[#9B2226]/15 text-[#9B2226] dark:text-[#D9A441]">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                    {confirmDialog.title}
                  </h3>
                  <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2]">
                    {t(language, 'confirm_title')}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#2B1A12] dark:text-[#FFF7EA]/85 leading-relaxed bg-[#FFF7EA] dark:bg-[#2B1A12] p-3 rounded-xl border border-[#E5D4B8] dark:border-[#4D3427]">
                {confirmDialog.warning}
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                  className="min-h-[40px] px-4 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
                >
                  {t(language, 'cancel_btn')}
                </button>
                <button
                  onClick={() => {
                    confirmDialog.onConfirm();
                    setConfirmDialog(prev => ({ ...prev, isOpen: false }));
                  }}
                  className="min-h-[40px] px-4 bg-[#9B2226] text-[#FFF7EA] rounded-xl text-xs font-bold shadow-md"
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
