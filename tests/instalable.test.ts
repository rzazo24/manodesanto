import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { esIOS } from '../src/ui/instalar.ts';

const manifiesto = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));

it('los iconos existen y miden lo que dicen', () => {
  const iconos = [...manifiesto.icons, { src: '/iconos/icono-180.png', sizes: '180x180' }];
  for (const { src, sizes } of iconos) {
    const png = readFileSync(`public${src}`);
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, src).toBe(sizes);
  }
});

it('cumple lo que piden los navegadores para instalarlo', () => {
  expect(manifiesto).toMatchObject({ start_url: '/', scope: '/', display: 'standalone' });
  expect(manifiesto.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes} ${i.purpose}`))
    .toEqual(['192x192 any', '512x512 any', '512x512 maskable']);
});

it('reconoce iPhone y iPad, también los que dicen ser un Mac', () => {
  expect(esIOS('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)', 5)).toBe(true);
  expect(esIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
  expect(esIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
  expect(esIOS('Mozilla/5.0 (Linux; Android 16)', 5)).toBe(false);
});
