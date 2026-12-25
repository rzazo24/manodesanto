/** Día del caso #1. No se puede cambiar una vez publicado el juego. */
export const FECHA_CASO_1 = '2027-01-01';

const MS_DIA = 86_400_000;

const formato = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Madrid',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Fecha de calendario en Madrid, como AAAA-MM-DD, para un instante dado. */
export function fechaMadrid(instante: Date): string {
  const p = Object.fromEntries(formato.formatToParts(instante).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Días de calendario desde 1970. No depende de husos ni de cambios de hora. */
function diaAbsoluto(fecha: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) throw new Error(`Fecha no válida: ${fecha}`);
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (new Date(ms).toISOString().slice(0, 10) !== fecha) throw new Error(`Fecha no válida: ${fecha}`);
  return ms / MS_DIA;
}

export function numeroDeCaso(fecha: string): number {
  return diaAbsoluto(fecha) - diaAbsoluto(FECHA_CASO_1) + 1;
}

export function sumarDias(fecha: string, dias: number): string {
  return new Date((diaAbsoluto(fecha) + dias) * MS_DIA).toISOString().slice(0, 10);
}
