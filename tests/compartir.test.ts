import { expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { textoCompartir } from '../src/ui/compartir.ts';

const WEB = 'https://manodesanto.vercel.app';

it('el mensaje tiene el formato exacto', () => {
  expect(textoCompartir(12, 220_000, WEB)).toBe(`Mano de Santo #12: caso resuelto en 3:40 💀\n${WEB}`);
  expect(textoCompartir(1, 9_400, WEB)).toBe(`Mano de Santo #1: caso resuelto en 0:09 💀\n${WEB}`);
});

it('no destripa nada', () => {
  const texto = textoCompartir(12, 220_000, WEB).toLowerCase();
  for (const { nombre } of [...SOSPECHOSOS, ...VENENOS, ...LUGARES, ...VICTIMAS]) {
    expect(texto).not.toContain(nombre.toLowerCase().replace(/^(el|la|don|doña|sor) /, ''));
  }
});
