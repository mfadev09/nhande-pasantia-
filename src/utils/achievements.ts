import type { DailyLog, InternshipUser } from '../types/internship';
import { calculateProjection, formatDateToDMY, isNonWorkingLog } from './dateUtils';

export interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  category: 'Progreso' | 'Hábito';
  unlocked: boolean;
  progressPercent: number;
  currentLabel: string;
  targetLabel: string;
  remainingLabel: string;
  accentGradient: string;
}

export interface AchievementsSummary {
  items: AchievementItem[];
  unlockedCount: number;
  totalCount: number;
  completionPercent: number;
  nextMilestone: AchievementItem | null;
  workdayStreak: number;
  avgHours: string;
  documentedCount: number;
  totalLogs: number;
}

export function computeWorkdayStreak(user: InternshipUser): number {
  if (user.registros.length === 0) return 0;

  const logByDate = new Map<string, DailyLog>();
  user.registros.forEach((r) => logByDate.set(r.fecha, r));
  const workdays =
    user.diasLaborales.length > 0 ? user.diasLaborales : [1, 2, 3, 4, 5];

  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  // If today is a workday and not yet logged, start checking from yesterday
  const todayStr = formatDateToDMY(cursor);
  if (workdays.includes(cursor.getDay()) && !logByDate.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const dayOfWeek = cursor.getDay();
    if (workdays.includes(dayOfWeek)) {
      const dateStr = formatDateToDMY(cursor);
      const entry = logByDate.get(dateStr);
      if (!entry) {
        break;
      }
      if (!isNonWorkingLog(entry)) {
        streak++;
      }
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function computeAchievements(user: InternshipUser): AchievementsSummary {
  const projection = calculateProjection(user);
  const completed = projection.completedHours;
  const workedLogs = user.registros.filter((r) => !isNonWorkingLog(r));
  const total = Math.max(1, user.totalHours);
  const totalLogs = workedLogs.length;
  const documentedCount = workedLogs.filter(
    (r) => r.descripcion && r.descripcion.trim().length > 0
  ).length;
  const avgHours = totalLogs > 0 ? (completed / totalLogs).toFixed(1) : '0';
  const workdayStreak = computeWorkdayStreak(user);

  const quarterTarget = Math.max(1, Math.round(total * 0.25));
  const halfTarget = Math.max(1, Math.round(total * 0.5));
  const threeQuarterTarget = Math.max(1, Math.round(total * 0.75));

  const items: AchievementItem[] = [
    {
      id: 'start',
      title: 'Primer paso',
      desc: 'Registra tu primera jornada de pasantía.',
      category: 'Hábito',
      unlocked: completed > 0,
      progressPercent: completed > 0 ? 100 : 0,
      currentLabel: `${completed}h`,
      targetLabel: '1+ hora',
      remainingLabel:
        completed > 0
          ? 'Primera jornada registrada'
          : 'Registra al menos una jornada para desbloquear',
      accentGradient: 'from-[#5b6cf9] to-[#7c5dfa]',
    },
    {
      id: 'quarter',
      title: '25% del camino',
      desc: 'Alcanza la primera cuarta parte de tus horas.',
      category: 'Progreso',
      unlocked: projection.progressPercent >= 25,
      progressPercent: Math.min(100, Math.round((completed / quarterTarget) * 100)),
      currentLabel: `${Math.min(completed, quarterTarget)}h`,
      targetLabel: `${quarterTarget}h`,
      remainingLabel:
        projection.progressPercent >= 25
          ? 'Primer cuarto de meta completado'
          : `Faltan ${Math.max(0, quarterTarget - completed)}h para alcanzar el 25%`,
      accentGradient: 'from-[#6366f1] to-[#a22fa6]',
    },
    {
      id: 'half',
      title: 'Mitad de meta',
      desc: 'Supera el 50% del total de horas solicitadas.',
      category: 'Progreso',
      unlocked: projection.progressPercent >= 50,
      progressPercent: Math.min(100, Math.round((completed / halfTarget) * 100)),
      currentLabel: `${Math.min(completed, halfTarget)}h`,
      targetLabel: `${halfTarget}h`,
      remainingLabel:
        projection.progressPercent >= 50
          ? 'Ya superaste la mitad de tu pasantía'
          : `Faltan ${Math.max(0, halfTarget - completed)}h para llegar a la mitad`,
      accentGradient: 'from-[#8b5cf6] to-[#c026d3]',
    },
    {
      id: 'three-quarters',
      title: 'Recta final',
      desc: 'Completa tres cuartas partes de tu carga horaria.',
      category: 'Progreso',
      unlocked: projection.progressPercent >= 75,
      progressPercent: Math.min(
        100,
        Math.round((completed / threeQuarterTarget) * 100)
      ),
      currentLabel: `${Math.min(completed, threeQuarterTarget)}h`,
      targetLabel: `${threeQuarterTarget}h`,
      remainingLabel:
        projection.progressPercent >= 75
          ? 'Entraste en el tramo final de cierre'
          : `Faltan ${Math.max(0, threeQuarterTarget - completed)}h para el 75%`,
      accentGradient: 'from-[#a22fa6] to-[#d4145a]',
    },
    {
      id: 'constancy',
      title: 'Constancia',
      desc: 'Completa al menos 5 jornadas registradas.',
      category: 'Hábito',
      unlocked: totalLogs >= 5,
      progressPercent: Math.min(100, Math.round((totalLogs / 5) * 100)),
      currentLabel: `${Math.min(totalLogs, 5)} días`,
      targetLabel: '5 días',
      remainingLabel:
        totalLogs >= 5
          ? 'Hábito de registro consolidado'
          : `Registra ${Math.max(0, 5 - totalLogs)} jornada${5 - totalLogs === 1 ? '' : 's'} más`,
      accentGradient: 'from-[#ec4899] to-[#f43f5e]',
    },
    {
      id: 'goal',
      title: 'Meta cumplida',
      desc: 'Completa el 100% de las horas requeridas.',
      category: 'Progreso',
      unlocked: projection.progressPercent >= 100,
      progressPercent: Math.min(100, Math.round((completed / total) * 100)),
      currentLabel: `${Math.min(completed, total)}h`,
      targetLabel: `${total}h`,
      remainingLabel:
        projection.progressPercent >= 100
          ? 'Totalidad de horas completadas'
          : `Faltan ${Math.max(0, total - completed)}h para completar tu meta`,
      accentGradient: 'from-[#5b6cf9] via-[#a22fa6] to-[#d4145a]',
    },
  ];

  const unlockedCount = items.filter((m) => m.unlocked).length;
  const totalCount = items.length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);
  const nextMilestone = items.find((m) => !m.unlocked) || null;

  return {
    items,
    unlockedCount,
    totalCount,
    completionPercent,
    nextMilestone,
    workdayStreak,
    avgHours,
    documentedCount,
    totalLogs,
  };
}
