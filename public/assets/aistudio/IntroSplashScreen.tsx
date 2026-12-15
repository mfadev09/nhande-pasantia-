import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { NandeLogo } from './NandeLogo';

interface IntroSplashScreenProps {
  onFinish: () => void;
}

const INTRO_VIDEO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/intro_b1543cfa.mp4`;

export const IntroSplashScreen: React.FC<IntroSplashScreenProps> = ({ onFinish }) => {
  const shouldReduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const finishedRef = useRef(false);
  const [useStaticFallback, setUseStaticFallback] = useState(Boolean(shouldReduceMotion));

  const handleComplete = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish();
  };

  useEffect(() => {
    if (shouldReduceMotion) {
      setUseStaticFallback(true);
      const timer = window.setTimeout(handleComplete, 1600);
      return () => window.clearTimeout(timer);
    }

    const safetyTimer = window.setTimeout(handleComplete, 4800);
    const videoEl = videoRef.current;

    if (videoEl) {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setUseStaticFallback(true);
          window.setTimeout(handleComplete, 2000);
        });
      }
    }

    return () => {
      window.clearTimeout(safetyTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldReduceMotion]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 intro-splash-bg flex items-center justify-center overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Pantalla de bienvenida de Ñande Pasantía"
    >
      {!useStaticFallback ? (
        <video
          ref={videoRef}
          src={INTRO_VIDEO_SRC}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleComplete}
          onError={() => {
            setUseStaticFallback(true);
            window.setTimeout(handleComplete, 1800);
          }}
          className="w-full h-full max-w-[480px] max-h-[100dvh] object-contain pointer-events-none"
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="px-8 flex items-center justify-center"
        >
          <NandeLogo
            size="xl"
            variant="light"
            className="drop-shadow-[0_12px_30px_rgba(0,0,0,0.2)]"
          />
        </motion.div>
      )}
    </motion.div>
  );
};
