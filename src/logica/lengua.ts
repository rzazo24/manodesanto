/**
 * Cómo se cuenta un caso en cada idioma. La lógica solo sabe de entidades 0-8;
 * aquí se decide cómo se dicen. El inglés está en ingles.ts.
 */
import type { Lugar, Sospechoso, Veneno } from './catalogo.ts';
import { type Alternativa, type Categoria, type Entidad, LUGAR, SOSPECHOSO, VENENO, categoriaDe } from './tipos.ts';

export interface Reparto {
  sospechosos: readonly Sospechoso[];
  venenos: readonly Veneno[];
  lugares: readonly Lugar[];
  /** Idioma en que están escritos los nombres. */
  lengua: Lengua;
}

export const mayuscula = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function nombreDe(r: Reparto, e: Entidad): string {
  const lista = [r.sospechosos, r.venenos, r.lugares][categoriaDe(e)]!;
  return lista[e % 3]!.nombre;
}

/** Las frases van sin mayúscula inicial ni punto, salvo que se diga otra cosa. */
export interface Lengua {
  /** Un dato como pista. `a` es siempre de una categoría anterior a la de `b`. */
  dato(r: Reparto, a: Entidad, b: Entidad, valor: boolean): string;
  doble(r: Reparto, a: Entidad, b: Entidad, c: Entidad): string;
  /** En el mismo orden que los rasgos de pistas.ts. */
  rasgos: Record<Categoria, readonly { si: string; no: string }[]>;
  rasgo(r: Reparto, a: Entidad, predicado: string): string;
  terna(r: Reparto, s: Entidad, v: Entidad, l: Entidad): string;
  /** Lo mismo que la terna, contado desde los otros dos sospechosos. */
  pareja(r: Reparto, x: Entidad, y: Entidad, v: Entidad, l: Entidad): string;
  /** Frase entera, con mayúscula y punto. */
  alternativa(r: Reparto, d: Alternativa): string;
  forenseLugar(lugar: string): string;
  forenseSintomas(sintomas: Veneno['sintomas']): string;

  /** Un dato en la explicación y en los avisos. */
  hecho(r: Reparto, a: Entidad, b: Entidad, valor: boolean): string;
  cita(pista: number): string;
  porAlternativa(conclusion: string, pista: number, valor: boolean, otra: string): string;
  porCruce(conclusion: string, motivos: string[]): string;
  porDescarte(conclusion: string, descartados: { nombre: string; categoria: Categoria; cita: string }[]): string;
  finPorSintomas(forense: string, culpable: string, veneno: string, lugar: string): string;
  finPorLugar(forense: string, culpable: string, veneno: string): string;

  /** «Fulana, con tal veneno, en tal lugar.» */
  sentencia(culpable: string, veneno: string, lugar: string): string;
  /** Para los rótulos de la cuadrícula. */
  sinArticulo(nombre: string): string;
}

function sujeto(r: Reparto, e: Entidad): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return n;
  return categoriaDe(e) === VENENO ? `quien llevaba ${n}` : `quien estaba en ${n}`;
}

function predicado(r: Reparto, e: Entidad, valor: boolean): string {
  const n = nombreDe(r, e);
  if (categoriaDe(e) === SOSPECHOSO) return valor ? `era ${n}` : `no era ${n}`;
  if (categoriaDe(e) === VENENO) return valor ? `llevaba ${n}` : `no llevaba ${n}`;
  return valor ? `estaba en ${n}` : `no estuvo en ${n}`;
}

export const ESPANOL: Lengua = {
  dato: (r, a, b, valor) => (!valor && categoriaDe(a) === VENENO
    ? `${nombreDe(r, a)} no estuvo en ${nombreDe(r, b)}`
    : `${sujeto(r, a)} ${predicado(r, b, valor)}`),
  doble: (r, a, b, c) => `${sujeto(r, a)} ${predicado(r, b, false)} ${predicado(r, c, false).replace(/^no /, 'ni ')}`,
  rasgos: {
    [SOSPECHOSO]: [
      { si: 'gastaba anteojos', no: 'no gastaba anteojos' },
      { si: 'vestía de luto', no: 'no vestía de luto' },
      { si: 'era de mano zurda', no: 'era de mano diestra' },
    ],
    [VENENO]: [{ si: 'llevaba un veneno en polvo', no: 'llevaba un veneno líquido' }],
    [LUGAR]: [{ si: 'estaba en un sitio con luz natural', no: 'estaba en un sitio sin luz natural' }],
  },
  rasgo: (r, a, predicado) => `${sujeto(r, a)} ${predicado}`,
  terna: (r, s, v, l) => `${sujeto(r, s)}, ${sujeto(r, v)} y ${sujeto(r, l)} eran tres personas distintas`,
  pareja: (r, x, y, v, l) => `${sujeto(r, x)} y ${sujeto(r, y)} eran, no se sabe en qué orden, ${sujeto(r, v)} y ${sujeto(r, l)}`,
  alternativa: (r, { una, otra }) => {
    const mitad = (a: Entidad, b: Entidad) => `${categoriaDe(a) === VENENO ? nombreDe(r, a) : sujeto(r, a)} ${predicado(r, b, true)}`;
    const texto = una.a === otra.a && categoriaDe(una.a) === SOSPECHOSO
      ? `${sujeto(r, una.a)}, una de dos: o ${predicado(r, una.b, true)} o ${predicado(r, otra.b, true)}`
      : `una de dos: o ${mitad(una.a, una.b)}, o ${mitad(otra.a, otra.b)}`;
    return `${mayuscula(texto)}. Las dos cosas, no.`;
  },
  forenseLugar: (lugar) => `La víctima murió en ${lugar}.`,
  forenseSintomas: ([x, y, z]) => `La víctima presentaba ${x}, ${y} y ${z}.`,

  hecho: (r, a, b, valor) =>
    `${nombreDe(r, a)} ${valor ? '' : 'no '}${categoriaDe(b) === VENENO ? 'llevaba' : 'estaba en'} ${nombreDe(r, b)}`,
  cita: (pista) => ` (pista ${pista})`,
  porAlternativa: (conclusion, pista, valor, otra) =>
    `${conclusion}: de las dos opciones de la pista ${pista}, ${valor ? 'la otra opción no se cumple' : 'ya se cumple la otra opción'} (${otra}).`,
  porCruce: (conclusion, motivos) => `${conclusion}, porque ${motivos.join(' y ')}.`,
  porDescarte: (conclusion, descartados) => {
    const [x, y] = descartados.map(({ nombre, categoria, cita }) => (categoria === SOSPECHOSO ? 'a ' : '') + nombre + cita);
    return `${conclusion}: al descartar ${x} y ${y}, no queda otra opción.`;
  },
  finPorSintomas: (forense, culpable, veneno, lugar) =>
    `${forense} Eso lo causa ${veneno}, que llevaba ${culpable}. Y ${culpable} estaba en ${lugar}.`,
  finPorLugar: (forense, culpable, veneno) => `${forense} Allí estaba ${culpable}, que llevaba ${veneno}.`,

  sentencia: (culpable, veneno, lugar) => `${mayuscula(culpable)}, con ${veneno}, en ${lugar}.`,
  sinArticulo: (nombre) => mayuscula(nombre.replace(/^(el|la) /, '')),
};
