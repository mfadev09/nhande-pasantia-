import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'menu' | 'header';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const canPrompt = isInstallable || isIOS;
  if (!canPrompt) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const iosModal = (
    <AnimatePresence>
      {showIOSGuide && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Instalar en iPhone o iPad"
          onClick={() => setShowIOSGuide(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[26px] bg-white dark:bg-[#1c1c21] border border-black/10 dark:border-white/10 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl accent-grad-br text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-medium text-zinc-900 dark:text-zinc-50">
                    Instalar en iPhone / iPad
                  </h3>
                  <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
                    Úsala sin conexión desde tu inicio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Cerrar instrucciones"
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-[13.5px] text-zinc-700 dark:text-zinc-300">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full ios-well text-[11.5px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Toca el botón{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-zinc-100">
                    Compartir <Share className="w-3.5 h-3.5 inline" />
                  </span>{' '}
                  en la barra de Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full ios-well text-[11.5px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Desliza hacia abajo y elige{' '}
                  <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                    Agregar a pantalla de inicio
                  </strong>
                  .
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-2xl accent-bg-solid text-white text-[14px] font-medium cursor-pointer hover:opacity-92 transition-opacity"
            >
              Entendido
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (variant === 'menu') {
    return (
      <>
        <button
          type="button"
          role="menuitem"
          onClick={handleClick}
          className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
        >
          <span>{isIOS ? 'Instalar en iPhone / iPad' : 'Instalar aplicación'}</span>
          <Download className="w-[18px] h-[18px] stroke-[1.6] accent-text shrink-0" />
        </button>
        {iosModal}
      </>
    );
  }

  if (variant === 'header') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicación"
          className="min-h-[36px] px-3 rounded-full ios-btn-secondary text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 accent-text" />
          <span className="hidden sm:inline">Instalar</span>
        </button>
        {iosModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-[40px] px-3.5 rounded-2xl ios-btn-secondary text-[13px] font-medium text-zinc-800 dark:text-zinc-100 flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
      >
        <Download className="w-4 h-4 accent-text shrink-0" />
        <span>{isIOS ? 'Instalar en iOS' : 'Instalar app offline'}</span>
      </button>
      {iosModal}
    </>
  );
};
