/**
 * Comprobación por fuerza bruta. Es independiente del solver humano a
 * propósito: no debe importar nada de solver.ts.
 */
import { type Asignacion, type Dato, type Hecho, esAlternativa } from './tipos.ts';

const PERMUTACIONES = [
  [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0],
] as const;

/** Las 36 formas de repartir 3 venenos y 3 lugares entre 3 sospechosos. */
export const ASIGNACIONES: readonly Asignacion[] = PERMUTACIONES.flatMap((v) =>
  PERMUTACIONES.map((l) => [0, 1, 2, ...v, ...l]),
);

const seCumple = (x: Asignacion, h: Hecho): boolean => (x[h.a] === x[h.b]) === h.valor;

export const cumple = (x: Asignacion, d: Dato): boolean =>
  esAlternativa(d) ? seCumple(x, d.una) !== seCumple(x, d.otra) : seCumple(x, d);

/**
 * Lo mismo que filtrar con `cumple`, pero rápido: cada hecho es una máscara de
 * 36 bits (una por asignación), partida en dos mitades de 18.
 */
const MITAD = 18;
const TODAS = 2 ** MITAD - 1;
const mascara = (desde: number): Int32Array => Int32Array.from({ length: 81 }, (_, i) => {
  const [a, b] = [Math.floor(i / 9), i % 9];
  return ASIGNACIONES.slice(desde, desde + MITAD).reduce((m, x, bit) => (x[a] === x[b] ? m | (1 << bit) : m), 0);
});
const BAJAS = mascara(0);
const ALTAS = mascara(MITAD);

const deHecho = (tabla: Int32Array, h: Hecho): number =>
  (h.valor ? tabla[h.a * 9 + h.b]! : tabla[h.a * 9 + h.b]! ^ TODAS);

const combinar = (tabla: Int32Array, datos: readonly Dato[]): number =>
  datos.reduce((m, d) => m & (esAlternativa(d) ? deHecho(tabla, d.una) ^ deHecho(tabla, d.otra) : deHecho(tabla, d)), TODAS);

function contarBits(m: number): number {
  let n = 0;
  for (let x = m; x !== 0; x &= x - 1) n++;
  return n;
}

export function soluciones(datos: readonly Dato[]): Asignacion[] {
  const [bajas, altas] = [combinar(BAJAS, datos), combinar(ALTAS, datos)];
  return ASIGNACIONES.filter((_, i) => ((i < MITAD ? bajas >> i : altas >> (i - MITAD)) & 1) === 1);
}

/** Conjunto de asignaciones compatibles; se intersecan con `&` mitad a mitad. */
export interface Compatibles {
  bajas: number;
  altas: number;
}

export const compatibles = (datos: readonly Dato[]): Compatibles =>
  ({ bajas: combinar(BAJAS, datos), altas: combinar(ALTAS, datos) });

export const cuantas = ({ bajas, altas }: Compatibles): number => contarBits(bajas) + contarBits(altas);

export const contarSoluciones = (datos: readonly Dato[]): number => cuantas(compatibles(datos));
