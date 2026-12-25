/**
 * Guion del tutorial: el caso de referencia (Anselmo, Remedios y Casilda).
 * Solo datos y comprobaciones, sin DOM.
 */
import { LUGARES, SOSPECHOSOS, VENENOS } from '../logica/catalogo.ts';
import type { Reparto } from '../logica/pistas.ts';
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
};

const [ANSELMO, REMEDIOS, CASILDA, ARSENICO, BELLADONA, ESTRICNINA, REBOTICA, SOTANO, PATIO] =
  [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export const SOLUCION: Asignacion = [0, 1, 2, ANSELMO, REMEDIOS, CASILDA, CASILDA, REMEDIOS, ANSELMO];
export const CULPABLE: Entidad = REMEDIOS;
export const VENENO_CULPABLE: Entidad = BELLADONA;

export interface PasoTutorial {
  /** Pista que se lee en este paso, si hay. */
  pista?: { texto: string; datos: Dato[] };
  texto: string;
  /** Casillas que hay que marcar, y con qué. */
  marcas: { a: Entidad; b: Entidad; valor: Marca }[];
  /** Lo que se dice al completarlo. */
  logro: string;
}

const si = (a: Entidad, b: Entidad) => ({ a, b, valor: 'si' as const });
const no = (a: Entidad, b: Entidad) => ({ a, b, valor: 'no' as const });

export const PASOS: readonly PasoTutorial[] = [
  {
    pista: { texto: 'Quien llevaba el arsénico estaba en el patio.', datos: [{ a: ARSENICO, b: PATIO, valor: true }] },
    texto: 'Un toque pone ✗ y otro, ✓. Toque dos veces la casilla iluminada, donde se cruzan el patio y el arsénico.',
    marcas: [si(PATIO, ARSENICO)],
    logro: 'Al poner ✓, el resto de su fila y de su columna se tacha solo: ni otro veneno en el patio ni el arsénico en otro lugar.',
  },
  {
    pista: {
      texto: 'Casilda no estuvo en el patio ni llevaba la belladona.',
      datos: [{ a: CASILDA, b: PATIO, valor: false }, { a: CASILDA, b: BELLADONA, valor: false }],
    },
    texto: 'Una pista puede dar dos datos. Ponga ✗ en las dos casillas.',
    marcas: [no(CASILDA, PATIO), no(CASILDA, BELLADONA)],
    logro: 'Dos datos anotados. Ahora viene lo bueno: juntarlos con lo que ya sabía.',
  },
  {
    texto: 'El arsénico estaba en el patio, y Casilda no. Luego Casilda no llevaba el arsénico: póngale ✗.',
    marcas: [no(CASILDA, ARSENICO)],
    logro: 'Ninguna pista lo decía. Cruzar dos datos es la mitad del oficio.',
  },
  {
    texto: 'Casilda no llevaba ni el arsénico ni la belladona. Solo le queda un veneno: póngale ✓.',
    marcas: [si(CASILDA, ESTRICNINA)],
    logro: 'La otra mitad del oficio: con dos ✗ en una línea, lo que queda es ✓.',
  },
  {
    pista: { texto: 'La estricnina no estuvo en el sótano.', datos: [{ a: ESTRICNINA, b: SOTANO, valor: false }] },
    texto: 'Ponga ✗ y mire la columna de la estricnina: solo queda un lugar para ella. Y otro para la belladona.',
    marcas: [no(SOTANO, ESTRICNINA), si(REBOTICA, ESTRICNINA), si(SOTANO, BELLADONA)],
    logro: 'Cada veneno ya tiene su lugar. Falta saber quién andaba con cada uno.',
  },
  {
    pista: { texto: 'Doña Remedios no estuvo en el patio.', datos: [{ a: REMEDIOS, b: PATIO, valor: false }] },
    texto: 'Póngale ✗. Como Casilda tampoco estuvo, en el patio solo pudo estar una persona: márquela con ✓.',
    marcas: [no(REMEDIOS, PATIO), si(ANSELMO, PATIO)],
    logro: 'Ya no quedan pistas por leer, y aún faltan casillas. No hacen falta más: sale todo de lo que hay.',
  },
  {
    texto: 'Remate usted. Casilda llevaba la estricnina: ¿dónde estaba? ¿Qué lugar le queda a doña Remedios? ¿Y qué veneno a cada uno? Ponga ✓ en las cuatro.',
    marcas: [si(CASILDA, REBOTICA), si(REMEDIOS, SOTANO), si(ANSELMO, ARSENICO), si(REMEDIOS, BELLADONA)],
    logro: 'Cuadrícula completa, y sin una sola corazonada.',
  },
];

/** Una ✗ también vale si la ha puesto sola un ✓: el orden de los toques da igual. */
export const cumplido = (t: Tablero, paso: PasoTutorial): boolean =>
  paso.marcas.every(({ a, b, valor }) =>
    (marcaEn(t, a, b) ?? (tachadaPor(t, a, b) ? 'no' : undefined)) === valor);
