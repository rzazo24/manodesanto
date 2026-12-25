import { resolver } from './solver.ts';
import { soluciones } from './soluciones.ts';
import { type Pista, LUGAR, SOSPECHOSO, VENENO, miembros } from './tipos.ts';

export const PISTAS_LOGICAS = 4;
export const MAX_DIRECTAS = 1;

type ConHechos = Pick<Pista, 'hechos'>;

/** ¿Coloca un ✓ ella sola en una cuadrícula vacía? */
export const daMarcaDirecta = (p: ConHechos): boolean =>
  resolver([p]).pasos.some((paso) => paso.hecho.valor);

/** ¿Sobra algún dato, aunque sea media pista? */
export function hayRedundancia(pistas: readonly ConHechos[]): boolean {
  const hechos = pistas.flatMap((p) => p.hechos);
  return hechos.some((_, i) => soluciones(hechos.filter((_, j) => j !== i)).length === 1);
}

/**
 * ¿Hay que encadenar datos de cuadrículas distintas? Si dos de las tres se
 * completan por separado, la tercera sale sola y no hay encadenamiento.
 */
export function encadena(pistas: readonly ConHechos[]): boolean {
  const { cuadricula } = resolver(pistas, { cruzar: false });
  const completas = ([[SOSPECHOSO, VENENO], [SOSPECHOSO, LUGAR], [VENENO, LUGAR]] as const).filter(
    ([x, y]) => miembros(x).every((a) => miembros(y).every((b) => cuadricula[a]![b] !== null)),
  );
  return completas.length <= 1;
}

/** Motivos por los que un juego de pistas no cumple las reglas. Vacío: cumple. */
export function defectos(pistas: readonly ConHechos[]): string[] {
  const motivos: string[] = [];
  if (pistas.length !== PISTAS_LOGICAS) motivos.push(`tiene ${pistas.length} pistas lógicas`);
  if (pistas.filter(daMarcaDirecta).length > MAX_DIRECTAS) motivos.push('demasiadas ✓ directas');
  if (soluciones(pistas.flatMap((p) => p.hechos)).length !== 1) motivos.push('la solución no es única');
  if (!resolver(pistas).resuelto) motivos.push('obliga a probar hipótesis');
  if (!encadena(pistas)) motivos.push('se resuelve sin encadenar');
  if (hayRedundancia(pistas)) motivos.push('tiene pistas redundantes');
  return motivos;
}
