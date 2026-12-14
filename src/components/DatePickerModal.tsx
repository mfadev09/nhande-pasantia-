import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { InternshipUser } from '../types/internship';
import {
  DAY_SHORT_NAMES,
  MONTH_NAMES,
  formatDateToDMY,
  isDateEligibleForLog,
  parseDMYToDate,
} from '../utils/dateUtils';

interface DatePickerModalProps {
  isOpen: boolean;
  initialDateStr?: string;
  mode: 'start-date' | 'log-date';
  user: InternshipUser | null;
  onConfirm: (dateStr: string) => void;
  onClose: () => void;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  isOpen,
  initialDateStr,
  mode,
  user,
  onConfirm,
  onClose,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const parsed = initialDateStr ? parseDMYToDate(initialDateStr) : null;
    const base = parsed || new Date();
    setViewDate(new Date(base.getFullYear(), base.getMonth(), 1));
    setSelectedDate(parsed);
  }, [isOpen, initialDateStr]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const loggedSet = new Set(user?.registros.map((r) => r.fecha) ?? []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Selector de fecha"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 410, damping: 32 }}
            className="w-full max-w-md bg-white/92 dark:bg-[#1c1c20]/92 backdrop-blur-2xl rounded-t-[34px] sm:rounded-[34px] p-6 shadow-[0_24px_60px_rgba(15,23,42,0.28)] border-t sm:border border-white/80 dark:border-white/14"
          >
            <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-2xl ios-btn-secondary accent-text cursor-pointer"
            aria-label="Mes anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="text-[17px] font-medium text-zinc-900 dark:text-zinc-50">
            {MONTH_NAMES[month]} {year}
          </h3>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-2xl ios-btn-secondary accent-text cursor-pointer"
            aria-label="Mes siguiente"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center mb-2">
          {DAY_SHORT_NAMES.map((day) => (
            <div key={day} className="text-xs font-medium accent-text py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 mb-6">
          {Array.from({ length: firstDayOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNumber = idx + 1;
            const current = new Date(year, month, dayNumber);
            current.setHours(0, 0, 0, 0);
            const dateStr = formatDateToDMY(current);
            const isAlreadyLogged = mode === 'log-date' && loggedSet.has(dateStr);

            let disabled = false;
            if (mode === 'log-date') {
              const check = isDateEligibleForLog(current, user);
              disabled = !check.eligible || isAlreadyLogged;
            }

            const isSelected =
              selectedDate !== null &&
              selectedDate.getFullYear() === year &&
              selectedDate.getMonth() === month &&
              selectedDate.getDate() === dayNumber;

            return (
              <button
                key={dateStr}
                type="button"
                disabled={disabled}
                onClick={() => setSelectedDate(current)}
                className={`min-h-[40px] w-full rounded-2xl text-sm font-medium flex items-center justify-center transition-all font-mono-num ${
                  isSelected
                    ? 'accent-grad-br text-white font-semibold ios-btn-depth'
                    : disabled
                      ? 'text-zinc-300 dark:text-zinc-700 cursor-not-allowed'
                      : 'text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer'
                }`}
              >
                {dayNumber}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] rounded-2xl ios-btn-secondary text-sm font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!selectedDate}
            onClick={() => {
              if (selectedDate) {
                onConfirm(formatDateToDMY(selectedDate));
              }
            }}
            className="flex-1 min-h-[46px] rounded-2xl accent-grad text-white text-sm font-medium ios-btn-depth disabled:opacity-45 cursor-pointer transition-opacity"
          >
            Confirmar
          </button>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
