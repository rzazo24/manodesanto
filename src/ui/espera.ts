/** Cartel de «Abrimos el…», hasta el día del primer caso. */
import { FECHA_CASO_1 } from '../logica/fecha.ts';
import { crearCompartir } from './compartir.ts';
import { el } from './dom.ts';
import { almacenLocal, marcarIniciado } from './guardado.ts';
import { abierto, diasParaAbrir, fechaDeHoy } from './hoy.ts';
import { crearCambioDeIdioma, direccion, t } from './idioma.ts';
import { crearInstalar } from './instalar.ts';
import { crearTutorial } from './tutorial.ts';

const estreno = (): string => new Date(`${FECHA_CASO_1}T12:00:00Z`).toLocaleDateString(t().espera.fecha, {
  day: 'numeric', month: 'long', timeZone: 'Europe/Madrid',
});

export const cuentaAtras = (dias: number): string => t().espera.faltan(dias);

export const textoInvitacion = (direccion: string): string => `${t().espera.invitacion(estreno())}\n${direccion}`;

export function mostrarEspera(raiz: Element): void {
  const cuenta = el('p', { class: 'reglas' });
  const cartel = el('main', { class: 'portada' });

  function pintar(): void {
    const textos = t().espera;
    cartel.replaceChildren(
      crearCambioDeIdioma(pintar),
      el('header', { class: 'etiqueta' },
        el('h1', {}, 'Mano de Santo'),
        el('p', { class: 'lema' }, t().lema),
        t().nota && el('p', { class: 'nota' }, t().nota),
        el('p', { class: 'casa' }, t().casa)),
      el('section', { class: 'esquela espera' },
        el('h2', {}, textos.abrimos(estreno())),
        el('p', {}, textos.queEs),
        cuenta),
      el('button', { type: 'button', class: 'principal', click: practicar }, textos.practicar),
      crearCompartir(textoInvitacion(direccion()), textos.avisar, 'discreto'),
      crearInstalar(),
    );
    alDia();
  }

  function practicar(): void {
    const tutorial = crearTutorial({
      salir: () => {
        tutorial.remove();
        cartel.hidden = false;
        alDia();
      },
      alTerminar: () => marcarIniciado(almacenLocal()),
    });
    cartel.hidden = true;
    raiz.append(tutorial);
    document.scrollingElement!.scrollTop = 0;
  }

  /** Al llegar la medianoche del estreno se abre solo, salvo a mitad del tutorial. */
  function alDia(): void {
    if (cartel.hidden) return;
    const hoy = fechaDeHoy();
    if (abierto(hoy)) return location.reload();
    cuenta.textContent = cuentaAtras(diasParaAbrir(hoy));
  }

  pintar();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) alDia(); });
  setInterval(alDia, 20_000);
  raiz.append(cartel);
}
