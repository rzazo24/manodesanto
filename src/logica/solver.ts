/**
 * Solver que razona como una persona con la cuadrícula delante.
 * Solo conoce cuatro deducciones y nunca prueba hipótesis.
 */
import {
  type Categoria, type Entidad, type Hecho, type Pista,
  ENTIDADES, categoriaDe, esAlternativa, miembros,
} from './tipos.ts';

export type Regla =
  /** Lo dice una pista. */
  | 'pista'
  /** Un ✓ tacha el resto de su fila y su columna. */
  | 'exclusion'
  /** Dos ✗ en una línea dejan un solo hueco: ✓. */
  | 'descarte'
  /** «Una de dos»: sabida una mitad, se sabe la otra. */
  | 'alternativa'
  /** Si a va con b, lo que se sepa de b y c vale para a y c. */
  | 'cruce';

export interface Paso {
  regla: Regla;
  hecho: Hecho;
  /** Índice de la pista, si la regla es 'pista' o 'alternativa'. */
  pista?: number;
  /** Hechos ya sabidos en los que se apoya. */
  porque: Hecho[];
}

export interface Resolucion {
  /** Cuadrícula completa y sin contradicciones. */
  resuelto: boolean;
  contradiccion: boolean;
  pasos: Paso[];
  /** cuadricula[a][b]: true ✓, false ✗, null vacía. Simétrica. */
  cuadricula: (boolean | null)[][];
}

const CATEGORIAS: readonly Categoria[] = [0, 1, 2];

/** Con `cruzar: false` trabaja cada cuadrícula por separado; sirve para medir la dificultad. */
export function resolver(
  pistas: readonly Pick<Pista, 'datos'>[],
  { cruzar = true }: { cruzar?: boolean } = {},
): Resolucion {
  const cuadricula: (boolean | null)[][] = ENTIDADES.map(() => ENTIDADES.map(() => null));
  const pasos: Paso[] = [];
  let contradiccion = false;

  const ver = (a: Entidad, b: Entidad): boolean | null => cuadricula[a]![b]!;

  const anotar = (paso: Paso): void => {
    const { a, b, valor } = paso.hecho;
    const previo = ver(a, b);
    if (previo !== null) {
      if (previo !== valor) contradiccion = true;
      return;
    }
    cuadricula[a]![b] = valor;
    cuadricula[b]![a] = valor;
    pasos.push(paso);
  };

  const exclusion = (): Paso | null => {
    for (const a of ENTIDADES) for (const b of ENTIDADES) {
      if (ver(a, b) !== true) continue;
      for (const otro of miembros(categoriaDe(b))) {
        if (otro !== b && ver(a, otro) !== false) {
          return { regla: 'exclusion', hecho: { a, b: otro, valor: false }, porque: [{ a, b, valor: true }] };
        }
      }
    }
    return null;
  };

  const descarte = (): Paso | null => {
    for (const a of ENTIDADES) for (const c of CATEGORIAS) {
      if (c === categoriaDe(a)) continue;
      const fila = miembros(c);
      const tachados = fila.filter((b) => ver(a, b) === false);
      const libre = fila.find((b) => ver(a, b) !== false);
      if (tachados.length === 3) contradiccion = true;
      if (tachados.length === 2 && libre !== undefined && ver(a, libre) === null) {
        return {
          regla: 'descarte',
          hecho: { a, b: libre, valor: true },
          porque: tachados.map((b) => ({ a, b, valor: false })),
        };
      }
    }
    return null;
  };

  const alternativa = (): Paso | null => {
    for (const [i, p] of pistas.entries()) for (const d of p.datos) {
      if (!esAlternativa(d)) continue;
      for (const [sabida, otra] of [[d.una, d.otra], [d.otra, d.una]] as const) {
        const v = ver(sabida.a, sabida.b);
        if (v === null) continue;
        const valor = v === sabida.valor ? !otra.valor : otra.valor;
        if (ver(otra.a, otra.b) !== valor) {
          return { regla: 'alternativa', pista: i, hecho: { ...otra, valor }, porque: [{ ...sabida, valor: v }] };
        }
      }
    }
    return null;
  };

  const cruce = (): Paso | null => {
    for (const a of ENTIDADES) for (const b of ENTIDADES) {
      if (ver(a, b) !== true) continue;
      const tercera = (3 - categoriaDe(a) - categoriaDe(b)) as Categoria;
      for (const c of miembros(tercera)) {
        const valor = ver(b, c);
        if (valor !== null && ver(a, c) !== valor) {
          return { regla: 'cruce', hecho: { a, b: c, valor }, porque: [{ a, b, valor: true }, { a: b, b: c, valor }] };
        }
      }
    }
    return null;
  };

  pistas.forEach((p, i) => {
    for (const d of p.datos) {
      if (!esAlternativa(d)) anotar({ regla: 'pista', hecho: d, pista: i, porque: [] });
    }
  });

  // Siempre la deducción más sencilla disponible, como haría un jugador.
  while (!contradiccion) {
    const paso = exclusion() ?? descarte() ?? (cruzar ? alternativa() ?? cruce() : null);
    if (!paso || contradiccion) break;
    anotar(paso);
  }

  const completa = ENTIDADES.every((a) =>
    ENTIDADES.every((b) => categoriaDe(a) === categoriaDe(b) || ver(a, b) !== null),
  );
  return { resuelto: completa && !contradiccion, contradiccion, pasos, cuadricula };
}
