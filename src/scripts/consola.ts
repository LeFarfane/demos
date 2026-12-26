/**
 * La consola de la página de caso, viva.
 *
 * Enciende el marcado de src/components/Consola.astro, escribe las líneas de
 * arranque y después anota todo lo que llega por src/lib/consola.ts.
 *
 * Tiene dos maneras de estar:
 * - A un lado (html.consola-lateral), en ventanas de 1440 px o más. La página
 *   se acomoda en dos columnas (banco.css). «Ocultar» la manda al cajón y la
 *   decisión se recuerda mientras dure la visita.
 * - Como cajón, pegada abajo: cerrada enseña la última línea y cuántas hay sin
 *   leer; su barra la abre y la cierra. En una ventana ancha, la barra la
 *   regresa a su lado.
 *
 * Cerca del final de la página el cajón se aparta para no tapar la navegación
 * ni el pie de cortina.
 */
import { EVENTO_CONSOLA, type LineaConsola } from '../lib/consola';
import { alMover, sinMovimiento } from '../lib/pantalla';

const MAXIMO = 160;
const CLAVE = 'consola';
const ancha = window.matchMedia('(min-width: 1440px)');

const consola = document.querySelector<HTMLElement>('[data-consola]');
if (consola) iniciar(consola);

function iniciar(consola: HTMLElement) {
  const html = document.documentElement;
  const asa = consola.querySelector<HTMLButtonElement>('[data-consola-asa]')!;
  const cuerpo = consola.querySelector<HTMLElement>('[data-consola-cuerpo]')!;
  const lineas = consola.querySelector<HTMLOListElement>('[data-consola-lineas]')!;
  const ultima = consola.querySelector<HTMLElement>('[data-consola-ultima]')!;
  const nuevas = consola.querySelector<HTMLElement>('[data-consola-nuevas]')!;
  const cuantas = consola.querySelector<HTMLElement>('[data-consola-cuantas]')!;
  const textos = consola.dataset;
  const inicio = performance.now();
  let sinLeer = 0;

  const recordada = () => {
    try {
      return sessionStorage.getItem(CLAVE) === 'cajon';
    } catch {
      return false;
    }
  };
  const recordar = (enCajon: boolean) => {
    try {
      if (enCajon) sessionStorage.setItem(CLAVE, 'cajon');
      else sessionStorage.removeItem(CLAVE);
    } catch {
      /* sin almacenamiento, la decisión dura lo que dure la página */
    }
  };

  const lateral = () => html.classList.contains('consola-lateral');
  const abierta = () => consola.classList.contains('consola--abierta');
  /** ¿Se están viendo las líneas? Si no, lo nuevo cuenta como sin leer. */
  const aLaVista = () => lateral() || abierta();

  function pintarSinLeer() {
    nuevas.hidden = sinLeer === 0;
    cuantas.textContent = sinLeer > 99 ? '99+' : String(sinLeer);
  }

  /** Acomoda la consola a un lado o como cajón, según el ancho y lo que se haya elegido. */
  function acomodar() {
    const aUnLado = ancha.matches && !recordada();
    html.classList.toggle('consola-lateral', aUnLado);
    if (aUnLado) {
      consola.classList.remove('consola--abierta', 'consola--fuera');
      sinLeer = 0;
      pintarSinLeer();
    }
    // A un lado la barra no hace nada: es solo el título de la ventana.
    asa.disabled = aUnLado;
    if (aUnLado) {
      asa.removeAttribute('aria-expanded');
      asa.removeAttribute('aria-label');
    } else {
      asa.setAttribute('aria-expanded', String(abierta()));
      asa.setAttribute('aria-label', (ancha.matches ? textos.consolaFijar : abierta() ? textos.consolaCerrar : textos.consolaAbrir) ?? '');
    }
    alFondo();
  }

  function alFondo() {
    cuerpo.scrollTop = cuerpo.scrollHeight;
  }

  function hora() {
    const d = Math.floor((performance.now() - inicio) / 100);
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${dos(Math.floor(d / 600))}:${dos(Math.floor((d % 600) / 10))}.${d % 10}`;
  }

  function agregar({ etq, texto, tono }: LineaConsola, avisa = true) {
    const li = document.createElement('li');
    li.className = tono ? `consola__linea consola__linea--${tono}` : 'consola__linea';
    const t = document.createElement('time');
    t.textContent = hora();
    const p = document.createElement('p');
    const e = document.createElement('span');
    e.className = 'consola__etq';
    e.textContent = etq;
    p.append(e, texto);
    li.append(t, p);
    lineas.append(li);
    while (lineas.children.length > MAXIMO) lineas.firstElementChild?.remove();
    ultima.textContent = `${etq} ${texto}`;
    if (avisa && !aLaVista()) {
      sinLeer++;
      pintarSinLeer();
    }
    alFondo();
  }

  // --------------------------------------------------------- controles
  asa.addEventListener('click', () => {
    if (ancha.matches) {
      // En ventana ancha el cajón no se abre: la consola regresa a su lado.
      recordar(false);
      acomodar();
      cuerpo.focus({ preventScroll: true });
      return;
    }
    consola.classList.toggle('consola--abierta');
    if (abierta()) {
      sinLeer = 0;
      pintarSinLeer();
    }
    acomodar();
  });
  consola.querySelector('[data-consola-ocultar]')?.addEventListener('click', () => {
    recordar(true);
    acomodar();
    asa.focus({ preventScroll: true });
  });
  consola.querySelector('[data-consola-limpiar]')?.addEventListener('click', () => {
    lineas.replaceChildren();
    ultima.textContent = textos.consolaLimpia ?? '';
  });
  consola.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || lateral() || !abierta()) return;
    consola.classList.remove('consola--abierta');
    acomodar();
    asa.focus({ preventScroll: true });
  });
  ancha.addEventListener('change', acomodar);

  // Al llegar a la navegación entre proyectos, el cajón se aparta.
  const fin = document.querySelector('.caso-nav');
  if (fin) {
    alMover(() => {
      const fuera = !lateral() && fin.getBoundingClientRect().top < window.innerHeight - 24;
      consola.classList.toggle('consola--fuera', fuera);
    });
  }

  document.addEventListener(EVENTO_CONSOLA, (e) => agregar((e as CustomEvent<LineaConsola>).detail));

  // ---------------------------------------------------------- arranque
  consola.hidden = false;
  acomodar();
  let arranque: [string, string, LineaConsola['tono']][] = [];
  try {
    arranque = JSON.parse(textos.consolaArranque ?? '[]');
  } catch {
    /* sin líneas de arranque, la consola abre vacía */
  }
  arranque.forEach(([etq, texto, tono], i) => {
    const linea = { etq, texto, tono };
    // Las líneas de arranque no cuentan como «sin leer»: todavía no pasa nada.
    if (sinMovimiento()) agregar(linea, false);
    else window.setTimeout(() => agregar(linea, false), 260 + i * 240);
  });
}
