import { describe, expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { defectos, tandas } from '../src/logica/dificultad.ts';
import { ENSAYOS, crearEnsayo } from '../src/logica/ensayos.ts';
import { traducirCaso } from '../src/logica/ingles.ts';
import { resolver } from '../src/logica/solver.ts';
import { soluciones } from '../src/logica/soluciones.ts';
import { solucionPorSospechoso } from '../src/logica/texto.ts';
import { type Almacen, CLAVE, Guardado, claveDeEnsayo, estaIniciado, marcarIniciado } from '../src/ui/guardado.ts';
import { TEXTOS } from '../src/ui/textos.ts';

const ensayos = ENSAYOS.map(crearEnsayo);

function memoria(): Almacen & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v) };
}

describe('los tres ensayos', () => {
  it('son tres, con las reglas de los casos diarios y de 3 o 4 tandas', () => {
    expect(ENSAYOS).toEqual([1, 2, 3]);
    for (const c of ensayos) expect(defectos(c.pistas, c.forense.revela), `ensayo ${c.numero}`).toEqual([]);
    expect(ensayos.map((c) => tandas(c.pistas))).toEqual([3, 4, 3]);
  });

  it('solución única, la misma por fuerza bruta y paso a paso', () => {
    for (const c of ensayos) {
      expect(soluciones(c.pistas.flatMap((p) => p.datos))).toEqual([c.solucion]);
      const r = resolver(c.pistas);
      expect(r.resuelto).toBe(true);
      expect(r.pasos.every(({ hecho: h }) => (c.solucion[h.a] === c.solucion[h.b]) === h.valor)).toBe(true);
      expect(c.solucion[c.forense.revela]).toBe(c.culpable);
    }
  });

  it('son fijos: esta es su solución', () => {
    expect(ensayos.map((c) => solucionPorSospechoso(c).map((s) => `${s.culpable ? '☠ ' : ''}${s.nombre}: ${s.veneno}, ${s.lugar}`))).toEqual([
      ['Baltasar: el arsénico, el sótano', 'doña Virtudes: la cicuta, el portal', '☠ don Práxedes: el láudano, el desván'],
      ['☠ sor Escolástica: la belladona, la azotea', 'don Anselmo: el aceite fosforado, el oratorio', 'doña Remedios: el acónito, el patio'],
      ['☠ don Fulgencio: el ácido prúsico, la cocina', 'Eulalia: la estricnina, la rebotica', 'Casilda: la digital, la alcoba'],
    ]);
    expect(ensayos.map((c) => c.forense.tipo)).toEqual(['sintomas', 'sintomas', 'lugar']);
  });

  it('entre los tres salen todos los sospechosos, venenos y lugares, sin repetir', () => {
    for (const [cual, catalogo] of [['sospechosos', SOSPECHOSOS], ['venenos', VENENOS], ['lugares', LUGARES]] as const) {
      expect(ensayos.flatMap((c) => c[cual].map((x) => x.nombre)).sort()).toEqual(catalogo.map((x) => x.nombre).sort());
    }
  });

  it('las víctimas son suyas, en los dos idiomas, y no dan pistas', () => {
    const pila = (nombre: string) => nombre.split(',')[0]!.split(' ').at(-1)!;
    const usados = [...VICTIMAS, ...SOSPECHOSOS].map((x) => pila(x.nombre));
    for (const c of ensayos) {
      expect(usados).not.toContain(pila(c.victima.nombre));
      const en = traducirCaso(c);
      expect(en.victima.esquela).not.toBe(c.victima.esquela);
      for (const x of [c, en]) for (const n of [...x.sospechosos, ...x.venenos, ...x.lugares]) {
        expect(x.victima.esquela.toLowerCase()).not.toContain(n.nombre.replace(/^(el|la|the) /, '').toLowerCase());
      }
    }
    expect(new Set(ensayos.map((c) => c.victima.nombre)).size).toBe(3);
  });

  it('se llaman Ensayo 1, 2 y 3', () => {
    expect(ENSAYOS.map(TEXTOS.es.ensayos.nombre)).toEqual(['Ensayo 1', 'Ensayo 2', 'Ensayo 3']);
    expect(ENSAYOS.map(TEXTOS.en.ensayos.nombre)).toEqual(['Practice case 1', 'Practice case 2', 'Practice case 3']);
  });
});

describe('progreso de los ensayos', () => {
  const abrir = (m: Almacen, n: number) => new Guardado(m, crearEnsayo(n), claveDeEnsayo(n));

  it('se recuerda, cada uno por su lado', () => {
    const m = memoria();
    const uno = abrir(m, 1);
    uno.guardar({ tablero: { '0-3': 'no' }, tiempo: 5000 });
    uno.fallar([0, 3, 6], 6000);
    abrir(m, 2).cerrar('resuelto');
    expect(abrir(m, 1).partida).toMatchObject({ tablero: { '0-3': 'no' }, tiempo: 6000, fallidas: ['0-3-6'], fin: null });
    expect(abrir(m, 2).partida.fin).toBe('resuelto');
    expect(abrir(m, 3).partida).toMatchObject({ tablero: {}, tiempo: 0, fin: null });
  });

  it('no toca la partida del día, ni la racha, ni si ha aprendido a jugar', () => {
    const m = memoria();
    marcarIniciado(m);
    const antes = m.datos.get(CLAVE);
    for (const [n, fin] of [[1, 'resuelto'], [2, 'rendido'], [3, 'resuelto']] as const) {
      const g = abrir(m, n);
      g.guardar({ tiempo: 1000 });
      g.cerrar(fin);
      expect(g.racha).toEqual({ actual: 0, mejor: 0, ultimo: 0 });
      expect(Object.keys(JSON.parse(m.datos.get(claveDeEnsayo(n))!)).sort()).toEqual(['partida', 'version']);
    }
    expect(m.datos.get(CLAVE)).toBe(antes);
  });

  it('la partida del día tampoco toca los ensayos', () => {
    const m = memoria();
    abrir(m, 1).guardar({ tiempo: 7000 });
    const antes = m.datos.get(claveDeEnsayo(1));
    new Guardado(m, crearEnsayo(1)).cerrar('resuelto');
    expect(m.datos.get(claveDeEnsayo(1))).toBe(antes);
  });
});

it('se sabe si ya ha terminado el tutorial, sin fiarse de lo guardado', () => {
  const m = memoria();
  expect(estaIniciado(m)).toBe(false);
  marcarIniciado(m);
  expect(estaIniciado(m)).toBe(true);
  for (const roto of ['no es json', '[]', '7', '{"iniciado":"sí"}']) {
    expect(estaIniciado({ getItem: () => roto, setItem: () => {} })).toBe(false);
  }
  expect(estaIniciado(null)).toBe(false);
  expect(estaIniciado({ getItem: () => { throw new Error('no'); }, setItem: () => {} })).toBe(false);
});
