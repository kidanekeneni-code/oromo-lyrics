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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 animate-in fade-in"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
      }}
    >
      <div className="w-full sm:max-w-md bg-[#20212B] border border-[#384252] rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#384252]">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#9E6752]/30 rounded-xl text-[#FED7A5]">
              <AlertCircle size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#FED7A5]">{t(language, 'locate_file')}</h3>
              <p className="text-xs text-[#73766A] truncate max-w-[240px]">
                {locateFileSong.title} — {locateFileSong.artist}
              </p>
            </div>
          </div>
          <button
            onClick={() => setLocateFileSong(null)}
            className="p-1.5 text-[#FED7A5]/70 hover:text-[#FED7A5] rounded-full hover:bg-[#2D4354]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-[#FED7A5]/80 leading-relaxed">
          {language === 'om'
            ? 'Faayilli sirba kanaa bakkisaa jijjiirameera ykn hin argamne. Faayila sagalee bilbila kee keessaa filachuun deebisii walitti qabsiisi. Jechoonni dhuunfaa fi tarreen sirbaa kee hin badu.'
            : 'The audio file for this song was moved or unlinked. Select the matching audio file on your device to reconnect it without losing your lyrics or playlist position.'}
        </p>

        <div className="pt-2">
          <label className="w-full py-3.5 px-4 rounded-2xl bg-[#9E6752] text-[#FED7A5] font-bold text-xs flex items-center justify-center gap-2 shadow-lg hover:bg-[#9E6752]/90 cursor-pointer transition-all">
            <FolderOpen size={18} />
            <span>
              {language === 'om' ? 'Faayila Bilbila Keessaa Filadhu' : 'Select Audio File on Device'}
            </span>
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          onClick={() => setLocateFileSong(null)}
          className="w-full py-2 text-xs font-semibold text-[#73766A] hover:text-[#FED7A5]"
        >
          {t(language, 'cancel_btn')}
        </button>
      </div>
    </div>
  );
};
