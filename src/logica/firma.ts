/**
 * Firma de un caso: qué tipos de pista lleva y en qué orden se deduce, sin
 * nombres. El orden se mide por tandas (todo lo que se puede deducir a la vez),
 * así que no depende de cómo estén colocados los sospechosos en la lista.
 */
import {
  type Entidad, type Pista, ENTIDADES, categoriaDe, esAlternativa, miembros,
} from './tipos.ts';

const CUADRICULAS = ['', 'SV', 'SL', 'VL'] as const;
const CON_MARCA = /\d/;
/** SV sospechoso-veneno, SL sospechoso-lugar, VL veneno-lugar. */
const cuadriculaDe = (a: Entidad, b: Entidad): string => CUADRICULAS[categoriaDe(a) + categoriaDe(b)]!;

/**
 * Por cada tanda, las cuadrículas en las que aparece algún ✓ nuevo. Con
 * `hastaPrimera` se detiene en cuanto sale el primero.
 */
export function ordenDeDeduccion(
  pistas: readonly Pick<Pista, 'datos'>[],
  { hastaPrimera = false }: { hastaPrimera?: boolean } = {},
): string[] {
  const g: (boolean | null)[][] = ENTIDADES.map(() => ENTIDADES.map(() => null));
  const tandas: string[] = [];

  const aplicar = (hechos: [Entidad, Entidad, boolean][], regla: string): boolean => {
    const marcas = new Map<string, number>();
    let cambia = false;
    for (const [a, b, valor] of hechos) {
      if (g[a]![b] !== null) continue;
      g[a]![b] = g[b]![a] = valor;
      cambia = true;
      if (valor) marcas.set(cuadriculaDe(a, b), (marcas.get(cuadriculaDe(a, b)) ?? 0) + 1);
    }
    // Tachar el resto de la línea al poner un ✓ no es una deducción aparte.
    for (const a of ENTIDADES) for (const b of ENTIDADES) {
      if (g[a]![b] !== true) continue;
      for (const x of miembros(categoriaDe(b))) if (x !== b) g[a]![x] = g[x]![a] = false;
    }
    if (cambia) tandas.push(`${regla}${[...marcas].sort().map(([c, n]) => ` ${c}${n}`).join('')}`);
    return cambia;
  };

  const datos = pistas.flatMap((p) => p.datos);
  const alternativas = datos.filter(esAlternativa);
  aplicar(datos.flatMap((d): [Entidad, Entidad, boolean][] => (esAlternativa(d) ? [] : [[d.a, d.b, d.valor]])), 'pistas');
  while (!(hastaPrimera && CON_MARCA.test(tandas.at(-1) ?? ''))) {
    const descartes: [Entidad, Entidad, boolean][] = [];
    const cruces: [Entidad, Entidad, boolean][] = [];
    for (const a of ENTIDADES) for (const c of [0, 1, 2] as const) {
      if (c === categoriaDe(a)) continue;
      const libres = miembros(c).filter((b) => g[a]![b] !== false);
      if (libres.length === 1 && g[a]![libres[0]!] === null) descartes.push([a, libres[0]!, true]);
    }
    for (const a of ENTIDADES) for (const b of ENTIDADES) {
      if (g[a]![b] !== true) continue;
      for (const c of miembros((3 - categoriaDe(a) - categoriaDe(b)) as 0 | 1 | 2)) {
        if (g[b]![c] !== null && g[a]![c] === null) cruces.push([a, c, g[b]![c]!]);
      }
    }
    const resueltas = alternativas.flatMap(({ una, otra }) => [[una, otra], [otra, una]] as const)
      .flatMap(([sabida, x]): [Entidad, Entidad, boolean][] => {
        const v = g[sabida.a]![sabida.b]!;
        return v === null || g[x.a]![x.b] !== null ? [] : [[x.a, x.b, v === sabida.valor ? !x.valor : x.valor]];
      });
    if (!(aplicar(descartes, 'descarte') || aplicar(resueltas, 'alternativa') || aplicar(cruces, 'cruce'))) break;
  }
  return tandas;
}

export const tiposDePista = (pistas: readonly Pick<Pista, 'tipo'>[]): string =>
  pistas.map((p) => p.tipo).sort().join('+');

export const firma = (pistas: readonly Pista[]): string =>
  `${tiposDePista(pistas)} | ${ordenDeDeduccion(pistas).join(' > ')}`;

export const APERTURAS = [
  'directa SV', 'directa SL', 'directa VL', 'SV', 'SL', 'VL', 'varias',
] as const;
export type Apertura = (typeof APERTURAS)[number];

/**
 * Cómo se abre el caso: en qué cuadrículas aparece el primer ✓ y si lo regala
 * una pista («directa») o hay que deducirlo. Es lo que más se nota al jugar.
 */
export function apertura(pistas: readonly Pick<Pista, 'datos'>[]): Apertura {
  const primera = ordenDeDeduccion(pistas, { hastaPrimera: true }).find((t) => CON_MARCA.test(t)) ?? '';
  const cuadriculas = (primera.match(/SV|SL|VL/g) ?? []) as ('SV' | 'SL' | 'VL')[];
  if (cuadriculas.length !== 1) return 'varias';
  return primera.startsWith('pistas') ? `directa ${cuadriculas[0]!}` : cuadriculas[0]!;
}
