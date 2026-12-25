/**
 * Las 9 entidades de un caso se numeran 0-8:
 * 0-2 sospechosos, 3-5 venenos, 6-8 lugares.
 */
export type Entidad = number;

export const SOSPECHOSO = 0;
export const VENENO = 1;
export const LUGAR = 2;
export type Categoria = 0 | 1 | 2;

export const ENTIDADES: readonly Entidad[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export const categoriaDe = (e: Entidad): Categoria => Math.floor(e / 3) as Categoria;
export const miembros = (c: Categoria): Entidad[] => [c * 3, c * 3 + 1, c * 3 + 2];

/** «a y b van juntos» (valor true, ✓) o «a y b no van juntos» (false, ✗). */
export interface Hecho {
  a: Entidad;
  b: Entidad;
  valor: boolean;
}

/** De los dos hechos se cumple uno y solo uno. */
export interface Alternativa {
  una: Hecho;
  otra: Hecho;
}

/** La unidad mínima de información de una pista. */
export type Dato = Hecho | Alternativa;

export const esAlternativa = (d: Dato): d is Alternativa => 'una' in d;

/** Para cada entidad, el sospechoso (0-2) al que pertenece. */
export type Asignacion = readonly number[];

export type TipoPista = 'afirmacion' | 'negacion' | 'doble' | 'rasgo' | 'terna' | 'alternativa';

export interface Pista {
  tipo: TipoPista;
  datos: Dato[];
  texto: string;
  /** Cuál de las coletillas del sospechoso remata el texto, si lleva alguna. */
  coletilla?: number;
}

export interface PistaForense {
  tipo: 'sintomas' | 'lugar';
  /** El veneno o el lugar que revela. */
  revela: Entidad;
  texto: string;
}
