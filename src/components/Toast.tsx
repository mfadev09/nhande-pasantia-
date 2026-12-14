import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ToastState } from '../types/internship';

interface ToastProps {
  toast: ToastState | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  const Icon =
    toast?.type === 'success'
      ? CheckCircle2
      : toast?.type === 'error'
        ? AlertTriangle
        : Info;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#282828]/95 dark:bg-white/95 text-white dark:text-black shadow-xl backdrop-blur-md border border-white/10 dark:border-black/10">
            <Icon
              className={`w-5 h-5 shrink-0 ${
                toast.type === 'success'
                  ? 'text-emerald-400 dark:text-emerald-600'
                  : toast.type === 'error'
                    ? 'text-rose-400 dark:text-rose-600'
                    : 'text-sky-400 dark:text-sky-600'
              }`}
            />
            <p className="text-sm font-medium leading-snug">{toast.message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
