import { describe, expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { daMarcaDirecta, encadena, hayDirectaPartida, tandas } from '../src/logica/dificultad.ts';
import { ENSAYOS, crearEnsayo } from '../src/logica/ensayos.ts';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { apertura, firma } from '../src/logica/firma.ts';
import { type Caso, SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { CATALOGO_INGLES } from '../src/logica/ingles.ts';
import { coletillasDe } from '../src/logica/pistas.ts';
import { resolver } from '../src/logica/solver.ts';
import { ASIGNACIONES, contarSoluciones, cumple, soluciones } from '../src/logica/soluciones.ts';
import { type Dato, type Hecho, type Pista, esAlternativa } from '../src/logica/tipos.ts';

const fechas = Array.from({ length: 1000 }, (_, i) => sumarDias(FECHA_CASO_1, i));

/** La semilla real solo se comprueba donde la hay: en local, con .env.local. */
const semillas: [string, string][] = [['de prueba', SEMILLA_DE_PRUEBA]];
if (import.meta.env.VITE_SEMILLA) semillas.push(['real', import.meta.env.VITE_SEMILLA]);

describe.each(semillas)('1.000 fechas seguidas, semilla %s', (_, semilla) => {
  const casos = fechas.map((f) => generarCaso(f, semilla));
  /** Fechas de los casos que incumplen algo; lo correcto es que no haya ninguna. */
  const fallan = (malo: (c: (typeof casos)[number]) => boolean) => casos.filter(malo).map((c) => c.fecha);

  it('solución única, y es la del caso', () => {
    expect(fallan((c) => {
      const s = soluciones(c.pistas.flatMap((p) => p.datos));
      return s.length !== 1 || String(s[0]) !== String(c.solucion);
    })).toEqual([]);
  });

  it('las máscaras de bits dan lo mismo que comprobar las 36 asignaciones una a una', () => {
    expect(fallan((c) => c.pistas.some((_, i) => {
      const datos = c.pistas.slice(0, i + 1).flatMap((p) => p.datos);
      const lento = ASIGNACIONES.filter((x) => datos.every((d) => cumple(x, d)));
      return String(soluciones(datos)) !== String(lento) || contarSoluciones(datos) !== lento.length;
    }))).toEqual([]);
  });

  it('el solver humano las resuelve sin hipótesis y coincide con la fuerza bruta', () => {
    expect(fallan((c) => {
      const r = resolver(c.pistas);
      const coincide = r.pasos.every(({ hecho: h }) => (c.solucion[h.a] === c.solucion[h.b]) === h.valor);
      return !r.resuelto || !coincide;
    })).toEqual([]);
  });

  it('4 pistas lógicas, una ✓ directa como mucho (ni partida) y hay que encadenar', () => {
    expect(fallan((c) =>
      c.pistas.length !== 4 || c.pistas.filter(daMarcaDirecta).length > 1 || !encadena(c.pistas)
      || hayDirectaPartida(c.pistas),
    )).toEqual([]);
  });

  it('dos pistas nunca descartan, entre las dos, dos opciones de la misma persona', () => {
    // Contado aparte de hayDirectaPartida: qué le tacha cada pista a cada cual.
    const tacha = (p: Pista, quien: number, categoria: number) => (['negacion', 'doble', 'rasgo'].includes(p.tipo) ? p.datos : [])
      .flatMap((d) => (esAlternativa(d) || d.valor ? [] : [[d.a, d.b], [d.b, d.a]]))
      .filter(([x, y]) => x === quien && Math.floor(y! / 3) === categoria).map(([, y]) => y);
    const filas = [0, 1, 2].flatMap((s) => [[s, 1], [s, 2]]).concat([3, 4, 5].map((v) => [v, 2])) as [number, number][];
    expect(fallan((c) => filas.some(([quien, cat]) => c.pistas.some((p) => c.pistas.some((q) =>
      p !== q && tacha(p, quien, cat).some((x) => tacha(q, quien, cat).some((y) => x !== y))))))).toEqual([]);
  });

  it('ningún caso pasa de 5 tandas de deducción', () => {
    expect(fallan((c) => tandas(c.pistas) > 5)).toEqual([]);
  });

  it('la primera semana es más suave: 3 tandas y una ✓ directa hasta el caso 3, y 4 tandas como mucho hasta el 7', () => {
    const semana = casos.slice(0, 7);
    expect(semana.slice(0, 3).map((c) => [tandas(c.pistas), c.pistas.filter(daMarcaDirecta).length])).toEqual([[3, 1], [3, 1], [3, 1]]);
    expect(semana.filter((c) => tandas(c.pistas) > 4).map((c) => c.numero)).toEqual([]);
  });

  it('el caso 1 solo obliga a mirar las fichas por los síntomas, y no lleva pistas enrevesadas', () => {
    const uno = casos[0]!;
    expect(uno.forense.tipo).toBe('sintomas');
    expect(uno.pistas.filter((p) => ['rasgo', 'terna', 'alternativa'].includes(p.tipo))).toEqual([]);
  });

  it('ninguna pista redundante, ni entera ni a medias', () => {
    expect(fallan((c) => {
      const enteras = c.pistas.some((p) =>
        soluciones(c.pistas.filter((x) => x !== p).flatMap((x) => x.datos)).length === 1);
      const hechos = c.pistas.flatMap((p) => p.datos);
      return enteras || hechos.some((h) => soluciones(hechos.filter((x) => x !== h)).length === 1);
    })).toEqual([]);
  });

  it('ningún par de pistas lógicas, con la forense, determina al culpable', () => {
    expect(fallan((c) => c.pistas.some((p) => c.pistas.some((q) => p !== q
      && new Set(soluciones([...p.datos, ...q.datos]).map((s) => s[c.forense.revela])).size === 1,
    )))).toEqual([]);
  });

  it('ni la firma ni la apertura se repiten en días consecutivos', () => {
    const vispera = (c: (typeof casos)[number]) => casos[c.numero - 2];
    expect(fallan((c) => c.numero > 1 && firma(c.pistas) === firma(vispera(c)!.pistas))).toEqual([]);
    expect(fallan((c) => c.numero > 1 && apertura(c.pistas) === apertura(vispera(c)!.pistas))).toEqual([]);
  });

  it('en 365 días hay variedad: más de 200 firmas y ninguna pasa del 5 %', () => {
    const cuenta = new Map<string, number>();
    for (const c of casos.slice(0, 365)) cuenta.set(firma(c.pistas), (cuenta.get(firma(c.pistas)) ?? 0) + 1);
    expect(cuenta.size).toBeGreaterThan(200);
    expect(Math.max(...cuenta.values()) / 365).toBeLessThan(0.05);
  });

  it('la firma no depende de los nombres ni de su orden en la lista', () => {
    const girar = (e: number) => Math.floor(e / 3) * 3 + ((e + 1) % 3);
    const h = (x: Hecho): Hecho => ({ a: girar(x.a), b: girar(x.b), valor: x.valor });
    const d = (x: Dato): Dato => (esAlternativa(x) ? { una: h(x.una), otra: h(x.otra) } : h(x));
    expect(fallan((c) =>
      firma(c.pistas) !== firma(c.pistas.map((p) => ({ ...p, datos: p.datos.map(d) })).reverse()),
    )).toEqual([]);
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

  it('ninguna víctima se repite en 60 días', () => {
    expect(fallan((c) => casos.slice(Math.max(0, c.numero - 60), c.numero - 1).some((x) => x.victima === c.victima))).toEqual([]);
  });

  it('ninguna coletilla se repite en 7 días', () => {
    const dichas = (c: (typeof casos)[number]) => c.pistas.flatMap((p) => (p.coletilla === undefined ? [] : [coletillasDe(c, p)![p.coletilla]!]));
    expect(fallan((c) => dichas(c).some((x) => casos.slice(Math.max(0, c.numero - 8), c.numero - 1).some((y) => dichas(y).includes(x))))).toEqual([]);
    // Y no falta ninguna: todas las que la admiten la llevan, y al final del texto.
    expect(fallan((c) => c.pistas.some((p) => (coletillasDe(c, p) === null) !== (p.coletilla === undefined)))).toEqual([]);
    expect(fallan((c) => dichas(c).some((x) => !c.pistas.some((p) => p.texto.endsWith(`. ${x}`))))).toEqual([]);
  });

  it('ningún caso diario es un ensayo: ni el reparto, ni las pistas juntas, ni la víctima', () => {
    const reparto = (c: Caso) => [...c.sospechosos, ...c.venenos, ...c.lugares].map((x) => x.nombre).sort().join();
    const pistas = (c: Caso) => c.pistas.map((p) => p.texto).sort().join();
    for (const e of ENSAYOS.map(crearEnsayo)) {
      expect(fallan((c) => reparto(c) === reparto(e) || pistas(c) === pistas(e) || c.victima.nombre === e.victima.nombre)).toEqual([]);
    }
  });

  it('la misma fecha da siempre el mismo caso', { timeout: 30_000 }, () => {
    expect([...fechas].reverse().map((f) => generarCaso(f, semilla)).reverse()).toEqual(casos);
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

  it('60 víctimas, sin repetir nombre ni esquela, y ninguna se llama como un sospechoso', () => {
    expect(VICTIMAS).toHaveLength(60);
    const pila = VICTIMAS.map((v) => v.nombre.split(',')[0]!);
    expect(new Set(pila).size).toBe(60);
    expect(new Set(VICTIMAS.map((v) => v.esquela)).size).toBe(60);
    expect(pila.filter((n) => SOSPECHOSOS.some((s) => s.nombre.split(' ').at(-1) === n.split(' ').at(-1)))).toEqual([]);
  });

  it('ni las esquelas ni las coletillas nombran venenos, síntomas, lugares o rasgos', () => {
    for (const { venenos, lugares, sospechosos, victimas, rasgos } of [
      { venenos: VENENOS, lugares: LUGARES, sospechosos: SOSPECHOSOS, victimas: VICTIMAS, rasgos: ['anteojos', 'luto', 'zurd', 'diestr', 'polvo', 'líquido', ' luz'] },
      { ...CATALOGO_INGLES, rasgos: ['spectacles', 'mourning cl', 'left-handed', 'right-handed', 'powder', 'liquid', ' light '] },
    ]) {
      const prohibido = [...rasgos, ...venenos.flatMap((v) => [v.nombre, ...v.sintomas]), ...lugares.map((l) => l.nombre)]
        .map((x) => x.replace(/^(el|la|the|an?) /, '').toLowerCase());
      const textos = [...victimas.map((v) => v.esquela), ...sospechosos.flatMap((s) => [...s.rematesLugar, ...s.rematesVeneno])];
      expect(textos.filter((x) => prohibido.some((p) => x.toLowerCase().includes(p)))).toEqual([]);
      const coletillas = sospechosos.flatMap((s) => [...s.rematesLugar, ...s.rematesVeneno]);
      expect(new Set(coletillas).size).toBe(72);
    }
  });
});
