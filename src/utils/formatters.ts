// ============================================================
// LluvIA - Funciones de formateo
// ============================================================

import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Formatea un numero con separador de miles (punto) y decimales (coma).
 * Sigue la convencion argentina / SI.
 *
 * @param n - Numero a formatear
 * @param decimals - Cantidad de decimales (por defecto 0)
 * @returns Cadena formateada (ej: "1.250,5")
 */
export function formatNumber(n: number, decimals: number = 0): string {
  if (!Number.isFinite(n)) return '--';
  return n.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formatea una fecha ISO a formato legible DD/MM/YYYY.
 *
 * @param date - Cadena de fecha ISO (ej: "2026-03-12T08:37:00-03:00")
 * @returns Fecha formateada (ej: "12/03/2026")
 */
export function formatDate(date: string): string {
  try {
    const parsed = parseISO(date);
    return format(parsed, 'dd/MM/yyyy', { locale: es });
  } catch {
    return date;
  }
}

/**
 * Formatea una fecha ISO a formato legible DD/MM/YYYY HH:mm.
 *
 * @param date - Cadena de fecha ISO
 * @returns Fecha y hora formateada (ej: "12/03/2026 08:37")
 */
export function formatDateTime(date: string): string {
  try {
    const parsed = parseISO(date);
    return format(parsed, 'dd/MM/yyyy HH:mm', { locale: es });
  } catch {
    return date;
  }
}

/**
 * Devuelve un texto relativo en español indicando cuanto tiempo paso.
 * Ej: "hace 3 horas", "hace 15 minutos", "hace 2 dias"
 *
 * @param date - Cadena de fecha ISO
 * @returns Texto relativo (ej: "hace 3 horas")
 */
export function getTimeAgo(date: string): string {
  try {
    const parsed = parseISO(date);
    return formatDistanceToNow(parsed, { addSuffix: true, locale: es });
  } catch {
    return date;
  }
}

/**
 * Formatea un valor de caudal con su unidad.
 *
 * @param value - Caudal en metros cubicos por segundo
 * @returns Cadena formateada (ej: "250 m3/s")
 */
export function formatCaudal(value: number): string {
  if (!Number.isFinite(value)) return '-- m3/s';
  return `${formatNumber(value, value % 1 !== 0 ? 1 : 0)} m\u00B3/s`;
}
