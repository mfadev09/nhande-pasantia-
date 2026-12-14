import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  HeartPulse,
  PartyPopper,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { DailyLog, InternshipUser, LogStatus } from '../types/internship';
import {
  ACTIVITY_TEMPLATES,
  DAY_NAMES,
  DAY_SHORT_NAMES,
  EXCUSE_TEMPLATES,
  HOLIDAY_TEMPLATES,
  MONTH_NAMES,
  formatDateToDMY,
  isDateEligibleForLog,
  isExcusedLog,
  isHolidayLog,
  parseDMYToDate,
} from '../utils/dateUtils';
import { AnimatedNumber } from './AnimatedNumber';

interface InteractiveCalendarScreenProps {
  user: InternshipUser;
  onSaveLog: (entry: DailyLog, isEdit: boolean) => void;
  onEditLog: (log: DailyLog) => void;
  onDeleteLog: (fecha: string) => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const InteractiveCalendarScreen: React.FC<InteractiveCalendarScreenProps> = ({
  user,
  onSaveLog,
  onEditLog,
  onDeleteLog,
  onNotify,
}) => {
  const [viewMonthDate, setViewMonthDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [selectedDateStr, setSelectedDateStr] = useState<string>(() =>
    formatDateToDMY(new Date())
  );

  const [quickStatus, setQuickStatus] = useState<LogStatus>('worked');
  const [quickHours, setQuickHours] = useState(String(user.dailyMax || ''));
  const [quickDesc, setQuickDesc] = useState('');

  useEffect(() => {
    setQuickStatus('worked');
    setQuickHours(String(user.dailyMax || ''));
    setQuickDesc('');
  }, [selectedDateStr, user.dailyMax]);

  const logsByDate = useMemo(() => {
    const map = new Map<string, DailyLog>();
    user.registros.forEach((r) => map.set(r.fecha, r));
    return map;
  }, [user.registros]);

  const year = viewMonthDate.getFullYear();
  const month = viewMonthDate.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const todayStr = formatDateToDMY(today);

  const monthStats = useMemo(() => {
    let daysWorked = 0;
    let excusedDays = 0;
    let holidayDays = 0;
    let totalHours = 0;
    user.registros.forEach((log) => {
      const parsed = parseDMYToDate(log.fecha);
      if (parsed && parsed.getFullYear() === year && parsed.getMonth() === month) {
        if (isExcusedLog(log)) {
          excusedDays++;
        } else if (isHolidayLog(log)) {
          holidayDays++;
        } else {
          daysWorked++;
          totalHours += log.horas;
        }
      }
    });
    const avgHours = daysWorked > 0 ? (totalHours / daysWorked).toFixed(1) : '0';
    return { daysWorked, excusedDays, holidayDays, totalHours, avgHours };
  }, [user.registros, year, month]);

  const selectedDateObj = parseDMYToDate(selectedDateStr) || today;
  const selectedLog = logsByDate.get(selectedDateStr) || null;
  const eligibility = isDateEligibleForLog(selectedDateObj, user);
  const isStartDate = selectedDateStr === user.fechaInicio;

  const handleJumpToToday = () => {
    const now = new Date();
    setViewMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDateStr(formatDateToDMY(now));
  };

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickStatus === 'excused' || quickStatus === 'holiday') {
      onSaveLog(
        {
          fecha: selectedDateStr,
          horas: 0,
          descripcion: quickDesc.trim(),
          status: quickStatus,
        },
        false
      );
      setQuickDesc('');
      return;
    }

    const parsedHoras = parseFloat(quickHours);
    if (!parsedHoras || Number.isNaN(parsedHoras) || parsedHoras <= 0) {
      onNotify('Ingresa una cantidad válida de horas.', 'error');
      return;
    }
    if (parsedHoras > user.dailyMax) {
      onNotify(`Máximo ${user.dailyMax} horas por día.`, 'error');
      return;
    }
    onSaveLog(
      {
        fecha: selectedDateStr,
        horas: parsedHoras,
        descripcion: quickDesc.trim(),
        status: 'worked',
      },
      false
    );
    setQuickDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
            Calendario Interactivo
          </h1>
          <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
            Toca cualquier día para consultar tus horas o registrar el desarrollo de actividades.
          </p>
        </div>
        <button
          type="button"
          onClick={handleJumpToToday}
          className="min-h-[40px] px-4 rounded-2xl ios-surface-interactive text-[13px] font-medium accent-text cursor-pointer self-start sm:self-auto"
        >
          Ir a hoy
        </button>
      </div>

      {/* Monthly KPI cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-[24px] ios-surface p-4">
          <div className="text-[24px] sm:text-[28px] font-medium accent-strong font-mono-num leading-none">
            <AnimatedNumber
              value={monthStats.totalHours}
              decimals={Number.isInteger(monthStats.totalHours) ? 0 : 1}
            />
            h
          </div>
          <div className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 mt-1.5">
            Horas del mes
          </div>
        </div>
        <div className="rounded-[24px] ios-surface p-4">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-none">
            <span className="text-[24px] sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num">
              <AnimatedNumber value={monthStats.daysWorked} />
            </span>
            {monthStats.excusedDays > 0 && (
              <span className="text-[11.5px] font-medium text-amber-600 dark:text-amber-400 font-mono-num">
                +{monthStats.excusedDays} rep.
              </span>
            )}
            {monthStats.holidayDays > 0 && (
              <span className="text-[11.5px] font-medium text-violet-600 dark:text-violet-400 font-mono-num">
                +{monthStats.holidayDays} fest.
              </span>
            )}
          </div>
          <div className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 mt-1.5">
            Días trabajados
          </div>
        </div>
        <div className="rounded-[24px] ios-surface p-4">
          <div className="text-[24px] sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none">
            <AnimatedNumber
              value={Number(monthStats.avgHours) || 0}
              decimals={Number(monthStats.avgHours) > 0 ? 1 : 0}
            />
            h
          </div>
          <div className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 mt-1.5">
            Promedio diario
          </div>
        </div>
      </div>

      {/* Calendar + Day Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-[30px] ios-surface p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <button
              type="button"
              onClick={() => setViewMonthDate(new Date(year, month - 1, 1))}
              className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Mes anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-[16px] sm:text-[17px] font-medium text-zinc-900 dark:text-zinc-50">
              {MONTH_NAMES[month]} {year}
            </h2>
            <button
              type="button"
              onClick={() => setViewMonthDate(new Date(year, month + 1, 1))}
              className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Mes siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
            {DAY_SHORT_NAMES.map((day) => (
              <div key={day} className="text-xs font-semibold accent-text py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateObj = new Date(year, month, dayNum);
              dateObj.setHours(0, 0, 0, 0);
              const dStr = formatDateToDMY(dateObj);
              const log = logsByDate.get(dStr);
              const excused = log ? isExcusedLog(log) : false;
              const holiday = log ? isHolidayLog(log) : false;
              const isSelected = dStr === selectedDateStr;
              const isToday = dStr === todayStr;
              const isWorkday = user.diasLaborales.includes(dateObj.getDay());
              const hasDesc = Boolean(log?.descripcion && log.descripcion.trim().length > 0);

              return (
                <button
                  key={dStr}
                  type="button"
                  onClick={() => setSelectedDateStr(dStr)}
                  className={`min-h-[52px] sm:min-h-[58px] p-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer border ${
                    log
                      ? excused
                        ? isSelected
                          ? 'bg-linear-to-br from-amber-500 to-orange-600 text-white border-zinc-900 dark:border-white ios-btn-depth'
                          : 'bg-amber-500 text-white border-transparent shadow-[0_4px_10px_rgba(245,158,11,0.28)] hover:bg-amber-600'
                        : holiday
                          ? isSelected
                            ? 'bg-linear-to-br from-violet-500 to-purple-600 text-white border-zinc-900 dark:border-white ios-btn-depth'
                            : 'bg-violet-500 text-white border-transparent shadow-[0_4px_10px_rgba(139,92,246,0.28)] hover:bg-violet-600'
                          : isSelected
                            ? 'accent-hero text-white border-zinc-900 dark:border-white ios-btn-depth'
                            : 'accent-bg-solid text-white border-transparent ios-btn-depth hover:opacity-90'
                      : isSelected
                        ? 'accent-soft-selected border shadow-xs'
                        : isToday
                          ? 'bg-white/80 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-50 accent-border-text'
                          : isWorkday
                            ? 'bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-800 dark:text-zinc-200 border-zinc-200/60 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                            : 'bg-transparent text-zinc-400 dark:text-zinc-600 border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold font-mono-num leading-none">
                    {dayNum}
                  </span>
                  {log ? (
                    excused ? (
                      <span className="text-[9.5px] font-medium leading-none flex items-center gap-0.5">
                        <HeartPulse className="w-2.5 h-2.5 inline shrink-0" aria-hidden="true" />
                        <span>Reposo</span>
                      </span>
                    ) : holiday ? (
                      <span className="text-[9.5px] font-medium leading-none flex items-center gap-0.5">
                        <PartyPopper className="w-2.5 h-2.5 inline shrink-0" aria-hidden="true" />
                        <span>Festivo</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium font-mono-num leading-none flex items-center gap-0.5">
                        {log.horas}h
                        {hasDesc && <FileText className="w-2.5 h-2.5 inline" aria-hidden="true" />}
                      </span>
                    )
                  ) : isToday ? (
                    <span className="text-[9px] font-semibold accent-text leading-none">
                      Hoy
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm accent-bg-solid inline-block" />
              Día registrado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />
              Reposo / Complicación
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-violet-500 inline-block" />
              Fecha festiva
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm border-2 accent-border-text inline-block" />
              Hoy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-3 h-3 accent-text" />
              Con descripción
            </span>
          </div>
        </div>

        {/* Selected Day Inspector */}
        <div className="lg:col-span-5 rounded-[30px] ios-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200/60 dark:border-white/10">
            <div>
              <p className="text-[12.5px] font-medium accent-text font-mono-num">
                {selectedDateStr}
                {isStartDate ? ' · Inicio de pasantía' : ''}
              </p>
              <h3 className="text-[17px] font-medium text-zinc-900 dark:text-zinc-50 mt-0.5 capitalize">
                {DAY_NAMES[selectedDateObj.getDay()]}, {selectedDateObj.getDate()} de{' '}
                {MONTH_NAMES[selectedDateObj.getMonth()].toLowerCase()}
              </h3>
            </div>
            <div className="w-10 h-10 rounded-2xl ios-well flex items-center justify-center accent-text shrink-0">
              <CalendarIcon className="w-5 h-5" />
            </div>
          </div>

          {selectedLog ? (
            <div className="mt-5 space-y-4">
              {isExcusedLog(selectedLog) ? (
                <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-500/12 border border-amber-300/75 dark:border-amber-400/25 px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
                    <HeartPulse className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Inasistencia justificada
                  </span>
                  <span className="text-base font-semibold text-amber-700 dark:text-amber-300 font-mono-num">
                    Reposo · 0h
                  </span>
                </div>
              ) : isHolidayLog(selectedLog) ? (
                <div className="rounded-2xl bg-violet-50/90 dark:bg-violet-500/12 border border-violet-300/75 dark:border-violet-400/25 px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-violet-900 dark:text-violet-200 flex items-center gap-2">
                    <PartyPopper className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    Fecha festiva
                  </span>
                  <span className="text-base font-semibold text-violet-700 dark:text-violet-300 font-mono-num">
                    Festivo · 0h
                  </span>
                </div>
              ) : (
                <div className="rounded-2xl ios-well px-4 py-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
                    <Clock className="w-4 h-4 accent-text" />
                    Horas trabajadas
                  </span>
                  <span className="text-xl font-semibold accent-strong font-mono-num">
                    {selectedLog.horas} h
                  </span>
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  {isExcusedLog(selectedLog) ? (
                    <HeartPulse className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : isHolidayLog(selectedLog) ? (
                    <PartyPopper className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 accent-text" />
                  )}
                  <span>
                    {isExcusedLog(selectedLog)
                      ? 'Motivo registrado'
                      : isHolidayLog(selectedLog)
                        ? 'Festividad registrada'
                        : 'Actividades del día'}
                  </span>
                </h4>
                <div className="rounded-2xl ios-well p-4 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed min-h-[88px]">
                  {selectedLog.descripcion && selectedLog.descripcion.trim().length > 0 ? (
                    selectedLog.descripcion
                  ) : (
                    <span className="text-zinc-400 dark:text-zinc-500 italic">
                      {isExcusedLog(selectedLog)
                        ? 'Inasistencia justificada (Reposo / Complicación).'
                        : isHolidayLog(selectedLog)
                          ? 'Fecha festiva / Feriado (no laborable).'
                          : 'Sin descripción registrada para este día.'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEditLog(selectedLog)}
                  className="flex-1 min-h-[44px] rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteLog(selectedLog.fecha)}
                  className="min-h-[44px] px-4 rounded-2xl ios-btn-secondary text-rose-600 dark:text-rose-400 text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>
          ) : eligibility.eligible ? (
            <form onSubmit={handleQuickSave} className="mt-5 space-y-4">
              <div
                role="radiogroup"
                aria-label="Tipo de registro rápido"
                className="p-1 rounded-2xl ios-well grid grid-cols-3 gap-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={quickStatus === 'worked'}
                  onClick={() => setQuickStatus('worked')}
                  className={`min-h-[34px] px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    quickStatus === 'worked'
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
                  aria-checked={quickStatus === 'excused'}
                  onClick={() => setQuickStatus('excused')}
                  className={`min-h-[34px] px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    quickStatus === 'excused'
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
                  aria-checked={quickStatus === 'holiday'}
                  onClick={() => setQuickStatus('holiday')}
                  className={`min-h-[34px] px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    quickStatus === 'holiday'
                      ? 'bg-violet-50 dark:bg-violet-500/20 text-violet-800 dark:text-violet-200 border border-violet-300/70 dark:border-violet-400/35 shadow-xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                  }`}
                >
                  <PartyPopper className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                  <span className="truncate">Festivo</span>
                </button>
              </div>

              {quickStatus === 'excused' ? (
                <div className="rounded-2xl p-3 bg-amber-50/90 dark:bg-amber-500/12 border border-amber-300/75 dark:border-amber-400/25 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  Se registrará con <span className="font-mono-num font-semibold">0h</span> como reposo o complicación sin afectar tu promedio.
                </div>
              ) : quickStatus === 'holiday' ? (
                <div className="rounded-2xl p-3 bg-violet-50/90 dark:bg-violet-500/12 border border-violet-300/75 dark:border-violet-400/25 text-xs text-violet-900 dark:text-violet-200 leading-relaxed">
                  Se registrará con <span className="font-mono-num font-semibold">0h</span> como fecha festiva no laborable sin afectar tu promedio.
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="cal-quick-hours"
                    className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                  >
                    Horas trabajadas (máx. {user.dailyMax}h)
                  </label>
                  <input
                    id="cal-quick-hours"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max={user.dailyMax}
                    value={quickHours}
                    onChange={(e) => setQuickHours(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-mono-num"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="cal-quick-desc"
                  className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                >
                  {quickStatus === 'excused'
                    ? 'Motivo de reposo o complicación'
                    : quickStatus === 'holiday'
                      ? 'Nombre o motivo de la fecha festiva'
                      : 'Descripción breve de actividades'}
                </label>
                <textarea
                  id="cal-quick-desc"
                  rows={3}
                  maxLength={400}
                  value={quickDesc}
                  onChange={(e) => setQuickDesc(e.target.value)}
                  placeholder={
                    quickStatus === 'excused'
                      ? 'Ej. Reposo médico con justificante...'
                      : quickStatus === 'holiday'
                        ? 'Ej. Feriado nacional o asueto...'
                        : 'Resume lo realizado en esta jornada...'
                  }
                  className="w-full p-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-sm resize-none"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(quickStatus === 'excused'
                    ? EXCUSE_TEMPLATES.slice(0, 3)
                    : quickStatus === 'holiday'
                      ? HOLIDAY_TEMPLATES.slice(0, 3)
                      : ACTIVITY_TEMPLATES.slice(0, 3)
                  ).map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() =>
                        setQuickDesc((prev) =>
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
                  quickStatus === 'excused'
                    ? 'bg-linear-to-r from-amber-500 to-orange-600'
                    : quickStatus === 'holiday'
                      ? 'bg-linear-to-r from-violet-500 to-purple-600'
                      : 'accent-grad'
                }`}
              >
                {quickStatus === 'excused' ? (
                  <>
                    <HeartPulse className="w-4 h-4" />
                    <span>Guardar reposo</span>
                  </>
                ) : quickStatus === 'holiday' ? (
                  <>
                    <PartyPopper className="w-4 h-4" />
                    <span>Guardar festivo</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Guardar jornada</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 p-4">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Fecha no disponible para registro
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {eligibility.reason}. Selecciona un día laboral entre tu inicio ({user.fechaInicio})
                y hoy.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
