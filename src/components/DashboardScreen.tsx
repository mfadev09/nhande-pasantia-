import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Calendar as CalendarIcon,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  PartyPopper,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  AppScreen,
  DailyLog,
  InternshipUser,
  LogStatus,
} from '../types/internship';
import { computeAchievements } from '../utils/achievements';
import {
  MOTIVATIONAL_QUOTES,
  calculateProjection,
  formatDateToDMY,
  formatLongDate,
  formatShortReadableDate,
  isExcusedLog,
  isHolidayLog,
  isNonWorkingLog,
  sortLogsDescending,
} from '../utils/dateUtils';
import { AnimatedNumber } from './AnimatedNumber';

interface DashboardScreenProps {
  user: InternshipUser;
  onOpenNewLog: () => void;
  onEditLog: (log: DailyLog) => void;
  onDeleteLog: (fecha: string) => void;
  onNavigate: (screen: AppScreen) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user,
  onOpenNewLog,
  onEditLog,
  onDeleteLog,
  onNavigate,
}) => {
  const projection = useMemo(() => calculateProjection(user), [user]);
  const recentLogs = useMemo(
    () => sortLogsDescending(user.registros).slice(0, 3),
    [user.registros]
  );

  const quote = useMemo(() => {
    const daySeed = new Date().getDate() % MOTIVATIONAL_QUOTES.length;
    return MOTIVATIONAL_QUOTES[daySeed];
  }, []);

  const todayText = useMemo(() => formatLongDate(new Date()), []);

  const achievementsSummary = useMemo(() => computeAchievements(user), [user]);
  const unlockedAchievements = achievementsSummary.items.map((item) => item.unlocked);
  const unlockedCount = achievementsSummary.unlockedCount;

  const workedLogs = useMemo(
    () => user.registros.filter((r) => !isNonWorkingLog(r)),
    [user.registros]
  );
  const excusedCount = useMemo(
    () => user.registros.filter((r) => isExcusedLog(r)).length,
    [user.registros]
  );
  const holidayCount = useMemo(
    () => user.registros.filter((r) => isHolidayLog(r)).length,
    [user.registros]
  );

  const avgHoursNum = useMemo(() => {
    if (workedLogs.length === 0) return 0;
    return projection.completedHours / workedLogs.length;
  }, [projection.completedHours, workedLogs.length]);

  const paceRatioPercent =
    user.dailyMax > 0
      ? Math.min(100, Math.round((avgHoursNum / user.dailyMax) * 100))
      : 0;

  // Current week Mon–Sun status for live weekly indicator
  const currentWeekDays = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const jsDay = now.getDay();
    const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    const logByDate = new Map(user.registros.map((r) => [r.fecha, r]));
    const labels = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

    return labels.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const dStr = formatDateToDMY(d);
      const isToday = d.getTime() === now.getTime();
      const log = logByDate.get(dStr);
      const status: LogStatus | null = log
        ? isExcusedLog(log)
          ? 'excused'
          : isHolidayLog(log)
            ? 'holiday'
            : 'worked'
        : null;
      const isWorkday = user.diasLaborales.includes(d.getDay());
      return { label, dStr, isToday, status, isWorkday };
    });
  }, [user.registros, user.diasLaborales]);

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (projection.progressPercent / 100) * ringCircumference;

  const quickShortcuts: {
    id: AppScreen;
    label: string;
    detail: string;
    icon: typeof CalendarIcon;
  }[] = [
    {
      id: 'calendar',
      label: 'Calendario',
      detail: 'Vista mensual',
      icon: CalendarIcon,
    },
    {
      id: 'activities',
      label: 'Actividades',
      detail: 'Bitácora diaria',
      icon: FileText,
    },
    {
      id: 'achievements',
      label: 'Logros',
      detail: `${unlockedCount} de 6 hitos`,
      icon: Award,
    },
    {
      id: 'reports',
      label: 'Informes',
      detail: 'PDF y respaldo',
      icon: FileSpreadsheet,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Apple Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium accent-text capitalize">
            {todayText}
          </p>
          <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 mt-0.5 leading-tight">
            Hola, {user.nombre}
          </h1>
          <p className="mt-1 text-[14px] text-zinc-500 dark:text-zinc-400">
            “{quote}”
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onOpenNewLog}
          className="min-h-[44px] px-5 rounded-2xl accent-grad text-white text-[14px] font-medium flex items-center justify-center gap-2 ios-btn-depth hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Registrar jornada</span>
        </motion.button>
      </div>

      {/* Asymmetric Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hero Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="col-span-2 lg:col-span-6 lg:row-span-2 rounded-[32px] accent-hero p-6 sm:p-7 text-white ios-hero-depth flex flex-col justify-between relative overflow-hidden"
        >
          <div
            className="absolute -top-24 -right-14 w-56 h-56 rounded-full bg-white/12 blur-xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 -left-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white/80">
                Horas acumuladas
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <AnimatedNumber
                  value={projection.completedHours}
                  decimals={Number.isInteger(projection.completedHours) ? 0 : 1}
                  className="text-4xl sm:text-[42px] font-medium font-mono-num leading-none"
                />
                <span className="text-lg sm:text-[20px] font-normal text-white/75 font-mono-num">
                  de {user.totalHours} h
                </span>
              </div>
              <p className="mt-2.5 text-[13px] text-white/85">
                {projection.isCompleted
                  ? 'Has completado la totalidad de tu pasantía'
                  : `Faltan ${projection.remainingHours} horas para completar la meta`}
              </p>
            </div>

            {/* Dual-Track SVG Ring */}
            <div className="relative w-22 h-22 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.2)]"
                viewBox="0 0 92 92"
                aria-hidden="true"
              >
                <circle
                  cx="46"
                  cy="46"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="5.5"
                />
                <motion.circle
                  cx="46"
                  cy="46"
                  r={ringRadius}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
              <span className="absolute text-[15px] sm:text-[16px] font-medium font-mono-num">
                <AnimatedNumber value={projection.progressPercent} />%
              </span>
            </div>
          </div>

          {/* Milestone-Notched Progress Bar */}
          <div className="relative z-10 mt-7 pt-4 border-t border-white/18 space-y-2.5">
            <div className="relative w-full h-2 rounded-full bg-black/22 p-[1px] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.6)]"
                initial={{ width: 0 }}
                animate={{ width: `${projection.progressPercent}%` }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="absolute top-0 bottom-0 left-1/4 w-px bg-white/30" aria-hidden="true" />
              <span className="absolute top-0 bottom-0 left-1/2 w-px bg-white/30" aria-hidden="true" />
              <span className="absolute top-0 bottom-0 left-3/4 w-px bg-white/30" aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between text-[12.5px] text-white/80 font-mono-num">
              <span>Inicio · {user.fechaInicio}</span>
              <span>{projection.progressPercent}% completado</span>
            </div>
          </div>
        </motion.div>

        {/* Tile 1: Ritmo y Tope Diario */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.04 }}
          className="col-span-1 lg:col-span-3 rounded-[26px] ios-surface p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Ritmo diario
            </span>
            <span className="text-[12.5px] font-medium accent-start-text font-mono-num">
              Tope {user.dailyMax}h
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <AnimatedNumber
                value={avgHoursNum}
                decimals={avgHoursNum > 0 ? 1 : 0}
                className="text-[26px] sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none"
              />
              <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                h/día
              </span>
            </div>
            <div className="mt-2.5 w-full h-1.5 rounded-full bg-zinc-200/70 dark:bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full accent-grad-2"
                initial={{ width: 0 }}
                animate={{ width: `${paceRatioPercent}%` }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </motion.div>

        {/* Tile 2: Proyección de Cierre */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.08 }}
          className="col-span-1 lg:col-span-3 rounded-[26px] ios-surface p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
            Días restantes
          </span>
          <div>
            <p className="text-[26px] sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none">
              {projection.isCompleted ? (
                '0'
              ) : projection.estimatedDaysRemaining !== null ? (
                <AnimatedNumber value={projection.estimatedDaysRemaining} />
              ) : (
                '—'
              )}
            </p>
            <p className="mt-2 text-[12.5px] accent-text truncate font-mono-num">
              {projection.isCompleted
                ? 'Meta completada'
                : `Est. ${projection.projectedFinishText}`}
            </p>
          </div>
        </motion.div>

        {/* Tile 3: Actividad Semanal + Total Jornadas */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.12 }}
          className="col-span-1 lg:col-span-3 rounded-[26px] ios-surface p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Esta semana
            </span>
            <span className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 font-mono-num truncate">
              {excusedCount > 0 || holidayCount > 0
                ? `${workedLogs.length}${excusedCount > 0 ? ` + ${excusedCount} rep.` : ''}${holidayCount > 0 ? ` + ${holidayCount} fest.` : ''}`
                : `${user.registros.length} total`}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1 pt-1">
            {currentWeekDays.map((day) => (
              <div key={day.dStr} className="flex flex-col items-center gap-1.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    day.status === 'excused'
                      ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                      : day.status === 'holiday'
                        ? 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.5)]'
                        : day.status === 'worked'
                          ? 'accent-dot-active'
                          : day.isToday
                            ? 'border-[1.5px] accent-border-text bg-transparent'
                            : day.isWorkday
                              ? 'bg-zinc-200 dark:bg-zinc-700'
                              : 'bg-zinc-100 dark:bg-zinc-800/60'
                  }`}
                  title={`${day.dStr}${
                    day.status === 'excused'
                      ? ' · Reposo / Complicación'
                      : day.status === 'holiday'
                        ? ' · Fecha festiva'
                        : day.status === 'worked'
                          ? ' · Registrado'
                          : ''
                  }`}
                />
                <span
                  className={`text-[11px] font-mono-num ${
                    day.isToday
                      ? 'accent-text font-medium'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tile 4: Logros */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.16 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate('achievements')}
          className="col-span-1 lg:col-span-3 rounded-[26px] ios-surface-interactive p-4 sm:p-5 flex flex-col justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
              Logros
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <AnimatedNumber
                value={unlockedCount}
                className="text-[26px] sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none"
              />
              <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                / 6 hitos
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-6 gap-1">
              {unlockedAchievements.map((unlocked, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    unlocked
                      ? 'accent-grad-2'
                      : 'bg-zinc-200/80 dark:bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.button>
      </div>

      {/* Refined Borderless-Icon Workspace Shortcuts */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <h2
            id="quick-access-heading"
            className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400"
          >
            Espacios de trabajo
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="text-[13px] font-medium accent-text hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>Todas las opciones</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {quickShortcuts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.14 + idx * 0.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(item.id)}
                className="group rounded-[24px] ios-surface-interactive p-4 text-left cursor-pointer flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className="w-[19px] h-[19px] stroke-[1.6] text-zinc-800 dark:text-zinc-200 transition-colors" />
                  <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-500 dark:group-hover:text-zinc-400 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50 truncate">
                    {item.label}
                  </p>
                  <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5 font-mono-num">
                    {item.detail}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Recent Logs Grid */}
      <section aria-labelledby="recent-heading">
        <div className="flex items-center justify-between gap-4 mb-3 px-0.5">
          <h2
            id="recent-heading"
            className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400"
          >
            Últimas jornadas
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="text-[13px] font-medium accent-text hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>Ver bitácora completa</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentLogs.length === 0 ? (
          <div className="rounded-[26px] ios-surface p-8 text-center">
            <p className="text-[14px] text-zinc-500 dark:text-zinc-400">
              Aún no hay jornadas registradas. Pulsa «Registrar jornada» para comenzar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {recentLogs.map((log) => {
              const excused = isExcusedLog(log);
              const holiday = isHolidayLog(log);
              return (
              <article
                key={log.fecha}
                className={`rounded-[24px] ios-surface-interactive p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                  excused
                    ? 'border-amber-300/65 dark:border-amber-400/25'
                    : holiday
                      ? 'border-violet-300/65 dark:border-violet-400/25'
                      : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onEditLog(log)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50 capitalize truncate">
                        {formatShortReadableDate(log.fecha)}
                      </p>
                      {excused ? (
                        <span className="inline-flex items-center gap-1 text-[13.5px] font-medium text-amber-600 dark:text-amber-400 shrink-0">
                          <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Reposo</span>
                        </span>
                      ) : holiday ? (
                        <span className="inline-flex items-center gap-1 text-[13.5px] font-medium text-violet-600 dark:text-violet-400 shrink-0">
                          <PartyPopper className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Festivo</span>
                        </span>
                      ) : (
                        <span className="text-[15px] font-medium accent-strong font-mono-num shrink-0">
                          {log.horas}h
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                      {log.fecha}
                    </p>
                  </button>
                </div>

                <div className="flex items-end justify-between gap-3 pt-1.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => onEditLog(log)}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="text-[13.5px] text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {log.descripcion && log.descripcion.trim().length > 0
                        ? log.descripcion
                        : excused
                          ? 'Inasistencia justificada (Reposo / Complicación)'
                          : holiday
                            ? 'Fecha festiva / Feriado (no laborable)'
                            : 'Sin descripción de actividades'}
                    </p>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditLog(log)}
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      aria-label={`Editar ${log.fecha}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(log.fecha)}
                      className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      aria-label={`Eliminar ${log.fecha}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
