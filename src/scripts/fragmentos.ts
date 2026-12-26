/**
 * Los fragmentos de código de la página de caso, vivos.
 *
 * El marcado de src/components/Fragmentos.astro ya trae los tres recortes
 * escritos y a la vista. Aquí se vuelven pestañas, y cuando la sección entra
 * en pantalla el primero se escribe solo; al terminar enseña su salida, la
 * manda a la consola y cede el paso al siguiente, una sola vez. En cuanto
 * alguien elige un paso, el recorrido automático se detiene.
 *
 * El tecleo es de banco.css: aquí solo se ponen clases y se espera lo que
 * dura cada recorte (data-fragmento-dura, calculado al construir). Con movimiento
 * reducido nada se escribe: cada recorte aparece completo y su salida se
 * registra al mostrarse.
 */
import { registrar } from '../lib/consola';
import { alVer, sinMovimiento } from '../lib/pantalla';

/** Lo que se queda un recorte terminado antes de pasar al siguiente. */
const PAUSA = 1600;

for (const raiz of document.querySelectorAll<HTMLElement>('[data-fragmentos]')) iniciar(raiz);

function iniciar(raiz: HTMLElement) {
  const lista = raiz.querySelector<HTMLElement>('[data-fragmentos-pasos]');
  const pasos = [...raiz.querySelectorAll<HTMLAnchorElement>('[data-fragmento-paso]')];
  const ventanas = [...raiz.querySelectorAll<HTMLElement>('[data-fragmento]')];
  if (!lista || !pasos.length || pasos.length !== ventanas.length) return;

  const quieto = sinMovimiento();
  const textos = raiz.dataset;
  const vistos = new Set<number>();
  let actual = 0;
  let enPantalla = false;
  let automatico = !quieto;
  let reloj = 0;

  function estado(i: number, cual: 'escribiendo' | 'listo' | '') {
    const el = ventanas[i].querySelector<HTMLElement>('[data-fragmento-estado]');
    if (!el) return;
    el.textContent = cual === 'escribiendo' ? (textos.fragmentosEscribiendo ?? '') : cual === 'listo' ? (textos.fragmentosListo ?? '') : '';
    el.dataset.fragmentoEstado = cual;
  }

  function anunciar(i: number) {
    const v = ventanas[i];
    vistos.add(i);
    registrar(textos.fragmentosCodigo ?? '', `${v.dataset.fragmentoArchivo} · ${v.dataset.fragmentoTitulo}`);
    registrar(textos.fragmentosSalida ?? '', v.querySelector('[data-fragmento-salida]')?.textContent ?? '', 'salida');
  }

  function completar(i: number) {
    const v = ventanas[i];
    v.classList.remove('fragmento--espera', 'fragmento--escribe');
    v.classList.add('fragmento--escrito');
    estado(i, 'listo');
    const repetir = v.querySelector<HTMLButtonElement>('[data-fragmento-repetir]');
    if (repetir) repetir.hidden = quieto;
  }

  function escribir(i: number) {
    const v = ventanas[i];
    window.clearTimeout(reloj);
    v.classList.remove('fragmento--espera', 'fragmento--escribe', 'fragmento--escrito');
    void v.offsetWidth; // para que el tecleo empiece de cero aunque ya hubiera corrido
    v.classList.add('fragmento--escribe');
    estado(i, 'escribiendo');
    reloj = window.setTimeout(
      () => {
        completar(i);
        anunciar(i);
        if (automatico && i < ventanas.length - 1) {
          reloj = window.setTimeout(() => {
            if (automatico) elegir(i + 1);
          }, PAUSA);
        } else automatico = false;
      },
      Number(v.dataset.fragmentoDura) + 260,
    );
  }

  function mostrar(i: number) {
    if (vistos.has(i)) completar(i);
    else if (quieto) {
      completar(i);
      anunciar(i);
    } else escribir(i);
  }

  function elegir(i: number, foco = false) {
    if (i !== actual) {
      window.clearTimeout(reloj);
      // Un recorte que se deja a medias vuelve a esperar: se escribirá entero cuando regresen a él.
      const previo = ventanas[actual];
      if (previo.classList.contains('fragmento--escribe')) {
        previo.classList.remove('fragmento--escribe');
        if (!quieto) previo.classList.add('fragmento--espera');
        estado(actual, '');
      }
      actual = i;
    }
    pasos.forEach((a, j) => {
      a.setAttribute('aria-selected', String(j === i));
      a.tabIndex = j === i ? 0 : -1;
    });
    ventanas.forEach((v, j) => (v.hidden = j !== i));
    if (foco) pasos[i].focus();
    if (enPantalla && !ventanas[i].classList.contains('fragmento--escribe')) mostrar(i);
  }

  // ------------------------------------------------------------ pestañas
  raiz.classList.add('fragmentos--pestanas');
  lista.setAttribute('role', 'tablist');
  pasos.forEach((a, i) => {
    const v = ventanas[i];
    a.parentElement?.setAttribute('role', 'presentation');
    a.setAttribute('role', 'tab');
    a.id = `${v.id}-paso`;
    a.setAttribute('aria-controls', v.id);
    v.setAttribute('role', 'tabpanel');
    v.setAttribute('aria-labelledby', a.id);
    if (!quieto) v.classList.add('fragmento--espera');

    const porPersona = (j: number, foco: boolean) => {
      automatico = false;
      enPantalla = true;
      elegir(j, foco);
    };
    a.addEventListener('click', (e) => {
      e.preventDefault();
      porPersona(i, false);
    });
    a.addEventListener('keydown', (e) => {
      const n = pasos.length;
      const destino: Record<string, number> = {
        ArrowDown: (i + 1) % n,
        ArrowRight: (i + 1) % n,
        ArrowUp: (i + n - 1) % n,
        ArrowLeft: (i + n - 1) % n,
        Home: 0,
        End: n - 1,
        ' ': i,
      };
      if (!(e.key in destino)) return;
      e.preventDefault();
      porPersona(destino[e.key], true);
    });
    v.querySelector('[data-fragmento-repetir]')?.addEventListener('click', () => {
      automatico = false;
      escribir(i);
    });
  });
  elegir(0);

  // El primero arranca cuando la sección se ve; de ahí en adelante ya no se vigila.
  let dejarDeVer = () => {};
  dejarDeVer = alVer(
    raiz.querySelector('.fragmentos__ventanas') ?? raiz,
    (visible) => {
      if (!visible || enPantalla) return;
      enPantalla = true;
      dejarDeVer();
      mostrar(actual);
    },
    0.3,
  );
}
