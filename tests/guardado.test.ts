import { describe, expect, it } from 'vitest';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { respuestaDelJuez } from '../src/ui/paneles.ts';
import {
  type Almacen, type Racha, CLAVE, Cronometro, Guardado, anotar, formatoTiempo, guardarIdioma, leerIdioma, rachaVigente,
} from '../src/ui/guardado.ts';

const caso = (n: number) => generarCaso(sumarDias(FECHA_CASO_1, n - 1), SEMILLA_DE_PRUEBA);

function memoria(inicial?: string): Almacen & { datos: Map<string, string> } {
  const datos = new Map(inicial === undefined ? [] : [[CLAVE, inicial]]);
  return { datos, getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v) };
}

describe('racha', () => {
  const cero: Racha = { actual: 0, mejor: 0, ultimo: 0 };

  it('sube un día por caso y se rompe al saltarse uno', () => {
    let r = [1, 2, 3].reduce((x, n) => anotar(x, n, 'resuelto'), cero);
    expect(r).toEqual({ actual: 3, mejor: 3, ultimo: 3 });
    expect([3, 4, 5].map((hoy) => rachaVigente(r, hoy))).toEqual([3, 3, 0]);
    r = anotar(r, 5, 'resuelto');
    expect(r).toEqual({ actual: 1, mejor: 3, ultimo: 5 });
  });

  it('ver la solución la pone a cero y conserva la mejor', () => {
    const r = anotar(anotar(anotar(cero, 1, 'resuelto'), 2, 'resuelto'), 3, 'rendido');
    expect(r).toEqual({ actual: 0, mejor: 2, ultimo: 3 });
    expect(anotar(r, 4, 'resuelto').actual).toBe(1);
  });

  it('un caso solo cuenta una vez, y no se puede resolver después de rendirse', () => {
    const r = anotar(cero, 1, 'resuelto');
    expect(anotar(r, 1, 'resuelto')).toBe(r);
    const rendido = anotar(cero, 1, 'rendido');
    expect(anotar(rendido, 1, 'resuelto')).toBe(rendido);
  });
});

describe('guardado', () => {
  it('recupera la partida al volver, con deshacer incluido', () => {
    const m = memoria();
    const g = new Guardado(m, caso(1));
    g.guardar({ tablero: { '0-3': 'si' }, pasado: [{}, { '0-3': 'no' }], tachadas: [1, 4], tiempo: 65_000 });
    g.fallar([0, 3, 6], 65_000);
    expect(new Guardado(m, caso(1)).partida).toEqual(g.partida);
    expect(g.partida).toMatchObject({ tablero: { '0-3': 'si' }, tachadas: [1, 4], tiempo: 65_000, fallidas: ['0-3-6'], fin: null });
  });

  it('al día siguiente empieza de cero y mantiene la racha; fallar no la toca', () => {
    const m = memoria();
    for (const n of [1, 2]) {
      const g = new Guardado(m, caso(n));
      expect(g.partida).toMatchObject({ tablero: {}, fallidas: [], tiempo: 0, fin: null });
      g.fallar([0, 3, 6], 1000);
      g.cerrar('resuelto');
    }
    expect(new Guardado(m, caso(3)).racha).toEqual({ actual: 2, mejor: 2, ultimo: 2 });
  });

  it('no aprovecha una partida si las pistas del caso han cambiado', () => {
    const m = memoria();
    new Guardado(m, caso(1)).guardar({ tablero: { '0-3': 'no' } });
    const otro = { ...caso(1), pistas: caso(2).pistas };
    expect(new Guardado(m, otro).partida.tablero).toEqual({});
  });

  it('con dos pestañas, el caso cuenta una vez y no se reabre', () => {
    const m = memoria();
    const [a, b] = [new Guardado(m, caso(1)), new Guardado(m, caso(1))];
    a.cerrar('resuelto');
    b.guardar({ tablero: { '0-3': 'no' } });
    expect(new Guardado(m, caso(1)).partida.fin).toBe('resuelto');
    b.cerrar('resuelto');
    expect(new Guardado(m, caso(1)).racha).toEqual({ actual: 1, mejor: 1, ultimo: 1 });
  });

  it('una pestaña olvidada de ayer no pisa la partida de hoy', () => {
    const m = memoria();
    const ayer = new Guardado(m, caso(1));
    const hoy = new Guardado(m, caso(2));
    hoy.guardar({ tablero: { '0-3': 'si' } });
    ayer.guardar({ tiempo: 9000 });
    expect(new Guardado(m, caso(2)).partida.tablero).toEqual({ '0-3': 'si' });
  });

  it.each([
    'no es json', '[]', '7', '{"partida":null,"racha":"mucha"}',
    '{"racha":{"actual":-3,"mejor":1.5,"ultimo":"x"}}',
  ])('sobrevive a datos rotos: %s', (roto) => {
    const g = new Guardado(memoria(roto), caso(1));
    expect(g.racha).toEqual({ actual: 0, mejor: 0, ultimo: 0 });
    expect(g.partida.tablero).toEqual({});
  });

  it('descarta un tablero imposible', () => {
    for (const tablero of [{ '0-3': 'si', '0-4': 'si' }, { '0-1': 'no' }, { '3-0': 'no' }, { '0-3': 'quizá' }]) {
      const m = memoria();
      const { partida, racha } = new Guardado(m, caso(1));
      m.datos.set(CLAVE, JSON.stringify({ partida: { ...partida, tablero }, racha }));
      expect(new Guardado(m, caso(1)).partida.tablero).toEqual({});
    }
  });

  it('sin almacén, o con uno que falla, se juega igual', () => {
    const roto: Almacen = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
    for (const almacen of [null, roto]) {
      const g = new Guardado(almacen, caso(1));
      expect(g.funciona).toBe(false);
      g.guardar({ tablero: { '0-3': 'no' } });
      g.cerrar('resuelto');
      expect(g.racha.actual).toBe(1);
      expect(g.partida).toMatchObject({ tablero: { '0-3': 'no' }, fin: 'resuelto' });
    }
  });
});

describe('acusaciones fallidas', () => {
  it('repetir una ya fallada no suma otro fallo, tampoco tras recargar ni con otra en medio', () => {
    const m = memoria();
    const g = new Guardado(m, caso(1));
    expect(g.fallar([0, 3, 6], 1000)).toBe(true);
    expect(g.fallar([0, 3, 6], 2000)).toBe(false);
    expect(g.fallar([0, 3, 7], 3000)).toBe(true);
    const otraVez = new Guardado(m, caso(1));
    expect(otraVez.fallar([0, 3, 6], 4000)).toBe(false);
    expect(otraVez.partida.fallidas).toEqual(['0-3-6', '0-3-7']);
  });

  it('al día siguiente la misma acusación vuelve a contar', () => {
    const m = memoria();
    new Guardado(m, caso(1)).fallar([0, 3, 6], 1000);
    expect(new Guardado(m, caso(2)).fallar([0, 3, 6], 1000)).toBe(true);
  });

  it('el juez avisa de la repetida y, si es nueva, contesta otra cosa', () => {
    const aviso = 'Eso ya se lo dijo al juez.';
    expect(respuestaDelJuez(false, 1)).toBe(aviso);
    const nuevas = [1, 2, 3, 4].map((n) => respuestaDelJuez(true, n));
    expect(nuevas).not.toContain(aviso);
    expect(new Set(nuevas).size).toBe(3);
    expect(nuevas[3]).toBe(nuevas[0]);
  });

  it('descarta las guardadas que no sean acusaciones o estén repetidas', () => {
    const m = memoria();
    const { partida, racha } = new Guardado(m, caso(1));
    for (const [fallidas, quedan] of [[['0-3-6', '0-3-6', '3-0-6', 7, null], ['0-3-6']], ['0-3-6', []], [undefined, []]]) {
      m.datos.set(CLAVE, JSON.stringify({ partida: { ...partida, fallidas }, racha }));
      expect(new Guardado(m, caso(1)).partida.fallidas).toEqual(quedan);
    }
  });
});

describe('idioma', () => {
  it('se recuerda aparte de la partida, y un valor raro no cuenta', () => {
    const m = memoria();
    new Guardado(m, caso(1)).guardar({ tiempo: 5000 });
    const antes = m.datos.get(CLAVE);
    expect(leerIdioma(m)).toBeNull();
    guardarIdioma(m, 'en');
    expect(leerIdioma(m)).toBe('en');
    expect(m.datos.get(CLAVE)).toBe(antes);
    expect(leerIdioma({ getItem: () => 'fr', setItem: () => {} })).toBeNull();
  });

  it('sin almacén, o con uno que falla, no pasa nada', () => {
    const roto: Almacen = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
    for (const almacen of [null, roto]) {
      expect(() => guardarIdioma(almacen, 'en')).not.toThrow();
      expect(leerIdioma(almacen)).toBeNull();
    }
  });
});

describe('tiempo', () => {
  it('solo cuenta mientras corre', () => {
    let t = 0;
    const c = new Cronometro(1000, () => t);
    t = 5000;
    expect(c.ms).toBe(1000);
    c.seguir();
    t = 7000;
    c.seguir();
    t = 8000;
    expect(c.ms).toBe(4000);
    c.parar();
    t = 99_000;
    c.parar();
    expect(c.ms).toBe(4000);
  });

  it('se escribe como en el mensaje de compartir', () => {
    expect([0, 9_999, 220_000, 3_725_000].map(formatoTiempo)).toEqual(['0:00', '0:09', '3:40', '1:02:05']);
  });
});
