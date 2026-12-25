import { ordenDeDeduccion } from './firma.ts';
import { resolver } from './solver.ts';
import { compatibles, contarSoluciones, cruzar, cuantas, posiblesDuenos } from './soluciones.ts';
import { type Entidad, type Pista, LUGAR, SOSPECHOSO, VENENO, categoriaDe, esAlternativa, miembros } from './tipos.ts';

export const PISTAS_LOGICAS = 4;
export const MAX_DIRECTAS = 1;
/** Una tanda es todo lo que se puede deducir a la vez. La referencia tiene 3. */
export const MAX_TANDAS = 5;

type ConDatos = Pick<Pista, 'datos'>;

const datosDe = (pistas: readonly ConDatos[]) => pistas.flatMap((p) => p.datos);

/** ¿Coloca un ✓ ella sola en una cuadrícula vacía? */
export const daMarcaDirecta = (p: ConDatos): boolean =>
  resolver([p]).pasos.some((paso) => paso.hecho.valor);

/** ¿Sobra algún dato, aunque sea media pista? */
export function hayRedundancia(pistas: readonly ConDatos[]): boolean {
  const datos = datosDe(pistas).map((d) => compatibles([d]));
  return datos.some((_, i) => cuantas(datos.reduce((quedan, d, j) => (j === i ? quedan : cruzar(quedan, d)), compatibles([]))) === 1);
}

/**
 * ¿Hay que encadenar datos de cuadrículas distintas? Si dos de las tres se
 * completan por separado, la tercera sale sola y no hay encadenamiento.
 */
export function encadena(pistas: readonly ConDatos[]): boolean {
  const { cuadricula } = resolver(pistas, { cruzar: false });
  const completas = ([[SOSPECHOSO, VENENO], [SOSPECHOSO, LUGAR], [VENENO, LUGAR]] as const).filter(
    ([x, y]) => miembros(x).every((a) => miembros(y).every((b) => cuadricula[a]![b] !== null)),
  );
  return completas.length <= 1;
}

/**
 * ¿Bastan dos pistas lógicas y la forense para saber quién fue? Se mira por
 * fuerza bruta: cuenta aunque el jugador no viera la deducción.
 */
export function culpablePronto(pistas: readonly ConDatos[], revela: Entidad): boolean {
  const cada = pistas.map((p) => compatibles(p.datos));
  return cada.some((p, i) => cada.slice(i + 1).some((q) => posiblesDuenos(cruzar(p, q), revela) === 1));
}

export interface Descarte {
  /** Cada entidad con cada categoría es una fila. */
  fila: number;
  que: Entidad;
}

/**
 * Lo que una pista descarta a la vista: «X no estuvo en A», y las dos mitades de
 * «X no estuvo en A ni llevaba B». Cada descarte se apunta en la fila de su
 * dueño (persona antes que veneno, veneno antes que lugar) y en la de aquel de
 * quien habla la pista. «Tres personas distintas» y «una de dos» no cuentan:
 * ahí el descarte hay que deducirlo.
 */
export function descartesALaVista({ datos }: ConDatos): Descarte[] {
  if (datos.length > 2) return [];
  return datos.flatMap((d) => {
    if (esAlternativa(d) || d.valor) return [];
    const [dueno, que] = d.a < d.b ? [d.a, d.b] : [d.b, d.a];
    return [
      { fila: dueno * 3 + categoriaDe(que), que },
      { fila: d.a * 3 + categoriaDe(d.b), que: d.b },
    ];
  });
}

/** Entre las dos pistas dejan una sola opción en alguna fila. */
export const partenUnaDirecta = (unos: readonly Descarte[], otros: readonly Descarte[]): boolean =>
  unos.some((x) => otros.some((y) => x.fila === y.fila && x.que !== y.que));

/**
 * «X no estuvo en A» más «X no estuvo en B» es una ✓ directa partida en dos
 * pistas: cuenta como trampa, también si una de ellas, o las dos, son dobles.
 */
export function hayDirectaPartida(pistas: readonly ConDatos[]): boolean {
  const descartes = pistas.map(descartesALaVista);
  return descartes.some((unos, i) => descartes.slice(i + 1).some((otros) => partenUnaDirecta(unos, otros)));
}

/** Tandas de deducción, sin contar lo que dicen las pistas. */
export const tandas = (pistas: readonly ConDatos[]): number => ordenDeDeduccion(pistas).length - 1;

/** Motivos por los que un juego de pistas no cumple las reglas. Vacío: cumple. */
export function defectos(pistas: readonly ConDatos[], revela: Entidad): string[] {
  const motivos: string[] = [];
  if (pistas.length !== PISTAS_LOGICAS) motivos.push(`tiene ${pistas.length} pistas lógicas`);
  if (pistas.filter(daMarcaDirecta).length > MAX_DIRECTAS) motivos.push('demasiadas ✓ directas');
  if (hayDirectaPartida(pistas)) motivos.push('✓ directa partida en dos pistas');
  if (contarSoluciones(datosDe(pistas)) !== 1) motivos.push('la solución no es única');
  if (!resolver(pistas).resuelto) motivos.push('obliga a probar hipótesis');
  if (culpablePronto(pistas, revela)) motivos.push('el culpable sale con dos pistas');
  if (tandas(pistas) > MAX_TANDAS) motivos.push('es demasiado largo');
  if (!encadena(pistas)) motivos.push('se resuelve sin encadenar');
  if (hayRedundancia(pistas)) motivos.push('tiene pistas redundantes');
  return motivos;
}
