import { afterEach, expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { textoCompartir } from '../src/ui/compartir.ts';
import { ponerIdioma } from '../src/ui/idioma.ts';

const WEB = 'https://manodesanto.vercel.app';

afterEach(() => ponerIdioma('es'));

it('el mensaje tiene el formato exacto', () => {
  expect(textoCompartir(1, 220_000, 0, WEB)).toBe(`Mano de Santo #1: resuelto en 3:40, a la primera 💀\n${WEB}`);
  expect(textoCompartir(1, 220_000, 2, WEB)).toBe(`Mano de Santo #1: resuelto en 3:40, con 2 acusaciones fallidas 💀\n${WEB}`);
  expect(textoCompartir(1, 220_000, 1, WEB)).toBe(`Mano de Santo #1: resuelto en 3:40, con 1 acusación fallida 💀\n${WEB}`);
});

it('en inglés dice lo mismo', () => {
  ponerIdioma('en');
  expect(textoCompartir(1, 220_000, 0, WEB)).toBe(`Mano de Santo #1: solved in 3:40, at the first attempt 💀\n${WEB}`);
  expect(textoCompartir(1, 220_000, 1, WEB)).toBe(`Mano de Santo #1: solved in 3:40, with 1 failed accusation 💀\n${WEB}`);
  expect(textoCompartir(1, 220_000, 2, WEB)).toBe(`Mano de Santo #1: solved in 3:40, with 2 failed accusations 💀\n${WEB}`);
});

it('no destripa nada', () => {
  const texto = textoCompartir(12, 220_000, 3, WEB).toLowerCase();
  for (const { nombre } of [...SOSPECHOSOS, ...VENENOS, ...LUGARES, ...VICTIMAS]) {
    expect(texto).not.toContain(nombre.toLowerCase().replace(/^(el|la|don|doña|sor) /, ''));
  }
});
