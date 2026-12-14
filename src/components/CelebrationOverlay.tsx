import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, Sparkles, Trophy, X } from 'lucide-react';

export interface CelebrationData {
  id: number;
  title: string;
  subtitle: string;
  variant: 'goal' | 'achievement';
}

interface CelebrationOverlayProps {
  celebration: CelebrationData | null;
  onDismiss: () => void;
}

const SPARKS = [
  { x: -118, y: -32, size: 6, delay: 0, color: 'var(--accent-start)' },
  { x: -86, y: -56, size: 5, delay: 0.03, color: 'var(--accent-end)' },
  { x: -54, y: -44, size: 7, delay: 0.05, color: '#f59e0b' },
  { x: 58, y: -46, size: 6, delay: 0.02, color: 'var(--accent-start)' },
  { x: 92, y: -54, size: 5, delay: 0.04, color: '#10b981' },
  { x: 122, y: -28, size: 7, delay: 0.06, color: 'var(--accent-end)' },
  { x: -132, y: 12, size: 5, delay: 0.04, color: '#f59e0b' },
  { x: -96, y: 42, size: 6, delay: 0.07, color: 'var(--accent-mid)' },
  { x: -42, y: 48, size: 5, delay: 0.05, color: '#10b981' },
  { x: 46, y: 46, size: 6, delay: 0.03, color: 'var(--accent-end)' },
  { x: 98, y: 38, size: 5, delay: 0.06, color: '#f59e0b' },
  { x: 134, y: 10, size: 6, delay: 0.05, color: 'var(--accent-start)' },
  { x: -16, y: -58, size: 4, delay: 0.01, color: 'var(--accent-mid)' },
  { x: 18, y: -56, size: 4, delay: 0.03, color: 'var(--accent-end)' },
];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  celebration,
  onDismiss,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {celebration && (
        <div
          aria-live="polite"
          className="fixed top-16 sm:top-18 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,416px)] pointer-events-none"
        >
          {/* Subtle Geometric Spark Burst */}
          {!shouldReduceMotion && (
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              {SPARKS.map((spark, idx) => (
                <motion.span
                  key={`${celebration.id}-${idx}`}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    scale: [0.3, 1.15, 0.7],
                    opacity: [0, 0.95, 0],
                  }}
                  transition={{
                    duration: 0.95,
                    delay: spark.delay,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    width: spark.size,
                    height: spark.size,
                    backgroundColor: spark.color,
                  }}
                  className="absolute rounded-full"
                />
              ))}
            </div>
          )}

          {/* Sleek Translucent Celebration Card */}
          <motion.div
            key={celebration.id}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto relative rounded-[24px] bg-white/92 dark:bg-[#1e1e24]/92 backdrop-blur-2xl backdrop-saturate-[180%] border border-white/85 dark:border-white/14 shadow-[0_22px_54px_rgba(15,23,42,0.22),0_2px_10px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.72)] p-3.5 pr-4 flex items-center gap-3.5 overflow-hidden"
          >
            {/* Subtle top specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-white dark:via-white/35 to-transparent"
            />

            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 ios-btn-depth ${
                celebration.variant === 'goal'
                  ? 'bg-linear-to-br from-emerald-500 to-teal-600'
                  : 'accent-grad-br'
              }`}
            >
              {celebration.variant === 'goal' ? (
                <Trophy className="w-5 h-5" />
              ) : (
                <Award className="w-5 h-5" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium accent-text flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>
                  {celebration.variant === 'goal'
                    ? 'Meta alcanzada'
                    : 'Hito desbloqueado'}
                </span>
              </p>
              <p className="text-[14.5px] font-semibold text-zinc-900 dark:text-zinc-50 truncate mt-0.5">
                {celebration.title}
              </p>
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 truncate">
                {celebration.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar aviso"
              className="min-w-[32px] min-h-[32px] rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
