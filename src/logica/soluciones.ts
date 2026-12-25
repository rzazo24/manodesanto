/**
 * Comprobación por fuerza bruta. Es independiente del solver humano a
 * propósito: no debe importar nada de solver.ts.
 */
import type { Asignacion, Hecho } from './tipos.ts';

const PERMUTACIONES = [
  [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0],
] as const;

/** Las 36 formas de repartir 3 venenos y 3 lugares entre 3 sospechosos. */
export const ASIGNACIONES: readonly Asignacion[] = PERMUTACIONES.flatMap((v) =>
  PERMUTACIONES.map((l) => [0, 1, 2, ...v, ...l]),
);

export const cumple = (asignacion: Asignacion, h: Hecho): boolean =>
  (asignacion[h.a] === asignacion[h.b]) === h.valor;

export const soluciones = (hechos: readonly Hecho[]): Asignacion[] =>
  ASIGNACIONES.filter((x) => hechos.every((h) => cumple(x, h)));
