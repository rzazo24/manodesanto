import { el } from './dom.ts';
import { formatoTiempo } from './guardado.ts';
import { t } from './idioma.ts';

export const resumen = (tiempo: number, fallos: number): string =>
  t().compartir.resumen(formatoTiempo(tiempo), fallos);

/** Sin spoilers: ni nombres, ni venenos, ni lugares. El formato es fijo. */
export const textoCompartir = (numero: number, tiempo: number, fallos: number, direccion: string): string =>
  `Mano de Santo #${numero}: ${resumen(tiempo, fallos)} 💀\n${direccion}`;

/** El de un ensayo: sin número de caso, ni racha, ni fallos. */
export const textoCompartirEnsayo = (numero: number, tiempo: number, direccion: string): string =>
  `Mano de Santo, ${t().ensayos.compartir(numero, formatoTiempo(tiempo))} 💀\n${direccion}`;

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Sin HTTPS (por ejemplo, en la red local) no hay portapapeles moderno.
    const caja = el('textarea', { readonly: true, class: 'copia', 'aria-hidden': 'true' });
    caja.value = texto;
    document.body.append(caja);
    caja.select();
    caja.setSelectionRange(0, texto.length);
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      caja.remove();
    }
  }
}

/** En el móvil abre el menú de compartir; si no lo hay, copia el texto. */
export function crearCompartir(
  texto: string, rotulo = t().compartir.boton, clase: 'principal' | 'discreto' = 'principal',
): HTMLElement {
  const estado = el('p', { class: 'copiado', role: 'status' });
  const boton = el('button', {
    type: 'button', class: clase,
    click: async () => {
      estado.textContent = '';
      if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
        try {
          return await navigator.share({ text: texto });
        } catch (e) {
          // Cerrar el menú sin elegir nada no es un fallo.
          if (e instanceof DOMException && e.name === 'AbortError') return;
        }
      }
      const copiado = await copiar(texto);
      boton.focus({ preventScroll: true });
      estado.textContent = copiado ? t().compartir.copiado : t().compartir.noCopiado(texto);
    },
  }, rotulo);
  return el('div', { class: 'compartir' }, boton, estado);
}
