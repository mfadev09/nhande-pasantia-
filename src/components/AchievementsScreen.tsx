import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck2,
  Flame,
  Footprints,
  Lock,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { InternshipUser } from '../types/internship';
import { computeAchievements } from '../utils/achievements';
import { AnimatedNumber } from './AnimatedNumber';

interface AchievementsScreenProps {
  user: InternshipUser;
}

type StatusFilter = 'all' | 'unlocked' | 'pending';
type CategoryFilter = 'all' | 'Progreso' | 'Hábito';

const MEDAL_ICONS: Record<string, LucideIcon> = {
  start: Footprints,
  quarter: Compass,
  half: Award,
  'three-quarters': Flame,
  constancy: CalendarCheck,
  goal: Trophy,
};

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ user }) => {
  const summary = useMemo(() => computeAchievements(user), [user]);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!categoryMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(e.target as Node)
      ) {
        setCategoryMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCategoryMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [categoryMenuOpen]);

  const filteredItems = useMemo(() => {
    return summary.items.filter((item) => {
      if (statusFilter === 'unlocked' && !item.unlocked) return false;
      if (statusFilter === 'pending' && item.unlocked) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [summary.items, statusFilter, categoryFilter]);

  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (summary.completionPercent / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
          Logros y Metas
        </h1>
        <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
          Seguimiento de hitos alcanzados, racha laboral y avance hacia tu meta.
        </p>
      </div>

      {/* Asymmetric Apple Bento Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hero Achievement Progress & Next Milestone Spotlight */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="col-span-2 lg:col-span-6 rounded-[30px] accent-hero p-6 text-white ios-hero-depth flex flex-col justify-between gap-5 relative overflow-hidden"
        >
          <div
            className="absolute -top-20 -right-14 w-48 h-48 rounded-full bg-white/12 blur-xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white/80">
                Colección de hitos
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                <AnimatedNumber
                  value={summary.unlockedCount}
                  className="text-4xl font-medium font-mono-num leading-none"
                />
                <span className="text-lg font-normal text-white/75 font-mono-num">
                  de {summary.totalCount} logrados
                </span>
              </div>
              <p className="mt-2 text-[13px] text-white/85">
                {summary.nextMilestone
                  ? `Próximo: ${summary.nextMilestone.title}`
                  : 'Has desbloqueado todos los hitos disponibles'}
              </p>
            </div>

            {/* Precision SVG Progress Ring */}
            <div className="relative w-21 h-21 shrink-0 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.2)]"
                viewBox="0 0 88 88"
                aria-hidden="true"
              >
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="5.5"
                />
                <motion.circle
                  cx="44"
                  cy="44"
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
              <span className="absolute text-[14.5px] font-medium font-mono-num">
                <AnimatedNumber value={summary.completionPercent} />%
              </span>
            </div>
          </div>

          {/* Next Milestone Progress Spotlight */}
          <div className="relative z-10 pt-4 border-t border-white/18 space-y-2">
            {summary.nextMilestone ? (
              <>
                <div className="flex items-center justify-between gap-3 text-[12.5px]">
                  <span className="text-white/85 truncate">
                    {summary.nextMilestone.remainingLabel}
                  </span>
                  <span className="font-mono-num text-white shrink-0">
                    {summary.nextMilestone.progressPercent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/22 p-[1px] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.55)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${summary.nextMilestone.progressPercent}%` }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-[13px] text-white/90">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Pasantía completada con todos los objetivos cumplidos.</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Column Bento KPI Tiles */}
        <div className="col-span-2 lg:col-span-6 grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.04 }}
            className="col-span-1 rounded-[26px] ios-surface p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                Racha laboral
              </span>
              <Flame className="w-4 h-4 stroke-[1.7] accent-strong" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={summary.workdayStreak}
                  className="text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none"
                />
                <span className="text-[13px] text-zinc-400 dark:text-zinc-500">
                  {summary.workdayStreak === 1 ? 'día' : 'días'}
                </span>
              </div>
              <p className="mt-1.5 text-[12px] text-zinc-500 dark:text-zinc-400">
                Días hábiles seguidos
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.08 }}
            className="col-span-1 rounded-[26px] ios-surface p-4 sm:p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                Promedio diario
              </span>
              <TrendingUp className="w-4 h-4 stroke-[1.7] accent-start-text" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={Number(summary.avgHours) || 0}
                  decimals={Number(summary.avgHours) > 0 ? 1 : 0}
                  className="text-[28px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none"
                />
                <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                  h / día
                </span>
              </div>
              <p className="mt-1.5 text-[12px] text-zinc-500 dark:text-zinc-400 font-mono-num">
                {summary.totalLogs} jornadas totales
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.12 }}
            className="col-span-2 rounded-[26px] ios-surface p-4 sm:p-5 flex items-center justify-between gap-4"
          >
            <div>
              <span className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                Bitácora documentada
              </span>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <AnimatedNumber
                  value={summary.documentedCount}
                  className="text-[24px] font-medium text-zinc-900 dark:text-zinc-50 font-mono-num leading-none"
                />
                <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                  / {summary.totalLogs} jornadas con descripción
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-2xl ios-well flex items-center justify-center accent-text shrink-0">
              <FileCheck2 className="w-[18px] h-[18px] stroke-[1.7]" />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Polished Achievements Filter Menu Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div className="flex items-baseline gap-2 px-0.5">
          <h2 className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50">
            Insignias
          </h2>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-600">
            ·
          </span>
          <span className="text-[13px] text-zinc-500 dark:text-zinc-400 font-mono-num">
            {filteredItems.length} de {summary.totalCount}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Filter Control */}
          <div
            role="tablist"
            aria-label="Filtrar por estado de logro"
            className="inline-flex items-center gap-1 p-1 rounded-[15px] ios-well"
          >
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'unlocked', label: 'Logrados' },
                { id: 'pending', label: 'Pendientes' },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative min-h-[34px] px-3.5 rounded-[11px] text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-zinc-900 dark:text-zinc-50'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="achievements-filter-pill"
                      transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                      className="absolute inset-0 rounded-[11px] bg-white dark:bg-zinc-800 shadow-[0_2px_8px_rgba(15,23,42,0.08)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Apple UIMenu Category Dropdown */}
          <div ref={categoryMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={categoryMenuOpen}
              onClick={() => setCategoryMenuOpen((prev) => !prev)}
              className="min-h-[40px] px-3.5 rounded-[15px] ios-surface-interactive text-[12.5px] font-medium text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>
                {categoryFilter === 'all' ? 'Categoría' : categoryFilter}
              </span>
              <motion.span
                animate={{ rotate: categoryMenuOpen ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className="inline-flex"
              >
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </motion.span>
            </button>

            <AnimatePresence>
              {categoryMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Filtrar por categoría"
                  initial={{ opacity: 0, scale: 0.92, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -4 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute right-0 mt-2 w-48 rounded-[16px] overflow-hidden bg-white/92 dark:bg-[#262628]/94 backdrop-blur-2xl backdrop-saturate-[180%] border border-black/[0.06] dark:border-white/[0.11] shadow-[0_18px_44px_rgba(15,23,42,0.16)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.72)] z-30 divide-y divide-black/[0.06] dark:divide-white/[0.08]"
                >
                  {(
                    [
                      { id: 'all', label: 'Todas las categorías' },
                      { id: 'Progreso', label: 'Por horas y metas' },
                      { id: 'Hábito', label: 'Por constancia' },
                    ] as const
                  ).map((opt) => {
                    const selected = categoryFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => {
                          setCategoryFilter(opt.id);
                          setCategoryMenuOpen(false);
                        }}
                        className="w-full min-h-[42px] px-3.5 py-2 flex items-center justify-between gap-2 text-left text-[13.5px] text-zinc-800 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                      >
                        <span>{opt.label}</span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 accent-text shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Milestones Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[28px] ios-surface p-10 text-center">
          <Trophy className="w-8 h-8 stroke-[1.5] text-zinc-400 mx-auto mb-2.5" />
          <p className="text-[14.5px] font-medium text-zinc-800 dark:text-zinc-200">
            No hay hitos en esta vista
          </p>
          <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            Prueba cambiando el filtro para explorar todos tus logros.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => {
              const Icon = MEDAL_ICONS[item.id] || Award;
              const isExpanded = expandedId === item.id;

              return (
                <motion.button
                  layout
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    type: 'spring',
                    stiffness: 380,
                    damping: 30,
                    delay: idx * 0.025,
                  }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  aria-expanded={isExpanded}
                  className={`rounded-[28px] p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors ${
                    item.unlocked
                      ? 'ios-surface-interactive ring-1 ring-black/8 dark:ring-white/18'
                      : 'ios-surface-interactive'
                  }`}
                >
                  <div className="w-full">
                    {/* Top Row: Medallion + Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 ${
                          item.unlocked
                            ? `bg-linear-to-br ${item.accentGradient} text-white ios-btn-depth`
                            : 'ios-well text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        <Icon className="w-[21px] h-[21px] stroke-[1.75]" />
                      </div>

                      {item.unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4 stroke-[2]" />
                          <span>Logrado</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 font-mono-num">
                          <Lock className="w-3.5 h-3.5 stroke-[1.7]" />
                          <span>{item.progressPercent}%</span>
                        </span>
                      )}
                    </div>

                    {/* Title, Category & Description */}
                    <div className="mt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3
                          className={`text-[16px] font-medium ${
                            item.unlocked
                              ? 'text-zinc-900 dark:text-zinc-50'
                              : 'text-zinc-700 dark:text-zinc-200'
                          }`}
                        >
                          {item.title}
                        </h3>
                        <span className="text-[12px] text-zinc-400 dark:text-zinc-500 font-mono-num shrink-0">
                          {item.targetLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  {/* Progress Track + Expandable Detail */}
                  <div className="w-full space-y-2">
                    <div className="w-full h-1.5 rounded-full bg-zinc-200/75 dark:bg-white/10 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          item.unlocked
                            ? `bg-linear-to-r ${item.accentGradient}`
                            : 'bg-zinc-400/70 dark:bg-zinc-500/70'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.progressPercent}%` }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[12px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                      <span>{item.category}</span>
                      <span>
                        {item.currentLabel} / {item.targetLabel}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="overflow-hidden"
                        >
                          <p className="pt-2 mt-1 border-t border-black/[0.06] dark:border-white/[0.08] text-[12.5px] accent-text">
                            {item.remainingLabel}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};
