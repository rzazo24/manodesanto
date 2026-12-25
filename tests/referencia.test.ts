import { describe, expect, it } from 'vitest';
import { daMarcaDirecta, defectos, encadena, hayRedundancia } from '../src/logica/dificultad.ts';
import { resolver } from '../src/logica/solver.ts';
import { soluciones } from '../src/logica/soluciones.ts';
import type { Hecho } from '../src/logica/tipos.ts';

const si = (a: number, b: number): Hecho => ({ a, b, valor: true });
const no = (a: number, b: number): Hecho => ({ a, b, valor: false });
const pista = (...hechos: Hecho[]) => ({ hechos });
const todos = (ps: { hechos: Hecho[] }[]) => ps.flatMap((p) => p.hechos);

describe('caso de referencia: Anselmo, Remedios y Casilda', () => {
  const [ANSELMO, REMEDIOS, CASILDA, ARSENICO, BELLADONA, ESTRICNINA, REBOTICA, SOTANO, PATIO] =
    [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
  const pistas = [
    pista(si(ARSENICO, PATIO)),
    pista(no(CASILDA, PATIO), no(CASILDA, BELLADONA)),
    pista(no(ESTRICNINA, SOTANO)),
    pista(no(REMEDIOS, PATIO)),
  ];

  it('tiene una única solución, la esperada', () => {
    // Dueño de cada veneno y de cada lugar, en el orden de las entidades.
    expect(soluciones(todos(pistas))).toEqual([
      [0, 1, 2, ANSELMO, REMEDIOS, CASILDA, CASILDA, REMEDIOS, ANSELMO],
    ]);
  });

  it('el solver humano llega a esa solución y la forense señala a Remedios', () => {
    const { resuelto, cuadricula } = resolver(pistas);
    expect(resuelto).toBe(true);
    for (const [s, v, l] of [
      [ANSELMO, ARSENICO, PATIO], [REMEDIOS, BELLADONA, SOTANO], [CASILDA, ESTRICNINA, REBOTICA],
    ] as const) {
      expect(cuadricula[s]![v]).toBe(true);
      expect(cuadricula[s]![l]).toBe(true);
      expect(cuadricula[v]![l]).toBe(true);
    }
    expect([ANSELMO, REMEDIOS, CASILDA].filter((s) => cuadricula[s]![BELLADONA])).toEqual([REMEDIOS]);
  });

  it('cumple todas las reglas de dificultad', () => {
    expect(pistas.map(daMarcaDirecta)).toEqual([true, false, false, false]);
    expect(encadena(pistas)).toBe(true);
    expect(defectos(pistas)).toEqual([]);
  });
});

describe('segundo caso: Virtudes, Práxedes y Escolástica', () => {
  const [VIRTUDES, PRAXEDES, ESCOLASTICA, ARSENICO, LAUDANO, ESTRICNINA, , SOTANO, PATIO] =
    [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
  const pistas = [
    pista(si(ARSENICO, SOTANO)),
    pista(no(VIRTUDES, SOTANO)),
    pista(si(PRAXEDES, LAUDANO)),
    pista(no(ESTRICNINA, PATIO)),
  ];

  it('tiene una única solución', () => {
    expect(soluciones(todos(pistas))).toEqual([
      [0, 1, 2, ESCOLASTICA, PRAXEDES, VIRTUDES, VIRTUDES, ESCOLASTICA, PRAXEDES],
    ]);
    expect(resolver(pistas).resuelto).toBe(true);
  });

  it('no pasa el filtro de dificultad: da dos ✓ directas', () => {
    expect(defectos(pistas)).toEqual(['demasiadas ✓ directas']);
  });
});

describe('filtros', () => {
  it('una doble negación sobre la misma línea cuenta como ✓ directa', () => {
    expect(daMarcaDirecta(pista(no(0, 3), no(0, 4)))).toBe(true);
    expect(daMarcaDirecta(pista(no(0, 3), no(0, 6)))).toBe(false);
  });

  it('detecta media pista redundante', () => {
    // 1 lleva 4 y 0 no lleva 3, luego «2 no lleva 4» sobra.
    expect(hayRedundancia([pista(si(0, 3)), pista(si(1, 4)), pista(si(0, 6)), pista(si(1, 7), no(2, 4))])).toBe(true);
  });

  it('descarta un caso de solución única que obliga a probar hipótesis', () => {
    const pistas = [
      pista(no(0, 5), no(0, 7)), pista(no(1, 3), no(1, 8)),
      pista(no(2, 4), no(2, 6)), pista(no(3, 7), no(4, 6)),
    ];
    expect(soluciones(todos(pistas))).toHaveLength(1);
    expect(resolver(pistas).resuelto).toBe(false);
    expect(defectos(pistas)).toContain('obliga a probar hipótesis');
  });

  it('el solver avisa si las pistas se contradicen', () => {
    const r = resolver([pista(si(0, 3)), pista(si(1, 3))]);
    expect(r.contradiccion).toBe(true);
    expect(r.resuelto).toBe(false);
  });
});
