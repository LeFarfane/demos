/**
 * Las figuras de cubos del flujo de trabajo.
 *
 * Cada tarjeta ([data-figura]) nace con su figura desarmada
 * (.figura--espera) y la arma (.figura--arma) la primera vez que entra en
 * pantalla. Después, al pasar el cursor, se desarma de golpe y se vuelve a
 * armar. El movimiento es de enfoque.css y sus tiempos, de FiguraCubos.astro.
 *
 * Con movimiento reducido no se toca nada: las figuras se quedan armadas.
 * Tampoco en un navegador que no sepa animar propiedades registradas
 * (@property): ahí la caída se vería a saltos.
 */
import { sinMovimiento } from '../lib/pantalla';

/** Lo que tarda en armarse la figura más larga. */
const DURACION = 2000;

/** Arma la figura desde el principio: quitar y volver a poner la clase reinicia sus animaciones. */
function armar(tarjeta: HTMLElement) {
  tarjeta.classList.remove('figura--espera', 'figura--arma');
  // Leer una medida obliga al navegador a tomar nota de que la clase se quitó.
  void tarjeta.offsetWidth;
  tarjeta.classList.add('figura--arma');
}

if (!sinMovimiento() && 'registerProperty' in CSS) {
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        obs.unobserve(e.target);
        armar(e.target as HTMLElement);
      }
    },
    { threshold: 0.45 },
  );
  for (const tarjeta of document.querySelectorAll<HTMLElement>('[data-figura]')) {
    tarjeta.classList.add('figura--espera');
    obs.observe(tarjeta);

    let ultima = 0;
    const alLlegar = () => {
      if (tarjeta.classList.contains('figura--espera') || performance.now() - ultima < DURACION) return;
      ultima = performance.now();
      armar(tarjeta);
    };
    tarjeta.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') alLlegar();
    });
  }
}
