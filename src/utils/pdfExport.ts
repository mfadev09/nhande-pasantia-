import { jsPDF } from 'jspdf';
import type { InternshipUser } from '../types/internship';
import {
  DAY_NAMES,
  isExcusedLog,
  isHolidayLog,
  isNonWorkingLog,
  sortLogsAscending,
} from './dateUtils';

export function generateInternshipPDF(user: InternshipUser): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const totalHoras = user.registros.reduce(
    (acc, r) => acc + (isNonWorkingLog(r) ? 0 : Number(r.horas) || 0),
    0
  );
  const excusedCount = user.registros.filter((r) => isExcusedLog(r)).length;
  const holidayCount = user.registros.filter((r) => isHolidayLog(r)).length;
  const logsOrdenados = sortLogsAscending(user.registros);
  const workingDaysText =
    user.diasLaborales.length > 0
      ? [...user.diasLaborales]
          .sort((a, b) => a - b)
          .map((d) => DAY_NAMES[d])
          .join(', ')
      : 'No definidos';

  // Header band
  doc.setFillColor(91, 108, 249);
  doc.rect(margin, y, contentWidth, 2, 'F');
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(24, 24, 27);
  doc.text('Informe de Pasantía', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(113, 113, 122);
  doc.text('Ñande Pasantía · Registro de Horas y Actividades', pageWidth - margin, y, {
    align: 'right',
  });
  y += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(162, 47, 166);
  doc.text(`${user.nombre} ${user.apellido}`, margin, y);
  y += 8;

  // Metadata summary box
  doc.setFillColor(248, 248, 250);
  doc.setDrawColor(228, 228, 231);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(63, 63, 70);
  doc.setFont('helvetica', 'bold');
  doc.text('Fecha de inicio:', margin + 4, y + 7);
  doc.text('Horas acumuladas:', margin + 4, y + 14);
  doc.text('Meta solicitada:', margin + 72, y + 7);
  doc.text('Máximo diario:', margin + 72, y + 14);
  doc.text('Días laborales:', margin + 4, y + 20);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(24, 24, 27);
  doc.text(user.fechaInicio, margin + 32, y + 7);
  doc.text(`${totalHoras} h`, margin + 36, y + 14);
  doc.text(`${user.totalHours} h`, margin + 100, y + 7);
  doc.text(`${user.dailyMax} h`, margin + 98, y + 14);
  doc.text(workingDaysText, margin + 30, y + 20);
  y += 30;

  // Table title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(24, 24, 27);
  const summaryParts = [`${logsOrdenados.length} registros`];
  if (excusedCount > 0) summaryParts.push(`${excusedCount} reposo`);
  if (holidayCount > 0) summaryParts.push(`${holidayCount} festivo`);
  doc.text(`Detalle de Jornadas (${summaryParts.join(' · ')})`, margin, y);
  y += 5;

  const colFechaW = 28;
  const colHorasW = 26;
  const colDescW = contentWidth - colFechaW - colHorasW;

  const drawTableHeader = () => {
    doc.setFillColor(244, 244, 245);
    doc.setDrawColor(212, 212, 216);
    doc.rect(margin, y, contentWidth, 8, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(39, 39, 42);
    doc.text('Fecha', margin + 3, y + 5.5);
    doc.text('Horas', margin + colFechaW + 3, y + 5.5);
    doc.text('Actividades desarrolladas', margin + colFechaW + colHorasW + 3, y + 5.5);
    y += 8;
  };

  drawTableHeader();

  if (logsOrdenados.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(113, 113, 122);
    doc.rect(margin, y, contentWidth, 10, 'S');
    doc.text('Sin registros cargados hasta la fecha.', margin + 3, y + 6.5);
    y += 14;
  } else {
    logsOrdenados.forEach((log) => {
      const excused = isExcusedLog(log);
      const holiday = isHolidayLog(log);
      const descText =
        log.descripcion && log.descripcion.trim().length > 0
          ? log.descripcion.trim()
          : excused
            ? 'Inasistencia justificada (Reposo / Complicación)'
            : holiday
              ? 'Fecha festiva / Feriado (no laborable)'
              : 'Sin descripción registrada';
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const wrappedDesc = doc.splitTextToSize(descText, colDescW - 6) as string[];
      const rowHeight = Math.max(8, wrappedDesc.length * 4.2 + 3.6);

      if (y + rowHeight > pageHeight - 36) {
        doc.addPage();
        y = 18;
        drawTableHeader();
      }

      if (excused) {
        doc.setFillColor(255, 251, 235);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      } else if (holiday) {
        doc.setFillColor(245, 243, 255);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }

      doc.setDrawColor(228, 228, 231);
      doc.rect(margin, y, colFechaW, rowHeight, 'S');
      doc.rect(margin + colFechaW, y, colHorasW, rowHeight, 'S');
      doc.rect(margin + colFechaW + colHorasW, y, colDescW, rowHeight, 'S');

      doc.setTextColor(24, 24, 27);
      doc.text(log.fecha, margin + 3, y + 5.2);
      doc.setFont('helvetica', 'bold');
      if (excused) {
        doc.setTextColor(180, 83, 9);
        doc.text('Reposo (0h)', margin + colFechaW + 3, y + 5.2);
      } else if (holiday) {
        doc.setTextColor(109, 40, 217);
        doc.text('Festivo (0h)', margin + colFechaW + 3, y + 5.2);
      } else {
        doc.text(`${log.horas} h`, margin + colFechaW + 3, y + 5.2);
      }
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(63, 63, 70);
      doc.text(wrappedDesc, margin + colFechaW + colHorasW + 3, y + 5.2);

      y += rowHeight;
    });
  }

  y += 8;
  if (y + 34 > pageHeight - 16) {
    doc.addPage();
    y = 22;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(24, 24, 27);
  doc.text(`Total Acumulado: ${totalHoras} / ${user.totalHours} horas`, margin, y);
  y += 22;

  // Signatures
  const signWidth = 68;
  doc.setDrawColor(82, 82, 91);
  doc.line(margin, y, margin + signWidth, y);
  doc.line(pageWidth - margin - signWidth, y, pageWidth - margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(82, 82, 91);
  doc.text('Firma del Pasante', margin + signWidth / 2, y + 5, { align: 'center' });
  doc.text('Firma del Supervisor', pageWidth - margin - signWidth / 2, y + 5, {
    align: 'center',
  });

  const cleanName = `${user.nombre}_${user.apellido}`.trim().replace(/\s+/g, '_');
  doc.save(`Informe_Pasantia_${cleanName || 'Usuario'}.pdf`);
}
