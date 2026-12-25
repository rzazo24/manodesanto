import './estilos.css';
import { abierto, fechaDeHoy } from './ui/hoy.ts';
import { recordarIdioma } from './ui/idioma.ts';
import { vigilarInstalacion } from './ui/instalar.ts';

recordarIdioma();
vigilarInstalacion();

// Antes del estreno no se genera ningún caso: solo hay cartel y tutorial.
if (abierto(fechaDeHoy())) void import('./juego.ts');
else void import('./ui/espera.ts').then(({ mostrarEspera }) => mostrarEspera(document.querySelector('#juego')!));

// Para poder instalarlo y jugar sin conexión. Si falla, el juego sigue igual.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
