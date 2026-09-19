/**
 * Primitivas de gráficas para las demos: SVG y HTML a mano, sin librerías.
 *
 * Todas siguen las mismas reglas: marcas delgadas, rejilla fina y sólida, un
 * solo eje Y, leyenda cuando hay dos series o más, tooltip que nunca es la
 * única vía (cada gráfica tiene su vista de tabla) y colores tomados de
 * variables CSS, así que el cambio de tema no obliga a redibujar.
 *
 * Los textos que vienen de los datos se insertan con textContent, nunca como
 * HTML.
 */

export type Idioma = 'es' | 'en';

const NS = 'http://www.w3.org/2000/svg';
type Attrs = Record<string, string | number | undefined>;

export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, padre?: Element) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) el.setAttribute(k, String(v));
  padre?.appendChild(el);
  return el;
}

export function html<K extends keyof HTMLElementTagNameMap>(tag: K, clase = '', texto?: string, padre?: Element) {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  padre?.appendChild(el);
  return el;
}

function texto(el: SVGTextElement, contenido: string) {
  el.textContent = contenido;
  return el;
}

// ------------------------------------------------------------- formatos

export function formateadores(lang: Idioma) {
  const loc = lang === 'es' ? 'es-MX' : 'en-US';
  const moneda = new Intl.NumberFormat(loc, { style: 'currency', currency: 'MXN', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
  const moneda2 = new Intl.NumberFormat(loc, { style: 'currency', currency: 'MXN', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const entero = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const dec1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const dec2 = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = new Intl.NumberFormat(loc, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pct0 = new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 0 });
  const compacto = new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 });
  return {
    moneda: (v: number) => moneda.format(v),
    moneda2: (v: number) => moneda2.format(v),
    monedaCompacta: (v: number) => `$${compacto.format(v)}`,
    entero: (v: number) => entero.format(v),
    dec1: (v: number) => dec1.format(v),
    dec2: (v: number) => dec2.format(v),
    pct: (v: number) => pct.format(v),
    pct0: (v: number) => pct0.format(v),
    compacto: (v: number) => compacto.format(v),
    fecha: (iso: string, opciones: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...opciones }).format(new Date(`${iso}T12:00:00Z`)),
  };
}

export type Formateadores = ReturnType<typeof formateadores>;

/** Marcas "limpias" del eje, de cero hacia arriba: 0, 5 000, 10 000… */
export function ticksDesdeCero(maximo: number, cuantos = 4): number[] {
  if (!(maximo > 0)) return [0, 1];
  const bruto = maximo / cuantos;
  const magnitud = 10 ** Math.floor(Math.log10(bruto));
  const n = bruto / magnitud;
  const paso = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * magnitud;
  const ticks: number[] = [];
  for (let v = 0; v < maximo + paso * 0.999; v += paso) ticks.push(Math.round(v * 1e6) / 1e6);
  return ticks;
}

// ---------------------------------------------------- redibujo por ancho

/**
 * Llama a `dibujar(ancho)` cuando el elemento cambia de ancho (y solo si es
 * visible). `forzar()` redibuja con datos nuevos; si el elemento está oculto,
 * deja pendiente el redibujo para cuando vuelva a verse.
 */
export function alRedimensionar(el: HTMLElement, dibujar: (ancho: number) => void) {
  let ultimo = -1;
  let pendiente = 0;
  const intentar = (forzado: boolean) => {
    const ancho = Math.floor(el.clientWidth);
    if (ancho <= 0) {
      ultimo = -1;
      return;
    }
    if (forzado || ancho !== ultimo) {
      ultimo = ancho;
      dibujar(ancho);
    }
  };
  new ResizeObserver(() => {
    cancelAnimationFrame(pendiente);
    pendiente = requestAnimationFrame(() => intentar(false));
  }).observe(el);
  return { forzar: () => intentar(true) };
}

// ------------------------------------------------------------- tooltip

export type FilaTooltip = { etiqueta: string; valor: string; color?: string; forma?: 'linea' | 'caja' | 'punto' };

export class Tooltip {
  private el: HTMLDivElement;

  constructor(private anfitrion: HTMLElement) {
    this.el = html('div', 'tooltip');
    this.el.setAttribute('aria-hidden', 'true');
    anfitrion.appendChild(this.el);
  }

  /** Coordenadas de pantalla (clientX/clientY) del punto que se describe. */
  mostrar(clienteX: number, clienteY: number, titulo: string, filas: FilaTooltip[]) {
    this.el.replaceChildren();
    if (titulo) html('div', 'tooltip__titulo', titulo, this.el);
    for (const f of filas) {
      const fila = html('div', 'tooltip__fila', undefined, this.el);
      const etq = html('span', 'tooltip__etq', undefined, fila);
      if (f.color) {
        const m = html('span', `muestra muestra--${f.forma ?? 'linea'}`, undefined, etq);
        m.style.background = f.color;
      }
      etq.append(document.createTextNode(f.etiqueta));
      html('span', 'tooltip__valor', f.valor, fila);
    }
    const caja = this.anfitrion.getBoundingClientRect();
    const x = clienteX - caja.left;
    const y = clienteY - caja.top;
    this.el.dataset.visible = 'true';
    const ancho = this.el.offsetWidth;
    const alto = this.el.offsetHeight;
    let izquierda = x + 14;
    if (izquierda + ancho > caja.width - 4) izquierda = x - ancho - 14;
    izquierda = Math.max(4, izquierda);
    let arriba = y - alto - 12;
    if (arriba < 4) arriba = y + 16;
    this.el.style.left = `${izquierda}px`;
    this.el.style.top = `${arriba}px`;
  }

  ocultar() {
    this.el.dataset.visible = 'false';
  }
}

// ------------------------------------------------- tarjeta de gráfica

export type Tarjeta = {
  raiz: HTMLElement;
  lienzo: HTMLElement;
  tabla: HTMLElement;
  leyenda: HTMLUListElement;
  sub: HTMLElement | null;
  tooltip: Tooltip;
};

/** Localiza las piezas de una <TarjetaGrafica> y conecta su botón de tabla. */
export function tarjeta(raiz: ParentNode, id: string, textos: { verTabla: string; verGrafica: string }): Tarjeta {
  const el = raiz.querySelector<HTMLElement>(`[data-g="${id}"]`);
  if (!el) throw new Error(`No existe la tarjeta de gráfica "${id}"`);
  const t: Tarjeta = {
    raiz: el,
    lienzo: el.querySelector<HTMLElement>('[data-lienzo]')!,
    tabla: el.querySelector<HTMLElement>('[data-tabla]')!,
    leyenda: el.querySelector<HTMLUListElement>('[data-leyenda]')!,
    sub: el.querySelector<HTMLElement>('[data-sub]'),
    tooltip: new Tooltip(el),
  };
  const boton = el.querySelector<HTMLButtonElement>('[data-boton-tabla]');
  boton?.addEventListener('click', () => {
    const mostrarTabla = t.tabla.hidden;
    t.tabla.hidden = !mostrarTabla;
    t.lienzo.hidden = mostrarTabla;
    boton.setAttribute('aria-pressed', String(mostrarTabla));
    boton.textContent = mostrarTabla ? textos.verGrafica : textos.verTabla;
    t.tooltip.ocultar();
  });
  return t;
}

export type ItemLeyenda = { etiqueta: string; color: string; forma: 'linea' | 'caja' | 'punto' | 'hueco' };

export function leyenda(ul: HTMLUListElement, items: ItemLeyenda[]) {
  ul.replaceChildren();
  ul.hidden = items.length === 0;
  for (const it of items) {
    const li = html('li', 'leyenda__item', undefined, ul);
    const m = html('span', `muestra muestra--${it.forma}`, undefined, li);
    if (it.forma === 'hueco') m.style.borderColor = it.color;
    else m.style.background = it.color;
    li.append(document.createTextNode(it.etiqueta));
  }
}

export function tablaDatos(cont: HTMLElement, columnas: { titulo: string; num?: boolean }[], filas: (string | number)[][], resumen?: string) {
  cont.replaceChildren();
  const tabla = html('table', 'tabla-datos', undefined, cont);
  if (resumen) html('caption', 'visualmente-oculto', resumen, tabla);
  const encabezado = html('tr', '', undefined, html('thead', '', undefined, tabla));
  for (const c of columnas) html('th', c.num ? 'num' : '', c.titulo, encabezado).setAttribute('scope', 'col');
  const cuerpo = html('tbody', '', undefined, tabla);
  for (const fila of filas) {
    const tr = html('tr', '', undefined, cuerpo);
    fila.forEach((v, i) => html('td', columnas[i]?.num ? 'num' : '', String(v), tr));
  }
}

// ------------------------------------------------------------- líneas

export type OpcionesLineas<P> = {
  puntos: P[];
  series: { etiqueta: string; color: string; valor: (p: P) => number }[];
  etiquetaX: (p: P) => string;
  tituloPunto: (p: P) => string;
  formato: (v: number) => string;
  formatoEje: (v: number) => string;
  extra?: (p: P) => FilaTooltip[];
  alto?: number;
  area?: boolean;
  descripcion: string;
  tooltip: Tooltip;
};

export function graficaLineas<P>(cont: HTMLElement, ancho: number, o: OpcionesLineas<P>) {
  cont.replaceChildren();
  const alto = o.alto ?? 260;
  const m = { arriba: 10, derecha: 58, abajo: 28, izquierda: 52 };
  const n = o.puntos.length;
  const maximo = Math.max(...o.puntos.flatMap((p) => o.series.map((s) => s.valor(p))));
  const ticks = ticksDesdeCero(maximo, 4);
  const tope = ticks[ticks.length - 1];
  const anchoUtil = ancho - m.izquierda - m.derecha;
  const x = (i: number) => m.izquierda + (n === 1 ? anchoUtil / 2 : (i / (n - 1)) * anchoUtil);
  const y = (v: number) => m.arriba + (1 - v / tope) * (alto - m.arriba - m.abajo);

  const raiz = svg('svg', { viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, class: 'svg-grafica', role: 'img', 'aria-label': o.descripcion }, cont);
  const rejilla = svg('g', { class: 'rejilla' }, raiz);
  for (const t of ticks) {
    if (t > 0) svg('line', { x1: m.izquierda, x2: ancho - m.derecha, y1: y(t), y2: y(t) }, rejilla);
    texto(svg('text', { x: m.izquierda - 8, y: y(t), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, raiz), o.formatoEje(t));
  }
  svg('line', { class: 'eje-base', x1: m.izquierda, x2: ancho - m.derecha, y1: y(0), y2: y(0) }, raiz);

  const cuantosX = Math.max(2, Math.min(6, Math.floor(anchoUtil / 96)));
  for (let k = 0; k < cuantosX; k++) {
    const i = Math.round((k / (cuantosX - 1)) * (n - 1));
    const ancla = k === 0 ? 'start' : k === cuantosX - 1 ? 'end' : 'middle';
    texto(svg('text', { x: x(i), y: alto - 8, 'text-anchor': ancla }, raiz), o.etiquetaX(o.puntos[i]));
  }

  o.series.forEach((s, si) => {
    const d = o.puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.valor(p)).toFixed(1)}`).join(' ');
    if (o.area && si === 0) {
      svg('path', { d: `${d} L${x(n - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`, class: 'area' }, raiz).style.fill = s.color;
    }
    svg('path', { d, class: 'linea' }, raiz).style.stroke = s.color;
  });

  // Etiqueta directa solo al final de cada línea; si chocan, la segunda se omite.
  let ultimaY = -Infinity;
  const finales = o.series.map((s) => ({ s, v: s.valor(o.puntos[n - 1]) })).sort((a, b) => b.v - a.v);
  for (const { s, v } of finales) {
    const yy = y(v);
    svg('circle', { cx: x(n - 1), cy: yy, r: 4, class: 'punto-final' }, raiz).style.fill = s.color;
    if (Math.abs(yy - ultimaY) >= 14) {
      texto(svg('text', { x: x(n - 1) + 9, y: yy, 'dominant-baseline': 'middle', class: 'etiqueta-final' }, raiz), o.formatoEje(v));
      ultimaY = yy;
    }
  }

  const cruz = svg('line', { class: 'cruz', y1: m.arriba, y2: y(0), visibility: 'hidden' }, raiz);
  const marcas = o.series.map((s) => {
    const c = svg('circle', { r: 4.5, class: 'punto-hover', visibility: 'hidden' }, raiz);
    c.style.fill = s.color;
    return c;
  });
  const capa = svg('rect', { x: m.izquierda, y: 0, width: anchoUtil, height: alto - m.abajo, fill: 'transparent', tabindex: 0, class: 'capa-hover' }, raiz);

  let actual = n - 1;
  const escala = () => raiz.getBoundingClientRect().width / ancho;
  const mostrar = (i: number) => {
    actual = i;
    const p = o.puntos[i];
    const px = x(i);
    cruz.setAttribute('x1', String(px));
    cruz.setAttribute('x2', String(px));
    cruz.setAttribute('visibility', 'visible');
    marcas.forEach((c, si) => {
      c.setAttribute('cx', String(px));
      c.setAttribute('cy', String(y(o.series[si].valor(p))));
      c.setAttribute('visibility', 'visible');
    });
    const filas: FilaTooltip[] = o.series.map((s) => ({ etiqueta: s.etiqueta, valor: o.formato(s.valor(p)), color: s.color }));
    const caja = raiz.getBoundingClientRect();
    const k = escala();
    const arriba = Math.min(...o.series.map((s) => y(s.valor(p))));
    o.tooltip.mostrar(caja.left + px * k, caja.top + arriba * k, o.tituloPunto(p), [...filas, ...(o.extra?.(p) ?? [])]);
  };
  const ocultar = () => {
    cruz.setAttribute('visibility', 'hidden');
    marcas.forEach((c) => c.setAttribute('visibility', 'hidden'));
    o.tooltip.ocultar();
  };
  capa.addEventListener('pointermove', (e) => {
    const caja = raiz.getBoundingClientRect();
    const px = (e.clientX - caja.left) / escala();
    const i = Math.round(((px - m.izquierda) / anchoUtil) * (n - 1));
    mostrar(Math.max(0, Math.min(n - 1, i)));
  });
  capa.addEventListener('pointerleave', ocultar);
  capa.addEventListener('focus', () => mostrar(actual));
  capa.addEventListener('blur', ocultar);
  capa.addEventListener('keydown', (e) => {
    const paso = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!paso) return;
    e.preventDefault();
    mostrar(Math.max(0, Math.min(n - 1, actual + paso)));
  });
}

// ------------------------------------------------------ mapa de calor

export type OpcionesCalor = {
  filas: (number | null)[][];
  etFilas: string[];
  etColumnas: string[];
  tituloCelda: (fila: number, columna: number) => string;
  etiquetaValor: string;
  formato: (v: number) => string;
  cerrado: string;
  escala: [string, string];
  tooltip: Tooltip;
};

/** Rampa secuencial de un solo tono en 7 clases; en oscuro se invierte el ancla. */
export function mapaCalor(cont: HTMLElement, o: OpcionesCalor) {
  cont.replaceChildren();
  const valores = o.filas.flat().filter((v): v is number => v !== null);
  const min = Math.min(...valores);
  const max = Math.max(...valores);
  const clase = (v: number) => Math.min(6, Math.floor(((v - min) / (max - min || 1)) * 7)) + 1;

  const rejilla = html('div', 'calor', undefined, cont);
  rejilla.style.gridTemplateColumns = `2.4rem repeat(${o.etColumnas.length}, minmax(0, 1fr))`;
  html('span', '', '', rejilla);
  for (const c of o.etColumnas) html('span', 'calor__col', c, rejilla);

  o.filas.forEach((fila, f) => {
    html('span', 'calor__fila', o.etFilas[f], rejilla);
    fila.forEach((v, c) => {
      const celda = html('span', v === null ? 'calor__celda calor__celda--cerrado' : `calor__celda calor-b${clase(v)}`, undefined, rejilla);
      const titulo = o.tituloCelda(f, c);
      const valor = v === null ? o.cerrado : o.formato(v);
      celda.tabIndex = 0;
      celda.setAttribute('role', 'img');
      celda.setAttribute('aria-label', `${titulo}: ${valor}`);
      const mostrar = () => {
        const r = celda.getBoundingClientRect();
        o.tooltip.mostrar(r.left + r.width / 2, r.top, titulo, [{ etiqueta: o.etiquetaValor, valor }]);
      };
      celda.addEventListener('pointerenter', mostrar);
      celda.addEventListener('focus', mostrar);
      celda.addEventListener('pointerleave', () => o.tooltip.ocultar());
      celda.addEventListener('blur', () => o.tooltip.ocultar());
    });
  });

  const escala = html('div', 'calor__escala', undefined, cont);
  html('span', '', `${o.escala[0]} ${o.formato(min)}`, escala);
  const tiras = html('span', 'calor__tiras', undefined, escala);
  for (let i = 1; i <= 7; i++) html('span', `calor-b${i}`, undefined, tiras);
  html('span', '', `${o.escala[1]} ${o.formato(max)}`, escala);
}

// ------------------------------------------------ barras horizontales

export type FilaBarra = { etiqueta: string; valor: number; texto: string; titulo?: string; detalle: FilaTooltip[]; color?: string };

function filaBarra(padre: Element, f: FilaBarra, max: number, color: string, tooltip: Tooltip) {
  const li = html('li', 'barras__fila', undefined, padre);
  li.tabIndex = 0;
  const etq = html('span', 'barras__etiqueta', f.etiqueta, li);
  etq.title = f.titulo ?? f.etiqueta;
  const pista = html('span', 'barras__pista', undefined, li);
  const barra = html('span', 'barras__barra', undefined, pista);
  // El valor va en la punta de la barra: se reserva su espacio para no recortarlo.
  barra.style.width = `calc((100% - 4.8rem) * ${max ? f.valor / max : 0})`;
  barra.style.background = f.color ?? color;
  html('span', 'barras__valor', f.texto, pista);
  li.setAttribute('aria-label', `${f.titulo ?? f.etiqueta}: ${f.texto}`);
  const mostrar = () => {
    const r = barra.getBoundingClientRect();
    tooltip.mostrar(r.right, r.top, f.titulo ?? f.etiqueta, f.detalle);
  };
  li.addEventListener('pointerenter', mostrar);
  li.addEventListener('focus', mostrar);
  li.addEventListener('pointerleave', () => tooltip.ocultar());
  li.addEventListener('blur', () => tooltip.ocultar());
}

export function barrasH(cont: HTMLElement, o: { filas: FilaBarra[]; color: string; tooltip: Tooltip; anchoEtiqueta?: string }) {
  cont.replaceChildren();
  const max = Math.max(...o.filas.map((f) => f.valor));
  const lista = html('ol', 'barras', undefined, cont);
  if (o.anchoEtiqueta) lista.style.setProperty('--ancho-etiqueta', o.anchoEtiqueta);
  for (const f of o.filas) filaBarra(lista, f, max, o.color, o.tooltip);
}

/** Barras agrupadas con una sola escala compartida (misma unidad en todos los grupos). */
export function barrasAgrupadas(cont: HTMLElement, o: { grupos: { etiqueta: string; filas: FilaBarra[] }[]; tooltip: Tooltip; anchoEtiqueta?: string }) {
  cont.replaceChildren();
  const max = Math.max(...o.grupos.flatMap((g) => g.filas.map((f) => f.valor)));
  const envoltura = html('div', 'agrupadas', undefined, cont);
  for (const g of o.grupos) {
    const grupo = html('div', 'agrupadas__grupo', undefined, envoltura);
    html('p', 'agrupadas__titulo', g.etiqueta, grupo);
    const lista = html('ol', 'barras', undefined, grupo);
    if (o.anchoEtiqueta) lista.style.setProperty('--ancho-etiqueta', o.anchoEtiqueta);
    for (const f of g.filas) filaBarra(lista, f, max, f.color ?? 'var(--series-1)', o.tooltip);
  }
}

// --------------------------------------------------------- dispersión

export type PuntoDispersion = {
  x: number;
  y: number;
  color: string;
  hueco?: boolean;
  titulo: string;
  filas: FilaTooltip[];
};

export type OpcionesDispersion = {
  puntos: PuntoDispersion[];
  dominioX: [number, number];
  dominioY: [number, number];
  ticksX: number[];
  ticksY: number[];
  formatoX: (v: number) => string;
  formatoY: (v: number) => string;
  tituloX: string;
  tituloY: string;
  alto?: number;
  descripcion: string;
  tooltip: Tooltip;
  /** Dibuja zonas, diagonales o umbrales debajo de los puntos. */
  fondo?: (capa: SVGGElement, sx: (v: number) => number, sy: (v: number) => number) => void;
  /** Etiquetas directas, solo para los pocos puntos que cuentan la historia. */
  etiquetas?: { x: number; y: number; texto: string }[];
};

export function dispersion(cont: HTMLElement, ancho: number, o: OpcionesDispersion) {
  cont.replaceChildren();
  const alto = o.alto ?? 320;
  const m = { arriba: 26, derecha: 18, abajo: 44, izquierda: 50 };
  const [x0, x1] = o.dominioX;
  const [y0, y1] = o.dominioY;
  const sx = (v: number) => m.izquierda + ((v - x0) / (x1 - x0)) * (ancho - m.izquierda - m.derecha);
  const sy = (v: number) => m.arriba + (1 - (v - y0) / (y1 - y0)) * (alto - m.arriba - m.abajo);

  const raiz = svg('svg', { viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, class: 'svg-grafica', role: 'img', 'aria-label': o.descripcion, tabindex: 0 }, cont);
  const rejilla = svg('g', { class: 'rejilla' }, raiz);
  for (const t of o.ticksY) {
    svg('line', { x1: m.izquierda, x2: ancho - m.derecha, y1: sy(t), y2: sy(t) }, rejilla);
    texto(svg('text', { x: m.izquierda - 8, y: sy(t), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, raiz), o.formatoY(t));
  }
  for (const t of o.ticksX) {
    svg('line', { x1: sx(t), x2: sx(t), y1: m.arriba, y2: alto - m.abajo }, rejilla);
    texto(svg('text', { x: sx(t), y: alto - m.abajo + 16, 'text-anchor': 'middle' }, raiz), o.formatoX(t));
  }
  texto(svg('text', { x: (m.izquierda + ancho - m.derecha) / 2, y: alto - 6, 'text-anchor': 'middle', class: 'titulo-eje' }, raiz), o.tituloX);
  texto(svg('text', { x: m.izquierda, y: 12, 'text-anchor': 'start', class: 'titulo-eje' }, raiz), o.tituloY);

  const capaFondo = svg('g', {}, raiz);
  o.fondo?.(capaFondo, sx, sy);

  const capaPuntos = svg('g', {}, raiz);
  for (const p of o.puntos) {
    const c = svg('circle', { cx: sx(p.x), cy: sy(p.y), r: 4.5, class: p.hueco ? 'pd pd--hueco' : 'pd' }, capaPuntos);
    if (p.hueco) c.style.stroke = p.color;
    else c.style.fill = p.color;
  }
  for (const e of o.etiquetas ?? []) {
    const derecha = sx(e.x) > ancho * 0.7;
    texto(
      svg('text', { x: sx(e.x) + (derecha ? -8 : 8), y: sy(e.y) - 6, 'text-anchor': derecha ? 'end' : 'start', class: 'etiqueta-punto' }, raiz),
      e.texto,
    );
  }

  const resaltado = svg('circle', { r: 8, class: 'pd-resaltado', visibility: 'hidden' }, raiz);
  const orden = o.puntos.map((_, i) => i).sort((a, b) => o.puntos[a].x - o.puntos[b].x || o.puntos[a].y - o.puntos[b].y);
  let actual = -1;
  const escala = () => raiz.getBoundingClientRect().width / ancho;
  const mostrar = (i: number) => {
    actual = i;
    const p = o.puntos[i];
    resaltado.setAttribute('cx', String(sx(p.x)));
    resaltado.setAttribute('cy', String(sy(p.y)));
    resaltado.setAttribute('visibility', 'visible');
    const caja = raiz.getBoundingClientRect();
    const k = escala();
    o.tooltip.mostrar(caja.left + sx(p.x) * k, caja.top + sy(p.y) * k, p.titulo, p.filas);
  };
  const ocultar = () => {
    resaltado.setAttribute('visibility', 'hidden');
    o.tooltip.ocultar();
  };
  raiz.addEventListener('pointermove', (e) => {
    const caja = raiz.getBoundingClientRect();
    const k = escala();
    const px = (e.clientX - caja.left) / k;
    const py = (e.clientY - caja.top) / k;
    // Punto más cercano dentro de 24 px: no hay que atinarle al centro.
    let mejor = -1;
    let distancia = 24 * 24;
    o.puntos.forEach((p, i) => {
      const d = (sx(p.x) - px) ** 2 + (sy(p.y) - py) ** 2;
      if (d < distancia) {
        distancia = d;
        mejor = i;
      }
    });
    if (mejor < 0) ocultar();
    else mostrar(mejor);
  });
  raiz.addEventListener('pointerleave', ocultar);
  raiz.addEventListener('blur', ocultar);
  raiz.addEventListener('keydown', (e) => {
    const paso = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!paso || !orden.length) return;
    e.preventDefault();
    const posicion = orden.indexOf(actual);
    const siguiente = posicion < 0 ? 0 : Math.max(0, Math.min(orden.length - 1, posicion + paso));
    mostrar(orden[siguiente]);
  });
}
