/**
 * La página de caso, viva.
 *
 * 1. La miniatura de la cabecera se arma al llegar y otra vez cada que el
 *    cursor pasa sobre ella.
 * 2. La secuencia de arranque de la demo ([data-arranque]) corre una vez,
 *    cuando la demo entra en pantalla.
 * 3. El diagrama de pasos ([data-flujo]) se enciende en orden al verse.
 *
 * El movimiento es de caso.css y piezas.css: aquí solo se ponen clases. Con
 * movimiento reducido no se pone ninguna y todo queda completo.
 */
import { sinMovimiento } from '../lib/pantalla';

function alVerUnaVez(el: Element, f: () => void, parte = 0.3) {
  const obs = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      f();
    },
    { threshold: parte },
  );
  obs.observe(el);
}

function correr(mini: Element) {
  mini.classList.remove('mini--corre');
  void mini.getBoundingClientRect();
  mini.classList.add('mini--corre');
}

if (!sinMovimiento()) {
  for (const marco of document.querySelectorAll<HTMLElement>('[data-caso-mini]')) {
    const mini = marco.querySelector('[data-miniatura]');
    if (!mini) continue;
    // Un respiro para que termine la transición de entrada a la página.
    window.setTimeout(() => correr(mini), 380);
    let ultima = 0;
    marco.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || performance.now() - ultima < 2400) return;
      ultima = performance.now();
      correr(mini);
    });
  }

  for (const arranque of document.querySelectorAll<HTMLElement>('[data-arranque]')) {
    arranque.classList.add('arranque--espera');
    alVerUnaVez(arranque, () => {
      arranque.classList.remove('arranque--espera');
      arranque.classList.add('arranque--corre');
    }, 0.6);
  }

  for (const flujo of document.querySelectorAll<HTMLElement>('[data-flujo]')) {
    flujo.classList.add('flujo--viva');
    alVerUnaVez(flujo, () => flujo.classList.add('flujo--visto'), 0.35);
  }
}
