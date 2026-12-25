import { describe, expect, it } from 'vitest';
import { culpablePronto, daMarcaDirecta, defectos, encadena, hayDirectaPartida, hayRedundancia, tandas } from '../src/logica/dificultad.ts';
import { resolver } from '../src/logica/solver.ts';
import { soluciones } from '../src/logica/soluciones.ts';
import type { Dato, Hecho } from '../src/logica/tipos.ts';

const si = (a: number, b: number): Hecho => ({ a, b, valor: true });
const no = (a: number, b: number): Hecho => ({ a, b, valor: false });
const pista = (...datos: Dato[]) => ({ datos });
const todos = (ps: { datos: Dato[] }[]) => ps.flatMap((p) => p.datos);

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
    expect(hayDirectaPartida(pistas)).toBe(false);
    expect(encadena(pistas)).toBe(true);
    expect(tandas(pistas)).toBe(3);
    expect(culpablePronto(pistas, BELLADONA)).toBe(false);
    expect(defectos(pistas, BELLADONA)).toEqual([]);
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
    expect(culpablePronto(pistas, PATIO)).toBe(false);
    expect(defectos(pistas, PATIO)).toEqual(['demasiadas ✓ directas']);
  });
});

describe('filtros', () => {
  it('una doble negación sobre la misma línea cuenta como ✓ directa', () => {
    expect(daMarcaDirecta(pista(no(0, 3), no(0, 4)))).toBe(true);
    expect(daMarcaDirecta(pista(no(0, 3), no(0, 6)))).toBe(false);
  });

  it('detecta una ✓ directa partida en dos pistas', () => {
    expect(hayDirectaPartida([pista(no(3, 6)), pista(no(3, 7))])).toBe(true);
    expect(hayDirectaPartida([pista(no(3, 6)), pista(no(4, 6)), pista(no(0, 6))])).toBe(false);
  });

  it('la detecta también en las pistas dobles, enteras o a medias', () => {
    // El primer caso #1: «2 no estuvo en 7 ni llevaba 4» y «2 no estuvo en 8».
    expect(hayDirectaPartida([pista(no(2, 7), no(2, 4)), pista(no(2, 8))])).toBe(true);
    expect(hayDirectaPartida([pista(no(2, 7), no(2, 4)), pista(no(2, 8), no(2, 3))])).toBe(true);
    // Contado desde el otro lado: «quien llevaba 3 no era 0 ni estuvo en 6» y «0 no llevaba 4».
    expect(hayDirectaPartida([pista(no(3, 0), no(3, 6)), pista(no(0, 4))])).toBe(true);
    // «Quien estaba en 6 no era 0 ni llevaba 3» y «quien estaba en 6 no era 1 ni llevaba 4».
    expect(hayDirectaPartida([pista(no(6, 0), no(6, 3)), pista(no(6, 1), no(6, 4))])).toBe(true);
    // Personas distintas, u otra cosa de la misma persona: no hay trampa.
    expect(hayDirectaPartida([pista(no(2, 7), no(2, 4)), pista(no(1, 8))])).toBe(false);
    expect(hayDirectaPartida([pista(no(2, 7), no(2, 4)), pista(no(1, 7), no(1, 3))])).toBe(false);
    // Repetir el mismo descarte es redundancia, no una ✓ partida.
    expect(hayDirectaPartida([pista(no(2, 7), no(2, 4)), pista(no(2, 7))])).toBe(false);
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
    expect(defectos(pistas, 3)).toContain('obliga a probar hipótesis');
  });

  it('descarta el caso si dos pistas y la forense señalan al culpable', () => {
    // Caso #1 de la primera versión: 0 lleva 3 y 2 no lleva 4, luego 1 lleva 4.
    const pistas = [pista(no(2, 4)), pista(no(5, 8)), pista(no(0, 6), no(5, 6)), pista(si(0, 3))];
    expect(culpablePronto(pistas, 4)).toBe(true);
    expect(defectos(pistas, 4)).toEqual(['✓ directa partida en dos pistas', 'el culpable sale con dos pistas']);
  });

  it('«una de dos»: el solver espera a saber una mitad para deducir la otra', () => {
    const opcion = pista({ una: si(0, 3), otra: si(1, 7) });
    expect(resolver([opcion]).pasos).toEqual([]);
    expect(resolver([opcion, pista(no(1, 7))]).cuadricula[0]![3]).toBe(true);
    expect(resolver([opcion, pista(si(1, 7))]).cuadricula[0]![3]).toBe(false);
    expect(soluciones(opcion.datos).every((x) => (x[3] === 0) !== (x[7] === 1))).toBe(true);
  });

  it('el solver avisa si las pistas se contradicen', () => {
    const r = resolver([pista(si(0, 3)), pista(si(1, 3))]);
    expect(r.contradiccion).toBe(true);
    expect(r.resuelto).toBe(false);
  });
});
