import { describe, expect, it } from 'vitest';
import { traducirReparto } from '../src/logica/ingles.ts';
import { pistasPosibles } from '../src/logica/pistas.ts';
import { soluciones } from '../src/logica/soluciones.ts';
import { type Dato, categoriaDe } from '../src/logica/tipos.ts';
import { type Tablero, marcaEn, tachadaPor, tocar } from '../src/ui/partida.ts';
import { TEXTOS } from '../src/ui/textos.ts';
import { CULPABLE, PASOS, REPARTO, SOLUCION, VENENO_CULPABLE, cumplido } from '../src/ui/tutorial-pasos.ts';

/** Da los toques que pide un paso, como haría el jugador. */
const jugar = (t: Tablero, paso: (typeof PASOS)[number]): Tablero =>
  paso.marcas.reduce((x, { a, b, valor }) => {
    const una = tocar(x, a, b);
    return valor === 'si' ? tocar(una, a, b) : una;
  }, t);

describe('tutorial', () => {
  it.each([['es', REPARTO], ['en', traducirReparto(REPARTO)]] as const)('en %s, cada pista se lee como en los casos', (idioma, reparto) => {
    const { pasos } = TEXTOS[idioma].tutorial;
    expect(pasos).toHaveLength(PASOS.length);
    const { negacion, afirmacion, doble } = pistasPosibles(reparto, SOLUCION);
    for (const [i, { datos }] of PASOS.entries()) {
      const suya = [...negacion, ...afirmacion, ...doble].find((p) => JSON.stringify(p.datos) === JSON.stringify(datos));
      // Sin el remate de las negaciones, que en el tutorial distraería.
      const frase = suya?.texto.replace(/^(.+?\.) .+$/, '$1') ?? '';
      expect(pasos[i]!.pista).toBe(frase);
    }
  });

  it('las pistas son las del caso de referencia y dan su solución', () => {
    const datos = PASOS.flatMap((p) => p.datos ?? []);
    expect(soluciones(datos)).toEqual([SOLUCION]);
    expect(SOLUCION[VENENO_CULPABLE]).toBe(CULPABLE);
  });

  it('cada marca se deduce de las pistas leídas hasta ese paso', () => {
    const leidas: Dato[] = [];
    for (const [i, paso] of PASOS.entries()) {
      leidas.push(...(paso.datos ?? []));
      for (const { a, b, valor } of paso.marcas) {
        expect(soluciones(leidas).every((x) => (x[a] === x[b]) === (valor === 'si')), `paso ${i + 1}`).toBe(true);
      }
    }
  });

  it('ningún orden de toques deja un paso atascado', () => {
    const ordenes = <T>(xs: readonly T[]): T[][] =>
      xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => ordenes(xs.filter((_, j) => j !== i)).map((r) => [x, ...r]));
    let t: Tablero = {};
    for (const [i, paso] of PASOS.entries()) {
      for (const marcas of ordenes(paso.marcas)) {
        expect(cumplido(jugar(t, { ...paso, marcas }), paso), `paso ${i + 1}`).toBe(true);
      }
      t = jugar(t, paso);
    }
  });

  it('se puede jugar de principio a fin y deja la cuadrícula completa', () => {
    let t: Tablero = {};
    for (const [i, paso] of PASOS.entries()) {
      expect(cumplido(t, paso)).toBe(false);
      for (const { a, b } of paso.marcas) expect(tachadaPor(t, a, b), `paso ${i + 1}`).toBeUndefined();
      t = jugar(t, paso);
      expect(cumplido(t, paso), `paso ${i + 1}`).toBe(true);
    }
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) {
      if (categoriaDe(a) === categoriaDe(b)) continue;
      const vista = marcaEn(t, a, b) ?? (tachadaPor(t, a, b) ? 'no' : undefined);
      expect(vista, `${a}-${b}`).toBe(SOLUCION[a] === SOLUCION[b] ? 'si' : 'no');
    }
  });
});
