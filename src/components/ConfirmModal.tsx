import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 410, damping: 32 }}
            className="w-full max-w-sm bg-white/92 dark:bg-[#1c1c20]/92 backdrop-blur-2xl rounded-t-[34px] sm:rounded-[34px] p-6 sm:p-7 shadow-[0_24px_60px_rgba(15,23,42,0.28)] border-t sm:border border-white/80 dark:border-white/14"
          >
            <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600 mx-auto mb-4 sm:hidden" />
            <h3
              id="confirm-modal-title"
              className={`text-[19px] font-medium ${
                destructive ? 'text-[#d4145a] dark:text-rose-400' : 'text-zinc-900 dark:text-zinc-50'
              }`}
            >
              {title}
            </h3>
            <p className="mt-2 text-[14px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {description}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 min-h-[46px] px-4 rounded-2xl ios-btn-secondary text-sm font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer whitespace-nowrap"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`flex-1 min-h-[46px] px-4 rounded-2xl text-sm font-medium text-white transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                  destructive
                    ? 'bg-rose-600 dark:bg-rose-500 shadow-[0_6px_18px_rgba(225,29,72,0.34)] hover:opacity-95'
                    : 'accent-grad ios-btn-depth hover:opacity-95'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
