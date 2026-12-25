/**
 * La versión inglesa tiene que decir exactamente lo mismo. Se comprueba al
 * revés: se lee cada pista en inglés y de la frase se sacan otra vez los datos.
 */
import { describe, expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { ENSAYOS, crearEnsayo } from '../src/logica/ensayos.ts';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { type Caso, SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { CATALOGO_INGLES, traducirCaso } from '../src/logica/ingles.ts';
import type { Reparto } from '../src/logica/lengua.ts';
import { pistasPosibles } from '../src/logica/pistas.ts';
import { explicar, explicarForense } from '../src/logica/texto.ts';
import { type Dato, type Entidad, type Hecho, type Pista, esAlternativa, miembros } from '../src/logica/tipos.ts';
import { idiomaDelNavegador } from '../src/ui/idioma.ts';
import { TEXTOS } from '../src/ui/textos.ts';

const dias = Array.from({ length: 365 }, (_, i) => generarCaso(sumarDias(FECHA_CASO_1, i), SEMILLA_DE_PRUEBA));
// Los ensayos pasan por las mismas comprobaciones que los casos diarios.
const pares = [...dias, ...ENSAYOS.map(crearEnsayo)].map((es) => [es, traducirCaso(es)] as const);

// Lector de pistas en inglés, sin usar nada de ingles.ts salvo los nombres.

function lector(r: Reparto) {
  const buscar = (nombre: string): Entidad => {
    const e = [...r.sospechosos, ...r.venenos, ...r.lugares].findIndex((x) => x.nombre === nombre);
    if (e < 0) throw new Error(`¿Quién es «${nombre}»?`);
    return e;
  };
  /** «carrying arsenic», «in the attic», «Casilda» o «the person carrying arsenic». */
  const quien = (s: string): Entidad => buscar(s.replace(/^the person /i, '').replace(/^(carrying|in|on) /, ''));
  const hecho = (s: string): Hecho => {
    const m = /^there was (no )?(.+) (?:in|on) (the .+)$/i.exec(s);
    if (m) return { a: buscar(m[2]!), b: buscar(m[3]!), valor: !m[1] };
    const n = /^(.+) was (not )?(.+)$/.exec(s)!;
    return { a: quien(n[1]!), b: quien(n[3]!), valor: !n[2] };
  };
  const rasgos: [RegExp, 0 | 1 | 2, (e: number) => boolean][] = [
    [/ wore spectacles$/, 0, (i) => r.sospechosos[i]!.anteojos], [/ did not wear spectacles$/, 0, (i) => !r.sospechosos[i]!.anteojos],
    [/ was dressed in mourning$/, 0, (i) => r.sospechosos[i]!.luto], [/ was not dressed in mourning$/, 0, (i) => !r.sospechosos[i]!.luto],
    [/ was left-handed$/, 0, (i) => r.sospechosos[i]!.zurdera], [/ was right-handed$/, 0, (i) => !r.sospechosos[i]!.zurdera],
    [/ was carrying a powdered poison$/, 1, (i) => r.venenos[i]!.enPolvo], [/ was carrying a liquid poison$/, 1, (i) => !r.venenos[i]!.enPolvo],
    [/ was somewhere with natural light$/, 2, (i) => r.lugares[i]!.luzNatural], [/ was somewhere without natural light$/, 2, (i) => !r.lugares[i]!.luzNatural],
  ];
  return (texto: string): Dato[] => {
    const s = texto.replace(/^(.+?)\..*$/, '$1');
    const no = (a: Entidad, ...bs: Entidad[]): Hecho[] => bs.map((b) => ({ a, b, valor: false }));
    for (const [marca, cat, tiene] of rasgos) {
      if (!marca.test(s)) continue;
      const a = quien(s.replace(marca, ''));
      const encajan = miembros(cat).filter((e) => tiene(e % 3));
      return encajan.length === 1 ? [{ a, b: encajan[0]!, valor: true }] : no(a, ...miembros(cat).filter((e) => !encajan.includes(e)));
    }
    let m: RegExpExecArray | null;
    if ((m = /^These were three different people: (.+); (.+); and (.+)$/.exec(s))) {
      const [x, y, z] = [quien(m[1]!), quien(m[2]!), quien(m[3]!)];
      return [...no(x, y, z), ...no(y, z)];
    }
    if ((m = /^(.+) and (.+) were (.+) and (.+), though not necessarily in that order$/.exec(s))) {
      const [x, y, v, l] = [quien(m[1]!), quien(m[2]!), quien(m[3]!), quien(m[4]!)];
      const tercero = miembros(0).find((e) => e !== x && e !== y)!;
      return [...no(tercero, v, l), ...no(v, l)];
    }
    if (/\beither\b/i.test(s)) expect(texto).toMatch(/\. One or the other, not both\.$/);
    if ((m = /^Either (.+), or (.+)$/.exec(s))) return [{ una: hecho(m[1]!), otra: hecho(m[2]!) }];
    if ((m = /^(.+) was either (.+) or (.+)$/.exec(s))) {
      const a = quien(m[1]!);
      return [{ una: { a, b: quien(m[2]!), valor: true }, otra: { a, b: quien(m[3]!), valor: true } }];
    }
    if ((m = /^(.+) was neither (.+) nor (.+)$/.exec(s) ?? /^(.+) was not (.+) and was not (.+)$/.exec(s))) {
      return no(quien(m[1]!), quien(m[2]!), quien(m[3]!));
    }
    return [hecho(s)];
  };
}

const firmaHecho = ({ a, b, valor }: Hecho): string => `${Math.min(a, b)}${valor ? '=' : '≠'}${Math.max(a, b)}`;
const firmaDatos = (datos: readonly Dato[]): string =>
  datos.map((d) => (esAlternativa(d) ? `(${[d.una, d.otra].map(firmaHecho).sort().join('|')})` : firmaHecho(d))).sort().join(' ');
const malLeidas = (r: Reparto, pistas: readonly Pista[]): string[] => {
  const leer = lector(r);
  return pistas.filter((p) => firmaDatos(leer(p.texto)) !== firmaDatos(p.datos)).map((p) => p.texto);
};

describe('casos en inglés', () => {
  it('un año de pistas, y los ensayos, dicen lo mismo que en español', () => {
    expect(pares.flatMap(([es, en]) => {
      expect(en.pistas.map((p) => [p.tipo, p.datos])).toEqual(es.pistas.map((p) => [p.tipo, p.datos]));
      return malLeidas(en, en.pistas);
    })).toEqual([]);
  });

  it('y también las pistas posibles que no han salido', () => {
    // Estos bloques pasan por todo el catálogo de personas, venenos y lugares.
    for (const i of [0, 3, 6]) {
      const trio = <T>(xs: readonly T[]) => xs.slice(i, i + 3);
      const r: Reparto = { ...CATALOGO_INGLES, sospechosos: trio(CATALOGO_INGLES.sospechosos), venenos: trio(CATALOGO_INGLES.venenos), lugares: trio(CATALOGO_INGLES.lugares) };
      expect(malLeidas(r, Object.values(pistasPosibles(r, [0, 1, 2, 0, 1, 2, 1, 2, 0])).flat())).toEqual([]);
    }
  });

  it('solo cambia lo que se lee: solución, culpable, pasos y rasgos son los mismos', () => {
    const logica = ({ fecha, numero, solucion, culpable, pasos, forense, ...c }: Caso) => ({
      fecha, numero, solucion, culpable, pasos, forense: [forense.tipo, forense.revela],
      rasgos: [c.sospechosos.map((s) => [s.anteojos, s.luto, s.zurdera]), c.venenos.map((v) => v.enPolvo), c.lugares.map((l) => l.luzNatural)],
    });
    for (const [es, en] of pares) expect(logica(en)).toEqual(logica(es));
  });

  it('la forense repite los síntomas de la ficha o nombra el lugar', () => {
    for (const [, en] of pares) {
      const { tipo, revela, texto } = en.forense;
      if (tipo === 'lugar') expect(texto).toMatch(new RegExp(` (in|on) ${en.lugares[revela % 3]!.nombre}\\.$`));
      else for (const s of en.venenos[revela % 3]!.sintomas) expect(texto).toContain(s);
    }
  });

  it('la explicación tiene los mismos pasos y no deja nada en español', () => {
    for (const [es, en] of pares) {
      const [a, b] = [explicar(es, es.pasos), explicar(en, en.pasos)];
      expect(b.map((p) => p[0])).toEqual(a.map((p) => p[0]));
      expect(b.map((p) => p.match(/\d/g))).toEqual(a.map((p) => p.match(/\d/g)));
      const todo = [...b, explicarForense(en), ...en.pistas.map((p) => p.texto), en.victima.nombre, en.victima.esquela].join(' ');
      expect(todo).not.toMatch(/undefined|[¿¡«»]|\b(el|la|los|las|don|doña|sor|pista|porque|llevaba|estaba|con|una?)\b/);
    }
  });
});

describe('catálogo en inglés', () => {
  it('está todo traducido y sin nombres repetidos', () => {
    const { sospechosos, venenos, lugares, victimas } = CATALOGO_INGLES;
    expect([sospechosos, venenos, lugares, victimas].map((x) => x.length)).toEqual([SOSPECHOSOS, VENENOS, LUGARES, VICTIMAS].map((x) => x.length));
    const nombres = [...sospechosos, ...venenos, ...lugares, ...victimas].map((x) => x.nombre);
    expect(new Set(nombres).size).toBe(nombres.length);
  });

  it('ningún síntoma se repite', () => {
    const sintomas = CATALOGO_INGLES.venenos.flatMap((v) => v.sintomas);
    expect(new Set(sintomas).size).toBe(27);
  });
});

describe('interfaz', () => {
  /** Las hojas de un árbol de textos, con las funciones ya resueltas. */
  const hojas = (x: unknown, ruta = ''): [string, string][] => {
    if (typeof x === 'string') return [[ruta, x]];
    if (typeof x === 'function') return [[ruta, String(x(ruta.endsWith('.lista') ? ['a', 'b', 'c'] : 2, 2))]];
    return Object.entries(x as object).flatMap(([k, v]) => hojas(v, `${ruta}.${k}`));
  };

  it('los dos idiomas tienen los mismos textos y ninguno se ha quedado sin traducir', () => {
    const [es, en] = [hojas(TEXTOS.es), hojas(TEXTOS.en)];
    expect(en.map(([ruta]) => ruta)).toEqual(es.map(([ruta]) => ruta));
    const iguales = en.filter(([, texto], i) => texto === es[i]![1] && texto !== '').map(([ruta]) => ruta);
    expect(iguales).toEqual(['.cuadricula.estados.no', '.tutorial.nombre']);
    for (const [ruta, texto] of en) expect(texto, ruta).not.toMatch(/undefined|[¿¡«»]/);
  });

  it('en español salvo que el navegador pida inglés y ninguna lengua de España', () => {
    expect([['es-ES', 'en'], ['en-US', 'es'], ['ca', 'en'], ['fr-FR'], []].map(idiomaDelNavegador)).toEqual(Array(5).fill('es'));
    expect([['en-GB'], ['fr-FR', 'en-US']].map(idiomaDelNavegador)).toEqual(['en', 'en']);
  });
});
