import { describe, expect, it } from 'vitest';
import { SOSPECHOSOS, VENENOS } from '../src/logica/catalogo.ts';
import { daMarcaDirecta, encadena } from '../src/logica/dificultad.ts';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { generarCaso } from '../src/logica/generador.ts';
import { resolver } from '../src/logica/solver.ts';
import { soluciones } from '../src/logica/soluciones.ts';

const fechas = Array.from({ length: 1000 }, (_, i) => sumarDias(FECHA_CASO_1, i));
const casos = fechas.map(generarCaso);
/** Fechas de los casos que incumplen algo; lo correcto es que no haya ninguna. */
const fallan = (malo: (c: (typeof casos)[number]) => boolean) => casos.filter(malo).map((c) => c.fecha);

describe('1.000 fechas seguidas', () => {
  it('solución única, y es la del caso', () => {
    expect(fallan((c) => {
      const s = soluciones(c.pistas.flatMap((p) => p.hechos));
      return s.length !== 1 || String(s[0]) !== String(c.solucion);
    })).toEqual([]);
  });

  it('el solver humano las resuelve sin hipótesis y coincide con la fuerza bruta', () => {
    expect(fallan((c) => {
      const r = resolver(c.pistas);
      const coincide = r.pasos.every(({ hecho: h }) => (c.solucion[h.a] === c.solucion[h.b]) === h.valor);
      return !r.resuelto || !coincide;
    })).toEqual([]);
  });

  it('4 pistas lógicas, una ✓ directa como mucho y hay que encadenar', () => {
    expect(fallan((c) =>
      c.pistas.length !== 4 || c.pistas.filter(daMarcaDirecta).length > 1 || !encadena(c.pistas),
    )).toEqual([]);
  });

  it('ninguna pista redundante, ni entera ni a medias', () => {
    expect(fallan((c) => {
      const enteras = c.pistas.some((p) =>
        soluciones(c.pistas.filter((x) => x !== p).flatMap((x) => x.hechos)).length === 1);
      const hechos = c.pistas.flatMap((p) => p.hechos);
      return enteras || hechos.some((h) => soluciones(hechos.filter((x) => x !== h)).length === 1);
    })).toEqual([]);
  });

  it('la forense alterna síntomas y lugar, y señala solo al culpable', () => {
    expect(fallan((c) =>
      c.forense.tipo !== (c.numero % 2 === 1 ? 'sintomas' : 'lugar')
      || Math.floor(c.forense.revela / 3) !== (c.forense.tipo === 'sintomas' ? 1 : 2)
      || c.solucion[c.forense.revela] !== c.culpable,
    )).toEqual([]);
  });

  it('no se repite ningún caso ni nada dentro de un caso', () => {
    const firma = (c: (typeof casos)[number]) => JSON.stringify([
      c.pistas.map((p) => p.texto).sort(), c.forense.texto,
      [...c.sospechosos, ...c.venenos, ...c.lugares].map((x) => x.nombre).sort(),
    ]);
    expect(new Set(casos.map(firma)).size).toBe(casos.length);
    expect(fallan((c) => [c.sospechosos, c.venenos, c.lugares].some((l) => new Set<unknown>(l).size !== 3))).toEqual([]);
  });

  it('la misma fecha da siempre el mismo caso', () => {
    expect([...fechas].reverse().map(generarCaso).reverse()).toEqual(casos);
  });
});

describe('catálogo', () => {
  it('ningún síntoma se repite entre venenos', () => {
    const sintomas = VENENOS.flatMap((v) => v.sintomas);
    expect(new Set(sintomas).size).toBe(sintomas.length);
  });

  it('no hay nombres repetidos', () => {
    expect(new Set(SOSPECHOSOS.map((s) => s.nombre)).size).toBe(SOSPECHOSOS.length);
  });
});
