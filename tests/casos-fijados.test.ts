/**
 * 60 casos hechos con la semilla de prueba (no son los del juego), tal como los ve el jugador (fichas,
 * pistas, solución y explicación), guardados en casos-fijados.txt.
 *
 * Si falla, algo ha cambiado casos congelados: sobra el cambio, no el archivo. Solo se regenera si
 * el usuario pide expresamente cambiar casos antes del estreno (1 de enero de 2027):
 *   npm run --silent casos -- 2027-01-01 60 > tests/casos-fijados.txt
 * Después, nunca: ver «Casos congelados» en CLAUDE.md.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { casoEnTexto } from '../src/logica/texto.ts';

const fijados = readFileSync(new URL('./casos-fijados.txt', import.meta.url), 'utf8')
  .split(/\n+={60}\n+/)
  .filter(Boolean);

describe('casos fijados', () => {
  it('están los 60', () => expect(fijados).toHaveLength(60));

  it.each(fijados.map((texto, i) => [sumarDias(FECHA_CASO_1, i), texto] as const))('%s no ha cambiado', (fecha, texto) => {
    expect(casoEnTexto(generarCaso(fecha, SEMILLA_DE_PRUEBA))).toBe(texto);
  });
});
