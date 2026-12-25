import { ordenDeDeduccion } from './firma.ts';
import { resolver } from './solver.ts';
import { contarSoluciones, soluciones } from './soluciones.ts';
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
  const datos = datosDe(pistas);
  return datos.some((_, i) => contarSoluciones(datos.filter((_, j) => j !== i)) === 1);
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
  return pistas.some((p, i) => pistas.slice(i + 1).some((q) =>
    new Set(soluciones(datosDe([p, q])).map((x) => x[revela])).size === 1));
}

/**
 * «X no estuvo en A» más «X no estuvo en B» es una ✓ directa partida en dos
 * pistas: cuenta como trampa.
 */
export function hayDirectaPartida(pistas: readonly ConDatos[]): boolean {
  const lineas = pistas.flatMap(({ datos: [d, ...resto] }) =>
    (d && resto.length === 0 && !esAlternativa(d) && !d.valor ? [`${d.a}-${categoriaDe(d.b)}`] : []));
  return new Set(lineas).size < lineas.length;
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
