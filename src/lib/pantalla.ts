/**
 * Lo que comparten todas las piezas con movimiento: un solo oyente de scroll
 * (un cuadro por evento), la preferencia de movimiento reducido y un aviso de
 * cuándo algo entra o sale de pantalla.
 */

const medioReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

/** true si la persona pidió menos movimiento: ahí nada se anima. */
export const sinMovimiento = () => medioReducido.matches;

/** Pantallas donde no hay «pasar el mouse»: ahí las piezas se activan al quedar a la vista. */
export const esTactil = () => window.matchMedia('(hover: none)').matches;

type Oyente = () => void;
const oyentes: Oyente[] = [];
let pendiente = false;

function avisar() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    for (const f of oyentes) f();
  });
}

/** Llama a `f` al cargar y en cada scroll o cambio de tamaño, a lo más una vez por cuadro. */
export function alMover(f: Oyente) {
  if (oyentes.length === 0) {
    window.addEventListener('scroll', avisar, { passive: true });
    window.addEventListener('resize', avisar);
    window.addEventListener('load', avisar);
  }
  oyentes.push(f);
  f();
}

/** Vuelve a correr los oyentes: para cuando la página cambia de alto sin scroll. */
export const repasar = avisar;

/**
 * Avisa cuando `el` entra o sale de pantalla. `parte` es qué fracción suya debe
 * verse para contar como «a la vista».
 */
export function alVer(el: Element, f: (visible: boolean) => void, parte = 0.35, margen = '0px') {
  if (!('IntersectionObserver' in window)) {
    f(true);
    return () => {};
  }
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) f(e.isIntersecting);
    },
    { threshold: parte, rootMargin: margen },
  );
  obs.observe(el);
  return () => obs.disconnect();
}

/** Pone una propiedad CSS desde el CSSOM (y no con un atributo style escrito a mano). */
export const poner = (el: HTMLElement | SVGElement, nombre: string, valor: string | number) =>
  el.style.setProperty(nombre, String(valor));
