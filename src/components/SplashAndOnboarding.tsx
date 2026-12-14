import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { InternshipUser } from '../types/internship';
import { DAY_NAMES, formatDateToDMY } from '../utils/dateUtils';
import { DatePickerModal } from './DatePickerModal';
import { NandeLogo } from './NandeLogo';

interface SplashAndOnboardingProps {
  onComplete: (user: InternshipUser) => void;
  onImportBackup: (file: File) => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

const WEEK_DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 0];

export const SplashAndOnboarding: React.FC<SplashAndOnboardingProps> = ({
  onComplete,
  onImportBackup,
  onNotify,
}) => {
  const [phase, setPhase] = useState<'splash' | 'wizard' | 'done'>('splash');
  const [step, setStep] = useState(1);

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fechaInicio, setFechaInicio] = useState(() => formatDateToDMY(new Date()));
  const [totalHours, setTotalHours] = useState('240');
  const [dailyMax, setDailyMax] = useState('6');
  const [diasLaborales, setDiasLaborales] = useState<number[]>([1, 2, 3, 4, 5]);
  const [pickerOpen, setPickerOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleWorkingDay = (dayIndex: number) => {
    setDiasLaborales((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex]
    );
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!nombre.trim() || !apellido.trim()) {
        onNotify('Completa tu nombre y apellido para continuar.', 'error');
        return;
      }
    } else if (step === 2) {
      if (!fechaInicio) {
        onNotify('Selecciona la fecha de inicio de tu pasantía.', 'error');
        return;
      }
    } else if (step === 3) {
      const total = Number(totalHours);
      if (!total || Number.isNaN(total) || total <= 0) {
        onNotify('Ingresa una cantidad válida de horas solicitadas.', 'error');
        return;
      }
    } else if (step === 4) {
      const daily = Number(dailyMax);
      if (!daily || Number.isNaN(daily) || daily <= 0 || daily > 24) {
        onNotify('Ingresa un valor válido de horas diarias (1 a 24).', 'error');
        return;
      }
    } else if (step === 5) {
      if (diasLaborales.length === 0) {
        onNotify('Elige al menos un día laboral.', 'error');
        return;
      }
      setPhase('done');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleFinish = () => {
    onComplete({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaInicio,
      totalHours: Math.round(Number(totalHours)),
      dailyMax: Number(dailyMax),
      diasLaborales,
      registros: [],
    });
  };

  if (phase === 'splash') {
    return (
      <div className="min-h-screen flex items-center justify-center p-0 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="w-full max-w-xl min-h-screen sm:min-h-[620px] sm:rounded-[36px] accent-hero p-7 sm:p-10 text-white flex flex-col justify-between ios-hero-depth relative overflow-hidden"
        >
          {/* Ambient glass depth orbs inside hero */}
          <div
            className="absolute -top-24 -right-16 w-64 h-64 rounded-full bg-white/14 blur-2xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-indigo-300/18 blur-2xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3">
                <NandeLogo size="lg" variant="light" />
                <span className="text-[17px] font-semibold tracking-tight">
                  Ñande Pasantía
                </span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-3.5 rounded-2xl bg-white/16 hover:bg-white/24 border border-white/28 text-[12.5px] font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restaurar (.json)</span>
              </motion.button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                  e.target.value = '';
                }}
              />
            </div>

            <h1 className="text-[32px] sm:text-[38px] font-medium leading-[1.12] tracking-[-0.02em] text-balance">
              Bienvenido a Ñande Pasantía
            </h1>
            <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal text-white/85 leading-snug">
              Tu pasantía, a un toque de distancia.
            </p>

            <div className="mt-7 rounded-[24px] bg-white/12 backdrop-blur-xl border border-white/20 p-5 sm:p-6 text-[14.5px] sm:text-[15px] leading-relaxed text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
              <p>Olvídate de las planillas manuales.</p>
              <p className="mt-3">
                Organiza tus horarios diarios, documenta tus actividades, visualiza tu
                avance en el calendario y exporta tu informe oficial en segundos.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-10 flex flex-col items-center gap-3.5 pb-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setPhase('wizard')}
              className="w-full sm:w-auto min-w-[240px] min-h-[52px] px-7 rounded-2xl bg-white/95 hover:bg-white accent-on-white text-[15px] font-semibold flex items-center justify-center gap-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.22),inset_0_1px_0_#ffffff] transition-colors cursor-pointer"
            >
              <span>Comenzar configuración</span>
              <ArrowRight className="w-[18px] h-[18px] stroke-[2.2]" />
            </motion.button>
            <span className="text-[12.5px] text-white/75">
              Configuración inicial en menos de un minuto
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center p-0 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="w-full max-w-xl min-h-screen sm:min-h-[580px] sm:rounded-[36px] accent-hero p-8 sm:p-10 text-white flex flex-col justify-between ios-hero-depth relative overflow-hidden"
        >
          <div
            className="absolute -top-24 -right-14 w-56 h-56 rounded-full bg-white/14 blur-2xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="mb-7 flex items-center justify-between">
              <NandeLogo size="xl" variant="light" />
              <div className="w-11 h-11 rounded-2xl bg-white/16 border border-white/25 backdrop-blur-md flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>

            <h1 className="text-[30px] sm:text-[34px] font-medium leading-tight tracking-[-0.02em] text-balance">
              Configuración completada
            </h1>
            <p className="mt-3 text-[17px] font-medium text-white/90 leading-snug">
              Bienvenido, {nombre} {apellido}
            </p>

            <div className="mt-6 rounded-[24px] bg-white/12 backdrop-blur-xl border border-white/20 p-5 space-y-2.5 text-[14.5px] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
              <div className="flex items-center justify-between">
                <span className="text-white/75">Meta de pasantía</span>
                <span className="font-semibold font-mono-num">{totalHours} horas</span>
              </div>
              <div className="h-px bg-white/14" />
              <div className="flex items-center justify-between">
                <span className="text-white/75">Tope por jornada</span>
                <span className="font-semibold font-mono-num">{dailyMax} horas / día</span>
              </div>
              <div className="h-px bg-white/14" />
              <div className="flex items-center justify-between">
                <span className="text-white/75">Fecha de inicio</span>
                <span className="font-semibold font-mono-num">{fechaInicio}</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleFinish}
              className="w-full min-h-[52px] rounded-2xl bg-white/95 hover:bg-white accent-on-white text-[15.5px] font-semibold shadow-[0_14px_30px_rgba(0,0,0,0.22)] transition-colors cursor-pointer"
            >
              Entrar a mi tablero
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-0 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="w-full max-w-xl min-h-screen sm:min-h-[620px] sm:rounded-[36px] ios-surface overflow-hidden flex flex-col"
      >
        {/* Signature Translucent Gradient Header */}
        <header className="accent-hero min-h-[144px] px-6 sm:px-8 pt-6 pb-8 flex flex-col justify-between shrink-0 relative overflow-hidden">
          <div
            className="absolute -top-16 -right-10 w-44 h-44 rounded-full bg-white/14 blur-xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Step Progress Track */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <span className="text-[12.5px] font-medium text-white/85 font-mono-num">
              Paso {step} de 5
            </span>
            <div className="w-32 h-1.5 rounded-full bg-black/22 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.65)]"
                initial={false}
                animate={{ width: `${(step / 5) * 100}%` }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              />
            </div>
          </div>

          <div className="relative z-10 text-right text-white mt-3">
            <h1 className="text-[21px] sm:text-[23px] font-medium leading-tight tracking-[-0.015em]">
              Configura tu pasantía
            </h1>
          </div>
        </header>

        {/* Overlapping Squircle Logo Card */}
        <div className="-mt-11 ml-6 sm:ml-8 mb-2 w-21 h-21 rounded-[24px] ios-surface flex items-center justify-center p-2.5 relative z-10">
          <NandeLogo size="lg" />
        </div>

        {/* Form Body */}
        <div className="flex-1 px-6 sm:px-8 pt-2 pb-8 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col"
            >
              {step === 1 && (
                <>
                  <h2 className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                    Completa tus datos personales
                  </h2>
                  <p className="mt-1 text-[13.5px] text-zinc-500 dark:text-zinc-400">
                    Aparecerán en tu tablero y en el encabezado de tus informes PDF.
                  </p>
                  <div className="h-px w-full bg-zinc-200/70 dark:bg-white/10 mt-4 mb-6" />
                  <div className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="onb-nombre"
                        className="block text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5"
                      >
                        Nombres
                      </label>
                      <input
                        id="onb-nombre"
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej: Milciades"
                        className="w-full min-h-[48px] px-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-[14.5px]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="onb-apellido"
                        className="block text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5"
                      >
                        Apellidos
                      </label>
                      <input
                        id="onb-apellido"
                        type="text"
                        value={apellido}
                        onChange={(e) => setApellido(e.target.value)}
                        placeholder="Ej: Fernández"
                        className="w-full min-h-[48px] px-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 text-[14.5px]"
                      />
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                    ¿Cuándo comienza tu pasantía?
                  </h2>
                  <p className="mt-1 text-[13.5px] text-zinc-500 dark:text-zinc-400">
                    Define la fecha oficial de inicio para calcular tus proyecciones.
                  </p>
                  <div className="h-px w-full bg-zinc-200/70 dark:bg-white/10 mt-4 mb-6" />
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="w-full min-h-[50px] px-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 text-[14.5px] flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-mono-num">
                      {fechaInicio || 'Seleccionar Fecha'}
                    </span>
                    <CalendarIcon className="w-4 h-4 accent-text" />
                  </button>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                    ¿Cuántas horas solicita tu institución?
                  </h2>
                  <p className="mt-1 text-[13.5px] text-zinc-500 dark:text-zinc-400">
                    Podrás ajustar esta meta más adelante desde Ajustes.
                  </p>
                  <div className="h-px w-full bg-zinc-200/70 dark:bg-white/10 mt-4 mb-6" />
                  <input
                    type="number"
                    min="1"
                    value={totalHours}
                    onChange={(e) => setTotalHours(e.target.value)}
                    placeholder="Ej: 240"
                    className="w-full min-h-[50px] px-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-[15px] font-mono-num"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['120', '180', '240', '300'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTotalHours(preset)}
                        className={`min-h-[36px] px-3.5 rounded-xl text-[13px] font-medium font-mono-num transition-all cursor-pointer ${
                          totalHours === preset
                            ? 'accent-grad-2 text-white ios-btn-depth'
                            : 'ios-btn-secondary text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        {preset}h
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                    ¿Cuál es tu máximo de horas por día?
                  </h2>
                  <p className="mt-1 text-[13.5px] text-zinc-500 dark:text-zinc-400">
                    Se usará como límite diario y valor predeterminado al registrar.
                  </p>
                  <div className="h-px w-full bg-zinc-200/70 dark:bg-white/10 mt-4 mb-6" />
                  <input
                    type="number"
                    min="1"
                    max="24"
                    step="0.5"
                    value={dailyMax}
                    onChange={(e) => setDailyMax(e.target.value)}
                    placeholder="Ej: 4, 6, 8 horas"
                    className="w-full min-h-[50px] px-4 rounded-2xl ios-input text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-[15px] font-mono-num"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['4', '6', '8'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDailyMax(preset)}
                        className={`min-h-[36px] px-3.5 rounded-xl text-[13px] font-medium font-mono-num transition-all cursor-pointer ${
                          dailyMax === preset
                            ? 'accent-grad-2 text-white ios-btn-depth'
                            : 'ios-btn-secondary text-zinc-700 dark:text-zinc-200'
                        }`}
                      >
                        {preset}h / día
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 5 && (
                <>
                  <h2 className="text-[20px] font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                    Selecciona tus días laborales
                  </h2>
                  <p className="mt-1 text-[13.5px] text-zinc-500 dark:text-zinc-400">
                    Habilita los días en los que asistes normalmente a la pasantía.
                  </p>
                  <div className="h-px w-full bg-zinc-200/70 dark:bg-white/10 mt-4 mb-5" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {WEEK_DAY_OPTIONS.map((dayIdx) => {
                      const checked = diasLaborales.includes(dayIdx);
                      return (
                        <button
                          key={dayIdx}
                          type="button"
                          onClick={() => toggleWorkingDay(dayIdx)}
                          className={`min-h-[44px] px-4 rounded-2xl text-[14px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                            checked
                              ? 'accent-soft-selected border shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                              : 'ios-btn-secondary text-zinc-700 dark:text-zinc-200'
                          }`}
                        >
                          <span>{DAY_NAMES[dayIdx]}</span>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                              checked
                                ? 'accent-grad-br text-white'
                                : 'border border-zinc-400/70 dark:border-zinc-500'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.2]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 pt-4 border-t border-zinc-200/60 dark:border-white/10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (step === 1 ? setPhase('splash') : setStep((s) => s - 1))}
              className="min-h-[46px] px-5 rounded-2xl ios-btn-secondary text-[14px] font-medium text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Atrás</span>
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleNextStep}
              className="flex-1 max-w-[220px] min-h-[48px] px-6 rounded-2xl accent-grad text-white text-[14.5px] font-medium ios-btn-depth hover:opacity-95 transition-opacity cursor-pointer"
            >
              {step === 5 ? 'Finalizar' : 'Siguiente'}
            </motion.button>
          </div>
        </div>
      </motion.div>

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
