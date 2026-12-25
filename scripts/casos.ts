/** Uso: npm run casos -- [fecha AAAA-MM-DD] [cuántos] */
import { FECHA_CASO_1, sumarDias } from '../src/logica/fecha.ts';
import { generarCaso } from '../src/logica/generador.ts';
import { casoEnTexto } from '../src/logica/texto.ts';

const [desde = FECHA_CASO_1, cuantos = '3'] = process.argv.slice(2);
for (let i = 0; i < Number(cuantos); i++) {
  console.log(`${casoEnTexto(generarCaso(sumarDias(desde, i)))}\n\n${'='.repeat(60)}\n`);
}
