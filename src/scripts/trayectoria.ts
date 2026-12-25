/**
 * La línea de tiempo, viva.
 *
 * La línea se enciende de «hoy» hacia atrás conforme se lee la página: en
 * cada renglón se deja --p (0 a 1), que es cuánto de ese renglón ya pasó la
 * punta de lectura, y enfoque.css enciende los carriles hasta ahí. Cuando la
 * punta llega al nodo de un proyecto, el renglón se marca con .lt--llego: el
 * nodo se enciende y su texto toma fuerza.
 *
 * Las herramientas de la columna lateral se quedan a la vista mientras se
 * recorre la línea, pero solo si caben enteras en pantalla.
 *
 * Con movimiento reducido la línea no se toca: todo se ve encendido.
 */
import { limitar } from '../lib/azar';
import { alMover, poner, sinMovimiento } from '../lib/pantalla';

/** A qué altura de la pantalla va la punta de lectura. */
const PUNTA = 0.64;
/** Dónde queda el nodo dentro de su renglón (--nodo-y más medio nodo). */
const NODO = 11;

function prepararLinea(trayecto: HTMLElement) {
  const hoy = trayecto.querySelector<HTMLElement>('.lt__hoy');
  const renglones = [...trayecto.querySelectorAll<HTMLElement>('.linea-tiempo > li')];
  trayecto.classList.add('trayecto--viva');
  alMover(() => {
    const punta = window.innerHeight * PUNTA;
    if (hoy) {
      const r = hoy.getBoundingClientRect();
      poner(hoy, '--p', limitar((punta - r.top) / r.height).toFixed(4));
    }
    for (const li of renglones) {
      const r = li.getBoundingClientRect();
      poner(li, '--p', limitar((punta - r.top) / r.height).toFixed(4));
      li.classList.toggle('lt--llego', punta >= r.top + NODO);
    }
  });
}

function prepararLateral(lateral: HTMLElement) {
  const herramientas = lateral.lastElementChild as HTMLElement | null;
  if (!herramientas) return;
  const medir = () => lateral.classList.toggle('bloque-lateral--fijo', herramientas.offsetHeight < window.innerHeight - 116);
  medir();
  window.addEventListener('resize', medir);
}

document.querySelectorAll<HTMLElement>('.dos-columnas > .bloque-lateral').forEach(prepararLateral);
if (!sinMovimiento()) document.querySelectorAll<HTMLElement>('[data-trayecto]').forEach(prepararLinea);
