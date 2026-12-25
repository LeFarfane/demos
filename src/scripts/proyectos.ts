/**
 * La sección de proyectos, viva.
 *
 * 1. La línea de datos: una línea punteada baja entre las tarjetas conforme
 *    se lee la página. Cuando llega a la altura de una tarjeta, su nodo se
 *    enciende (.conectada) y su miniatura se arma por primera vez: los datos
 *    «llegaron».
 * 2. Las miniaturas: se vuelven a armar cada vez que el cursor o el teclado
 *    llegan a su tarjeta. piezas.css hace el movimiento; aquí solo se pone y
 *    se quita .mini--corre.
 *
 * Sin JavaScript o con movimiento reducido no pasa nada de esto: la línea se
 * ve completa, los nodos encendidos y las miniaturas armadas.
 */
import { limitar } from '../lib/azar';
import { alMover, poner, sinMovimiento } from '../lib/pantalla';

/** Lo que tarda en armarse la miniatura más larga: antes de eso no se reinicia. */
const DURACION = 2400;
/** A qué altura de la pantalla va la punta de la línea. */
const PUNTA = 0.62;

const ultima = new WeakMap<Element, number>();

function correr(mini: Element, forzar = false) {
  const ahora = performance.now();
  if (!forzar && ahora - (ultima.get(mini) ?? -Infinity) < DURACION) return;
  ultima.set(mini, ahora);
  mini.classList.remove('mini--corre');
  // Leer una medida obliga al navegador a notar que la clase se quitó: así la animación empieza de cero.
  void mini.getBoundingClientRect();
  mini.classList.add('mini--corre');
}

function prepararTarjetas() {
  for (const tarjeta of document.querySelectorAll<HTMLElement>('.proyecto-tarjeta')) {
    const mini = tarjeta.querySelector('[data-miniatura]');
    if (!mini) continue;
    tarjeta.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') correr(mini);
    });
    tarjeta.addEventListener('focusin', () => correr(mini));
  }
}

function prepararLinea(rejilla: HTMLElement) {
  const tarjetas = [...rejilla.querySelectorAll<HTMLElement>('.proyecto-tarjeta')];
  rejilla.classList.add('rejilla-proyectos--viva');
  alMover(() => {
    const caja = rejilla.getBoundingClientRect();
    const punta = window.innerHeight * PUNTA;
    poner(rejilla, '--avance', limitar((punta - caja.top) / caja.height).toFixed(4));
    for (const tarjeta of tarjetas) {
      const glifo = tarjeta.querySelector('.proyecto-tarjeta__glifo') ?? tarjeta;
      const r = glifo.getBoundingClientRect();
      const llego = r.top + r.height / 2 <= punta;
      if (llego && !tarjeta.classList.contains('conectada')) {
        tarjeta.classList.add('conectada');
        const mini = tarjeta.querySelector('[data-miniatura]');
        // Si la tarjeta ya quedó muy arriba (se entró a media página), no hay nada que ver armarse.
        if (mini && r.bottom > 0) correr(mini, true);
      } else if (!llego) {
        tarjeta.classList.remove('conectada');
      }
    }
  });
}

if (!sinMovimiento()) {
  prepararTarjetas();
  document.querySelectorAll<HTMLElement>('[data-linea-datos]').forEach(prepararLinea);
}
