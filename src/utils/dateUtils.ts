import type { DailyLog, InternshipUser } from '../types/internship';

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const DAY_NAMES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export const DAY_SHORT_NAMES = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

export const MOTIVATIONAL_QUOTES = [
  'El éxito es la suma de pequeños esfuerzos repetidos día tras día.',
  'La mejor forma de predecir el futuro es creándolo.',
  'Cada jornada de pasantía te acerca a tu meta profesional.',
  'La disciplina es el puente entre metas y logros.',
  'No cuentes las horas, haz que cada hora cuente.',
];

export const ACTIVITY_TEMPLATES = [
  'Soporte técnico y atención de incidencias',
  'Documentación y actualización de reportes',
  'Reunión de seguimiento con el equipo',
  'Desarrollo y pruebas de tareas asignadas',
  'Revisión y organización de archivos',
];

export const EXCUSE_TEMPLATES = [
  'Reposo médico con justificante',
  'Consulta médica programada',
  'Complicación de salud',
  'Permiso justificado por trámite académico',
];

export const HOLIDAY_TEMPLATES = [
  'Feriado nacional',
  'Asueto institucional',
  'Feriado local o conmemorativo',
  'Día festivo no laborable',
];

export function isExcusedLog(log: Pick<DailyLog, 'status'>): boolean {
  return log.status === 'excused';
}

export function isHolidayLog(log: Pick<DailyLog, 'status'>): boolean {
  return log.status === 'holiday';
}

export function isNonWorkingLog(log: Pick<DailyLog, 'status'>): boolean {
  return log.status === 'excused' || log.status === 'holiday';
}

const USER_STORAGE_KEY = 'nande_user_v2';
const DARK_MODE_STORAGE_KEY = 'nande_dark_mode';

export function formatDateToDMY(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function parseDMYToDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('/').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [day, month, year] = parts;
  const parsed = new Date(year, month - 1, day);
  parsed.setHours(0, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function formatLongDate(date: Date): string {
  const dayName = DAY_NAMES[date.getDay()];
  const day = date.getDate();
  const monthName = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName}, ${day} de ${monthName.toLowerCase()} de ${year}`;
}

export function formatShortReadableDate(dateStr: string): string {
  const parsed = parseDMYToDate(dateStr);
  if (!parsed) return dateStr;
  const dayName = DAY_NAMES[parsed.getDay()];
  const day = parsed.getDate();
  const monthName = MONTH_NAMES[parsed.getMonth()];
  return `${dayName}, ${day} de ${monthName.toLowerCase()}`;
}

export function sortLogsDescending(logs: DailyLog[]): DailyLog[] {
  return [...logs].sort((a, b) => {
    const da = parseDMYToDate(a.fecha)?.getTime() ?? 0;
    const db = parseDMYToDate(b.fecha)?.getTime() ?? 0;
    return db - da;
  });
}

export function sortLogsAscending(logs: DailyLog[]): DailyLog[] {
  return [...logs].sort((a, b) => {
    const da = parseDMYToDate(a.fecha)?.getTime() ?? 0;
    const db = parseDMYToDate(b.fecha)?.getTime() ?? 0;
    return da - db;
  });
}

export interface ProjectionResult {
  completedHours: number;
  remainingHours: number;
  progressPercent: number;
  estimatedDaysRemaining: number | null;
  projectedFinishText: string;
  isCompleted: boolean;
}

export function calculateProjection(user: InternshipUser): ProjectionResult {
  const completedHours = user.registros.reduce(
    (acc, item) => acc + (isNonWorkingLog(item) ? 0 : Number(item.horas) || 0),
    0
  );
  const total = Math.max(user.totalHours || 0, 1);
  const remainingHours = Math.max(0, user.totalHours - completedHours);
  const progressPercent = Math.min(
    100,
    Math.round((completedHours / total) * 100)
  );

  if (remainingHours <= 0) {
    return {
      completedHours,
      remainingHours: 0,
      progressPercent: 100,
      estimatedDaysRemaining: 0,
      projectedFinishText: 'Meta alcanzada',
      isCompleted: true,
    };
  }

  if (user.dailyMax <= 0 || user.diasLaborales.length === 0) {
    return {
      completedHours,
      remainingHours,
      progressPercent,
      estimatedDaysRemaining: null,
      projectedFinishText: 'Configura tus días laborales',
      isCompleted: false,
    };
  }

  const estimatedDaysRemaining = Math.ceil(remainingHours / user.dailyMax);
  const projected = new Date();
  projected.setHours(0, 0, 0, 0);

  let workingDaysCounted = 0;
  let guard = 0;
  while (workingDaysCounted < estimatedDaysRemaining && guard < 3650) {
    projected.setDate(projected.getDate() + 1);
    if (user.diasLaborales.includes(projected.getDay())) {
      workingDaysCounted++;
    }
    guard++;
  }

  return {
    completedHours,
    remainingHours,
    progressPercent,
    estimatedDaysRemaining,
    projectedFinishText: `${projected.getDate()} de ${MONTH_NAMES[projected.getMonth()].toLowerCase()} de ${projected.getFullYear()}`,
    isCompleted: false,
  };
}

export function loadStoredUser(): InternshipUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<InternshipUser>;
    if (!parsed || typeof parsed.nombre !== 'string') return null;

    const registros: DailyLog[] = Array.isArray(parsed.registros)
      ? parsed.registros
          .filter((r) => r && typeof r.fecha === 'string' && typeof r.horas === 'number')
          .map((r) => {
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
          })
      : [];

    return {
      nombre: parsed.nombre,
      apellido: parsed.apellido || '',
      fechaInicio: parsed.fechaInicio || formatDateToDMY(new Date()),
      totalHours: Number(parsed.totalHours) || 240,
      dailyMax: Number(parsed.dailyMax) || 6,
      diasLaborales: Array.isArray(parsed.diasLaborales) ? parsed.diasLaborales : [1, 2, 3, 4, 5],
      registros,
    };
  } catch {
    return null;
  }
}

export function saveStoredUser(user: InternshipUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function loadDarkMode(): boolean {
  return localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true';
}

export function saveDarkMode(isDark: boolean): void {
  localStorage.setItem(DARK_MODE_STORAGE_KEY, String(isDark));
}

export function isDateEligibleForLog(
  date: Date,
  user: InternshipUser | null
): { eligible: boolean; reason?: string } {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (normalized > today) {
    return { eligible: false, reason: 'No puedes registrar fechas futuras' };
  }

  if (user?.fechaInicio) {
    const start = parseDMYToDate(user.fechaInicio);
    if (start && normalized < start) {
      return { eligible: false, reason: 'Anterior al inicio de pasantía' };
    }
  }

  if (user && user.diasLaborales.length > 0 && !user.diasLaborales.includes(normalized.getDay())) {
    return { eligible: false, reason: 'Día marcado como no laboral' };
  }

  return { eligible: true };
}
