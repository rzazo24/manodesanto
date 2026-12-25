/**
 * Partida del día y racha. No toca `localStorage` directamente: recibe el
 * almacén, que puede faltar o fallar (modo privado, sin espacio…).
 */
import type { Caso } from '../logica/generador.ts';
import { type Entidad, categoriaDe } from '../logica/tipos.ts';
import { type Tablero, tachadaPor } from './partida.ts';

export const CLAVE = 'mano-de-santo';
/** Cada ensayo se guarda aparte: ni la partida del día ni la racha se enteran. */
export const claveDeEnsayo = (numero: number): string => `mano-de-santo-ensayo-${numero}`;
const CLAVE_IDIOMA = 'mano-de-santo-idioma';
const MAX_DESHACER = 60;

export type Fin = 'resuelto' | 'rendido';

export interface Partida {
  numero: number;
  /** Texto de las pistas: si el caso cambia, la partida guardada no sirve. */
  huella: string;
  tablero: Tablero;
  pasado: readonly Tablero[];
  tachadas: readonly number[];
  /** Acusaciones fallidas, sin repetir: «sospechoso-veneno-lugar». */
  fallidas: readonly string[];
  /** Tiempo de juego, en milisegundos. */
  tiempo: number;
  fin: Fin | null;
}

export interface Racha {
  actual: number;
  mejor: number;
  /** Número del último caso cerrado, resuelto o no. */
  ultimo: number;
}

export type Almacen = Pick<Storage, 'getItem' | 'setItem'>;

export type Idioma = 'es' | 'en';

/** null si el navegador no deja usarlo. */
export function almacenLocal(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

export function leerIdioma(almacen: Almacen | null): Idioma | null {
  try {
    const x = almacen?.getItem(CLAVE_IDIOMA);
    return x === 'es' || x === 'en' ? x : null;
  } catch {
    return null;
  }
}

export function guardarIdioma(almacen: Almacen | null, idioma: Idioma): void {
  try {
    almacen?.setItem(CLAVE_IDIOMA, idioma);
  } catch { /* Vale para esta visita y no se recuerda. */ }
}

/**
 * Apunta que ya ha terminado el tutorial o abierto un caso, junto a la partida y
 * sin tocarla. No necesita caso: antes del estreno también se puede aprender.
 */
export function marcarIniciado(almacen: Almacen | null): void {
  try {
    let x: unknown = null;
    try {
      x = JSON.parse(almacen?.getItem(CLAVE) ?? 'null');
    } catch { /* Ilegible: no hay nada que conservar. */ }
    almacen?.setItem(CLAVE, JSON.stringify({ version: 1, ...(esObjeto(x) ? x : {}), iniciado: true }));
  } catch { /* Vale para esta visita y no se recuerda. */ }
}

export function estaIniciado(almacen: Almacen | null): boolean {
  try {
    const x: unknown = JSON.parse(almacen?.getItem(CLAVE) ?? 'null');
    return esObjeto(x) && x.iniciado === true;
  } catch {
    return false;
  }
}

const SIN_RACHA: Racha = { actual: 0, mejor: 0, ultimo: 0 };

export const huellaDe = (c: Pick<Caso, 'pistas' | 'forense'>): string =>
  [...c.pistas, c.forense].map((p) => p.texto).join('|');

/** Días seguidos resueltos. Si ayer no se jugó, la racha ya está rota. */
export const rachaVigente = (r: Racha, hoy: number): number => (r.ultimo >= hoy - 1 ? r.actual : 0);

/** Anota el final de un caso. Cada caso cuenta una sola vez, pase lo que pase después. */
export function anotar(r: Racha, numero: number, fin: Fin): Racha {
  if (numero <= r.ultimo) return r;
  const actual = fin === 'rendido' ? 0 : rachaVigente(r, numero) + 1;
  return { actual, mejor: Math.max(r.mejor, actual), ultimo: numero };
}

export function formatoTiempo(ms: number): string {
  const s = Math.floor(ms / 1000);
  const dos = (n: number) => String(n).padStart(2, '0');
  const [h, m] = [Math.floor(s / 3600), Math.floor(s / 60) % 60];
  return h > 0 ? `${h}:${dos(m)}:${dos(s % 60)}` : `${m}:${dos(s % 60)}`;
}

// Lo guardado puede estar roto o manipulado: todo se comprueba al leer.

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const natural = (x: unknown): number => (Number.isSafeInteger(x) && (x as number) >= 0 ? (x as number) : 0);

function leerTablero(x: unknown): Tablero | null {
  if (!esObjeto(x)) return null;
  const t = x as Tablero;
  const valido = Object.entries(x).every(([k, v]) => {
    const m = /^([0-8])-([0-8])$/.exec(k);
    if (!m || (v !== 'no' && v !== 'si')) return false;
    const [a, b] = [Number(m[1]), Number(m[2])];
    return a < b && categoriaDe(a) !== categoriaDe(b) && !(v === 'si' && tachadaPor(t, a, b));
  });
  return valido ? t : null;
}

function leerPartida(x: unknown): Partida | null {
  if (!esObjeto(x) || typeof x.huella !== 'string') return null;
  const tablero = leerTablero(x.tablero);
  if (!tablero) return null;
  const pasado = Array.isArray(x.pasado) ? x.pasado.map(leerTablero) : [];
  return {
    numero: natural(x.numero),
    huella: x.huella,
    tablero,
    pasado: pasado.every((t) => t !== null) ? pasado : [],
    tachadas: Array.isArray(x.tachadas) ? x.tachadas.filter((n) => Number.isInteger(n) && n >= 0 && n < 5) : [],
    fallidas: Array.isArray(x.fallidas) ? [...new Set(x.fallidas.filter((a) => typeof a === 'string' && /^[0-2]-[3-5]-[6-8]$/.test(a)))] : [],
    tiempo: natural(x.tiempo),
    fin: x.fin === 'resuelto' || x.fin === 'rendido' ? x.fin : null,
  };
}

function leerRacha(x: unknown): Racha {
  if (!esObjeto(x)) return SIN_RACHA;
  const actual = natural(x.actual);
  return { actual, mejor: Math.max(natural(x.mejor), actual), ultimo: natural(x.ultimo) };
}

export class Guardado {
  partida: Partida;
  racha: Racha;
  /** Ya ha terminado el tutorial o abierto algún caso, hoy u otro día. */
  iniciado: boolean;
  /** false si el navegador no deja guardar; se juega igual, sin recuerdo. */
  funciona = true;
  private readonly almacen: Almacen | null;
  private readonly clave: string;

  /** Con la clave de un ensayo no hay racha ni nada que apuntar fuera de la partida. */
  constructor(almacen: Almacen | null, caso: Pick<Caso, 'numero' | 'pistas' | 'forense'>, clave = CLAVE) {
    this.almacen = almacen;
    this.clave = clave;
    const huella = huellaDe(caso);
    const { partida, racha, iniciado } = this.leer();
    this.racha = racha;
    this.iniciado = iniciado;
    this.partida = partida?.numero === caso.numero && partida.huella === huella
      ? partida
      : { numero: caso.numero, huella, tablero: {}, pasado: [], tachadas: [], fallidas: [], tiempo: 0, fin: null };
    this.funciona = this.escribir();
  }

  private leer(): { partida: Partida | null; racha: Racha; iniciado: boolean } {
    try {
      const x: unknown = JSON.parse(this.almacen?.getItem(this.clave) ?? 'null');
      if (esObjeto(x)) return { partida: leerPartida(x.partida), racha: leerRacha(x.racha), iniciado: x.iniciado === true };
    } catch { /* Ilegible: se empieza de cero. */ }
    return { partida: null, racha: this.racha ?? SIN_RACHA, iniciado: false };
  }

  private escribir(): boolean {
    if (!this.almacen) return false;
    // Otra pestaña puede haberlo apuntado mientras tanto.
    this.iniciado ||= this.leer().iniciado;
    try {
      const diario = this.clave === CLAVE ? { racha: this.racha, iniciado: this.iniciado } : {};
      this.almacen.setItem(this.clave, JSON.stringify({ version: 1, partida: this.partida, ...diario }));
      return true;
    } catch {
      return false;
    }
  }

  guardar(cambios: Partial<Omit<Partida, 'numero' | 'huella' | 'fin'>>): void {
    this.partida = { ...this.partida, ...cambios };
    this.partida = { ...this.partida, pasado: this.partida.pasado.slice(-MAX_DESHACER) };
    // Otra pestaña puede haber seguido jugando: su racha manda, y un caso
    // que ya cerró (o uno posterior) no se pisa con esta partida a medias.
    const otra = this.leer();
    this.racha = otra.racha;
    if (otra.partida && !this.partida.fin) {
      const { numero, fin } = otra.partida;
      if (numero > this.partida.numero || (numero === this.partida.numero && fin)) return;
    }
    this.escribir();
  }

  /** Apunta una acusación fallida. Si ya estaba, no cuenta otra vez y devuelve false. */
  fallar(acusacion: readonly Entidad[], tiempo: number): boolean {
    const nueva = acusacion.join('-');
    if (this.partida.fallidas.includes(nueva)) return false;
    this.guardar({ fallidas: [...this.partida.fallidas, nueva], tiempo });
    return true;
  }

  iniciar(): void {
    if (this.iniciado) return;
    this.iniciado = true;
    marcarIniciado(this.almacen);
  }

  cerrar(fin: Fin): void {
    if (this.partida.fin) return;
    this.partida = { ...this.partida, fin };
    if (this.clave === CLAVE) this.racha = anotar(this.leer().racha, this.partida.numero, fin);
    this.escribir();
  }
}

/** Cronómetro que solo cuenta mientras el caso está a la vista. */
export class Cronometro {
  private acumulado: number;
  private desde: number | null = null;
  private readonly ahora: () => number;

  constructor(inicial: number, ahora: () => number) {
    this.acumulado = inicial;
    this.ahora = ahora;
  }

  get ms(): number {
    return Math.round(this.acumulado + (this.desde === null ? 0 : this.ahora() - this.desde));
  }

  seguir(): void {
    this.desde ??= this.ahora();
  }

  parar(): void {
    this.acumulado = this.ms;
    this.desde = null;
  }
}
