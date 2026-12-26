import { Azar } from './azar.ts';
import { type Coletillas, type Sospechoso, type Victima, LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from './catalogo.ts';
import {
  type Descarte, MAX_TANDAS, PISTAS_LOGICAS, culpablePronto, daMarcaDirecta, defectos, descartesALaVista, hayRedundancia, partenUnaDirecta,
  tandas,
} from './dificultad.ts';
import { FECHA_CASO_1, numeroDeCaso, sumarDias } from './fecha.ts';
import { type Apertura, APERTURAS, apertura } from './firma.ts';
import { type Reparto, ESPANOL } from './lengua.ts';
import { coletillasDe, conColetilla, pistaForense, pistasPosibles } from './pistas.ts';
import { type Paso, resolver } from './solver.ts';
import { type Compatibles, ASIGNACIONES, compatibles, cruzar, cuantas } from './soluciones.ts';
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

/**
 * Semilla pública, solo para tests y desarrollo. Los casos de verdad salen de
 * otra que no está en el repo (VITE_SEMILLA): con esta no se pueden adivinar.
 */
export const SEMILLA_DE_PRUEBA = 'mano-de-santo/1';
/** De sobra: en 10 años, el día más difícil no llega a la décima parte. */
const MAX_INTENTOS = 200_000;
/** Repetir un tipo lo hace más frecuente. Mezcla elegida midiendo la variedad de un año con varias semillas. */
const TIPOS: readonly TipoPista[] = ['afirmacion', 'negacion', 'doble', 'rasgo', 'rasgo', 'terna', 'alternativa'];

/** Tipos más enrevesados: como mucho una pista de cada por caso. */
const SOLO_UNA: readonly TipoPista[] = ['terna', 'alternativa'];

/** La primera semana es más suave, para quien empieza. Cada regla se suma a las de siempre. */
export const PRIMERA_SEMANA = 7;
/** Los primeros casos: una pista regala un ✓ y se resuelven en 3 tandas justas. */
const CASOS_DE_ENTRADA = 3;
const TANDAS_DE_ENTRADA = 3;
const MAX_TANDAS_PRIMERA_SEMANA = 4;
/** Caso 1: sus síntomas ya obligan a mirar las fichas, así que ninguna otra pista lo hace. */
const TIPOS_CASO_1: readonly TipoPista[] = ['afirmacion', 'negacion', 'doble'];

const esPrimeraSemana = (numero: number): boolean => numero >= 1 && numero <= PRIMERA_SEMANA;

function esSuave(numero: number, pistas: readonly Pista[]): boolean {
  if (numero > CASOS_DE_ENTRADA) return tandas(pistas) <= MAX_TANDAS_PRIMERA_SEMANA;
  return tandas(pistas) === TANDAS_DE_ENTRADA && pistas.some(daMarcaDirecta);
}

/**
 * Las aperturas de la primera semana. Sin un ✓ regalado, abrir por una sola
 * cuadrícula cuesta siempre 5 tandas: aquí solo valen las tres directas y
 * «varias». La directa de sospechoso y veneno no cabe en 3 tandas cuando la
 * forense son síntomas (delataría al culpable), así que va el día 2.
 */
function aperturasSuaves(semilla: string): Apertura[] {
  const azar = new Azar(`${semilla}/aperturas/primera-semana`);
  const [uno, tres] = azar.barajar<Apertura>(['directa SL', 'directa VL']) as [Apertura, Apertura];
  const octava = aperturaDelDia(PRIMERA_SEMANA + 1, semilla);
  let resto: Apertura[];
  do resto = azar.barajar<Apertura>(['directa SV', 'directa SL', 'directa VL', 'varias']);
  while (resto[0] === tres || resto.at(-1) === octava);
  return [uno, 'directa SV', tres, ...resto];
}

/**
 * La apertura que toca cada día. Va por bloques de 7 días barajados, sin mirar
 * el caso anterior, y nunca coincide con la de la víspera. Como la firma
 * incluye la apertura, tampoco la firma se repite en días consecutivos.
 */
export function aperturaDelDia(numero: number, semilla: string): Apertura {
  const n = APERTURAS.length;
  const bloque = Math.floor((numero - 1) / n);
  const orden = (b: number) => new Azar(`${semilla}/aperturas/${b}`).barajar(APERTURAS);
  const hoy = orden(bloque);
  // El cambio solo toca los dos primeros, así que el último de cada bloque es fijo.
  if (hoy[0] === orden(bloque - 1).at(-1)) [hoy[0], hoy[1]] = [hoy[1]!, hoy[0]!];
  return hoy[numero - 1 - bloque * n]!;
}

/** Una pista con lo que hace falta para filtrar deprisa, precalculado. */
interface Candidata {
  pista: Pista;
  compatibles: Compatibles;
  descartes: Descarte[];
}

/** Añade pistas que aporten algo hasta que la solución sea única y luego poda. */
function proponerPistas(
  azar: Azar,
  posibles: Record<TipoPista, Candidata[]>,
  tipos: readonly TipoPista[],
): Pista[] {
  let elegidas: Candidata[] = [];
  let quedan = compatibles([]);
  let cuantasQuedan = cuantas(quedan);
  for (let i = 0; i < 40 && cuantasQuedan > 1; i++) {
    const tipo = azar.elegir(tipos);
    if (posibles[tipo].length === 0) continue;
    if (SOLO_UNA.includes(tipo) && elegidas.some((c) => c.pista.tipo === tipo)) continue;
    const candidata = azar.elegir(posibles[tipo]);
    const conElla = cruzar(quedan, candidata.compatibles);
    const cuantasConElla = cuantas(conElla);
    if (cuantasConElla < cuantasQuedan && !elegidas.some((c) => partenUnaDirecta(c.descartes, candidata.descartes))) {
      elegidas.push(candidata);
      quedan = conElla;
      cuantasQuedan = cuantasConElla;
    }
  }
  // Con cuatro o menos no se poda: si alguna sobra, el caso se descarta entero.
  if (elegidas.length > PISTAS_LOGICAS) {
    for (const c of azar.barajar(elegidas)) {
      let sinElla = compatibles([]);
      for (const x of elegidas) if (x !== c) sinElla = cruzar(sinElla, x.compatibles);
      if (cuantas(sinElla) === 1) elegidas = elegidas.filter((x) => x !== c);
    }
    elegidas = azar.barajar(elegidas);
  }
  return elegidas.map((c) => c.pista);
}

const azarDelDia = (fecha: string, semilla: string): Azar => new Azar(`${semilla}/${fecha}`);

/** Los sospechosos son lo primero que se sortea: se pueden saber sin generar el caso. */
const elenco = (azar: Azar): Sospechoso[] => azar.barajar(SOSPECHOSOS).slice(0, 3);

/**
 * El caso entero salvo las coletillas, que dependen de los días anteriores. Con
 * `suave: false`, la primera semana sale con la dificultad de los demás días:
 * nadie la juega así, pero de ella salen los turnos de coletilla del 8 en adelante.
 */
function casoSinColetillas(fecha: string, semilla: string, suave = true): Caso {
  const numero = numeroDeCaso(fecha);
  const primeraSemana = suave && esPrimeraSemana(numero);
  const azar = azarDelDia(fecha, semilla);

  const reparto: Reparto = {
    sospechosos: elenco(azar),
    venenos: azar.barajar(VENENOS).slice(0, 3),
    lugares: azar.barajar(LUGARES).slice(0, 3),
    lengua: ESPANOL,
  };
  // Rotación fija (23 y 60 son primos entre sí): ninguna víctima repite en 60 días.
  const n = VICTIMAS.length;
  const victima = VICTIMAS[(((numero * 23) % n) + n) % n]!;
  const solucion = azar.elegir(ASIGNACIONES);
  const culpable = azar.entero(3);

  const tipoForense = numero % 2 === 0 ? 'lugar' : 'sintomas';
  const revela = miembros(tipoForense === 'lugar' ? LUGAR : VENENO).find((e) => solucion[e] === culpable)!;
  const aperturaDeHoy = primeraSemana ? aperturasSuaves(semilla)[numero - 1]! : aperturaDelDia(numero, semilla);
  // Una afirmación siempre abre con ✓ directa: si hoy no toca, ni se propone.
  const tipos = primeraSemana && numero === 1 ? TIPOS_CASO_1 : aperturaDeHoy.startsWith('directa') ? TIPOS : TIPOS.filter((t) => t !== 'afirmacion');
  const posibles = Object.fromEntries(
    Object.entries(pistasPosibles(reparto, solucion)).map(([tipo, pistas]) =>
      [tipo, pistas.map((pista) => ({ pista, compatibles: compatibles(pista.datos), descartes: descartesALaVista(pista) }))]),
  ) as Record<TipoPista, Candidata[]>;

  for (let i = 0; i < MAX_INTENTOS; i++) {
    const pistas = proponerPistas(azar, posibles, tipos);
    // Primero lo barato: casi todas las propuestas caen aquí.
    if (pistas.length !== PISTAS_LOGICAS || culpablePronto(pistas, revela) || hayRedundancia(pistas)) continue;
    if (apertura(pistas) !== aperturaDeHoy || tandas(pistas) > MAX_TANDAS) continue;
    if (primeraSemana && !esSuave(numero, pistas)) continue;
    if (defectos(pistas, revela).length > 0) continue;
    return {
      ...reparto, fecha, numero, victima, pistas, solucion, culpable,
      forense: pistaForense(reparto, tipoForense, revela),
      pasos: resolver(pistas).pasos,
    };
  }
  throw new Error(`No se ha encontrado un caso válido para ${fecha}`);
}

/**
 * Qué coletilla toca hoy. Se mira en qué días anteriores salió otra de la misma
 * lista, hasta dar con una semana sin ninguna, y se sigue el turno desde ahí.
 * No repite mientras no coincidan más de cuatro en 7 días (lo vigila un test).
 */
function turnoDe(lista: Coletillas, numero: number, semilla: string): number {
  let turno = 0;
  let primero = numero;
  for (let n = numero - 1; n >= 1 && primero - n <= 7; n--) {
    const fecha = sumarDias(FECHA_CASO_1, n - 1);
    // Primero lo barato: la mayoría de los días ese sospechoso ni aparece.
    if (!elenco(azarDelDia(fecha, semilla)).some((s) => s.rematesLugar === lista || s.rematesVeneno === lista)) continue;
    const c = casoSinColetillas(fecha, semilla, false);
    if (!c.pistas.some((p) => coletillasDe(c, p) === lista)) continue;
    turno++;
    primero = n;
  }
  return (Math.abs(primero) + turno) % lista.length;
}

/** ¿Con qué coletilla de esta lista sale el caso? Nada, si no la usa. */
function coletillaEn(lista: Coletillas, numero: number, semilla: string): number | undefined {
  const fecha = sumarDias(FECHA_CASO_1, numero - 1);
  if (!elenco(azarDelDia(fecha, semilla)).some((s) => s.rematesLugar === lista || s.rematesVeneno === lista)) return undefined;
  const c = casoSinColetillas(fecha, semilla);
  if (!c.pistas.some((p) => coletillasDe(c, p) === lista)) return undefined;
  return esPrimeraSemana(numero) ? turnoSuave(lista, numero, semilla) : turnoDe(lista, numero, semilla);
}

/** En la primera semana: la primera que no salga ni en los 7 días de antes ni en los 7 de después. */
function turnoSuave(lista: Coletillas, numero: number, semilla: string): number {
  const usadas = new Set<number | undefined>();
  for (let n = 1; n < numero; n++) usadas.add(coletillaEn(lista, n, semilla));
  for (let n = PRIMERA_SEMANA + 1; n <= numero + 7; n++) usadas.add(coletillaEn(lista, n, semilla));
  const libre = lista.findIndex((_, i) => !usadas.has(i));
  if (libre < 0) throw new Error(`No queda coletilla libre para el caso ${numero}`);
  return libre;
}

/** El caso del día. La fecha es la de Madrid, como AAAA-MM-DD. */
export function generarCaso(fecha: string, semilla: string): Caso {
  const caso = casoSinColetillas(fecha, semilla);
  const turno = esPrimeraSemana(caso.numero) ? turnoSuave : turnoDe;
  return {
    ...caso,
    pistas: caso.pistas.map((p) => {
      const lista = coletillasDe(caso, p);
      return lista ? conColetilla(caso, p, turno(lista, caso.numero, semilla)) : p;
    }),
  };
}
