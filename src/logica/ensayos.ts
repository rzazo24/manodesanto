/**
 * Los tres casos de ensayo. Son fijos y no salen del generador ni de la
 * semilla: su solución está aquí a la vista. Entre los tres pasan todos los
 * sospechosos, venenos y lugares, una vez cada uno.
 */
import { type Victima, LUGARES, SOSPECHOSOS, VENENOS } from './catalogo.ts';
import type { Caso } from './generador.ts';
import { type Reparto, ESPANOL } from './lengua.ts';
import { coletillasDe, conColetilla, pistaForense, pistasPosibles } from './pistas.ts';
import { resolver } from './solver.ts';
import { type Asignacion, type Entidad, type Pista, type PistaForense, LUGAR, VENENO, miembros } from './tipos.ts';

type Trio = readonly [string, string, string];

interface Guion {
  /** Propia: no está entre las de los casos diarios. */
  victima: Victima;
  sospechosos: Trio;
  venenos: Trio;
  lugares: Trio;
  solucion: Asignacion;
  culpable: Entidad;
  forense: PistaForense['tipo'];
  /** Tal como se leen. Tienen que ser pistas que sabe dar el juego: si no, salta un error. */
  pistas: readonly [string, string, string, string];
}

const GUIONES: readonly Guion[] = [
  {
    victima: { nombre: 'don Ildefonso, figurante', esquela: 'Se ofreció voluntario para un ensayo. Nadie le explicó de qué.' },
    sospechosos: ['Baltasar', 'doña Virtudes', 'don Práxedes'],
    venenos: ['el láudano', 'el arsénico', 'la cicuta'],
    lugares: ['el portal', 'el desván', 'el sótano'],
    solucion: [0, 1, 2, 2, 0, 1, 1, 2, 0], culpable: 2, forense: 'sintomas',
    pistas: [
      'Quien llevaba la cicuta estaba en el portal.',
      'Doña Virtudes no estuvo en el sótano. Su confesor le prohibió los sitios donde se divierte.',
      'Don Práxedes no estuvo en el sótano ni llevaba la cicuta.',
      'Quien estaba en el desván llevaba un veneno líquido.',
    ],
  },
  {
    victima: { nombre: 'don Crispín, apuntador de teatro', esquela: 'Se sabía de memoria la muerte de todos los demás.' },
    sospechosos: ['sor Escolástica', 'don Anselmo', 'doña Remedios'],
    venenos: ['el acónito', 'la belladona', 'el aceite fosforado'],
    lugares: ['el oratorio', 'la azotea', 'el patio'],
    solucion: [0, 1, 2, 2, 0, 1, 1, 0, 2], culpable: 0, forense: 'sintomas',
    pistas: [
      'Quien estaba en la azotea era de mano zurda.',
      'Sor Escolástica no llevaba el aceite fosforado. Con ese, los pacientes no dan ni las gracias.',
      'Quien estaba en el patio no gastaba anteojos.',
      'Una de dos: o sor Escolástica estaba en el oratorio, o doña Remedios llevaba el acónito. Las dos cosas, no.',
    ],
  },
  {
    victima: { nombre: 'doña Perpetua, modelo de escultores', esquela: 'Nunca se movía sin permiso. Hoy tampoco.' },
    sospechosos: ['don Fulgencio', 'Eulalia', 'Casilda'],
    venenos: ['la estricnina', 'el ácido prúsico', 'la digital'],
    lugares: ['la cocina', 'la rebotica', 'la alcoba'],
    solucion: [0, 1, 2, 1, 0, 2, 0, 1, 2], culpable: 0, forense: 'lugar',
    pistas: [
      'Casilda llevaba un veneno en polvo.',
      'Eulalia no estuvo en la cocina. Allí no dejan jurar en voz alta.',
      'La estricnina no estuvo en la alcoba.',
      'Eulalia, quien llevaba el ácido prúsico y quien estaba en la alcoba eran tres personas distintas.',
    ],
  },
];

/** Sus números, desde el 1. */
export const ENSAYOS: readonly number[] = GUIONES.map((_, i) => i + 1);

const buscar = <T extends { nombre: string }>(lista: readonly T[], nombres: Trio): T[] => nombres.map((n) => {
  const x = lista.find((y) => y.nombre === n);
  if (!x) throw new Error(`Falta en el catálogo: ${n}`);
  return x;
});

/** Un ensayo, con la misma forma que un caso diario para usar la misma pantalla. No tiene fecha. */
export function crearEnsayo(numero: number): Caso {
  const g = GUIONES[numero - 1];
  if (!g) throw new Error(`No hay ensayo ${numero}`);
  const reparto: Reparto = {
    sospechosos: buscar(SOSPECHOSOS, g.sospechosos), venenos: buscar(VENENOS, g.venenos), lugares: buscar(LUGARES, g.lugares),
    lengua: ESPANOL,
  };
  const posibles = Object.values(pistasPosibles(reparto, g.solucion)).flat()
    .flatMap((p) => [p, ...(coletillasDe(reparto, p) ?? []).map((_, i) => conColetilla(reparto, p, i))]);
  const pistas = g.pistas.map((texto): Pista => {
    const p = posibles.find((x) => x.texto === texto);
    if (!p) throw new Error(`El ensayo ${numero} no puede decir: ${texto}`);
    return p;
  });
  const revela = miembros(g.forense === 'lugar' ? LUGAR : VENENO).find((e) => g.solucion[e] === g.culpable)!;
  return {
    ...reparto, fecha: '', numero, victima: g.victima, pistas, solucion: g.solucion, culpable: g.culpable,
    forense: pistaForense(reparto, g.forense, revela),
    pasos: resolver(pistas).pasos,
  };
}
