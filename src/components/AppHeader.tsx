import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  FileText,
  HeartPulse,
  Moon,
  PartyPopper,
  Plus,
  Printer,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type {
  AccentTheme,
  AppScreen,
  DailyLog,
  InternshipUser,
} from '../types/internship';
import { computeAchievements } from '../utils/achievements';
import {
  calculateProjection,
  formatDateToDMY,
  isExcusedLog,
  isHolidayLog,
} from '../utils/dateUtils';
import { ACCENT_THEME_OPTIONS } from '../utils/theme';
import { NandeLogo } from './NandeLogo';

interface AppHeaderProps {
  user: InternshipUser;
  screen: AppScreen;
  screenTitle: string;
  isMobileSubScreen: boolean;
  isDark: boolean;
  accentTheme: AccentTheme;
  onToggleDark: () => void;
  onChangeAccentTheme: (theme: AccentTheme) => void;
  onNavigate: (screen: AppScreen) => void;
  onQuickLogToday: () => void;
  onEditTodayLog: (log: DailyLog) => void;
  onOpenNewLog: () => void;
  onExportPdf: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  user,
  screen,
  screenTitle,
  isMobileSubScreen,
  isDark,
  accentTheme,
  onToggleDark,
  onChangeAccentTheme,
  onNavigate,
  onQuickLogToday,
  onEditTodayLog,
  onOpenNewLog,
  onExportPdf,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [appearanceExpanded, setAppearanceExpanded] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  const projection = useMemo(() => calculateProjection(user), [user]);
  const achievements = useMemo(() => computeAchievements(user), [user]);
  const todayStr = formatDateToDMY(new Date());
  const todayLog = useMemo(
    () => user.registros.find((r) => r.fecha === todayStr) || null,
    [user.registros, todayStr]
  );

  useEffect(() => {
    if (!menuOpen) {
      setAppearanceExpanded(false);
      return;
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleAction = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  const setThemeMode = (targetDark: boolean) => {
    if (isDark !== targetDark) {
      onToggleDark();
    }
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 lg:px-10 bg-white/58 dark:bg-[#0d0d12]/65 backdrop-blur-2xl backdrop-saturate-[180%] border-b border-white/70 dark:border-white/10 shadow-[0_1px_14px_rgba(15,23,42,0.035)] flex items-center justify-between gap-4">
      {/* Left Zone: Navigation / Title + Quiet Unboxed Progress Summary */}
      <div className="flex items-center gap-2.5 min-w-0">
        {isMobileSubScreen ? (
          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="lg:hidden min-h-[40px] pr-1.5 text-[14px] font-medium accent-text flex items-center gap-0.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Opciones</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="lg:hidden min-h-[40px] flex items-center shrink-0 cursor-pointer"
            aria-label="Ir al inicio"
          >
            <NandeLogo size="sm" />
          </button>
        )}

        <div
          className={`${
            isMobileSubScreen ? 'flex' : 'hidden lg:flex'
          } items-baseline gap-2 min-w-0`}
        >
          <span className="text-[15.5px] font-medium text-zinc-900 dark:text-zinc-50 truncate">
            {screenTitle}
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline text-zinc-300 dark:text-zinc-600 select-none"
          >
            ·
          </span>
          <span className="hidden sm:inline text-[12.5px] font-normal text-zinc-500 dark:text-zinc-400 font-mono-num whitespace-nowrap shrink-0">
            {projection.completedHours}/{user.totalHours}h ({projection.progressPercent}%)
          </span>
        </div>
      </div>

      {/* Right Zone: Today Quick-Log CTA + Apple UIMenu Popover */}
      <div className="flex items-center gap-2 shrink-0">
        {todayLog ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onEditTodayLog(todayLog)}
            title="Editar registro de hoy"
            className={`min-h-[38px] px-3.5 rounded-2xl text-[12.5px] font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
              isExcusedLog(todayLog)
                ? 'bg-amber-50/90 dark:bg-amber-500/15 border border-amber-300/75 dark:border-amber-400/30 text-amber-800 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-500/20 transition-colors'
                : isHolidayLog(todayLog)
                  ? 'bg-violet-50/90 dark:bg-violet-500/15 border border-violet-300/75 dark:border-violet-400/30 text-violet-800 dark:text-violet-200 hover:bg-violet-100/80 dark:hover:bg-violet-500/20 transition-colors'
                  : 'ios-surface-interactive text-zinc-800 dark:text-zinc-100'
            }`}
          >
            {isExcusedLog(todayLog) ? (
              <>
                <HeartPulse className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 stroke-[2.1]" />
                <span>Hoy · Reposo</span>
              </>
            ) : isHolidayLog(todayLog) ? (
              <>
                <PartyPopper className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 stroke-[2.1]" />
                <span>Hoy · Festivo</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.2]" />
                <span className="font-mono-num">Hoy · {todayLog.horas}h</span>
              </>
            )}
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onQuickLogToday}
            className="min-h-[38px] px-3.5 rounded-2xl accent-grad text-white text-[12.5px] font-medium flex items-center gap-1.5 ios-btn-depth hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.2]" />
            <span className="sm:hidden">Hoy</span>
            <span className="hidden sm:inline">Registrar hoy</span>
          </motion.button>
        )}

        <button
          type="button"
          onClick={onToggleDark}
          aria-label="Cambiar tema"
          className="hidden sm:flex min-w-[38px] min-h-[38px] rounded-2xl ios-surface-interactive items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer shrink-0"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Apple-style UIMenu Trigger & Dropdown */}
        <div ref={menuContainerRef} className="relative">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Menú rápido"
            className={`min-w-[38px] min-h-[38px] rounded-2xl ios-surface-interactive flex items-center justify-center cursor-pointer transition-colors ${
              menuOpen
                ? 'accent-text ring-1 ring-black/15 dark:ring-white/25'
                : 'text-zinc-700 dark:text-zinc-200'
            }`}
          >
            <Ellipsis className="w-[18px] h-[18px]" />
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                aria-label="Acciones rápidas"
                initial={{ opacity: 0, scale: 0.92, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -4 }}
                transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                style={{ transformOrigin: 'top right' }}
                className="absolute right-0 mt-2 w-[264px] rounded-[18px] overflow-hidden bg-white/90 dark:bg-[#262628]/92 backdrop-blur-2xl backdrop-saturate-[180%] border border-black/[0.06] dark:border-white/[0.11] shadow-[0_20px_54px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.06)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.72)] z-50"
              >
                {/* Section 1: Acciones de jornada */}
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleAction(onOpenNewLog)}
                    className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                  >
                    <span>Otra fecha…</span>
                    <Plus className="w-[17px] h-[17px] stroke-[1.7] accent-text shrink-0" />
                  </button>

                  {screen !== 'calendar' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleAction(() => onNavigate('calendar'))}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                    >
                      <span>Ir al Calendario</span>
                      <CalendarIcon className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                    </button>
                  )}

                  {screen !== 'activities' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleAction(() => onNavigate('activities'))}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                    >
                      <span>Bitácora de Actividades</span>
                      <FileText className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                    </button>
                  )}
                </div>

                {/* Apple UIMenu Section Divider */}
                <div
                  aria-hidden="true"
                  className="h-[7px] bg-black/[0.045] dark:bg-black/45 border-y border-black/[0.035] dark:border-white/[0.05]"
                />

                {/* Section 2: Exportación y logros */}
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleAction(onExportPdf)}
                    className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                  >
                    <span>Descargar Informe PDF</span>
                    <Printer className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                  </button>

                  {screen !== 'achievements' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleAction(() => onNavigate('achievements'))}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                    >
                      <span>Logros y Metas</span>
                      <span className="flex items-center gap-2 shrink-0">
                        <span className="text-[12px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                          {achievements.unlockedCount}/{achievements.totalCount}
                        </span>
                        <Award className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300" />
                      </span>
                    </button>
                  )}
                </div>

                {/* Apple UIMenu Section Divider */}
                <div
                  aria-hidden="true"
                  className="h-[7px] bg-black/[0.045] dark:bg-black/45 border-y border-black/[0.035] dark:border-white/[0.05]"
                />

                {/* Section 3: Apariencia desplegable y Ajustes */}
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
                  <div>
                    <button
                      type="button"
                      aria-expanded={appearanceExpanded}
                      onClick={() => setAppearanceExpanded((prev) => !prev)}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <motion.span
                          animate={{ rotate: appearanceExpanded ? 90 : 0 }}
                          transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                          className="inline-flex items-center justify-center"
                        >
                          <ChevronRight className="w-3.5 h-3.5 stroke-[1.8] text-zinc-500 dark:text-zinc-400" />
                        </motion.span>
                        <span>Apariencia</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        <span className="text-[12px] text-zinc-400 dark:text-zinc-500">
                          {isDark ? 'Oscuro' : 'Claro'}
                        </span>
                        {isDark ? (
                          <Moon className="w-[16px] h-[16px] stroke-[1.6] text-zinc-700 dark:text-zinc-300" />
                        ) : (
                          <Sun className="w-[16px] h-[16px] stroke-[1.6] text-zinc-700 dark:text-zinc-300" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {appearanceExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="overflow-hidden bg-black/[0.03] dark:bg-black/25 border-t border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]"
                        >
                          <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={!isDark}
                            onClick={() => setThemeMode(false)}
                            className="w-full min-h-[40px] pl-8 pr-4 py-1.5 flex items-center justify-between gap-3 text-left text-[13.5px] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              {!isDark && (
                                <Check className="w-3.5 h-3.5 accent-text" />
                              )}
                              <span className={isDark ? 'pl-[22px]' : ''}>Modo Claro</span>
                            </span>
                            <Sun className="w-[15px] h-[15px] stroke-[1.6] text-zinc-600 dark:text-zinc-300" />
                          </button>

                          <button
                            type="button"
                            role="menuitemradio"
                            aria-checked={isDark}
                            onClick={() => setThemeMode(true)}
                            className="w-full min-h-[40px] pl-8 pr-4 py-1.5 flex items-center justify-between gap-3 text-left text-[13.5px] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              {isDark && (
                                <Check className="w-3.5 h-3.5 accent-text" />
                              )}
                              <span className={!isDark ? 'pl-[22px]' : ''}>Modo Oscuro</span>
                            </span>
                            <Moon className="w-[15px] h-[15px] stroke-[1.6] text-zinc-600 dark:text-zinc-300" />
                          </button>

                          <div className="pl-8 pr-4 py-2.5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                                Color de acento
                              </span>
                              <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
                                {ACCENT_THEME_OPTIONS.find((o) => o.id === accentTheme)?.label}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              {ACCENT_THEME_OPTIONS.map((opt) => {
                                const active = accentTheme === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={active}
                                    aria-label={`Tema ${opt.label}`}
                                    title={`${opt.label} · ${opt.subtitle}`}
                                    onClick={() => onChangeAccentTheme(opt.id)}
                                    style={{
                                      backgroundImage: `linear-gradient(135deg, ${opt.swatchStart}, ${opt.swatchEnd})`,
                                    }}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                                      active
                                        ? 'scale-105 ring-2 ring-zinc-900 dark:ring-white ring-offset-2 ring-offset-white dark:ring-offset-[#262628]'
                                        : 'opacity-85 hover:opacity-100 hover:scale-105'
                                    }`}
                                  >
                                    {active && (
                                      <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {screen !== 'settings' && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleAction(() => onNavigate('settings'))}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] active:bg-black/[0.08] transition-colors cursor-pointer"
                    >
                      <span>Ajustes de Pasantía</span>
                      <SlidersHorizontal className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
