/** Las dos páginas, / y /en/: mismo juego, distinta cabecera. */
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { direccion, idiomaDeLaRuta, ponerIdioma } from '../src/ui/idioma.ts';
import { TEXTOS } from '../src/ui/textos.ts';

const WEB = 'https://manodesanto.vercel.app';
const paginas = { es: readFileSync('index.html', 'utf8'), en: readFileSync('en/index.html', 'utf8') };
const meta = (html: string, nombre: string): string => new RegExp(`(?:name|property)="${nombre}" content="([^"]+)"`).exec(html)![1]!;

afterEach(() => { ponerIdioma('es'); vi.unstubAllGlobals(); });

describe.each(['es', 'en'] as const)('página en %s', (idioma) => {
  const html = paginas[idioma];

  it('título, lema e idioma son los del juego', () => {
    expect(html).toContain(`<html lang="${idioma}">`);
    expect(html).toContain(`<title>${TEXTOS[idioma].titulo}</title>`);
    expect(meta(html, 'description')).toContain(TEXTOS[idioma].lema);
    expect(meta(html, 'og:description')).toBe(meta(html, 'description'));
  });

  it('la dirección es la suya y la imagen existe y mide lo que dice', () => {
    expect(meta(html, 'og:url')).toBe(`${WEB}${idioma === 'en' ? '/en/' : '/'}`);
    const jpg = readFileSync(`public${meta(html, 'og:image').replace(WEB, '')}`);
    const sof = jpg.indexOf(Buffer.from([0xff, 0xc0]));
    expect([jpg.readUInt16BE(sof + 7), jpg.readUInt16BE(sof + 5)].map(String))
      .toEqual([meta(html, 'og:image:width'), meta(html, 'og:image:height')]);
  });
});

it('fuera de los textos, las dos páginas son iguales', () => {
  const sinTextos = (html: string) => html
    .replace(/<html lang="..">|<title>.*<\/title>|<noscript>.*<\/noscript>/g, '')
    .replace(/(description|og:locale|og:url|og:title|og:image|og:image:alt)" content="[^"]*"/g, '$1');
  expect(sinTextos(paginas.en)).toBe(sinTextos(paginas.es));
  expect(existsSync('public/en')).toBe(false);
});

it('/en/ manda inglés; en lo demás decide lo guardado', () => {
  expect(['/en/', '/en', '/', '/entrada', '/es/en'].map(idiomaDeLaRuta)).toEqual(['en', 'en', null, null, null]);
});

it('al compartir, cada idioma enlaza a su página', () => {
  vi.stubGlobal('location', { origin: WEB });
  expect(direccion()).toBe(WEB);
  ponerIdioma('en');
  expect(direccion()).toBe(`${WEB}/en/`);
});
