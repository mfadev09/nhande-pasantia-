import React, { useMemo, useRef, useState } from 'react';
import { Download, FileText, Printer, ShieldCheck, Upload } from 'lucide-react';
import type { InternshipUser } from '../types/internship';
import {
  calculateProjection,
  isExcusedLog,
  isHolidayLog,
  isNonWorkingLog,
} from '../utils/dateUtils';
import { generateInternshipPDF } from '../utils/pdfExport';

interface ReportsScreenProps {
  user: InternshipUser;
  onImportBackup: (file: File) => void;
  onNotify: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  user,
  onImportBackup,
  onNotify,
}) => {
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projection = useMemo(() => calculateProjection(user), [user]);

  const excusedCount = useMemo(
    () => user.registros.filter((r) => isExcusedLog(r)).length,
    [user.registros]
  );
  const holidayCount = useMemo(
    () => user.registros.filter((r) => isHolidayLog(r)).length,
    [user.registros]
  );
  const workedCount = useMemo(
    () => user.registros.filter((r) => !isNonWorkingLog(r)).length,
    [user.registros]
  );

  const logsWithDescriptions = useMemo(
    () =>
      user.registros.filter(
        (r) => r.descripcion && r.descripcion.trim().length > 0
      ).length,
    [user.registros]
  );

  const handleGeneratePdf = () => {
    try {
      setIsExportingPdf(true);
      generateInternshipPDF(user);
      onNotify('Descarga del informe finalizada.', 'success');
    } catch {
      onNotify('Error al generar PDF.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(user, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanName = user.nombre.trim().replace(/\s+/g, '_') || 'usuario';
    link.download = `backup_pasantia_${cleanName}_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify('Copia de seguridad descargada.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-medium text-zinc-900 dark:text-zinc-50 leading-tight">
          Informes y Respaldo
        </h1>
        <p className="text-[14px] text-zinc-500 dark:text-zinc-400 mt-1">
          Genera tu documento oficial en PDF o administra copias de seguridad locales.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PDF Report Card */}
        <div className="lg:col-span-7 rounded-[30px] ios-surface p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl accent-grad-br text-white ios-btn-depth flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[17px] font-medium text-zinc-900 dark:text-zinc-50">
                  Informe Formal A4 en PDF
                </h2>
                <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
                  Listo para presentar y firmar por el alumno y supervisor
                </p>
              </div>
            </div>
          </div>

          {/* Summary metadata list in Apple grouped style */}
          <div className="rounded-2xl ios-well divide-y divide-zinc-200/60 dark:divide-white/8 text-sm">
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Pasante</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {user.nombre} {user.apellido}
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between">
              <span className="text-zinc-500 dark:text-zinc-400">Horas acumuladas</span>
              <span className="font-semibold accent-strong font-mono-num">
                {projection.completedHours} / {user.totalHours} h
              </span>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-zinc-500 dark:text-zinc-400">Jornadas incluidas</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-mono-num text-right">
                {excusedCount > 0 || holidayCount > 0 ? (
                  <>
                    {workedCount} días
                    {excusedCount > 0 && (
                      <>
                        {' '}
                        ·{' '}
                        <span className="text-amber-600 dark:text-amber-400">
                          {excusedCount} reposo
                        </span>
                      </>
                    )}
                    {holidayCount > 0 && (
                      <>
                        {' '}
                        ·{' '}
                        <span className="text-violet-600 dark:text-violet-400">
                          {holidayCount} festivo
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  `${user.registros.length} días`
                )}{' '}
                ({logsWithDescriptions} con descripción)
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isExportingPdf}
            onClick={handleGeneratePdf}
            className="w-full min-h-[48px] px-5 rounded-2xl accent-grad text-white text-sm font-medium flex items-center justify-center gap-2.5 ios-btn-depth hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            <Printer className="w-4 h-4" />
            <span>{isExportingPdf ? 'Generando PDF...' : 'Descargar Informe PDF'}</span>
          </button>
        </div>

        {/* JSON Backup Card */}
        <div className="lg:col-span-5 rounded-[30px] ios-surface p-6 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl ios-well text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-medium text-zinc-900 dark:text-zinc-50">
                Copia de Seguridad
              </h2>
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
                Respalda o transfiere tus datos entre dispositivos
              </p>
            </div>
          </div>

          <p className="text-[13px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Tus registros de horas y actividades se guardan localmente en tu navegador. Descarga un
            archivo <span className="font-mono-num font-semibold">.json</span> periódicamente para
            no perder tu historial.
          </p>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="w-full min-h-[46px] px-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium flex items-center justify-center gap-2 shadow-[0_8px_18px_rgba(15,23,42,0.16)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar respaldo (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[46px] px-4 rounded-2xl ios-btn-secondary text-zinc-800 dark:text-zinc-200 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Importar respaldo (.json)</span>
            </button>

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
        </div>
      </div>
    </div>
  );
};
