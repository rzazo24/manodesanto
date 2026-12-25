import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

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
