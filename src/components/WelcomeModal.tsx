import React, { useState } from 'react';
import { useMusic } from '../context/MusicContext';
import { t } from '../utils/i18n';
import { Music, ShieldCheck, CheckCircle2, ArrowRight, Globe } from 'lucide-react';

export const WelcomeModal: React.FC = () => {
  const {
    welcomeCompleted,
    setWelcomeCompleted,
    rescanDeviceMusic,
    setMusicAccessGranted,
    language,
    setLanguage,
  } = useMusic();

  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanDone, setScanDone] = useState(false);
  const [deniedNotice, setDeniedNotice] = useState(false);

  if (welcomeCompleted) return null;

  const handleGrantAndScan = async () => {
    setDeniedNotice(false);
    setScanning(true);
    setProgress(20);

    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 90) {
          clearInterval(timer);
          return 90;
        }
        return p + 25;
      });
    }, 200);

    await rescanDeviceMusic();
    clearInterval(timer);
    setProgress(100);
    setMusicAccessGranted(true);
    setScanDone(true);
    setScanning(false);
  };

  const handleSkipOrDeny = () => {
    setMusicAccessGranted(false);
    setDeniedNotice(true);
  };

  const handleFinish = () => {
    setWelcomeCompleted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F4EC] dark:bg-[#20212B] flex flex-col justify-between p-6 overflow-y-auto animate-in fade-in">
      {/* Top spacer for status bar + language quick pill */}
      <div
        className="max-w-md mx-auto w-full flex justify-end"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)' }}
      >
        <button
          onClick={() => setLanguage(language === 'om' ? 'en' : 'om')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#272C39] border border-[#DDD4C5] dark:border-[#384252] text-xs font-semibold text-[#20212B] dark:text-[#FED7A5]"
        >
          <Globe size={13} className="text-[#9E6752]" />
          <span>{language === 'om' ? 'Afaan Oromoo' : 'English'}</span>
        </button>
      </div>

      <div className="max-w-md mx-auto w-full my-auto text-center space-y-6">
        {/* Logo */}
        <div className="w-24 h-24 mx-auto rounded-3xl bg-[#2D4354] border-2 border-[#FED7A5]/30 shadow-2xl flex items-center justify-center text-[#FED7A5] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#9E6752]/40 to-transparent" />
          <Music size={46} strokeWidth={2.2} />
        </div>

        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#20212B] dark:text-[#FED7A5]">
            OromoLyrics <span className="text-[#9E6752]">2.0</span>
          </h1>
          <p className="text-sm text-[#534145] dark:text-[#B3ADA3] mt-2 leading-relaxed px-4">
            {t(language, 'welcome_subtitle')}
          </p>
        </div>

        {/* Permission and Scanning Block */}
        {!scanDone && !deniedNotice ? (
          <div className="bg-white dark:bg-[#272C39]/60 border border-[#DDD4C5] dark:border-[#384252] rounded-3xl p-5 text-left space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-[#9E6752]/20 text-[#9E6752] dark:text-[#FED7A5] flex-shrink-0">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#20212B] dark:text-[#FED7A5]">
                  {t(language, 'welcome_perm_title')}
                </h3>
                <p className="text-xs text-[#73766A] dark:text-[#B3ADA3] mt-1 leading-normal">
                  {t(language, 'welcome_perm_desc')}
                </p>
              </div>
            </div>

            {scanning && (
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs text-[#20212B] dark:text-[#FED7A5]/80 font-medium">
                  <span>{t(language, 'welcome_scanning_text')}</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-2 bg-[#EFE7DA] dark:bg-[#20212B] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#9E6752] rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {!scanning && (
              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={handleGrantAndScan}
                  className="w-full py-3.5 rounded-2xl bg-[#9E6752] text-white dark:text-[#FED7A5] font-bold text-xs shadow-lg hover:bg-[#9E6752]/90 transition-all flex items-center justify-center gap-2"
                >
                  <Music size={16} />
                  <span>{t(language, 'welcome_grant_btn')}</span>
                </button>

                <button
                  onClick={handleSkipOrDeny}
                  className="w-full py-2.5 text-xs font-semibold text-[#73766A] hover:text-[#20212B] dark:hover:text-[#FED7A5]"
                >
                  {t(language, 'welcome_skip_btn')}
                </button>
              </div>
            )}
          </div>
        ) : deniedNotice ? (
          <div className="bg-white dark:bg-[#272C39]/60 border border-[#DDD4C5] dark:border-[#384252] rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#9E6752]/20 text-[#9E6752] dark:text-[#FED7A5] flex items-center justify-center">
              <ShieldCheck size={26} />
            </div>
            <p className="text-xs text-[#534145] dark:text-[#B3ADA3] leading-relaxed">
              {t(language, 'welcome_denied_note')}
            </p>
            <button
              onClick={handleFinish}
              className="w-full py-3.5 rounded-2xl bg-[#9E6752] text-white dark:text-[#FED7A5] font-bold text-xs shadow-lg hover:bg-[#9E6752]/90 transition-all flex items-center justify-center gap-2"
            >
              <span>{t(language, 'nav_home')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#272C39]/60 border border-[#DDD4C5] dark:border-[#384252] rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#9E6752]/30 text-[#9E6752] dark:text-[#FED7A5] flex items-center justify-center">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#20212B] dark:text-[#FED7A5]">
                {language === 'om' ? 'Qorannoon Xumurameera!' : 'Scan Completed!'}
              </h3>
              <p className="text-xs text-[#73766A] dark:text-[#B3ADA3] mt-1">
                {language === 'om'
                  ? "Sirboonni bilbila kee keessa jiran qophaa'aniiru. Amma dhaggeeffachuu dandeessa."
                  : 'Your device music has been scanned and catalog is ready. Start listening now.'}
              </p>
            </div>
            <button
              onClick={handleFinish}
              className="w-full py-3.5 rounded-2xl bg-[#9E6752] text-white dark:text-[#FED7A5] font-bold text-xs shadow-lg hover:bg-[#9E6752]/90 transition-all flex items-center justify-center gap-2"
            >
              <span>{language === 'om' ? 'Gara Manaatti Seeni' : 'Open Home'}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>

      <div style={{ height: 'max(env(safe-area-inset-bottom, 0px), 16px)' }} />
    </div>
  );
};
