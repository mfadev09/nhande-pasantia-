import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Clock,
  FileText,
  HeartPulse,
  PartyPopper,
  X,
} from 'lucide-react';
import type { DailyLog, InternshipUser, LogStatus } from '../types/internship';
import {
  ACTIVITY_TEMPLATES,
  EXCUSE_TEMPLATES,
  HOLIDAY_TEMPLATES,
  formatDateToDMY,
} from '../utils/dateUtils';
import { DatePickerModal } from './DatePickerModal';

interface LogModalProps {
  isOpen: boolean;
  user: InternshipUser;
  editingLog: DailyLog | null;
  presetDateStr?: string | null;
  onSave: (entry: DailyLog, isEdit: boolean) => void;
  onClose: () => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const LogModal: React.FC<LogModalProps> = ({
  isOpen,
  user,
  editingLog,
  presetDateStr,
  onSave,
  onClose,
  onNotify,
}) => {
  const [fecha, setFecha] = useState('');
  const [horas, setHoras] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [status, setStatus] = useState<LogStatus>('worked');
  const [pickerOpen, setPickerOpen] = useState(false);

  const isEditMode = editingLog !== null;
  const isWorked = status === 'worked';
  const isExcused = status === 'excused';
  const isHoliday = status === 'holiday';

  useEffect(() => {
    if (!isOpen) return;
    if (editingLog) {
      const nextStatus: LogStatus =
        editingLog.status === 'excused'
          ? 'excused'
          : editingLog.status === 'holiday'
            ? 'holiday'
            : 'worked';
      setStatus(nextStatus);
      setFecha(editingLog.fecha);
      setHoras(
        nextStatus !== 'worked'
          ? String(user.dailyMax || '')
          : String(editingLog.horas)
      );
      setDescripcion(editingLog.descripcion || '');
    } else {
      setStatus('worked');
      setFecha(presetDateStr || '');
      setHoras(String(user.dailyMax || ''));
      setDescripcion('');
    }
  }, [isOpen, editingLog, presetDateStr, user.dailyMax]);

  const quickHourOptions = Array.from(
    new Set([2, 4, 6, 8, user.dailyMax].filter((n) => n > 0 && n <= user.dailyMax))
  ).sort((a, b) => a - b);

  const handleAppendTemplate = (template: string) => {
    setDescripcion((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return template;
      if (trimmed.toLowerCase().includes(template.toLowerCase())) return prev;
      return `${trimmed}. ${template}`;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fecha) {
      onNotify('Falta seleccionar la fecha.', 'error');
      return;
    }

    if (!isEditMode && user.registros.some((r) => r.fecha === fecha)) {
      onNotify(`Ya existe un registro para la fecha ${fecha}.`, 'error');
      return;
    }

    if (isExcused || isHoliday) {
      onSave(
        {
          fecha,
          horas: 0,
          descripcion: descripcion.trim(),
          status,
        },
        isEditMode
      );
      return;
    }

    const parsedHoras = parseFloat(horas);
    if (!parsedHoras || Number.isNaN(parsedHoras) || parsedHoras <= 0) {
      onNotify('Ingresa una cantidad válida de horas trabajadas.', 'error');
      return;
    }
    if (parsedHoras > user.dailyMax) {
      onNotify(`Máximo ${user.dailyMax} horas por día.`, 'error');
      return;
    }

    onSave(
      {
        fecha,
        horas: parsedHoras,
        descripcion: descripcion.trim(),
        status: 'worked',
      },
      isEditMode
    );
  };

  const activeTemplates = isExcused
    ? EXCUSE_TEMPLATES
    : isHoliday
      ? HOLIDAY_TEMPLATES
      : ACTIVITY_TEMPLATES;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="w-full max-w-lg bg-white/92 dark:bg-[#1c1c20]/92 backdrop-blur-2xl rounded-t-[34px] sm:rounded-[34px] p-6 sm:p-7 shadow-[0_24px_60px_rgba(15,23,42,0.28)] border-t sm:border border-white/80 dark:border-white/14 max-h-[90vh] overflow-y-auto ios-scroll"
            >
              <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600 mx-auto mb-4 sm:hidden" />

          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h3
                id="log-modal-title"
                className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50"
              >
                {isEditMode ? 'Editar Registro' : 'Nuevo Registro'}
              </h3>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                {isExcused
                  ? 'Registra un día de reposo médico o complicación justificada.'
                  : isHoliday
                    ? 'Marca un feriado nacional, asueto o fecha festiva no laborable.'
                    : isEditMode
                      ? 'Modifica las horas o actividades de este día.'
                      : 'Completa el día trabajado y describe tus actividades.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-2xl ios-btn-secondary text-zinc-500 dark:text-zinc-300 cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Segmented Control: Jornada / Reposo / Fecha Festiva */}
            <div
              role="radiogroup"
              aria-label="Tipo de registro"
              className="p-1 rounded-2xl ios-well grid grid-cols-3 gap-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isWorked}
                onClick={() => setStatus('worked')}
                className={`relative min-h-[38px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isWorked
                    ? 'text-zinc-900 dark:text-zinc-50'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {isWorked && (
                  <motion.span
                    layoutId="log-modal-status-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white dark:bg-zinc-800 shadow-xs border border-black/[0.05] dark:border-white/10"
                  />
                )}
                <Clock className="relative z-10 w-3.5 h-3.5 accent-text shrink-0" />
                <span className="relative z-10 truncate">Jornada</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isExcused}
                onClick={() => setStatus('excused')}
                className={`relative min-h-[38px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isExcused
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {isExcused && (
                  <motion.span
                    layoutId="log-modal-status-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-amber-50 dark:bg-amber-500/20 shadow-xs border border-amber-300/70 dark:border-amber-400/35"
                  />
                )}
                <HeartPulse className="relative z-10 w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="relative z-10 truncate">Reposo</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isHoliday}
                onClick={() => setStatus('holiday')}
                className={`relative min-h-[38px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isHoliday
                    ? 'text-violet-700 dark:text-violet-300'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {isHoliday && (
                  <motion.span
                    layoutId="log-modal-status-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-violet-50 dark:bg-violet-500/20 shadow-xs border border-violet-300/70 dark:border-violet-400/35"
                  />
                )}
                <PartyPopper className="relative z-10 w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span className="relative z-10 truncate">Festivo</span>
              </button>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                Fecha
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isEditMode}
                  onClick={() => setPickerOpen(true)}
                  className={`flex-1 min-h-[46px] px-4 rounded-2xl text-left text-sm flex items-center justify-between ${
                    isEditMode
                      ? 'ios-well text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                      : 'ios-input text-zinc-900 dark:text-zinc-100 cursor-pointer'
                  }`}
                >
                  <span className={fecha ? 'font-mono-num' : 'text-zinc-400 dark:text-zinc-500'}>
                    {fecha || 'Seleccionar Fecha'}
                  </span>
                  <CalendarIcon
                    className={`w-4 h-4 ${
                      isExcused
                        ? 'text-amber-600 dark:text-amber-400'
                        : isHoliday
                          ? 'text-violet-600 dark:text-violet-400'
                          : 'accent-text'
                    }`}
                  />
                </button>
                {!isEditMode && (
                  <button
                    type="button"
                    onClick={() => setFecha(formatDateToDMY(new Date()))}
                    className="min-h-[46px] px-4 rounded-2xl ios-btn-secondary text-[13px] font-medium text-zinc-700 dark:text-zinc-200 cursor-pointer"
                  >
                    Hoy
                  </button>
                )}
              </div>
            </div>

            {isExcused ? (
              <div className="rounded-2xl p-3.5 bg-amber-50/90 dark:bg-amber-500/12 border border-amber-300/75 dark:border-amber-400/25 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-amber-400/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                  <HeartPulse className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-amber-900 dark:text-amber-200">
                    Día de reposo o complicación · <span className="font-mono-num">0h</span>
                  </p>
                  <p className="text-[12.5px] text-amber-800/85 dark:text-amber-200/80 mt-0.5 leading-snug">
                    Se registrará con 0h como inasistencia justificada sin afectar tu promedio diario ni tu racha.
                  </p>
                </div>
              </div>
            ) : isHoliday ? (
              <div className="rounded-2xl p-3.5 bg-violet-50/90 dark:bg-violet-500/12 border border-violet-300/75 dark:border-violet-400/25 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 dark:bg-violet-400/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                  <PartyPopper className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-violet-900 dark:text-violet-200">
                    Fecha festiva o feriado · <span className="font-mono-num">0h</span>
                  </p>
                  <p className="text-[12.5px] text-violet-800/85 dark:text-violet-200/80 mt-0.5 leading-snug">
                    Se registrará con 0h como día festivo no laborable sin afectar tu promedio diario ni tu racha.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="modal-hours-input"
                    className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400"
                  >
                    Horas trabajadas
                  </label>
                  <span className="text-[12.5px] accent-text font-medium font-mono-num">
                    Máx. {user.dailyMax}h
                  </span>
                </div>
                <div className="relative">
                  <Clock className="w-4 h-4 accent-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="modal-hours-input"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max={user.dailyMax}
                    value={horas}
                    onChange={(e) => setHoras(e.target.value)}
                    placeholder="Horas trabajadas"
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-sm font-mono-num"
                  />
                </div>
                {quickHourOptions.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {quickHourOptions.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setHoras(String(h))}
                        className={`min-h-[34px] px-3.5 rounded-xl text-[12.5px] font-medium font-mono-num transition-all cursor-pointer ${
                          Number(horas) === h
                            ? 'accent-grad-2 text-white ios-btn-depth'
                            : 'ios-btn-secondary text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        {h}h
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="modal-desc-input"
                  className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5"
                >
                  {isExcused ? (
                    <HeartPulse className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : isHoliday ? (
                    <PartyPopper className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 accent-strong" />
                  )}
                  <span>
                    {isExcused
                      ? 'Motivo de reposo o complicación'
                      : isHoliday
                        ? 'Nombre o motivo de la fecha festiva'
                        : 'Descripción de actividades del día'}
                  </span>
                </label>
                <span className="text-[12px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                  {descripcion.length}/400
                </span>
              </div>
              <textarea
                id="modal-desc-input"
                rows={3}
                maxLength={400}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder={
                  isExcused
                    ? 'Ej. Reposo médico con justificante o complicación de salud...'
                    : isHoliday
                      ? 'Ej. Feriado nacional, aniversario o asueto institucional...'
                      : 'Breve resumen del desarrollo de actividades de este día...'
                }
                className="w-full p-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm leading-relaxed resize-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {activeTemplates.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    onClick={() => handleAppendTemplate(tpl)}
                    className="min-h-[30px] px-3 py-1 rounded-xl ios-btn-secondary text-xs text-zinc-700 dark:text-zinc-200 cursor-pointer text-left"
                  >
                    + {tpl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[46px] rounded-2xl ios-btn-secondary text-zinc-700 dark:text-zinc-200 text-sm font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`flex-1 min-h-[46px] rounded-2xl text-white text-sm font-medium ios-btn-depth hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer ${
                  isExcused
                    ? 'bg-linear-to-r from-amber-500 to-orange-600'
                    : isHoliday
                      ? 'bg-linear-to-r from-violet-500 to-purple-600'
                      : 'accent-grad'
                }`}
              >
                {isExcused
                  ? isEditMode
                    ? 'Actualizar reposo'
                    : 'Guardar reposo'
                  : isHoliday
                    ? isEditMode
                      ? 'Actualizar festivo'
                      : 'Guardar festivo'
                    : isEditMode
                      ? 'Actualizar Registro'
                      : 'Guardar'}
              </button>
            </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <DatePickerModal
        isOpen={pickerOpen}
        initialDateStr={fecha}
        mode="log-date"
        user={user}
        onConfirm={(picked) => {
          setFecha(picked);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </>
  );
};
