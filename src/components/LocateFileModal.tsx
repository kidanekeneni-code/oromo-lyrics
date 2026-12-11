import React from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { X, FolderOpen, AlertCircle } from 'lucide-react';

export const LocateFileModal: React.FC = () => {
  const { locateFileSong, setLocateFileSong, locateMissingFile, language } = useMusic();

  if (!locateFileSong) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    await locateMissingFile(locateFileSong.id, file);
    setLocateFileSong(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)' }}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-[#332017] border border-[#E5D4B8] dark:border-[#4D3427] rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5D4B8] dark:border-[#4D3427]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#9B2226]/15 rounded-xl text-[#9B2226] dark:text-[#D9A441]">
              <AlertCircle size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2B1A12] dark:text-[#FFF7EA]">
                {t(language, 'locate_file')}
              </h3>
              <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] truncate max-w-[240px]">
                {locateFileSong.title} — {locateFileSong.artist}
              </p>
            </div>
          </div>
          <button
            onClick={() => setLocateFileSong(null)}
            className="w-9 h-9 flex items-center justify-center text-[#6A5344] hover:text-[#2B1A12] dark:text-[#D6C4B2] dark:hover:text-[#FFF7EA] rounded-full"
            aria-label={t(language, 'close_btn')}
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-[#6A5344] dark:text-[#D6C4B2] leading-relaxed">
          {language === 'om'
            ? "Faayilli sirba kanaa bakkisaa jijjiirameera ykn hin argamne. Faayila sagalee bilbila kee keessaa filachuun deebisii walitti qabsiisi. Jechoonni dhuunfaa fi tarreen sirbaa kee hin badu."
            : 'The audio file for this song was moved or unlinked. Select the matching audio file on your device to reconnect it without losing your lyrics or playlist position.'}
        </p>

        <div className="pt-2">
          <label className="w-full min-h-[48px] px-4 rounded-2xl bg-[#9B2226] text-[#FFF7EA] font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer">
            <FolderOpen size={18} />
            <span>
              {language === 'om' ? 'Faayila Bilbila Keessaa Filadhu' : 'Select Audio File on Device'}
            </span>
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          onClick={() => setLocateFileSong(null)}
          className="w-full py-2 text-xs font-bold text-[#6A5344] dark:text-[#D6C4B2]"
        >
          {t(language, 'cancel_btn')}
        </button>
      </div>
    </div>
  );
};
