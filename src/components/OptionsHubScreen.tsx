import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Calendar as CalendarIcon,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  LogOut,
  Moon,
  Printer,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { AccentTheme, AppScreen, InternshipUser } from '../types/internship';
import { computeAchievements } from '../utils/achievements';
import { calculateProjection } from '../utils/dateUtils';
import { ACCENT_THEME_OPTIONS } from '../utils/theme';
import { PWAInstallButton } from './PWAInstallButton';

interface OptionsHubScreenProps {
  user: InternshipUser;
  isDark: boolean;
  accentTheme: AccentTheme;
  onToggleDark: () => void;
  onChangeAccentTheme: (theme: AccentTheme) => void;
  onNavigate: (screen: AppScreen) => void;
  onExportPdf: () => void;
  onExportJson: () => void;
  onRequestLogout: () => void;
}

export const OptionsHubScreen: React.FC<OptionsHubScreenProps> = ({
  user,
  isDark,
  accentTheme,
  onToggleDark,
  onChangeAccentTheme,
  onNavigate,
  onExportPdf,
  onExportJson,
  onRequestLogout,
}) => {
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const projection = useMemo(() => calculateProjection(user), [user]);
  const achievements = useMemo(() => computeAchievements(user), [user]);

  const setThemeMode = (targetDark: boolean) => {
    if (isDark !== targetDark) {
      onToggleDark();
    }
  };

  return (
    <div className="py-2 sm:py-4">
      <div className="w-full max-w-[420px] mx-auto space-y-5">
        {/* Clean Apple Account Header */}
        <div className="text-center px-4">
          <h1 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.02em] text-zinc-900 dark:text-zinc-50">
            {user.nombre} {user.apellido}
          </h1>
          <p className="mt-1 text-[13.5px] font-normal text-zinc-500 dark:text-zinc-400 font-mono-num">
            {projection.completedHours} / {user.totalHours}h · {user.registros.length} jornadas
          </p>
        </div>

        {/* Polished Apple iOS Context Menu / UIMenu */}
        <div
          role="menu"
          aria-label="Menú de opciones"
          className="rounded-[18px] overflow-hidden bg-white/84 dark:bg-[#262628]/88 backdrop-blur-2xl backdrop-saturate-[180%] border border-black/[0.06] dark:border-white/[0.1] shadow-[0_20px_54px_rgba(15,23,42,0.12),0_2px_8px_rgba(15,23,42,0.04)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          {/* Section 1: Seguimiento */}
          <div className="divide-y divide-black/[0.07] dark:divide-white/[0.09]">
            <button
              type="button"
              role="menuitem"
              onClick={() => onNavigate('calendar')}
              className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
            >
              <span>Calendario Interactivo</span>
              <span className="flex items-center gap-2.5 shrink-0">
                <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                  {user.registros.length}
                </span>
                <CalendarIcon className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200" />
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => onNavigate('activities')}
              className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
            >
              <span>Bitácora de Actividades</span>
              <FileText className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200 shrink-0" />
            </button>
          </div>

          {/* Apple UIMenu Section Divider */}
          <div
            aria-hidden="true"
            className="h-[8px] bg-black/[0.045] dark:bg-black/45 border-y border-black/[0.035] dark:border-white/[0.05]"
          />

          {/* Section 2: Logros e Informes (con menú desplegable de exportación rápida) */}
          <div className="divide-y divide-black/[0.07] dark:divide-white/[0.09]">
            <button
              type="button"
              role="menuitem"
              onClick={() => onNavigate('achievements')}
              className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
            >
              <span>Logros y Metas</span>
              <span className="flex items-center gap-2.5 shrink-0">
                <span className="text-[13px] text-zinc-400 dark:text-zinc-500 font-mono-num">
                  {achievements.unlockedCount}/{achievements.totalCount}
                </span>
                <Award className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200" />
              </span>
            </button>

            <div>
              <button
                type="button"
                aria-expanded={exportOpen}
                onClick={() => setExportOpen((prev) => !prev)}
                className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: exportOpen ? 90 : 0 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                    className="inline-flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[1.7] text-zinc-500 dark:text-zinc-400" />
                  </motion.span>
                  <span>Informes y Respaldo</span>
                </span>
                <FileSpreadsheet className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200 shrink-0" />
              </button>

              <AnimatePresence initial={false}>
                {exportOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="overflow-hidden bg-black/[0.03] dark:bg-black/25 border-t border-black/[0.07] dark:border-white/[0.08]"
                  >
                    <motion.div
                      initial={{ y: -6 }}
                      animate={{ y: 0 }}
                      exit={{ y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="divide-y divide-black/[0.06] dark:divide-white/[0.07]"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={onExportPdf}
                        className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                      >
                        <span>Descargar Informe PDF</span>
                        <Printer className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={onExportJson}
                        className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                      >
                        <span>Exportar respaldo (.json)</span>
                        <Download className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => onNavigate('reports')}
                        className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] accent-text hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                      >
                        <span>Abrir panel e importar…</span>
                        <ExternalLink className="w-[16px] h-[16px] stroke-[1.6] shrink-0" />
                      </button>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Apple UIMenu Section Divider */}
          <div
            aria-hidden="true"
            className="h-[8px] bg-black/[0.045] dark:bg-black/45 border-y border-black/[0.035] dark:border-white/[0.05]"
          />

          {/* Section 3: Preferencias y Drop-Down de Apariencia */}
          <div className="divide-y divide-black/[0.07] dark:divide-white/[0.09]">
            <button
              type="button"
              role="menuitem"
              onClick={() => onNavigate('settings')}
              className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
            >
              <span>Ajustes de Pasantía</span>
              <SlidersHorizontal className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200 shrink-0" />
            </button>

            <PWAInstallButton variant="menu" />

            <div>
              <button
                type="button"
                aria-expanded={appearanceOpen}
                onClick={() => setAppearanceOpen((prev) => !prev)}
                className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-zinc-900 dark:text-zinc-100 hover:bg-black/[0.035] dark:hover:bg-white/[0.07] active:bg-black/[0.07] dark:active:bg-white/[0.11] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: appearanceOpen ? 90 : 0 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                    className="inline-flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[1.7] text-zinc-500 dark:text-zinc-400" />
                  </motion.span>
                  <span>Apariencia</span>
                </span>
                <span className="flex items-center gap-2.5 shrink-0">
                  <span className="text-[13px] text-zinc-400 dark:text-zinc-500">
                    {isDark ? 'Oscuro' : 'Claro'}
                  </span>
                  {isDark ? (
                    <Moon className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200" />
                  ) : (
                    <Sun className="w-[18px] h-[18px] stroke-[1.6] text-zinc-800 dark:text-zinc-200" />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {appearanceOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="overflow-hidden bg-black/[0.03] dark:bg-black/25 border-t border-black/[0.07] dark:border-white/[0.08]"
                  >
                    <motion.div
                      initial={{ y: -6 }}
                      animate={{ y: 0 }}
                      exit={{ y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="divide-y divide-black/[0.06] dark:divide-white/[0.07]"
                    >
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={!isDark}
                        onClick={() => setThemeMode(false)}
                        className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {!isDark && (
                            <motion.span
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="inline-flex"
                            >
                              <Check className="w-3.5 h-3.5 accent-text" />
                            </motion.span>
                          )}
                          <span className={isDark ? 'pl-[22px]' : ''}>Modo Claro</span>
                        </span>
                        <Sun className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                      </button>

                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={isDark}
                        onClick={() => setThemeMode(true)}
                        className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {isDark && (
                            <motion.span
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                              className="inline-flex"
                            >
                              <Check className="w-3.5 h-3.5 accent-text" />
                            </motion.span>
                          )}
                          <span className={!isDark ? 'pl-[22px]' : ''}>Modo Oscuro</span>
                        </span>
                        <Moon className="w-[17px] h-[17px] stroke-[1.6] text-zinc-700 dark:text-zinc-300 shrink-0" />
                      </button>

                      <div className="pl-10 pr-4.5 pt-2.5 pb-1 text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                        Color de acento
                      </div>

                      {ACCENT_THEME_OPTIONS.map((opt) => {
                        const active = accentTheme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            onClick={() => onChangeAccentTheme(opt.id)}
                            className="w-full min-h-[44px] pl-10 pr-4.5 py-2 flex items-center justify-between gap-3 text-left text-[14.5px] font-normal tracking-[-0.01em] text-zinc-800 dark:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:bg-black/[0.08] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {active && (
                                <motion.span
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                                  className="inline-flex shrink-0"
                                >
                                  <Check className="w-3.5 h-3.5 accent-text" />
                                </motion.span>
                              )}
                              <span className={`truncate ${!active ? 'pl-[22px]' : ''}`}>
                                {opt.label}
                              </span>
                              <span className="text-[12px] text-zinc-400 dark:text-zinc-500 truncate">
                                · {opt.subtitle}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              style={{
                                backgroundImage: `linear-gradient(135deg, ${opt.swatchStart}, ${opt.swatchEnd})`,
                              }}
                              className="w-[18px] h-[18px] rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                            />
                          </button>
                        );
                      })}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Apple UIMenu Section Divider */}
          <div
            aria-hidden="true"
            className="h-[8px] bg-black/[0.045] dark:bg-black/45 border-y border-black/[0.035] dark:border-white/[0.05]"
          />

          {/* Section 4: Destructive Action */}
          <div>
            <button
              type="button"
              role="menuitem"
              onClick={onRequestLogout}
              className="w-full min-h-[48px] px-4.5 py-2.5 flex items-center justify-between gap-4 text-left text-[15.5px] font-normal tracking-[-0.012em] text-[#ff3b30] dark:text-[#ff453a] hover:bg-rose-500/[0.06] active:bg-rose-500/[0.12] transition-colors cursor-pointer"
            >
              <span>Cerrar Sesión</span>
              <LogOut className="w-[18px] h-[18px] stroke-[1.6] shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
