export type LogStatus = 'worked' | 'excused' | 'holiday';

export interface DailyLog {
  fecha: string; // DD/MM/YYYY
  horas: number;
  descripcion?: string;
  status?: LogStatus;
}

export interface InternshipUser {
  nombre: string;
  apellido: string;
  fechaInicio: string; // DD/MM/YYYY
  totalHours: number;
  dailyMax: number;
  diasLaborales: number[]; // 0 = Domingo ... 6 = Sabado
  registros: DailyLog[];
}

export type AppScreen =
  | 'home'
  | 'calendar'
  | 'activities'
  | 'achievements'
  | 'reports'
  | 'settings'
  | 'hub';

export type AccentTheme = 'original' | 'ocean' | 'forest' | 'minimal';

export interface ToastState {
  id: number;
  message: string;
  type: 'info' | 'success' | 'error';
}
