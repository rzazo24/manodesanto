/**
 * Guion del tutorial: el caso de referencia (Anselmo, Remedios y Casilda).
 * Solo datos y comprobaciones, sin DOM. Lo que se dice en cada paso está en textos.ts.
 */
import { LUGARES, SOSPECHOSOS, VENENOS } from '../logica/catalogo.ts';
import { type Reparto, ESPANOL } from '../logica/lengua.ts';
import type { Asignacion, Dato, Entidad } from '../logica/tipos.ts';
import { type Marca, type Tablero, marcaEn, tachadaPor } from './partida.ts';

const elegir = <T extends { nombre: string }>(lista: readonly T[], ...nombres: string[]): T[] =>
  nombres.map((n) => {
    const x = lista.find((y) => y.nombre === n);
    if (!x) throw new Error(`Falta en el catálogo: ${n}`);
    return x;
  });

export const REPARTO: Reparto = {
  sospechosos: elegir(SOSPECHOSOS, 'don Anselmo', 'doña Remedios', 'Casilda'),
  venenos: elegir(VENENOS, 'el arsénico', 'la belladona', 'la estricnina'),
  lugares: elegir(LUGARES, 'la rebotica', 'el sótano', 'el patio'),
  lengua: ESPANOL,
};

const [ANSELMO, REMEDIOS, CASILDA, ARSENICO, BELLADONA, ESTRICNINA, REBOTICA, SOTANO, PATIO] =
  [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export const SOLUCION: Asignacion = [0, 1, 2, ANSELMO, REMEDIOS, CASILDA, CASILDA, REMEDIOS, ANSELMO];
export const CULPABLE: Entidad = REMEDIOS;
export const VENENO_CULPABLE: Entidad = BELLADONA;

export interface PasoTutorial {
  /** Lo que aporta la pista que se lee en este paso, si hay. */
  datos?: Dato[];
  /** Casillas que hay que marcar, y con qué. */
  marcas: { a: Entidad; b: Entidad; valor: Marca }[];
}

const si = (a: Entidad, b: Entidad) => ({ a, b, valor: 'si' as const });
const no = (a: Entidad, b: Entidad) => ({ a, b, valor: 'no' as const });

export const PASOS: readonly PasoTutorial[] = [
  { datos: [{ a: ARSENICO, b: PATIO, valor: true }], marcas: [si(PATIO, ARSENICO)] },
  {
    datos: [{ a: CASILDA, b: PATIO, valor: false }, { a: CASILDA, b: BELLADONA, valor: false }],
    marcas: [no(CASILDA, PATIO), no(CASILDA, BELLADONA)],
  },
  { marcas: [no(CASILDA, ARSENICO)] },
  { marcas: [si(CASILDA, ESTRICNINA)] },
  {
    datos: [{ a: ESTRICNINA, b: SOTANO, valor: false }],
    marcas: [no(SOTANO, ESTRICNINA), si(REBOTICA, ESTRICNINA), si(SOTANO, BELLADONA)],
  },
  { datos: [{ a: REMEDIOS, b: PATIO, valor: false }], marcas: [no(REMEDIOS, PATIO), si(ANSELMO, PATIO)] },
  { marcas: [si(CASILDA, REBOTICA), si(REMEDIOS, SOTANO), si(ANSELMO, ARSENICO), si(REMEDIOS, BELLADONA)] },
];

/** Una ✗ también vale si la ha puesto sola un ✓: el orden de los toques da igual. */
export const cumplido = (t: Tablero, paso: PasoTutorial): boolean =>
  paso.marcas.every(({ a, b, valor }) =>
    (marcaEn(t, a, b) ?? (tachadaPor(t, a, b) ? 'no' : undefined)) === valor);
