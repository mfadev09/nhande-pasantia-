import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Check, LogOut, Moon, Palette, Save, Sun } from 'lucide-react';
import type { AccentTheme, InternshipUser } from '../types/internship';
import { DAY_NAMES } from '../utils/dateUtils';
import { ACCENT_THEME_OPTIONS } from '../utils/theme';
import { DatePickerModal } from './DatePickerModal';

interface SettingsScreenProps {
  user: InternshipUser;
  isDark: boolean;
  accentTheme: AccentTheme;
  onToggleDark: () => void;
  onChangeAccentTheme: (theme: AccentTheme) => void;
  onUpdateUser: (updated: InternshipUser) => void;
  onRequestLogout: () => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

const WEEK_DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 0];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  user,
  isDark,
  accentTheme,
  onToggleDark,
  onChangeAccentTheme,
  onUpdateUser,
  onRequestLogout,
  onNotify,
}) => {
  const [nombre, setNombre] = useState(user.nombre);
  const [apellido, setApellido] = useState(user.apellido);
  const [fechaInicio, setFechaInicio] = useState(user.fechaInicio);
  const [totalHours, setTotalHours] = useState(String(user.totalHours));
  const [dailyMax, setDailyMax] = useState(String(user.dailyMax));
  const [diasLaborales, setDiasLaborales] = useState<number[]>(user.diasLaborales);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    setNombre(user.nombre);
    setApellido(user.apellido);
    setFechaInicio(user.fechaInicio);
    setTotalHours(String(user.totalHours));
    setDailyMax(String(user.dailyMax));
    setDiasLaborales(user.diasLaborales);
  }, [user]);

  const toggleDay = (dayIdx: number) => {
    setDiasLaborales((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(totalHours);
    const daily = Number(dailyMax);

    if (!nombre.trim() || !apellido.trim()) {
      onNotify('Nombre y apellido son obligatorios.', 'error');
      return;
    }
    if (!total || Number.isNaN(total) || total <= 0) {
      onNotify('Ingresa una meta válida de horas.', 'error');
      return;
    }
    if (!daily || Number.isNaN(daily) || daily <= 0 || daily > 24) {
      onNotify('Ingresa un máximo diario válido (1 a 24h).', 'error');
      return;
    }
    if (diasLaborales.length === 0) {
      onNotify('Elige al menos un día laboral.', 'error');
      return;
    }

    onUpdateUser({
      ...user,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaInicio,
      totalHours: Math.round(total),
      dailyMax: daily,
      diasLaborales,
    });
    onNotify('Ajustes guardados.', 'success');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
          Ajustes
        </h1>
        <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
          Personaliza la apariencia, tus datos y los parámetros de tu pasantía.
        </p>
      </div>

      {/* Grouped Section: Apariencia */}
      <section aria-labelledby="settings-appearance">
        <h2
          id="settings-appearance"
          className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 px-1 mb-2"
        >
          Apariencia
        </h2>
        <div className="rounded-[26px] ios-surface divide-y divide-zinc-200/60 dark:divide-white/8">
          <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl ios-well flex items-center justify-center text-zinc-700 dark:text-zinc-200">
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50">
                  Modo Oscuro
                </p>
                <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
                  {isDark ? 'Tema oscuro activado' : 'Tema claro activado'}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              onClick={onToggleDark}
              aria-label="Alternar modo oscuro"
              className={`w-[50px] h-[30px] p-0.5 rounded-full transition-colors cursor-pointer flex items-center shrink-0 ${
                isDark ? 'accent-bg-solid justify-end' : 'bg-zinc-300/90 dark:bg-zinc-700 justify-start'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className="w-6 h-6 rounded-full bg-white shadow-sm block"
              />
            </button>
          </div>

          <div className="px-4 sm:px-5 py-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl ios-well flex items-center justify-center text-zinc-700 dark:text-zinc-200">
                <Palette className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50">
                  Tema de color
                </p>
                <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
                  Elige la paleta principal de acentos y degradados
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Tema de color"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-0.5"
            >
              {ACCENT_THEME_OPTIONS.map((opt) => {
                const active = accentTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeAccentTheme(opt.id)}
                    className={`min-h-[68px] p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      active
                        ? 'accent-soft-selected'
                        : 'ios-btn-secondary border-transparent text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    <span
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${opt.swatchStart}, ${opt.swatchEnd})`,
                      }}
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-xs ring-1 ring-black/10 dark:ring-white/20"
                    >
                      {active && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-medium leading-tight truncate">
                        {opt.label}
                      </span>
                      <span className="block text-[11.5px] text-zinc-500 dark:text-zinc-400 leading-tight mt-0.5 truncate">
                        {opt.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Grouped Section: Datos y Parámetros */}
      <form onSubmit={handleSaveSettings} className="space-y-4">
        <h2 className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 px-1">
          Datos del pasante y pasantía
        </h2>

        <div className="rounded-[28px] ios-surface divide-y divide-zinc-200/60 dark:divide-white/8">
          <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-nombre"
                className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
              >
                Nombres
              </label>
              <input
                id="set-nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-medium"
              />
            </div>
            <div>
              <label
                htmlFor="set-apellido"
                className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
              >
                Apellidos
              </label>
              <input
                id="set-apellido"
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-medium"
              />
            </div>
          </div>

          <div className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Fecha de inicio
              </label>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-left text-sm font-medium text-zinc-900 dark:text-zinc-100 flex items-center justify-between cursor-pointer"
              >
                <span className="font-mono-num">{fechaInicio}</span>
                <CalendarIcon className="w-4 h-4 accent-text" />
              </button>
            </div>

            <div>
              <label
                htmlFor="set-total"
                className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
              >
                Horas solicitadas
              </label>
              <input
                id="set-total"
                type="number"
                min="1"
                value={totalHours}
                onChange={(e) => setTotalHours(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-semibold font-mono-num"
              />
            </div>

            <div>
              <label
                htmlFor="set-daily"
                className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1"
              >
                Máximo diario (h)
              </label>
              <input
                id="set-daily"
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={dailyMax}
                onChange={(e) => setDailyMax(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-sm font-semibold font-mono-num"
              />
            </div>
          </div>

          <div className="p-4 sm:px-5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2.5">
              Días laborales
            </p>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAY_OPTIONS.map((dayIdx) => {
                const active = diasLaborales.includes(dayIdx);
                return (
                  <button
                    key={dayIdx}
                    type="button"
                    onClick={() => toggleDay(dayIdx)}
                    className={`min-h-[38px] px-3.5 rounded-2xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'accent-grad-2 text-white ios-btn-depth'
                        : 'ios-btn-secondary text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{DAY_NAMES[dayIdx]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:px-5 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-6 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Guardar cambios</span>
            </button>
          </div>
        </div>
      </form>

      {/* Grouped Section: Cuenta */}
      <section aria-labelledby="settings-account">
        <h2
          id="settings-account"
          className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400 px-1 mb-2"
        >
          Cuenta local
        </h2>
        <div className="rounded-[26px] ios-surface px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50">
              Cerrar sesión y reiniciar datos
            </p>
            <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
              Elimina los datos guardados en este navegador
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestLogout}
            className="min-h-[40px] px-4 rounded-2xl text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-[13px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </section>

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-500 pt-2">
        &copy; {new Date().getFullYear()} Ñande Pasantía · M.F.A.
      </p>

      <DatePickerModal
        isOpen={pickerOpen}
        initialDateStr={fechaInicio}
        mode="start-date"
        user={null}
        onConfirm={(dateStr) => {
          setFechaInicio(dateStr);
          setPickerOpen(false);
        }}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
};
