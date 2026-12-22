import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Award,
  Calendar as CalendarIcon,
  FileSpreadsheet,
  FileText,
  Home,
  LayoutGrid,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { AchievementsScreen } from './components/AchievementsScreen';
import { ActivitiesScreen } from './components/ActivitiesScreen';
import { AppHeader } from './components/AppHeader';
import { CelebrationOverlay, type CelebrationData } from './components/CelebrationOverlay';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardScreen } from './components/DashboardScreen';
import { InteractiveCalendarScreen } from './components/InteractiveCalendarScreen';
import { IntroSplashScreen } from './components/IntroSplashScreen';
import { LiquidGlassTabBar, type MobileTabItem } from './components/LiquidGlassTabBar';
import { LogModal } from './components/LogModal';
import { NandeLogo } from './components/NandeLogo';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OptionsHubScreen } from './components/OptionsHubScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReportsScreen } from './components/ReportsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashAndOnboarding } from './components/SplashAndOnboarding';
import { Toast } from './components/Toast';
import type {
  AccentTheme,
  AppScreen,
  DailyLog,
  InternshipUser,
  ToastState,
} from './types/internship';
import { computeAchievements } from './utils/achievements';
import {
  calculateProjection,
  clearStoredUser,
  formatDateToDMY,
  loadDarkMode,
  loadStoredUser,
  saveDarkMode,
  saveStoredUser,
} from './utils/dateUtils';
import { generateInternshipPDF } from './utils/pdfExport';
import {
  ACCENT_THEME_OPTIONS,
  loadAccentTheme,
  saveAccentTheme,
} from './utils/theme';

const SCREEN_TITLES: Record<AppScreen, string> = {
  home: 'Resumen',
  calendar: 'Calendario',
  activities: 'Actividades',
  achievements: 'Logros y Metas',
  reports: 'Informes y Respaldo',
  settings: 'Ajustes',
  hub: 'Opciones',
};

const SUB_HUB_SCREENS: AppScreen[] = ['achievements', 'reports', 'settings'];

function ScrollResetOnMount() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);
  return null;
}

export default function App() {
  const [user, setUser] = useState<InternshipUser | null>(() => loadStoredUser());
  const [screen, setScreen] = useState<AppScreen>('home');
  const [isDark, setIsDark] = useState<boolean>(() => loadDarkMode());
  const [accentTheme, setAccentTheme] = useState<AccentTheme>(() => loadAccentTheme());
  const [showIntro, setShowIntro] = useState<boolean>(true);

  const [toast, setToast] = useState<ToastState | null>(null);
  const [celebration, setCelebration] = useState<CelebrationData | null>(null);

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);
  const [presetDateStr, setPresetDateStr] = useState<string | null>(null);
  const [deleteTargetFecha, setDeleteTargetFecha] = useState<string | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [pendingImportUser, setPendingImportUser] = useState<InternshipUser | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    if (accentTheme === 'original') {
      delete root.dataset.accent;
    } else {
      root.dataset.accent = accentTheme;
    }
  }, [accentTheme]);

  const showToast = useCallback(
    (message: string, type: 'info' | 'success' | 'error' = 'info') => {
      const id = Date.now();
      setToast({ id, message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3200);
    },
    []
  );

  const triggerCelebration = useCallback(
    (data: Omit<CelebrationData, 'id'>) => {
      const id = Date.now();
      setCelebration({ id, ...data });
      window.setTimeout(() => {
        setCelebration((prev) => (prev?.id === id ? null : prev));
      }, 4400);
    },
    []
  );

  const handleToggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      saveDarkMode(next);
      showToast(`Modo ${next ? 'Oscuro' : 'Claro'} activado.`, 'info');
      return next;
    });
  };

  const handleChangeAccentTheme = useCallback(
    (nextTheme: AccentTheme) => {
      if (nextTheme === accentTheme) return;
      setAccentTheme(nextTheme);
      saveAccentTheme(nextTheme);
      const label =
        ACCENT_THEME_OPTIONS.find((opt) => opt.id === nextTheme)?.label || nextTheme;
      showToast(`Tema ${label} activado.`, 'info');
    },
    [accentTheme, showToast]
  );

  const handleUpdateUser = (updated: InternshipUser) => {
    setUser(updated);
    saveStoredUser(updated);
  };

  const handleCompleteOnboarding = (newUser: InternshipUser) => {
    handleUpdateUser(newUser);
    setScreen('home');
    showToast(`Bienvenido ${newUser.nombre} a Ñande Pasantía`, 'success');
  };

  const handleSaveLog = (entry: DailyLog, isEdit: boolean) => {
    if (!user) return;
    const prevProjection = calculateProjection(user);
    const prevAchievements = computeAchievements(user);

    let nextRegistros: DailyLog[];
    if (isEdit) {
      nextRegistros = user.registros.map((r) =>
        r.fecha === entry.fecha ? entry : r
      );
      showToast(
        entry.status === 'excused'
          ? 'Reposo actualizado con éxito.'
          : entry.status === 'holiday'
            ? 'Fecha festiva actualizada con éxito.'
            : 'Registro actualizado con éxito.',
        'success'
      );
    } else {
      nextRegistros = [...user.registros, entry];
      showToast(
        entry.status === 'excused'
          ? 'Día de reposo registrado.'
          : entry.status === 'holiday'
            ? 'Fecha festiva registrada.'
            : 'Registro agregado con éxito.',
        'success'
      );
    }

    const nextUser: InternshipUser = { ...user, registros: nextRegistros };
    handleUpdateUser(nextUser);

    const nextProjection = calculateProjection(nextUser);
    if (!prevProjection.isCompleted && nextProjection.isCompleted) {
      triggerCelebration({
        variant: 'goal',
        title: '¡Pasantía completada al 100%!',
        subtitle: `Alcanzaste la meta de ${nextUser.totalHours}h registradas.`,
      });
    } else {
      const nextAchievements = computeAchievements(nextUser);
      const newlyUnlocked = nextAchievements.items.filter(
        (item, idx) => item.unlocked && !prevAchievements.items[idx]?.unlocked
      );
      if (newlyUnlocked.length > 0) {
        const latest = newlyUnlocked[newlyUnlocked.length - 1];
        triggerCelebration({
          variant: 'achievement',
          title:
            newlyUnlocked.length === 1
              ? latest.title
              : `${newlyUnlocked.length} nuevos logros desbloqueados`,
          subtitle: latest.desc,
        });
      }
    }

    setLogModalOpen(false);
    setEditingLog(null);
    setPresetDateStr(null);
  };

  const handleQuickExportPdf = () => {
    if (!user) return;
    try {
      generateInternshipPDF(user);
      showToast('Descarga del informe finalizada.', 'success');
    } catch {
      showToast('Error al generar PDF.', 'error');
    }
  };

  const handleQuickExportJson = () => {
    if (!user) return;
    const dataStr = JSON.stringify(user, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanName = user.nombre.trim().replace(/\s+/g, '_') || 'usuario';
    link.download = `backup_pasantia_${cleanName}_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Copia de seguridad descargada.', 'success');
  };

  const handleConfirmDelete = () => {
    if (!user || !deleteTargetFecha) return;
    const nextRegistros = user.registros.filter((r) => r.fecha !== deleteTargetFecha);
    handleUpdateUser({ ...user, registros: nextRegistros });
    setDeleteTargetFecha(null);
    showToast('Registro eliminado.', 'info');
  };

  const handleConfirmLogout = () => {
    clearStoredUser();
    setUser(null);
    setLogoutModalOpen(false);
    setScreen('home');
    showToast('Sesión cerrada.', 'info');
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        if (parsed && typeof parsed.nombre === 'string' && Array.isArray(parsed.registros)) {
          const normalized: InternshipUser = {
            nombre: parsed.nombre,
            apellido: parsed.apellido || '',
            fechaInicio: parsed.fechaInicio || '01/01/2026',
            totalHours: Number(parsed.totalHours) || 240,
            dailyMax: Number(parsed.dailyMax) || 6,
            diasLaborales: Array.isArray(parsed.diasLaborales)
              ? parsed.diasLaborales
              : [1, 2, 3, 4, 5],
            registros: parsed.registros
              .filter(
                (r: unknown): r is DailyLog =>
                  Boolean(r) &&
                  typeof (r as DailyLog).fecha === 'string' &&
                  typeof (r as DailyLog).horas === 'number'
              )
              .map((r: DailyLog) => {
                const status =
                  r.status === 'excused'
                    ? 'excused'
                    : r.status === 'holiday'
                      ? 'holiday'
                      : 'worked';
                return {
                  fecha: r.fecha,
                  horas: status === 'worked' ? r.horas : 0,
                  descripcion: typeof r.descripcion === 'string' ? r.descripcion : '',
                  status,
                };
              }),
          };
          setPendingImportUser(normalized);
        } else {
          showToast('El archivo no es válido.', 'error');
        }
      } catch {
        showToast('Error al leer el archivo.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const sidebarGroups: {
    label: string;
    items: { id: AppScreen; label: string; icon: typeof Home }[];
  }[] = [
    {
      label: 'Seguimiento',
      items: [
        { id: 'home', label: 'Resumen', icon: Home },
        { id: 'calendar', label: 'Calendario', icon: CalendarIcon },
        { id: 'activities', label: 'Actividades', icon: FileText },
      ],
    },
    {
      label: 'Herramientas',
      items: [
        { id: 'achievements', label: 'Logros y Metas', icon: Award },
        { id: 'reports', label: 'Informes y PDF', icon: FileSpreadsheet },
        { id: 'hub', label: 'Todas las opciones', icon: LayoutGrid },
      ],
    },
    {
      label: 'Sistema',
      items: [{ id: 'settings', label: 'Ajustes', icon: SlidersHorizontal }],
    },
  ];

  const mobileTabs: MobileTabItem[] = [
    { id: 'home', label: 'Resumen', icon: Home },
    { id: 'calendar', label: 'Calendario', icon: CalendarIcon },
    { id: 'activities', label: 'Actividades', icon: FileText },
    { id: 'hub', label: 'Opciones', icon: LayoutGrid },
  ];

  if (!user) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#eef0f6] dark:bg-[#09090d] text-zinc-900 dark:text-zinc-50 relative overflow-x-clip">
          <AnimatePresence>
            {showIntro && (
              <IntroSplashScreen onFinish={() => setShowIntro(false)} />
            )}
          </AnimatePresence>
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
            <div className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full accent-orb-a blur-[95px] backlight-orb-a" />
            <div className="absolute top-1/3 -right-28 w-[460px] h-[460px] rounded-full accent-orb-b blur-[105px] backlight-orb-b" />
            <div className="absolute -bottom-28 left-1/4 w-[420px] h-[420px] rounded-full accent-orb-c blur-[105px] backlight-orb-c" />
          </div>
          <div className="relative z-10">
            <SplashAndOnboarding
              onComplete={handleCompleteOnboarding}
              onImportBackup={handleImportFile}
              onNotify={showToast}
            />
          </div>

        <ConfirmModal
          isOpen={pendingImportUser !== null}
          title="Importar Datos"
          description={
            pendingImportUser
              ? `Se importarán los datos de ${pendingImportUser.nombre} ${pendingImportUser.apellido} (${pendingImportUser.registros.length} registros).`
              : ''
          }
          confirmLabel="Importar"
          onConfirm={() => {
            if (pendingImportUser) {
              handleUpdateUser(pendingImportUser);
              setPendingImportUser(null);
              setScreen('home');
              showToast('Datos importados con éxito.', 'success');
            }
          }}
          onCancel={() => setPendingImportUser(null)}
        />

          <Toast toast={toast} />
          <OfflineIndicator />
        </div>
      </MotionConfig>
    );
  }

  const isMobileSubScreen = SUB_HUB_SCREENS.includes(screen);
  const sidebarProjection = calculateProjection(user);
  const initials = `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#eceff6] dark:bg-[#09090d] text-zinc-900 dark:text-zinc-50 flex flex-col lg:flex-row relative overflow-x-clip">
      <AnimatePresence>
        {showIntro && (
          <IntroSplashScreen onFinish={() => setShowIntro(false)} />
        )}
      </AnimatePresence>
      {/* Subtle Shifting Ambient Backlight Layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-28 -left-20 w-[440px] h-[440px] rounded-full accent-orb-a blur-[96px] backlight-orb-a" />
        <div className="absolute top-[28%] -right-24 w-[480px] h-[480px] rounded-full accent-orb-b blur-[110px] backlight-orb-b" />
        <div className="absolute -bottom-28 left-[22%] w-[440px] h-[440px] rounded-full accent-orb-c blur-[110px] backlight-orb-c" />
      </div>

      {/* Desktop macOS-inspired Translucent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white/68 dark:bg-[#141418]/72 backdrop-blur-2xl backdrop-saturate-150 border-r border-white/75 dark:border-white/10 shadow-[4px_0_24px_rgba(15,23,42,0.04)] dark:shadow-[4px_0_30px_rgba(0,0,0,0.45)] p-4 justify-between z-30">
        <div className="space-y-6">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex items-center px-2 py-1.5 w-full text-left cursor-pointer"
          >
            <NandeLogo size="lg" />
            <span className="sr-only">Ñande Pasantía</span>
          </button>

          {/* Grouped Menu Sections */}
          <nav aria-label="Menú principal" className="space-y-5">
            {sidebarGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3.5 mb-1.5 text-[12px] font-medium text-zinc-400 dark:text-zinc-500">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = screen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScreen(item.id)}
                        className={`relative w-full min-h-[41px] px-3.5 rounded-[14px] text-[14px] font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'accent-text'
                            : 'text-zinc-600 dark:text-zinc-400 hover:bg-white/55 dark:hover:bg-white/6 hover:text-zinc-900 dark:hover:text-zinc-100'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="sidebar-glass-pill"
                            transition={{
                              type: 'spring',
                              stiffness: 420,
                              damping: 32,
                              mass: 0.8,
                            }}
                            className="absolute inset-0 rounded-[14px] bg-white/95 dark:bg-white/12 shadow-[0_2px_10px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.3)]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-transform ${
                            active ? 'stroke-[2] scale-105' : 'stroke-[1.7]'
                          }`}
                        />
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-zinc-200/60 dark:border-white/10">
          <div className="rounded-2xl ios-well p-3 space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full accent-grad-br text-white text-[12px] font-medium flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100 truncate">
                  {user.nombre} {user.apellido}
                </p>
                <p className="text-[12px] text-zinc-500 dark:text-zinc-400 font-mono-num">
                  {sidebarProjection.completedHours} / {user.totalHours}h · {sidebarProjection.progressPercent}%
                </p>
              </div>
            </div>
            <div className="w-full h-1 rounded-full bg-zinc-200/80 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full accent-grad-2 transition-all duration-500"
                style={{ width: `${sidebarProjection.progressPercent}%` }}
              />
            </div>
          </div>

          <PWAInstallButton variant="sidebar" />

          <button
            type="button"
            onClick={() => {
              setEditingLog(null);
              setPresetDateStr(null);
              setLogModalOpen(true);
            }}
            className="w-full min-h-[44px] px-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[13.5px] font-medium flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)] hover:opacity-92 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva jornada</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative z-10 flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Sticky Translucent Apple Top Bar */}
        <AppHeader
          user={user}
          screen={screen}
          screenTitle={SCREEN_TITLES[screen]}
          isMobileSubScreen={isMobileSubScreen}
          isDark={isDark}
          accentTheme={accentTheme}
          onToggleDark={handleToggleDark}
          onChangeAccentTheme={handleChangeAccentTheme}
          onNavigate={setScreen}
          onQuickLogToday={() => {
            setEditingLog(null);
            setPresetDateStr(formatDateToDMY(new Date()));
            setLogModalOpen(true);
          }}
          onEditTodayLog={(log) => {
            setEditingLog(log);
            setPresetDateStr(null);
            setLogModalOpen(true);
          }}
          onOpenNewLog={() => {
            setEditingLog(null);
            setPresetDateStr(null);
            setLogModalOpen(true);
          }}
          onExportPdf={handleQuickExportPdf}
        />

        {/* Spacious Content Canvas with Fluid Screen Transitions */}
        <main className="flex-1 pb-28 lg:pb-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
            <AnimatePresence
              mode="wait"
              onExitComplete={() => {
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                document.documentElement.scrollTop = 0;
              }}
            >
              <motion.div
                key={screen}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <ScrollResetOnMount />
                {screen === 'home' && (
                  <DashboardScreen
                    user={user}
                    onOpenNewLog={() => {
                      setEditingLog(null);
                      setPresetDateStr(null);
                      setLogModalOpen(true);
                    }}
                    onEditLog={(log) => {
                      setEditingLog(log);
                      setPresetDateStr(null);
                      setLogModalOpen(true);
                    }}
                    onDeleteLog={(fecha) => setDeleteTargetFecha(fecha)}
                    onNavigate={setScreen}
                  />
                )}

                {screen === 'calendar' && (
                  <InteractiveCalendarScreen
                    user={user}
                    onSaveLog={handleSaveLog}
                    onEditLog={(log) => {
                      setEditingLog(log);
                      setLogModalOpen(true);
                    }}
                    onDeleteLog={(fecha) => setDeleteTargetFecha(fecha)}
                    onNotify={showToast}
                  />
                )}

                {screen === 'activities' && (
                  <ActivitiesScreen
                    user={user}
                    onSaveLog={handleSaveLog}
                    onEditLog={(log) => {
                      setEditingLog(log);
                      setLogModalOpen(true);
                    }}
                    onDeleteLog={(fecha) => setDeleteTargetFecha(fecha)}
                    onNotify={showToast}
                  />
                )}

                {screen === 'achievements' && <AchievementsScreen user={user} />}

                {screen === 'reports' && (
                  <ReportsScreen
                    user={user}
                    onImportBackup={handleImportFile}
                    onNotify={showToast}
                  />
                )}

                {screen === 'settings' && (
                  <SettingsScreen
                    user={user}
                    isDark={isDark}
                    accentTheme={accentTheme}
                    onToggleDark={handleToggleDark}
                    onChangeAccentTheme={handleChangeAccentTheme}
                    onUpdateUser={handleUpdateUser}
                    onRequestLogout={() => setLogoutModalOpen(true)}
                    onNotify={showToast}
                  />
                )}

                {screen === 'hub' && (
                  <OptionsHubScreen
                    user={user}
                    isDark={isDark}
                    accentTheme={accentTheme}
                    onToggleDark={handleToggleDark}
                    onChangeAccentTheme={handleChangeAccentTheme}
                    onNavigate={setScreen}
                    onExportPdf={handleQuickExportPdf}
                    onExportJson={handleQuickExportJson}
                    onRequestLogout={() => setLogoutModalOpen(true)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Mobile Apple Liquid Glass Floating Pill */}
      <LiquidGlassTabBar
        tabs={mobileTabs}
        activeTabId={SUB_HUB_SCREENS.includes(screen) ? 'hub' : screen}
        onSelect={setScreen}
      />

      {/* Modals */}
      <LogModal
        isOpen={logModalOpen}
        user={user}
        editingLog={editingLog}
        presetDateStr={presetDateStr}
        onSave={handleSaveLog}
        onClose={() => {
          setLogModalOpen(false);
          setEditingLog(null);
          setPresetDateStr(null);
        }}
        onNotify={showToast}
      />

      <ConfirmModal
        isOpen={deleteTargetFecha !== null}
        title="¿Eliminar registro?"
        description={`¿Estás seguro que deseas eliminar el registro del ${deleteTargetFecha || ''}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetFecha(null)}
      />

      <ConfirmModal
        isOpen={logoutModalOpen}
        title="Cerrar sesión"
        description="¿Estás seguro que deseas cerrar sesión? Esto borrará los datos guardados en este navegador."
        confirmLabel="Confirmar"
        destructive
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutModalOpen(false)}
      />

      <ConfirmModal
        isOpen={pendingImportUser !== null}
        title="Importar datos"
        description={
          pendingImportUser
            ? `Se importarán los datos de ${pendingImportUser.nombre} ${pendingImportUser.apellido} (${pendingImportUser.registros.length} registros). Esto reemplazará tus datos actuales.`
            : ''
        }
        confirmLabel="Continuar"
        onConfirm={() => {
          if (pendingImportUser) {
            handleUpdateUser(pendingImportUser);
            setPendingImportUser(null);
            showToast('Datos importados correctamente.', 'success');
          }
        }}
        onCancel={() => setPendingImportUser(null)}
      />

      <CelebrationOverlay
        celebration={celebration}
        onDismiss={() => setCelebration(null)}
      />
      <Toast toast={toast} />
      <OfflineIndicator />
    </div>
    </MotionConfig>
  );
}
