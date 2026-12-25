import { describe, expect, it } from 'vitest';
import { Historial, marcaEn, tachadaPor, tocar } from '../src/ui/partida.ts';

describe('cuadrícula del jugador', () => {
  it('cada toque pasa de vacía a ✗, a ✓ y a vacía', () => {
    const uno = tocar({}, 0, 3);
    const dos = tocar(uno, 0, 3);
    expect([marcaEn(uno, 0, 3), marcaEn(dos, 0, 3), marcaEn(tocar(dos, 0, 3), 0, 3)]).toEqual(['no', 'si', undefined]);
    expect(marcaEn(dos, 3, 0)).toBe('si');
  });

  it('un ✓ descarta su fila y su columna, y solo dentro de su cuadrícula', () => {
    const t = { '0-3': 'si' } as const;
    expect(tachadaPor(t, 0, 4)).toEqual([0, 3]);
    expect(tachadaPor(t, 2, 3)).toEqual([0, 3]);
    expect(tachadaPor(t, 1, 4)).toBeUndefined();
    expect(tachadaPor(t, 0, 6)).toBeUndefined();
  });

  it('no deja poner dos ✓ en la misma línea', () => {
    const t = { '0-3': 'si' } as const;
    expect(tocar(t, 0, 4)).toBe(t);
    expect(tocar({ ...t, '0-4': 'no' }, 0, 4)).toEqual(t);
  });

  it('deshace toques y también el borrado', () => {
    const h = new Historial();
    h.poner(tocar(h.actual, 0, 3));
    h.poner(tocar(h.actual, 1, 7));
    h.borrar();
    expect(h.actual).toEqual({});
    h.deshacer();
    expect(h.actual).toEqual({ '0-3': 'no', '1-7': 'no' });
    h.deshacer();
    h.deshacer();
    h.deshacer();
    expect(h.actual).toEqual({});
    expect(h.sePuedeDeshacer).toBe(false);
  });
});
