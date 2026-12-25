import { Azar } from './azar.ts';
import { type Victima, LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from './catalogo.ts';
import { defectos } from './dificultad.ts';
import { numeroDeCaso } from './fecha.ts';
import { type Reparto, pistaForense, pistasPosibles } from './pistas.ts';
import { type Paso, resolver } from './solver.ts';
import { ASIGNACIONES, soluciones } from './soluciones.ts';
import {
  type Asignacion, type Entidad, type Pista, type PistaForense, type TipoPista,
  LUGAR, VENENO, miembros,
} from './tipos.ts';

export interface Caso extends Reparto {
  fecha: string;
  numero: number;
  victima: Victima;
  pistas: Pista[];
  forense: PistaForense;
  solucion: Asignacion;
  /** Sospechoso 0-2. */
  culpable: Entidad;
  pasos: Paso[];
}

const VERSION = 'mano-de-santo/1';
const MAX_INTENTOS = 20_000;
const TIPOS: readonly TipoPista[] = ['afirmacion', 'negacion', 'negacion', 'doble', 'doble', 'rasgo'];

/** Añade pistas que aporten algo hasta que la solución sea única y luego poda. */
function proponerPistas(azar: Azar, posibles: Record<TipoPista, Pista[]>): Pista[] {
  const hechosDe = (ps: readonly Pista[]) => ps.flatMap((p) => p.hechos);
  let elegidas: Pista[] = [];
  let quedan = ASIGNACIONES.length;
  for (let i = 0; i < 40 && quedan > 1; i++) {
    const tipo = azar.elegir(TIPOS);
    if (posibles[tipo].length === 0) continue;
    const candidata = [...elegidas, azar.elegir(posibles[tipo])];
    const n = soluciones(hechosDe(candidata)).length;
    if (n < quedan) {
      elegidas = candidata;
      quedan = n;
    }
  }
  for (const p of azar.barajar(elegidas)) {
    const sinElla = elegidas.filter((x) => x !== p);
    if (soluciones(hechosDe(sinElla)).length === 1) elegidas = sinElla;
  }
  return azar.barajar(elegidas);
}

/** El caso del día. La fecha es la de Madrid, como AAAA-MM-DD. */
export function generarCaso(fecha: string): Caso {
  const numero = numeroDeCaso(fecha);
  const azar = new Azar(`${VERSION}/${fecha}`);

  const reparto: Reparto = {
    sospechosos: azar.barajar(SOSPECHOSOS).slice(0, 3),
    venenos: azar.barajar(VENENOS).slice(0, 3),
    lugares: azar.barajar(LUGARES).slice(0, 3),
  };
  // Rotación fija (5 y 12 son primos entre sí): ninguna víctima repite en 12 días.
  const n = VICTIMAS.length;
  const victima = VICTIMAS[(((numero * 5) % n) + n) % n]!;
  const solucion = azar.elegir(ASIGNACIONES);
  const culpable = azar.entero(3);

  const tipoForense = numero % 2 === 0 ? 'lugar' : 'sintomas';
  const revela = miembros(tipoForense === 'lugar' ? LUGAR : VENENO).find((e) => solucion[e] === culpable)!;
  const posibles = pistasPosibles(reparto, solucion);

  for (let i = 0; i < MAX_INTENTOS; i++) {
    const pistas = proponerPistas(azar, posibles);
    if (defectos(pistas).length > 0) continue;
    // Una sola pista no puede regalar al culpable junto con la forense.
    if (pistas.some((p) => resolver([p]).cuadricula[culpable]![revela] === true)) continue;
    return {
      ...reparto, fecha, numero, victima, pistas, solucion, culpable,
      forense: pistaForense(reparto, tipoForense, revela),
      pasos: resolver(pistas).pasos,
    };
  }
  throw new Error(`No se ha encontrado un caso válido para ${fecha}`);
}
