/**
 * Las figuras de cubos del flujo de trabajo.
 *
 * Cada tarjeta ([data-figura]) nace con su figura desarmada
 * (.figura--espera) y la arma la primera vez que entra en pantalla. Después,
 * al pasar el cursor o llegar con el teclado, se desarma de golpe y se
 * vuelve a armar. El movimiento es de enfoque.css.
 *
 * Con movimiento reducido no se toca nada: las figuras se quedan armadas.
 */
import { sinMovimiento } from '../lib/pantalla';

/** Lo que tarda en armarse la figura más larga. */
const DURACION = 2000;

function repetir(tarjeta: HTMLElement) {
  tarjeta.classList.add('figura--sin-transicion', 'figura--espera');
  // Leer una medida fija el estado desarmado antes de soltarlo.
  void tarjeta.offsetWidth;
  tarjeta.classList.remove('figura--sin-transicion', 'figura--espera');
}

if (!sinMovimiento()) {
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        obs.unobserve(e.target);
        e.target.classList.remove('figura--espera');
      }
    },
    { threshold: 0.45 },
  );
  for (const tarjeta of document.querySelectorAll<HTMLElement>('[data-figura]')) {
    tarjeta.classList.add('figura--sin-transicion', 'figura--espera');
    void tarjeta.offsetWidth;
    tarjeta.classList.remove('figura--sin-transicion');
    obs.observe(tarjeta);

    let ultima = 0;
    const alLlegar = () => {
      if (tarjeta.classList.contains('figura--espera') || performance.now() - ultima < DURACION) return;
      ultima = performance.now();
      repetir(tarjeta);
    };
    tarjeta.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') alLlegar();
    });
  }
}
