/**
 * Movimiento base de todas las páginas, el mismo que en farfanlab.uk:
 *
 * 1. El encabezado mira qué hay debajo de él: sobre una banda oscura
 *    ([data-banda-oscura]) se vuelve oscuro, y marca en el menú la sección que
 *    se está leyendo (aria-current): la que cruza el 40 % de la pantalla.
 * 2. Aparecer al bajar: lo marcado con data-aparece sube un poco y se aclara la
 *    primera vez que entra en pantalla. Solo se aplica a lo que al cargar queda
 *    más abajo de la pantalla, para que nada parpadee.
 * 3. Cifras que suben: lo marcado con data-sube cuenta desde cero hasta su
 *    valor la primera vez que se ve.
 * 4. El pie de cortina ([data-cierre]): parte el lema y el nombre en letras, y
 *    deja en el <footer> dos avances de 0 a 1 (--entrada y --avance) que
 *    movimiento.css reparte en etapas.
 *
 * Sin JavaScript o con movimiento reducido, todo se ve completo y quieto.
 */
import { frenar, limitar, tramo } from '../lib/azar';
import { alMover, poner, repasar, sinMovimiento } from '../lib/pantalla';

/* ------------------------------------------------------------ Encabezado */

function prepararEncabezado() {
  const encabezado = document.querySelector<HTMLElement>('.encabezado');
  if (!encabezado) return;
  const bandas = [...document.querySelectorAll<HTMLElement>('[data-banda-oscura]')];
  const enlaces = [...encabezado.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')].filter(
    (a) => a.pathname === location.pathname && a.hash.length > 1,
  );
  const secciones = [...new Set(enlaces.map((a) => a.hash.slice(1)))]
    .map((id) => document.getElementById(id))
    .filter((s): s is HTMLElement => s !== null);

  alMover(() => {
    // Lo que manda es lo que toca al encabezado por abajo: si ahí hay una banda oscura, se
    // oscurece con ella y los dos se leen como una sola pieza.
    const borde = encabezado.getBoundingClientRect().bottom + 1;
    let oscuro = false;
    for (const banda of bandas) {
      const r = banda.getBoundingClientRect();
      if (r.top <= borde && r.bottom > borde) {
        oscuro = true;
        break;
      }
    }
    encabezado.classList.toggle('encabezado--oscuro', oscuro);

    const linea = window.innerHeight * 0.4;
    let actual = '';
    for (const s of secciones) {
      const r = s.getBoundingClientRect();
      if (r.top <= linea && r.bottom > linea) actual = s.id;
    }
    for (const a of enlaces) {
      if (a.hash === `#${actual}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  });
}

/* ------------------------------------------------------ Aparecer al bajar */

function prepararEntradas() {
  if (sinMovimiento() || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        obs.unobserve(el);
        el.classList.add('aparece--visto');
        const orden = Number(el.dataset.aparece) || 0;
        // Al terminar se quitan las clases: el elemento recupera sus propias transiciones.
        window.setTimeout(() => {
          el.classList.remove('aparece', 'aparece--visto');
          el.style.removeProperty('--orden');
        }, 900 + orden * 70);
      }
    },
    { rootMargin: '0px 0px -7% 0px', threshold: 0.04 },
  );
  for (const el of document.querySelectorAll<HTMLElement>('[data-aparece]')) {
    if (el.getBoundingClientRect().top < window.innerHeight) continue; // ya está a la vista
    el.classList.add('aparece');
    if (el.dataset.aparece) poner(el, '--orden', el.dataset.aparece);
    obs.observe(el);
  }
}

/* -------------------------------------------------------- Cifras que suben */

/** Cuenta de cero al número que trae el texto, respetando lo que lo rodea («~20», «1,800+», «9 s»). */
function contar(el: HTMLElement) {
  const texto = el.textContent ?? '';
  const m = texto.match(/\d[\d,]*(?:\.(\d+))?/);
  if (!m || m.index === undefined) return;
  const meta = Number(m[0].replace(/,/g, ''));
  if (!meta) return;
  const decimales = m[1]?.length ?? 0;
  const conComas = m[0].includes(',');
  const antes = texto.slice(0, m.index);
  const despues = texto.slice(m.index + m[0].length);
  const dura = 700 + Math.min(700, Math.log10(meta + 1) * 220);
  const inicio = performance.now();
  const escribir = (v: number) => {
    const fijo = v.toFixed(decimales);
    const [entero, fraccion] = fijo.split('.');
    const conMiles = conComas ? entero.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : entero;
    el.textContent = antes + conMiles + (fraccion ? `.${fraccion}` : '') + despues;
  };
  const cuadro = (ahora: number) => {
    const p = limitar((ahora - inicio) / dura);
    if (p < 1) {
      escribir(meta * frenar(p));
      requestAnimationFrame(cuadro);
    } else {
      el.textContent = texto;
    }
  };
  escribir(0);
  requestAnimationFrame(cuadro);
}

function prepararCifras() {
  if (sinMovimiento() || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        obs.unobserve(e.target);
        contar(e.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll<HTMLElement>('[data-sube]').forEach((el) => obs.observe(el));
}

/* ------------------------------------------------------------ Pie de cortina */

/**
 * Parte el texto en letras (span.cierre__letra, con --i), agrupadas por palabra
 * para que no se corten al final del renglón. El texto completo queda en un
 * span oculto para los lectores de pantalla.
 */
function partirEnLetras(el: HTMLElement) {
  const texto = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  let i = 0;
  const crear = (clase: string) => {
    const s = document.createElement('span');
    s.className = clase;
    return s;
  };
  const recorrer = (origen: Node, destino: HTMLElement) => {
    origen.childNodes.forEach((hijo) => {
      if (hijo.nodeType === Node.TEXT_NODE) {
        for (const parte of (hijo.textContent ?? '').split(/(\s+)/)) {
          if (!parte) continue;
          if (/^\s+$/.test(parte)) {
            destino.append(' ');
            continue;
          }
          const palabra = crear('cierre__palabra');
          for (const letra of parte) {
            const s = crear('cierre__letra');
            s.textContent = letra;
            poner(s, '--i', i++);
            palabra.append(s);
          }
          destino.append(palabra);
        }
      } else if (hijo.nodeType === Node.ELEMENT_NODE) {
        // conserva la clase, p. ej. el verde de «Lab»
        const copia = (hijo as HTMLElement).cloneNode(false) as HTMLElement;
        recorrer(hijo, copia);
        destino.append(copia);
      }
    });
  };
  const visual = document.createElement('span');
  visual.setAttribute('aria-hidden', 'true');
  recorrer(el, visual);
  const oculto = crear('visualmente-oculto');
  oculto.textContent = texto;
  el.replaceChildren(oculto, visual);
}

function prepararCierre() {
  const pie = document.querySelector<HTMLElement>('[data-cierre]');
  const pagina = document.querySelector<HTMLElement>('main');
  const encabezado = document.querySelector<HTMLElement>('.encabezado');
  if (!pie || !pagina || sinMovimiento()) return;

  pie.querySelectorAll<HTMLElement>('[data-letras]').forEach(partirEnLetras);
  // Turno de cada enlace, para que aparezcan uno por uno.
  pie.querySelectorAll<HTMLElement>('.cierre__nav li').forEach((li, i) => poner(li, '--turno', i));
  pie.classList.add('cierre--vivo');

  let cortina = false;
  let destapado = 0;

  // Cortina solo si el pie, con su alto natural, cabe entero debajo del encabezado. Si no
  // cabe, su parte de arriba quedaría fuera de la ventana y nunca se podría ver.
  const medir = () => {
    const cabe = pie.offsetHeight <= window.innerHeight - (encabezado?.offsetHeight ?? 0);
    if (cabe !== cortina) {
      cortina = cabe;
      pie.classList.toggle('cierre--cortina', cabe);
      document.body.classList.toggle('con-cortina', cabe);
    }
  };

  // El avance se mide sobre lo que no se mueve: la página. El pie es sticky y sí se mueve.
  alMover(() => {
    medir();
    // p: cuánto del pie ha destapado la página, de 0 (nada) a 1 (todo, al final).
    destapado = limitar((window.innerHeight - pagina.getBoundingClientRect().bottom) / pie.offsetHeight);
    poner(pie, '--avance', tramo(destapado, 0.02, 0.9).toFixed(4));
    poner(pie, '--entrada', tramo(destapado, 0.55, 1).toFixed(4));
    // El lema se escribe una sola vez, cuando la página ya destapó su renglón.
    if (destapado > 0.8) pie.classList.add('cierre--lema');
  });

  // Con teclado: un enlace del pie puede recibir el foco mientras la página todavía lo
  // tapa. Se baja al final para que se vea.
  pie.addEventListener('focusin', () => {
    if (cortina && destapado < 1) window.scrollTo({ top: document.documentElement.scrollHeight });
  });

  // La página cambia de alto al cargar las fuentes o al usar una demo.
  if ('ResizeObserver' in window) new ResizeObserver(repasar).observe(pagina);
}

prepararEncabezado();
prepararEntradas();
prepararCifras();
prepararCierre();

