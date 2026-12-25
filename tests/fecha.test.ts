import { describe, expect, it } from 'vitest';
import { fechaMadrid, numeroDeCaso, sumarDias } from '../src/logica/fecha.ts';

describe('fecha de Madrid', () => {
  it('cambia a medianoche de Madrid, en invierno y en verano', () => {
    expect(fechaMadrid(new Date('2027-01-01T22:59:59Z'))).toBe('2027-01-01');
    expect(fechaMadrid(new Date('2027-01-01T23:00:00Z'))).toBe('2027-01-02');
    expect(fechaMadrid(new Date('2027-07-01T21:59:59Z'))).toBe('2027-07-01');
    expect(fechaMadrid(new Date('2027-07-01T22:00:00Z'))).toBe('2027-07-02');
  });

  it('numera sin saltos en los cambios de hora', () => {
    expect(numeroDeCaso('2027-01-01')).toBe(1);
    expect(numeroDeCaso('2027-01-12')).toBe(12);
    expect(numeroDeCaso('2027-03-29') - numeroDeCaso('2027-03-28')).toBe(1);
    expect(numeroDeCaso('2027-11-01') - numeroDeCaso('2027-10-31')).toBe(1);
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('rechaza fechas imposibles', () => {
    expect(() => numeroDeCaso('2027-02-30')).toThrow();
    expect(() => numeroDeCaso('1/1/2027')).toThrow();
  });
});
