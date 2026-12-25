import { describe, expect, it } from 'vitest';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { type Almacen, CLAVE, Guardado, marcarIniciado } from '../src/ui/guardado.ts';
import { botones, botonesDeEspera } from '../src/ui/portada.ts';
import { TEXTOS } from '../src/ui/textos.ts';

const caso = (n: number) => generarCaso(sumarDias(FECHA_CASO_1, n - 1), SEMILLA_DE_PRUEBA);

function memoria(inicial?: string): Almacen & { datos: Map<string, string> } {
  const datos = new Map(inicial === undefined ? [] : [[CLAVE, inicial]]);
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v) };
}

const PRIMERA = { nuevo: true, aprender: 'Aprender a jugar (2 minutos)', entrar: 'Ya sé jugar: abrir el caso', trasTutorial: 'Abrir el caso de hoy' };
const NORMAL = { nuevo: false, aprender: 'Aprender a jugar', entrar: 'Abrir el caso', trasTutorial: 'Abrir el caso de hoy' };
const en = (almacen: Almacen | null, n = 1) => botones(new Guardado(almacen, caso(n)), TEXTOS.es);

describe('botones de la portada', () => {
  it('la primera vez manda aprender, y sigue así mientras no aprenda ni abra', () => {
    const m = memoria();
    expect(en(m)).toEqual(PRIMERA);
    expect(en(m)).toEqual(PRIMERA);
    expect(en(m, 2)).toEqual(PRIMERA);
  });

  it('en inglés', () => {
    expect(botones(new Guardado(memoria(), caso(1)), TEXTOS.en)).toEqual({
      nuevo: true, aprender: 'Learn to play (2 minutes)', entrar: 'I know how to play: open the case', trasTutorial: 'Open today’s case',
    });
  });

  it('tras abrir un caso o terminar el tutorial, la de siempre, también otro día', () => {
    const m = memoria();
    const g = new Guardado(m, caso(1));
    g.iniciar();
    expect(botones(g, TEXTOS.es)).toEqual(NORMAL);
    expect(en(m)).toEqual(NORMAL);
    expect(en(m, 5)).toEqual(NORMAL);
  });

  it('vale el tutorial terminado antes del estreno, sin ningún caso', () => {
    const m = memoria();
    marcarIniciado(m);
    expect(en(m)).toEqual(NORMAL);
  });

  it('con el caso a medias o cerrado, el tutorial devuelve a él', () => {
    const g = new Guardado(memoria(), caso(1));
    g.guardar({ tablero: { '0-3': 'no' } });
    expect(botones(g, TEXTOS.es)).toMatchObject({ nuevo: false, entrar: 'Seguir con el caso', trasTutorial: 'Seguir con el caso' });
    g.cerrar('resuelto');
    expect(botones(g, TEXTOS.es)).toMatchObject({ nuevo: false, entrar: 'Repasar el caso', trasTutorial: 'Repasar el caso' });
  });
});

describe('botones del cartel de espera', () => {
  const rotulos = (aprendido: boolean, idioma: 'es' | 'en') => botonesDeEspera(aprendido, TEXTOS[idioma]).map((b) => [b.que, b.rotulo]);

  it('sin el tutorial hecho, manda el tutorial, pero se puede ir a los ensayos', () => {
    expect(rotulos(false, 'es')).toEqual([['tutorial', 'Aprender a jugar (2 minutos)'], ['ensayos', 'Ya sé jugar: ir a los ensayos']]);
    expect(rotulos(false, 'en')).toEqual([['tutorial', 'Learn to play (2 minutes)'], ['ensayos', 'I know how to play: try a practice case']]);
  });

  it('con el tutorial hecho, mandan los ensayos', () => {
    expect(rotulos(true, 'es')).toEqual([['ensayos', 'Jugar un ensayo'], ['tutorial', 'Aprender a jugar']]);
    expect(rotulos(true, 'en')).toEqual([['ensayos', 'Play a practice case'], ['tutorial', 'Learn to play']]);
  });
});

describe('el dato guardado', () => {
  it('va junto a la partida y no la toca, ni a la racha', () => {
    const m = memoria();
    const g = new Guardado(m, caso(1));
    g.guardar({ tablero: { '0-3': 'si' }, tiempo: 5000 });
    g.cerrar('resuelto');
    const antes = JSON.parse(m.datos.get(CLAVE)!);
    marcarIniciado(m);
    expect([...m.datos.keys()]).toEqual([CLAVE]);
    expect(JSON.parse(m.datos.get(CLAVE)!)).toEqual({ ...antes, iniciado: true });
  });

  it('otra pestaña que no lo sabía no lo borra', () => {
    const m = memoria();
    const [a, b] = [new Guardado(m, caso(1)), new Guardado(m, caso(1))];
    a.iniciar();
    b.guardar({ tiempo: 1000 });
    expect(new Guardado(m, caso(1)).iniciado).toBe(true);
  });

  it('una pestaña olvidada de ayer lo apunta sin pisar la partida de hoy', () => {
    const m = memoria();
    const ayer = new Guardado(m, caso(1));
    new Guardado(m, caso(2)).guardar({ tablero: { '0-3': 'si' } });
    ayer.iniciar();
    expect(new Guardado(m, caso(2))).toMatchObject({ iniciado: true, partida: { tablero: { '0-3': 'si' } } });
  });

  it('un valor raro o ilegible no cuenta, y se puede apuntar encima', () => {
    for (const roto of ['no es json', '[]', '7', '{"iniciado":"sí"}', '{"iniciado":1}']) {
      expect(new Guardado(memoria(roto), caso(1)).iniciado).toBe(false);
      const m = memoria(roto);
      marcarIniciado(m);
      expect(new Guardado(m, caso(1)).iniciado).toBe(true);
    }
  });

  it('sin almacén, o con uno que falla, vale para esta visita', () => {
    const roto: Almacen = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
    for (const almacen of [null, roto]) {
      expect(() => marcarIniciado(almacen)).not.toThrow();
      const g = new Guardado(almacen, caso(1));
      expect(g.iniciado).toBe(false);
      g.iniciar();
      g.guardar({ tiempo: 1000 });
      expect(g.iniciado).toBe(true);
    }
  });
});
