/** Cartel de «Abrimos el…», hasta el día del primer caso. */
import { FECHA_CASO_1 } from '../logica/fecha.ts';
import { crearCompartir } from './compartir.ts';
import { el } from './dom.ts';
import { abierto, diasParaAbrir, fechaDeHoy } from './hoy.ts';
import { crearInstalar } from './instalar.ts';
import { crearTutorial } from './tutorial.ts';

const estreno = new Date(`${FECHA_CASO_1}T12:00:00Z`).toLocaleDateString('es-ES', {
  day: 'numeric', month: 'long', timeZone: 'Europe/Madrid',
});

export const cuentaAtras = (dias: number): string =>
  (dias === 1 ? 'Es mañana. Vaya haciendo testamento.' : `Faltan ${dias} días. Le da tiempo a hacer testamento.`);

export const textoInvitacion = (direccion: string): string =>
  `Mano de Santo abre el ${estreno}: un envenenamiento al día en una botica de 1890. Agítese antes de matar 💀\n${direccion}`;

export function mostrarEspera(raiz: Element): void {
  const cuenta = el('p', { class: 'reglas' });
  const cartel = el('main', { class: 'portada' },
    el('header', { class: 'etiqueta' },
      el('h1', {}, 'Mano de Santo'),
      el('p', { class: 'lema' }, 'Agítese antes de matar'),
      el('p', { class: 'casa' }, 'Botica de Madrid, 1890')),
    el('section', { class: 'esquela espera' },
      el('h2', {}, `Abrimos el ${estreno}`),
      el('p', {}, 'Cada día, un cadáver, tres sospechosos y un veneno. Todo se deduce; nada se adivina.'),
      cuenta),
    el('button', { type: 'button', class: 'principal', click: practicar }, 'Practicar mientras tanto'),
    crearCompartir(textoInvitacion(location.origin), 'Avisar a alguien', 'discreto'),
    crearInstalar(),
  );

  function practicar(): void {
    const tutorial = crearTutorial(() => {
      tutorial.remove();
      cartel.hidden = false;
      alDia();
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

  alDia();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) alDia(); });
  setInterval(alDia, 20_000);
  raiz.append(cartel);
}
