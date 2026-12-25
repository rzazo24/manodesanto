import { afterEach, expect, it } from 'vitest';
import { LUGARES, SOSPECHOSOS, VENENOS, VICTIMAS } from '../src/logica/catalogo.ts';
import { textoCompartir, textoCompartirEnsayo } from '../src/ui/compartir.ts';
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

it('un ensayo se comparte sin número de caso, racha ni fallos', () => {
  expect(textoCompartirEnsayo(1, 220_000, WEB)).toBe(`Mano de Santo, ensayo 1: resuelto en 3:40 💀\n${WEB}`);
  ponerIdioma('en');
  expect(textoCompartirEnsayo(2, 220_000, `${WEB}/en/`)).toBe(`Mano de Santo, practice case 2: solved in 3:40 💀\n${WEB}/en/`);
});

it('no destripa nada', () => {
  const texto = textoCompartir(12, 220_000, 3, WEB).toLowerCase();
  for (const { nombre } of [...SOSPECHOSOS, ...VENENOS, ...LUGARES, ...VICTIMAS]) {
    expect(texto).not.toContain(nombre.toLowerCase().replace(/^(el|la|don|doña|sor) /, ''));
  }
});
