import { expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { textoCompartir } from '../src/ui/compartir.ts';

it('el mensaje tiene el formato exacto', () => {
  expect(textoCompartir(12, 220_000)).toBe('Mano de Santo #12: caso resuelto en 3:40 💀');
  expect(textoCompartir(1, 9_400)).toBe('Mano de Santo #1: caso resuelto en 0:09 💀');
});

it('no destripa nada', () => {
  const texto = textoCompartir(12, 220_000).toLowerCase();
  for (const { nombre } of [...SOSPECHOSOS, ...VENENOS, ...LUGARES, ...VICTIMAS]) {
    expect(texto).not.toContain(nombre.toLowerCase().replace(/^(el|la|don|doña|sor) /, ''));
  }
});
