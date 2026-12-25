/**
 * Uso: npm run casos -- [fecha AAAA-MM-DD] [cuántos]
 * Con la semilla de prueba. Para los casos de verdad, npm run casos:reales
 * (necesita .env.local): su salida son las soluciones, no la guardes en el repo.
 */
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { SEMILLA_DE_PRUEBA, generarCaso } from '../src/logica/generador.ts';
import { casoEnTexto } from '../src/logica/texto.ts';

const reales = process.argv.includes('--reales');
const semilla = reales ? process.env.VITE_SEMILLA : SEMILLA_DE_PRUEBA;
if (!semilla) throw new Error('Falta VITE_SEMILLA en .env.local');
const [desde = FECHA_CASO_1, cuantos = '3'] = process.argv.slice(2).filter((x) => x !== '--reales');
for (let i = 0; i < Number(cuantos); i++) {
  console.log(`${casoEnTexto(generarCaso(sumarDias(desde, i), semilla))}\n\n${'='.repeat(60)}\n`);
}
