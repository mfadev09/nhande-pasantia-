import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Clock,
  FileText,
  HeartPulse,
  PartyPopper,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { DailyLog, InternshipUser, LogStatus } from '../types/internship';
import {
  ACTIVITY_TEMPLATES,
  EXCUSE_TEMPLATES,
  HOLIDAY_TEMPLATES,
  formatDateToDMY,
  formatShortReadableDate,
  isExcusedLog,
  isHolidayLog,
  sortLogsDescending,
} from '../utils/dateUtils';
import { DatePickerModal } from './DatePickerModal';

interface ActivitiesScreenProps {
  user: InternshipUser;
  onSaveLog: (entry: DailyLog, isEdit: boolean) => void;
  onEditLog: (log: DailyLog) => void;
  onDeleteLog: (fecha: string) => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const ActivitiesScreen: React.FC<ActivitiesScreenProps> = ({
  user,
  onSaveLog,
  onEditLog,
  onDeleteLog,
  onNotify,
}) => {
  const [composerStatus, setComposerStatus] = useState<LogStatus>('worked');
  const [fecha, setFecha] = useState(() => formatDateToDMY(new Date()));
  const [horas, setHoras] = useState(() => String(user.dailyMax || ''));
  const [descripcion, setDescripcion] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<
    'all' | 'with-desc' | 'excused' | 'holiday' | 'no-desc'
  >('all');

  const isWorked = composerStatus === 'worked';
  const isExcused = composerStatus === 'excused';
  const isHoliday = composerStatus === 'holiday';

  const sortedLogs = useMemo(
    () => sortLogsDescending(user.registros),
    [user.registros]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedLogs.filter((log) => {
      const hasDesc = Boolean(log.descripcion && log.descripcion.trim().length > 0);
      const excused = isExcusedLog(log);
      const holiday = isHolidayLog(log);
      if (filterMode === 'with-desc' && !hasDesc) return false;
      if (filterMode === 'no-desc' && hasDesc) return false;
      if (filterMode === 'excused' && !excused) return false;
      if (filterMode === 'holiday' && !holiday) return false;
      if (!q) return true;
      return (
        log.fecha.toLowerCase().includes(q) ||
        (log.descripcion && log.descripcion.toLowerCase().includes(q)) ||
        (excused && 'reposo complicación justificada'.includes(q)) ||
        (holiday && 'festivo feriado asueto festividad'.includes(q))
      );
    });
  }, [sortedLogs, searchQuery, filterMode]);

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fecha) {
      onNotify('Selecciona una fecha.', 'error');
      return;
    }
    if (user.registros.some((r) => r.fecha === fecha)) {
      onNotify(`Ya existe un registro para el ${fecha}. Edítalo desde la lista.`, 'error');
      return;
    }

    if (isExcused || isHoliday) {
      onSaveLog(
        {
          fecha,
          horas: 0,
          descripcion: descripcion.trim(),
          status: composerStatus,
        },
        false
      );
      setDescripcion('');
      return;
    }

    const parsedHoras = parseFloat(horas);
    if (!parsedHoras || Number.isNaN(parsedHoras) || parsedHoras <= 0) {
      onNotify('Ingresa una cantidad válida de horas.', 'error');
      return;
    }
    if (parsedHoras > user.dailyMax) {
      onNotify(`Máximo ${user.dailyMax} horas por día.`, 'error');
      return;
    }
    if (!descripcion.trim()) {
      onNotify('Agrega una breve descripción de tus actividades del día.', 'error');
      return;
    }

    onSaveLog(
      {
        fecha,
        horas: parsedHoras,
        descripcion: descripcion.trim(),
        status: 'worked',
      },
      false
    );
    setDescripcion('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
          Bitácora de Actividades
        </h1>
        <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
          Registra el desarrollo diario de tus tareas y consulta el historial completo de
          jornadas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Composer Card */}
        <form
          onSubmit={handleQuickCreate}
          className="lg:col-span-5 rounded-[30px] ios-surface p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-zinc-200/60 dark:border-white/10">
            <div
              className={`w-10 h-10 rounded-2xl text-white ios-btn-depth flex items-center justify-center shrink-0 transition-colors ${
                isExcused
                  ? 'bg-linear-to-br from-amber-500 to-orange-600'
                  : isHoliday
                    ? 'bg-linear-to-br from-violet-500 to-purple-600'
                    : 'accent-grad-br'
              }`}
            >
              {isExcused ? (
                <HeartPulse className="w-5 h-5" />
              ) : isHoliday ? (
                <PartyPopper className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-[16px] font-medium text-zinc-900 dark:text-zinc-50">
                {isExcused
                  ? 'Registrar reposo o complicación'
                  : isHoliday
                    ? 'Registrar fecha festiva'
                    : 'Nueva actividad diaria'}
              </h2>
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
                Se incluirá automáticamente en el PDF
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Tipo de registro"
            className="p-1 rounded-2xl ios-well grid grid-cols-3 gap-1"
          >
            <button
              type="button"
              role="radio"
              aria-checked={isWorked}
              onClick={() => setComposerStatus('worked')}
              className={`min-h-[36px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isWorked
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5 accent-text shrink-0" />
              <span className="truncate">Jornada</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={isExcused}
              onClick={() => setComposerStatus('excused')}
              className={`min-h-[36px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isExcused
                  ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-300/70 dark:border-amber-400/35 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <HeartPulse className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="truncate">Reposo</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={isHoliday}
              onClick={() => setComposerStatus('holiday')}
              className={`min-h-[36px] px-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isHoliday
                  ? 'bg-violet-50 dark:bg-violet-500/20 text-violet-800 dark:text-violet-200 border border-violet-300/70 dark:border-violet-400/35 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              }`}
            >
              <PartyPopper className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
              <span className="truncate">Festivo</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Fecha
              </label>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-left text-sm flex items-center justify-between text-zinc-900 dark:text-zinc-100 cursor-pointer"
              >
                <span className="font-mono-num">{fecha}</span>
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
            </div>

            {isExcused ? (
              <div>
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Horas computadas
                </span>
                <div className="w-full min-h-[44px] px-3.5 rounded-2xl bg-amber-50/90 dark:bg-amber-500/12 border border-amber-300/75 dark:border-amber-400/25 text-amber-800 dark:text-amber-200 text-sm font-medium flex items-center gap-2 font-mono-num">
                  <HeartPulse className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>0h · Reposo</span>
                </div>
              </div>
            ) : isHoliday ? (
              <div>
                <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Horas computadas
                </span>
                <div className="w-full min-h-[44px] px-3.5 rounded-2xl bg-violet-50/90 dark:bg-violet-500/12 border border-violet-300/75 dark:border-violet-400/25 text-violet-800 dark:text-violet-200 text-sm font-medium flex items-center gap-2 font-mono-num">
                  <PartyPopper className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                  <span>0h · Festivo</span>
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor="act-hours"
                  className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                >
                  Horas (máx. {user.dailyMax}h)
                </label>
                <input
                  id="act-hours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max={user.dailyMax}
                  value={horas}
                  onChange={(e) => setHoras(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-mono-num"
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="act-desc"
                className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >
                {isExcused
                  ? 'Motivo de reposo o complicación'
                  : isHoliday
                    ? 'Nombre o motivo de la fecha festiva'
                    : 'Descripción breve del desarrollo del día'}
              </label>
              <span className="text-xs text-zinc-400 font-mono-num">
                {descripcion.length}/400
              </span>
            </div>
            <textarea
              id="act-desc"
              rows={4}
              maxLength={400}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder={
                isExcused
                  ? 'Describe el reposo médico o complicación (opcional)...'
                  : isHoliday
                    ? 'Ej. Feriado nacional, aniversario o asueto institucional (opcional)...'
                    : 'Describe brevemente las tareas realizadas durante la jornada...'
              }
              className="w-full p-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm leading-relaxed resize-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(isExcused
                ? EXCUSE_TEMPLATES
                : isHoliday
                  ? HOLIDAY_TEMPLATES
                  : ACTIVITY_TEMPLATES
              ).map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() =>
                    setDescripcion((prev) =>
                      prev.trim() ? `${prev.trim()}. ${tpl}` : tpl
                    )
                  }
                  className="min-h-[30px] px-2.5 py-1 rounded-xl ios-btn-secondary text-xs text-zinc-700 dark:text-zinc-200 cursor-pointer text-left"
                >
                  + {tpl}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className={`w-full min-h-[46px] rounded-2xl text-white text-sm font-medium flex items-center justify-center gap-2 ios-btn-depth hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer ${
              isExcused
                ? 'bg-linear-to-r from-amber-500 to-orange-600'
                : isHoliday
                  ? 'bg-linear-to-r from-violet-500 to-purple-600'
                  : 'accent-grad'
            }`}
          >
            {isExcused ? (
              <>
                <HeartPulse className="w-4 h-4" />
                <span>Guardar reposo</span>
              </>
            ) : isHoliday ? (
              <>
                <PartyPopper className="w-4 h-4" />
                <span>Guardar festivo</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Guardar actividad del día</span>
              </>
            )}
          </button>
        </form>

        {/* Full History Card */}
        <div className="lg:col-span-7 rounded-[30px] ios-surface overflow-hidden">
          <div className="p-5 border-b border-zinc-200/60 dark:border-white/10 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-[16px] font-medium text-zinc-900 dark:text-zinc-50">
                Historial ({filteredLogs.length})
              </h2>

              <div className="inline-flex items-center gap-1 p-1 bg-zinc-100/80 dark:bg-zinc-900/80 rounded-xl self-start max-w-full overflow-x-auto ios-scroll">
                {(
                  [
                    { id: 'all', label: 'Todas' },
                    { id: 'with-desc', label: 'Con resumen' },
                    { id: 'excused', label: 'Reposo' },
                    { id: 'holiday', label: 'Festivos' },
                    { id: 'no-desc', label: 'Sin resumen' },
                  ] as const
                ).map((option) => {
                  const active = filterMode === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setFilterMode(option.id)}
                      className={`relative min-h-[32px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-zinc-900 dark:text-zinc-50'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="activities-filter-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 440,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-800 shadow-xs"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por fecha o actividad..."
                className="w-full min-h-[42px] pl-10 pr-4 rounded-2xl ios-input text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
              />
            </div>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No se encontraron registros con ese filtro.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 max-h-[540px] overflow-y-auto ios-scroll">
              {filteredLogs.map((log) => {
                const excused = isExcusedLog(log);
                const holiday = isHolidayLog(log);
                return (
                <li
                  key={log.fecha}
                  className={`p-5 transition-colors flex items-start justify-between gap-4 ${
                    excused
                      ? 'bg-amber-50/35 dark:bg-amber-500/[0.04] hover:bg-amber-50/70 dark:hover:bg-amber-500/[0.08]'
                      : holiday
                        ? 'bg-violet-50/35 dark:bg-violet-500/[0.04] hover:bg-violet-50/70 dark:hover:bg-violet-500/[0.08]'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[14.5px]">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100 capitalize">
                        {formatShortReadableDate(log.fecha)}
                      </span>
                      <span aria-hidden="true" className="text-zinc-400">
                        ·
                      </span>
                      <span className="text-[12.5px] text-zinc-500 dark:text-zinc-400 font-mono-num">
                        {log.fecha}
                      </span>
                      <span aria-hidden="true" className="text-zinc-400">
                        ·
                      </span>
                      {excused ? (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400 font-mono-num">
                          <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reposo · 0h</span>
                        </span>
                      ) : holiday ? (
                        <span className="inline-flex items-center gap-1 font-medium text-violet-600 dark:text-violet-400 font-mono-num">
                          <PartyPopper className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Festivo · 0h</span>
                        </span>
                      ) : (
                        <span className="font-medium accent-strong font-mono-num">
                          {log.horas}h
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13.5px] text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                      {log.descripcion && log.descripcion.trim().length > 0 ? (
                        log.descripcion
                      ) : (
                        <span className="text-zinc-400 dark:text-zinc-500 italic">
                          {excused
                            ? 'Inasistencia justificada (Reposo / Complicación).'
                            : holiday
                              ? 'Fecha festiva / Feriado (no laborable).'
                              : 'Sin descripción registrada — pulsa editar para agregar detalles.'}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditLog(log)}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label={`Editar ${log.fecha}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.fecha)}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label={`Eliminar ${log.fecha}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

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
    </div>
  );
};
